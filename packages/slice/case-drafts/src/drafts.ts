// A draft as its row and the published record have it: which edition it would be, its grants and what ended each, and
// who may act on it.
import type { CapabilityMissing, NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { compareInstants, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, StandingCheck } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { DRAFT_LIMITS, DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { partsOf } from "./parts.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DRAFT, GRANT, NAMING, SAID, SECRET, WORKED } from "./tables.ts";
import { idOf, json, keyOf, limitOf, textOrNull } from "./values.ts";

// ---- which edition ----

/** A draft as it stands. */
export type Draft = {
  readonly id: C.CaseDraftId;
  readonly caseId: Id<"CASE"> | null;
  readonly epoch: number;
  readonly startedBy: Actor;
  readonly startedAt: Instant;
  readonly author: Actor;
  readonly isAside: boolean;
  readonly stands: C.DraftStands;
  readonly changed: number;
  readonly lastChange: C.LastChange;
};

type Edition = { readonly edition: number; readonly publishedAt: Instant };
const published = (state: DraftsState, of: Id<"CASE">): readonly Edition[] => editionsOf(state.given.publication, of);

/** Which edition a draft would be, read from the published record. One an owner named for an edition that is now
 *  published became that edition, whether or not the signing went on to say so here. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
function standsAt(shelf: Shelf, row: Row): C.DraftStands {
  if (row.published_case !== null)
    return {
      as: "published",
      case: String(row.published_case) as Id<"CASE">,
      edition: Number(row.published_edition),
    };
  const naming = shelf.row(
    sql`SELECT case_id, edition FROM ${NAMING} WHERE project = ${shelf.project} AND draft = ${row.draft ?? null}`,
  );
  if (naming !== null) {
    const named = { case: String(naming.case_id) as Id<"CASE">, edition: Number(naming.edition) };
    if (published(shelf.state, named.case).some(({ edition }) => edition === named.edition))
      return { as: "published", ...named };
  }
  if (row.case_id === null) return { as: "new_case" };
  const of = String(row.case_id) as Id<"CASE">;
  return { as: "next_edition", case: of, edition: (published(shelf.state, of).at(-1)?.edition ?? 0) + 1 };
}

/** The edition a draft is of, by which its evidence, its grants and its namings are held to it: a case that has none yet
 *  is its first, before it is published and after. */
export const editionKey = (stands: C.DraftStands): string =>
  stands.as === "new_case" || stands.edition === 1 ? "first" : `${stands.case} ${stands.edition}`;

export function draftOf(shelf: Shelf, row: Row): Draft {
  const by = String(row.changed_by) as Actor;
  const grant = textOrNull(row.changed_grant);
  return {
    id: String(row.draft) as C.CaseDraftId,
    caseId: textOrNull<Id<"CASE">>(row.case_id),
    epoch: Number(row.epoch),
    startedBy: String(row.started_by) as Actor,
    startedAt: String(row.started_at) as Instant,
    author: String(row.author) as Actor,
    isAside: Number(row.aside) === 1,
    stands: standsAt(shelf, row),
    changed: Number(row.changed),
    lastChange: {
      what: String(row.changed_what) as C.LastChange["what"],
      at: String(row.changed_at) as Instant,
      by: grant === null ? { member: by } : { recipient: saidBy(shelf, grant), recordedBy: by },
    },
  };
}
export function readDraft(shelf: Shelf, id: string): Draft | null {
  const row = shelf.row(sql`SELECT * FROM ${DRAFT} WHERE project = ${shelf.project} AND draft = ${id}`);
  return row === null ? null : draftOf(shelf, row);
}

/** Words held by themselves: a reader's name, a comment, or what somebody said as they acknowledged. */
export const saidBy = (shelf: Shelf, id: string): string | null =>
  textOrNull(shelf.row(sql`SELECT words FROM ${SAID} WHERE project = ${shelf.project} AND said = ${id}`)?.words);

/** The next place in an order of a project's rows. */
export function nextIn(tx: Transaction, shelf: Shelf, order: "draft" | "grant"): number {
  const [last] = runIn(
    tx,
    order === "draft"
      ? sql`SELECT max(changed) AS n FROM ${DRAFT} WHERE project = ${shelf.project}`
      : sql`SELECT max(n) AS n FROM ${GRANT} WHERE project = ${shelf.project}`,
  );
  return Number(last?.n ?? 0) + 1;
}

/** Notes that a member worked on a draft now, by an act of theirs. Its position follows the clock and passes the last. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:m3nb22 — A count is a disclosure
export function noteWork(tx: Transaction, shelf: Shelf, draft: string): void {
  const { project } = shelf;
  const at = shelf.state.instant();
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${WORKED} WHERE project = ${project}`);
  const position = Math.max(Number(last?.position ?? 0) + 1, shelf.state.now());
  runIn(
    tx,
    sql`INSERT INTO ${WORKED} (project, position, draft, day, at) VALUES (${project}, ${position}, ${draft}, ${at.slice(0, 10)}, ${at}) ON CONFLICT (project, draft, day) DO UPDATE SET position = excluded.position, at = excluded.at`,
  );
}

// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const draftsWorkedAfter: typeof C.draftsWorkedAfter = (drafts, project, after, limit) => {
  const worked = DraftsState.of(drafts)
    .shelf(project)
    .rows(
      sql`SELECT * FROM ${WORKED} WHERE project = ${project} AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, DRAFTS_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.DraftFeedPosition,
      draft: idOf(row.draft) as C.CaseDraftId,
      at: String(row.at) as Instant,
    }));
  return { worked, next: worked.at(-1)?.position ?? after };
};

/** Notes what changed last in a draft's copy, by an act of a member's. */
// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:8rgn3f — A review copy's author does not move with its date
export function touch(
  tx: Transaction,
  shelf: Shelf,
  draft: string,
  what: C.LastChange["what"],
  by: Actor,
  through: string | null = null,
): number {
  const order = nextIn(tx, shelf, "draft");
  noteWork(tx, shelf, draft);
  runIn(
    tx,
    sql`UPDATE ${DRAFT} SET changed = ${order}, changed_what = ${what}, changed_at = ${shelf.state.instant()}, changed_by = ${by}, changed_grant = ${through} WHERE project = ${shelf.project} AND draft = ${draft}`,
  );
  return order;
}

// ---- grants ----

/** How a grant ended, whether it was ended by an act or by the day or the edition it was for, or `null` while it is
 *  live. What came first is what ended it. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export function endOf(shelf: Shelf, row: Row, stands: C.DraftStands): C.GrantEnded | null {
  if (row.ended !== null) return json<C.GrantEnded>(row.ended);
  const ends = [lapseOf(shelf, row), publishedOf(shelf, row, stands)].filter((one) => one !== null);
  return ends.sort((a, b) => compareInstants(a.at, b.at))[0] ?? null;
}
function lapseOf(shelf: Shelf, row: Row): C.GrantEnded | null {
  if (row.ends_ms === null || Number(row.ends_ms) > shelf.state.now()) return null;
  return { how: "last_day_passed", at: instantAt(Number(row.ends_ms), "millisecond") };
}
function publishedOf(shelf: Shelf, row: Row, stands: C.DraftStands): C.GrantEnded | null {
  const [of, number] =
    row.case_id !== null
      ? [String(row.case_id) as Id<"CASE">, Number(row.edition)]
      : stands.as === "published"
        ? [stands.case, stands.edition]
        : [null, 0];
  const edition = of === null ? undefined : published(shelf.state, of).find((one) => one.edition === number);
  return edition === undefined ? null : { how: "edition_published", at: edition.publishedAt };
}

export const grantRows = (shelf: Shelf, draft: string): readonly Row[] =>
  shelf.rows(sql`SELECT * FROM ${GRANT} WHERE project = ${shelf.project} AND draft = ${draft} ORDER BY n DESC`);
export const liveGrants = (shelf: Shelf, { id, stands }: Draft): readonly Row[] =>
  grantRows(shelf, id).filter((row) => endOf(shelf, row, stands) === null);

/** Ends one grant for good, and answers how it ended: as it already had, or as said. */
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
export function endGrant(
  tx: Transaction,
  shelf: Shelf,
  row: Row,
  stands: C.DraftStands,
  how: C.GrantEnded,
): C.GrantEnded {
  const had = endOf(shelf, row, stands);
  const ended = had ?? how;
  const id = row.grant_id ?? null;
  runIn(tx, sql`UPDATE ${GRANT} SET ended = ${keyOf(ended)} WHERE project = ${shelf.project} AND grant_id = ${id}`);
  runIn(tx, sql`DELETE FROM ${SECRET} WHERE project = ${shelf.project} AND grant_id = ${id}`);
  return ended;
}
/** Ends every grant of a draft for good, and answers how many were live. */
export function endGrants(tx: Transaction, shelf: Shelf, draft: Draft, how: C.GrantEnded): number {
  let live = 0;
  for (const row of grantRows(shelf, draft.id)) {
    if (endOf(shelf, row, draft.stands) === null) live += 1;
    endGrant(tx, shelf, row, draft.stands, how);
  }
  return live;
}

// ---- who may act ----

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** A project as one who has joined it reaches it, or `null` for everyone else and for an id that names none. */
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function entered(
  state: DraftsState,
  ctx: CallContext,
  project: string,
): { readonly shelf: Shelf; readonly isOwner: boolean } | null {
  if (project === "") return null;
  const position = state.given.position(ctx, idOf(project));
  return position === "joined" || position === "owner"
    ? { shelf: state.shelf(idOf(project)), isOwner: position === "owner" }
    : null;
}

/** What an act on a draft may need, each with the code that says it is wanting: a member's own session; the contribute
 *  capability; to own the project; that the project is no counsel matter; that no case was published from the draft;
 *  that it is not set aside, or that it is; to own the project while a link is live, which the act would end; that there
 *  is a statement of what was left out, and that another wrote it; and room for one more live link. */
type Wanting = {
  readonly session: NotASession;
  readonly contribute: CapabilityMissing;
  readonly owner: NotAnOwner;
  readonly shared: C.CounselMatter;
  readonly unpublished: C.DraftPublished;
  readonly afoot: C.DraftAside;
  readonly aside: C.DraftNotAside;
  readonly links: NotAnOwner;
  readonly statement: C.StatementMissing;
  readonly anothers: C.OwnStatement;
  readonly room: C.TooMany;
};
export type Need = keyof Wanting;
export type Reached = { readonly shelf: Shelf; readonly draft: Draft; readonly isOwner: boolean };

/** What an editor's act needs; one that writes; one that ends every link; and one that takes up a draft set aside. */
export const EDITS = ["session", "contribute"] as const satisfies readonly Need[];
export const WRITES = ["session", "contribute", "unpublished", "afoot"] as const satisfies readonly Need[];
export const ENDS = [...WRITES, "links"] as const satisfies readonly Need[];
export const RESUMES = [...EDITS, "aside"] as const satisfies readonly Need[];

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:n55d14 — Who may acknowledge the statement
function lacks(state: DraftsState, ctx: CallContext, { shelf, draft, isOwner }: Reached, need: Need): boolean {
  switch (need) {
    case "session":
      return !isSession(ctx);
    case "contribute":
      return !state.given.contribute(ctx);
    case "owner":
      return !isOwner;
    case "shared":
      return state.given.counselMatter(shelf.project);
    case "unpublished":
      return draft.stands.as === "published";
    case "afoot":
      return draft.isAside;
    case "aside":
      return !draft.isAside;
    case "links":
      return !isOwner && liveGrants(shelf, draft).length > 0;
    case "statement":
      return partsOf(shelf, draft.id).left_out.words === null;
    case "anothers":
      return partsOf(shelf, draft.id).left_out.by === ctx.caller;
    case "room":
      return liveGrants(shelf, draft).length >= DRAFT_LIMITS.liveGrants;
  }
}
const CODES: Wanting = {
  session: "not_a_session",
  contribute: "capability_missing",
  owner: "not_an_owner",
  shared: "counsel_matter",
  unpublished: "draft_published",
  afoot: "draft_aside",
  aside: "draft_not_aside",
  links: "not_an_owner",
  statement: "statement_missing",
  anothers: "own_statement",
  room: "too_many",
};

/** The draft a call acts on or reads, or the first thing it needs that is wanting, in the order given. That a session is
 *  wanting is told first, since it turns on nothing the caller named. */
export function reach<N extends Need>(
  state: DraftsState,
  ctx: CallContext,
  project: string,
  draft: string,
  needs: readonly N[],
): Outcome<Reached, C.DraftUnknown | Wanting[N]> {
  const all: readonly Need[] = needs;
  if (all.includes("session") && !isSession(ctx)) return refuse(CODES.session as Wanting[N]);
  const place = entered(state, ctx, project);
  const held = place === null ? null : readDraft(place.shelf, draft);
  if (place === null || held === null) return refuse("draft_unknown");
  const reached = { ...place, draft: held };
  const wanting = needs.find((need) => lacks(state, ctx, reached, need));
  return wanting === undefined ? accept(reached) : refuse(CODES[wanting]);
}

/** The project of the caller's own in which something is held, found by asking each. */
export function whereHeld<T>(
  state: DraftsState,
  ctx: CallContext,
  held: (shelf: Shelf) => T | null,
): { readonly shelf: Shelf; readonly found: T; readonly isOwner: boolean } | null {
  for (const project of state.given.projects()) {
    const place = entered(state, ctx, project);
    const found = place === null ? null : held(place.shelf);
    if (place !== null && found !== null) return { ...place, found };
  }
  return null;
}

/** The standing check of an act on a draft: the same needs, on the draft as it stands. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export const standing =
  <N extends Need>(state: DraftsState, needs: readonly N[]): StandingCheck<string> =>
  async (ctx, id) => {
    const place = whereHeld(state, ctx, (shelf) => readDraft(shelf, id));
    if (place === null) return [{ code: "draft_unknown" }];
    const reached = { ...place, draft: place.found };
    return needs.filter((need) => lacks(state, ctx, reached, need)).map((need) => ({ code: CODES[need] }));
  };
