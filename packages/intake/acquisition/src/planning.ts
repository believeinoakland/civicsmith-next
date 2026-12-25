// What a member's request to read again would do to each document it names, or why it is refused: judged for the cost
// that is told beforehand, and judged again in the act, by the same functions.
import { canonicalExtent, readExtent } from "@civicsmith/found-passages";
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { heldDocuments } from "@civicsmith/intake-review";
import {
  ACQUISITION_PAGE_MAX,
  type PageStands,
  type PictureStands,
  pagesStand,
  picturesStand,
  type ReadingUnderWay,
  type TextHeld,
  textsHeld,
} from "@civicsmith/intake-text";
import {
  canonicalJson,
  type Id,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact, RefusedWhy } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { lacksOf } from "./lacking.ts";
import { type Paced, paceOf } from "./pace.ts";
import { picturesWanted } from "./pictures.ts";
import { isReaderNew } from "./repairs.ts";
import { isFileNotGiven } from "./source.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { type What, workOn } from "./work.ts";

/** A fact about what a refusal concerns. */
export const fact = (name: string, value: string | number): { readonly facts: readonly RefusalFact[] } => ({
  facts: [{ name, value }],
});

type Open = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly held: TextHeld | "waiting" | "register_rows";
  readonly isBusy: boolean;
};
type NotOpen = DocumentUnknown | NothingCaptured | DocumentNotInUse;

/** Each document as a request finds it, at most 200 of them: captured, in use, how its text is held, and whether it has
 *  work already; or why nothing is asked of it. */
export function openOf(
  state: State,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly Outcome<Open, NotOpen, RefusedWhy>[] {
  const { reviewing, safety, text } = state.given;
  const files = heldDocuments(reviewing, ctx, documents);
  const texts = textsHeld(text, ctx, documents);
  return documents.map((document, n) => {
    const file = files[n] ?? null;
    if (file === null) return refuse("document_unknown");
    if (file.capture === null || file.bytes === null) return refuse("nothing_captured");
    const use = useOf(safety, ctx, document, null);
    if (!use.ok) return refuse("document_unknown");
    if (use.value.use === "held") return refuse("document_not_in_use", { heldFor: use.value.why });
    const held = texts[n] ?? "waiting";
    if (held === "held" || held === "no_capture") throw new Error("acquisition: a file in use is told as out of use");
    return accept({
      document,
      capture: file.capture,
      bytes: file.bytes,
      held,
      isBusy: workOn(state, document) !== null,
    });
  });
}

/** What of a document is asked for, as its row keeps it, and what that takes. `reading` is what is held as it is judged,
 *  so that a cost shown is of that reading alone; `isRefused` says that the document's reading was refused whole. */
type Plan = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly what: Extract<What, "whole" | "pages" | "pictures">;
  readonly wants: JsonValue;
  readonly takes: Omit<C.RereadCost, "about">;
  readonly counts: Readonly<Partial<Record<Paced, number>>>;
  readonly reading: string;
  readonly isRefused: boolean;
};
type Refused = NotOpen | C.RereadRefused;
export type Planned = Outcome<Plan, Refused, RefusedWhy>;

/** Whether an engine or a model gave the words that are held of a page, all of them. */
export const isTranscribed = ({ producers, words }: PageStands): boolean =>
  words !== "none" &&
  words !== "half" &&
  producers.some(({ program }) => program === "ocr-worker" || program === "transcriber");

/** The pages asked for, each once and in order, as they stand; or the first that the document does not have, or that is
 *  no picture. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export function pagesAsked(
  state: State,
  document: Id<string>,
  asked: readonly number[],
): Outcome<readonly PageStands[], C.PageAbsent | C.PageNotAPicture, RefusedWhy> {
  const stand = new Map([...pagesStand(state.given.landing, document)].map((page) => [page.page, page]));
  const pages: PageStands[] = [];
  for (const page of [...new Set(asked)].sort((one, other) => one - other)) {
    const stands = stand.get(page);
    if (stands === undefined) return refuse("page_absent", fact("page", page));
    if (!stands.isPicture) return refuse("page_not_a_picture", fact("page", page));
    pages.push(stands);
  }
  return accept(pages);
}

function planPages(state: State, { capture, document }: Open, reading: string, pages: readonly PageStands[]): Planned {
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  if (state.given.ocr === null) return refuse("no_ocr_worker");
  const n = pages.length;
  return accept({
    document,
    capture,
    what: "pages",
    wants: pages.map(({ page }) => page),
    takes: { pages: n, ocrPages: n, pictures: 0, stales: pages.some(({ words }) => words !== "none") },
    counts: { ocr_page: n },
    reading,
    isRefused: false,
  });
}
/** What reading all of it takes. Of a document refused whole nobody knows what pages it has. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
function planWhole(state: State, { bytes, capture, document }: Open, held: TextHeld): Planned {
  const stand = [...pagesStand(state.given.landing, document)];
  const isRefused = held.stands === "refused";
  const pages = held.reading.pages ?? (isRefused ? null : stand.length);
  const pictures = stand.filter((page) => page.isPicture && !isTranscribed(page)).length;
  const ocrPages = state.given.ocr === null ? 0 : isRefused ? null : pictures;
  return accept({
    document,
    capture,
    what: "whole",
    wants: null,
    takes: { pages, ocrPages, pictures: 0, stales: !isRefused && held.reading.words.read > 0 },
    counts: { ocr_page: ocrPages ?? 0, ...(pages !== null && pages > 0 ? { page: pages } : { byte: bytes }) },
    reading: held.reading.reading,
    isRefused,
  });
}

/** Whether a document refused whole may be read by a later reading: what kept the file did not give it; it had no reader
 *  and has one now; or it is encrypted and this copy has the PDF worker it had not. What else refused it would do so
 *  again. */
