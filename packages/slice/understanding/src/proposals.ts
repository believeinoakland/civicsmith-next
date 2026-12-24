// Hypotheses proposed: held apart, nobody's and in no walk, until a member takes one up as their own or sets it aside.
import type { PositionCode } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  judgeUptake,
  newProposalId,
  type OpenProposalsAsked,
  type ProposalHeld,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { HYPOTHESIS_WORK } from "./declare.ts";
import {
  type ActRefused,
  holdIn,
  keepNamed,
  mattersOf,
  mattersRead,
  nameOf,
  questionOpen,
  type Said,
  saidRead,
  shownNow,
} from "./hypotheses.ts";
import { ABOUT_MAX, FALSE_ALARMS_MAX, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import * as S from "./shapes.ts";
import { Eyes } from "./sight.ts";
import { actRefused, positionRefused, runIn, type UnderstandingState } from "./state.ts";
import { PROPOSAL, PROPOSAL_DECIDED, PROPOSAL_WORDS } from "./tables.ts";
import { bit, json, limitOf, plain, textOf, textOrNull } from "./values.ts";
import { wordingOf } from "./wording.ts";

// ---- proposing ----

/** The project the call's run is over, `null` for any other call. */
const runProject = (ctx: CallContext): Id<string> | null =>
  ctx.run?.context.kind === "project" ? ctx.run.context.item : null;

/** The share of false alarms measured for the AI of the call's run, `null` where it may hold nothing here. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
function measuredFor(state: UnderstandingState, ctx: CallContext): string | null {
  const share = ctx.run === null ? null : (state.falseAlarms?.(ctx.run.id) ?? null);
  return share !== null && Number(share) >= 0 && Number(share) <= Number(FALSE_ALARMS_MAX) ? share : null;
}

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
export async function proposeRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Proposed<C.HypothesisProposal>,
): Answer<
  ProposalHeld,
  | "arguments_malformed"
  | PositionCode
  | "question_unknown"
  | "question_divided"
  | C.EndsMissing
  | C.MatterUnknown
  | C.AboutOver
  | C.TextMalformed
  | C.Unmeasured
> {
  const { proposal, request } = args;
  const isMachine = ctx.class !== "interface";
  if (isMachine && proposal.project !== null) return refuse("arguments_malformed");
  const falseAlarms = isMachine ? measuredFor(state, ctx) : null;
  if (isMachine && falseAlarms === null) return refuse("unmeasured");
  return state.transact(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const position = positionRefused(state, ctx, proposal.project);
    if (position !== null) return refuse(position);
    const question = questionOpen(eyes, proposal.question);
    if (!question.ok) return question;
    if (proposal.from.length > ABOUT_MAX) return refuse("about_over");
    const read = mattersRead(eyes, proposal);
    if (!read.ok) return read;
    const from = proposal.from.map(({ matter }) => eyes.matterAsked(matter));
    const unknown = proposal.from.filter((_, i) => from[i] === null).map(({ matter }) => nameOf(matter));
    if (unknown.length > 0) return refuseOf("matter_unknown", unknown);
    const statement = textOf(proposal.statement, TEXT_MAX.statement);
    const how = textOf(proposal.how, TEXT_MAX.reason);
    const contributes = proposal.from.map((one) => textOf(one.contributes, TEXT_MAX.reason));
    if (statement === null || how === null || contributes.includes(null)) return refuse("text_malformed");
    const content = {
      question: question.value,
      project: proposal.project,
      kind: proposal.kind,
      statement,
      ...read.value,
      how,
      from: from.map((matter, i) => ({ matter, contributes: contributes[i] })),
    };
    const id = newProposalId(state.given.work);
    const project = isMachine ? runProject(ctx) : proposal.project;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, question, project, request, by_actor, machine, false_alarms, at, gone) VALUES (${id}, ${question.value}, ${project}, ${request}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${falseAlarms}, ${state.instant()}, 0)`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, question, content) VALUES (${id}, ${question.value}, ${canonicalJson(plain(content))})`,
    );
    keepNamed(tx, id, question.value, [...mattersOf(read.value), ...from.filter((one) => one !== null)]);
    return accept({ proposal: id });
  });
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly question: string },
): Answer<
  { readonly request: string },
  "not_a_session" | "capability_missing" | "question_unknown" | "question_divided" | ForeignCode
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const question = questionOpen(new Eyes(state, ctx), args.question);
  if (!question.ok) return question;
  const asked = await askForWork(state.given.work, ctx, HYPOTHESIS_WORK, { question: question.value }, question.value);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

// ---- as they are read ----

/** How a proposal was decided on, of what the call may see: one taken up as a hypothesis the call may not see, as in a
 *  hidden project or naming something limited, is still open to it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
const decidedOf = (eyes: Eyes, proposal: string): readonly Row[] =>
  eyes.state
    .rows(sql`SELECT * FROM ${PROPOSAL_DECIDED} WHERE proposal = ${proposal} ORDER BY n`)
    .filter((row) => row.did !== "taken_up" || eyes.hypothesis(row.hypothesis) !== null);

/** A proposal in any state that the call may see whole. */
export function proposalSeen(eyes: Eyes, proposal: string): Row | null {
  if (eyes.ctx.class === "stranger") return null;
  const row = eyes.state.row(
    sql`SELECT p.*, w.content, w.aside FROM ${PROPOSAL} p LEFT JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.proposal = ${proposal}`,
  );
  return row !== null && eyes.standsSeen(row, proposal) ? row : null;
}
const isOpen = (eyes: Eyes, row: Row): boolean => !bit(row.gone) && decidedOf(eyes, String(row.proposal)).length === 0;

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const proposedOf = (eyes: Eyes, row: Row): C.HypothesisProposed => ({
  id: String(row.proposal) as WorkProposalId,
  request: textOrNull<WorkRequestId>(row.request),
  proposal: json<C.HypothesisProposal>(row.content),
  by: String(row.by_actor) as Actor,
  machine: bit(row.machine),
  at: String(row.at) as Instant,
  falseAlarms: textOrNull(row.false_alarms),
  keptTo: eyes.keptTo(textOrNull(row.project)),
});

/** The proposals on a question, or on any, that the call may see and may still decide on, the oldest first. */
export function* openOn(
  eyes: Eyes,
  question: string | null,
  after: number,
): Generator<{ n: number; one: C.HypothesisProposed }> {
  const rows = eyes.state.rows(
    sql`SELECT p.*, w.content, w.aside FROM ${PROPOSAL} p LEFT JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.gone = 0 AND w.content IS NOT NULL AND p.n > ${after} AND (${question} IS NULL OR p.question = ${question}) ORDER BY p.n`,
  );
  for (const row of rows)
    if (eyes.standsSeen(row, String(row.proposal)) && isOpen(eyes, row))
      yield { n: Number(row.n), one: proposedOf(eyes, row) };
}

export async function openRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: OpenProposalsAsked & { readonly question: string | null },
): Answer<readonly C.HypothesisProposed[], "question_unknown"> {
  const eyes = new Eyes(state, ctx);
  if (args.question !== null && eyes.question(args.question) === null) return refuse("question_unknown");
  const after = args.after === null ? null : proposalSeen(eyes, args.after);
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const found: C.HypothesisProposed[] = [];
  for (const { one } of openOn(eyes, args.question, Number(after?.n ?? 0))) {
    if (args.request !== null && one.request !== args.request) continue;
    found.push(one);
    if (found.length === most) break;
  }
  return accept(found);
}

