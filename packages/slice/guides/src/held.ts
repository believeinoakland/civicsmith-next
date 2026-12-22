// The guides the library ships and the team holds: found by id, seen as the call may see them, and shown.

import { runOf } from "@civicsmith/kernel-credentials";
import type { Instant, JsonValue, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  Given,
  Guide,
  GuideBody,
  GuideId,
  GuideOrigin,
  GuideRef,
  GuideReview,
  GuideShown,
  GuideStanding,
  GuideWithdrawal,
  LibraryGuide,
  MachineBeginning,
  Page,
  WithheldFromAssistant,
} from "../contract.ts";
import { withheld } from "./judge.ts";
import { PAGE_TEXT, REVIEWS_SHOWN } from "./limits.ts";
import { json, textOrNull } from "./shapes.ts";
import type { GuidesState } from "./state.ts";
import { ACT, ACT_REASON, GUIDE, GUIDE_TEXT, REVIEW, REVIEW_WORDS, STANDING } from "./tables.ts";

/** A guide the team holds: its row, joined to its text (`body`, `NULL` once expunged) and to where it stands. */
export type Held = { readonly held: Row };
/** A guide of either source. */
export type Found = Held | { readonly library: LibraryGuide };

/** How many guides are read from storage at a time. */
const BATCH = 25;

/** The columns of a guide joined to where it stands, which `standingOf` and `guideOf` read. */
const heldRows = (state: GuidesState, ids: readonly string[]): ReadonlyMap<string, Row> =>
  new Map(
    state
      .rows(
        sql`SELECT g.*, x.body, s.purpose, s.kind, s.author, s.state, s.by AS placed_by, s.at AS placed_at, s.placed, s.written FROM ${GUIDE} AS g JOIN ${STANDING} AS s ON s.guide = g.id LEFT JOIN ${GUIDE_TEXT} AS x ON x.guide = g.id WHERE g.id IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`,
      )
      .map((row) => [String(row.id), row]),
  );

/** The guides of those ids, in their order. */
export function heldOf(state: GuidesState, ids: readonly string[]): readonly Held[] {
  const rows = heldRows(state, ids);
  return ids.flatMap((id) => {
    const held = rows.get(id);
    return held === undefined ? [] : [{ held }];
  });
}

/** The guide of that id, the library's or the team's, or `null` for none. */
export function find(state: GuidesState, id: string): Found | null {
  const library = state.library.find((one) => one.id === id);
  if (library !== undefined) return { library };
  return heldOf(state, [id])[0] ?? null;
}

// ---- who is asking ----

/** Whom a read answers: whose own guides are the caller's, `null` for no one's; and whether it is the assistant. */
export type Viewer = { readonly own: Actor | null; readonly assistant: boolean };

/** The viewer of a call: a member as themselves; the assistant as the member its run is for, which its run's owner
 *  says, so that no argument can name another. That a call's own run is not answered is a defect: read as a run for the
 *  team, it would give the assistant another guide than its member's, and nothing would say so. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export async function viewerOf(state: GuidesState, ctx: CallContext): Promise<Viewer> {
  if (ctx.class !== "assistant") return { own: ctx.caller, assistant: false };
  if (ctx.run === null) return { own: null, assistant: true };
  const run = await call(state.given.ops, ctx, runOf, { run: ctx.run.id });
  if (!run.ok) throw new TypeError(`guides: the run a call is made in was not read (${run.code})`);
  return { own: run.value.principal === "team" ? null : run.value.principal, assistant: true };
}

/** Whether a call is told of a guide: a member of every one, the assistant of the library's, the team's and those of
 *  the member its run is for. */
// canon:mwn2ab — Every member may read a member's guide before it is the team's, marked as its author's
export const told = (viewer: Viewer, found: Found): boolean =>
  !viewer.assistant ||
  "library" in found ||
  found.held.state === "team" ||
  (viewer.own !== null && found.held.author === viewer.own);

// ---- a guide as it is answered ----

/** What a guide says, or `null` once that is expunged. */
export const bodyOf = (found: Found): GuideBody | null =>
  "library" in found ? found.library.body : found.held.body === null ? null : json<GuideBody>(found.held.body);

export const idOf = (found: Found): Guide["id"] =>
  "library" in found ? found.library.id : (String(found.held.id) as GuideId);

/** Where a guide came from. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
function originOf(row: Row): GuideOrigin {
  const by = String(row.by) as Actor;
  return row.origin === "member"
    ? { from: "member", author: by }
    : {
        from: "another_team",
        team: textOrNull(row.team) as TeamSlug | null,
        digest: String(row.digest) as Sha256Hex,
        broughtBy: by,
      };
}

function standingOf(row: Row): GuideStanding {
  const at = String(row.placed_at) as Instant;
  switch (row.state) {
    case "team":
      return { state: "team", adoptedBy: String(row.placed_by) as Actor, adoptedAt: at };
    case "retired":
      return { state: "retired", at };
    case "own":
    case "copy":
      return { state: row.state };
    default:
      throw new TypeError(`guides: a guide stands as ${String(row.state)}`);
  }
}

/** What a guide was written from, as the call may be told: a guide the assistant is not told of is not named to it. */
function basisSeen(state: GuidesState, viewer: Viewer, value: Row[string] | undefined): GuideRef | null {
  if (value === null || value === undefined) return null;
  const basis = json<GuideRef>(value);
  if (!viewer.assistant || typeof basis !== "string") return basis;
  const found = find(state, basis);
  return found !== null && told(viewer, found) ? basis : null;
}

