---
name: anti-slop
description: Install or update anti-slop in a repository, the dmmulroy/anti-slop Oxlint rules plus this overlay of extra rules (no-comments with its gate and review prompt). Use when adding anti-slop to a repository, picking up a new upstream or overlay version, or migrating an existing installation.
---

# anti-slop

Two layers, side by side in the repository:

- **Upstream**: [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop).
- **Overlay**: `assets/` of this skill, a separate Oxlint plugin `anti-slop-overlay` that imports only `vite-plus/lint/plugins`. It was tested with upstream `13909c9e` and oxlint 1.97.0 (vite-plus 1.10.0).

Neither skill is added to the repository.

## Install or update

1. **Upstream.** Make sure that the upstream anti-slop plugin is installed and current. If it is not, install or update it with [its skill](https://github.com/dmmulroy/anti-slop/tree/main/skills/install-anti-slop).
2. **Overlay.**
   - Fresh install: copy all of `assets/` to a directory that fits the repository's tooling layout, such as next to the upstream plugin.
   - Existing overlay: merge this skill's files into the installed ones three-way. The base is `https://raw.githubusercontent.com/hugo082/skills/<revision>/anti-slop/assets/<path>` at the revision recorded by the last install. Keep local edits. Ask the user when both sides changed the same behavior.
   - When upgrading from a custom reviewer, merge any local prompt edits from `.claude/agents/comment-reviewer.md` or its equivalent into `rules/no-comment/comment-reviewer.md` in the overlay. Remove the old agent definition only if the previous install created it and no other workflow uses it.
   - Add the overlay directory to the lint and format ignore patterns, and register its `index.ts` in `jsPlugins` under the name `anti-slop-overlay`.
3. **Rules.**
   - For each overlay rule, follow `assets/rules/<rule>/README.md` for options and rollout.
   - Keep the `no-comments` `markers` a superset of the markers of upstream `require-safety-comment-for-type-assertion`.
   - Make sure that no hook runs `--fix-suggestions`.
4. **Agent instructions.** Add or update the following instruction in the repository's `AGENTS.md`, `CLAUDE.md` or equivalent. Replace `<overlay>` with the installed repository-relative path. Update any PR workflow owned by the repository to use the same prompt.

   > No comments except directives, SAFETY:/EXTERNAL: markers and ≤3-line JSDoc on exports. Before opening a PR, start a read-only sub-agent with the prompt at `<overlay>/rules/no-comment/comment-reviewer.md`. Pass the prompt path and PR base ref. Resolve its findings before opening the PR.

5. **Verify.**
   - Run the review as instructed above and check that the sub-agent can find the inventory and return a summary.
   - Run the repository's lint and typecheck (`vp check` for Vite+).
   - Run `comments.mjs --all` on the source tree: it must load the plugin and give a baseline per kind.
   - Lint a scratch file that has a narration comment: the lint must fail on it.
   - Report findings in owned source. Fix them only when the user asked for a cleanup, and never by suppressing rules or lowering severities.
6. **Record.** In the install commit message, record the skill revision (`git ls-remote https://github.com/hugo082/skills HEAD`) and the local deviations. That skill revision is the base of the next overlay update.
