export type Variant = { id: string; label: string; title?: string };
export type VariantPicker = {
  get(): string;
  set(id: string): void;
  subscribe(listener: () => void): () => void;
  mount(parent?: HTMLElement): () => void;
};

const STYLE = `
:host { all: initial; position: fixed; z-index: 2147483647; left: 0; top: 0; touch-action: none; }
.bar { display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: 999px; background: #18181b; color: #fff;
  border: 1px solid rgb(255 255 255 / .18); box-shadow: 0 6px 24px rgb(0 0 0 / .28); font: 500 12px/1 ui-sans-serif, system-ui, sans-serif;
  user-select: none; -webkit-user-select: none; cursor: grab; white-space: nowrap; }
.bar.dragging, .bar.dragging button { cursor: grabbing; }
.grip { width: 18px; height: 28px; display: grid; place-items: center; opacity: .5; }
button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px;
  border-radius: 999px; cursor: pointer; opacity: .7; }
button:hover { opacity: 1; }
button:focus-visible { outline: 2px solid #38bdf8; outline-offset: 1px; }
button[aria-pressed=true] { background: #fff; color: #18181b; opacity: 1; }
kbd { font: inherit; font-size: 10px; opacity: .55; }
`;
const GRIP =
  '<svg width="8" height="14" viewBox="0 0 8 14" fill="currentColor" aria-hidden="true"><circle cx="2" cy="2" r="1.2"/><circle cx="6" cy="2" r="1.2"/><circle cx="2" cy="7" r="1.2"/><circle cx="6" cy="7" r="1.2"/><circle cx="2" cy="12" r="1.2"/><circle cx="6" cy="12" r="1.2"/></svg>';
const MARGIN = 8;
const DRAG_START = 4;

function attempt<T>(run: () => T): T | null {
  try {
    return run();
  } catch {
    // EXTERNAL: web storage throws when the browser blocks it.
    return null;
  }
}

/**
 * A floating bar that switches UI variants. No framework and no dependency.
 * Cmd or Ctrl (or Alt) + 0…9 picks by position; `?v=<id>` picks on load; drag it anywhere, double-click the grip to reset.
 */
export function createVariantPicker({
  name,
  variants,
  initial = variants[0]!.id,
  param = "v",
}: {
  name: string;
  variants: readonly Variant[];
  initial?: string;
  param?: string;
}): VariantPicker {
  const choiceKey = `variant-picker.${name}.choice`;
  const askedKey = `variant-picker.${name}.asked`;
  const placeKey = `variant-picker.${name}.place`;
  const known = (id: string | null) => variants.some((v) => v.id === id);
  const asked = new URLSearchParams(location.search).get(param);
  const stored = attempt(() => sessionStorage.getItem(choiceKey));
  const askedBefore = attempt(() => sessionStorage.getItem(askedKey));
  const follow = known(asked) && (asked !== askedBefore || !known(stored));
  let current = follow ? asked! : known(stored) ? stored! : initial;
  const listeners = new Set<() => void>();

  const set = (id: string) => {
    if (!known(id) || id === current) return;
    current = id;
    attempt(() => sessionStorage.setItem(choiceKey, id));
    for (const listener of listeners) listener();
  };
  attempt(() => {
    sessionStorage.setItem(choiceKey, current);
    if (asked !== null) sessionStorage.setItem(askedKey, asked);
  });

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };

  const mount = (parent: HTMLElement = document.body) => {
    document.querySelector(`[data-variant-picker="${name}"]`)?.remove();
    const events = new AbortController();
    const { signal } = events;
    const host = document.createElement("div");
    host.dataset.variantPicker = name;
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = STYLE;
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Variants");
    const grip = document.createElement("span");
    grip.className = "grip";
    grip.innerHTML = GRIP;
    bar.append(grip);
    const mod = /Mac|iP/.test(navigator.platform) ? "⌘" : "Ctrl ";
    const buttons = variants.map((variant, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = variant.label;
      button.title = variant.title ?? variant.label;
      if (index < 10) {
        const key = document.createElement("kbd");
        key.textContent = `${mod}${index}`;
        button.append(key);
      }
      button.addEventListener("click", () => set(variant.id), { signal });
      bar.append(button);
      return button;
    });
    const render = () =>
      buttons.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(variants[i]!.id === current)),
      );
    root.append(style, bar);
    parent.append(host);
    render();
    const stop = subscribe(render);

    type Place = { x: number; y: number };
    const readPlace = (): Place | null =>
      attempt(() => {
        const p = JSON.parse(localStorage.getItem(placeKey) ?? "null") as Place | null;
        return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
      });
    let place = readPlace();
    const layout = () => {
      const { width, height } = bar.getBoundingClientRect();
      const maxX = Math.max(MARGIN, innerWidth - width - MARGIN);
      const maxY = Math.max(MARGIN, innerHeight - height - MARGIN);
      const at = place ?? { x: (innerWidth - width) / 2, y: maxY - MARGIN };
      const x = Math.min(maxX, Math.max(MARGIN, at.x));
      const y = Math.min(maxY, Math.max(MARGIN, at.y));
      host.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      return { x, y };
    };
    layout();
    addEventListener("resize", layout, { signal });

    let drag: { id: number; from: Place; at: Place; moved: boolean } | null = null;
    let swallowClick = false;
    bar.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0) return;
        swallowClick = false;
        const from = { x: event.clientX, y: event.clientY };
        drag = { id: event.pointerId, from, at: layout(), moved: false };
      },
      { signal },
    );
    addEventListener(
      "pointermove",
      (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.from.x;
        const dy = event.clientY - drag.from.y;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) < DRAG_START) return;
          drag.moved = true;
          bar.setPointerCapture(drag.id);
          bar.classList.add("dragging");
        }
        place = { x: drag.at.x + dx, y: drag.at.y + dy };
        place = layout();
      },
      { signal },
    );
    const drop = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved) {
        swallowClick = true;
        attempt(() => localStorage.setItem(placeKey, JSON.stringify(place)));
      }
      bar.classList.remove("dragging");
      drag = null;
    };
    addEventListener("pointerup", drop, { signal });
    addEventListener("pointercancel", drop, { signal });
    bar.addEventListener(
      "click",
      (event) => {
        if (!swallowClick) return;
        swallowClick = false;
        event.stopPropagation();
        event.preventDefault();
      },
      { capture: true, signal },
    );
    grip.addEventListener(
      "dblclick",
      () => {
        place = null;
        attempt(() => localStorage.removeItem(placeKey));
        layout();
      },
      { signal },
    );

    addEventListener(
      "keydown",
      (event) => {
        if (event.shiftKey || !(event.metaKey || event.ctrlKey || event.altKey)) return;
        const digit = /^(?:Digit|Numpad)(\d)$/.exec(event.code)?.[1];
        const variant = digit === undefined ? undefined : variants[Number(digit)];
        if (!variant) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        set(variant.id);
      },
      { capture: true, signal },
    );

    return () => {
      events.abort();
      stop();
      host.remove();
    };
  };

  return { get: () => current, set, subscribe, mount };
}
