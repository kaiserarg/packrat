// Packrat was called Crosstie. Nothing that was kept under that name may be lost.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, test } from "vitest";
import { repo, temp } from "./repo.ts";

const CLI = join(import.meta.dirname, "../src/cli.ts");

function person() {
	const HOME = temp();
	const { PACKRAT_HOME: _, ...env } = process.env;
	const run = (cwd: string, ...args: string[]) =>
		execFileSync(process.execPath, [CLI, ...args], { cwd, env: { ...env, HOME }, encoding: "utf8" });
	const [now, then] = [join(HOME, ".packrat"), join(HOME, ".crosstie")];
	/** As if all of it had been written before the name changed. */
	const age = () => {
		renameSync(now, then);
		for (const file of readdirSync(then))
			if (file.startsWith("packrat.db"))
				renameSync(join(then, file), join(then, file.replace("packrat", "crosstie")));
	};
	return { run, now, then, age };
}

test("what Crosstie kept is there, also what it is just writing, and the old folder stays", () => {
	const { run, now, then, age } = person();
	const root = repo();
	run(root, "decide", "pricing.trial", "The trial lasts 14 days.");
	age();
	writeFileSync(join(then, "cloud.json"), "{}");
	// It is open elsewhere, and its newest is only in the file beside it.
	const open = new DatabaseSync(join(then, "crosstie.db"));
	open.exec("PRAGMA journal_mode = WAL; PRAGMA wal_autocheckpoint = 0; UPDATE projects SET name = 'Later';");
	expect(run(root, "projects")).toContain("Later");
	expect(run(root, "ask", "pricing.trial")).toContain("14 days");
	open.close();
	expect(readFileSync(join(now, "cloud.json"), "utf8")).toBe("{}");
	expect(readdirSync(now).filter((file) => /crosstie|\.db\.\d/.test(file))).toEqual([]);

	// Once: what is decided since then isn't overwritten.
	run(root, "decide", "pricing.seats", "Seats are free.");
	expect(run(root, "ask", "pricing.seats")).toContain("Seats are free");
	const old = new DatabaseSync(join(then, "crosstie.db"));
	expect(old.prepare("SELECT count(*) AS n FROM events").get()?.n).toBe(1);
	old.close();
});

test("a repository that was moved is known by the mark that Crosstie left in it", () => {
	const { run, age } = person();
	const root = repo();
	run(root, "decide", "pricing.trial", "The trial lasts 14 days.");
	age();
	mkdirSync(join(root, ".git/crosstie"), { recursive: true });
	renameSync(join(root, ".git/packrat/id"), join(root, ".git/crosstie/id"));
	rmSync(join(root, ".git/packrat"), { recursive: true });
	const moved = join(temp(), "elsewhere");
	renameSync(root, moved);
	expect(run(moved, "ask", "pricing.trial")).toContain("14 days");
	expect(existsSync(join(moved, ".git/packrat/id"))).toBe(true);
});

test("a database that can't be read is said, not passed over for an empty one", () => {
	const { run, then, now } = person();
	mkdirSync(then);
	writeFileSync(join(then, "crosstie.db"), "not a database");
	expect(() => run(repo(), "projects")).toThrow("can't take over");
	expect(existsSync(join(now, "packrat.db"))).toBe(false);
});
