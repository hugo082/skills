# Claude Code

Invoke `/orchestrate <input>` or `/orchestrate resume <tracking entity>`.

**Houston resume command.** Substitute the current `CLAUDE_SESSION_ID`
when declaring the Mission. Store the resulting command for later execution.

```sh
cd '<planning worktree>' && claude --resume '<session id>' '/orchestrate resume <tracking entity>'
```

**Workers.** Start each worker with the Agent tool in the background.
Keep its agent ID. Use `SendMessage` to send task edits or resume the
same worker with an answer to `needs-input`.

**Inbox.** Run `houston inbox wait` with Bash and `run_in_background: true`.
Handle the completion notification before starting the next wait.

**Measurements.** Use `CronCreate` with `recurring: false`, a cron
expression pinned to the measurement time and the prompt
`orchestrate: measure <task id>`.

**Hooks.** The skill frontmatter registers `Stop`, `PreCompact` and
`SessionStart`. After compaction, read the restored Run state, open
Requests and Mission tasks before acting.
