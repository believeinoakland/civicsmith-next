// Who may act on a draft's copy: a draft as a call reaches it by `slice/case-drafts`, and what each act needs of it.
import type { CapabilityMissing, NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy, StandingCheck } from "@civicsmith/kernel-ops";
import {
  DRAFT_LIMITS,
  type DraftAside,
  type DraftHeld,
  type DraftPublished,
  type DraftUnknown,
  draftHeld,
  draftReached,
  type TooMany,
} from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { liveLinks } from "./links.ts";
import { accept, refuse } from "./outcome.ts";
import type { CopiesState, Shelf } from "./state.ts";
import { boundTold, type Told, tells } from "./told.ts";
import { idOf } from "./values.ts";

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** A project as one who has joined it reaches it, or `null` for everyone else and for an id that names none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function entered(
  state: CopiesState,
  ctx: CallContext,
  project: string,
): { readonly shelf: Shelf; readonly isOwner: boolean } | null {
  if (project === "") return null;
  const position = state.given.position(ctx, idOf(project));
  return position === "joined" || position === "owner"
    ? { shelf: state.shelf(idOf(project)), isOwner: position === "owner" }
    : null;
}

/** The project of the caller's own in which something is held, found by asking each. */
export function whereHeld<T>(
  state: CopiesState,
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

/** A draft that a row here names, whole. */
export function draftOf(shelf: Shelf, draft: unknown): DraftHeld {
  const held = draftHeld(shelf.state.given.drafts, shelf.project, String(draft));
  if (held === null) throw new TypeError("review-copies: a row stands with no draft");
  return held;
}

/** What an act on a draft may need, each with the code that says it is wanting: a member's own session; the contribute
 *  capability; to own the project; that the project is no counsel matter; that no case was published from the draft;
 *  that it is not set aside; that there is a statement of what was left out, and that another wrote it; and room for one
 *  more live link. */
type Wanting = {
  readonly session: NotASession;
  readonly contribute: CapabilityMissing;
  readonly owner: NotAnOwner;
  readonly shared: C.CounselMatter;
  readonly unpublished: DraftPublished;
  readonly afoot: DraftAside;
  readonly statement: C.StatementMissing;
  readonly anothers: C.OwnStatement;
  readonly room: TooMany;
};
type Need = keyof Wanting;
export type Reached = { readonly shelf: Shelf; readonly draft: DraftHeld; readonly isOwner: boolean };

/** What an editor's act needs; and one that changes the copy. */
export const EDITS = ["session", "contribute"] as const satisfies readonly Need[];
export const CHANGES = [...EDITS, "unpublished", "afoot"] as const satisfies readonly Need[];

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:n55d14 — Who may acknowledge the statement
function lacks(state: CopiesState, ctx: CallContext, { shelf, draft, isOwner }: Reached, need: Need): boolean {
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
      return draft.aside;
    case "statement":
      return draft.parts.left_out.words === null;
    case "anothers":
      return draft.parts.left_out.by === ctx.caller;
    case "room":
      return liveLinks(shelf, draft) >= DRAFT_LIMITS.liveGrants;
  }
}
const CODES: Wanting = {
  session: "not_a_session",
  contribute: "capability_missing",
  owner: "not_an_owner",
  shared: "counsel_matter",
  unpublished: "draft_published",
  afoot: "draft_aside",
  statement: "statement_missing",
  anothers: "own_statement",
  room: "too_many",
};
const toldOf = (need: Need): Told => (need === "room" ? tells(boundTold(DRAFT_LIMITS.liveGrants)) : {});

/** The draft a call acts on or reads, or the first thing it needs that is wanting, in the order given. That a session is
 *  wanting is told first, since it turns on nothing the caller named. */
export function reach<N extends Need>(
  state: CopiesState,
  ctx: CallContext,
  project: string,
  draft: string,
  needs: readonly N[],
): Outcome<Reached, DraftUnknown | Wanting[N], Pick<RefusedWhy, "facts">> {
  const all: readonly Need[] = needs;
  if (all.includes("session") && !isSession(ctx)) return refuse(CODES.session as Wanting[N]);
  const found = draftReached(state.given.drafts, ctx, project, draft);
  if (!found.ok) return refuse("draft_unknown");
  const reached: Reached = {
    shelf: state.shelf(found.value.project),
    draft: found.value,
    isOwner: found.value.owner,
  };
  const wanting = needs.find((need) => lacks(state, ctx, reached, need));
  return wanting === undefined ? accept(reached) : refuse(CODES[wanting], toldOf(wanting));
}

/** The standing check of an act on a draft: the same needs, on the draft as it stands. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export const standing =
  <N extends Need>(state: CopiesState, needs: readonly N[]): StandingCheck<string> =>
  async (ctx, id) => {
    const found = draftReached(state.given.drafts, ctx, null, id);
    if (!found.ok) return [{ code: "draft_unknown" }];
    const reached = { shelf: state.shelf(found.value.project), draft: found.value, isOwner: found.value.owner };
    return needs
      .filter((need) => lacks(state, ctx, reached, need))
      .map((need) => ({ code: CODES[need], ...toldOf(need) }));
  };
