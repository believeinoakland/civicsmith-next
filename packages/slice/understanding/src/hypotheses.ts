// Hypotheses: what a member supposes, held in a question as theirs, revised and withdrawn by acts added to its history.
import type { PositionCode } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { HYPOTHESIS_ID, newAct, newId } from "./ids.ts";
import { ABOUT_MAX, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Finding, keyOf, noticedNow, seesFinding } from "./noticed.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, positionRefused, runIn, tell, UnderstandingState } from "./state.ts";
import { HYPOTHESIS, HYPOTHESIS_ACT, NAMED } from "./tables.ts";
import { idOf, json, limitOf, plain, textOrNull } from "./values.ts";
import { keepWords, personsMeant, wordingOf, written, writtenOrNone } from "./wording.ts";

export type ActRefused = "arguments_malformed" | "not_a_session" | "capability_missing";
type Shown = { readonly hypothesis: C.Hypothesis };

// ---- as it is read ----

// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export function shownOf(eyes: Eyes, row: Row): C.Hypothesis {
  const { state } = eyes;
  const finding = row.finding == null ? null : json<Finding>(row.finding);
  return {
    hypothesis: String(row.hypothesis) as C.HypothesisId,
    is: "hypothesis",
    question: idOf(row.question) as C.Hypothesis["question"],
    by: String(row.by_actor) as Actor,
    kind: String(row.kind) as C.HypothesisKind,
    statement: written(state, row.words_act, "statement"),
    joins: row.joins == null ? null : json(row.joins),
    about: json(row.about),
    state: String(row.state) as C.HypothesisState,
    at: String(row.at) as Instant,
    changedAt: String(row.changed_at) as Instant,
    fromSystem:
      row.proposal == null
        ? null
        : {
            proposal: String(row.proposal) as WorkProposalId,
            taken: String(row.uptake) as NonNullable<C.Hypothesis["fromSystem"]>["taken"],
          },
    fromFinding: finding !== null && seesFinding(eyes, finding) ? keyOf(state, finding) : null,
    keptTo: eyes.keptTo(textOrNull(row.project)),
  };
}
/** A hypothesis as whoever just wrote it reads it. */
export const shownNow = (state: UnderstandingState, ctx: CallContext, id: string): Shown => {
  const eyes = new Eyes(state, ctx);
  const row = eyes.hypothesis(id);
  if (row === null) throw new TypeError("understanding: a hypothesis just written is not seen by who wrote it");
  return { hypothesis: shownOf(eyes, row) };
};

export function hypothesisOf(
  understanding: C.Understanding,
  ctx: CallContext,
  id: unknown,
): Judged<C.Hypothesis, C.HypothesisUnknown> {
  const eyes = new Eyes(UnderstandingState.of(understanding), ctx);
  const row = ctx.class === "stranger" ? null : eyes.hypothesis(id);
  return row === null ? refuse("hypothesis_unknown") : accept(shownOf(eyes, row));
}

// ---- what a member says of one ----

export type Said = {
  readonly kind: C.HypothesisKind;
  readonly statement: C.Wording;
  readonly joins: C.Joined<C.Matter> | null;
  readonly about: readonly C.Matter[];
};
type SaidRefused = C.EndsMissing | C.MatterUnknown | C.AboutOver | "person_unacknowledged" | C.TextMalformed;

export const nameOf = (matter: C.MatterAsked): string =>
  "record" in matter ? matter.record : `${matter.piece.document} ${matter.piece.address}`;

/** The things a hypothesis is said to join and to be about, read; or why it cannot be. */
export function mattersRead(
  eyes: Eyes,
  { kind, joins, about }: Pick<C.HypothesisSaid, "kind" | "joins" | "about">,
): Judged<Pick<Said, "joins" | "about">, C.EndsMissing | C.MatterUnknown | C.AboutOver> {
  if (joins === null ? kind !== "other" : nameOf(joins.from) === nameOf(joins.to)) return refuse("ends_missing");
  if (about.length > ABOUT_MAX) return refuse("about_over");
  const all = new Map([...(joins === null ? [] : [joins.from, joins.to]), ...about].map((one) => [nameOf(one), one]));
  const read = new Map([...all].map(([name, one]) => [name, eyes.matterAsked(one)]));
  const unknown = [...read].flatMap(([name, matter]) => (matter === null ? [name] : []));
  if (unknown.length > 0) return refuseOf("matter_unknown", unknown);
  const of = (asked: C.MatterAsked) => read.get(nameOf(asked)) as C.Matter;
  return accept({
    joins: joins === null ? null : { from: of(joins.from), to: of(joins.to) },
    about: [...new Map(about.map((one) => [nameOf(one), of(one)])).values()],
  });
}

