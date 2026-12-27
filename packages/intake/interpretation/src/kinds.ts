// What kind of document one is, and the readers of each kind: the registry of every kind of document that this program
// recognizes, made anew for each document, since some kinds are read by what its text doesn't say.
import { formatRows, readCells, readSheets, type SheetExtent } from "@civicsmith/found-formats";
import type { View } from "@civicsmith/found-jurisdictions";
import {
  type ClassifyContext,
  type ContentRegistry,
  type ContentType,
  contentRegistry,
  registerContentTypes,
  type StackHandler,
  stackRegistry,
} from "@civicsmith/found-recognisers";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { arrivalsOf, documentFacts } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { DocumentProfile } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type About, type BudgetSheet, civicTypes } from "./civic.ts";
import { LEAVES } from "./contacts.ts";
import { decoded } from "./platform.ts";
import type { State } from "./state.ts";

type Format = DocumentProfile["format"]["format"];
const SHEETS: ReadonlySet<Format> = new Set(["delimited", "xlsx", "xls", "ods"]);
/** The most bytes of a web page that are read for how it was built and for the kinds that its markup tells. */
export const PAGE_BYTES = 8_388_608;

/** The kinds whose readers go by a web page's markup, where a link's address says which meeting it is of, and not by
 *  its words alone. The registers' readers are given it by `About`. */
const BY_MARKUP: ReadonlySet<string> = new Set(["meeting_calendar"]);
const REGISTERS: ReadonlySet<string> = new Set(["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"]);
const byMarkup = (type: ContentType, markup: string): ContentType => ({
  ...type,
  detect: (ctx) => type.detect({ ...withoutWindow(ctx), text: markup }),
  // A place in the markup is none in the page's text, so none is told.
  parse: (ctx) => type.parse?.({ ...ctx, text: markup, pages: [markup], locate: () => null }) ?? { entities: [] },
});
/** Whether a web page's kind is read by its markup, and so not at all where its file can't be read. */
export const readsMarkup = (type: string): boolean => BY_MARKUP.has(type) || REGISTERS.has(type);
const withoutWindow = ({ window: _, ...ctx }: ClassifyContext): ClassifyContext => ctx;

/** Every kind of document this program recognizes, for one document. */
export function kindsFor(about: About): ContentRegistry {
  const registry = contentRegistry();
  registerContentTypes(registry);
  const { markup } = about;
  if (markup !== null)
    for (const type of registry.all()) if (BY_MARKUP.has(type.key)) registry.register(byMarkup(type, markup));
  for (const type of civicTypes(about)) registry.register(type);
  return registry;
}

/** Nothing is known of a document, as where only the kinds themselves are asked for. */
export const NOTHING_KNOWN: About = {
  mediaType: null,
  address: null,
  markup: null,
  memberCapture: false,
  inPart: false,
  sheets: null,
  at: null,
};
/** Every recognizer's version, by which it is seen that what nothing recognized was judged by older ones; and last, the
 *  version of what is left out of whatever any of them finds. */
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
export function judgesNow(): { readonly all: string; readonly versions: ReadonlyMap<string, string> } {
  const versions = new Map(
    kindsFor(NOTHING_KNOWN)
      .all()
      .map(({ key, version }) => [key, String(version)]),
  );
  return { all: [...[...versions].map(([key, version]) => `${key}@${version}`), LEAVES].join(" "), versions };
}

// ---- what of a document its text doesn't say ----

/** A page's bytes as text: by its byte-order mark, else as its own head says, else as UTF-8. What a recognizer looks
 *  for in it is markup, which every such encoding writes alike. */
