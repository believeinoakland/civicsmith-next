// What members suppose. A hypothesis is told by its acts: who held it, what it says, whether it stands. `hypothesisFor`
// is the only way to one for a call, and `holdIn` the only way one is made.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { personsNamedIn, type QuestionId, questionOf, questionWorkedOn } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { ABOUT_MAX, type ArgsOf, HYPOTHESIS_ID, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { Look, mattersEqual, mattersOf, type NamedAs, namedBy, type Role, writeNamed } from "./named.ts";
import { findingSeen, noticedNow, restsOf, writeFinding } from "./noticed.ts";
import {
  actRefused,
  type Kept,
  keptTo,
  type Part,
  positionRefused,
  projectOpen,
  runIn,
  State,
  writeAct,
} from "./state.ts";
import { ACT, DECIDED, HYPOTHESIS, LEFT, NAMED, PROPOSAL } from "./tables.ts";
import { type ActHeld, actIn, wordingJudged, writtenIn } from "./texts.ts";
import { accept, fact, limitOf, must, overBound, refuse, textOrNull } from "./values.ts";

// ---- one hypothesis, for one call ----

/** What a hypothesis said from one act on, with what it named. */
type Form = { readonly act: ActHeld; readonly named: readonly NamedAs[] };
/** A hypothesis as it is held, which the call may see. */
export type Held = {
  readonly n: number;
  readonly id: C.HypothesisId;
  readonly question: QuestionId;
  readonly project: string | null;
  readonly finding: string | null;
  /** All that was done on it, the first its holding. */
  readonly acts: readonly ActHeld[];
  /** Each form it had, oldest first; the last is what it says. */
  readonly forms: readonly Form[];
  /** What it was held from, by the instances of the finding. */
  readonly from: readonly NamedAs[];
  /** Everything that any form of it named. */
  readonly named: readonly NamedAs[];
  /** The proposal it was taken up from, or `null`. */
  readonly taken: Taken | null;
};
/** How a hypothesis was taken up, from which proposal, and whether that was the system's. */
type Taken = {
  readonly proposal: WorkProposalId;
  readonly uptake: "as_proposed" | "edited" | "own_words";
  readonly isMachine: boolean;
};
const SAYS: ReadonlySet<string> = new Set(["held", "revised"]);
const isMatter = ({ role }: NamedAs): boolean => role === "from" || role === "to" || role === "about";

export const standsNow = (held: Held): Form => {
  const form = held.forms.at(-1);
  if (form === undefined) throw new TypeError("understanding: a hypothesis was never held");
  return form;
};
export const stateOf = (held: Held): C.HypothesisState =>
  held.acts.some((act) => act.did === "withdrawn") ? "withdrawn" : "held";
const holderOf = (held: Held): Actor => (held.acts[0] as ActHeld).by;

