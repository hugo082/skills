# SPEC.md format

## Root

- `## §G GOAL` — product intent and explicit non-goals.
- `## §C CONSTRAINTS` — shared decisions, reasons and rejected alternatives.
- `## §I INTERFACES` — external promises grouped by surface and dependent party. Large surfaces can link to `specs/interfaces/<surface>.md`.
- `## §V INVARIANTS` — cross-cutting rules. Local rules belong to their context.
- `## §X CONTEXTS` — one entry per bounded context with a unique, stable three-letter code.

## Contexts and topics

Keep small contexts inline. When independent changes require reading unrelated material, keep the heading and ownership boundary in `§X` and link the name to the remaining context content.

```md
### ord - [Orders](specs/ord.md)

purpose: owns order acceptance and cancellation. Payments owns settlement.
```

For a large context, keep the shared model and rules in its file. Link each independent topic by responsibility, e.g. `[Cancellation](ord/cancellation.md)` from `specs/ord.md`. Place its terms, transitions, rules and events together. Give each fact one home. Use relative links and cite rule IDs across files.

## Example topic

Use the applicable parts of the context block. Keep identifiers verbatim and use the repository's existing notation.

```md
# Cancellation

language:

- **Cancellation** withdraws an accepted order before dispatch. A return follows dispatch.

aggregates:

- **Order** retains its order ID through cancellation. Its lines close with it.

invariants:

- ord.V8: A first cancellation succeeds if and only if the caller is the buyer and the order is still accepted at commit.
- ord.V9: Cancellation marks the order cancelled and closes all lines atomically.
- ord.V10: Of concurrent dispatch and cancellation, only the first commit succeeds.
- ord.V11: A buyer retry after success returns the same result without another event.
- ord.V12: Rejected cancellation leaves the order and lines unchanged.

events:

- `order.cancelled` — Orders publishes on committed cancellation. Inventory releases the reservation on receipt.
```

## Rule IDs

- Use `V<n>` globally and `<ctx>.V<n>` locally. Allocate above the last assigned number across all files of that scope. Never reuse retired IDs.
- Keep one independently testable obligation per ID. When splitting a compound rule, retain its ID for the original guarantee and assign fresh IDs to the others.
- Preserve IDs on file moves. When ownership changes the namespace, update the ID and all affected references together. Keep links and reader instructions current.
