// Who may act on what: a member acting in their own session, a project as one who has joined it reaches it, and a draft
// as its own package gives it, with the first thing an act on it needs that is wanting.

import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { CapabilityMissing, NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type StandingCheck } from "@civicsmith/kernel-ops";
import {
  type DraftAside,
  type DraftPublished,
  type DraftSeen,
  type DraftUnknown,
  type DraftWhole,
  draftFor,
  readDraft,
} from "@civicsmith/slice-case-drafts";
import { CASE_PREPARATION_TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import type { PreparingState, Shelf } from "./state.ts";
import { idOf, wordsOf } from "./values.ts";

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

export type Entered = { readonly shelf: Shelf; readonly isOwner: boolean };

/** A project as one who has joined it reaches it, a member away included; `null` for everyone else and for an id that
 *  names none. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function entered(state: PreparingState, ctx: CallContext, project: unknown): Entered | null {
  if (ctx.class !== "interface" || typeof project !== "string" || project === "") return null;
  const position = state.given.position(ctx, idOf(project));
  return position === "joined" || position === "owner"
    ? { shelf: state.shelf(idOf(project)), isOwner: position === "owner" }
    : null;
}

type Wanting = {
  readonly session: NotASession;
  readonly owner: NotAnOwner;
  readonly contribute: CapabilityMissing;
  readonly unpublished: DraftPublished;
  readonly afoot: DraftAside;
};
export type Need = keyof Wanting;
const CODES: Wanting = {
  session: "not_a_session",
  owner: "not_an_owner",
  contribute: "capability_missing",
  unpublished: "draft_published",
  afoot: "draft_aside",
};

export type Reached = Entered & { readonly draft: DraftWhole; readonly seen: DraftSeen };

export const OWNERS = ["session", "owner", "unpublished", "afoot"] as const satisfies readonly Need[];
export const HANDS = ["session", "contribute", "unpublished", "afoot"] as const satisfies readonly Need[];

/** The draft a call acts on or reads, or the first thing it needs that is wanting, in the order given. That a session is
 *  wanting is told first, since it turns on nothing the caller named. */
export async function reach<N extends Need>(
  state: PreparingState,
  ctx: CallContext,
  { project, draft }: { readonly project: string; readonly draft: string },
  needs: readonly N[],
): Promise<Outcome<Reached, DraftUnknown | Wanting[N]>> {
  const all: readonly Need[] = needs;
  if (all.includes("session") && !isSession(ctx)) return refuse(CODES.session as Wanting[N]);
  const place = entered(state, ctx, project);
  const held = place === null ? null : draftFor(state.given.caseDrafts, ctx, place.shelf.project, draft);
  if (place === null || held === null || !held.ok) return refuse("draft_unknown");
  const reached = { ...place, ...held.value };
  for (const need of needs)
    if (await lacks(state, ctx, reached, need)) return refuse(CODES[need as Need] as Wanting[N]);
  return accept(reached);
}
async function lacks(state: PreparingState, ctx: CallContext, reached: Reached, need: Need): Promise<boolean> {
  switch (need) {
    case "session":
      return false;
    case "owner":
      return !reached.isOwner;
    case "contribute":
      return !state.given.contribute(ctx);
    case "unpublished":
      return reached.draft.stands.as === "published";
    case "afoot": {
      const { project, draft } = reached.draft;
      const read = await call(state.given.ops, ctx, readDraft, { project, draft });
      return !read.ok || read.value.aside;
    }
  }
}

/** The standing check of an act on a draft: the same needs, on the draft as it stands. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export const standing =
  <N extends Need>(state: PreparingState, needs: readonly N[]): StandingCheck<string> =>
  async (ctx, id) => {
    for (const project of state.given.everyProject()) {
      if (entered(state, ctx, project) === null) continue;
      const held = await reach(state, ctx, { project, draft: id }, []);
      if (!held.ok) continue;
      const wanting: { readonly code: string }[] = [];
      for (const need of needs)
        if (need === "session" ? !isSession(ctx) : await lacks(state, ctx, held.value, need))
          wanting.push({ code: CODES[need as Need] });
      return wanting;
    }
    return [{ code: "draft_unknown" }];
  };

/** Words a member writes here, the space around them dropped; `null` for a text that is refused, one with a telephone
 *  number or a street address in it among them. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function reasonOf(state: PreparingState, value: string): string | null {
  const words = wordsOf(value, CASE_PREPARATION_TEXT_MAX.reason);
  if (words === null) return null;
  return contactFinder(state.given.jurisdiction().view).in(words).length === 0 ? words : null;
}

/** Whether the project is held and the id names one. */
export const projectsOf = (state: PreparingState): readonly Id<string>[] => state.given.everyProject();
