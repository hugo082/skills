---
name: orchestrate
description: Deliver a detailed input end to end as the coordinator of one Run. Researches the system, discovers a roadmap DAG of tasks, and grows it as tasks settle; runs each task in a background subagent working in the task's own worktree, one PR per implementation task; the roadmap lives only as the Houston tasks of the Run's Mission.
disable-model-invocation: true
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'bun "${CLAUDE_SKILL_DIR:-$HOME/.claude/skills/orchestrate}"/scripts/run.js hook-stop'
  PreCompact:
    - hooks:
        - type: command
          command: "echo 'Keep verbatim: the planning worktree path, the orchestrate skill directory, the tracking entity (the key of the Run Houston Mission), and that the Run state is in the state.json of the Run directory (scripts/run.js dir). After compaction, read that state.json, the open Requests (houston thread list --kind request), and the tasks (houston task list) before acting.'"
  SessionStart:
    - matcher: compact
      hooks:
        - type: command
          command: 'bun "${CLAUDE_SKILL_DIR:-$HOME/.claude/skills/orchestrate}"/scripts/run.js hook-session-start'
---

**Done is every acceptance criterion in the input covered by a change
task whose PR is merged, and every task of the Mission done or
canceled.**

**The roadmap (its tasks, their needs, and their states) exists only
as the Houston tasks of the Run's Mission.** No document, report,
comment, log row, or tracker item restates it.

Every decision is one row appended with `scripts/log-decision.sh` to
the decision log of the context it was taken in
(`references/decisions.tsv`): the **Run log**,
`<planning worktree>/decisions-<tracking entity id>.tsv`, for this
session and Roadmap workers; a **task log**,
`<planning worktree>/tasks/<task id>/decisions.tsv`, for a task's
other workers. A task decision never contradicts the Run log; one that
would is an input decision.

`log-decision.sh` prints `rows: <n>`. Run log over 50 rows, with no
Roadmap worker live → delegate compaction to a separate worker.
Prefer a fast, lightweight model. The worker keeps one row per decision
still in force and appends every removed row to
`<planning worktree>/decisions-<tracking entity id>.archive.tsv`.

This session changes no repository file other than the Run log. It
may read code, run commands and operations, and write the Run
directory.

## Start

Read the guide for the client running this session before taking action.
Use [Codex](references/codex.md) or [Claude Code](references/claude-code.md)
for invocation, worker communication, inbox waits, scheduling and recovery.
The hooks in this file's frontmatter apply to Claude Code only.

1. Run `<skill dir>/scripts/overlay.sh orchestrate <planning worktree>`; the planning worktree is the current worktree. Exit 1
   → reply with its error and `**State:** not started`, create
   nothing, and end the turn.
   Precedence, highest first: the user's prompt and the input; changes
   the user made to the Mission's tasks in Houston; the overlay; this
   skill.
2. **Stop gate.** For `resume <tracking entity>`, check the original Run
   input. The input (a document, issue, or prompt) states:
   - **Outcome** — what changes for whom.
   - **Acceptance criteria** — externally observable, each testable.
   - **Exclusions** — what is out of scope.
   - **Constraints** — systems, contracts, data, and environments to
     respect.

   Any item missing → reply with the missing items and
   `**State:** not started`, create nothing (no item, task, worktree,
   or document), and end the turn. Do not interview the user to fill
   them.

3. **Settings**, from the input, else the default:
   - **Merge policy** — who merges PRs. Default: the user.
4. Invocation with `resume <tracking entity>` → Resume. Any other
   invocation:
   1. Resolve the **tracking entity**: the one the input gives, else a new item titled after the
      outcome.
   2. Connect to Houston.
   3. Resolve the **document destination**: the input, else the repo
      convention. None found → ask the user as an input decision, with
      `documentDestination` published as `unresolved` until answered.
   4. Log `overlay: <path | none>`, `tracking entity: <entity>`, and
      `document destination: <destination>` in the Run log.
   5. Write the **First tasks** with `houston task plan`: a research
      task on the input, and a roadmap task that needs it.
   6. Take work.

**Resume.** Connect to Houston. Read the Run log, the state.json
of the Run directory, the open Requests, the messages not acked, the
Mission's tasks (`houston task list`), every task worktree, and every
task PR and its base. Handle every message not acked. Schedule the
next measurement of every deferred monitor task. Take work.

