---
name: work
description: Implement user-requested software changes, verify the result, and deliver reviewable work. Use when the user asks to implement a feature, fix a bug, refactor code, or complete a task or issue.
---

**Done is a PR with green CI, passing verification, every review
comment answered, and an atomic commit history.** A passing local run is not done.

**No gates.** Do not wait on a slice label, design document, approval
record, or workflow status. Use existing plans and designs as context.

## Read the request

- Work item referenced → read its description, discussion, linked
  context, and dependencies.
- Design term with more than one reading → state the reading you build
  in your first reply.
- Missing information blocks progress → ask. Do not invent it.
- Work item with a status in its tracker → keep the status in sync
  with the work: started when you start, in review when its PR is
  ready for review, done when it merges.

**Scope is the request.** Do not expand it to unrelated work.

## Build

- Commit as you go. History does not need to be clean yet.
- Run the repo's full check command, not a subset.

## Verify

**Run the** `verify` **skill on every change.** Its only input is a brief filled per [`verify`'s brief](<skill>/verify/references/brief.md).

- FAIL → fix, then verify again with a new brief on the new head.
- Blocked needs → ask the user for them. Never skip verification.

## Deliver

- Rebase on the latest PR base branch: the repo's default branch unless
  the request names another. Push and open a PR.
- PR already merged → never push to its branch. Branch from the PR's
  base and open a new PR.

## Finish

- **CI** — every check on the PR's head commit is green, or each failing
  check is shown with log evidence to fail on the base branch too. Not: checks
  pass locally.
- **Verification** — the verifier's verdict on the final code is PASS
  or SKIP.
- **Reviews** — every review comment has a fix or a reply.
- **Comments** — repo has a `comment-reviewer` agent → run it on the
  final diff; every `DELETE` and `MUST KILL` is fixed, every `UNSURE` is
  verified or deleted.
- **History** — after the last change, a `sonnet` sub-agent rewrites
  the branch into atomic commits, never the main session. Rewrite only
  the commits after the head of the previous rewrite; with no previous
  rewrite, start from the merge base with the PR's base branch. One
  logical change per commit, with a message that names it. No fixup, WIP, or review-round commits.
  Push with `--force-with-lease`; the CI check above applies to the
  rewritten head.
- **Artifacts** — after the last push, the PR has:
  - `Evidence`: verdict and composed image or recording per acceptance
    criterion; none when the verdict is SKIP.
  - `Visual Diff`: the verifier's visual diff, when it made one.
  - `Assessment`: what changed, and reviewer focus: each check with its
    input and expected result.

  ```bash
  gh pr-artifact publish <PR> Evidence.md#Evidence Assessment.md#Assessment 'visual-diff.html#Visual Diff' --attach evidence.png
  ```

## Report

Final message:

```
## <one-line what changed>

**PR:** <link>
**CI:** green | <each failing check + log evidence it fails on the base branch>
**Artifacts:** <URL of each artifact> | no `Evidence`: <reason no person sees a different output>

### Changes
<what changed>

### Verification
<checks run, verifier verdict per acceptance criterion>

### Not run
<checks that were unavailable or not run, or "none">

### Limitations
<remaining limitations, or "none">

### Outside the repo
<every change made outside the repo, or "none">
```