export async function readRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly proposal: string },
): Answer<
  { readonly proposed: C.HypothesisProposed | null; readonly decided: readonly C.ProposalDecided[] },
  C.ProposalUnknown
> {
  const eyes = new Eyes(state, ctx);
  const row = proposalSeen(eyes, args.proposal);
  if (row === null) return refuse("proposal_unknown");
  const decided = decidedOf(eyes, args.proposal).map((one): C.ProposalDecided => {
    const { by, at } = { by: String(one.by_actor) as Actor, at: String(one.at) as Instant };
    if (one.did === "taken_up")
      return {
        did: "taken_up",
        taken: String(one.uptake) as Extract<C.ProposalDecided, { did: "taken_up" }>["taken"],
        hypothesis: String(one.hypothesis) as C.HypothesisId,
        by,
        at,
      };
    const aside = { proposal: args.proposal as WorkProposalId, by, at, reason: textOrNull(row.aside) };
    return { did: "set_aside", aside };
  });
  return accept({ proposed: row.content == null ? null : proposedOf(eyes, row), decided });
}

// ---- deciding on one ----

type Taking = Acceptance<C.HypothesisTaken> & { readonly acknowledged: readonly string[] };
type TakeRefused =
  | ActRefused
  | C.ProposalUnknown
  | "question_divided"
  | C.EndsMissing
  | C.MatterUnknown
  | C.AboutOver
  | "person_unacknowledged"
  | C.TextMalformed;

