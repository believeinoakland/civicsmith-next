// The hypotheses proposed and kept apart. `proposalFor` is the only way to one for a call, and says how it stands for
// it; `BECOMES` says what each act makes of it.
import type { Id, Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  judgeUptake,
  newProposalId,
  parseWorkProposalId,
  type SetAside,
  type Uptake,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import { type QuestionId, questionOf, questionWorkedOn } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import {
  ABOUT_MAX,
  type ArgsOf,
  FALSE_ALARMS_MAX,
  HYPOTHESIS_WORK,
  TEXT_MAX,
  UNDERSTANDING_PAGE_MAX,
} from "./declare.ts";
import { asideOf } from "./free-words.ts";
import {
  given,
  holdIn,
  hypothesisFor,
  isLeft,
  personsUnsaid,
  questionRefused,
  reread,
  statedJudged,
} from "./hypotheses.ts";
import { Look, matterOf, mattersOf, type NamedAs, namedBy, writeNamed } from "./named.ts";
import { actRefused, keptTo, positionRefused, projectOpen, runIn, State } from "./state.ts";
import { OFFERED, type ProposalTables, RUN, TAKEN } from "./tables.ts";
import { wordingJudged } from "./texts.ts";
import { accept, fact, limitOf, must, overBound, partsOf, refuse, textJudged, textOrNull } from "./values.ts";

// ---- one proposal, for one call ----

/** One thing decided of a proposal, for one side. */
export type Decided = {
  readonly n: number;
  readonly did: "taken_up" | "set_aside";
  readonly side: string | null;
  /** It opened the proposal to whoever sees the question, for good. */
  readonly forTeam: boolean;
  readonly uptake: "as_proposed" | "edited" | "own_words" | null;
  readonly hypothesis: C.HypothesisId | null;
  readonly by: Actor;
  readonly at: Instant;
};
/** A proposal as it is held, which the call may see. */
export type ProposalSeen = {
  readonly id: WorkProposalId;
  /** The tables it stands in: those that travel once a member took it up. */
  readonly tables: ProposalTables;
  readonly request: WorkRequestId | null;
  readonly question: QuestionId;
  /** The project it is kept to whenever that is hidden. */
  readonly project: string | null;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly falseAlarms: string | null;
  readonly kind: C.HypothesisKind;
  readonly named: readonly NamedAs[];
  /** The project it is kept to because that is hidden now, `null` too once it was opened to the team. */
  readonly keptTo: string | null;
  /** What was decided of it, of what the call may see, oldest first. */
  readonly decided: readonly Decided[];
  /** Its texts by their parts, as far as the call is told them (`tellingTo`); `null` once they were expunged, from the moment
   *  a document it names is gone, and once the same words were expunged from what was taken up from it. */
  readonly words: ReadonlyMap<string, string> | null;
  /** How it stands, as far as the call may see: `open`, a member may take it up or set it aside; `aside`, one set it
   *  aside, and one may still take it up; `closed`, it was taken up, or its words are gone. */
  readonly stands: "open" | "aside" | "closed";
};

/** Whether the call may see a proposal, and how it stands for it: its question; the project it is kept to while that is
 *  hidden, unless it was opened to the team; everything it names or was worked out from; and, of an AI's own words, all
 *  that its run had read. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export function proposalFor(look: Look, asked: unknown): ProposalSeen | null {
  const id = parseWorkProposalId(asked);
  if (!id.ok) return null;
  for (const tables of [TAKEN, OFFERED]) {
    const [row] = look.state.rows(sql`SELECT * FROM ${tables.proposal} WHERE proposal = ${id.value}`);
    if (row !== undefined) return proposalIn(look, tables, row);
  }
  return null;
}
export function proposalIn(look: Look, tables: ProposalTables, row: Row): ProposalSeen | null {
  const { ctx, state } = look;
  if (!questionOf(state.given.inquiries, ctx, row.question).ok) return null;
  const id = String(row.proposal) as WorkProposalId;
  const project = textOrNull(row.project);
  const all = state.rows(sql`SELECT * FROM ${tables.decided} WHERE proposal = ${id} ORDER BY n`).map(decidedIn);
  const isOpened = all.some(({ forTeam }) => forTeam);
  if (!isOpened && !projectOpen(state, ctx, project)) return null;
  const named = namedBy(state, tables.named, id);
  if (!named.every((one) => look.sees(one))) return null;
  const decided = all.filter(({ forTeam, side }) => forTeam || projectOpen(state, ctx, side));
  const at = String(row.at) as Instant;
  const held = state.rows(sql`SELECT part, words FROM ${tables.words} WHERE owner = ${id}`);
  const words = new Map(held.map((one) => [String(one.part), String(one.words)]));
  const by = String(row.by_actor) as Actor;
  const machine = Number(row.machine) === 1;
  const told = look.tells({ by, machine, at, words, decided: machine ? decided.filter(isSaid(look)) : decided });
  if (told === null) return null;
  const isTold = words.has("statement") && !look.withholds(at, named) && !isLeft(state, id);
  return {
    id,
    tables,
    request: textOrNull(row.request) as WorkRequestId | null,
    question: String(row.question) as QuestionId,
    project,
    by,
    machine,
    at,
    falseAlarms: textOrNull(row.false_alarms),
    kind: String(row.kind) as C.HypothesisKind,
    named,
    keptTo: isOpened ? null : keptTo(state, project),
    decided,
    words: isTold ? told : null,
    stands: isTold ? standsBy(decided) : "closed",
  };
}
/** Whether what a member made theirs by a decision is said to the call where they said it: whoever takes one up in an edit
 *  may name more there than it named, which the call may not see, or which is gone with every word on it. */
const isSaid =
  (look: Look) =>
  ({ did, hypothesis, uptake }: Decided): boolean => {
    if (did !== "taken_up") return true;
    const held = hypothesisFor(look, hypothesis);
    if (held === null) return false;
    return (
      uptake === "as_proposed" || !held.acts.some((act) => act.did === "held" && look.withholds(act.at, held.named))
    );
  };
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function standsBy(decided: readonly Decided[]): ProposalSeen["stands"] {
  if (decided.length === 0) return "open";
  return decided.some(({ did }) => did === "taken_up") ? "closed" : "aside";
}
export const decidedIn = (row: Row): Decided => ({
  n: Number(row.n),
  did: String(row.did) as Decided["did"],
  side: textOrNull(row.side),
  forTeam: Number(row.for_team) === 1,
  uptake: textOrNull(row.uptake) as Decided["uptake"],
  hypothesis: textOrNull(row.hypothesis) as C.HypothesisId | null,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});

/** A proposal as it is shown; `null` once its words were expunged. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function proposedIn(look: Look, seen: ProposalSeen): C.HypothesisProposed | null {
  const { named, project, words } = seen;
  if (words === null) return null;
  // A run says its project itself, so the assistant named none; nor is one told of that the call may not learn of.
  const isNamed = !seen.machine && project !== null && projectOpen(look.state, look.ctx, project);
  return {
    id: seen.id,
    request: seen.request,
    proposal: {
      question: seen.question,
      project: isNamed ? project : null,
      kind: seen.kind,
      statement: words.get("statement") ?? "",
      ...mattersOf(named),
      how: words.get("how") ?? "",
      from: named.flatMap((one, place) =>
        one.role === "worked_out_from"
          ? [{ matter: matterOf(one), contributes: words.get(`contributes/${place}`) ?? "" }]
          : [],
      ),
    },
    by: seen.by,
    machine: seen.machine,
    at: seen.at,
    falseAlarms: seen.falseAlarms,
    keptTo: seen.keptTo as Id<string> | null,
  };
}
/** What became of a proposal that the call sees was set aside: who did it, when and why, and who took it up, where the
 *  call may learn that somebody did; or `null` for one it doesn't see set aside. */
function asideIn({ decided, words }: ProposalSeen): Pick<C.HypothesisProposed, "aside" | "taken"> | null {
  const set = decided.find(({ did }) => did === "set_aside");
  if (set === undefined) return null;
  const aside: SetAside = { by: set.by, at: set.at, reason: words?.get(asideOf(set.n)) ?? null };
  const taken = decided.find(({ did }) => did === "taken_up");
  return { aside, ...(taken === undefined ? {} : { taken: { by: taken.by, at: taken.at } }) };
}

// ---- proposing ----

/** Takes the reader of what was measured, for the package that runs the assistant. */
export const registerFalseAlarms: typeof C.registerFalseAlarms = (handle, reader) => {
  const state = State.of(handle);
  if (state.falseAlarms !== null) return refuse("false_alarms_registered");
  state.falseAlarms = reader;
  return accept(true);
};
/** The share of false alarms measured for the AI of a call, or `null` where nothing of its may be held. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
function measured(state: State, ctx: CallContext): string | null {
  const share = ctx.run === null ? null : (state.falseAlarms?.(ctx.run.id) ?? null);
  const parts = share === null ? null : partsOf(share);
  return parts !== null && parts <= (partsOf(FALSE_ALARMS_MAX) as bigint) ? share : null;
}

export async function proposeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.proposeHypothesis>) {
  const { proposal, request } = args;
  const isMachine = ctx.class === "assistant";
  // canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
  if (isMachine && (proposal.project !== null || proposal.from.length === 0)) return refuse("arguments_malformed");
  return state.act(ctx, (tx) => {
    const falseAlarms = isMachine ? measured(state, ctx) : null;
    if (isMachine && falseAlarms === null) return refuse("unmeasured");
    const position = positionRefused(state, ctx, proposal.project);
    if (position !== null) return refuse(position);
    const question = questionRefused(state, ctx, proposal.question);
    if (question !== null) return question;
    const { from } = proposal;
    if (from.length > ABOUT_MAX) return refuse("about_over", { facts: overBound(from.length, ABOUT_MAX) });
    const statement = { words: proposal.statement, drafted: null };
    const inputs = from.map(({ matter }) => matter);
    const stated = statedJudged(new Look(state, ctx), { ...proposal, statement }, inputs);
    if (!stated.ok) return stated;
    // An AI may give no reason: if none could, a text left out would show that something is hidden.
    const judgedBeside = (words: string, most: number, field: string) =>
      isMachine && words === "" ? accept(words) : textJudged(words, most, field);
    const how = judgedBeside(proposal.how, TEXT_MAX.statement, "how");
    if (!how.ok) return how;
    const { named } = stated.value;
    const words: [part: string, words: string][] = [
      ["statement", stated.value.statement.words],
      ["how", how.value],
    ];
    for (const [i, { contributes }] of from.entries()) {
      const judged = judgedBeside(contributes, TEXT_MAX.reason, "contributes");
      if (!judged.ok) {
        const place = given(proposal).length + i;
        return refuse("text_malformed", { facts: [...judged.facts, fact("place", place)] });
      }
      words.push([`contributes/${named.length - from.length + i}`, judged.value]);
    }

    const id = newProposalId(state.given.work);
    const about = proposal.question;
    const run = ctx.run?.context;
    const project = isMachine ? (run?.kind === "project" ? run.item : null) : proposal.project;
    runIn(
      tx,
      sql`INSERT INTO ${OFFERED.proposal} (proposal, request, question, project, by_actor, machine, at, false_alarms, kind) VALUES (${id}, ${request}, ${about}, ${project}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${state.instant()}, ${falseAlarms}, ${proposal.kind})`,
    );
    for (const [part, text] of words) if (text !== "") writeWords(tx, OFFERED, id, part, text, about);
    writeNamed(state, tx, OFFERED.named, id, about, named);
    if (isMachine && ctx.run !== null)
      runIn(tx, sql`INSERT INTO ${RUN} (proposal, question, run) VALUES (${id}, ${about}, ${ctx.run.id})`);
    // What a member proposes is work of theirs on the question, whoever raised it.
    if (!isMachine) questionWorkedOn(state.given.inquiries, tx, about);
    return accept({ proposal: id });
  });
}
const writeWords = (tx: Transaction, to: ProposalTables, owner: string, part: string, words: string, bundle: string) =>
  runIn(tx, sql`INSERT INTO ${to.words} (owner, part, words, bundle) VALUES (${owner}, ${part}, ${words}, ${bundle})`);

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.askForHypotheses>) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { question } = args;
  const held = questionRefused(state, ctx, question);
  if (held !== null) return held;
  const asked = await askForWork(state.given.work, ctx, HYPOTHESIS_WORK, { question }, question as QuestionId);
  return asked.ok ? accept({ request: asked.value.request as string }) : (asked as Refused<ForeignCode>);
}

// ---- reads ----

const BATCH = 100;
/** Every proposal of a question, or of any, oldest first, after a place: in whichever tables it stands, since one that
 *  a hidden project took up is still open to the rest. */
function batchAfter(state: State, question: string | null, [at, id]: readonly [string, string]) {
  const { proposal: taken } = TAKEN;
  const { proposal: offered } = OFFERED;
  return state.rows(
    question === null
      ? sql`SELECT 1 AS is_taken, * FROM ${taken} WHERE (at, proposal) > (${at}, ${id}) UNION ALL SELECT 0 AS is_taken, * FROM ${offered} WHERE (at, proposal) > (${at}, ${id}) ORDER BY at, proposal LIMIT ${BATCH}`
      : sql`SELECT 1 AS is_taken, * FROM ${taken} WHERE question = ${question} AND (at, proposal) > (${at}, ${id}) UNION ALL SELECT 0 AS is_taken, * FROM ${offered} WHERE question = ${question} AND (at, proposal) > (${at}, ${id}) ORDER BY at, proposal LIMIT ${BATCH}`,
  );
}
type Place = readonly [at: string, proposal: string];
const PROPOSALS_START: Place = ["", ""];
/** The proposals of a question, or of any, that the call may see, oldest first, after a place. */
function* seenAfter(look: Look, question: string | null, from: Place = PROPOSALS_START): Generator<ProposalSeen> {
  for (let after = from; ; ) {
    const rows = batchAfter(look.state, question, after);
    for (const row of rows) {
      after = [String(row.at), String(row.proposal)];
      const seen = proposalIn(look, Number(row.is_taken) === 1 ? TAKEN : OFFERED, row);
      if (seen !== null) yield seen;
    }
    if (rows.length < BATCH) return;
  }
}
/** Those of them that are open to the call. */
export function* openAfter(...asked: Parameters<typeof seenAfter>): Generator<ProposalSeen> {
  for (const seen of seenAfter(...asked)) if (seen.stands === "open") yield seen;
}
/** A page is filled past the proposals the call may not see, so that its length tells of none. */
// canon:m3nb22 — A count is a disclosure
export async function openRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.openHypothesisProposals>) {
  const { question, request, aside = false, about = null } = args;
  if (question !== null && !questionOf(state.given.inquiries, ctx, question).ok) return refuse("question_unknown");
  const look = new Look(state, ctx);
  let from = PROPOSALS_START;
  if (args.after !== null) {
    // One the call may not see is no place in what it was given, as one that nobody holds.
    const last = proposalFor(look, args.after);
    if (last === null) return refuse("arguments_malformed");
    from = [last.at, last.id];
  }
  const limit = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  // Of a project the call may not learn of it finds nothing, though the proposal is opened to it.
  const isAbout = ({ question: on, project }: ProposalSeen): boolean =>
    about === null ||
    about.includes(on) ||
    (project !== null && about.includes(project) && projectOpen(state, ctx, project));
  const found: C.HypothesisProposed[] = [];
  for (const seen of aside ? seenAfter(look, question, from) : openAfter(look, question, from)) {
    if ((request !== null && seen.request !== request) || !isAbout(seen)) continue;
    const became = aside ? asideIn(seen) : {};
    const shown = became === null ? null : proposedIn(look, seen);
    if (shown !== null && found.push({ ...shown, ...became }) === limit) break;
  }
  return accept(found);
}

