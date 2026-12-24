// What a document is, on each axis: from the first piece that lands, and again over the whole as its reading ends.
import type { Detection as FormatTold } from "@civicsmith/found-formats";
import type { Jurisdiction } from "@civicsmith/found-readers-civic";
import type { Classifiable, FirstFacts, StatedWhy } from "@civicsmith/found-reading";
import {
  type Classification,
  type ContentType,
  contentRegistry,
  contentTypes,
  flattenText,
  type Identification,
  profileRecord,
  stackRegistry,
} from "@civicsmith/found-recognisers";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { contactsIn } from "../contacts.ts";
import type { ContentRow } from "../names.ts";
import type { State } from "../state.ts";
import { type BodyOf, unitsWalked } from "../units.ts";
import { plain } from "../values.ts";
import { builtIns, FALLBACK } from "./built-in.ts";
import { byStructure, byWords, civicVersions } from "./civic.ts";
import { cleaner, type Kind } from "./kind.ts";
import {
  type FileRead,
  fileOf,
  isUndetermined,
  markupOf,
  originOf,
  ownText,
  pageRecords,
  type Source,
  undeterminedOf,
} from "./source.ts";

type FormatHeld = C.DocumentProfile["format"];
/** The formats a kind is told by, or read from, by more than a document's own words. */
const BY_FILE: ReadonlySet<string | null> = new Set(["html", "json"]);
const SHEETS: ReadonlySet<string | null> = new Set(["delimited", "xlsx", "xls", "ods"]);

/** The words the readers go by, as the active profiles are now. Acquisition is given the view and not what its profiles
 *  disagree on, so of a system withheld for that it is only said that the host is unknown. */
export const jurisdictionOf = (state: State): Jurisdiction => ({ view: state.given.view(), conflicts: [] });

/** The kinds a document may be of, in the order they are asked. */
export const kindsOf = (source: Source, jurisdiction: Jurisdiction): readonly Kind[] => [
  ...byStructure(source, jurisdiction),
  ...builtIns(source),
  ...byWords(source, jurisdiction),
];

// ---- what a body is told by ----

/** All that a body's kind is told by and read from, its file among it where that is needed. `null` where the document
 *  went out of use, or is gone; `unreachable` where its file could not be got for now. */
export async function sourceOf(
  state: State,
  ctx: CallContext,
  of: BodyOf,
  format: FormatHeld["format"],
): Promise<Source | "unreachable" | null> {
  const origin = originOf(state, ctx, of.document);
  const file = BY_FILE.has(format) || SHEETS.has(format) ? await fileOf(state, ctx, of.document) : null;
  if (file === "unreachable") return file;
  if (file === null && (BY_FILE.has(format) || SHEETS.has(format))) return null;
  // Read after what was awaited, so that all of it is of one moment.
  const pages = pageRecords(state, of);
  return {
    ...{ document: of.document, format, origin, pages, file },
    own: ownText(unitsWalked(state, of)),
    undetermined: undeterminedOf(state, of, pages),
    markup: markupIn(format, file, origin.charset),
  };
}
const markupIn = (format: FormatHeld["format"], file: FileRead | null, charset: string | null): string | null =>
  format !== "html" || file === null ? null : markupOf(file, charset);

/** The same of a first piece, before anything of it has landed. */
async function firstSource(
  state: State,
  ctx: CallContext,
  document: BodyOf["document"],
  format: FormatHeld["format"],
  classify: Classifiable | null,
): Promise<Source> {
  const origin = originOf(state, ctx, document);
  // What can't be got now is done without: the end judges again.
  const got = BY_FILE.has(format) ? await fileOf(state, ctx, document) : null;
  const file = got === "unreachable" ? null : got;
  const { text, undetermined } = flattenText(classify?.text ?? null);
  return {
    ...{ document, format, origin, pages: [], file, undetermined },
    own: { text, units: [], from: [], to: [], isCut: false, through: null },
    markup: markupIn(format, file, origin.charset),
  };
}

// ---- judging ----

