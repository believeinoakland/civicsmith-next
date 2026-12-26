// The respects recommended for a candidate: held apart until a member decides, and shown to those who may see the run
// each came from until one is taken.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { OpenProposal, OpenProposalsAsked, WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import {
  type Act,
  actsSeen,
  type Candidate,
  candidateSeen,
  isOfKept,
  seesRecommendation,
  standingOf,
  takes,
} from "./candidate.ts";
import { TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse, textRead } from "./outcome.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, runIn, runOf } from "./state.ts";
import { REASONS, RECOMMENDATION, RUN } from "./tables.ts";
import { respectTold } from "./told.ts";
import { asData, bit, json, limitOf, plain, textOrNull } from "./values.ts";
import { WAYS } from "./ways.ts";

type Recommended = C.RecommendationShown & {
  readonly request: WorkRequestId | null;
  readonly by: Actor;
  readonly machine: boolean;
};
/** A recommendation on a candidate as the call is given it: what the machine wrote is left out where it may rest on a
 *  text kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function recommendedRead(eyes: Eyes, one: Candidate, row: Row): Recommended {
  const machine = bit(row.machine);
  const respects = json<C.RecommendationShown["respects"]>(row.reasons);
  return {
    proposal: String(row.proposal) as WorkProposalId,
    ...(machine && isOfKept(eyes, one)
      ? { respects: respects.map(({ respect }) => ({ respect, reason: null })), membersOnly: true }
      : { respects }),
    // Of one nobody has taken a respect from: whoever may be answered it sees that project, and nobody else is.
    takingOpens: bit(row.hides),
    at: String(row.at) as Instant,
    request: textOrNull<WorkRequestId>(row.request),
    by: String(row.by_actor) as Actor,
    machine,
  };
}
export const shownRecommendation = ({
  request: _r,
  by: _b,
  machine: _m,
  ...shown
}: Recommended): C.RecommendationShown => shown;

/** Whether no member took a respect from a recommendation or set it aside, by any act the call may see. */
// canon:m3nb22 — A count is a disclosure
const isUndecided = (acts: readonly Act[], proposal: string): boolean =>
  !acts.some(
    (act) => takes(act, proposal) || (act.did === "recommendation_set_aside" && act.recommendation === proposal),
  );

/** The recommendations on a candidate that no member has decided on and the call may see, in the order made. One whose
 *  words were expunged is gone. */
export function recommendedOn(eyes: Eyes, one: Candidate): readonly Recommended[] {
  const rows = eyes.state.rows(
    sql`SELECT r.*, w.reasons FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.candidate = ${one.id} ORDER BY r.n`,
  );
  const acts = rows.length === 0 ? [] : actsSeen(eyes, one.id);
  return rows
    .filter((row) => seesRecommendation(eyes, row) && isUndecided(acts, String(row.proposal)))
    .map((row) => recommendedRead(eyes, one, row));
}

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
    const read = textRead("reason", reason, TEXT_MAX.reason);
    if (!read.ok) return { ...read, facts: [respectTold(respect), ...(read.facts ?? [])] };
    reasons.push({ respect, reason: read.value });
  }
  const respects = canonicalJson(plain(given.map(({ respect }) => respect).sort()));
  const run = runOf(state, ctx);
  // One that only a hidden project sees gives no answer to a call outside it, whose own is held beside it.
  const held = state
    .rows(sql`SELECT * FROM ${RECOMMENDATION} WHERE candidate = ${one.id} AND respects = ${respects} ORDER BY n`)
    .find((row) => seesRecommendation(eyes, row) && (run?.hides === true || !bit(row.hides)));
  if (held !== undefined) return accept({ proposal: String(held.proposal) as WorkProposalId });
  runIn(
    tx,
    sql`INSERT INTO ${RECOMMENDATION} (proposal, candidate, request, respects, by_actor, machine, hides, at) VALUES (${proposal}, ${one.id}, ${request}, ${respects}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${run?.hides === true ? 1 : 0}, ${state.instant()})`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${REASONS} (proposal, candidate, reasons) VALUES (${proposal}, ${one.id}, ${canonicalJson(plain(reasons))})`,
  );
  if (run !== null)
    runIn(
      tx,
      sql`INSERT INTO ${RUN} (thing, candidate, run, project) VALUES (${proposal}, ${one.id}, ${run.id}, ${run.project})`,
    );
  return accept({ proposal });
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export function recommendationsOpen(
  acting: C.CandidatesHold,
  ctx: CallContext,
  args: OpenProposalsAsked,
): ReturnType<typeof C.recommendationsOpen> {
  const state = ContradictionState.holding(acting);
  const eyes = new Eyes(state, ctx);
  const after =
    args.after === null ? null : state.row(sql`SELECT n FROM ${RECOMMENDATION} WHERE proposal = ${args.after}`);
  const most = limitOf(args.limit, 200);
  const found: OpenProposal<C.RecommendationOpen>[] = [];
  const rows = state.rows(
    sql`SELECT r.*, w.reasons FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.n > ${Number(after?.n ?? 0)} AND (${args.request} IS NULL OR r.request = ${args.request}) ORDER BY r.n`,
  );
  for (const row of rows) {
    if (found.length === most) break;
    const one = candidateSeen(eyes, row.candidate);
    if (one === null || !seesRecommendation(eyes, row)) continue;
    const { acts, state: stands, taken } = standingOf(eyes, one);
    const isAsked = taken === null && WAYS.recommendation_set_aside.from.includes(stands);
    if (!isAsked || !isUndecided(acts, String(row.proposal))) continue;
    const { proposal: id, takingOpens: _, request, by, machine, at, ...told } = recommendedRead(eyes, one, row);
    found.push({ id, request, proposal: asData({ candidate: one.id, ...told }), by, machine, at });
  }
  return found;
}