/** Whether the call may see a hypothesis: its question; what is made in its project; and everything any form of it
 *  named (rule: what a thing names). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function hypothesisFor(look: Look, asked: unknown): Held | null {
  const id = parseId(HYPOTHESIS_ID, asked);
  if (!id.ok) return null;
  const [row] = look.state.rows(sql`SELECT * FROM ${HYPOTHESIS} WHERE hypothesis = ${id.value}`);
  return row === undefined ? null : heldIn(look, row);
}
export function heldIn(look: Look, row: Row): Held | null {
  const { ctx, state } = look;
  const project = textOrNull(row.project);
  if (!projectOpen(state, ctx, project) || !questionOf(state.given.inquiries, ctx, row.question).ok) return null;
  const id = String(row.hypothesis) as C.HypothesisId;
  const acts = state
    .rows(sql`SELECT * FROM ${ACT} WHERE hypothesis = ${id} AND did <> 'bearing' ORDER BY n`)
    .map(actIn);
  const by = new Map(acts.map((act) => [act, SAYS.has(act.did) ? namedBy(state, NAMED, act.act) : []] as const));
  const all = [...by.values()].flat();
  const named = all.filter(isMatter);
  if (!named.every((one) => look.sees(one))) return null;
  return {
    n: Number(row.n),
    id,
    question: String(row.question) as QuestionId,
    project,
    finding: textOrNull(row.finding),
    acts,
    forms: acts.filter(({ did }) => SAYS.has(did)).map((act) => ({ act, named: (by.get(act) ?? []).filter(isMatter) })),
    from: all.filter((one) => !isMatter(one)),
    named,
    taken: takenFrom(state, id),
  };
}
function takenFrom(state: State, id: C.HypothesisId): Taken | null {
  const [row] = state.rows(
    sql`SELECT d.proposal, d.uptake, p.machine FROM ${DECIDED} d JOIN ${PROPOSAL} p ON p.proposal = d.proposal WHERE d.hypothesis = ${id}`,
  );
  if (row === undefined) return null;
  return {
    proposal: String(row.proposal) as WorkProposalId,
    uptake: String(row.uptake) as Taken["uptake"],
    isMachine: Number(row.machine) === 1,
  };
}

/** Whether a text of a hypothesis is withheld, though its words are still held: a document it names is gone, or, of
 *  what it said as it was held, one that the proposal rested on whose very words those are; or those words were
 *  expunged from the proposal and are still to go from here. */
function isWithheld(look: Look, { named, taken }: Held, { at, did }: ActHeld, part: Part): boolean {
  if (look.withholds(at, named)) return true;
  if (part !== "statement" || did !== "held" || taken?.uptake !== "as_proposed") return false;
  return isLeft(look.state, taken.proposal) || look.withholds(at, namedBy(look.state, NAMED, taken.proposal));
}
/** Whether words that a proposal shares with what was taken up from it were expunged in one place and are still to go
 *  from another (`LEFT`). */
export const isLeft = (state: State, proposal: string): boolean =>
  state.rows(sql`SELECT proposal FROM ${LEFT} WHERE proposal = ${proposal}`).length > 0;
/** A text of one of a hypothesis' own acts, as it may be shown. */
export const writtenOf = (look: Look, held: Held, act: ActHeld, part: Part): C.Written | null =>
  writtenIn(look.state, act, part, isWithheld(look, held, act, part));
const statedBy = (look: Look, held: Held, { act, named }: Form) => ({
  kind: act.kind as C.HypothesisKind,
  statement: writtenOf(look, held, act, "statement") as C.Written,
  ...mattersOf(named),
});
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
export function shown(look: Look, held: Held): C.Hypothesis {
  const { state } = look;
  const { taken } = held;
  return {
    hypothesis: held.id,
    is: "hypothesis",
    question: held.question,
    by: holderOf(held),
    ...statedBy(look, held, standsNow(held)),
    state: stateOf(held),
    at: (held.acts[0] as ActHeld).at,
    changedAt: (held.acts.at(-1) as ActHeld).at,
    fromSystem: taken?.isMachine === true ? { proposal: taken.proposal, taken: taken.uptake } : null,
    fromFinding:
      held.finding !== null && findingSeen(look, held.finding, held.from, holderOf(held))
        ? (held.finding as C.NoticedKey)
        : null,
    keptTo: keptTo(state, held.project),
  };
}
/** A hypothesis just written, as whoever wrote it reads it. */
export const reread = (state: State, ctx: CallContext, id: C.HypothesisId): C.Hypothesis => {
  const look = new Look(state, ctx);
  const held = hypothesisFor(look, id);
  if (held === null) throw new TypeError("understanding: a hypothesis just written is not seen by who wrote it");
  return shown(look, held);
};

// ---- what is stated ----