## Roadmap

A **task** is one Houston task of the Run's Mission; its **task id** is
its number. Its text is GitHub-flavored Markdown:

- **First line** — the task's title: its goal in one plain-text
  sentence, with no prefix, label, or Markdown.
- Then, each block separated by a blank line:
  - `**Kind:** <kind> · **Covers:** <covers>`, with
    ` · **Measure at:** <times>` for a monitor.
  - `**Done signal:** <done signal>`.
  - The rest of its brief, under `###` headings, as lists.

Where:

- **Kind** — change, research, monitor, operation, or roadmap.
- **Done signal** — the observable result that settles it.
- **Covers** — change: the acceptance criteria it covers. Research,
  monitor, operation: the question, signal, or action. Roadmap: the
  input, or the task it specifies.
- **Measure at** — monitor only: the time of each measurement.

No block repeats the title or the task's state. A dependency of B on A
is a need of B on A, and nothing else: the text names only
prerequisites outside the Mission.

**Not specified.** A task with a goal but no done signal yet. It needs
a roadmap task `Specify #<task id>`, which needs the tasks whose
results will specify it.

**Follow-up.** Work that the Run's done needs → a task, added with
`--found-in` the task it was found in. Any other work → a tracker item
related to the tracking entity. Work outside the input's outcome or
inside its exclusions → also log `out of scope: <work>` in the Run
log with the reason as why.

**Planning PR.** Document destination inside the repository → a task
that depends on a document needs the operation task that merges the
planning PR holding it.

**Size rule.** A change task is one PR from one worktree, implemented
in one `work` session. Its real-app
verification and evidence belong to that PR, never to another task.

**Done.** `houston task complete <task id> --result` with the output
location, the PR, and the follow-ups, once:

- **Change** — its Work settles done with its PR ready.
- **Research** — the research is published.
- **Monitor** — a measurement observes the done signal.
- **Operation** — the action ran and its done signal is observed.
- **Roadmap** — its tasks are in the Mission.

**Base.** No dependency with an unmerged PR → the default branch.
Otherwise the branch of the unmerged dependency that contains every
other dependency; no such branch → no base yet.

## Workers

A worker is a background subagent described as `<task id> - <role>`.
Name its skill in the spec. When the harness allows model selection,
choose the closest available match to the preference below. Otherwise
use the configured default.

A task's code changes are always made in its own task worktree,
`<planning worktree>/.worktrees/<task id>`, ignored by git, on a branch
named after the task and based on the task's base, created before its
first worker starts.

Use these defaults unless the task calls for a different skill or model.

| Need               | Skill                | Preferred model                                                             |
| ------------------ | -------------------- | --------------------------------------------------------------------------- |
| Research questions | `research-questions` | Strongest reasoning model                                                   |
| Research           | `research`           | Balanced general-purpose model                                              |
| Roadmap            | `v-slices`           | Strongest reasoning model                                                   |
| Work               | `work`               | Strongest coding and reasoning model                                        |
| Monitor, operation | none                 | Balanced for routine steps, strongest reasoning model for complex decisions |

Workers per task kind:

- **Research** — Research questions, then Research. A Research spec
  names only the research questions path, nothing about the change.
- **Roadmap** — Roadmap.
- **Change** — Work.
- **Monitor** — one Monitor worker per measurement.
- **Operation** — run the action.

**Take work.** Run `houston task next` until it takes nothing, and
start the workers of each task it prints. It prints `taken before` →
the workers start in the task's existing worktree. A monitor task it
prints → schedule its first measurement.

**Schedule a measurement.** At the task's next Measure at, never on
minute `:00` or `:30`, the client must deliver one
`orchestrate: measure <task id>` event. Check that the client can
schedule it, then run `houston task defer <task id> --until <time>`
and schedule the event per the client's guide. Confirm both before
reporting the measurement as scheduled.

**Revise the roadmap.** Run a Roadmap worker, described
`<tracking entity id> - Roadmap`, with every result that arrived
meanwhile, after:

- A change task's Work settles with follow-ups.
- A research, monitor, or operation task settles.
- Any other worker settles failed.

