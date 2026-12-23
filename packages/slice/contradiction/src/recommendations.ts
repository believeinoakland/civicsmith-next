// The respects recommended for a candidate: held apart until a member decides, never saying which side is wrong; and
// how often members took them.
import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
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
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { isClosed, notHeld } from "./acting.ts";
import {
  type Act,
  actRead,
  actsSeen,
  type Candidate,
  candidateHeld,
  candidateRead,
  candidateSeen,
  isNoConflict,
  joiningSeen,
  seesRecommendation,
  seesWhole,
  standingOf,
  takes,
} from "./candidate.ts";
import { RECOMMENDATION_WORK } from "./declare.ts";
import { runOf } from "./judging.ts";
import { TEXT_MAX } from "./limits.ts";
import { isTested } from "./measured.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { respectsFor } from "./respects.ts";
import { PAIRING_KEYS } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { actRefused, type ContradictionState, runIn } from "./state.ts";
import { ACT, CANDIDATE, REASONS, RECOMMENDATION, RUN } from "./tables.ts";
import { asData, bit, json, limitOf, lineOf, plain, textOrNull } from "./values.ts";
import { keepAct, openToAll } from "./write.ts";

export type Recommended = C.RecommendationShown & {
  readonly n: number;
  readonly request: WorkRequestId | null;
  readonly by: Actor;
  readonly machine: boolean;
};
const recommendedRead = (row: Row): Recommended => ({
  n: Number(row.n),
  proposal: String(row.proposal) as WorkProposalId,
  respects: json(row.reasons),
  at: String(row.at) as Instant,
  request: textOrNull<WorkRequestId>(row.request),
  by: String(row.by_actor) as Actor,
  machine: bit(row.machine),
});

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
    .map(recommendedRead);
}

/** The respects a member named, each with the recommendation it is taken from, or why they cannot stand. */
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
export function respectsRead(
  eyes: Eyes,
  one: Candidate,
  asked: readonly { readonly respect: C.Respect; readonly accepted: string | null }[],
): Judged<
  readonly { readonly respect: C.Respect; readonly accepted: WorkProposalId | null }[],
  C.RespectUnknown | C.RecommendationUnknown
> {
  const offered = respectsFor(one.a, one.b);
  const named = asked.map(({ respect }) => respect);
  if (named.length === 0 || new Set(named).size < named.length || !named.every((respect) => offered.includes(respect)))
    return refuse("respect_unknown");
  const open = recommendedOn(eyes, one);
  const isOffered = ({ respect, accepted }: (typeof asked)[number]): boolean =>
    accepted === null ||
    open.some((held) => held.proposal === accepted && held.respects.some((each) => each.respect === respect));
  if (!asked.every(isOffered)) return refuse("recommendation_unknown");
  return accept(asked.map(({ respect, accepted }) => ({ respect, accepted: accepted as WorkProposalId | null })));
}

type NotOpen = C.CandidateUnknown | C.NotStanding | C.SideNotHeld;
/** The candidate a recommendation may be made on, or why none may. */
function standingFor(eyes: Eyes, id: unknown): Judged<Candidate, NotOpen> {
  const one = candidateSeen(eyes, id);
  if (one === null) return refuse("candidate_unknown");
  const standing = standingOf(eyes, one);
  const closed = isClosed(standing);
  if (!closed.ok) return closed;
  const gone = notHeld({ eyes, one, standing });
  return gone.length > 0 ? refuseOf("side_not_held", gone) : accept(one);
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string },
): Answer<{ readonly request: string }, ArgumentsMalformed | NotASession | CapabilityMissing | NotOpen | ForeignCode> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const one = standingFor(new Eyes(state, ctx), args.candidate);
  if (!one.ok) return one;
  const asked = await askForWork(state.given.work, ctx, RECOMMENDATION_WORK, { candidate: one.value.id }, null);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

// canon:74bbh4 — The machine recommends only which coordinates may differ
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function recommendRun(
  state: ContradictionState,
  ctx: CallContext,
  { request, proposal }: Proposed<C.RecommendationProposal>,
): Answer<
  ProposalHeld,
  ArgumentsMalformed | CapabilityMissing | NotOpen | C.RespectUnknown | C.TextMalformed | C.JudgeUntested
