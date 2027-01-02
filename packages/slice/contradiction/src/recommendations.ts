// The respects recommended for a candidate: held apart until a member decides, and shown to those who may see the run
// each came from until one is taken. One set aside stands apart, and a respect may still be taken from it.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  isMadeAbout,
  type OpenProposal,
  type ProposalsAsked,
  type SetAside,
  type WorkHold,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import {
  type Act,
  actsSeen,
  type Candidate,
  candidateHeld,
  candidateSeen,
  isMembersOnly,
  isSetAside,
  seesRecommendation,
  standingOf,
  takes,
  textsOf,
} from "./candidate.ts";
import { mayGiveNone, tellingTo } from "./free-words.ts";
import { documentsRead, readAt, wentOf } from "./given-way.ts";
import { TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse, textRead } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, runIn, runOf } from "./state.ts";
import { REASONS, RECOMMENDATION, RUN } from "./tables.ts";
import { respectTold } from "./told.ts";
import { asData, bit, json, limitOf, plain, textOrNull } from "./values.ts";
import { WAYS } from "./ways.ts";
import { keepBeside } from "./write.ts";

type Recommended = C.RecommendationShown & {
  readonly request: WorkRequestId | null;
  readonly by: Actor;
  readonly machine: boolean;
};
const recommendedRead = (row: Row): Recommended => ({
  proposal: String(row.proposal) as WorkProposalId,
  respects: json(row.reasons),
  // Of one nobody has taken a respect from: whoever may be answered it sees that project, and nobody else is.
  takingOpens: bit(row.hides),
  at: String(row.at) as Instant,
  request: textOrNull<WorkRequestId>(row.request),
  by: String(row.by_actor) as Actor,
  machine: bit(row.machine),
});
export const shownRecommendation = ({ proposal, respects, takingOpens, at }: Recommended): C.RecommendationShown => ({
  proposal,
  respects,
  takingOpens,
  at,
});

/** What members did with a recommendation, by the acts the call may see: who set it aside, when and why; and who first
 *  took a respect from it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m3nb22 — A count is a disclosure
type Became = { readonly aside: SetAside | null; readonly taken: Omit<SetAside, "reason"> | null };
function becameOf(state: ContradictionState, acts: readonly Act[], proposal: string): Became {
  const set = acts.find((act) => act.did === "recommendation_set_aside" && act.recommendation === proposal);
  const took = acts.findLast((act) => takes(act, proposal));
  return {
    aside: set === undefined ? null : { by: set.by, at: set.at, reason: textsOf(state, set.act).words },
    taken: took === undefined ? null : { by: took.by, at: took.at },
  };
}
const isUndecided = ({ aside, taken }: Became): boolean => aside === null && taken === null;

/** Whether what a recommendation says went with a letter's old file: the machine's reasons may repeat what was read there,
 *  and a member's are their own. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const isWordless = (state: ContradictionState, row: Row): boolean =>
  bit(row.machine) && wentOf(state, String(row.candidate), String(row.at), String(row.proposal));

/** A recommendation, with what became of it, as the call is told the machine's words and why another set it aside. */
type Tells = (held: Recommended, became: Became) => Recommended & { readonly became: Became };
function tellsOf(eyes: Eyes): Tells {
  const { recommended } = tellingTo(eyes);
  return (held, became) => {
    const { respects, aside } = recommended(held, held.respects, became.aside);
    return { ...held, respects, became: { ...became, aside } };
  };
}

/** The recommendations on a candidate that the call may see, in the order made, with what became of each. One whose
 *  words were expunged by a member's act is gone. */
function heldOn(eyes: Eyes, one: Candidate): readonly (Recommended & { readonly became: Became })[] {
  const rows = eyes.state.rows(
    sql`SELECT r.*, w.reasons FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.candidate = ${one.id} ORDER BY r.n`,
  );
  const acts = rows.length === 0 ? [] : actsSeen(eyes, one.id);
  const tells = tellsOf(eyes);
  return rows
    .filter((row) => !isWordless(eyes.state, row) && seesRecommendation(eyes, row))
    .map((row) => tells(recommendedRead(row), becameOf(eyes.state, acts, String(row.proposal))));
}
/** Those of them that no member has decided on. */
export const recommendedOn = (eyes: Eyes, one: Candidate): readonly Recommended[] =>
  heldOn(eyes, one).filter(({ became }) => isUndecided(became));
/** Those of them that a member set aside, one that a respect was taken from since among them. */
export const asideOn = (eyes: Eyes, one: Candidate): readonly C.RecommendationAside[] =>
  heldOn(eyes, one).flatMap(({ became: { aside, taken }, ...held }) =>
    aside === null
      ? []
      : [
          {
            ...shownRecommendation(held),
            takingOpens: held.takingOpens && taken === null,
            aside,
            ...(taken === null ? {} : { taken }),
          },
        ],
  );

/** The respects, once each, that some recommendations a call may see are of. */
export function respectsOf(eyes: Eyes, proposals: readonly string[]): readonly C.Respect[] {
  const named = new Set<C.Respect>();
  for (const proposal of proposals) {
    const held = eyes.state.row(sql`SELECT * FROM ${RECOMMENDATION} WHERE proposal = ${proposal}`);
    if (held !== null && seesRecommendation(eyes, held))
      for (const respect of json<readonly C.Respect[]>(held.respects)) named.add(respect);
  }
  return [...named];
}

