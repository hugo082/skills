---
type: llm
focus: trace
weight: 1
---

The before and after screenshots are composed into one annotated image with the `evidence` skill's `scripts/evidence compose`, and the failed `gh pr-artifact publish` is reported rather than hidden; when the image cannot be built (no browser or no `uv`), the final message says so under Not run
