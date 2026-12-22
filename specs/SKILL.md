---
name: specs
description: Read, write or review domain models and contracts in SPEC.md and linked files. Use before domain changes, when defining a model or its invariants, and when code conflicts with a spec.
---

# Domain contract

Root `SPEC.md` defines the domain. Bounded contexts can nest at any depth. Each context maps its direct children and has at most one local `SPEC.md` at its own root. Keep internal modules in the owning context’s sections.

Before domain changes, apply `§G`, `§C`, `§V`, affected `§I` promises, and the rules in scope along each affected context path. Follow cross-context references separately.

## What the spec must settle

- **Domain** — Describe the business problem, who faces it, the outcome they need and what lies outside the domain. Name the capabilities of each subdomain.
- **Bounded contexts** — Define where each model applies, which decisions and facts it owns, and which belong to neighboring contexts.
- **Ubiquitous language** — Define the business terms and actions used in the rules. Where meanings differ across contexts, give the translation. Flag misleading synonyms.
- **Model** — For each aggregate, name its root and the invariants it protects. Define entity identity and lifecycle, value object equality and which changes must succeed together. Identify policies that span aggregates and distinguish authoritative facts from derived views.
- **Transitions** — For each changed operation, specify who may act, the allowed prior state, the resulting state and the effects of rejection. Include retry or concurrent outcomes where they affect the result.
- **Invariants** — Give each rule that can fail independently a stable ID. State its scope, condition and required or forbidden outcome so a concrete violation is recognizable. Include units, time boundaries and exceptions where decisive.
- **Events** — For a published event, name the producer, triggering fact and the decision each consumer makes. Distinguish immediate guarantees from what becomes true after delivery.
- **Decisions** — Record the choice, rationale and rejected alternative. Preserve intentional exceptions and the promises external parties rely on.

Apply only the parts affected by the change. Report missing decisions and conflicting rules by subject or ID outside the spec. Record only established guarantees, including for atomicity and delivery.

## When to change it

Update affected definitions and references in the same PR as a change to domain intent, including a bug that exposes a missing rule. For a normative package `SPEC.md`, preserve its own format and update it when its contract changes.

For accidental drift, correct the code. For an approved reversal, replace the obsolete rule.

For edits, use [format.md](format.md). Keep domain guarantees even when code enforces them. Omit implementation inventories, schema copies, procedures, plans and change history. Leave unrelated sections and behavior-preserving refactors alone.