export async function readProposalRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.readHypothesisProposal>) {
  const look = new Look(state, ctx);
  const seen = proposalFor(look, args.proposal);
  if (seen === null) return refuse("proposal_unknown");
  return accept({
    proposed: proposedIn(look, seen),
    decided: seen.decided.map((one): C.ProposalDecided => {
      const { at, by } = one;
      if (one.did === "set_aside")
        return {
          did: "set_aside",
          aside: { proposal: seen.id, by, at, reason: seen.words?.get(asideOf(one.n)) ?? null },
        };
      const isSeen = hypothesisFor(look, one.hypothesis) !== null;
      return {
        did: "taken_up",
        taken: one.uptake ?? "as_proposed",
        hypothesis: isSeen ? one.hypothesis : null,
        by,
        at,
      };
    }),
  });
}

// ---- what becomes of one ----

type Deciding = "take_up" | "take_up_for_team" | "set_aside";
type RefusedOf = { take_up: "proposal_kept"; take_up_for_team: "proposal_not_kept"; set_aside: never };
type Becomes =
  | {
      /** To whom the decision is told: to everybody; or, while the project is hidden, to whoever sees the thinking of the
       *  one named in the act, or of the one the proposal is kept to. */
      readonly side: "everybody" | "the one named" | "its own";
      /** The refusal of an act that names another project than the one the proposal is kept to, or none. */
      readonly elsewhere?: "proposal_kept";
      /** The proposal is everybody's from then on. */
      readonly opens?: true;
    }
  | { readonly refused: "proposal_not_kept" };
