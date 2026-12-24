// What a page's bytes say as it is filed: the parts it names, and whether it is only an application's shell. It is read
// here before the page's safety verdict, as completing a capture may be, and nothing of its content is given out.
import { decodeText } from "@civicsmith/found-formats-container";
import { asksPassword, beginCapture } from "@civicsmith/found-html-capture";
import { stackRegistry } from "@civicsmith/found-recognisers";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { type Kept, readBytes } from "./keep.ts";
import { type PartNamed, partsNamed } from "./plan.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

type Planned = ReturnType<typeof beginCapture>;
/** A page's plan, with every part the page names, in its own order; or why it is read for no parts. */
export type Begun =
  | (Extract<Planned, { readonly ok: true }> & { readonly named: readonly PartNamed[] })
  | Extract<Planned, { readonly ok: false }>;
export type PageRead = {
  /** What `beginParts` takes. */
  readonly begun: Begun;
  readonly shell: boolean;
  /** It shows a field for a password, by which a page served in a document's place is told for a login's. */
  readonly asksPassword: boolean;
};

/** What a page of no known address is read against: whatever it names by a relative reference then resolves nowhere. */
export const NOWHERE = "about:blank";
const LARGEST_PAGE = readBounds.scan.html_normalize;
/** What is said of a page that isn't read for its parts, which can't be known then. */
export const unread = (size: number): Begun => {
  const { standard: bound, key } = LARGEST_PAGE;
  return { ok: false, code: "page_too_large", size, bound, key };
};

/** Reads a page that is kept, whole or in pieces. One larger than a page is read for is not brought into memory, and one
 *  in an encoding nothing here decodes is told of as that is, since its parts can't be known either. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function pageOf(
  state: State,
  kept: Kept,
  of: {
    readonly address: string | null;
    readonly mediaType: string | null;
    /** The answer's own headers, by their names in lower case, where it was fetched. */
    readonly headers?: Readonly<Record<string, string>>;
  },
): Promise<Outcome<PageRead, C.FilesUnavailable>> {
  const { standard: bound } = LARGEST_PAGE;
  const none = { begun: unread(kept.bytes), shell: false, asksPassword: false } as const;
  if (kept.bytes > bound) return accept(none);
  const markup = await markupOf(state, kept, of.mediaType);
  if (!markup.ok) return markup;
  const { text, charset } = markup.value;
  if (text === null) return accept(none);
  const seen = { text, locator: of.address, contentType: of.mediaType, charset, headers: of.headers ?? {} };
  const begun = beginCapture({ html: text, base: of.address ?? NOWHERE });
  return accept({
    begun: begun.ok ? { ...begun, named: partsNamed(begun.plan, text, state.instant()) } : begun,
    shell: stackRegistry().identify(seen).shell === true,
    asksPassword: asksPassword(text),
  });
}

/** A page's markup as text, `null` in an encoding nothing here decodes, with the encoding its media type names. */
export async function markupOf(
  state: State,
  { digest, bytes }: Pick<Kept, "digest" | "bytes">,
  mediaType: string | null,
): Promise<Outcome<{ readonly text: string | null; readonly charset: string | null }, C.FilesUnavailable>> {
  const read = await readBytes(state, digest, 0, bytes);
  if (!read.ok) return read.code === "range_malformed" ? must(read, "a page's bytes") : refuse("files_unavailable");
  const charset = /;\s*charset\s*=\s*"?([^\s";]+)/i.exec(mediaType ?? "")?.[1] ?? null;
  const decoded = decodeText(read.value, { declared: charset, kind: "html" });
  return accept({ text: decoded.ok ? decoded.text : null, charset });
}
