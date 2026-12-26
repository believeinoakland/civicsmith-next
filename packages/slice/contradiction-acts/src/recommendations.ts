// The respects recommended for a candidate: asked for, held apart until a member decides, never saying which side is
// wrong; and how often members took them, and the machine's leads.
import type { AsData } from "@civicsmith/intake-file-safety";
import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import {
  askForWork,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type ProposalHeld,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import {
  type CandidateToActOn,
  type CandidateUnknown,
  candidatesToTell,
  candidateToActOn,
  type DismissedAs,
  holdRecommendation,
  keepAct,
  type PairingKey,
  type RecommendationOpen,
  type Respect,
  recommendationsOpen,
  type TextMalformed,
} from "@civicsmith/slice-contradiction";
import type * as C from "../contract.ts";
import { areHeld, isClosed } from "./acting.ts";
import { RECOMMENDATION_WORK } from "./declare.ts";
import { PAIRING_KEYS } from "./keys.ts";
import { isTested } from "./measured.ts";
import { type Answer, accept, type Judged, must, passOn, refuse, refuseRespects } from "./outcome.ts";
import { respectsFor } from "./respects.ts";
import { type ActsState, actRefused } from "./state.ts";
import { plain } from "./values.ts";

/** Whether respects are named each once, one at least, and offered for the two sides. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export function areOffered({ a, b }: CandidateToActOn, named: readonly Respect[]): Judged<true, C.RespectUnknown> {
  const offered = respectsFor(a.side, b.side);
  const wrong = named.filter((respect, i) => !offered.includes(respect) || named.indexOf(respect) !== i);
  return named.length === 0 || wrong.length > 0 ? refuseRespects("respect_unknown", wrong) : accept(true);
}
/** The respects a member named, each with the recommendation it is taken from, or why they cannot stand. */
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
export function respectsRead<R extends { readonly respect: Respect; readonly accepted: string | null }>(
  one: CandidateToActOn,
  asked: readonly R[],
): Judged<
  readonly (Omit<R, "accepted"> & { readonly respect: Respect; readonly accepted: WorkProposalId | null })[],
  C.RespectUnknown | C.RecommendationUnknown
> {
  const offered = areOffered(
    one,
    asked.map(({ respect }) => respect),
  );
  if (!offered.ok) return offered;
  const isOpen = ({ respect, accepted }: R): boolean =>
    accepted === null ||
    one.recommended.some(
      (held) => held.proposal === accepted && held.respects.some((each) => each.respect === respect),
    );
  const absent = asked.filter((each) => !isOpen(each)).map(({ respect }) => respect);
  if (absent.length > 0) return refuseRespects("recommendation_unknown", absent);
  return accept(asked.map((each) => ({ ...each, accepted: each.accepted as WorkProposalId | null })));
}

/** The keys an AI must have passed for, for its recommendation on a candidate to be held: the one that joined it. Where
 *  the call is told of none, a member may have put the two side by side, or a key joined them that isn't told: then
 *  none, and each whose joining of two such sides may be kept from a call that sees both. */
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:m3nb22 — A count is a disclosure
function keysOf({ a, b, joined }: CandidateToActOn): readonly (PairingKey | null)[] {
  if (joined !== null) return [joined.key];
  const sides = [a.side, b.side];
  if (sides.every((side) => "claim" in side)) return [null, "same_passage"];
  return sides.every((side) => "passage" in side || "rule" in side) ? [null, "opposite_roles"] : [null];
}

type NotOpen = CandidateUnknown | C.NotStanding | C.SideNotHeld;
/** The candidate a recommendation may be made on, or why none may. */
function standingFor(state: ActsState, ctx: CallContext, candidate: string): Judged<CandidateToActOn, NotOpen> {
  const one = candidateToActOn(state.given.acting, ctx, { candidate });
  if (one === null) return refuse("candidate_unknown");
  const closed = isClosed(one);
  if (!closed.ok) return closed;
  const held = areHeld(one);
  return held.ok ? accept(one) : held;
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: ActsState,
  ctx: CallContext,
  { candidate }: { readonly candidate: string },
): Answer<
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | NotOpen | C.PairMembersOnly | ForeignCode
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const one = standingFor(state, ctx, candidate);
  if (!one.ok) return one;
  // The request may be handed to the assistant, for which one that only a text kept from it joined isn't there.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if (candidateToActOn(state.given.acting, ctx, { candidate, forAnyone: true }) === null)
    return refuse("pair_members_only");
  const asked = await askForWork(state.given.work, ctx, RECOMMENDATION_WORK, { candidate: one.value.candidate }, null);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function recommendRun(
  state: ActsState,
  ctx: CallContext,
  { request, proposal }: Proposed<C.RecommendationProposal>,
): Answer<
  ProposalHeld,
  ArgumentsMalformed | CapabilityMissing | NotOpen | C.RespectUnknown | TextMalformed | C.JudgeUntested
> {
  if (ctx.class === "interface" && !state.given.contribute(ctx)) return refuse("capability_missing");
  const { respects } = proposal;
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof recommendRun>> => {
    const one = standingFor(state, ctx, proposal.candidate);
    if (!one.ok) return one;
    const offered = areOffered(
      one.value,
      respects.map(({ respect }) => respect),
    );
    if (!offered.ok) return offered;
    if (!keysOf(one.value).every((key) => isTested(state, ctx, "recommendation", key))) return refuse("judge_untested");
    const { candidate } = one.value;
    const id = newProposalId(state.given.work);
    const held = holdRecommendation(state.given.acting, tx, ctx, { proposal: id, request, candidate, respects });
    return held.ok ? accept({ proposal: held.value.proposal }) : passOn(held.code, held);
  });
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openRun = async (
  state: ActsState,
  ctx: CallContext,
  asked: OpenProposalsAsked,
): Answer<readonly OpenProposal<AsData<RecommendationOpen>>[], never> =>
  accept(recommendationsOpen(state.given.acting, ctx, asked));

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function asideRun(
  state: ActsState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Answer<
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | C.RecommendationUnknown | TextMalformed
> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof asideRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = candidateToActOn(state.given.acting, ctx, { recommendation: proposal });
    if (one === null || !isClosed(one).ok) return refuse("recommendation_unknown");
    const aside = { did: "recommendation_set_aside", recommendation: proposal, words: reason } as const;
    const kept = keepAct(state.given.acting, tx, ctx, one.candidate, aside);
    if (kept.ok) return accept({ proposal, by: ctx.caller, at: kept.value.at, reason: reason?.trim() ?? null });
    return kept.code === "text_malformed" ? passOn(kept.code, kept) : refuse("recommendation_unknown");
  });
  if (done.ok) await state.armed();
  return done;
}

