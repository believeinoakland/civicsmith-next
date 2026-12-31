// Steps that are proposed: held apart, and no step, until a member takes one up, which plans it as theirs, or sets it
// aside; one set aside may be taken up later.
import type { PositionCode } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalHeld,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  type SetAside,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import { questionOf, questionWorkedOn } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActRefused, actedOn } from "./acting.ts";
import { areSame } from "./alike.ts";
import { STEP_WORK } from "./declare.ts";
import { tellingTo, theirsIn } from "./free-words.ts";
import { stepId } from "./ids.ts";
import { STEP_TEXT_MAX, STEPS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { placeJudged, planIn, questionsJudged, referIn } from "./planning.ts";
import { parseProposal } from "./shapes.ts";
import { listedOf } from "./shown.ts";
import { Eyes, limitedTo } from "./sight.ts";
import { actRefused, positionRefused, runIn, type StepsState, seesProject } from "./state.ts";
import { stepRead } from "./step.ts";
import { PROPOSAL, PROPOSAL_ON, PROPOSAL_WORDS, REFERENCE, STEP, WORDS } from "./tables.ts";
import { bit, json, limitOf, lineOf, plain, textOf, textOrNull } from "./values.ts";
import { stepNow } from "./write.ts";

type QuestionRefused = "question_unknown" | "question_divided" | C.QuestionsOver | C.SeenApart;
type Held = {
  readonly bundle: string | null;
  /** The questions and the project it names. */
  readonly on: readonly string[];
  readonly place: C.StepPlaceAsked | null;
  readonly step: string | null;
  readonly question: string | null;
  readonly work: string | null;
  readonly why: string;
};

/** The steps on these questions, not ended or set aside, whose words are the same. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
const sameOn = (eyes: Eyes, questions: readonly string[], work: string): readonly string[] =>
  eyes.state
    .rows(
      sql`SELECT DISTINCT s.*, w.words FROM ${STEP} s JOIN ${REFERENCE} r ON r.step = s.step JOIN ${WORDS} w ON w.act = s.work_act WHERE r.question IN (SELECT value FROM json_each(${JSON.stringify(questions)})) AND s.state IN ('planned', 'under_way') ORDER BY s.n`,
    )
    .filter((row) => areSame(String(row.words), work) && eyes.sees(stepRead(row)))
    .map((row) => String(row.step));

/** Judges what is proposed as the act that would take it up does, and reads what is to be held of it. */
function judged(
  eyes: Eyes,
  proposal: C.StepProposal,
): Judged<Held, C.StepUnknown | PositionCode | QuestionRefused | C.TextMalformed | C.StepHeld> {
  // A machine may give no reason, though it is asked for one.
  const isSilent = proposal.why === "" && eyes.ctx.class !== "interface";
  const why = isSilent ? "" : textOf(proposal.why, STEP_TEXT_MAX.note);
  if (proposal.propose === "step") {
    const place = placeJudged(eyes, proposal.place);
    if (!place.ok) return place;
    const work = lineOf(proposal.work, STEP_TEXT_MAX.work);
    if (work === null || why === null) return refuse("text_malformed");
    const { project, questions } = place.value;
    const same = sameOn(eyes, questions, work);
    if (same.length > 0) return refuseOf("step_held", same);
    const on = project === null ? questions : [project];
    const bundle = on.length === 1 ? (on[0] ?? null) : null;
    return accept({ bundle, on, place: proposal.place, step: null, question: null, work, why });
  }
  const id = stepId(proposal.step);
  const step = id === null ? null : eyes.step(id);
  if (step === null) return refuse("step_unknown");
  const served = eyes.questions(step.id);
  if (served.some((one) => one === proposal.question)) return refuseOf("step_held", [step.id]);
  const read = questionsJudged(eyes, [proposal.question], served);
  if (!read.ok) return read;
  if (step.place === "project") return refuse("seen_apart");
  const [question] = read.value;
  if (question === undefined) return refuse("question_unknown");
  if (step.place === "team" && limitedTo(eyes.state, eyes.ctx, question) !== null) return refuse("seen_apart");
  if (why === null) return refuse("text_malformed");
  return accept({ bundle: question, on: [question], place: null, step: step.id, question, work: null, why });
}

/** The hidden project the call's run is over, `null` for any other. An id that names no project hides one. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function hiddenRun(state: StepsState, ctx: CallContext): Id<string> | null {
  const context = ctx.run?.context;
  if (context?.kind !== "project") return null;
  return (state.given.hidden(context.item)?.hidden ?? true) ? context.item : null;
}

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function proposeRun(
  state: StepsState,
  ctx: CallContext,
  args: Proposed<C.StepProposal>,
): Answer<ProposalHeld, C.StepUnknown | PositionCode | QuestionRefused | C.TextMalformed | C.StepHeld> {
  return state.transact(ctx, (tx) => {
    const read = judged(new Eyes(state, ctx), args.proposal);
    if (!read.ok) return read;
    const { bundle, on, place, step, question, work, why } = read.value;
    const hidden = hiddenRun(state, ctx);
    const standsOn = new Set<string>(hidden === null ? on : [...on, hidden]);
    const proposal = newProposalId(state.given.work);
    const where = place === null ? null : canonicalJson(plain(place));
    const machine = ctx.class === "interface" ? 0 : 1;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (proposal, bundle, request, propose, place, step, question, by_actor, machine, stands_on, at, gone) VALUES (${proposal}, ${bundle}, ${args.request}, ${args.proposal.propose}, ${where}, ${step}, ${question}, ${ctx.caller}, ${machine}, ${standsOn.size}, ${state.instant()}, 0)`,
    );
    for (const named of standsOn)
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL_ON} (proposal, named, hides) VALUES (${proposal}, ${named}, ${named === hidden ? 1 : 0})`,
      );
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL_WORDS} (proposal, bundle, work, why) VALUES (${proposal}, ${bundle}, ${work}, ${why})`,
    );
    // What a member proposes is work of theirs on the question, whoever raised it.
    const placed = place?.on === "questions" ? place.questions : [];
    for (const one of machine === 1 ? [] : question === null ? placed : [question])
      questionWorkedOn(state.given.inquiries, tx, one);
    return accept({ proposal });
  });
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly over: "question" | "project"; readonly id: string },
): Answer<
  { readonly request: string },
  "not_a_session" | "capability_missing" | PositionCode | "question_unknown" | "question_divided" | ForeignCode
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (args.over === "project") {
    const position = positionRefused(state, ctx, args.id);
    if (position !== null) return refuse(position);
  } else {
    const read = questionOf(state.given.inquiries, ctx, args.id);
    if (!read.ok) return refuse("question_unknown");
    if (read.value.state === "divided") return refuse("question_divided");
  }
  const { over, id } = args;
  const asked = await askForWork(state.given.work, ctx, STEP_WORK, { over, id }, id as Id<string>);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

/** Whether the call may see all a proposal names, and, while no member has taken it up, the hidden project its run was
 *  over: that it was set aside there is told there alone, after that too. One that stood on something purged is seen by
 *  nobody, until it goes too. */
function seesProposal(eyes: Eyes, row: Row, isAside = false): boolean {
  if (eyes.ctx.class === "stranger") return false;
  const on = eyes.state.rows(sql`SELECT * FROM ${PROPOSAL_ON} WHERE proposal = ${textOrNull(row.proposal)}`);
  if (on.length < Number(row.stands_on)) return false;
  const hidden = on.find((one) => bit(one.hides));
  if (hidden !== undefined && (isAside || row.uptake === null) && !seesProject(eyes.ctx, String(hidden.named)))
    return false;
  return seesNamed(eyes, proposalOf({ ...row, work: "", why: "", reason: null }).content);
}
/** What a proposal names, or an edit of one, without a word of it. */
export type StepNamed =
  | Pick<Extract<C.StepProposal, { readonly propose: "step" }>, "propose" | "place">
  | Pick<Extract<C.StepProposal, { readonly propose: "refer" }>, "propose" | "step" | "question">;
const namedIn = (content: C.StepProposal): StepNamed =>
  content.propose === "step"
    ? { propose: "step", place: content.place }
    : { propose: "refer", step: content.step, question: content.question };
/** Whether the call may see all of that. */
export function seesNamed(eyes: Eyes, named: StepNamed): boolean {
  if (named.propose === "refer") return eyes.step(named.step) !== null && eyes.thing(named.question);
  const { place } = named;
  if (place.on === "project") return seesProject(eyes.ctx, place.project);
  return place.on === "team" || place.questions.every((question) => eyes.thing(question));
}

/** Whether a member set one aside, or took it up, and when. */
type Decided = Omit<SetAside, "reason">;
/** A proposal as its rows hold it, or as a call is told it. */
export type Proposal = {
  readonly proposal: WorkProposalId;
  readonly content: C.StepProposal;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly asideBy: Decided | null;
  readonly takenBy: Decided | null;
  /** Why it was set aside. */
  readonly reason: string | null;
  readonly uptake: string | null;
  /** Which of its words the member who took it up made theirs, as its row has it. */
  readonly theirs: string | null;
  /** What it names as they took it up in words of theirs, `null` where they took it as it was. */
  readonly made: StepNamed | null;
};
/** From a row of a proposal with its words. */
export function proposalOf(row: Row): Proposal {
  const decidedOf = (by: unknown, at: unknown): Decided | null =>
    by === null ? null : { by: String(by) as Actor, at: String(at) as Instant };
  const uptake = textOrNull(row.uptake);
  const decided = decidedOf(row.decided_by, row.decided_at);
  const why = String(row.why);
  return {
    proposal: String(row.proposal) as WorkProposalId,
    content:
      row.place === null
        ? { propose: "refer", step: String(row.step), question: String(row.question), why }
        : { propose: "step", work: String(row.work), place: json(row.place), why },
    by: String(row.by_actor) as Actor,
    machine: bit(row.machine),
    at: String(row.at) as Instant,
    asideBy: uptake === null ? decided : decidedOf(row.aside_by, row.aside_at),
    takenBy: uptake === null ? null : decided,
    reason: textOrNull(row.reason),
    uptake,
    theirs: textOrNull(row.theirs),
    made: row.made === null ? null : json(row.made),
  };
}

/** A proposal in any state that the call sees, as it is told it, with its row. */
export function proposalSeen(eyes: Eyes, proposal: string): { readonly row: Row; readonly told: Proposal } | null {
  const row = eyes.state.row(
    sql`SELECT p.*, w.work, w.why, w.reason FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.proposal = ${proposal} AND p.gone = 0`,
  );
  if (row === null || !seesProposal(eyes, row)) return null;
  const told = tellingTo(eyes)(proposalOf(row));
  return told === null ? null : { row, told };
}
/** One that the call may take up, set aside or not. */
const untakenSeen = (eyes: Eyes, proposal: string): ReturnType<typeof proposalSeen> => {
  const seen = proposalSeen(eyes, proposal);
  return seen !== null && seen.told.uptake === null ? seen : null;
};

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export async function openRun(
  state: StepsState,
  ctx: CallContext,
  args: ProposalsAsked & { readonly question: string | null },
): Answer<readonly OpenProposal<C.StepProposal>[], "question_unknown"> {
  const { question, aside = false } = args;
  const about = args.about == null ? null : JSON.stringify(args.about);
  if (question !== null && !questionOf(state.given.inquiries, ctx, question).ok) return refuse("question_unknown");
  const eyes = new Eyes(state, ctx);
  const tells = tellingTo(eyes);
  // One that the call isn't told of, taken for a place, is as one never held; one whose words went is a place still for
  // whoever would be told it, and for nobody else, to whom the id would else begin to say something then.
  // Its step is judged as one that has words, since one of no words would be told to everybody.
  // canon:m3nb22 — A count is a disclosure
  const last = args.after === null ? null : state.row(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${args.after}`);
  const isPlace = (row: Row) =>
    seesProposal(eyes, row) && tells(proposalOf({ ...row, work: "any", why: "", reason: null })) !== null;
  const after = last !== null && isPlace(last) ? last : null;
  const most = limitOf(args.limit, STEPS_PAGE_MAX);
  const found: OpenProposal<C.StepProposal>[] = [];
  const rows = state.rows(
    sql`SELECT p.*, w.work, w.why, w.reason FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE iif(${aside ? 1 : 0}, p.aside_at IS NOT NULL OR (p.decided_at IS NOT NULL AND p.uptake IS NULL), p.decided_at IS NULL) AND p.gone = 0 AND p.n > ${Number(after?.n ?? 0)} AND (${args.request} IS NULL OR p.request = ${args.request}) AND (${question} IS NULL OR EXISTS (SELECT 1 FROM ${PROPOSAL_ON} o WHERE o.proposal = p.proposal AND o.named = ${question})) AND (${about} IS NULL OR EXISTS (SELECT 1 FROM ${PROPOSAL_ON} o WHERE o.proposal = p.proposal AND o.named IN (SELECT value FROM json_each(${about})))) ORDER BY p.n`,
  );
  for (const row of rows) {
    if (found.length === most) break;
    const one = seesProposal(eyes, row, aside) ? tells(proposalOf(row)) : null;
    if (one === null) continue;
    const { proposal: id, content: proposal, by, machine, at, asideBy, takenBy, reason } = one;
    found.push({
      ...{ id, request: textOrNull<WorkRequestId>(row.request), proposal, by, machine, at },
      ...(aside && asideBy !== null && { aside: { ...asideBy, reason } }),
      ...(aside && takenBy !== null && { taken: takenBy }),
    });
  }
  return accept(found);
}

type AcceptRefused = ActRefused | C.ProposalUnknown | QuestionRefused | C.TextMalformed | C.AlikeUnweighed;

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export async function acceptRun(
  state: StepsState,
  ctx: CallContext,
  args: Acceptance<C.StepProposal> & { readonly apart: readonly string[]; readonly project: string | null },
): Answer<{ readonly step: C.StepListed }, AcceptRefused> {
  const done = state.transact(ctx, (tx): Judged<C.StepId, AcceptRefused> => {
    const eyes = new Eyes(state, ctx);
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const seen = untakenSeen(eyes, args.proposal);
    if (seen === null) return refuse("proposal_unknown");
    const { row, told } = seen;
    const taken = judgeUptake(STEP_WORK, args.taken);
    if (!taken.ok) throw new TypeError(`steps: a proposed step was not to be taken up so (${taken.code})`);
    // What a member takes up is what they were told, so words that they weren't never become theirs.
    const content = taken.value.uptake === "as_proposed" ? told.content : taken.value.content;
    if (!parseProposal(content) || content.propose !== row.propose) return refuse("arguments_malformed");
    const { uptake } = taken.value;
    const step = takeUp(eyes, tx, content, { ...args, machine: bit(row.machine), uptake });
    if (!step.ok) return step;
    // Its words are cleared, and held, as those of the project the step was placed in are.
    const bundle = stepNow(state, step.value).bundle ?? textOrNull(row.bundle);
    const { proposal } = args;
    const theirs = theirsIn(proposalOf(row).content, told.content, content);
    const made = uptake === "as_proposed" ? null : canonicalJson(plain(namedIn(content)));
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = decided_by, aside_at = decided_at, decided_by = ${ctx.caller}, decided_at = ${state.instant()}, uptake = ${uptake}, theirs = ${theirs}, made = ${made}, became = ${step.value}, bundle = ${bundle} WHERE proposal = ${proposal}`,
    );
    runIn(tx, sql`UPDATE ${PROPOSAL_WORDS} SET bundle = ${bundle} WHERE proposal = ${proposal}`);
    return step;
  });
  return done.ok ? accept({ step: await listedOf(state, ctx, done.value) }) : done;
}