/** What a member states of a hypothesis, judged fit to be held. */
export type Stated = {
  readonly kind: C.HypothesisKind;
  readonly statement: Kept;
  readonly named: readonly NamedAs[];
};
/** Names things given in their order, or says at which places what is given can't be named. */
export function namedAs(look: Look, given: readonly { readonly role: Role; readonly matter: C.MatterAsked }[]) {
  const named: NamedAs[] = [];
  const missing: number[] = [];
  given.forEach(({ role, matter }, place) => {
    const one = look.name(matter);
    if (one === null) missing.push(place);
    else named.push({ ...one, role });
  });
  if (missing.length > 0) return refuse("matter_unknown", { facts: missing.map((place) => fact("place", place)) });
  return accept(named);
}
/** The two joined, then what else it is about: the order in which each thing given has its place. */
export const given = (said: {
  readonly joins: C.Joined<C.MatterAsked> | null;
  readonly about: readonly C.MatterAsked[];
}): readonly { readonly role: Role; readonly matter: C.MatterAsked }[] => [
  ...(said.joins === null
    ? []
    : ([
        { role: "from", matter: said.joins.from },
        { role: "to", matter: said.joins.to },
      ] as const)),
  ...said.about.map((matter) => ({ role: "about", matter }) as const),
];
/** Judges what is stated of a hypothesis, but for the persons it names, which only waiting tells. `more` is named after
 *  what it is about, as what it was worked out from. */
export function statedJudged(
  look: Look,
  said: {
    readonly kind: C.HypothesisKind;
    readonly statement: C.Wording;
    readonly joins: C.Joined<C.MatterAsked> | null;
    readonly about: readonly C.MatterAsked[];
  },
  more: readonly C.MatterAsked[] = [],
) {
  if (said.about.length > ABOUT_MAX) return refuse("about_over", { facts: overBound(said.about.length, ABOUT_MAX) });
  if (said.kind !== "other" && said.joins === null) return refuse("ends_missing");
  const named = namedAs(look, [
    ...given(said),
    ...more.map((matter) => ({ role: "worked_out_from", matter }) as const),
  ]);
  if (!named.ok) return named;
  const [from, to] = named.value;
  if (said.kind !== "other" && mattersEqual(from as NamedAs, to as NamedAs)) return refuse("ends_missing");
  const statement = wordingJudged(said.statement, TEXT_MAX.statement, "statement");
  if (!statement.ok) return statement;
  // The same thing given twice is about it once.
  const things = named.value.filter(
    (one, i) =>
      one.role !== "about" || !named.value.slice(0, i).some((two) => two.role === "about" && mattersEqual(one, two)),
  );
  return accept<Stated>({ kind: said.kind, statement: statement.value as Kept, named: things });
}
/** Whether what is said names a person in no public role whom the member has not said they mean to. It waits, so it is
 *  asked before the act's transaction. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export async function personsUnsaid(
  state: State,
  ctx: CallContext,
  { statement, named }: Stated,
  acknowledged: readonly string[],
) {
  const subjects = named.flatMap(({ held, record }) => (held === "entity" ? [{ entity: record }] : []));
  const { persons } = await personsNamedIn(state.given.inquiries, ctx, statement.words, subjects);
  const unsaid = persons.map(({ person }) => person).filter((person) => !acknowledged.includes(person));
  return unsaid.length === 0
    ? null
    : refuse("person_unacknowledged", { items: unsaid as readonly string[] as readonly Id<string>[] });
}

// ---- holding ----

/** Writes a hypothesis as the caller's own, in the transaction of an act that judged all of it there. */
// canon:0d4fj5 — Only a member holds a hypothesis
export function holdIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  to: {
    readonly question: string;
    readonly project: string | null;
    readonly stated: Stated;
    readonly why: Kept | null;
    readonly finding: { readonly key: string; readonly rests: readonly NamedAs[] } | null;
  },
): C.HypothesisId {
  const { finding, project, question, stated } = to;
  const id: C.HypothesisId = must(allocateId(tx, HYPOTHESIS_ID, state.year(), null), "a hypothesis' id");
  runIn(
    tx,
    sql`INSERT INTO ${HYPOTHESIS} (hypothesis, question, project, finding) VALUES (${id}, ${question}, ${project}, ${finding?.key ?? null})`,
  );
  const { act } = writeAct(state, tx, ctx.caller, {
    did: "held",
    project,
    question,
    hypothesis: id,
    kind: stated.kind,
    texts: { statement: stated.statement, why: to.why },
  });
  writeNamed(state, tx, NAMED, act, question, [...stated.named, ...(finding?.rests ?? [])]);
  // What they hold on a question is their work, whoever raised it.
  questionWorkedOn(state.given.inquiries, tx, question);
  return id;
}
/** Why nothing more is held on a question: it isn't held for the call, or it was divided. */
export function questionRefused(state: State, ctx: CallContext, question: string) {
  const asked = questionOf(state.given.inquiries, ctx, question);
  if (!asked.ok) return refuse("question_unknown");
  return asked.value.state === "divided" ? refuse("question_divided") : null;
}