/** What a judgment came to: the profile; the kind, `null` for none; whether a recognizer broke and no other told it; and
 *  what it was made with. */
export type JudgedKind = {
  readonly profile: C.DocumentProfile;
  readonly kind: Kind | null;
  readonly broke: boolean;
  readonly madeBy: MadeBy;
};
/** By our own names: `stack` and `type` as `<key>:<version>`; `types`, of a document nobody recognized, the keys that
 *  were asked; `units`, the readers of files; `gave_up`, of one whose reading never ended, so that nothing says which
 *  reader it was, every type this copy had, as `<key>:<version>`. */
export type MadeBy = Readonly<Record<string, string>>;
/** The version of the readers that turn files into units, those of the packages beneath: it goes up when any of them
 *  may read a file otherwise. */
const UNITS_VERSION = 2;
const VERSIONS: readonly { readonly key: string; readonly version: number }[] = [
  ...contentTypes.filter(({ fallback }) => fallback !== true),
  ...civicVersions,
];

// The runtime's own, which no library this package compiles against names.
declare const setTimeout: (run: () => void, milliseconds: number) => unknown;
/** Gives the thread back between two long pieces of work. */
const yieldNow = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

export async function judge(state: State, source: Source, format: FormatHeld): Promise<JudgedKind> {
  const jurisdiction = jurisdictionOf(state);
  const at = state.instant();
  const stack = source.markup === null ? null : stackOf(source, source.markup);
  const kinds = kindsOf(source, jurisdiction);
  const madeBy: Record<string, string> = { units: String(UNITS_VERSION) };
  if (stack !== null) madeBy.stack = `${stack.handler.key}:${stack.handler.version}`;
  const clean = cleaner(contactsIn(state), true, source.origin.address);
  const base = {
    at,
    stack:
      stack === null ? null : (clean.value(plain(profileRecord(stack, at))) as unknown as C.DocumentProfile["stack"]),
    format,
  };
  const watched = (watching: C.DocumentProfile["kind"]["watching"]) =>
    stack?.shell === true ? ("unmonitorable" as const) : watching;
  const unknown = (why: C.DocumentProfile["kind"]["why"], broke = false): JudgedKind => ({
    profile: {
      ...base,
      kind: {
        ...{ type: null, version: null, confidence: "none", signals: [], also: [], why },
        watching: watched("substance"),
      },
    },
    ...{ kind: null, broke },
    madeBy: why === "no_type_recognised" ? { ...madeBy, types: VERSIONS.map(({ key }) => key).join(" ") } : madeBy,
  });
  const { text } = source.own;
  if (text.trim() === "") return unknown("no_text");
  if (isUndetermined(text, source.undetermined)) return unknown("text_undetermined");

  let broke = false;
  const registry = contentRegistry();
  for (const { type } of kinds) registry.register(unbroken(type, () => (broke = true)));
  if (FALLBACK !== null) registry.register(FALLBACK);
  const { address, headers } = source.origin;
  const told: Classification = await registry.classifyYielding(
    {
      ...{ text, view: jurisdiction.view, locator: address, headers },
      ...(stack === null ? {} : { handler: stack.handler, ...(stack.kind === undefined ? {} : { kind: stack.kind }) }),
    },
    yieldNow,
  );
  const kind = kinds.find(({ type }) => type.key === told.type.key) ?? null;
  if (kind === null) return unknown(told.why ?? "no_type_recognised", broke);
  return {
    profile: {
      ...base,
      kind: {
        ...{ type: kind.type.key, version: kind.type.version, confidence: told.confidence, why: null },
        signals: clean.value(plain(told.signals)) as unknown as C.DocumentProfile["kind"]["signals"],
        also: told.also.flatMap((one) => (one.confidence === null ? [] : [one.key])),
        watching: watched(kind.type.watching),
      },
    },
    ...{ kind, broke: false, madeBy: { ...madeBy, type: `${kind.type.key}:${kind.type.version}` } },
  };
}
const stackOf = ({ origin }: Source, text: string): Identification =>
  stackRegistry().identify({
    ...{
      headers: origin.headers,
      locator: origin.address,
      contentType: origin.mediaType,
      charset: origin.charset,
      text,
    },
  });
