// Explanations: each opens beside what it explains, on hover, focus or a tap, one at a time.

import type { Pace } from "./device.ts";
import { type Drawn, plain } from "./drawn.ts";
import { patch, tipOf } from "./patch.ts";

/** How long the pointer rests before one opens, and how long it stays once the pointer has left, in milliseconds. */
// canon:az6zqv — One explanation is open at a time, after half a second's rest, and it stays while the pointer is on it
const RESTS = 500;
// canon:75ds8y — On a longer pause, guidance waits a second and a half instead of hiding
const LONGER = 1_500;
const GAP = 6;

export type TipDesk = {
  readonly window: Window & typeof globalThis;
  readonly pace: () => Pace;
  /** What is said once, the first time a marked button's explanation opens; `null` once it was. */
  readonly scale: () => string | null;
};

export type Tips = { readonly close: () => void; readonly end: () => void };

export function explain(root: HTMLElement, box: HTMLElement, desk: TipDesk): Tips {
  const { window } = desk;
  const { document } = window;
  let shown: Element | null = null;
  let timer: number | undefined;
  const explained = (at: EventTarget | null): Element | null => {
    for (let one = at instanceof window.Element ? at : null; one !== null && one !== root; one = one.parentElement)
      if (tipOf(one) !== null) return one;
    return null;
  };

  const close = (): void => {
    window.clearTimeout(timer);
    shown?.removeAttribute("aria-describedby");
    shown = null;
    box.hidden = true;
  };
  // canon:4kcqa8 — A mark's explanation opens beside it on hover, focus or tap, never over what it explains
  const placed = (element: Element): void => {
    const at = element.getBoundingClientRect();
    const own = box.getBoundingClientRect();
    const [wide, tall] = [window.innerWidth, window.innerHeight];
    const left = Math.max(8, Math.min(at.left, wide - own.width - 8));
    const below = at.bottom + GAP;
    const above = at.top - GAP - own.height;
    box.style.left = `${Math.round(left)}px`;
    box.style.top = `${Math.round(below + own.height <= tall || above < 0 ? below : above)}px`;
  };
  const open = (element: Element): void => {
    window.clearTimeout(timer);
    if (shown === element) return;
    close();
    const tip = tipOf(element);
    if (tip === null || !element.isConnected) return;
    const scale = element.getAttribute("data-weighed") === null ? null : desk.scale();
    const lines: readonly (readonly (Drawn | string)[])[] = scale === null ? tip.lines : [...tip.lines, [scale]];
    patch(
      document,
      box,
      lines.map((line, at) => plain("span", at === 0 ? {} : { class: "why" }, line)),
    );
    box.hidden = false;
    shown = element;
    element.setAttribute("aria-describedby", box.id);
    placed(element);
  };
  const soon = (run: () => void, after: number): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, after);
  };

  const over = (event: Event): void => {
    if ((event as PointerEvent).pointerType === "touch") return;
    if (box.contains(event.target as Node)) return window.clearTimeout(timer);
    const element = explained(event.target);
    if (element === null) {
      if (shown !== null) soon(close, RESTS);
      else window.clearTimeout(timer);
    } else if (element === shown) window.clearTimeout(timer);
    else soon(() => open(element), tipOf(element)?.level === "guidance" && desk.pace() === "longer" ? LONGER : RESTS);
  };
  const left = (): void => (shown === null ? window.clearTimeout(timer) : soon(close, RESTS));
  const focused = (event: Event): void => {
    const element = explained(event.target);
    // Focus a press brought is no question: the press itself answers.
    if (element === null || !(event.target as Element).matches(":focus-visible")) return;
    open(element);
  };
  const blurred = (): void => close();
  const pressed = (event: Event): void => {
    const element = explained(event.target);
    if (element === null) return box.contains(event.target as Node) ? undefined : close();
    if (element.matches("a, button, input, select, textarea, summary")) close();
    else open(element);
  };
  const typed = (event: Event): void => {
    if ((event as KeyboardEvent).key === "Escape" && shown !== null) {
      event.stopPropagation();
      close();
    }
  };

  const heard = [
    [document, "pointerover", over],
    [document.documentElement, "pointerleave", left],
    [root, "focusin", focused],
    [root, "focusout", blurred],
    [document, "click", pressed],
    [document, "keydown", typed],
    [window, "scroll", close],
  ] as const;
  for (const [on, type, listener] of heard) on.addEventListener(type, listener, true);
  return {
    close,
    end() {
      close();
      for (const [on, type, listener] of heard) on.removeEventListener(type, listener, true);
    },
  };
}