function isRefusalOwed(state: State, ctx: CallContext, document: Id<string>, { why }: TextHeld): boolean {
  switch (why?.why) {
    case "reader-failed":
      return isFileNotGiven(why.code);
    case "encrypted":
    case "no-reader":
      return isReaderNew(state, ctx, document, why.why);
    default:
      return false;
  }
}
/** What a later reading may read and none has: of a document without pages its rest, where that was lost to what may
 *  pass. */
// canon:r1hpby — Pages the OCR worker did not reach are read on a later request, which asks only for those
function planUnread(state: State, ctx: CallContext, open: Open, held: TextHeld): Planned {
  if (held.stands === "refused")
    return isRefusalOwed(state, ctx, open.document, held) ? planWhole(state, open, held) : refuse("nothing_unread");
  const lacking = [...pagesStand(state.given.landing, open.document)].filter(({ lacks }) => lacks !== null);
  if (lacking.length === 0)
    return lacksOf(state, open.document).isRestOwed ? planWhole(state, open, held) : refuse("nothing_unread");
  if (lacking.some(({ lacks }) => lacks === "whole")) return planWhole(state, open, held);
  return planPages(state, open, held.reading.reading, lacking);
}

type Picture = PictureStands["picture"];
const keyOf = (picture: Picture): string => canonicalExtent(picture) as string;
/** Where a picture is, as a refusal tells which of several it concerns. */
const placeOf = (picture: Picture): RefusedWhy => {
  const { page, part } = picture as { readonly page?: number; readonly part?: string };
  if (part !== undefined) return fact("part", part);
  return page === undefined ? {} : fact("page", page);
};
/** The pictures asked for, by their places, as they stand beside the text; or why one of them can't be asked for. */
function picturesAsked(
  state: State,
  document: Id<string>,
  asked: readonly JsonValue[],
): Outcome<readonly PictureStands[], C.RereadRefused, RefusedWhy> {
  if (asked.length === 0) return refuse("pictures_malformed");
  if (asked.length > ACQUISITION_PAGE_MAX)
    return refuse("pictures_malformed", {
      facts: [
        { name: "size", value: asked.length },
        { name: "bound", value: ACQUISITION_PAGE_MAX },
      ],
    });
  const stand = new Map([...picturesStand(state.given.landing, document)].map((one) => [keyOf(one.picture), one]));
  const found = new Map<string, PictureStands>();
  for (const place of asked) {
    const read = readExtent(place);
    if (!read.ok) return refuse("place_malformed", { facts: faultOf(read) });
    const { extent } = read;
    if (extent.kind !== "image") return refuse("picture_absent");
    const key = keyOf(extent);
    if (found.has(key)) return refuse("pictures_malformed", placeOf(extent));
    const stands = stand.get(key);
    if (stands === undefined) {
      const { page } = extent as { readonly page?: number };
      const isPage = [...pagesStand(state.given.landing, document)].some((one) => one.page === page && one.isPicture);
      return refuse(isPage ? "picture_is_page" : "picture_absent", placeOf(extent));
    }
    if (stands.askable !== true) return refuse(stands.askable, placeOf(extent));
    found.set(key, stands);
  }
  return accept([...found.values()]);
}
/** What is wrong with a place's own form: the field, and why, where the reader of places says so. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function faultOf(read: Extract<ReturnType<typeof readExtent>, { readonly ok: false }>): readonly RefusalFact[] {
  if (read.code !== "extent_field_invalid") return [];
  return [
    { name: "field", value: read.field },
    { name: "reason", code: read.fault, owner: PASSAGES },
  ];
}
const PASSAGES = "@civicsmith/found-passages" as NonNullable<RefusalFact["owner"]>;

/** Every picture that none has read and asking may read; or why there is none to ask for. */
function picturesUnread(
  state: State,
  document: Id<string>,
): Outcome<readonly PictureStands[], C.RereadRefused, RefusedWhy> {
  const owed = [...picturesStand(state.given.landing, document)].filter(({ owed, read }) => owed && !read);
  const askable = owed.filter((one) => one.askable === true);
  if (askable.length > 0) return accept(askable);
  const [first] = owed;
  return refuse(first === undefined || first.askable === true ? "nothing_unread" : first.askable);
}
function planPictures(state: State, open: Open, reading: string, asked: readonly JsonValue[] | "unread"): Planned {
  const { capture, document } = open;
  const found = asked === "unread" ? picturesUnread(state, document) : picturesAsked(state, document, asked);
  if (!found.ok) return found;
  const pictures = found.value.length;
  return accept({
    document,
    capture,
    what: "pictures",
    wants: picturesWanted(found.value.map(({ picture }) => picture)) as unknown as JsonValue,
    takes: { pages: 0, ocrPages: 0, pictures, stales: found.value.some(({ read }) => read) },
    counts: { picture: pictures },
    reading,
    isRefused: false,
  });
}

