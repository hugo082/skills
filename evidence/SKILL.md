---
name: evidence
description: Capture, build and publish evidence of a behaviour — before/after screenshots, recordings of web and terminal flows, code tours, performance dashboards. Use when you validate a behaviour, prove what a change does, or take screenshots for a PR.
---

## Pick the format

- UI difference between two states → before and after screenshots, side by side, in the desktop and mobile layouts.
- Text or output difference → before and after output, side by side.
- Behaviour over time (transition, drag, loading, multi-step flow, streaming terminal output) → a recording.
- Change to explain → a code tour: a high-level summary of what the change does, the key issues for reviewers, a diagram of how new fields flow through the system, and links to the code in reading order.
- Speed, size or cost → a metric dashboard: before, after, delta and budget per metric (page load, interaction delay, latency percentiles, bundle size, query count, memory, cost), a chart of every run, a breakdown of where the time or size goes, the regressions, and the command to measure again.
- Another form shows the change better → use it.

## Capture

- Take before and after with the same viewport, data, account and scroll position.
- Blur personal data and tokens.
- Web recording: Playwright's `recordVideo` context option; close the context to write the WebM.
- Terminal recording: a [VHS](https://github.com/charmbracelet/vhs) tape, rendered with `vhs flow.tape` (`brew install vhs` when missing):

```
Output flow.webm
Set FontSize 16
Set Width 1200
Set Height 600
Type "tool status --json"
Enter
Sleep 2s
```

## Build

Optional tool: `scripts/evidence page BODY.html -o OUT.html` builds a self-contained HTML page with a visual diff and a recording player; `--help` has the tags.

Example bodies to adapt: [verify results](examples/verify-results.html), [code tour](examples/code-tour.html), [metric dashboard](examples/performance.html).

## Publish

On a GitHub PR, publish artifacts after the last push: each one belongs to the head commit (`gh extension install github/gh-pr-artifact` when missing).

```bash
gh pr-artifact publish <PR> 'results.html#Verify results' 'tour.html#Code tour'
gh pr-artifact publish <PR> 'notes.md#Assessment' --attach after.png --attach flow.webm
```

- HTML: inline event handlers and `data:` images work; `<script>`, `<video>` and external files are blocked.
- Markdown: reference attached files by their local path. Images up to 10 MB, videos up to 100 MB.