/** Takes a proposal up as the member's own, once `kept` allows it for where it is kept to. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
async function take<K extends string>(
  state: UnderstandingState,
  ctx: CallContext,
  args: Taking,
  project: string | null,
  why: C.Wording | null,
  fits: (kept: Id<string> | null) => K | null,
): Answer<{ readonly hypothesis: C.Hypothesis }, TakeRefused | K> {
  const taken = judgeUptake(HYPOTHESIS_WORK, args.taken as never);
  if (!taken.ok) throw new TypeError(`understanding: a hypothesis was not to be taken up so (${taken.code})`);
  const { uptake } = args.taken;
  const judge = (
    eyes: Eyes,
  ): Judged<Row, "not_a_session" | "capability_missing" | C.ProposalUnknown | "question_divided" | K> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = proposalSeen(eyes, args.proposal);
    if (row === null || !isOpen(eyes, row)) return refuse("proposal_unknown");
    const unfit = fits(eyes.keptTo(textOrNull(row.project)));
    if (unfit !== null) return refuse(unfit);
    return questionOpen(eyes, String(row.question)).ok ? accept(row) : refuse("question_divided");
  };
  const eyes = new Eyes(state, ctx);
  const first = judge(eyes);
  if (!first.ok) return first;
  const content =
    args.taken.uptake === "as_proposed" ? json<C.HypothesisProposal>(first.value.content) : args.taken.content;
  if (args.taken.uptake !== "as_proposed" && !S.taken(content)) return refuse("arguments_malformed");
  const { kind, statement, joins, about } = content;
  const { acknowledged } = args;
  const said = await saidRead(eyes, {
    kind,
    statement: { words: statement, drafted: null },
    joins,
    about,
    acknowledged,
  });
  if (!said.ok) return said;
  const done = state.transact(ctx, (tx) => {
    const again = judge(new Eyes(state, ctx));
    if (!again.ok) return again;
    const id = takeIn(state, tx, ctx, again.value, { said: said.value, uptake, project, why });
    return accept(id);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}
function takeIn(
  state: UnderstandingState,
  tx: Transaction,
  ctx: CallContext,
  row: Row,
  { said, uptake, project, why }: { said: Said; uptake: string; project: string | null; why: C.Wording | null },
): C.HypothesisId {
  const [proposal, question] = [String(row.proposal), String(row.question)];
  // A member's own proposal came from no machine, so what is taken from it says nothing of the system.
  const from = bit(row.machine) ? { proposal, uptake } : null;
  const id = holdIn(state, tx, ctx, { question, project, said, why, from, finding: null });
  keepDecided(state, tx, ctx, { proposal, question, did: "taken_up", uptake, hypothesis: id, project });
  return id;
}
type Decided = {
  readonly proposal: string;
  readonly question: string;
  readonly did: C.ProposalDecided["did"];
  readonly uptake: string | null;
  readonly hypothesis: string | null;
  readonly project: string | null;
};
function keepDecided(state: UnderstandingState, tx: Transaction, ctx: CallContext, decided: Decided): void {
  const { proposal, question, did, uptake, hypothesis, project } = decided;
  runIn(
    tx,
    sql`INSERT INTO ${PROPOSAL_DECIDED} (proposal, question, did, uptake, hypothesis, project, by_actor, at) VALUES (${proposal}, ${question}, ${did}, ${uptake}, ${hypothesis}, ${project}, ${ctx.caller}, ${state.instant()})`,
  );
}

export async function takeUpRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Taking & { readonly project: string | null },
): Answer<{ readonly hypothesis: C.Hypothesis }, TakeRefused | PositionCode | C.ProposalKept> {
  return take<PositionCode | C.ProposalKept>(state, ctx, args, args.project, null, (kept) => {
    if (kept !== null && kept !== args.project) return "proposal_kept";
    return positionRefused(state, ctx, args.project);
  });
}

// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export async function forTeamRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: Taking & { readonly reason: C.Wording },
): Answer<{ readonly hypothesis: C.Hypothesis }, TakeRefused | C.ProposalNotKept> {
  const why = wordingOf(args.reason, TEXT_MAX.reason);
  return take<C.ProposalNotKept | C.TextMalformed>(state, ctx, args, null, why, (kept) => {
    if (kept === null) return "proposal_not_kept";
    return why === null ? "text_malformed" : null;
  });
}

export async function asideRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: SettingAside,
): Answer<ProposalSetAside, "not_a_session" | "capability_missing" | C.ProposalUnknown> {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const eyes = new Eyes(state, ctx);
    const row = proposalSeen(eyes, args.proposal);
    if (row === null || !isOpen(eyes, row)) return refuse("proposal_unknown");
    const { proposal, reason } = args;
    const at = state.instant();
    keepDecided(state, tx, ctx, {
      proposal,
      question: String(row.question),
      did: "set_aside",
      uptake: null,
      hypothesis: null,
      project: null,
    });
    runIn(tx, sql`UPDATE ${PROPOSAL_WORDS} SET aside = ${reason} WHERE proposal = ${proposal}`);
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}
