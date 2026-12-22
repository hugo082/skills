# skills

![Skills](https://img.shields.io/badge/Skills-2-8B5CF6)

This repository is my personal [skills.sh](https://skills.sh/) style knowledge base: a place to document practical, reusable skills I can apply across projects.

## Installation

```bash
vp dlx skills add https://github.com/hugo082/skills
# Or
vp dlx skills add https://github.com/hugo082/skills --skill domain-driven-design
vp dlx skills add https://github.com/hugo082/skills --skill domain-driven-design-for-typescript
vp dlx skills add https://github.com/hugo082/skills --skill specs
vp dlx skills add https://github.com/hugo082/skills --skill prd
vp dlx skills add https://github.com/hugo082/skills --skill research-questions
vp dlx skills add https://github.com/hugo082/skills --skill research
vp dlx skills add https://github.com/hugo082/skills --skill root-cause
vp dlx skills add https://github.com/hugo082/skills --skill system-architecture
vp dlx skills add https://github.com/hugo082/skills --skill program-design
vp dlx skills add https://github.com/hugo082/skills --skill v-slices
vp dlx skills add https://github.com/hugo082/skills --skill work
vp dlx skills add https://github.com/hugo082/skills --skill verify
vp dlx skills add https://github.com/hugo082/skills --skill evidence
vp dlx skills add https://github.com/hugo082/skills --skill ui-variants
vp dlx skills add https://github.com/hugo082/skills --skill orchestrate
vp dlx skills add https://github.com/hugo082/skills --skill orca-wk-prd
vp dlx skills add https://github.com/hugo082/skills --skill orca-wk-task
```

### Codex hooks for `orchestrate`

From this checkout, `pnpm run use` installs the selected skills and adds `Stop` and `SessionStart` to `$CODEX_HOME/hooks.json` (default `~/.codex/hooks.json`). If you already installed `orchestrate` globally with `skills add`, run `bun ~/.agents/skills/orchestrate/scripts/install-codex-hooks.mjs` instead. Repeating the installation preserves existing hooks and skips duplicates.

Open `/hooks` in Codex and review both commands before enabling them. They require Bun and the Houston CLI. The first successful Run publication activates checks for that coordinator in its planning worktree. See the [Codex guide](orchestrate/references/codex.md) for recovery and limitations.

### `anti-slop`

```text
Install anti-slop rules in this repository: run `vp dlx skills use hugo082/skills@anti-slop` and follow the instructions. Do not add the skill to this repository.
```

## Project overlays

Keep project conventions, tracker details and log locations in `~/.agents/skill-overlays/<owner>-<repo>/<skill>/SKILL.md`. For example, `orchestrate` in `grasp-gg/poc.grasp.gg` reads `~/.agents/skill-overlays/grasp-gg-poc.grasp.gg/orchestrate/SKILL.md`. Move an existing Claude overlay there to share it with Codex.

`orchestrate` runs `scripts/overlay.sh <skill> <repo path>` at startup. The script derives the project key from the Git origin and loads the first matching file under these roots, in order.

| Session         | Detection                               | Search order                                          |
| --------------- | --------------------------------------- | ----------------------------------------------------- |
| Codex           | `CODEX_THREAD_ID` or `CODEX_SESSION_ID` | `~/.agents`, `$CODEX_HOME` if set, `~/.codex`         |
| Claude Code     | `CLAUDECODE` or `CLAUDE_SESSION_ID`     | `~/.agents`, `$CLAUDE_CONFIG_DIR` if set, `~/.claude` |
| Both or neither | Ambiguous or unknown session            | `~/.agents` only                                      |

The script prints `overlay: <file>` followed by the contents, or `overlay: none (<shared path>)` if no file matches. It exits 1 if the repository has no origin.

## Skills index

- [`domain-driven-design`](./domain-driven-design/) — foundations and practical patterns for applying DDD in real systems.
- [`domain-driven-design-for-typescript`](./domain-driven-design-for-typescript/) — opinionated, functional-first DDD implementation structure for modern TypeScript (ESM), dependency-agnostic, and class-free.
- [`specs`](./specs/) — define domain models, invariants and external promises in `SPEC.md` and linked context files.
- [`prd`](./prd/) — templates and guidelines for writing Product Requirements Documents.
- [`research-questions`](./research-questions/) — turn a feature request into objective questions about how the current system works.
- [`research`](./research/) — document how the current system works, answering research questions without knowledge of the planned change.
- [`root-cause`](./root-cause/) — templates and guidelines for writing root cause diagnostics documents.
- [`system-architecture`](./system-architecture/) — templates and guidelines for writing system architecture documents based on product requirements.
- [`program-design`](./program-design/) — templates and guidelines for writing program design documents.
- [`v-slices`](./v-slices/) — split a task into smaller vertical slices.
- [`work`](./work/) — working on a task via git best practices and repo conventions.
- [`verify`](./verify/) — `/verify`, or run by `work` with a brief ([`references/brief.md`](./verify/references/brief.md)): check that a change works by running the app, driving the changed flow at its surface, probing around it, and reporting a PASS/FAIL/BLOCKED/SKIP verdict with evidence. Extracted from Claude Code's bundled `/verify` (2.1.345).
- [`evidence`](./evidence/) — capture, build and publish PR evidence as pull request artifacts: visual diffs, recordings of web (Playwright) and terminal (VHS) flows, verify results, code tours, metric dashboards.
- [`ui-variants`](./ui-variants/) — design a UI change by comparing 3 variants in the running app, built by independent sub-agents, until the user validates one. Ships a floating variant picker with no dependency ([`assets/variant-picker.ts`](./ui-variants/assets/variant-picker.ts)).
- [`orchestrate`](./orchestrate/) — user-invoked `/orchestrate`: deliver a detailed input end to end as the coordinator of one Run; discover and grow a roadmap DAG of tasks (changes, research, monitoring, operations) that lives only as the Houston tasks of the Run's Mission, one background subagent per worker in the task's own worktree, one PR per implementation task.
- [`orca-wk-prd`](./orca-wk-prd/) — user-invoked `/orca:wk:prd`: run the research → PRD → architecture → slices → per-slice design and work pipeline as an Orca coordinator, one supervised session per stage.
- [`orca-wk-task`](./orca-wk-task/) — user-invoked `/orca:wk:task`: run the research → design → work pipeline for a change that needs no PRD, as an Orca coordinator, one supervised session per stage.
- [`anti-slop`](./anti-slop/) — install and update anti-slop in a repository: upstream dmmulroy/anti-slop through its own skill, plus our overlay (the `no-comments` rule, its comment inventory and diff gate, and a comment review prompt for a sub-agent). Run it from the installing session; it is never added to a repository.
