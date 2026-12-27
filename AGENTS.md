# Working here

Packrat is the one place that says what is true for a project. `src` runs on someone's own computer, and `cloud` is the paid service that chats on the web can reach. Read `docs/design.md` before any work on the memory, and `cloud/README.md` before any on the service.

- `pnpm fix` and `pnpm check` before you call anything done.
- Node runs our TypeScript as it is: import with `.ts`, no enums, no parameter properties. No new dependency if 40 lines do it; say why in the commit when you add one.
- [Potluck](https://github.com/kaiserarg/potluck), the hub, uses `src` as a library, by the names in `exports`. Node runs no TypeScript inside `node_modules`, so it has to be a workspace package there, not an installed one.
- Text from models, repositories and the web is untrusted. Never put it into HTML, a shell, SQL or a path without checking.
- What is written stays readable: a database, an export and a log from an older version, also from when it was called Crosstie.
- A test covers what can go wrong, not what the types already say. Tests use no network.
- Comments say why, where it isn't plain. No comment that repeats the code.
- No secrets, keys or personal data in the repository, and no claims in docs that weren't checked.