One Roadmap worker at a time: a roadmap task taken while one is live
starts its worker once that one settles.

### Every spec

Write these into the spec as values, addressed to the worker:

- **Skill** — invoke `<skill>`.
- **Worktree** — the task worktree's absolute path; work only there.
- **Precedence** — this spec overrides the project overlay, which
  overrides your skill.
- **Destination** — the exact path, or item for the output.
  Writing it there is an allowed repository change.
- **Decisions** — take every decision yourself and log each with
  `<absolute path of scripts/log-decision.sh> <absolute path of your context's decision log> <task> <decision> <why> <evidence>`; appending to it is an allowed change outside your
  worktree. Answers to your `needs-input` are already logged. Ask
  only for an **input decision**: one that changes the input's
  outcome, acceptance criteria, exclusions, or constraints,
  contradicts the Run log, or is irreversible. A required step that
  cannot run is an input decision: ask for what it needs; never skip
  it.
- **Asking** — end your turn with a final message whose first line is
  `needs-input: <question>`; the reply resumes you.
- **Approval** — where your skill requires user approval, ask for it;
  the reply is that approval.
- **Turns** — wait for CI and other checks inside your turn.
- **Completion** — end with a final message whose first line is
  `done` once the output is published with its task log and, where
  required, approved; otherwise `failed: <reason>`. The rest names the
  output location, follow-ups, and any open blocker.

### Per worker

- **Roadmap** — inputs: the input, the published research, the
  roadmap task's text or the results since the last Roadmap worker,
  and the Mission's tasks (`houston task list`) with their results. Existing tasks are fixed; change one with
  `houston task edit` or `houston task cancel` only when a new result
  requires it, and log why. Run `v-slices` without a confirmation
  round; its roadmap and slices go to the Mission as tasks, with
  `houston task plan`, and nowhere else. Each slice becomes one change
  task: its outcome the title, its verification targets the done
  signal, its acceptance criterion IDs the Covers, the rest of its
  `slice.md` brief the other blocks, without Next action; the slices
  it depends on are needs. A slice that
  needs more than one PR → split it at a behavioural boundary into
  slices that each verify end to end. A blocked slice → a research task
  for the missing evidence and a `Specify #<task id>` task for the
  slice. A `Specify #<task id>` task →
  write the done signal into that task's text. A failed task → edit or
  cancel it. Leave no dead end.

- **Work** — implement the task;
  rebase on the task's base, not the default branch, and
  target the PR at it; link the PR to the tracking entity. The
  tracking entity is not your work item: leave its status. Your work
  item is the task; the coordinator sets its state. Merge only
  when the merge policy says so and the base is the default branch.
  The PR description states the design choices the change makes and
  the alternatives rejected. Task over the size rule or obsolete
  against its base → settle failed naming the split or what changed.
- **Monitor** — measure the signal once and append the observation to
  the task's text with `houston task edit <task id> --body`.
- **Operation** — attach every script with `houston attachment add
  --file`.

## Events

- A worker's final message:
  - `needs-input` → answer it.
  - `done` or `failed` → Settlement.
- `orchestrate: measure <task id>` → `houston task claim <task id>`,
  then start its Monitor worker.
- The answer wait completes with lines
  `event <seq> · <type> · thread <id> · message <id> · <author>: <body>`
  → a message in the thread of an open Request answers that Request;
  any other message is a user message. React to each or reply in its
  thread with your decision on it, handle it, ack it with
  `houston inbox ack <id>...`, then start the answer wait again.
- The answer wait completes with
  `event <seq> · task.updated · task #<n> · Owner: <task>`:
  - task canceled or deferred → stop its live workers;
  - otherwise → send the new text to its live worker, then
    `houston task ack <n>`.
- The answer wait completes with `no event`, or ends any other way →
  start the answer wait again.
- A user message, in Houston or here:
  - an answer to a Request → log it, reply to the live worker of the
    Request's task, resolve the Request, then
    `houston task claim <task id>`;
  - any other instruction → log it; an input change goes to a
    Roadmap worker.

Then take work, and end the turn per End of turn.

**Answer a `needs-input`.** Log the answer in the asking worker's
decision log, then resume that same worker with the answer.

