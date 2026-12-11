# Verification brief

The caller fills the input. The verifier answers with the output.

## Input

```
Change: <PR link | branch>
Acceptance criteria (verbatim from the work item, numbered):
1. <criterion>
Base: <SHA> — run: <command, URL or build>
Head: <SHA> — run: <command, URL or build>
Environment: <account, test data, access>
Forbidden: <writes, saves, sends and other actions not to take>
States: <every state a person reaches the change in: hover, focus, empty, loading, error, each role or viewport>
Output: screenshots in <dir>; evidence pushed to branch evidence/<id>
```

Never put in the brief: the implementer's summary, its conclusions, or claims that something works.

## Output

```
Verdict: PASS | FAIL | BLOCKED | SKIP
Criteria:
1. PASS | FAIL | BLOCKED — before: <path> — after: <path> — <observation>
Probes:
- 🔍 <what you did> → <what you saw>
Findings:
- <finding>
Evidence: <image URL> [<GIF URL>…] | none: <reason no person sees a different output>
Blocked needs: <what is missing to reach the state> | none
Project skill: <path of the project verify skill written or edited> | none
```

- One line per criterion, same numbering as the input.
- Verdict PASS only when every criterion is PASS.
- Evidence `none` only with Verdict SKIP.
