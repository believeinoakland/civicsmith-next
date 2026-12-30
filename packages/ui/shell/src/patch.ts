// Makes the page hold what was drawn, changing only what differs, so that what the member is typing, where they are and
// what they opened stay as they are.

import type { Drawn } from "./drawn.ts";
import { TIP_BOX } from "./page.ts";
import type { Listener } from "./view.ts";

const SVG = "http://www.w3.org/2000/svg";
const SVG_TAGS = new Set(["svg", "use", "g", "line", "circle", "rect", "path", "text"]);

type Held = {
  readonly key: string | undefined;
  on: Readonly<Record<string, Listener>>;
  readonly bound: Set<string>;
  tip: Drawn["tip"];
  described: string | null;
};
const HELD = new WeakMap<Element, Held>();

/** What an element of the page explains of itself, or `null`. */
export const tipOf = (element: Element): Drawn["tip"] => HELD.get(element)?.tip ?? null;

/** The key an element was drawn with, by which it is the same among those beside it. */
export const keyOf = (element: Element): string | undefined => HELD.get(element)?.key;

/** Attributes that say how an element begins, and are the member's from then on. */
const BEGINS = new Set(["data-opens"]);

const DESCRIBED = "aria-describedby";
/** Says by what an element is described: what it was drawn with, and the box of explanations while that stands beside it. */
export function describe(element: Element, drawn: string | null, explained: boolean): void {
  const by = [...(drawn === null ? [] : [drawn]), ...(explained ? [TIP_BOX] : [])].join(" ");
  if (by === "") element.removeAttribute(DESCRIBED);
  else if (element.getAttribute(DESCRIBED) !== by) element.setAttribute(DESCRIBED, by);
}
export const describedBy = (element: Element): string | null => HELD.get(element)?.described ?? null;

function setAttribute(element: Element, name: string, value: string | true): void {
  const text = value === true ? "" : value;
  if (name === "value") {
    const field = element as HTMLInputElement;
    if (field.value !== text) field.value = text;
  } else if (name === "checked") (element as HTMLInputElement).checked = true;
  else if (name === "data-tall") (element as HTMLElement).style.height = `${text}px`;
  else if (name === "data-from") (element as HTMLElement).style.left = `${text}%`;
  else if (name === "data-share") (element as HTMLElement).style.width = `${text}%`;
  else if (name === "data-n") (element as HTMLElement).style.setProperty("--n", text);
  else if (name === "data-rail" || name === "data-dock")
    (element as HTMLElement).style.setProperty(`--${name.slice("data-".length)}`, `${text}px`);
  else if (element.getAttribute(name) !== text) element.setAttribute(name, text);
}

function bind(element: Element, held: Held, on: Held["on"]): void {
  held.on = on;
  for (const type of Object.keys(on)) {
    if (held.bound.has(type)) continue;
    held.bound.add(type);
    element.addEventListener(type, (event) => held.on[type]?.(event, element as HTMLElement));
  }
}

function make(document: Document, drawn: Drawn): Element {
  const element = SVG_TAGS.has(drawn.tag)
    ? document.createElementNS(SVG, drawn.tag)
    : document.createElement(drawn.tag);
  HELD.set(element, { key: drawn.key, on: {}, bound: new Set(), tip: null, described: null });
  if ("data-opens" in drawn.attributes) (element as HTMLDetailsElement).open = true;
  return element;
}

function update(document: Document, element: Element, drawn: Drawn): void {
  const held = HELD.get(element) as Held;
  for (const name of element.getAttributeNames())
    if (!(name in drawn.attributes) && name !== "style" && name !== "open" && name !== DESCRIBED)
      element.removeAttribute(name);
  if (!("checked" in drawn.attributes) && element.tagName === "INPUT") (element as HTMLInputElement).checked = false;
  held.tip = drawn.tip;
  const described = drawn.attributes[DESCRIBED];
  held.described = typeof described === "string" ? described : null;
  describe(element, held.described, element.getAttribute(DESCRIBED)?.split(" ").includes(TIP_BOX) === true);
  bind(element, held, drawn.on);
  // The children first: a select takes its value only once it holds the option.
  patch(document, element, drawn.children);
  for (const [name, value] of Object.entries(drawn.attributes))
    if (!BEGINS.has(name) && name !== DESCRIBED) setAttribute(element, name, value);
}

/** Takes an element and what it is to hold, and makes it so. */
export function patch(document: Document, parent: Element, drawn: readonly (Drawn | string)[]): void {
  const keyed = new Map<string, Element>();
  const others: ChildNode[] = [];
  for (const child of parent.childNodes) {
    const key = child.nodeType === 1 ? HELD.get(child as Element)?.key : undefined;
    if (key !== undefined && !keyed.has(key)) keyed.set(key, child as Element);
    else others.push(child);
  }
  const taken = new Set<ChildNode>();
  let next = 0;
  const reused = (one: Drawn | string): ChildNode | null => {
    if (typeof one !== "string" && one.key !== undefined) {
      const same = keyed.get(one.key);
      return same !== undefined && !taken.has(same) && same.localName === one.tag ? same : null;
    }
    const at = others[next];
    if (at === undefined) return null;
    next += 1;
    const fits =
      typeof one === "string" ? at.nodeType === 3 : at.nodeType === 1 && (at as Element).localName === one.tag;
    return fits && (typeof one === "string" || HELD.get(at as Element)?.key === undefined) ? at : null;
  };
  // What leaves goes first, so that nothing that stays is moved for it: moving a node takes the focus from what is in it.
  const stays = drawn.map((one) => {
    const same = reused(one);
    if (same !== null) taken.add(same);
    return same;
  });
  for (const child of [...parent.childNodes]) if (!taken.has(child)) child.remove();
  let before: ChildNode | null = parent.firstChild;
  for (const [index, one] of drawn.entries()) {
    const same = stays[index] ?? null;
    let node: ChildNode;
    if (typeof one === "string") {
      node = same ?? document.createTextNode("");
      if (node.nodeValue !== one) node.nodeValue = one;
    } else node = same ?? make(document, one);
    if (node === before) before = node.nextSibling;
    else parent.insertBefore(node, before);
    if (typeof one !== "string") update(document, node as Element, one);
  }
}