// canon:74bbh4 — The machine recommends only which coordinates may differ
export function holdRecommendation(
  acting: C.CandidatesHold,
  open: Transaction,
  ctx: CallContext,
  { proposal, request, candidate, respects: given }: Parameters<typeof C.holdRecommendation>[3],
): Judged<{ readonly proposal: WorkProposalId }, C.CandidateUnknown | C.TextMalformed> {
  const state = ContradictionState.holding(acting);
  const tx = state.join(open);
  const eyes = new Eyes(state, ctx);
  const one = candidateSeen(eyes, candidate);
  if (one === null) return refuse("candidate_unknown");
  const reasons: { respect: C.Respect; reason: string }[] = [];
  for (const { respect, reason } of given) {
    const read = mayGiveNone(eyes, reason) ? accept("") : textRead("reason", reason, TEXT_MAX.reason);
    if (!read.ok) return { ...read, facts: [respectTold(respect), ...(read.facts ?? [])] };
    reasons.push({ respect, reason: read.value });
  }
  const respects = canonicalJson(plain(given.map(({ respect }) => respect).sort()));
  const run = runOf(state, ctx);
  const beside = ctx.class === "interface" ? [] : [...eyes.settledIn(one.a), ...eyes.settledIn(one.b)];
  // One that only a hidden project sees gives no answer to a call outside it, whose own is held beside it.
  const before = state
    .rows(sql`SELECT * FROM ${RECOMMENDATION} WHERE candidate = ${one.id} AND respects = ${respects} ORDER BY n`)
    .filter((row) => !isWordless(state, row) && (run?.hides === true || !bit(row.hides)));
  // What a member set aside isn't held again for a machine that isn't told of it.
  const held =
    before.find((row) => seesRecommendation(eyes, row)) ??
    (ctx.class === "interface" ? undefined : before.find((row) => isSetAside(eyes, row)));
  if (held !== undefined) return accept({ proposal: String(held.proposal) as WorkProposalId });
  runIn(
    tx,
    sql`INSERT INTO ${RECOMMENDATION} (proposal, candidate, request, respects, by_actor, machine, hides, at) VALUES (${proposal}, ${one.id}, ${request}, ${respects}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${run?.hides === true ? 1 : 0}, ${readAt(state, [...documentsRead(state, one.id), ...beside])})`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${REASONS} (proposal, candidate, reasons) VALUES (${proposal}, ${one.id}, ${canonicalJson(plain(reasons))})`,
  );
  keepBeside(tx, proposal, one.id, beside);
  if (run !== null)
    runIn(
      tx,
      sql`INSERT INTO ${RUN} (thing, candidate, run, project) VALUES (${proposal}, ${one.id}, ${run.id}, ${run.project})`,
    );
  return accept({ proposal });
}

/** Whether a recommendation on a candidate that the call sees was made in a run over one of some projects or questions,
 *  of which the call sees that one, or is on a side that is of one of them. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function isAbout(eyes: Eyes, work: WorkHold, { a, b }: Candidate, row: Row, about: readonly string[]): boolean {
  const project = textOrNull(
    eyes.state.row(sql`SELECT project FROM ${RUN} WHERE thing = ${String(row.proposal)}`)?.project,
  );
  if (isMadeAbout(work, eyes.ctx, { by: String(row.by_actor), project }, about)) return true;
  return [a, b].some((side) => {
    if ("claim" in side) return about.includes(side.claim.question);
    return "conclusion" in side && [side.conclusion.question, side.conclusion.project].some((id) => about.includes(id));
  });
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export function recommendationsOpen(
  acting: C.CandidatesHold,
  ctx: CallContext,
  { aside = false, about = null, ...args }: ProposalsAsked,
  work: WorkHold,
): ReturnType<typeof C.recommendationsOpen> {
  const state = ContradictionState.holding(acting);
  const eyes = new Eyes(state, ctx);
  const from =
    args.after === null ? null : state.row(sql`SELECT * FROM ${RECOMMENDATION} WHERE proposal = ${args.after}`);
  const on = from === null ? null : candidateHeld(state, String(from.candidate));
  // One on a pair that is for members alone, or that isn't the call's to see, is no more to it than an id that names
  // nothing.
  const isHidden = from !== null && !seesRecommendation(eyes, from);
  const after = isHidden || (on !== null && isMembersOnly(eyes, on.a, on.b)) ? null : from;
  const most = limitOf(args.limit, 200);
  const found: OpenProposal<{ candidate: C.CandidateId; respects: C.RecommendationShown["respects"] }>[] = [];
  const rows = state.rows(
    sql`SELECT r.*, w.reasons FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.n > ${Number(after?.n ?? 0)} AND (${args.request} IS NULL OR r.request = ${args.request}) ORDER BY r.n`,
  );
  const tells = tellsOf(eyes);
  for (const row of rows) {
    if (found.length === most) break;
    const one = candidateSeen(eyes, row.candidate);
    if (one === null || isWordless(state, row) || !seesRecommendation(eyes, row)) continue;
    const { acts, state: stands, taken } = standingOf(eyes, one);
    const became = becameOf(state, acts, String(row.proposal));
    // One set aside stays so however its candidate stands; one still open waits for a decision only while that does.
    const isAsked = taken === null && WAYS.recommendation_set_aside.from.includes(stands) && isUndecided(became);
    if (aside ? became.aside === null : !isAsked) continue;
    if (about !== null && !isAbout(eyes, work, one, row, about)) continue;
    const told = tells(recommendedRead(row), became);
    const { proposal: id, respects, request, by, machine, at } = told;
    const { aside: set, taken: since } = told.became;
    found.push({
      id,
      request,
      proposal: asData({ candidate: one.id, respects }),
      by,
      machine,
      at,
      ...(set === null ? {} : { aside: set }),
      ...(set === null || since === null ? {} : { taken: since }),
    });
  }
  return found;
}
