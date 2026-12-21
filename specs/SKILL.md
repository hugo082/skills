---
name: specs
description: Read, write or review domain contracts in SPEC.md and linked files. Use before domain changes, when defining a model or its invariants, and when code conflicts with a spec.
---

# Domain contract

Root `SPEC.md` holds shared intent and indexes bounded contexts. Before domain changes, apply `§C`, `§V`, affected `§I` promises and relevant `§X` entries. Follow links to affected topics and referenced rules across contexts.

## What the spec must settle

- **Boundary** — Name the context that can change each fact, the decisions it owns and where adjacent responsibilities belong. Define ambiguous terms in their owning context.
- **Model** — For each affected aggregate, identify its root, its identity across changes, which children share its lifecycle and which changes must succeed or fail together. Distinguish authoritative facts from derived views.
- **Transitions** — For each changed operation, specify who may act, the allowed prior state, the resulting state and the effects of rejection. Include retry or concurrent outcomes where they affect the result.
- **Invariants** — Give each rule that can fail independently a stable ID. State its scope, condition and required or forbidden outcome so a concrete violation is recognizable. Include units, time boundaries and exceptions where decisive.
- **Events** — For a published event, name the producer, triggering fact and the decision each consumer makes. Distinguish immediate guarantees from what becomes true after delivery.
- **Decisions** — Record the choice, rationale and rejected alternative. Preserve intentional exceptions and the promises external parties rely on.

Apply only the parts affected by the change. Report missing decisions and conflicting rules by subject or ID outside the spec. Record only established guarantees, including for atomicity and delivery.

## When to change it

Update affected definitions and references in the same PR as a change to domain intent, including a bug that exposes a missing rule. For a normative package `SPEC.md`, preserve its own format and update it when its contract changes.

For accidental drift, correct the code. For an approved reversal, replace the obsolete rule.

For edits, use [format.md](format.md). Keep domain guarantees even when code enforces them. Omit implementation inventories, schema copies, procedures, plans and change history. Leave unrelated sections and behavior-preserving refactors alone.