function decodePage(bytes: Uint8Array): string {
  const head = decoded(bytes.subarray(0, 2_048), "latin1") ?? "";
  const [first, second] = bytes;
  const marked = first === 0xff && second === 0xfe ? "utf-16le" : first === 0xfe && second === 0xff ? "utf-16be" : null;
  const said = /<meta[^>]{0,200}charset\s*=\s*["']?\s*([\w-]{1,40})/i.exec(head)?.[1] ?? null;
  for (const label of [marked, said]) {
    const text = label === null ? null : decoded(bytes, label);
    if (text !== null) return text;
  }
  return decoded(bytes, "utf-8") ?? "";
}
/** A document's file that a reader needs could not be had now, which trying again may mend. */
export class FileNotHad extends Error {
  readonly document: string;
  constructor(document: string) {
    super("a document's file could not be had");
    this.document = document;
  }
}
/** A document's file, as far as it is read; `null` where it can't be. */
async function fileOf(state: State, ctx: CallContext, document: string, most: number) {
  const range = { offset: 0, length: most };
  const got = await readForUse(state.given.safety, ctx, document as Id<string>, null, range);
  return got.ok ? got.value : null;
}

/** What is known of a document beside its text, its file read only where it is a web page. What of it can't be read is
 *  told as not known, and fails nothing. */
export async function aboutDocument(
  state: State,
  ctx: CallContext,
  document: string,
  format: Format,
): Promise<About & { readonly markupCut: boolean }> {
  const [facts] = documentFacts(state.given.capturing, [document as Id<string>]);
  const page = format === "html" ? await fileOf(state, ctx, document, PAGE_BYTES) : null;
  return {
    mediaType:
      format !== null && SHEETS.has(format)
        ? "text/csv"
        : (formatRows.find((row) => row.format === format)?.mediaType ?? null),
    // An address cut back names no one document.
    address: facts === null || facts === undefined || facts.addressCut ? null : facts.address,
    markup: page === null ? null : decodePage(page.bytes),
    markupCut: page !== null && page.size > page.bytes.length,
    memberCapture: arrivalsOf(state.given.capturing, document as Id<string>).some(
      ({ came, signedIn }) =>
        came === "own_browser" || came === "given" || came === "in_person" || (came === "fetched" && signedIn === true),
    ),
    inPart: false,
    sheets: null,
    at: facts?.entered ?? null,
  };
}

const letters = (column: number): string => {
  let name = "";
  for (let n = column; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
};
/** A budget's cells, read from its file, since the lines of its text don't say which row of the sheet each is of; `null`
 *  where the file is over what is read for cells, or a sheet can't be read, so that no line is told from the rest
 *  alone. It throws where the file can't be had now, which is tried again. */
export async function budgetSheets(
  state: State,
  ctx: CallContext,
  document: string,
  format: Format,
  names: readonly string[],
): Promise<readonly BudgetSheet[] | null> {
  const most = boundOf("table", "bytes");
  const file = await fileOf(state, ctx, document, most);
  if (file === null) throw new FileNotHad(document);
  if (file.size > most) return null;
  const read =
    format === "delimited"
      ? [await readCells(file.bytes, { whole: "delimited" })]
      : await readSheets(
          file.bytes,
          names.map((sheet): SheetExtent => ({ sheet, range: null })),
        );
  const sheets: BudgetSheet[] = [];
  for (const [n, one] of read.entries()) {
    if (!one.ok) return null;
    const name = names[n] ?? null;
    const typed = new Map(one.typed.map((cell) => [`${cell.row}:${cell.column}`, cell.kind]));
    sheets.push({
      name,
      cells: one.rows.flatMap((row, r) =>
        row.flatMap((value, c) => {
          if (value === null) return [];
          const at = { row: one.rowNumbers[r] ?? r + 1, column: one.firstColumn + c };
          const source = { cell: `${letters(at.column)}${at.row}`, sheet: name };
          return [{ source, value, type: typed.get(`${at.row}:${at.column}`) ?? null }];
        }),
      ),
    });
  }
  return sheets;
}

/** How a page was built, by its markup. */
export function stackOf(about: About) {
  const page = { locator: about.address, contentType: about.mediaType, text: about.markup ?? "" };
  return stackRegistry().identify(page);
}
/** The recognizer of how a page was built that a profile names, as a kind's recognizer is given it. */
const handlerNamed = (key: string): StackHandler | undefined =>
  stackRegistry()
    .all()
    .find((handler) => handler.key === key);
/** What a recognizer or a reader is told of a document beside its text. */
export const contextOf = (view: View, about: About, stack: DocumentProfile["stack"]) => {
  const handler = stack === null ? undefined : handlerNamed(stack.handler);
  return {
    view,
    locator: about.address,
    ...(handler === undefined || stack === null ? {} : { handler, kind: stack.documentKind }),
  };
};