> {
  const isMember = ctx.class === "interface";
  if (isMember && !state.given.contribute(ctx)) return refuse("capability_missing");
  return state.transact(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const found = standingFor(eyes, proposal.candidate);
    if (!found.ok) return found;
    const one = found.value;
    const named = proposal.respects.map(({ respect }) => ({ respect, accepted: null }));
    const read = respectsRead(eyes, one, named);
    if (!read.ok) return refuse("respect_unknown");
    const reasons = proposal.respects.map(({ respect, reason }) => ({
      respect,
      reason: lineOf(reason, TEXT_MAX.reason),
    }));
    if (reasons.some(({ reason }) => reason === null)) return refuse("text_malformed");
    if (!isTested(state, ctx, "recommendation", one.joined?.key ?? null)) return refuse("judge_untested");
    const respects = canonicalJson(plain([...named.map(({ respect }) => respect)].sort()));
    const run = runOf(state, ctx);
    const held = state
      .rows(sql`SELECT * FROM ${RECOMMENDATION} WHERE candidate = ${one.id} AND respects = ${respects} ORDER BY n`)
      .find((row) => seesRecommendation(eyes, row) && (run?.hides === true || !bit(row.hides)));
    if (held !== undefined) return accept({ proposal: String(held.proposal) as WorkProposalId });
    const id = newProposalId(state.given.work);
    runIn(
      tx,
      sql`INSERT INTO ${RECOMMENDATION} (proposal, candidate, request, respects, by_actor, machine, hides, at) VALUES (${id}, ${one.id}, ${request}, ${respects}, ${ctx.caller}, ${isMember ? 0 : 1}, ${run?.hides === true ? 1 : 0}, ${state.instant()})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${REASONS} (proposal, candidate, reasons) VALUES (${id}, ${one.id}, ${canonicalJson(plain(reasons))})`,
    );
    if (run !== null)
      runIn(
        tx,
        sql`INSERT INTO ${RUN} (thing, candidate, run, project) VALUES (${id}, ${one.id}, ${run.id}, ${run.project})`,
      );
    return accept({ proposal: id });
  });
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function openRun(
  state: ContradictionState,
  ctx: CallContext,
  args: OpenProposalsAsked,
): Answer<readonly OpenProposal<C.RecommendationProposal>[], never> {
  const eyes = new Eyes(state, ctx);
  const after =
    args.after === null ? null : state.row(sql`SELECT n FROM ${RECOMMENDATION} WHERE proposal = ${args.after}`);
  const most = limitOf(args.limit, 200);
  const found: OpenProposal<C.RecommendationProposal>[] = [];
  const rows = state.rows(
    sql`SELECT r.*, w.reasons FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.n > ${Number(after?.n ?? 0)} AND (${args.request} IS NULL OR r.request = ${args.request}) ORDER BY r.n`,
  );
  for (const row of rows) {
    if (found.length === most) break;
    const one = candidateSeen(eyes, row.candidate);
    if (one === null || !seesRecommendation(eyes, row)) continue;
    const standing = standingOf(eyes, one);
    if (!isClosed(standing).ok || !isUndecided(standing.acts, String(row.proposal))) continue;
    const { proposal: id, respects, request, by, machine, at } = recommendedRead(row);
    found.push({ id, request, proposal: asData({ candidate: one.id, respects }), by, machine, at });
  }
  return accept(found);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function asideRun(
  state: ContradictionState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Answer<ProposalSetAside, ArgumentsMalformed | NotASession | CapabilityMissing | C.RecommendationUnknown> {
  const done = state.transact(
    ctx,
    (tx): Judged<ProposalSetAside, NotASession | CapabilityMissing | C.RecommendationUnknown> => {
      const refused = actRefused(state, ctx);
      if (refused !== null) return refuse(refused);
      const eyes = new Eyes(state, ctx);
      const row = state.row(sql`SELECT candidate FROM ${RECOMMENDATION} WHERE proposal = ${proposal}`);
      const one = row === null ? null : candidateSeen(eyes, row.candidate);
      const isOpen =
        one !== null &&
        isClosed(standingOf(eyes, one)).ok &&
        recommendedOn(eyes, one).some((held) => held.proposal === proposal);
      if (one === null || !isOpen) return refuse("recommendation_unknown");
      const aside = { did: "recommendation_set_aside", recommendation: proposal, wrote: { words: reason } } as const;
      keepAct(state, tx, ctx, one.id, aside);
      openToAll(tx, one);
      return accept({ proposal, by: ctx.caller, at: state.instant(), reason });
    },
  );
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

// ---- how the machine's work fared ----

// canon:zhqat8 — The rate at which recommendations are accepted is reported per kind, with counts
// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:m3nb22 — A count is a disclosure
export async function faredRun(
  state: ContradictionState,
  ctx: CallContext,
  { since }: { readonly since: string | null },
): Answer<
  {
    readonly recommendations: readonly C.RespectTaken[];
    readonly dismissals: readonly {
      readonly key: C.PairingKey;
      readonly judged: number;
      readonly dismissed: Readonly<Record<C.DismissedAs, number>>;
    }[];
  },
  ArgumentsMalformed
> {
  const from = since === null ? null : Date.parse(since);
  if (from !== null && Number.isNaN(from)) return refuse("arguments_malformed");
  const isSince = (at: string): boolean => from === null || Date.parse(at) >= from;
  const eyes = new Eyes(state, ctx);

  const taken = new Map<C.Respect, C.RespectTaken>();
  const count = (respect: C.Respect, what: "taken" | "chosenUnaided" | "notChosen"): void => {
    const had = taken.get(respect) ?? { respect, recommended: 0, taken: 0, chosenUnaided: 0, notChosen: 0 };
    taken.set(respect, { ...had, recommended: had.recommended + 1, [what]: had[what] + 1 });
  };
  const said = state
    .rows(sql`SELECT * FROM ${ACT} WHERE said IS NOT NULL ORDER BY n`)
    .filter((row) => isSince(String(row.at)));
  for (const row of said) {
    const act: Act = actRead(row);
    const { respects, recommended = [] } = act.said;
    const one = respects === undefined ? null : candidateHeld(state, String(row.candidate));
    if (respects === undefined || one === null || isNoConflict(one) || !seesWhole(eyes, one)) continue;
    if (act.question !== null && !eyes.thing(act.question)) continue;
    const offered = new Set<C.Respect>();
    for (const proposal of recommended) {
      const held = state.row(sql`SELECT * FROM ${RECOMMENDATION} WHERE proposal = ${proposal}`);
      if (held !== null && seesRecommendation(eyes, held))
        for (const respect of json<readonly C.Respect[]>(held.respects)) offered.add(respect);
    }
    for (const respect of offered) {
      const chosen = respects.find((each) => each.respect === respect);
      count(respect, chosen === undefined ? "notChosen" : chosen.accepted === null ? "chosenUnaided" : "taken");
    }
  }

  const leads = state
    .rows(sql`SELECT * FROM ${CANDIDATE} WHERE machine = 1 AND gave_way = 0 AND join_key IS NOT NULL ORDER BY n`)
    .map(candidateRead)
    .filter((one) => isSince(one.at) && !isNoConflict(one) && seesWhole(eyes, one))
    .map((one) => ({ one, joined: joiningSeen(eyes, one) }));
  const dismissals = PAIRING_KEYS.map((key) => {
    const dismissed = { same_fact: 0, not_same_matter: 0, real_not_pursued: 0 };
    let judged = 0;
    for (const { one, joined } of leads) {
      if (joined?.key !== key) continue;
      const { weight, state: stands, decided } = standingOf(eyes, one);
      if (weight !== "lead") continue;
      judged += 1;
      if (stands === "dismissed" && decided?.said.as !== undefined) dismissed[decided.said.as] += 1;
    }
    return { key, judged, dismissed };
  });
  return accept({ recommendations: [...taken.values()], dismissals });
}