export async function holdRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.holdHypothesis>) {
  const judge = () => {
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, args.project);
    if (refused !== null) return refuse(refused);
    return questionRefused(state, ctx, args.question) ?? statedJudged(new Look(state, ctx), args);
  };
  const first = judge();
  if (!first.ok) return first;
  const noticed = args.fromFinding === null ? null : await noticedNow(state, ctx, args.fromFinding);
  if (noticed !== null && !noticed.ok) return noticed;
  const persons = await personsUnsaid(state, ctx, first.value, args.acknowledged);
  if (persons !== null) return persons;
  return state.act(ctx, (tx) => {
    const stated = judge();
    if (!stated.ok) return stated;
    const { question, project } = args;
    const found = noticed?.value ?? null;
    // Whoever left the finding's project meanwhile, or sees none of its instances whole any more, is told no more of it.
    const isTheirs = found === null || positionRefused(state, ctx, found.project) === null;
    const held = found && isTheirs ? restsOf(new Look(state, ctx), found.instances, (i) => `finding/${i}`) : null;
    if (found !== null && held === null) return refuse("noticed_unknown");
    if (found !== null) writeFinding(tx, found);
    const finding = found === null || held === null ? null : { key: found.key, rests: held.rests };
    const id = holdIn(state, tx, ctx, { question, project, stated: stated.value, why: null, finding });
    return accept({ hypothesis: reread(state, ctx, id) });
  });
}

// ---- revising and withdrawing ----

/** A hypothesis its holder may still change, or why not. What the call may not see is told of first. */
function changeable(state: State, ctx: CallContext, look: Look, asked: string, isHolders: (held: Held) => boolean) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const held = hypothesisFor(look, asked);
  if (held === null) return refuse("hypothesis_unknown");
  if (!isHolders(held)) return refuse("not_the_holder");
  return stateOf(held) === "withdrawn" ? refuse("hypothesis_withdrawn") : accept(held);
}

export async function reviseRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.reviseHypothesis>) {
  const judge = () => {
    const look = new Look(state, ctx);
    const held = changeable(state, ctx, look, args.hypothesis, (one) => holderOf(one) === ctx.caller);
    if (!held.ok) return held;
    // What they read is told by the act that wrote it, and, once its words were expunged, by none.
    const { act } = standsNow(held.value);
    const isThere = writtenOf(look, held.value, act, "statement")?.words != null;
    if (args.was !== (isThere ? act.act : null)) return refuse("moved");
    const stated = statedJudged(look, args);
    if (!stated.ok) return stated;
    const why = wordingJudged(args.reason, TEXT_MAX.reason, "reason");
    return why.ok ? accept({ held: held.value, stated: stated.value, why: why.value }) : why;
  };
  const first = judge();
  if (!first.ok) return first;
  const persons = await personsUnsaid(state, ctx, first.value.stated, args.acknowledged);
  if (persons !== null) return persons;
  return state.act(ctx, (tx) => {
    const now = judge();
    if (!now.ok) return now;
    const { held, stated, why } = now.value;
    const { act } = writeAct(state, tx, ctx.caller, {
      did: "revised",
      project: held.project,
      question: held.question,
      hypothesis: held.id,
      kind: stated.kind,
      texts: { statement: stated.statement, why },
    });
    writeNamed(state, tx, NAMED, act, held.question, stated.named);
    return accept({ hypothesis: reread(state, ctx, held.id) });
  });
}