/** What a member says of a hypothesis, judged. */
export async function saidRead(eyes: Eyes, asked: C.HypothesisSaid): Promise<Judged<Said, SaidRefused>> {
  const matters = mattersRead(eyes, asked);
  if (!matters.ok) return matters;
  const statement = wordingOf(asked.statement, TEXT_MAX.statement);
  if (statement === null) return refuse("text_malformed");
  const { joins, about } = matters.value;
  const subjects = [...(joins === null ? [] : [joins.from, joins.to]), ...about].flatMap((one) =>
    "record" in one && one.record.startsWith("ENT-") ? [{ entity: one.record }] : [],
  );
  const meant = await personsMeant(eyes, statement.words, subjects, asked.acknowledged);
  return meant.ok ? accept({ kind: asked.kind, statement, joins, about }) : meant;
}

/** Keeps everything one form of a hypothesis or a proposal names. */
export function keepNamed(tx: Transaction, holder: string, question: string, matters: readonly C.Matter[]): void {
  for (const matter of matters) {
    const [named, address] = "record" in matter ? [matter.record, ""] : [matter.piece.document, matter.piece.address];
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${NAMED} (holder, question, named, address) VALUES (${holder}, ${question}, ${named}, ${address})`,
    );
  }
}
export const mattersOf = ({ joins, about }: Pick<Said, "joins" | "about">): readonly C.Matter[] => [
  ...(joins === null ? [] : [joins.from, joins.to]),
  ...about,
];
const formOf = ({ kind, joins, about }: Omit<Said, "statement">): string =>
  canonicalJson(plain({ kind, joins, about }));

export type Holding = {
  readonly question: string;
  readonly project: string | null;
  readonly said: Said;
  readonly why: C.Wording | null;
  readonly from: { readonly proposal: string; readonly uptake: string } | null;
  readonly finding: Finding | null;
};
/** Writes a hypothesis as the member's own. */
// canon:0d4fj5 — Only a member holds a hypothesis
// canon:4jb800 — A member's hypothesized cause is a labeled hypothesis, and reaches publication only as an evidenced cause
export function holdIn(state: UnderstandingState, tx: Transaction, ctx: CallContext, held: Holding): C.HypothesisId {
  const { question, project, said, why, from, finding } = held;
  const [id, act, at] = [newId(state, tx, HYPOTHESIS_ID), newAct(state), state.instant()];
  const joins = said.joins === null ? null : canonicalJson(plain(said.joins));
  runIn(
    tx,
    sql`INSERT INTO ${HYPOTHESIS} (hypothesis, question, project, by_actor, kind, joins, about, words_act, state, at, changed_at, proposal, uptake, finding) VALUES (${id}, ${question}, ${project}, ${ctx.caller}, ${said.kind}, ${joins}, ${canonicalJson(plain(said.about))}, ${act}, 'held', ${at}, ${at}, ${from?.proposal ?? null}, ${from?.uptake ?? null}, ${finding === null ? null : canonicalJson(plain(finding))})`,
  );
  keepNamed(tx, id, question, mattersOf(said));
  keepAct(state, tx, ctx, { act, hypothesis: id, question, project, did: "held", said, why });
  return id;
}

type Kept = {
  readonly act: string;
  readonly hypothesis: string;
  readonly question: string;
  readonly project: string | null;
  readonly did: C.HypothesisAct["did"];
  readonly said: Said | null;
  readonly why: C.Wording | null;
};
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
function keepAct(state: UnderstandingState, tx: Transaction, ctx: CallContext, kept: Kept): void {
  const { act, hypothesis, question, project, did, said, why } = kept;
  runIn(
    tx,
    sql`INSERT INTO ${HYPOTHESIS_ACT} (act, hypothesis, question, did, by_actor, at, said) VALUES (${act}, ${hypothesis}, ${question}, ${did}, ${ctx.caller}, ${state.instant()}, ${said === null ? null : formOf(said)})`,
  );
  const of = { act, kind: "hypothesis", thing: hypothesis, bundle: question } as const;
  if (said !== null) keepWords(tx, { ...of, field: "statement" }, said.statement);
  if (why !== null) keepWords(tx, { ...of, field: "why" }, why);
  tell(state, tx, { did: "hypothesis_changed", by: ctx.caller, project, question, of: hypothesis });
}

/** Whether a question may have something held in it now: the call sees it, and it was not divided. */
export function questionOpen(eyes: Eyes, id: string): Judged<Id<string>, "question_unknown" | "question_divided"> {
  const question = eyes.question(id);
  if (question === null) return refuse("question_unknown");
  return question.state === "divided" ? refuse("question_divided") : accept(question.id);
}

// ---- the acts ----

// canon:zmem1h — Reasoning is free and the gate is at the act
export async function holdRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: C.HypothesisSaid & {
    readonly question: string;
    readonly project: string | null;
    readonly fromFinding: string | null;
  },
): Answer<Shown, ActRefused | PositionCode | "question_unknown" | "question_divided" | C.NoticedUnknown | SaidRefused> {
  const judge = (eyes: Eyes) => {
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, args.project);
    return refused === null ? questionOpen(eyes, args.question) : refuse(refused);
  };
  const eyes = new Eyes(state, ctx);
  const first = judge(eyes);
  if (!first.ok) return first;
  const noticed = args.fromFinding === null ? null : await noticedNow(eyes, args.fromFinding);
  if (args.fromFinding !== null && typeof noticed !== "object") return refuse("noticed_unknown");
  const said = await saidRead(eyes, args);
  if (!said.ok) return said;
  const done = state.transact(ctx, (tx) => {
    const again = judge(new Eyes(state, ctx));
    if (!again.ok) return again;
    const { project } = args;
    const finding = noticed === null || typeof noticed === "string" ? null : noticed.of;
    return accept(
      holdIn(state, tx, ctx, { question: again.value, project, said: said.value, why: null, from: null, finding }),
    );
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

/** The hypothesis a member may change, or why they may not. */
function ownHeld(
  eyes: Eyes,
  id: string,
  isAnothers: (row: Row) => boolean,
): Judged<Row, "not_a_session" | "capability_missing" | C.HypothesisUnknown | C.NotTheHolder | C.HypothesisWithdrawn> {
  const refused = actRefused(eyes.state, eyes.ctx);
  if (refused !== null) return refuse(refused);
  const row = eyes.hypothesis(id);
  if (row === null) return refuse("hypothesis_unknown");
  if (isAnothers(row)) return refuse("not_the_holder");
  return row.state === "withdrawn" ? refuse("hypothesis_withdrawn") : accept(row);
}

export async function reviseRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: C.HypothesisSaid & { readonly hypothesis: string; readonly reason: C.Wording; readonly was: string },
): Answer<Shown, ActRefused | C.HypothesisUnknown | C.NotTheHolder | C.HypothesisWithdrawn | C.Moved | SaidRefused> {
  const judge = (
    eyes: Eyes,
  ): Judged<
    Row,
    C.Moved | "not_a_session" | "capability_missing" | C.HypothesisUnknown | C.NotTheHolder | C.HypothesisWithdrawn
  > => {
    const row = ownHeld(eyes, args.hypothesis, (one) => one.by_actor !== ctx.caller);
    return row.ok && row.value.words_act !== args.was ? refuse("moved") : row;
  };
  const eyes = new Eyes(state, ctx);
  const first = judge(eyes);
  if (!first.ok) return first;
  const said = await saidRead(eyes, args);
  if (!said.ok) return said;
  const why = wordingOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const done = state.transact(ctx, (tx) => {
    const again = judge(new Eyes(state, ctx));
    if (!again.ok) return again;
    const { hypothesis: id, question, project, changed_at } = again.value;
    const [hypothesis, act] = [String(id), newAct(state)];
    const { kind, joins, about } = said.value;
    runIn(
      tx,
      sql`UPDATE ${HYPOTHESIS} SET kind = ${kind}, joins = ${joins === null ? null : canonicalJson(plain(joins))}, about = ${canonicalJson(plain(about))}, words_act = ${act}, changed_at = ${state.instantAfter(String(changed_at))} WHERE hypothesis = ${hypothesis}`,
    );
    keepNamed(tx, hypothesis, String(question), mattersOf(said.value));
    keepAct(state, tx, ctx, {
      act,
      hypothesis,
      question: String(question),
      project: textOrNull(project),
      did: "revised",
      said: said.value,
      why,
    });
    return accept(hypothesis);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

export async function withdrawRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly hypothesis: string; readonly reason: C.Wording },
): Answer<Shown, ActRefused | C.HypothesisUnknown | C.NotTheHolder | C.HypothesisWithdrawn | C.TextMalformed> {
  const done = state.transact(ctx, (tx) => {
    const held = ownHeld(
      new Eyes(state, ctx),
      args.hypothesis,
      ({ by_actor }) => by_actor !== ctx.caller && state.given.activeMember(String(by_actor) as Actor),
    );
    if (!held.ok) return held;
    const why = wordingOf(args.reason, TEXT_MAX.reason);
    if (why === null) return refuse("text_malformed");
    const { hypothesis: id, question, project, changed_at } = held.value;
    const hypothesis = String(id);
    runIn(
      tx,
      sql`UPDATE ${HYPOTHESIS} SET state = 'withdrawn', changed_at = ${state.instantAfter(String(changed_at))} WHERE hypothesis = ${hypothesis}`,
    );
    keepAct(state, tx, ctx, {
      act: newAct(state),
      hypothesis,
      question: String(question),
      project: textOrNull(project),
      did: "withdrawn",
      said: null,
      why,
    });
    return accept(hypothesis);
  });
  return done.ok ? accept(shownNow(state, ctx, done.value)) : done;
}

// ---- the reads ----

export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly withdrawn: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.UnderstandingPage<C.Hypothesis>, "question_unknown" | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const question = eyes.question(args.question);
  if (question === null) return refuse("question_unknown");
  const list = ["hypotheses", question.id];
  const from = readAfter<number>(state, list, args.after);
  if (!from.ok) return from;
  const rows = state.rows(
    sql`SELECT * FROM ${HYPOTHESIS} WHERE question = ${question.id} AND n > ${from.value ?? 0} AND (${args.withdrawn ? 1 : 0} = 1 OR state = 'held') ORDER BY n`,
  );
  return accept(
    await pageOf(
      state,
      list,
      rows,
      limitOf(args.limit, UNDERSTANDING_PAGE_MAX),
      ({ n }) => Number(n),
      (row) => (eyes.standsSeen(row, String(row.hypothesis)) ? shownOf(eyes, row) : null),
    ),
  );
}

export async function readRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly hypothesis: string; readonly after: string | null; readonly limit: number },
): Answer<
  { readonly hypothesis: C.Hypothesis; readonly history: C.UnderstandingPage<C.HypothesisAct> },
  C.HypothesisUnknown | C.PositionMalformed
> {
  const eyes = new Eyes(state, ctx);
  const row = eyes.hypothesis(args.hypothesis);
  if (row === null) return refuse("hypothesis_unknown");
  const list = ["hypothesis", String(row.hypothesis)];
  const from = readAfter<number>(state, list, args.after);
  if (!from.ok) return from;
  const acts = state.rows(
    sql`SELECT * FROM ${HYPOTHESIS_ACT} WHERE hypothesis = ${String(row.hypothesis)} AND n < ${from.value ?? Number.MAX_SAFE_INTEGER} ORDER BY n DESC`,
  );
  const history = await pageOf(
    state,
    list,
    acts,
    limitOf(args.limit, UNDERSTANDING_PAGE_MAX),
    ({ n }) => Number(n),
    (one): C.HypothesisAct => ({
      did: String(one.did) as C.HypothesisAct["did"],
      by: String(one.by_actor) as Actor,
      at: String(one.at) as Instant,
      why: writtenOrNone(state, one.act, "why"),
      said:
        one.said == null
          ? null
          : { ...json<Omit<Said, "statement">>(one.said), statement: written(state, one.act, "statement") },
    }),
  );
  return accept({ hypothesis: shownOf(eyes, row), history });
}
