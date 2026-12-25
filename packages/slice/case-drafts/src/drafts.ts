// A draft as its row and the published record have it: which edition it would be, what changed it last, and who may act
// on it.
import type { CapabilityMissing, NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, StandingCheck } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DRAFT, NAMING, WORKED } from "./tables.ts";
import { linksTold, type Told, tells } from "./told.ts";
import { idOf, limitOf, textOrNull } from "./values.ts";

// ---- which edition ----

/** A draft as it stands. */
export type Draft = {
  readonly id: C.CaseDraftId;
  readonly caseId: Id<"CASE"> | null;
  readonly startedBy: Actor;
  readonly startedAt: Instant;
  readonly author: Actor;
  readonly isAside: boolean;
  readonly stands: C.DraftStands;
  readonly changed: C.DraftChange;
  readonly last: Pick<C.LastChange, "what" | "at"> & {
    readonly by: Actor;
    /** What the keeper of copies knows the reader's link by through which it came, or `null` for a member's own. */
    readonly through: string | null;
  };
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

export function draftOf(shelf: Shelf, row: Row): Draft {
  const stands = standsAt(shelf, row);
  return {
    id: String(row.draft) as C.CaseDraftId,
    caseId: textOrNull<Id<"CASE">>(row.case_id),
    startedBy: String(row.started_by) as Actor,
    startedAt: String(row.started_at) as Instant,
    author: String(row.author) as Actor,
    // A draft named for an edition and set aside since may still be the one it is published from, which ends that.
    isAside: Number(row.aside) === 1 && stands.as !== "published",
    stands,
    changed: Number(row.changed) as C.DraftChange,
    last: {
      what: String(row.changed_what) as C.LastChange["what"],
      at: String(row.changed_at) as Instant,
      by: String(row.changed_by) as Actor,
      through: textOrNull(row.changed_through),
    },
  };
}
export function readDraft(shelf: Shelf, id: string): Draft | null {
  const row = shelf.row(sql`SELECT * FROM ${DRAFT} WHERE project = ${shelf.project} AND draft = ${id}`);
  return row === null ? null : draftOf(shelf, row);
}

/** A draft as the keeper of copies is told of it. */
export const placeOf = (shelf: Shelf, { id, stands }: Pick<Draft, "id" | "stands">): C.DraftAt => ({
  project: shelf.project,
  draft: id,
  stands,
});

/** What changed last in a draft's copy, and how many readers' links are live. */
export function changeOf(shelf: Shelf, draft: Draft): { readonly lastChange: C.LastChange; readonly readers: number } {
  const { what, at, by, through } = draft.last;
  const { live, named } = shelf.state.keeper.links(placeOf(shelf, draft), through);
  const whose: C.ChangedBy = through === null ? { member: by } : { recipient: named, recordedBy: by };
  return { lastChange: { what, at, by: whose }, readers: live };
}

/** The next place in the order of a project's drafts by their last change. */
export const nextChange = (tx: Transaction, shelf: Shelf): number =>
  Number(runIn(tx, sql`SELECT max(changed) AS n FROM ${DRAFT} WHERE project = ${shelf.project}`)[0]?.n ?? 0) + 1;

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
): void {
  noteWork(tx, shelf, draft);
  runIn(
    tx,
    sql`UPDATE ${DRAFT} SET changed = ${nextChange(tx, shelf)}, changed_what = ${what}, changed_at = ${shelf.state.instant()}, changed_by = ${by}, changed_through = ${through} WHERE project = ${shelf.project} AND draft = ${draft}`,
  );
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
 *  capability; that no case was published from the draft; that it is not set aside, or that it is; and to own the project
 *  while a reader's link is live, which the act would end. */
type Wanting = {
  readonly session: NotASession;
  readonly contribute: CapabilityMissing;
  readonly unpublished: C.DraftPublished;
  readonly afoot: C.DraftAside;
  readonly aside: C.DraftNotAside;
  readonly links: NotAnOwner;
};
type Need = keyof Wanting;
export type Reached = { readonly shelf: Shelf; readonly draft: Draft; readonly isOwner: boolean };

/** What an act that writes needs; one that ends every link; and one that takes up a draft set aside. */
export const WRITES = ["session", "contribute", "unpublished", "afoot"] as const satisfies readonly Need[];
export const ENDS = [...WRITES, "links"] as const satisfies readonly Need[];
export const RESUMES = ["session", "contribute", "aside"] as const satisfies readonly Need[];

const CODES: Wanting = {
  session: "not_a_session",
  contribute: "capability_missing",
  unpublished: "draft_published",
  afoot: "draft_aside",
  aside: "draft_not_aside",
  links: "not_an_owner",
};

/** Whether an act lacks what it needs, with what more is told of it; `null` where it is there. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
function lacks(state: DraftsState, ctx: CallContext, { shelf, draft, isOwner }: Reached, need: Need): Told | null {
  const unless = (isMet: boolean): Told | null => (isMet ? null : {});
  switch (need) {
    case "session":
      return unless(isSession(ctx));
    case "contribute":
      return unless(state.given.contribute(ctx));
    case "unpublished":
      return unless(draft.stands.as !== "published");
    case "afoot":
      return unless(!draft.isAside);
    case "aside":
      return unless(draft.isAside);
    case "links": {
      if (isOwner) return null;
      const { live } = state.keeper.links(placeOf(shelf, draft), null);
      return live === 0 ? null : tells(linksTold(live));
    }
  }
}

/** The draft a call acts on or reads, or the first thing it needs that is wanting, in the order given. That a session is
 *  wanting is told first, since it turns on nothing the caller named. */
export function reach<N extends Need>(
  state: DraftsState,
  ctx: CallContext,
  project: string,
  draft: string,
  needs: readonly N[],
): Outcome<Reached, C.DraftUnknown | Wanting[N], Told> {
  const all: readonly Need[] = needs;
  if (all.includes("session") && !isSession(ctx)) return refuse(CODES.session as Wanting[N]);
  const place = entered(state, ctx, project);
  const held = place === null ? null : readDraft(place.shelf, draft);
  if (place === null || held === null) return refuse("draft_unknown");
  const reached = { ...place, draft: held };
  for (const need of needs) {
    const told = lacks(state, ctx, reached, need);
    if (told !== null) return refuse(CODES[need], told);
  }
  return accept(reached);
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
    return needs.flatMap((need) => {
      const told = lacks(state, ctx, reached, need);
      return told === null ? [] : [{ code: CODES[need], ...told }];
    });
  };
