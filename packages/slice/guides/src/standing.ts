// What each act on a guide is refused for, in the order the act meets it: read one at a time, so the act stops at the
// first and its dry run, or what it is published to need, lists them all.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, WouldRefuse } from "@civicsmith/kernel-ops";
import type {
  CapabilityMissing,
  GuideBody,
  GuideIsCivicsmiths,
  GuideIsTeams,
  GuideNotTeams,
  GuideRetired,
  GuideTextCode,
  GuideUnknown,
  NotItsAuthor,
  OwnGuide,
  ProfileGuideRef,
} from "../contract.ts";
import { type Found, find, type Held, told, type Viewer } from "./held.ts";
import { textRefusals, textRefusalsRead } from "./judge.ts";
import { profilesGive } from "./procedures.ts";
import { json, same } from "./shapes.ts";
import type { GuidesState } from "./state.ts";

/** The refusals of an act, read lazily. */
export type Refusals<C extends string> = Generator<C, void, undefined>;

/** Every refusal, as a dry run or a standing check answers them. */
export const all = <C extends string>(refusals: Iterable<C>): readonly WouldRefuse<C>[] =>
  [...refusals].map((code) => ({ code }) as WouldRefuse<C>);

/** The first refusal, or `null` where the act is accepted. */
export function first<C extends string>(refusals: Iterable<C>): C | null {
  for (const code of refusals) return code;
  return null;
}

// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export function* mayContribute(state: GuidesState, ctx: CallContext): Refusals<CapabilityMissing> {
  if (!state.given.contribute(ctx)) yield "capability_missing";
}

/** The refusals every act on a guide the team keeps begins with: those that end it, then the state's own. */
function* onHeld<C extends string>(
  state: GuidesState,
  ctx: CallContext,
  id: string,
  then: (held: Held["held"]) => Iterable<C>,
): Refusals<CapabilityMissing | GuideUnknown | GuideIsCivicsmiths | C> {
  yield* mayContribute(state, ctx);
  const found = find(state, id);
  if (found === null) yield "guide_unknown";
  // canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
  else if ("library" in found) yield "guide_is_civicsmiths";
  else yield* then(found.held);
}

/** Whether the caller may adopt a guide that is not the team's, or retire one: an author their own. */
const isTheirs = (ctx: CallContext, held: Held["held"]): boolean => held.by === ctx.caller;

export const adoptStands = (
  state: GuidesState,
  ctx: CallContext,
  id: string,
  text: typeof textRefusalsRead = textRefusalsRead,
) =>
  onHeld(state, ctx, id, function* (held): Refusals<GuideIsTeams | GuideRetired | NotItsAuthor | GuideTextCode> {
    if (held.state === "team") return yield "guide_is_teams";
    if (held.state === "retired") return yield "guide_retired";
    // canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
    if (held.state === "own" && !isTheirs(ctx, held)) yield "not_its_author";
    // A guide whose text is expunged is retired, so one that comes here has its text.
    yield* text(json<GuideBody>(held.body), state.judges);
  });

/** The refusals of adoption as the act itself meets them, a failing rules check throwing. */
export const adoptRefusals = (state: GuidesState, ctx: CallContext, id: string) =>
  adoptStands(state, ctx, id, textRefusals);

/** The refusal of an act on a guide of the team's, for one that is not. */
function* isTeams(held: Held["held"]): Refusals<GuideNotTeams | GuideRetired> {
  if (held.state === "retired") yield "guide_retired";
  else if (held.state !== "team") yield "guide_not_teams";
}

export const teamsStands = (state: GuidesState, ctx: CallContext, id: string) => onHeld(state, ctx, id, isTeams);

export const retireStands = (state: GuidesState, ctx: CallContext, id: string) =>
  onHeld(state, ctx, id, function* (held): Refusals<GuideIsTeams | GuideRetired | NotItsAuthor> {
    if (held.state === "team") return yield "guide_is_teams";
    if (held.state === "retired") return yield "guide_retired";
    if (!isTheirs(ctx, held)) yield "not_its_author";
  });

export function* reviewStands(
  state: GuidesState,
  ctx: CallContext,
  id: string,
): Refusals<CapabilityMissing | GuideUnknown | OwnGuide> {
  yield* mayContribute(state, ctx);
  const found = find(state, id);
  if (found === null) yield "guide_unknown";
  else if ("held" in found && found.held.author === ctx.caller) yield "own_guide";
}

// ---- the guide one is written from ----

/** The refusal of what a guide says it is written from, where it names no guide the call is told of, or a profile's
 *  that no active profile gives with that text now. */
export function* basisRefusals(
  state: GuidesState,
  viewer: Viewer,
  basedOn: string | ProfileGuideRef | null,
): Refusals<GuideUnknown> {
  if (basedOn === null) return;
  if (typeof basedOn !== "string") {
    if (!profilesGive(state, basedOn)) yield "guide_unknown";
    return;
  }
  const found: Found | null = find(state, basedOn);
  if (found === null || !told(viewer, found)) yield "guide_unknown";
}

/** Whether what a guide is written from is the very profile's guide its proposal named. */
export const keepsBasis = (basedOn: string | ProfileGuideRef | null, proposed: string | ProfileGuideRef | null) =>
  basedOn !== null && typeof basedOn !== "string" && same(basedOn as JsonValue, proposed as JsonValue);
