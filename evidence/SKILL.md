---
name: evidence
description: Capture, compose and publish evidence of a behaviour — annotated before/after screenshots, recordings of web and terminal flows, performance measurements. Use when you validate a behaviour, prove what a change does, or take screenshots for a PR.
---

## Pick the format

- A difference between two states (layout, text, badge, message, output) → before and after screenshots.
- Behaviour over time (transition, drag, loading, multi-step flow, streaming terminal output) → a recording.
- Logic spread over several files → a code tour.
- Speed, size or cost → before and after measurements.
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

## Compose

Optional tools; `scripts/evidence --help` has the formats:

```bash
scripts/evidence page BODY.html -o OUT.html        # self-contained HTML page: visual diff, recording player, results
scripts/evidence compose SPEC.json -o evidence.png # one annotated image
```

Example bodies for `page`, to adapt: [verify results](examples/verify-results.html), [code tour](examples/code-tour.html), [performance](examples/performance.html).

## Publish

On a GitHub PR, publish artifacts after the last push: each one belongs to the head commit (`gh extension install github/gh-pr-artifact` when missing).

```bash
gh pr-artifact publish <PR> 'results.html#Verify results' 'tour.html#Code tour'
gh pr-artifact publish <PR> 'notes.md#Assessment' --attach evidence.png --attach flow.webm
```

- HTML: inline event handlers and `data:` images work; `<script>`, `<video>` and external files are blocked.
- Markdown: reference attached files by their local path. Images up to 10 MB, videos up to 100 MB.