/** A type whose recognizer, where it breaks, says no and is noted, so that the others are still asked. */
const unbroken = (type: ContentType, onBreak: () => void): ContentType => ({
  ...{ key: type.key, version: type.version, watching: type.watching },
  detect: (ctx) => {
    try {
      return type.detect(ctx);
    } catch {
      onBreak();
      return { match: false, confidence: "none" };
    }
  },
});

const formatTold = (detection: FormatTold | null): FormatHeld => {
  if (detection === null || !detection.ok)
    return { format: null, unread: null, variant: null, by: null, declared: null } as unknown as FormatHeld;
  const { ok: _, ...told } = detection;
  return { unread: null, ...told } as FormatHeld;
};
/** Judges what a document is, from the first piece that lands, whatever it holds, before any transaction: one with no
 *  text has nothing to classify, and its profile says so until the end judges again (`readKind`). `reading/` writes the
 *  answer (`putContent`, with no content yet) in the commit that lands the piece. It never throws for what a document
 *  holds. */
export async function judgeProfile(
  state: State,
  ctx: CallContext,
  document: BodyOf["document"],
  first: FirstFacts,
  classify: Classifiable | null,
): Promise<C.DocumentProfile> {
  const format = formatTold(first.detection);
  const source = await firstSource(state, ctx, document, format.format, classify);
  return (await judge(state, source, format)).profile;
}
/** What is said a document is whose reading was refused whole: what its bytes were told to be, where they were. It is
 *  kept under `OF_NO_BODY`, and read by `contentStanding`. */
export function profileRefused(state: State, why: StatedWhy, first: FirstFacts | null): C.DocumentProfile {
  const told = formatTold(first?.detection ?? null);
  const format = why.why === "no-reader" ? { ...told, format: null, unread: why.format } : told;
  return {
    ...{ at: state.instant(), stack: null, format },
    kind: {
      ...{ type: null, version: null, confidence: "none", signals: [], also: [] },
      ...{ watching: "substance", why: "no_text" },
    },
  };
}

/** What a document's reading was given up with: another version of any reader may be the one that ends it. */
export const givenUp = (): MadeBy => ({
  units: String(UNITS_VERSION),
  gave_up: VERSIONS.map(({ key, version }) => `${key}:${version}`).join(" "),
});
/** What a document refused whole in a copy with no PDF worker was judged with. */
export const WITHOUT_PDF_WORKER: MadeBy = { pdf_worker: "none" };
/** Whether a text was made into units by earlier readers of files than this copy has, so that a paragraph those have now
 *  may stand there under another number. */
export const areUnitsOlder = ({ madeBy }: Pick<ContentRow, "madeBy">): boolean =>
  madeBy !== null && Number(madeBy.units ?? 0) < UNITS_VERSION;
/** Whether what a judgment and a reading were made with is older than what this copy has. A kind that this copy no longer
 *  knows is not. */
export function isOlder({ madeBy }: ContentRow): boolean {
  if (madeBy === null) return false;
  if (areUnitsOlder({ madeBy })) return true;
  if (madeBy.gave_up !== undefined) {
    const had = new Set(madeBy.gave_up.split(" "));
    return VERSIONS.some(({ key, version }) => !had.has(`${key}:${version}`));
  }
  const older = (name: string, now: readonly { readonly key: string; readonly version: number }[]): boolean => {
    const [key, version] = (madeBy[name] ?? "").split(":");
    const one = now.find((now_) => now_.key === key);
    return one !== undefined && Number(version) < one.version;
  };
  if (older("stack", stackRegistry().all())) return true;
  if (madeBy.types === undefined) return older("type", VERSIONS);
  const asked = new Set(madeBy.types.split(" "));
  return VERSIONS.some(({ key }) => !asked.has(key));
}
