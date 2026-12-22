// Reading guides: the one in force for each kind of document, a guide by its id, the list of them all, and a guide's
// reviews and history.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type {
  DocumentKind,
  Given,
  GuideAct,
  GuideBody,
  GuideFault,
  GuidePurpose,
  GuideReview,
  GuideShown,
  GuideStanding,
  GuideUnknown,
  InForce,
  Page,
  PositionMalformed,
  SharedFor,
} from "../contract.ts";
import { teamsInForce } from "./acts.ts";
import {
  bodyOf,
  type Found,
  find,
  giveShown,
  inOrder,
  type Listed,
  pageOf,
  reviewOf,
  reviewRows,
  shownOf,
  sizeOf,
  told,
  type Viewer,
  viewerOf,
} from "./held.ts";
import { actionKey, DOCUMENT_KINDS, documentKey, faultsIn, kindKey } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { textOrNull } from "./shapes.ts";
import type { GuidesState } from "./state.ts";
import { ACT, ACT_REASON, STANDING } from "./tables.ts";

export const checkGuideRun = async (
  state: GuidesState,
  _ctx: CallContext,
  { body }: { readonly body: GuideBody },
): Promise<Outcome<{ readonly faults: readonly GuideFault[] }, never>> =>
  accept({ faults: faultsIn(body, state.judges) });

// ---- the guide in force ----

/** The guide in force for a kind of document: the viewer's own written last, where theirs count; else the team's; else
 *  Civicsmith's. */
// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
// canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
function inForce(state: GuidesState, own: Actor | null, document: DocumentKind): Found | null {
  if (document.by === "recognized" && !DOCUMENT_KINDS.includes(document.key)) return null;
  const kind = documentKey(document);
  if (own !== null) {
    const [row] = state.rows(
      sql`SELECT guide FROM ${STANDING} WHERE author = ${own} AND kind = ${kind} AND state <> 'retired' ORDER BY written DESC LIMIT 1`,
    );
    if (row !== undefined) return find(state, String(row.guide));
  }
  const teams = teamsInForce(state, kind);
  if (teams !== null) return find(state, teams);
  const library = state.library.find((one) => one.current && documentKey(one.body.document) === kind);
  return library === undefined ? null : { library };
}

/** Answers the guide in force for each kind asked, and nothing in the place of one withheld. */
// canon:drc8qt — A document may be more than one kind at once, and a reader must be able to say so
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export async function guidesInForceRun(
  state: GuidesState,
  ctx: CallContext,
  { documents, own }: { readonly documents: readonly DocumentKind[]; readonly own: boolean },
): Promise<Outcome<readonly InForce[], never>> {
  const viewer = await viewerOf(state, ctx);
  return accept(
    documents.map((document) => {
      const found = inForce(state, own || viewer.assistant ? viewer.own : null, document);
      return { document, inForce: found === null ? null : giveShown(state, viewer, found) };
    }),
  );
}

export async function readGuideRun(
  state: GuidesState,
  ctx: CallContext,
  { guide }: { readonly guide: string },
): Promise<Outcome<Given<GuideShown>, GuideUnknown>> {
  const viewer = await viewerOf(state, ctx);
  const found = find(state, guide);
  return found === null || !told(viewer, found) ? refuse("guide_unknown") : accept(giveShown(state, viewer, found));
}

// ---- every guide ----

type Filter = {
  readonly purpose: GuidePurpose | null;
  readonly document: DocumentKind | null;
  readonly action: string | null;
  readonly state: GuideStanding["state"] | null;
};

/** The team's guides that pass the filter, in the order written or brought in. `kinds` holds the text of each kind
 *  asked for: a guide is for one, so where a document's and an action's are both asked for none passes. */
const teamsListed = (state: GuidesState, filter: Filter, kinds: readonly string[], after: number) =>
  inOrder(state, after, (from, most) =>
    state.rows(
      sql`SELECT guide, written AS place FROM ${STANDING} WHERE written > ${from} AND (${filter.purpose} IS NULL OR purpose = ${filter.purpose}) AND (${filter.state} IS NULL OR state = ${filter.state}) AND NOT EXISTS (SELECT 1 FROM json_each(${JSON.stringify(kinds)}) WHERE value <> kind) ORDER BY written LIMIT ${most}`,
    ),
  );

