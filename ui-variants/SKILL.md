---
name: ui-variants
description: Design a UI change by building 3 variants in the running app, switched by a floating picker, over rounds until the user validates one and it becomes product code. Use when the user asks for UI variants, options, directions or mockups to choose from, or wants to iterate on a screen visually.
argument-hint: the screen and what must get better
---

## 1. Frame

- Name the one screen of this round, the job that must get easier, and what stays out. Several screens: start with one.
- List each state a person can reach on the current screen: empty, loading, error, a lot of data, each role, a narrow window.
- Ask only what blocks the work. Show a choice the variants can show instead of asking it.

## 2. Prepare the review

Do this once, before any variant. Keep all of it in one folder, such as `src/review/<topic>/`.

- **Contract** — one type for the props that every variant gets: data, state and callbacks, computed by the real screen. Put behaviour that all variants share (search, storage, sort) outside them.
- **Picker** — copy [`assets/variant-picker.ts`](assets/variant-picker.ts) and mount it (below). Variant `0` is the current UI, or the last kept variant.
- **Data** — a demo data set that shows every state and every feature of the variants, and an easy way to open real data. Keep demo data out of the product storage keys. Real data is read only.
- **Place** — show each variant in the real screen with its real surroundings, never alone on a blank page.
- **Server** — run it where it outlives your session, such as a terminal the user can see.

### The picker

`?v=<id>` picks on load; Cmd, Ctrl or Alt + 0…9 picks by position. The choice survives a reload.

```ts
export const picker = createVariantPicker({
  name: "board-filters",
  variants: [
    { id: "0", label: "Current" },
    { id: "1", label: "Tabs" },
    { id: "2", label: "In the field" },
    { id: "3", label: "All in tabs" },
  ],
});
picker.mount();
```

- React: `useSyncExternalStore(picker.subscribe, picker.get)`, then render the variant with that id.
- Any other framework, or none: read `picker.get()`, and render again in `picker.subscribe(listener)`.

Labels name the idea, not the letter. The picker only switches variants: no other action in it.

## 3. Build the variants

Build each variant in its own sub-agent, in parallel, with the brief in [`references/brief.md`](references/brief.md).

- Give each one a different direction, stated as a principle in one sentence: "one field does it all", "everything in sight, one click", "the title is the filter". Three layouts of one idea are one variant.
- Give each one its own storage slot when a variant saves something.

Before showing them: open each variant in the browser, walk the states, run the repo's checks, and fix what is broken.

## 4. Show

Open the screen in the user's browser on the first new variant. In the message:

- one line per variant: its idea, and what it costs;
- your recommendation and its reason;
- what is not real or not verified, such as demo data;
- at most one question.

## 5. Iterate

| Remark                                  | Action                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------- |
| On behaviour ("search ignores accents") | Fix it in the shared code, for all variants.                            |
| "Keep A, but…"                          | A becomes variant `0`. The next 3 variants explore only the open point. |
| "I like that idea of B"                 | Give it to the next round as a requirement, not as code to copy.        |
| A detail on the kept variant            | Edit that variant. No new round.                                        |
| On the picker or the review itself      | Fix it at once.                                                         |

- Move the dropped variants to `archive/` in the review folder. Delete nothing before the end.
- Repeat a question that the user skipped only if it blocks; else take your recommendation, and say so.

## 6. Finish

Start only when the user validates the UI. "I prefer 1" ends a round; it does not validate.

1. Back up the review folder outside the repo and check the copy.
2. Turn the kept variant into product code: a real name, files split by role, product storage keys with validation, no demo data. Handle what the demo never showed, such as a saved item that points to something deleted.
3. Remove the review folder, the picker, the demo hooks and the old UI that the variant replaces.
4. Add tests, and update the docs that describe the old UI.
5. Deliver it with the `work` skill if you have it, else with the repo's own process. Leave unrelated fixes made during the review out of the change, and tell the user about them.
6. Put in the PR the choices that the rounds made, with what was dropped and why.