function planOf(state: State, ctx: CallContext, open: Open, what: C.RereadWhat): Planned {
  const { held } = open;
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  if (held === "register_rows") return refuse("nothing_unread");
  if (open.isBusy || held === "waiting" || held.stands === "landing")
    return refuse("reading_under_way" satisfies ReadingUnderWay);
  const { reading } = held.reading;
  switch (what.again) {
    case "whole":
      return planWhole(state, open, held);
    case "unread":
      return planUnread(state, ctx, open, held);
    case "pages": {
      const pages = pagesAsked(state, open.document, what.pages);
      return pages.ok ? planPages(state, open, reading, pages.value) : pages;
    }
    default:
      return planPictures(state, open, reading, what.pictures);
  }
}
export const plansOf = (
  state: State,
  ctx: CallContext,
  asked: readonly C.RereadAsked[],
): readonly { readonly document: Id<string>; readonly planned: Planned }[] => {
  const documents = asked.map(({ document }) => document as Id<string>);
  const open = openOf(state, ctx, documents);
  return asked.flatMap(({ what }, n) => {
    const [document, one] = [documents[n], open[n]];
    if (document === undefined || one === undefined) return [];
    return [{ document, planned: one.ok ? planOf(state, ctx, one.value, what) : one }];
  });
};

/** What each would take, and all of them together, in this copy as it was measured till now. */
export function costsOf(state: State, plans: readonly Plan[]): readonly [readonly C.RereadCost[], C.RereadCost] {
  const pace = paceOf(state);
  const seconds = (took: number | null) => (took === null ? null : Math.ceil(took / 1000));
  const took = plans.map(({ counts }) => pace(counts));
  const each = plans.map(({ takes }, n) => ({ ...takes, about: seconds(took[n] ?? null) }));
  // One that nobody knows leaves all of them unknown.
  const sum = (of: (plan: Plan) => number | null) =>
    plans.reduce<number | null>((all, plan) => {
      const one = of(plan);
      return all === null || one === null ? null : all + one;
    }, 0);
  const all = {
    pages: sum(({ takes }) => takes.pages),
    ocrPages: sum(({ takes }) => takes.ocrPages),
    pictures: plans.reduce((all, { takes }) => all + takes.pictures, 0),
    about: seconds(took.reduce((sum, one) => (sum === null || one === null ? null : sum + one), plans[0] ? 0 : null)),
    stales: plans.some(({ takes }) => takes.stales),
  };
  return [each, all];
}

/** Seals what a member was shown, for the same member to give back: it is another as soon as what is sealed is. */
export const sealed = (secret: string, ctx: CallContext, shown: JsonValue): C.CostSeen =>
  sha256(`${secret}\n${canonicalJson([ctx.caller, shown])}`) as string as C.CostSeen;
/** What of a request's judgement a member was shown: of each document what would be read of which reading, or its
 *  refusal. How long it takes is left out, since that is measured on while they read it. */
export const shownOf = (asked: readonly C.RereadAsked[], plans: readonly { readonly planned: Planned }[]): JsonValue =>
  asked.map((one, n) => {
    const planned = plans[n]?.planned;
    if (planned === undefined || !planned.ok) return [one, planned?.code ?? null];
    const { reading, takes, wants, what } = planned.value;
    return [one, { what, wants, reading, takes }];
  }) as unknown as JsonValue;
