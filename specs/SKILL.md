---
name: specs
description: Contract for repository SPEC.md files — what they hold, what they refuse, when and how to change them. Use before domain work (to read the intent you must respect), when a change adds, moves or removes an invariant, bounded context, aggregate, domain event, domain term or locked decision, when code and SPEC.md disagree, and whenever you edit a SPEC.md.
---

# SPEC.md contract

## Why the file exists

Code tells an agent **what is**. It does not tell **what must stay true**, **why a choice was made**, or **which alternative was rejected**. SPEC.md holds only that — the intent the next agent needs so its change fits the past instead of re-deciding it.

Every line costs tokens for every future agent. A line that repeats the code costs tokens and rots. So the file is small on purpose.

## The one test

For each line, ask: **can an agent recover this from the code in one grep or one file read?**

- Yes → it does not belong. Delete it.
- No, and a wrong guess would break a rule or re-open a closed decision → it belongs.

## Holds

- **Goal and non-goals** — what the product is, and what it refuses to be.
- **Locked decisions** — the choice, the reason, the rejected alternative. `Auth = one context (why: …). ⊥ auth logic in clients.`
- **Invariants** — rules that must hold for all cases, with the reason when it is not obvious: `(race: …)`, `(4xx ⇒ provider retries forever)`.
- **Ownership** — per context: what it owns, and what it does **not** own (the `⊥ owns` half prevents most drift).
- **Ubiquitous language** — the domain term, its meaning, the words to avoid.
- **Published vocabulary** — domain events that cross a context boundary, what emits them, who consumes them cross-context.
- **Deliberate exceptions** — anything that looks like a mistake but is on purpose: `⊥ auth on /health on purpose (load balancer probe)`. Without the line, the next agent "fixes" it.
- **External promises** — behavior a third party depends on and the code cannot justify by itself (retry semantics, kept-forever redirects, auth-free links).

## Refuses

- Inventories: routes, env vars, tables, files, ports, commands, queries, services, subpath aliases.
- Field lists and type shapes — the server types and the generated API contract are the truth.
- Folder layout and code style — `coding-style` skill and lint own them.
- History and narrative: what changed, when, by which slice. Git and the PR own it. An issue ref `(#427)` is allowed as a pointer to the decision thread, never as a story.
- Tasks, status, plans, TODOs — issues own them.
- How-to steps and commands — skills and READMEs own them.
- A rule a lint rule or type fully enforces — keep one line only when the reason matters, and name the enforcer: `(lint: clippy::<lint>)`.

## Scope

Root `SPEC.md` holds shared intent and indexes bounded contexts. Before domain changes, apply `§C`, `§V`, affected `§I` promises and the relevant `§X` entries. Follow their links to the affected topics and referenced rules, including those owned by other contexts.

A package `SPEC.md` that defines a normative format keeps its own structure. Only the update criteria below apply to it.

## When to update

Update SPEC.md **in the same PR** as the code, when the change:

- adds, removes, renames or moves ownership of a context, aggregate, domain event or domain term;
- adds, relaxes or removes an invariant;
- takes or reverses a locked decision, or adds a deliberate exception;
- changes an external promise;
- fixes a bug whose root cause is a rule nobody wrote → add the invariant that would have caught it.

Do **not** update it for refactors, new routes, new env vars, new commands or queries, renamed files, or a bug fix that reveals no rule.

## When code and spec disagree

Stop. One of the two is wrong — do not pick silently.

- The code breaks a rule on purpose (the rule is obsolete) → change the spec line in the same PR, and say so in the PR `Decisions`.
- The code breaks a rule by accident → fix the code.
- You cannot tell → ask the human.

## How to edit

- Minimal diff. Touch only the lines the change moves. ⊥ rewrite unrelated sections.
- Delete stale lines. A stale line is worse than a missing line: agents obey it.
- Before you add a line, apply **the one test**. Before you add a block, look for a line to delete.
- Follow [format.md](format.md): fixed sections, glyphs, one rule per line, stable ids. Words follow Simplified Technical English.
- Keep small contexts inline. Extract independently useful topics per [format.md](format.md) when unrelated changes require reading the same large block.
