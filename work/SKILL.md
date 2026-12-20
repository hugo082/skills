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

**For every change, start a fresh sub-agent to run the `verify` skill.**
Give it only the completed [verification brief](<skill>/verify/references/brief.md).
Wait for its verdict.

- FAIL → fix, then start a fresh verifier with a new brief on the new head.
- Blocked needs → ask the user for them. Never skip verification.

## Deliver

- PR already merged → never push to its branch. Branch from the PR's
  base and open a new PR.
- Rebase on the latest PR base branch: the repo's default branch unless
  the request names another.
- If the repo provides an anti-slop `rules/no-comment/comment-reviewer.md`
  prompt, start a read-only sub-agent with that prompt, its path and the
  PR base ref. Fix each `DELETE` and `MUST KILL`. Verify or delete each
  `UNSURE`. Repeat the review if the diff changes.
- Push and open the PR.

## Finish

- **CI** — every check on the PR's head commit is green, or each failing
  check is shown with log evidence to fail on the base branch too. Not: checks
  pass locally.
- **Verification** — the verifier's verdict on the final code is PASS
  or SKIP.
- **Reviews** — every review comment has a fix or a reply.
- **History** — after the last change, a sub-agent rewrites
  the branch into atomic commits, never the main session. Prefer a
  balanced general-purpose model when available. Rewrite only
  the commits after the head of the previous rewrite; with no previous
  rewrite, start from the merge base with the PR's base branch. One
  logical change per commit, with a message that names it. No fixup, WIP, or review-round commits.
  Push with `--force-with-lease`; the CI check above applies to the
  rewritten head.
- **Artifacts** — after the last push, the PR has artifacts made with the
  `evidence` skill: the verify results with the visual proof of each
  criterion, unless the verdict is SKIP, and any other that helps its
  review, such as an assessment, a code tour or a performance analysis.

## Report

Final message:

```
## <one-line what changed>

**PR:** <link>
**CI:** green | <each failing check + log evidence it fails on the base branch>
**Artifacts:** <URL of each artifact> | no verify results: <reason no person sees a different output>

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
