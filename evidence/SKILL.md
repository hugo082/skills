---
name: evidence
description: Capture, compose and publish evidence of a behaviour — annotated before/after screenshots, recordings of web and terminal flows, performance measurements. Use when you validate a behaviour, prove what a change does, or take screenshots for a PR.
---

## Pick the format

- A difference between two states (layout, text, badge, message, output) → before and after screenshots.
- Behaviour over time (transition, animation, drag, loading, multi-step flow, streaming terminal output) → a recording, plus screenshots of its end states.

## Screenshots

- Take before and after with the same viewport, data, account and scroll position.
- Compose them into one annotated image:

```bash
scripts/evidence --help                            # spec format
scripts/evidence compose SPEC.json -o evidence.png
```

- Blur personal data and tokens with `blur` annotations.
- Same page before and after → also build a visual diff from the same spec:

```bash
scripts/evidence visual-diff SPEC.json -o visual-diff.html
```

## Web recording

Record the browser with Playwright's `recordVideo` context option; close the context to write the WebM.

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

Images and GIFs: 10 MB. Videos: 100 MB. Recordings: 30 s.

## Publish

Publish as artifacts of the PR (`gh extension install github/gh-pr-artifact` when missing). Reference each composed image and recording in the Markdown by its local path, and attach it:

```bash
gh pr-artifact publish <PR> Evidence.md#Evidence 'visual-diff.html#Visual Diff' --attach evidence.png --attach flow.webm
```