export function guideOf(state: GuidesState, viewer: Viewer, found: Found): Guide {
  if ("library" in found) {
    const { id, body, approvedBy, measured, current } = found.library;
    return {
      id,
      body,
      origin: { from: "civicsmith", approvedBy, measured },
      standing: { state: "library", current },
      basedOn: null,
      began: null,
      at: null,
    };
  }
  const { held } = found;
  return {
    id: String(held.id) as GuideId,
    body: bodyOf(found),
    origin: originOf(held),
    standing: standingOf(held),
    basedOn: basisSeen(state, viewer, held.based_on),
    began: held.began === null ? null : json<MachineBeginning>(held.began),
    at: String(held.at) as Instant,
  };
}

/** A review from its row joined to its words, which are `NULL` once expunged. */
export const reviewOf = (row: Row): GuideReview => ({
  n: Number(row.n),
  by: String(row.by) as Actor,
  words: textOrNull(row.words),
  at: String(row.at) as Instant,
});

/** The reviews of a guide numbered above `after`, each with its words, at most `most` of them in order. */
export const reviewRows = (guide: string, after: number, most: number) =>
  sql`SELECT r.guide, r.n, r.by, r.at, w.words FROM ${REVIEW} AS r LEFT JOIN ${REVIEW_WORDS} AS w ON w.guide = r.guide AND w.n = r.n WHERE r.guide = ${guide} AND r.n > ${after} ORDER BY r.n LIMIT ${most}`;

/** How many reviews a guide has, and the latest of them in the order they were written. */
// canon:28aawv — The append-only surfaces
function reviewsOf(state: GuidesState, id: string): NonNullable<GuideShown["reviews"]> {
  const [last] = state.rows(sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${REVIEW} WHERE guide = ${id}`);
  const count = Number(last?.n);
  const rows = state.rows(reviewRows(id, count - REVIEWS_SHOWN, REVIEWS_SHOWN));
  return { count, latest: rows.map(reviewOf) };
}

/** The last act that took a guide out of the team's, or `null` for none. */
// canon:xq44j7 — Any contributing member may take a reading guide out of the team's, with a reason, and its author may adopt it again
function withdrawalOf(state: GuidesState, id: string): GuideWithdrawal | null {
  const [row] = state.rows(
    sql`SELECT a.by, a.at, r.reason FROM ${ACT} AS a LEFT JOIN ${ACT_REASON} AS r ON r.guide = a.guide AND r.n = a.n WHERE a.guide = ${id} AND a.did = 'withdrawn' ORDER BY a.n DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { by: String(row.by) as Actor, at: String(row.at) as Instant, reason: textOrNull(row.reason) };
}

/** A guide as it is shown to the call, with what members said of it beside it for a member alone. */
// canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
export function shownOf(state: GuidesState, viewer: Viewer, found: Found): GuideShown {
  const guide = guideOf(state, viewer, found);
  return {
    guide,
    withheldFromAssistant: guide.body === null ? null : withheld(guide.body, state.rules),
    withdrawn: viewer.assistant ? null : withdrawalOf(state, guide.id),
    reviews: viewer.assistant ? null : reviewsOf(state, guide.id),
  };
}

/** What a read gives the call of a guide: to the assistant, only its name and why where it is withheld. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export const giveTo = <T extends JsonValue>(
  viewer: Viewer,
  guide: GuideRef,
  why: WithheldFromAssistant | null,
  value: T,
): Given<T> => (viewer.assistant && why !== null ? { given: false, guide, why } : { given: true, value });

export function giveShown(state: GuidesState, viewer: Viewer, found: Found): Given<GuideShown> {
  const shown = shownOf(state, viewer, found);
  return giveTo(viewer, shown.guide.id, shown.withheldFromAssistant, shown);
}

// ---- pages ----

/** What a page takes of each thing it lists: its position, how many characters it holds, and how it is answered. */
export type Listed<T> = { readonly position: string; readonly size: number; readonly item: () => T };

/** The first page of what is listed: at most `limit`, and fewer where they hold more text than a page may. */
export function pageOf<T>(listed: Iterable<Listed<T>>, limit: number): Page<T> {
  const items: T[] = [];
  let next: string | null = null;
  let held = 0;
  for (const one of listed) {
    if (next !== null && (items.length === limit || held + one.size > PAGE_TEXT)) return { items, next };
    items.push(one.item());
    next = one.position;
    held += one.size;
  }
  return { items, next: null };
}

/** Guides in the order of a column of where they stand, after a position, read a batch at a time. `batch` answers up to
 *  `most` rows of `guide` and `place` whose place is past the one given. */
export function* inOrder(
  state: GuidesState,
  after: number,
  batch: (after: number, most: number) => readonly Row[],
): Generator<Held> {
  for (let from = after; ; ) {
    const rows = batch(from, BATCH);
    yield* heldOf(
      state,
      rows.map((row) => String(row.guide)),
    );
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    from = Number(last.place);
  }
}

/** A guide's length as it is held, by which a page is kept within its size. */
export const sizeOf = (found: Found): number =>
  "library" in found ? JSON.stringify(found.library.body).length : (textOrNull(found.held.body)?.length ?? 0);
