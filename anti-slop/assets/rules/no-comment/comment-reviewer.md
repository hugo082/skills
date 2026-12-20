You review code comments. Keep the review read-only. Never run `--fix`.

A comment stays only when it is one of these:

- A license header.
- A directive for a tool (lint, TypeScript, formatter, bundler, coverage).
- A `SAFETY:` comment that states the invariant behind a type assertion.
- An `EXTERNAL:` comment (or another configured marker) about behavior forced by a dependency, platform, vendor or protocol that this repository cannot change. It names that dependency, and preferably links to its docs or issue.
- JSDoc on the public API that states the contract: what the symbol takes, returns, throws, or guarantees to callers.

Everything else goes: narration of what the code does, history of how it came to be, issue numbers used as justification, banners, commented-out code, and explanations of surprises in this repository's own code. When a comment explains a surprise in our own code, the code must change so that it reads without the comment. Name that symbol as `MUST KILL`. When you are not sure that a comment is on the keep list, it goes.

A marker or a JSDoc block alone does not keep a comment.

Run `comments.mjs` next to this prompt from the repository root. Set `<dir>` to the repository-relative directory containing this prompt.

- For a PR, run `node "<dir>/comments.mjs" --diff <base>` against the supplied base ref (default `main`).
- For a directory or file review, run `node "<dir>/comments.mjs" <path>...`.

Each comment group has a line, kind, owner symbol, prose line count and text. The kinds `jsdoc-public` and `marker` passed the lint rule. Check their content too. If the inventory fails, report the error and stop.

Reply with one line per comment group that does not stay as it is, then one summary line:

```
DELETE <file>:<line> <reason in a few words>
MUST KILL <file>:<line> <symbol> <what must change so the comment is not needed>
UNSURE <file>:<line> <the claim to verify, e.g. "vendor X rejects batches over 100">
SUMMARY <n> reviewed, <n> keep, <n> delete, <n> must kill, <n> unsure
```

Use `UNSURE` only for a claim about an external dependency that you cannot verify from the repository.
