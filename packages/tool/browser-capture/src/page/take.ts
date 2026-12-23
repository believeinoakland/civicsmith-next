// The copy, made in the page. It is taken there as text, so everything it uses is inside it, long as that makes it.
//
// What a web page shows is read in one pass that nothing can come between, so the copy is of one moment; only the bytes
// of its pictures are waited for afterwards. The page's own scripts reach nothing of this world, but its elements do:
// one with a name stands in for a property of its form, of the document or of the window. So whatever is read of a node
// is read by its prototype's own reader.

import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CopyTooLarge,
  FileNotRead,
  LeftOutKind,
  LookMark,
  PageChanged,
  PageTaken,
  ToolVersion,
} from "../../contract.ts";
import type { LookWorld } from "./look.ts";

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export async function takePage(order: {
  readonly mark: LookMark;
  readonly address: string;
  readonly largest: number;
  readonly takenAt: Instant;
  readonly tool: ToolVersion;
  readonly keepFor: number;
}): Promise<Outcome<PageTaken, PageChanged | CopyTooLarge | FileNotRead>> {
  type Codes = PageChanged | CopyTooLarge | FileNotRead;
  const looks = (globalThis as unknown as LookWorld)[Symbol.for("civicsmith")];
  const look = looks?.get(order.mark);
  if (looks === undefined || look === undefined || look.begun || location.href !== order.address)
    return { ok: false, code: "page_changed" };
  look.begun = true;

  const letGo = (): void => {
    if (looks.get(order.mark) === look) looks.delete(order.mark);
    look.copy = null;
    look.ending.abort();
  };
  const no = <C extends Codes>(code: C) => {
    letGo();
    return { ok: false, code } as const;
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  look.touch = () => {
    clearTimeout(timer);
    timer = setTimeout(letGo, order.keepFor);
  };
  const kept = (copy: Uint8Array, taken: Omit<PageTaken, "bytes">) => {
    if (looks.get(order.mark) !== look) return no("page_changed");
    look.copy = copy;
    look.touch();
    return { ok: true, value: { copy: taken.copy, bytes: copy.length, left: taken.left } } as const;
  };

  /** Reads an answer whole while `room` has any left for it, or answers `null` past that. */
  const readWhole = async (response: Response, room: { left: number }): Promise<Uint8Array | null> => {
    const reader = response.body?.getReader();
    const parts: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = (await reader?.read()) ?? { done: true, value: undefined };
      if (done) break;
      size += value.length;
      room.left -= value.length;
      if (room.left < 0) {
        room.left += size;
        await reader?.cancel();
        return null;
      }
      parts.push(value);
    }
    const whole = new Uint8Array(size);
    let at = 0;
    for (const part of parts) {
      whole.set(part, at);
      at += part.length;
    }
    return whole;
  };
  const typeOf = (response: Response): string =>
    (response.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() ?? "";

  const reader = <O extends object, K extends keyof O>(prototype: O, name: K): ((of: object) => O[K]) => {
    const read = Object.getOwnPropertyDescriptor(prototype, name)?.get;
    return (of) => read?.call(of) as O[K];
  };
  const contentType = reader(Document.prototype, "contentType")(document).toLowerCase();

  if (contentType !== "text/html" && contentType !== "application/xhtml+xml") {
    try {
      const response = await fetch(order.address, {
        cache: "force-cache",
        credentials: "same-origin",
        redirect: "error",
        signal: look.ending.signal,
      });
      const type = typeOf(response);
      if (response.status !== 200 || (type !== "" && type !== contentType)) return no("file_not_read");
      const bytes = await readWhole(response, { left: order.largest });
      return bytes === null ? no("copy_too_large") : kept(bytes, { copy: "as_sent", left: [] });
    } catch {
      return no("file_not_read");
    }
  }

  // ---- reading nodes ----

  const childrenOf = reader(Node.prototype, "childNodes");
  const kindOf = reader(Node.prototype, "nodeType");
  const documentOf = reader(Node.prototype, "ownerDocument");
  const parentOf = reader(Node.prototype, "parentNode");
  const nameOf = reader(Element.prototype, "localName");
  const spaceOf = reader(Element.prototype, "namespaceURI");
  const attributesOf = reader(Element.prototype, "attributes");
  const openShadowOf = reader(Element.prototype, "shadowRoot");
  const scrolledX = reader(Element.prototype, "scrollLeft");
  const scrolledY = reader(Element.prototype, "scrollTop");
  const wholeWidth = reader(Element.prototype, "scrollWidth");
  const wholeHeight = reader(Element.prototype, "scrollHeight");
  const innerWidth = reader(Element.prototype, "clientWidth");
  const innerHeight = reader(Element.prototype, "clientHeight");
  const edgeLeft = reader(Element.prototype, "clientLeft");
  const edgeTop = reader(Element.prototype, "clientTop");
  const bodyOf = reader(Document.prototype, "body");
  const rootOf = reader(Document.prototype, "documentElement");
  const headOf = reader(Document.prototype, "head");
  const viewOf = reader(Document.prototype, "defaultView");
  const wordsOf = reader(Node.prototype, "textContent");
  const baseOf = reader(Node.prototype, "baseURI");
  const designOf = reader(Document.prototype, "designMode");
  const editable = reader(HTMLElement.prototype, "isContentEditable");
  const attributeOf = (el: Element, name: string): string | null => Element.prototype.getAttribute.call(el, name);
  const boxOf = (el: Element): DOMRect => Element.prototype.getBoundingClientRect.call(el);
  const holds = (el: Element, selector: string): boolean => {
    try {
      return Element.prototype.matches.call(el, selector);
    } catch {
      return false;
    }
  };
  /** The shadow root the tool may read: a closed one too, where the browser gives a tool that. */
  const shadowOf = (el: Element, name: string): ShadowRoot | null => {
    const open = openShadowOf(el);
    if (
      open ||
      !(
        name.includes("-") || /^(article|aside|blockquote|div|footer|h[1-6]|header|main|nav|p|section|span)$/.test(name)
      )
    )
      return open;
    try {
      const given = globalThis as {
        chrome?: { dom?: { openOrClosedShadowRoot?: (el: Element) => ShadowRoot | null } };
      };
      const closed = given.chrome?.dom?.openOrClosedShadowRoot;
      if (typeof closed === "function") return closed(el);
      return (el as { openOrClosedShadowRoot?: ShadowRoot | null }).openOrClosedShadowRoot ?? null;
    } catch {
      return null;
    }
  };

  // ---- what is left out, and what is written ----

  const counts = new Map<LeftOutKind, number>();
  const leave = (what: LeftOutKind, count = 1): void => {
    if (count > 0) counts.set(what, (counts.get(what) ?? 0) + count);
  };

  // A picture's place in the text is a number between two marks that nothing written from the page can hold.
  const written = (text: string): string =>
    text
      .replace(/[\0-\x08\x0b\x0c\x0e-\x1f]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const quoted = (text: string): string => `"${written(text).replace(/"/g, "&quot;")}"`;
  /** Each picture by its address: its number, and once read its `data:` address. */
  const pictures = new Map<string, { readonly number: number; data: string | null; uses: number }>();
  const place = (address: string, data: string | null = null): string => {
    const known = pictures.get(address) ?? { number: pictures.size, data, uses: 0 };
    known.uses += 1;
    pictures.set(address, known);
    return `\x01${known.number}\x01`;
  };

  // ---- how it looks ----

  // Every element starts from nothing (`all:unset`), so what is written is only where a style differs: a style that
  // passes down, from the element it is written in; any other, from its first value.
  const PASSED_DOWN =
    "color font-family font-size font-weight font-style font-stretch font-variant-caps font-variant-numeric font-feature-settings font-variation-settings line-height letter-spacing word-spacing text-align text-align-last text-indent text-transform text-shadow white-space word-break overflow-wrap hyphens tab-size direction visibility list-style-type list-style-position list-style-image border-collapse border-spacing caption-side empty-cells quotes writing-mode text-orientation line-break text-underline-offset image-rendering -webkit-text-stroke-width -webkit-text-security".split(
      " ",
    );
  // Nothing outside a drawing is given these, so the first element of one differs from their first values.
  const DRAWN_DOWN: Readonly<Record<string, string>> = {
    fill: "rgb(0, 0, 0)",
    "fill-opacity": "1",
    "fill-rule": "nonzero",
    stroke: "none",
    "stroke-width": "1px",
    "stroke-opacity": "1",
    "stroke-linecap": "butt",
    "stroke-linejoin": "miter",
    "stroke-dasharray": "none",
    "stroke-dashoffset": "0px",
    "stroke-miterlimit": "4",
    "text-anchor": "start",
    "dominant-baseline": "auto",
    "paint-order": "normal",
    "clip-rule": "nonzero",
    "marker-start": "none",
    "marker-mid": "none",
    "marker-end": "none",
  };
  const OWN: Readonly<Record<string, string>> = {
    display: "inline",
    position: "static",
    float: "none",
    clear: "none",
    "z-index": "auto",
    "box-sizing": "content-box",
    "margin-top": "0px",
    "margin-right": "0px",
    "margin-bottom": "0px",
    "margin-left": "0px",
    "padding-top": "0px",
    "padding-right": "0px",
    "padding-bottom": "0px",
    "padding-left": "0px",
    "border-top-left-radius": "0px",
    "border-top-right-radius": "0px",
    "border-bottom-right-radius": "0px",
    "border-bottom-left-radius": "0px",
    "background-color": "rgba(0, 0, 0, 0)",
    "background-image": "none",
    "background-clip": "border-box",
    "box-shadow": "none",
    opacity: "1",
    "overflow-x": "visible",
    "overflow-y": "visible",
    "text-decoration-line": "none",
    "text-overflow": "clip",
    "vertical-align": "baseline",
    transform: "none",
    translate: "none",
    rotate: "none",
    scale: "none",
    "clip-path": "none",
    filter: "none",
    "mix-blend-mode": "normal",
    "object-fit": "fill",
    "object-position": "50% 50%",
    "flex-direction": "row",
    "flex-wrap": "nowrap",
    "flex-grow": "0",
    "flex-shrink": "1",
    "flex-basis": "auto",
    order: "0",
    "justify-content": "normal",
    "align-items": "normal",
    "align-content": "normal",
    "align-self": "auto",
    "justify-items": "normal",
    "justify-self": "auto",
    "row-gap": "normal",
    "column-gap": "normal",
    "grid-template-columns": "none",
    "grid-template-rows": "none",
    "grid-template-areas": "none",
    "grid-auto-flow": "row",
    "grid-row-start": "auto",
    "grid-row-end": "auto",
    "grid-column-start": "auto",
    "grid-column-end": "auto",
    "column-count": "auto",
    "column-width": "auto",
    "table-layout": "auto",
    appearance: "none",
    "unicode-bidi": "normal",
    "border-image-source": "none",
    "mask-image": "none",
    "-webkit-line-clamp": "none",
    "-webkit-box-orient": "horizontal",
  };
  const DRAWN_OWN: Readonly<Record<string, string>> = {
    display: "inline",
    opacity: "1",
    "clip-path": "none",
    "mask-image": "none",
    "stop-color": "rgb(0, 0, 0)",
    "stop-opacity": "1",
    "vector-effect": "none",
    "mix-blend-mode": "normal",
  };

  type Values = Readonly<Record<string, string>>;
  const classes = new Map<string, string>();
  const classOf = (rules: string): string => {
    if (rules === "") return "";
    const name = classes.get(rules) ?? `c${classes.size.toString(36)}`;
    classes.set(rules, name);
    return ` class="${name}"`;
  };
  const isClear = (color: string): boolean => {
    if (color === "transparent" || color === "none") return true;
    if (color.startsWith("url(")) return false;
    const alpha = /(?:\/\s*|rgba\([^)]*,\s*)([\d.e-]+)(%?)\s*\)/.exec(color);
    return alpha !== null && Number(alpha[1]) / (alpha[2] ? 100 : 1) < 1 / 255;
  };
  const ADDRESS_IN = /url\((?:"((?:[^"\\]|\\.)*)"|([^)"]*))\)/g;
  const plain = (css: string): string =>
    css.replace(/\\(?:([0-9a-f]{1,6})\s?|(.))/gis, (_all, code: string | undefined, one: string) =>
      code === undefined ? one : String.fromCodePoint(Math.min(Number.parseInt(code, 16), 0x10ffff) || 0xfffd),
    );
  /** A style's value as it is written: its pictures as places, the drawings it names as the ids they get here, and
   *  nothing that could end the sheet. */
  const valueOf = (value: string, near: Element): string => {
    const parts: string[] = [];
    let from = 0;
    const safe = (text: string): string => text.replace(/[\0-\x1f]/g, " ").replace(/</g, "\\3c ");
    for (const found of value.matchAll(ADDRESS_IN)) {
      parts.push(safe(value.slice(from, found.index)));
      from = found.index + found[0].length;
      const address = plain(found[1] ?? found[2] ?? "");
      const own = address.startsWith("#") ? address.slice(1) : null;
      if (own === null) parts.push(`url("${place(address)}")`);
      else {
        const id = drawingAt(near, own);
        if (id === null) leave("parts_unread");
        parts.push(id === null ? "none" : `url("#${id}")`);
      }
    }
    parts.push(safe(value.slice(from)));
    return parts.join("");
  };

  type Styled = { readonly rules: string; readonly values: Values };
  /** The rules of an element beside those it is given by the element it is written in, and what it passes down.
   *  `sized`: by its height as it is, and not at least that height, as a picture is. */
  const styleOf = (
    el: Element,
    style: CSSStyleDeclaration,
    above: Values,
    how: { readonly drawn?: boolean; readonly sized?: boolean; readonly page?: boolean } = {},
  ): Styled => {
    const rules: string[] = [];
    const values: Record<string, string> = {};
    const of = (name: string): string => style.getPropertyValue(name);
    const rule = (name: string, value = of(name)): void => {
      if (value !== "") rules.push(`${name}:${valueOf(value, el)}`);
    };
    const down = how.drawn ? [...PASSED_DOWN, ...Object.keys(DRAWN_DOWN)] : PASSED_DOWN;
    for (const name of down) {
      const value = of(name);
      values[name] = value;
      if (value !== (above[name] ?? DRAWN_DOWN[name] ?? "")) rule(name, value);
    }
    // Text is filled with its color unless another is named, so only another is written, or a return from one.
    const fill = of("-webkit-text-fill-color");
    values.filled = fill === of("color") || fill === "" ? "currentcolor" : fill;
    if (values.filled !== (above.filled ?? "currentcolor")) rule("-webkit-text-fill-color", values.filled);
    if (values["-webkit-text-stroke-width"] !== "0px") rule("-webkit-text-stroke-color");
    if (how.drawn) {
      for (const [name, first] of Object.entries(DRAWN_OWN)) if (of(name) !== first) rule(name);
      if (attributeOf(el, "transform") === null && of("transform") !== "none")
        for (const name of ["transform", "transform-origin", "transform-box"]) rule(name);
      return { rules: rules.join(";"), values };
    }
    for (const [name, first] of Object.entries(OWN)) {
      if (how.page && name.startsWith("overflow")) continue;
      if (of(name) !== first) rule(name);
    }
    for (const side of ["top", "right", "bottom", "left"]) {
      if (/^0(px)?$/.test(of(`border-${side}-width`)) || of(`border-${side}-style`) === "none") continue;
      for (const part of ["width", "style", "color"]) rule(`border-${side}-${part}`);
    }
    if (of("position") !== "static") {
      rule(of("top") === "auto" ? "bottom" : "top");
      rule(of("left") === "auto" ? "right" : "left");
    }
    if (of("background-image") !== "none")
      for (const part of ["position", "size", "repeat", "origin", "attachment"]) rule(`background-${part}`);
    if (of("mask-image") !== "none" && of("mask-image") !== "")
      for (const part of ["position", "size", "repeat"]) rule(`mask-${part}`);
    if (of("border-image-source") !== "none")
      for (const part of ["slice", "width", "repeat"]) rule(`border-image-${part}`);
    if (of("text-decoration-line") !== "none")
      for (const part of ["style", "color", "thickness"]) rule(`text-decoration-${part}`);
    if (of("transform") !== "none") rule("transform-origin");
    const [width, height, display] = [of("width"), of("height"), of("display")];
    if (!how.page && width.endsWith("px")) rule("width", width);
    // What stands in for such an element here may be one that takes no size on a line.
    if (how.sized && display === "inline") rule("display", "inline-block");
    // The copy's letters may be another font's, so a box keeps its height as the least it has, and grows with them.
    const clips = of("overflow-y") !== "visible";
    if (!how.page && height.endsWith("px") && !/^table-(row|column|footer|header)/.test(display))
      rule(how.sized || clips ? "height" : "min-height", height);
    return { rules: rules.join(";"), values };
  };

  // ---- what is shown ----

  /** A part of the plane, in the pixels of the window. */
  type Region = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
  /** What reaches a node from those it stands in: how much of it can be brought into view, by how it is placed; how
   *  opaque it still is; whether its text can be read; and the styles passed down in the copy. */
  type Around = {
    readonly flow: Region;
    readonly absolute: Region;
    readonly fixed: Region;
    readonly page: { readonly scrolled: Region; readonly window: Region };
    readonly opacity: number;
    readonly legible: boolean;
    readonly values: Values;
    readonly deep: number;
    /** Whether a paragraph is open in the copy, which a parser ends at the next block. */
    readonly prose: boolean;
  };
  /** What a node gives: its text, whether anything of it is shown, and how many parts of it were left as hidden. */
  type Given = {
    readonly html: string;
    readonly shown: boolean;
    readonly hidden: number;
    /** The rules of a body, whose own tag is written with its document. */
    readonly rules?: string;
  };
  const NOTHING: Given = { html: "", shown: false, hidden: 0 };
  const HIDDEN: Given = { html: "", shown: false, hidden: 1 };
  const EMPTY: Region = { left: 0, top: 0, right: 0, bottom: 0 };

  const meet = (a: Region, b: Region): Region => ({
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  });
  /** Whether more than a point or a line of it is there. */
  const roomy = ({ left, top, right, bottom }: Region): boolean => right - left > 1 && bottom - top > 1;
  const within = (a: Region, b: Region): boolean =>
    a.left >= b.left - 1 && a.top >= b.top - 1 && a.right <= b.right + 1 && a.bottom <= b.bottom + 1;

  /** How far a scrolled part reaches along one side, where its edge stands at `edge` and it is scrolled by `scrolled`. A
   *  part that begins at its far edge counts its scrolling down from nought. */
  const along = (edge: number, seen: number, whole: number, scrolled: number, back: boolean): [number, number] => {
    const start = edge - scrolled + (back ? seen - whole : 0);
    return [start, start + whole];
  };

  /** What `clip` and `clip-path` leave of a box; the whole plane where they are not of a form read here. */
  const cutOf = (style: CSSStyleDeclaration, box: Region): Region | null => {
    const [width, height] = [box.right - box.left, box.bottom - box.top];
    const at = (text: string | undefined, of: number): number =>
      text === undefined ? Number.NaN : Number.parseFloat(text) * (text.endsWith("%") ? of / 100 : 1);
    const sides = (tops: number, right: number, bottom: number, left: number): Region | null =>
      [tops, right, bottom, left].some(Number.isNaN) ? null : { left, top: tops, right, bottom };
    const old = /^rect\(([^)]*)\)$/.exec(style.getPropertyValue("clip"));
    if (old && /^(absolute|fixed)$/.test(style.position)) {
      const [top, right, bottom, left] = (old[1] ?? "").split(/[\s,]+/).map((one, side) => {
        if (one !== "auto") return at(one, 0);
        return side === 1 ? width : side === 2 ? height : 0;
      }) as [number, number, number, number];
      return sides(box.top + top, box.left + right, box.top + bottom, box.left + left);
    }
    const shape = /^(inset|circle|ellipse|polygon)\((.*)\)/.exec(style.getPropertyValue("clip-path"));
    if (!shape || (shape[2] ?? "").includes("calc")) return null;
    const given = (shape[2] ?? "").split(/\s+(?:round|at)\s+|\s+round\s+/)[0]?.trim() ?? "";
    if (shape[1] === "inset") {
      const [top = "", right = top, bottom = top, left = right] = given.split(/\s+/);
      return sides(
        box.top + at(top, height),
        box.right - at(right, width),
        box.bottom - at(bottom, height),
        box.left + at(left, width),
      );
    }
    if (shape[1] === "polygon") {
      const points = given
        .replace(/^(evenodd|nonzero)\s*,\s*/, "")
        .split(/\s*,\s*/)
        .map((point) => point.split(/\s+/));
      const xs = points.map(([x]) => box.left + at(x, width));
      const ys = points.map(([, y]) => box.top + at(y, height));
      return sides(Math.min(...ys), Math.max(...xs), Math.max(...ys), Math.min(...xs));
    }
    return given !== "" && given.split(/\s+/).some((one) => Number.parseFloat(one) === 0) ? EMPTY : null;
  };

  const range = Document.prototype.createRange.call(document);
  const linesOf = (text: Text, from: number, to: number): readonly DOMRect[] => {
    range.setStart(text, from);
    range.setEnd(text, to);
    return [...range.getClientRects()].filter(({ width, height }) => width > 0 && height > 0);
  };
  const textOf = (node: Text, around: Around): Given => {
    const { data } = node;
    if (!/\S/.test(data)) return { html: written(data), shown: false, hidden: 0 };
    if (!around.legible) return HIDDEN;
    const lines = linesOf(node, 0, data.length);
    const seen = (line: DOMRect): boolean => roomy(meet(line, around.flow));
    if (!lines.some(seen)) return HIDDEN;
    if (lines.every((line) => within(line, around.flow))) return { html: written(data), shown: true, hidden: 0 };
    // Part of it is cut off, so each word is asked for itself, and each letter of a word that is cut in two.
    let html = "";
    let hidden = 0;
    const part = (from: number, to: number, single: boolean): void => {
      const own = linesOf(node, from, to);
      if (!own.some(seen)) {
        hidden = 1;
        return;
      }
      if (single || own.every((line) => within(line, around.flow))) {
        html += written(data.slice(from, to));
        return;
      }
      let at = from;
      for (const letter of data.slice(from, to)) {
        part(at, at + letter.length, true);
        at += letter.length;
      }
    };
    for (const { 0: word, index } of data.matchAll(/\s+|\S+/g))
      if (/\s/.test(word)) html += written(word);
      else part(index, index + word.length, false);
    return { html, shown: true, hidden };
  };

  /** Whether text in this style can be read at all: of some color, not stood for by dots, and of some size. */
  const legibleIn = (style: CSSStyleDeclaration, drawn: boolean): boolean => {
    const of = (name: string): string => style.getPropertyValue(name);
    if (of("visibility") !== "visible" || Number.parseFloat(of("font-size")) === 0) return false;
    if (!/^(none)?$/.test(of("-webkit-text-security"))) return false;
    if (drawn) {
      const clear = (paint: string): boolean =>
        isClear(of(paint)) || Number.parseFloat(of(`${paint}-opacity`)) < 1 / 255;
      return !clear("fill") || (!clear("stroke") && of("stroke-width") !== "0px");
    }
    if (!isClear(of("-webkit-text-fill-color") || of("color"))) return true;
    const lined = Number.parseFloat(of("-webkit-text-stroke-width")) > 0 && !isClear(of("-webkit-text-stroke-color"));
    const shadow = of("text-shadow");
    return lined || /\btext\b/.test(of("background-clip")) || (shadow !== "none" && !isClear(shadow));
  };

  /** What stands around the nodes of a document: all that scrolling its window reaches, and no more where its window
   *  cannot be scrolled. */
  const aroundOf = (
    doc: Document,
    above: Pick<Around, "values" | "opacity" | "deep" | "prose">,
    still = false,
  ): Around => {
    const view = viewOf(doc) as Window;
    const root = rootOf(doc);
    const [own, body] = [getComputedStyle(root), bodyOf(doc)];
    const scrolls = (name: "overflow-x" | "overflow-y"): boolean => {
      const value = own.getPropertyValue(name);
      const given = value === "visible" && body ? getComputedStyle(body).getPropertyValue(name) : value;
      return !still && !/hidden|clip/.test(given);
    };
    const window: Region = { left: 0, top: 0, right: view.innerWidth, bottom: view.innerHeight };
    const whole = [wholeWidth(root), wholeHeight(root)] as const;
    const back = own.direction === "rtl" || /-rl$/.test(own.writingMode);
    const [left, right] = scrolls("overflow-x")
      ? along(0, innerWidth(root), Math.max(whole[0], body ? wholeWidth(body) : 0), view.scrollX, back)
      : [0, window.right];
    const [top, bottom] = scrolls("overflow-y")
      ? along(0, window.bottom, Math.max(whole[1], body ? wholeHeight(body) : 0, window.bottom), view.scrollY, false)
      : [0, window.bottom];
    const scrolled: Region = { left, top, right, bottom };
    const page = { scrolled, window };
    return { ...above, flow: scrolled, absolute: scrolled, fixed: window, page, legible: true };
  };

  // ---- drawings ----

  const SVG = "http://www.w3.org/2000/svg";
  const MATH = "http://www.w3.org/1998/Math/MathML";
  const DRAWN = new Set(
    "svg g path rect circle ellipse line polyline polygon text tspan textPath linearGradient radialGradient stop pattern clipPath mask marker switch a".split(
      " ",
    ),
  );
  const NAMED = new Set("linearGradient radialGradient pattern clipPath mask marker".split(" "));
  const GEOMETRY = new Set(
    "viewBox preserveAspectRatio d points x y x1 y1 x2 y2 cx cy r rx ry fx fy fr dx dy rotate textLength lengthAdjust startOffset transform gradientUnits gradientTransform spreadMethod offset patternUnits patternContentUnits patternTransform clipPathUnits maskUnits maskContentUnits markerWidth markerHeight markerUnits refX refY orient pathLength".split(
      " ",
    ),
  );
  /** The ids of what drawings name (a gradient, a mask), made anew here, and those still to be written. */
  const ids = new Map<Element, string>();
  const owed: Element[] = [];
  const found = (near: Element, id: string): Element | null => {
    const root = Node.prototype.getRootNode.call(near);
    const by = kindOf(root) === 9 ? Document.prototype.getElementById : DocumentFragment.prototype.getElementById;
    try {
      return by.call(root as Document & DocumentFragment, id);
    } catch {
      return null;
    }
  };
  function drawingAt(near: Element, name: string): string | null {
    const el = found(near, name);
    if (el === null || !NAMED.has(nameOf(el))) return null;
    const id = ids.get(el) ?? `d${ids.size.toString(36)}`;
    if (!ids.has(el)) owed.push(el);
    ids.set(el, id);
    return id;
  }
  const addressIn = (el: Element): string =>
    attributeOf(el, "href") ??
    (Element.prototype.getAttributeNS.call(el, "http://www.w3.org/1999/xlink", "href") || "");
  const absolute = (address: string, el: Element): string | null => {
    try {
      return new URL(address, baseOf(el)).href;
    } catch {
      return null;
    }
  };
  /** What an element passes down, as its own browser worked it out. */
  const passedBy = (el: Node | null): Values => {
    const style = getComputedStyle(el !== null && kindOf(el) === 1 ? (el as Element) : rootOf(document));
    return Object.fromEntries(
      [...PASSED_DOWN, ...Object.keys(DRAWN_DOWN)].map((name) => [name, style.getPropertyValue(name)]),
    );
  };
  /** The attributes that say what a part of a drawing is; `sized` is false where another element gives its size. */
  const geometryOf = (el: Element, more: string, sized = true): string => {
    let text = more;
    for (const { name, value } of attributesOf(el))
      if (GEOMETRY.has(name) || (sized && (name === "width" || name === "height"))) text += ` ${name}=${quoted(value)}`;
      else if (/^(fill|stroke)$/.test(name) && /^currentcolor$/i.test(value.trim())) text += ` ${name}="currentColor"`;
      else if (name !== "id") unlisted(name);
    return text;
  };

  /** A part of a drawing. `placed` is false of what a drawing only names or repeats: the browser lays that out nowhere,
   *  so it is judged by its styles alone. */
  const drawingOf = (el: Element, around: Around, placed: boolean, uses: readonly Element[] = []): Given => {
    const name = nameOf(el);
    if (name === "script") {
      leave("scripts");
      return NOTHING;
    }
    if (around.deep > 1_000) {
      leave("parts_unread");
      return NOTHING;
    }
    if (/^(title|desc|metadata|defs|symbol|style)$/.test(name) || (placed && NAMED.has(name)))
      return name !== "style" && /\S/.test(wordsOf(el) ?? "") ? HIDDEN : NOTHING;
    const style = getComputedStyle(el);
    const opacity = around.opacity * Number.parseFloat(style.opacity || "1");
    if (style.display === "none" || opacity < 1 / 255) return HIDDEN;
    const { rules, values } = styleOf(el, style, around.values, { drawn: true });
    const look = classOf(rules);
    const inside: Around = {
      ...around,
      opacity,
      values,
      legible: legibleIn(style, true),
      deep: around.deep + 1,
    };
    if (name === "foreignObject") {
      if (!placed) return HIDDEN;
      const box = meet(around.flow, boxOf(el));
      const held = childrenIn(childrenOf(el), { ...inside, flow: box, absolute: box, fixed: box });
      const html = `<foreignObject${geometryOf(el, look)}>${held.html}</foreignObject>`;
      return held.shown ? { ...held, html } : { html: "", shown: false, hidden: Math.min(held.hidden, 1) };
    }
    if (name === "image") {
      const address = absolute(addressIn(el), el);
      if (address === null) return NOTHING;
      return { html: `<image${geometryOf(el, look)} href="${place(address)}"/>`, shown: true, hidden: 0 };
    }
    if (name === "use") {
      const [file, id] = addressIn(el).split("#");
      const same =
        file === "" ||
        absolute(file ?? "", el) === reader(Document.prototype, "URL")(documentOf(el) as Document).split("#")[0];
      const target = same && id ? found(el, decoded(id)) : null;
      if (target === null || uses.includes(target) || uses.length > 8) {
        leave("parts_unread");
        return NOTHING;
      }
      const at = (side: string): number => Number.parseFloat(attributeOf(el, side) ?? "") || 0;
      const within = [...uses, target];
      const moved = `<g${look}${[...attributesOf(el)]
        .filter((one) => one.name === "transform")
        .map((one) => ` transform=${quoted(one.value)}`)
        .join("")}><g transform="translate(${at("x")} ${at("y")})">`;
      const from: Around = { ...inside, values: passedBy(parentOf(target)) };
      if (nameOf(target) !== "symbol") {
        const held = drawingOf(target, from, false, within);
        return { ...held, html: `${moved}${held.html}</g></g>` };
      }
      const own = styleOf(target, getComputedStyle(target), from.values, { drawn: true });
      const held = childrenIn(childrenOf(target), { ...from, values: own.values }, (child, next) =>
        drawingOf(child, next, false, within),
      );
      const size = ["width", "height"].map((side) => ` ${side}=${quoted(attributeOf(el, side) ?? "100%")}`);
      const drawn = `<svg${geometryOf(target, classOf(own.rules), false)}${size.join("")}>${held.html}</svg>`;
      return { ...held, html: `${moved}${drawn}</g></g>`, shown: true };
    }
    if (!DRAWN.has(name)) {
      leave("parts_unread");
      return NOTHING;
    }
    const held = childrenIn(childrenOf(el), inside, (child, next) => drawingOf(child, next, placed, uses), placed);
    let more = look;
    const id = ids.get(el);
    if (id !== undefined) more += ` id="${id}"`;
    if (/Gradient$|^pattern$|^textPath$/.test(name)) {
      const other = addressIn(el);
      const named = other.startsWith("#") ? drawingAt(el, other.slice(1)) : null;
      if (named !== null) more += ` href="#${named}"`;
    }
    if (name === "a") more += linkOf(el);
    const words = /^(text|tspan|textPath)$/.test(name);
    if (words && !held.shown) return { html: "", shown: false, hidden: Math.min(held.hidden, 1) };
    return { html: `<${name}${geometryOf(el, more)}>${held.html}</${name}>`, shown: true, hidden: held.hidden };
  };
  const decoded = (text: string): string => {
    try {
      return decodeURIComponent(text);
    } catch {
      return text;
    }
  };

  /** A whole drawing: the box it stands in, and what it names, written once in the first that names it. */
  const wholeDrawing = (el: Element, style: CSSStyleDeclaration, around: Around): Given => {
    const { rules, values } = styleOf(el, style, around.values, { sized: true });
    const drawn = styleOf(el, style, values, { drawn: true });
    const box = /visible/.test(style.overflowX) ? around.flow : meet(around.flow, boxOf(el));
    const held = childrenIn(
      childrenOf(el),
      { ...around, flow: box, values: drawn.values, legible: legibleIn(style, true) },
      (child, next) => drawingOf(child, next, true),
    );
    let [named, hidden] = ["", held.hidden];
    for (let next = owed.shift(); next !== undefined; next = owed.shift()) {
      const given = drawingOf(next, { ...around, legible: false, values: passedBy(parentOf(next)) }, false);
      named += given.html;
      hidden += given.hidden;
    }
    const look = classOf([rules, drawn.rules].filter((one) => one !== "").join(";"));
    const drawings = named === "" ? "" : `<defs>${named}</defs>`;
    return { html: `<svg${geometryOf(el, look)}>${drawings}${held.html}</svg>`, shown: true, hidden };
  };

  const FORMULA = new Set(
    "math mrow mi mo mn ms mtext mspace msup msub msubsup mfrac msqrt mroot mover munder munderover mtable mtr mtd mstyle mpadded mphantom mmultiscripts mprescripts none semantics".split(
      " ",
    ),
  );
  const formulaOf = (el: Element, around: Around): Given => {
    const style = getComputedStyle(el);
    const name = nameOf(el);
    if (style.display === "none") return HIDDEN;
    if (!FORMULA.has(name)) return HIDDEN;
    const held = childrenIn(
      childrenOf(el),
      { ...around, legible: legibleIn(style, false), deep: around.deep + 1 },
      formulaOf,
    );
    return { ...held, html: `<${name}>${held.html}</${name}>` };
  };

  // ---- the page's parts ----

  const KEPT = new Set(
    "a abbr address article aside b bdi bdo blockquote button caption cite code col colgroup dd del details dfn div dl dt em fieldset figcaption figure footer h1 h2 h3 h4 h5 h6 header hgroup hr i ins kbd label legend li main mark menu nav ol p pre q rp rt ruby s samp section small strong sub summary sup table tbody td tfoot th thead time tr u ul var".split(
      " ",
    ),
  );
  // What a page writes in these is in the copy already, as a style, a picture or a field; any other attribute shows
  // nothing.
  const LISTED = new Set(
    "class style width height align valign bgcolor background border cellpadding cellspacing color face size dir lang hidden open colspan rowspan span start reversed type value href src srcset sizes alt placeholder rows cols wrap nowrap min max low high optimum multiple checked selected contenteditable fill stroke xmlns srcdoc controls".split(
      " ",
    ),
  );
  function unlisted(name: string): void {
    if (!LISTED.has(name) && !/^(xmlns:|xlink:href$|(fill|stroke|stop|font|text|clip|marker)-)/.test(name))
      leave("scripts");
  }
  const attributes = (el: Element, names: readonly string[]): string => {
    let text = "";
    const wanted = [...names, "lang"];
    for (const { name, value } of attributesOf(el)) {
      // But for the words that stand for a picture, each is a number or a short word, or shows nothing.
      const fit = name === "alt" || /^[a-z0-9.-]{0,35}$/i.test(value);
      if (fit && wanted.includes(name)) text += value === "" ? ` ${name}` : ` ${name}=${quoted(value)}`;
      else unlisted(name);
    }
    return text;
  };
  const linkOf = (el: Element): string => {
    const address = addressIn(el) === "" ? null : absolute(addressIn(el), el);
    if (address === null) return "";
    if (/^(https?|ftp|mailto|tel|sms|geo):/i.test(address)) return ` href=${quoted(address)}`;
    leave("scripts");
    return "";
  };

  function childrenIn(
    nodes: Iterable<Node>,
    around: Around,
    each: (el: Element, around: Around) => Given = partOf,
    placed = true,
  ): Given {
    const html: string[] = [];
    let [shown, hidden] = [false, 0];
    for (const node of nodes) {
      const kind = kindOf(node);
      let given: Given = NOTHING;
      if (kind === 1) given = each(node as Element, around);
      else if (kind === 3 || kind === 4) {
        const words = (node as Text).data;
        // What a drawing repeats is laid out nowhere itself, so its words are shown where they are legible.
        if (placed) given = textOf(node as Text, around);
        else if (/\S/.test(words)) given = around.legible ? { html: written(words), shown: true, hidden: 0 } : HIDDEN;
      } else if (/\S/.test((node as Comment).data ?? "")) given = HIDDEN;
      html.push(given.html);
      shown ||= given.shown;
      hidden += given.hidden;
    }
    return { html: html.join(""), shown, hidden };
  }

  /** What stands before or after an element's own content by its style alone. The browser tells no place of it, so it is
   *  judged by its styles, where the element itself is shown. */
  const generated = (el: Element, which: "::before" | "::after", around: Around): Given => {
    const style = getComputedStyle(el, which);
    const content = style.getPropertyValue("content");
    if (content === "" || content === "none" || content === "normal" || style.display === "none") return NOTHING;
    let html = "";
    for (const [all, words, , address] of content.matchAll(
      /"((?:[^"\\]|\\.)*)"|(url\("((?:[^"\\]|\\.)*)"\))|counters?\([^)]*\)|\/.*$/gs,
    )) {
      if (all.startsWith("/")) break;
      if (words !== undefined) html += written(plain(words));
      else if (address !== undefined) html += `<img src="${place(plain(address))}">`;
      else leave("parts_unread");
    }
    const of = (name: string): number => Number.parseFloat(style.getPropertyValue(name));
    const cut = style.overflowX !== "visible" && (of("width") <= 1 || of("height") <= 1);
    const seen = around.opacity * of("opacity") >= 1 / 255 && !cut && of("text-indent") > -1_000;
    if (/\S/.test(html)) {
      if (!seen || !legibleIn(style, false)) return HIDDEN;
    } else if (!seen || (style.backgroundImage === "none" && isClear(style.backgroundColor))) return NOTHING;
    const { rules } = styleOf(el, style, around.values);
    return { html: `<span${classOf(rules)}>${html}</span>`, shown: /\S/.test(html), hidden: 0 };
  };

  /** Whether a member could type in it, whatever it is made of. */
  const isTypedIn = (el: Element): boolean =>
    editable(el) === true ||
    /^(textbox|searchbox|combobox|spinbutton)$/i.test((attributeOf(el, "role") ?? "").trim()) ||
    Boolean((el as { editContext?: unknown }).editContext);
  const FIELD_TYPES =
    /^(checkbox|color|date|datetime-local|email|file|month|number|password|radio|range|search|tel|text|time|url|week)$/;
  const fieldOf = (el: Element, name: string, look: string, legible: boolean): Given => {
    let html = "";
    let hidden = 0;
    if (name === "select") {
      const of = <K extends keyof HTMLSelectElement>(key: K) => reader(HTMLSelectElement.prototype, key)(el);
      if (of("selectedIndex") >= 0) leave("field_entries");
      const listed = of("multiple") || of("size") > 1;
      const options = [...of("options")];
      const shown = listed ? options.filter((one) => getComputedStyle(one).display !== "none") : [];
      if (shown.length < options.length) hidden = 1;
      const words = shown.map((one) => `<option>${written(one.text)}</option>`).join("");
      html = `<select${look}${listed ? ` multiple size="${of("size") || 4}"` : ""}>${words}</select>`;
    } else {
      const area = name === "textarea";
      const of = <K extends "value" | "placeholder">(key: K): string =>
        reader<HTMLTextAreaElement | HTMLInputElement, K>(
          area ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
          key,
        )(el);
      const type = area ? "" : reader(HTMLInputElement.prototype, "type")(el);
      if (/^(button|submit|reset)$/.test(type)) {
        // Its value is the word on the button, which the page wrote.
        const words = attributeOf(el, "value");
        const shown = words === null || !legible ? "" : ` value=${quoted(words)}`;
        return { html: `<input type="${type}"${look}${shown}>`, shown: true, hidden: 0 };
      }
      const chosen = /^(checkbox|radio)$/.test(type);
      const entered = chosen ? reader(HTMLInputElement.prototype, "checked")(el) : of("value") !== "";
      if (entered) leave("field_entries");
      const words = entered || chosen || !legible ? "" : of("placeholder");
      const asks = /\S/.test(words) ? ` placeholder=${quoted(words)}` : "";
      html = area
        ? `<textarea${look}${asks}></textarea>`
        : `<input type="${FIELD_TYPES.test(type) ? type : "text"}"${look}${asks}>`;
    }
    for (const one of attributesOf(el)) unlisted(one.name);
    return { html, shown: true, hidden };
  };

  /** A document within the page, where the browser lets the page's own scripts read it. */
  const heldIn = (el: Element): Document | null => {
    try {
      const doc = (el as HTMLIFrameElement).contentDocument;
      return doc && viewOf(doc) ? doc : null;
    } catch {
      return null;
    }
  };
  const frameOf = (el: Element, doc: Document, style: CSSStyleDeclaration, around: Around): Given => {
    const { rules, values } = styleOf(el, style, around.values, { sized: true });
    const still = (attributeOf(el, "scrolling") ?? "").toLowerCase() === "no";
    const { opacity, prose } = around;
    const inner = documentIn(doc, aroundOf(doc, { values, opacity, prose, deep: around.deep + 1 }, still));
    const tag = prose ? "span" : "div";
    const box = `${rules};overflow:auto`;
    return {
      html: `<${tag}${classOf(box)}><${tag}${classOf(`${inner.root};display:block`)}><${tag}${classOf(`${inner.body};display:block`)}>${inner.html}</${tag}></${tag}></${tag}>`,
      shown: true,
      hidden: inner.hidden,
    };
  };

  const slotted = new Set<Node>();
  function partOf(el: Element, around: Around): Given {
    const name = nameOf(el);
    const space = spaceOf(el);
    if (name === "script") {
      leave("scripts");
      return NOTHING;
    }
    if (/^(style|link|base|title|source|track|param)$/.test(name) && space !== SVG) return NOTHING;
    if (name === "audio" || name === "video") leave("media");
    if (around.deep > 1_000) {
      leave("parts_unread");
      return NOTHING;
    }
    const style = getComputedStyle(el);
    const { display, position } = style;
    if (display === "none")
      return name === "audio" || (childrenOf(el).length === 0 && !/^(input|img|iframe|video|template)$/.test(name))
        ? NOTHING
        : HIDDEN;
    const opacity = around.opacity * Number.parseFloat(style.opacity || "1");
    if (opacity < 1 / 255 || /opacity\(0%?\)/.test(style.filter)) return HIDDEN;

    // Where it stands, and what may be brought into view of it.
    const top = position !== "static" && (holds(el, ":modal") || holds(el, ":popover-open"));
    const box = boxOf(el);
    let { flow, absolute: free, fixed } = around;
    if (top) {
      free = around.page.scrolled;
      fixed = around.page.window;
    }
    const cut = cutOf(style, box);
    if (cut !== null) [flow, free, fixed] = [meet(flow, cut), meet(free, cut), meet(fixed, cut)];
    const own = position === "fixed" ? fixed : position === "absolute" ? free : flow;
    const boxed = display !== "contents";
    const visible = style.visibility === "visible";
    const room = boxed && visible && roomy(meet(box, own));

    const legible = legibleIn(style, false);
    if (name === "br" || name === "wbr") return { html: `<${name}>`, shown: false, hidden: 0 };
    const replaced =
      space === SVG
        ? name === "svg"
        : /^(img|canvas|iframe|frame|object|embed|input|select|textarea|audio|video|progress|meter|fencedframe)$/.test(
            name,
          );
    if (replaced && !room) return name === "audio" || name === "video" ? NOTHING : HIDDEN;
    if (space === SVG) return name === "svg" ? wholeDrawing(el, style, { ...around, flow: own, opacity }) : NOTHING;
    if (space === MATH) {
      const { rules, values } = styleOf(el, style, around.values);
      const held = formulaOf(el, { ...around, flow: own, opacity, values });
      return held.shown
        ? { ...held, html: `<span${classOf(rules)}>${held.html}</span>` }
        : { html: "", shown: false, hidden: Math.min(held.hidden, 1) };
    }

    if (replaced) {
      const look = classOf(styleOf(el, style, around.values, { sized: true }).rules);
      const pictured =
        name === "img" || (name === "input" && reader(HTMLInputElement.prototype, "type")(el) === "image");
      if (!pictured && /^(input|select|textarea)$/.test(name)) return fieldOf(el, name, look, legible);
      if (pictured) {
        const image = el as HTMLImageElement;
        const address = image.currentSrc || image.src;
        // The words that stand for a picture are shown only where the picture is not.
        const unshown = name === "img" && image.complete && image.naturalWidth === 0;
        const words = unshown && legible ? attributes(el, ["alt"]) : attributes(el, []);
        if (!address) return { html: `<img${look}${words}>`, shown: false, hidden: 0 };
        return { html: `<img${look}${words} src="${place(address)}">`, shown: true, hidden: 0 };
      }
      const blank = { html: `<span${look}></span>`, shown: true, hidden: 0 };
      if (name === "progress" || name === "meter") {
        const told = attributes(el, ["value", "max", "min", "low", "high", "optimum"]);
        return { ...blank, html: `<${name}${look}${told}></${name}>` };
      }
      for (const one of attributesOf(el)) unlisted(one.name);
      if (name === "audio" || name === "video") return blank;
      if (name === "canvas") {
        if (isTypedIn(el)) {
          leave("field_entries");
          return blank;
        }
        try {
          const data = HTMLCanvasElement.prototype.toDataURL.call(el);
          if (data.startsWith("data:image/"))
            return { ...blank, html: `<img${look} src="${place(`canvas ${pictures.size}`, data)}">` };
        } catch {}
        leave("parts_unread");
        return blank;
      }
      const doc = heldIn(el);
      if (doc !== null && /^(text\/html|application\/xhtml\+xml)$/.test(reader(Document.prototype, "contentType")(doc)))
        return frameOf(el, doc, style, { ...around, opacity });
      const moving = /^(audio|video)\//i.test(attributeOf(el, "type") ?? "");
      leave(
        moving
          ? "media"
          : name === "object" || name === "embed" || doc !== null
            ? "parts_unread"
            : "other_origins_frames",
      );
      return blank;
    }

    // What clips its content shows what its box shows, and what scrolls shows all that it scrolls to.
    const of = (property: string): string => style.getPropertyValue(property);
    const page = name === "body" || name === "frameset";
    const pinned = page && getComputedStyle(rootOf(documentOf(el) as Document)).overflowY === "visible";
    let inner = own;
    if (boxed && display !== "inline" && !pinned) {
      const painted = /paint|strict|content/.test(of("contain"));
      const seen: Region = {
        left: box.left + edgeLeft(el),
        top: box.top + edgeTop(el),
        right: box.left + edgeLeft(el) + innerWidth(el),
        bottom: box.top + edgeTop(el) + innerHeight(el),
      };
      const [x, y] = [of("overflow-x"), of("overflow-y")];
      const reached = roomy(meet(seen, own));
      if (x !== "visible" || painted) {
        const back = of("direction") === "rtl";
        const [left, right] = /auto|scroll/.test(x)
          ? along(seen.left, innerWidth(el), wholeWidth(el), scrolledX(el), back)
          : [Math.max(seen.left, own.left), Math.min(seen.right, own.right)];
        inner = reached ? { ...inner, left, right } : EMPTY;
      }
      if (y !== "visible" || painted) {
        const [first, last] = /auto|scroll/.test(y)
          ? along(seen.top, innerHeight(el), wholeHeight(el), scrolledY(el), false)
          : [Math.max(seen.top, own.top), Math.min(seen.bottom, own.bottom)];
        inner = reached ? { ...inner, top: first, bottom: last } : EMPTY;
      }
    }
    const turned = ["transform", "translate", "rotate", "scale", "perspective", "filter", "backdrop-filter"].some(
      (one) => !/^(none)?$/.test(of(one)),
    );
    const { rules, values } = styleOf(el, style, around.values, { page });
    const block = !/^(inline|contents)/.test(display);
    const inside: Around = {
      ...around,
      prose: around.prose || name === "p",
      flow: inner,
      absolute: position !== "static" || turned ? inner : free,
      fixed: turned ? inner : fixed,
      opacity,
      legible,
      values,
      deep: around.deep + 1,
    };

    let held: Given;
    if (isTypedIn(el)) {
      const entered = [...childrenOf(el)].some(
        (one) => (kindOf(one) === 3 && /\S/.test((one as Text).data)) || (kindOf(one) === 1 && nameOf(one) !== "br"),
      );
      if (entered) leave("field_entries");
      held = NOTHING;
    } else if (of("content-visibility") === "hidden") {
      held = /\S/.test(wordsOf(el) ?? "") ? HIDDEN : NOTHING;
    } else if (name === "details" && !(el as HTMLDetailsElement).open) {
      const first = [...childrenOf(el)].find((one) => kindOf(one) === 1 && nameOf(one) === "summary");
      const summary = first === undefined ? NOTHING : childrenIn([first], inside);
      const rest = [...childrenOf(el)].some((one) => one !== first && /\S/.test(wordsOf(one) ?? ""));
      held = { ...summary, hidden: summary.hidden + (rest ? 1 : 0) };
    } else {
      const shadow = shadowOf(el, name);
      if (shadow !== null) {
        held = childrenIn(childrenOf(shadow), inside);
        const unplaced = [...childrenOf(el)].some((one) => !slotted.has(one) && /\S/.test(wordsOf(one) ?? ""));
        if (unplaced) held = { ...held, hidden: held.hidden + 1 };
      } else {
        const given = name === "slot" ? HTMLSlotElement.prototype.assignedNodes.call(el, { flatten: true }) : [];
        for (const one of given) slotted.add(one);
        held = childrenIn(given.length > 0 ? given : childrenOf(el), inside);
        // A closed part draws what its element does not hold.
        if (name.includes("-") && room && !held.shown && held.hidden === 0) leave("parts_unread");
      }
    }
    if (
      (room || held.shown) &&
      !/^(table|inline-table|table-(row|column).*|table-(header|footer)-group)$/.test(display)
    ) {
      const [before, after] = [generated(el, "::before", inside), generated(el, "::after", inside)];
      held = {
        html: before.html + held.html + after.html,
        shown: held.shown || before.shown || after.shown,
        hidden: held.hidden + before.hidden + after.hidden,
      };
    }
    if (!room && !held.shown && !page) return { html: "", shown: false, hidden: Math.min(held.hidden, 1) };

    const tag = KEPT.has(name) ? name : block && !around.prose ? "div" : "span";
    let more = classOf(rules);
    if (name === "a") more += linkOf(el);
    if (name === "td" || name === "th") more += attributes(el, ["colspan", "rowspan"]);
    else if (name === "col" || name === "colgroup") more += attributes(el, ["span"]);
    else if (name === "ol") more += attributes(el, ["start", "reversed", "type"]);
    else if (name === "li") more += attributes(el, ["value"]);
    else more += attributes(el, name === "details" ? ["open"] : []);
    if (page) return { ...held, shown: true, rules };
    if (/^(hr|col)$/.test(name)) return { html: `<${tag}${more}>`, shown: true, hidden: held.hidden };
    // A parser drops the first line's end within `pre`.
    const start = name === "pre" && held.html.startsWith("\n") ? "\n" : "";
    return { html: `<${tag}${more}>${start}${held.html}</${tag}>`, shown: true, hidden: held.hidden };
  }

  /** What a document shows: the rules of its root and its body, and what is written in the body. */
  function documentIn(doc: Document, around: Around) {
    const root = rootOf(doc);
    const body = bodyOf(doc);
    let hidden = 0;
    const before = [...childrenOf(doc), ...childrenOf(root), ...(headOf(doc) ? childrenOf(headOf(doc)) : [])];
    for (const node of before) {
      const kind = kindOf(node);
      if (kind === 8 && /\S/.test((node as Comment).data)) hidden += 1;
      if (kind !== 1) continue;
      const name = nameOf(node);
      if (name === "script") leave("scripts");
      if (/^(meta|noscript|template)$/.test(name)) hidden += 1;
    }
    const style = getComputedStyle(root);
    const own = styleOf(root, style, around.values, { page: true });
    if (!body) return { root: own.rules, body: "", html: "", hidden };
    if (designOf(doc) === "on") {
      if (/\S/.test(wordsOf(body) ?? "")) leave("field_entries");
      return { root: own.rules, body: "", html: "", hidden };
    }
    const seen = around.opacity * Number.parseFloat(style.opacity) >= 1 / 255 && style.display !== "none";
    const given = seen ? partOf(body, { ...around, values: own.values }) : HIDDEN;
    return { root: own.rules, body: given.rules ?? "", html: given.html, hidden: hidden + given.hidden };
  }

  // ---- the file ----

  const around = aroundOf(document, { values: {}, opacity: 1, deep: 0, prose: false });
  const shown = documentIn(document, around);
  const rootLook = classOf(shown.root);
  const bodyLook = classOf(shown.body);
  leave("hidden", shown.hidden);
  // Fonts are not taken: the copy's words stand in the nearest font its reader has.
  for (const font of reader(Document.prototype, "fonts")(document) ?? [])
    if (font.status === "loaded") leave("parts_unread");

  const language = attributeOf(rootOf(document), "lang") ?? "";
  const lang = /^[a-z0-9-]{1,35}$/i.test(language) ? ` lang="${language}"` : "";
  const title = reader(
    Document.prototype,
    "title",
  )(document)
    .slice(0, 1_000)
    .replace(/[\uD800-\uDBFF]$/, "");
  const sheet = [...classes].map(([rules, name]) => `.${name}{${rules}}`).join("\n");
  // Whoever opens the copy runs nothing by it and asks nobody for anything.
  const start = `<!DOCTYPE html>
<html${lang}${rootLook}><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">`;
  const rest = `<title>${written(title)}</title><style>html,body,body *:not(svg *,math,math *),foreignObject *{all:unset}
${sheet}</style></head><body${bodyLook}>${shown.html}</body></html>`;
  const encoder = new TextEncoder();
  const sizeOf = (text: string): number => encoder.encode(text).length;

  const PLACE = /\x01(\d+)\x01/;
  const pieces = rest.split(PLACE);
  // The head's own statement is small, but for the address.
  let left = order.largest - sizeOf(start) - sizeOf(rest) - 2_048 - 2 * sizeOf(quoted(order.address));
  if (left < 0) return no("copy_too_large");

  const inText = (bytes: Uint8Array, type: string): string => {
    let text = "";
    for (let at = 0; at < bytes.length; at += 32_768)
      text += String.fromCharCode.apply(null, bytes.subarray(at, at + 32_768) as unknown as number[]);
    return `data:${type};base64,${btoa(text)}`;
  };
  const room = { left: Math.floor((left / 4) * 3) };
  const signal = look.ending.signal;
  /** One picture, waited for half a minute; none is after five, so that no host keeps the copy from being made. */
  const all = new AbortController();
  const enough = setTimeout(() => all.abort(), 300_000);
  signal.addEventListener("abort", () => all.abort());
  const read = async (address: string): Promise<string | null> => {
    if (/^data:/i.test(address))
      return /^data:image\//i.test(address) ? address.replace(/["\\\s<>&]/g, encodeURIComponent) : null;
    if (!/^(https?|blob):/i.test(address) || all.signal.aborted) return null;
    const one = new AbortController();
    const end = (): void => one.abort();
    const ends = setTimeout(end, 30_000);
    all.signal.addEventListener("abort", end);
    try {
      const response = await fetch(address, { cache: "force-cache", credentials: "same-origin", signal: one.signal });
      const type = typeOf(response);
      if (!response.ok || !/^image\/[a-z0-9.+-]+$/.test(type)) return null;
      const bytes = await readWhole(response, room);
      return bytes === null ? null : inText(bytes, type);
    } catch {
      return null;
    } finally {
      clearTimeout(ends);
      all.signal.removeEventListener("abort", end);
    }
  };
  const asked = [...pictures].filter(([, one]) => one.data === null)[Symbol.iterator]();
  const readAll = async (): Promise<void> => {
    for (const [address, one] of asked) one.data = await read(address);
  };
  await Promise.all(Array.from({ length: 6 }, readAll));
  clearTimeout(enough);
  if (looks.get(order.mark) !== look) return no("page_changed");

  const datas: string[] = [];
  for (const one of pictures.values()) {
    const cost = one.data === null ? 0 : one.data.length * one.uses;
    const fits = one.data !== null && cost <= left;
    if (fits) left -= cost;
    else leave("parts_unread");
    datas[one.number] = fits ? (one.data ?? "") : "";
  }
  const text = pieces.map((piece, at) => (at % 2 === 1 ? (datas[Number(piece)] ?? "") : piece)).join("");
  const ORDER: readonly LeftOutKind[] = [
    "scripts",
    "field_entries",
    "hidden",
    "other_origins_frames",
    "media",
    "parts_unread",
  ];
  // Keys in the order of their letters, as canonical JSON has them.
  const gone = ORDER.filter((what) => counts.has(what)).map((what) => ({ count: counts.get(what) ?? 0, what }));
  const { address, takenAt, tool } = order;
  const stated = JSON.stringify({ address, copy: "as_shown", left: gone, takenAt, tool });
  const whole = encoder.encode(`${start}<meta name="civicsmith-saved-page" content=${quoted(stated)}>${text}`);
  if (whole.length > order.largest) return no("copy_too_large");
  return kept(whole, { copy: "as_shown", left: gone });
}
