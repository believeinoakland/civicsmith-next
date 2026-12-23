// What a member decides of a candidate where its two sides stand: how they differ, that one is wrong, that no
// difference lets both stand, that a lead is not pursued; and taking that back.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { cite, type NotCitableNow, type ObservationWithdrawn, type PlaceRefused } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { type ActRefused, act, actedOn, isClosed, notHeld } from "./acting.ts";
import { type Candidate, isUndoable, type Standing } from "./candidate.ts";
import { factsOn } from "./facts.ts";
import { TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { recommendedOn, respectsRead } from "./recommendations.ts";
import { Stated } from "./shown.ts";
import { isTeams, otherName } from "./sides.ts";
import type { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { plain, textOf, textOrLeft } from "./values.ts";
import { decideRecommendation, keepAct, keepEvidence, undo } from "./write.ts";

/** What is to be said beside each side, or `undefined` where a text of it is malformed. */
export function saidRead(said: {
  readonly a: string | null;
  readonly b: string | null;
}): { readonly a: string | null; readonly b: string | null } | undefined {
  const [a, b] = [textOrLeft(said.a, TEXT_MAX.said), textOrLeft(said.b, TEXT_MAX.said)];
  return a === undefined || b === undefined ? undefined : { a, b };
}

/** Marks what decided a candidate before as having been replaced by an act, so that taking that act back returns the
 *  candidate to open. */
function replace(tx: Transaction, { decided }: Standing, by: string): void {
  if (decided !== null && decided.question === null) undo(tx, decided.act, by);
}

/** Decides every recommendation a member took a respect from. */
export function takeFrom(tx: Transaction, respects: readonly { readonly accepted: string | null }[]): void {
  for (const { accepted } of respects) if (accepted !== null) decideRecommendation(tx, accepted, "taken");
}

type EvidenceRefused = C.ShowsNothing | NotCitableNow | PlaceRefused | ObservationWithdrawn;
/** What a member gave to show one respect, each held and the call's to see. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
async function evidenceRead(
  eyes: Eyes,
  facts: readonly C.RespectFact[],
  respect: C.Respect,
  asked: C.EvidenceAsked,
): Promise<Judged<C.Evidence, EvidenceRefused>> {
  const { state, ctx } = eyes;
  if ("fact" in asked) {
    const fact = facts.find((one) => one.what === asked.fact && one.respect === respect);
    return fact === undefined || fact.same !== false ? refuse("shows_nothing") : accept({ fact });
  }
  if ("question" in asked) {
    const question = eyes.question(asked.question);
    return question === null || question.conclusion === null
      ? refuse("shows_nothing")
      : accept({ question: question.id });
  }
  const { document, place } = asked.passage;
  if (!eyes.thing(document)) return refuse("shows_nothing");
  const cited = await cite(state.given.contents, ctx, document as Id<string>, place);
  if (cited.ok) return accept({ passage: { document: cited.value.document, address: cited.value.address } });
  const { code } = cited;
  if (code === "document_unknown") return refuse("shows_nothing");
  return refuseOf(code, [document]);
}

export type Differing = {
  readonly candidate: string;
  readonly respects: readonly {
    readonly respect: C.Respect;
    readonly accepted: string | null;
    readonly shownBy: readonly C.EvidenceAsked[];
  }[];
  readonly words: string | null;
  readonly said: { readonly a: string | null; readonly b: string | null };
};
type DifferRefused =
  C.NotStanding | C.OnlyALead | C.RespectUnknown | C.RecommendationUnknown | C.WordsMissing | C.TextMalformed;

/** Why a difference cannot be said of a candidate as it stands, or the respects and texts to be kept. */
function differRead(eyes: Eyes, one: Candidate, standing: Standing, args: Differing) {
  type Read = {
    readonly respects: readonly {
      readonly respect: C.Respect;
      readonly accepted: Differing["respects"][number]["accepted"];
    }[];
    readonly words: string | null;
    readonly said: NonNullable<ReturnType<typeof saidRead>>;
  };
  const judge = (): Judged<Read, DifferRefused> => {
    const closed = isClosed(standing);
    if (!closed.ok) return closed;
    if (standing.weight === "lead") return refuse("only_a_lead");
    const respects = respectsRead(eyes, one, args.respects);
    if (!respects.ok) return respects;
    // canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
    if (args.words === null && respects.value.some(({ accepted }) => accepted === null)) return refuse("words_missing");
    const words = textOrLeft(args.words, TEXT_MAX.explanation);
    const said = saidRead(args.said);
    if (words === undefined || said === undefined) return refuse("text_malformed");
    return accept({ respects: respects.value, words, said });
  };
  return judge();
}

// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export async function differRun(
  state: ContradictionState,
  ctx: CallContext,
  args: Differing,
): Answer<C.CandidateShown, ActRefused | DifferRefused | EvidenceRefused> {
  const first = actedOn(state, ctx, args.candidate);
  if (!first.ok) return first;
  const { eyes, one, standing } = first.value;
  const read = differRead(eyes, one, standing, args);
  if (!read.ok) return read;
  // What may take waiting is asked before the act's transaction opens.
  const facts = await factsOn(new Stated(eyes), one.a, one.b);
  const shownBy = new Map<C.Respect, C.Evidence[]>();
  for (const { respect, shownBy: given } of args.respects)
    for (const asked of given) {
      const evidence = await evidenceRead(eyes, facts, respect, asked);
      if (!evidence.ok) return evidence;
      shownBy.set(respect, [...(shownBy.get(respect) ?? []), evidence.value]);
    }
  return act(state, ctx, args.candidate, (tx, on) => {
    const again = differRead(on.eyes, on.one, on.standing, args);
    if (!again.ok) return again;
    const { respects, words, said } = again.value;
    const recommended = recommendedOn(on.eyes, on.one).map(({ proposal }) => proposal);
    const made = keepAct(state, tx, ctx, on.one.id, {
      did: "said_to_differ",
      said: plain<never>({ respects, recommended }),
      wrote: { words, ...said },
    });
    for (const [respect, given] of shownBy)
      for (const evidence of given) keepEvidence(tx, { act: made, candidate: on.one.id, respect }, evidence);
    replace(tx, on.standing, made);
    takeFrom(tx, respects);
    return accept(true);
  });
}

/** Whether a side is a conclusion its project stands on still, set against another project's. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const isStoodOn = (whole: Eyes, one: Candidate, name: C.SideName): boolean =>
  "conclusion" in one[name] && "conclusion" in one[otherName(name)] && whole.isHeld(one[name]);

// canon:77cw21 — "One of them is wrong" names which side and a written reason
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
export function wrongRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string; readonly wrong: C.SideName; readonly reason: string },
): Answer<C.CandidateShown, ActRefused | C.NotStanding | C.OnlyALead | C.NoWrongSide | C.TextMalformed> {
  return act(state, ctx, args.candidate, (tx, { eyes, one, standing }) => {
    const closed = isClosed(standing);
    if (!closed.ok) return closed;
    if (standing.weight === "lead") return refuse("only_a_lead");
    if (isStoodOn(eyes.whole, one, args.wrong)) return refuse("no_wrong_side");
    const reason = textOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const said = { wrong: args.wrong };
    const made = keepAct(state, tx, ctx, one.id, { did: "one_said_wrong", said, wrote: { words: reason } });
    replace(tx, standing, made);
    return accept(true);
  });
}

// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export function noDifferenceRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string; readonly reason: string },
): Answer<C.CandidateShown, ActRefused | C.NotStanding | C.SideNotHeld | C.NotPlurality | C.TextMalformed> {
  return act(state, ctx, args.candidate, (tx, on) => {
    const { one, standing } = on;
    const closed = isClosed(standing);
    if (!closed.ok) return closed;
    if (standing.weight !== "plurality") return refuse("not_plurality");
    const gone = notHeld(on);
    if (gone.length > 0) return refuseOf("side_not_held", gone);
    const reason = textOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    keepAct(state, tx, ctx, one.id, { did: "no_difference_found", wrote: { words: reason } });
    return accept(true);
  });
}

// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export function dismissRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string; readonly as: C.DismissedAs; readonly words: string | null },
): Answer<C.CandidateShown, ActRefused | C.NotStanding | C.NotALead | C.RealInTheRecord | C.TextMalformed> {
  return act(state, ctx, args.candidate, (tx, { one, standing }) => {
    const closed = isClosed(standing);
    if (!closed.ok) return closed;
    if (standing.weight !== "lead") return refuse("not_a_lead");
    if (args.as === "real_not_pursued" && isTeams(one.a) && isTeams(one.b)) return refuse("real_in_the_record");
    const words = textOrLeft(args.words, TEXT_MAX.reason);
    if (words === undefined) return refuse("text_malformed");
    const made = keepAct(state, tx, ctx, one.id, { did: "dismissed", said: { as: args.as }, wrote: { words } });
    replace(tx, standing, made);
    return accept(true);
  });
}

// canon:abaztj — A contradiction settled or dismissed on the spot can be reopened by a member, with a reason
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function reopenRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string; readonly reason: string },
): Answer<C.CandidateShown, ActRefused | C.NothingToReopen | C.TextMalformed> {
  return act(state, ctx, args.candidate, (tx, { one, standing }) => {
    const latest = standing.acts.find((each) => isUndoable(each) && !each.undone);
    if (latest === undefined || standing.taken !== null) return refuse("nothing_to_reopen");
    const reason = textOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const by = keepAct(state, tx, ctx, one.id, { did: "reopened", wrote: { words: reason } });
    undo(tx, latest.act, by);
    return accept(true);
  });
}