// ---- how the machine's work fared ----

/** Every conflict the call sees whole, the newest first. */
function* conflictsSeen({ given }: ActsState, ctx: CallContext): Generator<CandidateToActOn> {
  for (let after: string | null = null; ; ) {
    const page: { readonly items: readonly CandidateToActOn[]; readonly next: string | null } = must(
      candidatesToTell(given.acting, ctx, after, 50),
      "a position just given",
    );
    yield* page.items;
    after = page.next;
    if (after === null) return;
  }
}

// canon:zhqat8 — The rate at which recommendations are accepted is reported per kind, with counts
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:m3nb22 — A count is a disclosure
export async function faredRun(
  state: ActsState,
  ctx: CallContext,
  { since }: { readonly since: string | null },
): Answer<
  {
    readonly recommendations: readonly C.RespectTaken[];
    readonly dismissals: readonly {
      readonly key: PairingKey;
      readonly judged: number;
      readonly dismissed: Readonly<Record<DismissedAs, number>>;
    }[];
  },
  ArgumentsMalformed
> {
  const from = since === null ? null : Date.parse(since);
  if (from !== null && Number.isNaN(from)) return refuse("arguments_malformed");
  const isSince = (at: string): boolean => from === null || Date.parse(at) >= from;

  const taken = new Map<Respect, C.RespectTaken>();
  const count = (respect: Respect, what: "taken" | "chosenUnaided" | "notChosen"): void => {
    const had = taken.get(respect) ?? { respect, recommended: 0, taken: 0, chosenUnaided: 0, notChosen: 0 };
    taken.set(respect, { ...had, recommended: had.recommended + 1, [what]: had[what] + 1 });
  };
  const dismissals = new Map(
    PAIRING_KEYS.map((key) => [
      key,
      { key, judged: 0, dismissed: { same_fact: 0, not_same_matter: 0, real_not_pursued: 0 } },
    ]),
  );
  for (const one of conflictsSeen(state, ctx)) {
    for (const { at, recommended, respects } of one.differences) {
      if (!isSince(at)) continue;
      for (const respect of recommended) {
        const chosen = respects.find((each) => each.respect === respect);
        count(respect, chosen === undefined ? "notChosen" : chosen.accepted === null ? "chosenUnaided" : "taken");
      }
    }
    const lead = one.joined === null ? undefined : dismissals.get(one.joined.key);
    // One whose raising isn't told is counted under no key: who raised it, and since when it is there, would be told so.
    if (lead === undefined || one.raised?.machine !== true || one.weight !== "lead" || !isSince(one.raised.at))
      continue;
    lead.judged += 1;
    if (one.dismissedAs !== null) lead.dismissed[one.dismissedAs] += 1;
  }
  const recommendations = [...taken.values()].sort((a, b) => (a.respect < b.respect ? -1 : 1));
  return accept(plain<never>({ recommendations, dismissals: [...dismissals.values()] }));
}