type Taking = {
  readonly apart: readonly string[];
  readonly project: string | null;
  readonly machine: boolean;
  readonly uptake: Acceptance<C.StepProposal>["taken"]["uptake"];
};
function takeUp(
  eyes: Eyes,
  tx: Transaction,
  content: C.StepProposal,
  { apart, project, machine, uptake }: Taking,
): Judged<C.StepId, AcceptRefused> {
  if (content.propose === "refer") {
    const step = actedOn(eyes, content.step);
    return step.ok ? referIn(eyes, tx, step.value, content.question) : step;
  }
  const { work, place } = content;
  const planned = planIn(eyes, tx, {
    work,
    place,
    project,
    day: null,
    apart,
    start: false,
    proposed: { machine, taken: uptake },
  });
  if (!planned.ok && planned.code === "day_malformed") throw new TypeError("steps: a day was refused that none gave");
  return planned as Judged<C.StepId, AcceptRefused>;
}

export async function declineRun(
  state: StepsState,
  ctx: CallContext,
  args: SettingAside,
): Answer<ProposalSetAside, "not_a_session" | "capability_missing" | C.ProposalUnknown> {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const seen = untakenSeen(new Eyes(state, ctx), args.proposal);
    if (seen === null || seen.told.asideBy !== null) return refuse("proposal_unknown");
    const at = state.instant();
    const { proposal, reason } = args;
    runIn(tx, sql`UPDATE ${PROPOSAL} SET decided_by = ${ctx.caller}, decided_at = ${at} WHERE proposal = ${proposal}`);
    runIn(tx, sql`UPDATE ${PROPOSAL_WORDS} SET reason = ${reason} WHERE proposal = ${proposal}`);
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}