export async function withdrawRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.withdrawHypothesis>) {
  return state.act(ctx, (tx) => {
    const { activeMember } = state.given;
    // Once the holder has left the team nobody else could, so any contributing member who sees it may.
    const held = changeable(
      state,
      ctx,
      new Look(state, ctx),
      args.hypothesis,
      (one) => holderOf(one) === ctx.caller || !activeMember(holderOf(one)),
    );
    if (!held.ok) return held;
    const why = wordingJudged(args.reason, TEXT_MAX.reason, "reason");
    if (!why.ok) return why;
    const { id, project, question } = held.value;
    writeAct(state, tx, ctx.caller, { did: "withdrawn", project, question, hypothesis: id, texts: { why: why.value } });
    return accept({ hypothesis: reread(state, ctx, id) });
  });
}

// ---- reads ----

const BATCH = 100;
/** The hypotheses the call may see, in the order they were first held, after a place in it: of one question, or of
 *  any. */
export function* heldAfter(look: Look, question: string | null, after: number): Generator<Held> {
  for (let from = after; ; ) {
    const rows = look.state.rows(
      question === null
        ? sql`SELECT * FROM ${HYPOTHESIS} WHERE n > ${from} ORDER BY n LIMIT ${BATCH}`
        : sql`SELECT * FROM ${HYPOTHESIS} WHERE question = ${question} AND n > ${from} ORDER BY n LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const held = heldIn(look, row);
      if (held !== null) yield held;
      from = Number(row.n);
    }
    if (rows.length < BATCH) return;
  }
}

/** A page is filled past what the call may not see, so that its length tells nothing of that. */
export async function hypothesesRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.hypotheses>) {
  if (!questionOf(state.given.inquiries, ctx, args.question).ok) return refuse("question_unknown");
  const list = `hypotheses/${args.question}/${args.withdrawn}`;
  const after = state.placeAfter(list, args.after);
  if (!after.ok) return after;
  const limit = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const look = new Look(state, ctx);
  const found: Held[] = [];
  for (const held of heldAfter(look, args.question, Number(after.value ?? 0))) {
    if (!args.withdrawn && stateOf(held) === "withdrawn") continue;
    found.push(held);
    if (found.length > limit) break;
  }
  const items = found.slice(0, limit);
  const last = items.at(-1);
  const next = found.length > limit && last !== undefined ? state.positionAt(list, last.n) : null;
  return accept({ items: items.map((held) => shown(look, held)), next });
}

export async function readRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.readHypothesis>) {
  const look = new Look(state, ctx);
  const held = hypothesisFor(look, args.hypothesis);
  if (held === null) return refuse("hypothesis_unknown");
  const list = `acts/${held.id}`;
  const after = state.placeAfter(list, args.after);
  if (!after.ok) return after;
  const limit = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const from = after.value === null ? Number.MAX_SAFE_INTEGER : Number(after.value);
  const left = held.acts.filter(({ n }) => n < from).reverse();
  const forms = new Map(held.forms.map((form) => [form.act, form]));
  const items = left.slice(0, limit).map((act): C.HypothesisAct => {
    const form = forms.get(act);
    return {
      did: act.did as C.HypothesisAct["did"],
      by: act.by,
      at: act.at,
      why: writtenOf(look, held, act, "why"),
      said: form === undefined ? null : statedBy(look, held, form),
    };
  });
  const last = left[items.length - 1];
  const next = left.length > items.length && last !== undefined ? state.positionAt(list, last.n) : null;
  return accept({ hypothesis: shown(look, held), history: { items, next } });
}

/** The hypothesis, for the packages above. */
export const hypothesisOf: typeof C.hypothesisOf = (handle, ctx, id) => {
  const look = new Look(State.of(handle), ctx);
  const held = hypothesisFor(look, id);
  return held === null ? refuse("hypothesis_unknown") : accept(shown(look, held));
};