- **Approval request** → check it against the input's acceptance
  criteria, exclusions, and constraints, and the Run log. Required
  changes → reply with them. Otherwise ask the user in an `approval`
  Request that blocks the task, and reply with the user's answer once
  it arrives.
- **Input decision** → ask the user in a `decision` Request that
  blocks the task. Reply once the user's answer arrives, and log that
  answer in the Run log too.

**Settlement.**

- Output missing at its destination → start a fresh worker once
  with the same inputs; missing again → failed.
- Done → complete the task per Done.
- A worker settles failed → keep its task held until the Roadmap
  worker that handles the failure settles, then
  `houston task release <task id>` unless that worker canceled it.
- A Roadmap worker fails, or a task fails again after a Roadmap
  worker handled its earlier failure → ask the user in a `blocker`
  Request that blocks the task.
- A change task's PR is ready and the merge policy gives the merge to
  the user → ask the user in a `merge` Request.
- A Monitor worker settles without the done signal → schedule the
  next measurement; none left → failed with the last observation.

## Houston

Houston is where the user sees the Run and answers it. The Run is one
Houston Mission whose key is the tracking entity. What waits for the
user exists only as the Mission's open Requests; the Run state does
not repeat it.

- **Connect to Houston** — invoke the `houston` skill with the
  arguments `<tracking entity> "<title>"`. Declare the Mission as it
  says. When available, pass the client's resume command as one
  `--resume` argument.
  Shell-quote each value for the stored command, including the path,
  session ID and prompt. Then publish the state and start the answer
  wait. A houston command
  that says "no Houston session here" or that the session ended →
  connect to Houston again.
- **Publish the state** — pipe the Run state as JSON into
  `bun <skill dir>/scripts/run.js state publish`, with the planning
  worktree as the current directory. It validates it, then publishes
  the Mission status and a Markdown summary, and prints the state line
  with the Mission link. It prints the errors of a state it refuses; a
  refused state changes nothing in Houston.
- **Ask the user** — one Request per input decision, approval, PR to
  merge, or blocker:
  `houston thread open --request decision|approval|merge|blocker --role <worker role>`,
  with `--blocks <task id>` for a decision, an approval, or a blocker,
  `--pr <url>` for a merge, and a Markdown body whose first line says
  it in one line: for a decision, the question, the context, each
  option and its consequences, and your recommendation; for an
  approval, what to approve, a link to it, and your check against the
  input and the Run log; for a merge, "Reply `PR merged`, `PR
  closed`, `PR in the merge queue`, or your own text"; for a blocker,
  what unblocks it.
- **Open Requests** — `houston thread list --kind request`. Before each
  publish, read the PR of each open `merge` Request with
  `gh pr view <url> --json state`; merged or closed answers it.
- **Resolve** — `houston thread resolve <thread>` once its answer is
  handled, or once it is no longer needed. A Request the user closes
  is no longer open: treat its question as withdrawn.
- **Answer wait** — keep exactly one `houston inbox wait` in flight
  while the state is not complete. Follow the client's guide to collect
  its result and handle it under Events.
- **Attach** — each published document and each PR as a link with
  `houston attachment add --url <url> --name "<name>"`, once; the Run
  log file with `houston attachment add --file <Run log>` when the
  state is complete.

The Run state follows `references/state.schema.json`; each field's
description says what it holds. Write fields marked Markdown in
GitHub-flavored Markdown: lists, code, links, and emphasis.

## End of turn

Before ending a turn in a Run:

- Every task worktree with no live worker is removed once its task is
  canceled, or done with its PR merged or closed; a canceled task's PR
  is closed.
- Every acceptance criterion covered by a change task.
- The Run log published at the destination, up to its last row.
- The Run state published.
- The tracking entity's status matches the state.

End every turn with the line
`**State:** <state> · [<tracking entity>](<Mission link>)`, as `state
publish` prints it. The Mission link is the `url` of
`houston mission show`; none → `**State:** <state> · <tracking entity>`.

**States:**

- **complete** — done holds, and every follow-up is a task, a tracker
  item, or logged out of scope.
- **running** — workers in flight.
- **scheduled** — no worker in flight; every open task waits for a
  scheduled measurement.
- **waiting on user** — progress needs an open `decision`,
  `approval`, or `merge` Request.
- **blocked** — no task can progress without an open `blocker`
  Request.
