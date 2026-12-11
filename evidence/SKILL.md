---
name: evidence
description: Capture, compose and publish the evidence of a change for a PR — before/after screenshots composed into one annotated image, GIF recordings of web and terminal flows. Use when a verification needs to show a reviewer what a change does.
---

## Pick the format

- A difference between two states (layout, text, badge, message, output) → before and after screenshots.
- Behaviour over time (transition, animation, drag, loading, multi-step flow, streaming terminal output) → a GIF, plus screenshots of its end states.

## Screenshots

- Take before and after with the same viewport, data, account and scroll position.
- Compose them into one annotated image:

```bash
scripts/evidence --help                            # spec format
scripts/evidence compose SPEC.json -o evidence.png
```

- Blur personal data and tokens with `blur` annotations.

## Web GIF

1. Record the browser with Playwright's `recordVideo` context option; close the context to write the video.
2. Convert it:

```bash
scripts/evidence gif VIDEO.webm -o flow.gif [--start S] [--end S]
```

## Terminal GIF

Write a [VHS](https://github.com/charmbracelet/vhs) tape and render it with `vhs flow.tape` (`brew install vhs` when missing):

```
Output flow.gif
Set FontSize 16
Set Width 1200
Set Height 600
Set Theme "Catppuccin Mocha"
Type "tool status --json"
Enter
Sleep 2s
```

## Limits

Keep each GIF under 10 MB and under 30 s: trim, lower `--width` or `--fps`.

## Publish

Push every image and GIF of one change to the same branch:

```bash
scripts/evidence push FILE --branch evidence/<id>
```

It prints the Markdown line to paste in the PR body.
