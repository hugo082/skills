# Codex

Invoke `$orchestrate <input>` or `$orchestrate resume <tracking entity>`.

**Houston resume command.** For a resumable Codex CLI session, substitute
the current `CODEX_THREAD_ID` when declaring the Mission. Keep the dollar
sign literal in the stored prompt.

```sh
cd '<planning worktree>' && codex resume '<thread id>' '$orchestrate resume <tracking entity>'
```

If the client cannot reopen that thread, omit the optional `--resume`
argument and give the user the manual resume prompt and planning worktree.

**Workers.** Start a subagent with the worker spec and keep its agent ID.
Send task edits to the live agent. For `needs-input`, use the client's
follow-up action to resume that same agent with the answer.

**Inbox.** Run `houston inbox wait` in a shell session and retain its
handle. Collect output from that session while processing worker events.
Check for an existing wait before starting another after recovery.
An open shell alone does not guarantee a new turn when a message arrives.

**Measurements.** Use a one-shot scheduler only if it can deliver
`orchestrate: measure <task id>` to this Run at the requested time.
If a required wake-up is unavailable, open a Houston blocker Request
for the task and explain how to resume manually.

**Stop.** This skill does not register a Codex hook. Apply the End of turn
checks yourself. For a hook scoped to the coordinator's Run,
`bun <skill dir>/scripts/run.js hook-stop` accepts the Codex Stop payload
on stdin. It checks state publication, the final state line and Houston
acknowledgements. Codex omits background task and timer counts, so verify
the inbox wait, live workers and scheduled measurements directly.
Keep this hook out of unrelated sessions, which have no Run to publish.

**Recovery.** After compaction, run `bun <skill dir>/scripts/run.js dir`
in the planning worktree, read its `state.json`, then run
`houston thread list --kind request` and `houston task list` before acting.