export async function listGuidesRun(
  state: GuidesState,
  ctx: CallContext,
  { after, limit, ...filter }: Filter & { readonly after: string | null; readonly limit: number },
): Promise<Outcome<Page<GuideShown>, PositionMalformed>> {
  const kinds = [
    ...(filter.document === null ? [] : [documentKey(filter.document)]),
    ...(filter.action === null ? [] : [actionKey(filter.action)]),
  ];
  /** Whether a guide could ever pass the filter: all but which of the team's states it is in, which may change. */
  const listable = (found: Found): boolean => {
    const body = bodyOf(found);
    // A text expunged leaves neither a purpose nor a kind to be asked for by.
    return (
      (filter.purpose === null || filter.purpose === body?.purpose) &&
      (filter.state === null || (filter.state === "library") === "library" in found) &&
      kinds.every((kind) => body !== null && kind === kindKey(body))
    );
  };
  // A guide whose text was expunged since the page it ended keeps its place, so the reader goes on.
  const from = after === null ? null : find(state, after);
  if (after !== null && (from === null || !(bodyOf(from) === null || listable(from))))
    return refuse("position_malformed");
  const viewer: Viewer = await viewerOf(state, ctx);
  const library = state.library
    .slice(from === null ? 0 : "library" in from ? state.library.indexOf(from.library) + 1 : state.library.length)
    .filter((one) => listable({ library: one }));
  const guides = function* (): Generator<Listed<GuideShown>> {
    const list = (found: Found): Listed<GuideShown> => ({
      position: "library" in found ? found.library.id : String(found.held.id),
      size: sizeOf(found),
      item: () => shownOf(state, viewer, found),
    });
    for (const one of library) yield list({ library: one });
    const written = from !== null && "held" in from ? Number(from.held.written) : 0;
    for (const one of teamsListed(state, filter, kinds, written)) yield list(one);
  };
  return accept(pageOf(guides(), limit));
}

// ---- what is kept beside one guide ----

type PageAsked = { readonly guide: string; readonly after: string | null; readonly limit: number };

/** A page of a guide's rows numbered from 1, the position being the number of the last one answered. */
function numbered<T>(
  state: GuidesState,
  { guide, after, limit }: PageAsked,
  rows: (after: number, most: number) => Statement,
  item: (row: Row) => T,
): Outcome<Page<T>, PositionMalformed | GuideUnknown> {
  if (find(state, guide) === null) return refuse("guide_unknown");
  let from = 0;
  if (after !== null) {
    if (!/^[1-9]\d{0,14}$/.test(after)) return refuse("position_malformed");
    from = Number(after);
    if (Number(state.rows(rows(from - 1, 1))[0]?.n) !== from) return refuse("position_malformed");
  }
  const held = state.rows(rows(from, limit + 1));
  return accept(
    pageOf(
      held.map((row) => ({ position: String(row.n), size: 0, item: () => item(row) })),
      limit,
    ),
  );
}

// canon:28aawv — The append-only surfaces
export const guideReviewsRun = async (
  state: GuidesState,
  _ctx: CallContext,
  asked: PageAsked,
): Promise<Outcome<Page<GuideReview>, PositionMalformed | GuideUnknown>> =>
  numbered(state, asked, (after, most) => reviewRows(asked.guide, after, most), reviewOf);

function actOf(row: Row): GuideAct {
  const who = { n: Number(row.n), by: String(row.by) as Actor, at: String(row.at) as Instant };
  switch (row.did) {
    case "written":
    case "taken_in":
    case "adopted":
    case "text_expunged":
      return { ...who, did: row.did };
    case "withdrawn":
    case "retired":
      return { ...who, did: row.did, reason: textOrNull(row.reason) };
    case "shared":
      return { ...who, did: "shared", for: String(row.shared_for) as SharedFor, reason: textOrNull(row.reason) };
    default:
      throw new TypeError(`guides: an act is written as ${String(row.did)}`);
  }
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const guideHistoryRun = async (
  state: GuidesState,
  _ctx: CallContext,
  asked: PageAsked,
): Promise<Outcome<Page<GuideAct>, PositionMalformed | GuideUnknown>> =>
  numbered(
    state,
    asked,
    (after, most) =>
      sql`SELECT a.*, r.reason FROM ${ACT} AS a LEFT JOIN ${ACT_REASON} AS r ON r.guide = a.guide AND r.n = a.n WHERE a.guide = ${asked.guide} AND a.n > ${after} ORDER BY a.n LIMIT ${most}`,
    actOf,
  );
