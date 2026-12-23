// The first look at the page. It runs in the page, taken there as text, so it closes over nothing: the mark's name and
// the types of a web page are written again in `take.ts`, and the tests hold the two to each other.
import type { LookMark, PageSeen, STATED_LIMITS } from "../../contract.ts";

/** What the tool keeps of one look, in its own world in the page, under `Symbol.for("civicsmith")`: a symbol, since an
 *  element of the page with a name can stand in for any property of the window that is called by one. */
export type Look = {
  begun: boolean;
  copy: Uint8Array | null;
  readonly ending: AbortController;
  /** Keeps the copy for so long from now. */
  touch: () => void;
};
export type LookWorld = { [key: symbol]: Map<LookMark, Look> | undefined };

export function lookAtPage(mark: LookMark, limits: typeof STATED_LIMITS): PageSeen {
  const world = globalThis as unknown as LookWorld;
  const key = Symbol.for("civicsmith");
  const looks = world[key] ?? new Map<LookMark, Look>();
  world[key] = looks;
  looks.set(mark, { begun: false, copy: null, ending: new AbortController(), touch: () => {} });

  // An element named `title` stands in for `document.title`, so the document is read by its prototype's own readers.
  const stated = (name: "title" | "contentType"): string =>
    String(Object.getOwnPropertyDescriptor(Document.prototype, name)?.get?.call(document) ?? "");
  const cut = (text: string, most: number): string => text.slice(0, most).replace(/[\uD800-\uDBFF]$/, "");
  const marked = Document.prototype.querySelector.call(document, 'meta[name="civicsmith-team"]');
  const type = stated("contentType").toLowerCase();
  return {
    address: location.href,
    title: cut(stated("title"), limits.title),
    mediaType: cut(type, limits.mediaType),
    file: type !== "text/html" && type !== "application/xhtml+xml",
    teamName: marked === null ? null : cut(marked.getAttribute("content") ?? "", limits.teamName),
  };
}