/** What becomes of a proposal that is open to the call, or set aside and taken up by it, by whether it is kept to a
 *  hidden project now: the table in `contract.ts`. One that is neither, for whichever reason, is unknown to every act.
 *  */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:wtjztg — The evidence stays shared, with named exceptions
const BECOMES: Readonly<Record<"the team's" | "kept", Readonly<Record<Deciding, Becomes>>>> = {
  "the team's": {
    take_up: { side: "the one named" },
    take_up_for_team: { refused: "proposal_not_kept" },
    set_aside: { side: "everybody" },
  },
  kept: {
    take_up: { side: "the one named", elsewhere: "proposal_kept" },
    take_up_for_team: { side: "everybody", opens: true },
    set_aside: { side: "its own" },
  },
};
type Decidable = { readonly seen: ProposalSeen; readonly side: string | null; readonly opens: boolean };
/** Whether the call may do this with a proposal, for the project it names, and for whom it is then decided. */
function decidable<A extends Deciding>(
  look: Look,
  asked: unknown,
  act: A,
  project: string | null,
): Outcome<Decidable, C.ProposalUnknown | RefusedOf[A]> {
  const seen = proposalFor(look, asked);
  if (seen === null || !(seen.stands === "open" || (seen.stands === "aside" && act !== "set_aside")))
    return refuse("proposal_unknown");
  const to = BECOMES[seen.keptTo === null ? "the team's" : "kept"][act];
  if ("refused" in to) return refuse(to.refused as RefusedOf[A]);
  if (to.elsewhere !== undefined && project !== seen.keptTo) return refuse(to.elsewhere as RefusedOf[A]);
  const side = { everybody: null, "the one named": project, "its own": seen.keptTo }[to.side];
  return accept({ seen, side, opens: to.opens === true });
}
/** Writes what was decided, where the proposal stands. */
function decide(
  tx: Transaction,
  tables: ProposalTables,
  { opens, seen, side }: Decidable,
  by: Actor,
  at: Instant,
  did:
    | { readonly uptake: Uptake<never>["uptake"]; readonly hypothesis: C.HypothesisId }
    | { readonly reason: string | null },
): void {
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n) + 1, 0) AS n FROM ${tables.decided} WHERE proposal = ${seen.id}`);
  const n = Number(last?.n);
  const taken = "uptake" in did ? did : null;
  const reason = "reason" in did ? did.reason : null;
  runIn(
    tx,
    sql`INSERT INTO ${tables.decided} (proposal, n, question, did, side, for_team, uptake, hypothesis, by_actor, at) VALUES (${seen.id}, ${n}, ${seen.question}, ${taken === null ? "set_aside" : "taken_up"}, ${side}, ${opens ? 1 : 0}, ${taken?.uptake ?? null}, ${taken?.hypothesis ?? null}, ${by}, ${at})`,
  );
  if (reason !== null) writeWords(tx, tables, seen.id, asideOf(n), reason, seen.question);
}
/** Moves a proposal, with all that is held of it: into the tables that travel at its first taking up, and out of them
 *  once all that was taken up from it went with the projects it was for. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function moveProposal(tx: Transaction, id: string, from: ProposalTables, to: ProposalTables): void {
  runIn(tx, sql`INSERT INTO ${to.proposal} SELECT * FROM ${from.proposal} WHERE proposal = ${id}`);
  runIn(tx, sql`INSERT INTO ${to.words} SELECT * FROM ${from.words} WHERE owner = ${id}`);
  runIn(tx, sql`INSERT INTO ${to.named} SELECT * FROM ${from.named} WHERE owner = ${id}`);
  runIn(tx, sql`INSERT INTO ${to.decided} SELECT * FROM ${from.decided} WHERE proposal = ${id}`);
  runIn(tx, sql`DELETE FROM ${from.proposal} WHERE proposal = ${id}`);
  runIn(tx, sql`DELETE FROM ${from.words} WHERE owner = ${id}`);
  runIn(tx, sql`DELETE FROM ${from.named} WHERE owner = ${id}`);
  runIn(tx, sql`DELETE FROM ${from.decided} WHERE proposal = ${id}`);
}

/** Takes a proposal up as the member's own. `refused` says why the call may not make the act at all. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
async function takeUp<A extends "take_up" | "take_up_for_team", K extends string>(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.takeUpHypothesisForTeam> | ArgsOf<typeof C.takeUpHypothesis>,
  act: A,
  refused: () => K | null,
) {
  const project = "project" in args ? args.project : null;
  const judge = () => {
    const not = refused();
    if (not !== null) return refuse(not);
    const look = new Look(state, ctx);
    const to = decidable(look, args.proposal, act, project);
    if (!to.ok) return to;
    const { seen } = to.value;
    if (questionRefused(state, ctx, seen.question) !== null) return refuse("question_divided");
    // It vouches for nothing, so no uptake is refused.
    must(judgeUptake(HYPOTHESIS_WORK, args.taken as Uptake<C.HypothesisProposal>), "how a hypothesis is taken up");
    const taken: C.HypothesisTaken =
      args.taken.uptake === "as_proposed"
        ? { kind: seen.kind, statement: seen.words?.get("statement") ?? "", ...mattersOf(seen.named) }
        : args.taken.content;
    const stated = statedJudged(look, { ...taken, statement: { words: taken.statement, drafted: null } });
    if (!stated.ok) return stated;
    const why = wordingJudged("reason" in args ? args.reason : null, TEXT_MAX.reason, "reason");
    return why.ok ? accept({ to: to.value, stated: stated.value, why: why.value }) : why;
  };
  const first = judge();
  if (!first.ok) return first;
  const persons = await personsUnsaid(state, ctx, first.value.stated, args.acknowledged);
  if (persons !== null) return persons;
  return state.act(ctx, (tx) => {
    const now = judge();
    if (!now.ok) return now;
    const { stated, to, why } = now.value;
    const { id, question, tables } = to.seen;
    const hypothesis = holdIn(state, tx, ctx, { question, project, stated, why, finding: null });
    if (tables === OFFERED) moveProposal(tx, id, OFFERED, TAKEN);
    decide(tx, TAKEN, to, ctx.caller, state.instant(), { uptake: args.taken.uptake, hypothesis });
    return accept({ hypothesis: reread(state, ctx, hypothesis) });
  });
}
export const takeUpRun = async (state: State, ctx: CallContext, args: ArgsOf<typeof C.takeUpHypothesis>) =>
  takeUp(state, ctx, args, "take_up", () => actRefused(state, ctx) ?? positionRefused(state, ctx, args.project));
export const takeUpForTeamRun = async (
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.takeUpHypothesisForTeam>,
) => takeUp(state, ctx, args, "take_up_for_team", () => actRefused(state, ctx));

export async function setAsideRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.setHypothesisAside>) {
  return state.act(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const to = decidable(new Look(state, ctx), args.proposal, "set_aside", null);
    if (!to.ok) return to;
    const { reason } = args;
    const at = state.instant();
    decide(tx, to.value.seen.tables, to.value, ctx.caller, at, { reason });
    return accept({ proposal: to.value.seen.id, by: ctx.caller, at, reason });
  });
}
