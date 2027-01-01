// The comparisons held apart, and what becomes of each. An open one is drawn on by a determination, and leaves for the
// tables that go along with a copy; or it is set aside, and may be drawn on later all the same.

import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import {
  type DraftId,
  newDraftId,
  type SetAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { LaidAsked, NormRead } from "@civicsmith/slice-norm-answers";
import { keptAt } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type ActOf, readFor } from "./answers.ts";
import { type Eyes, eyesOn, wholeEyes } from "./eyes.ts";
import { calculationRead } from "./figures.ts";
import { type Tells, tellingTo } from "./free-words.ts";
import { isGone } from "./gone.ts";
import type { DeterminationKept, NormKept } from "./kept.ts";
import { eventGone, notesOf, toldTo } from "./removed.ts";
import { eventTold, knewEvent, normKey, officeNow, sameAct, tellsOfAct } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { COMPARISON, COMPARISON_CONTENT, COMPARISON_USED, COMPARISON_WORDS } from "./tables.ts";
import { accept, orNullText, readAs, refuse, written } from "./values.ts";

/** An open one, or one set aside, is drawn on, and is then no longer here; an open one is set aside; and either is
 *  expunged, and becomes nothing more. */
export type ComparisonState = "open" | "aside" | "expunged";
export type ComparisonKept = {
  readonly n: number;
  readonly proposal: WorkProposalId;
  readonly project: string;
  readonly event: string;
  readonly office: string;
  readonly request: WorkRequestId | null;
  readonly machine: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly state: ComparisonState;
  /** Who set it aside, when and why, `null` where nobody did; and who drew on it since, and when, or `null`. */
  readonly aside: SetAside | null;
  readonly taken: Omit<SetAside, "reason"> | null;
  readonly content: ComparisonContent;
};
type Found = C.ComparisonProposal["norms"][number]["found"][number];
/** What was sent, each thing found with the id of the draft it is where the machine sent it, `null` where a member did. */
type ComparisonContent = Omit<C.ComparisonProposal, "norms"> & {
  readonly norms: readonly (Omit<C.ComparisonProposal["norms"][number], "found"> & {
    readonly found: readonly (Found & { readonly draft: DraftId | null })[];
  })[];
};
/** What was sent goes with what is kept of it: only one that was expunged has none. */
const comparisonIn = (row: Row): ComparisonKept => ({
  ...comparisonNamed(row),
  n: Number(row.n),
  project: String(row.project),
  request: orNullText(row.request),
  machine: row.machine === 1,
  by: String(row.by_actor) as Actor,
  state: String(row.state) as ComparisonState,
  aside: row.aside === null ? null : { ...readAs<Omit<SetAside, "reason">>(row.aside), reason: orNullText(row.reason) },
  taken: row.taken === null ? null : readAs<Omit<SetAside, "reason">>(row.taken),
});
const comparisonNamed = (row: Row) => ({
  proposal: String(row.proposal) as WorkProposalId,
  event: String(row.event),
  office: String(row.office),
  at: String(row.at) as Instant,
  content: readAs<ComparisonContent>(row.content),
});

/** Holds one apart, as it was sent but for each portion, which is spelled as its parsed path, and for the id that each
 *  thing found by the machine gets, by which one that a member lays is told to have begun there. Whose work it is is told by the caller's class. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function holdApart(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: Pick<ComparisonKept, "proposal" | "project" | "event" | "office" | "request"> & {
    readonly content: C.ComparisonProposal;
  },
): void {
  const machine = ctx.class === "assistant" ? 1 : 0;
  const draft = () => (machine === 1 ? newDraftId(state.given.randomness) : null);
  const content: ComparisonContent = {
    ...one.content,
    norms: one.content.norms.map((norm) => ({
      ...norm,
      found: norm.found.map((found) => ({ ...found, draft: draft() })),
    })),
  };
  const at = keptAt(state.given.time, ctx, [idOf(one.event)], state.instant());
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON} (proposal, project, event, office, request, machine, by_actor, at, state) VALUES (${one.proposal}, ${one.project}, ${one.event}, ${one.office}, ${one.request}, ${machine}, ${ctx.caller}, ${at}, 'open')`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_WORDS} (proposal, project, content) VALUES (${one.proposal}, ${one.project}, ${written(content)})`,
  );
}

/** A comparison held apart, open or set aside, where the call may see all that it names, as it is told it; or `null`. A list
 *  gives what tells all of its answer. */
export function comparisonSeen(state: State, ctx: CallContext, proposal: string, tells: Tells = tellingTo(state, ctx)) {
  const row = state.row(
    sql`SELECT c.*, NULL AS taken, w.content, w.reason FROM ${COMPARISON} c JOIN ${COMPARISON_WORDS} w USING (proposal) WHERE c.proposal = ${proposal}`,
  );
  return row === null ? null : seenIn(state, ctx, row, tells);
}
function seenIn(state: State, ctx: CallContext, row: Row, tells: Tells) {
  const held = comparisonIn(row);
  const eyes = eyesOn(state, ctx, held.project, held.content.norms);
  const kept = eyes !== null && seesAll(eyes, held) ? tells(held) : null;
  return eyes === null || kept === null ? null : { kept, eyes };
}
/** The same of one that was set aside, drawn on since or not. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function asideSeen(state: State, ctx: CallContext, proposal: string, tells: Tells = tellingTo(state, ctx)) {
  const held = comparisonSeen(state, ctx, proposal, tells);
  if (held !== null) return held.kept.aside === null ? null : held;
  const row = state.row(
    sql`SELECT u.*, 'aside' AS state, w.content, w.reason FROM ${COMPARISON_USED} u JOIN ${COMPARISON_CONTENT} w USING (proposal) WHERE u.proposal = ${proposal} AND u.aside IS NOT NULL`,
  );
  return row === null ? null : seenIn(state, ctx, row, tells);
}
/** The same of one no member has decided on. */
// canon:3c03sk — Proposal
export function openSeen(state: State, ctx: CallContext, proposal: string, tells: Tells = tellingTo(state, ctx)) {
  const seen = comparisonSeen(state, ctx, proposal, tells);
  return seen?.kept.state === "open" ? seen : null;
}
/** Which table holds what a comparison says, held apart or drawn on, where the call may see all that it names, unless
 *  `tells` says by that which it is told of: `null` once it was expunged, of which only who sees the project learns; or
 *  nothing, where there is none such. */
export function contentKept(
  state: State,
  ctx: CallContext,
  proposal: string,
  tells: (eyes: Eyes, named: NamedIn) => boolean = seesAll,
): { readonly eyes: Eyes; readonly table: TableDeclaration | null } | null {
  for (const [table, words] of [
    [COMPARISON, COMPARISON_WORDS],
    [COMPARISON_USED, COMPARISON_CONTENT],
  ] as const) {
    const row = state.row(
      sql`SELECT k.proposal, k.project, k.event, k.office, k.at, w.content FROM ${table} k LEFT JOIN ${words} w USING (proposal) WHERE k.proposal = ${proposal}`,
    );
    if (row === null) continue;
    const named = row.content === null ? null : comparisonNamed(row);
    const eyes = eyesOn(state, ctx, row.project, named?.content.norms);
    if (eyes === null) return null;
    if (named === null) return { eyes, table: null };
    return tells(eyes, named) ? { eyes, table: words } : null;
  }
  return null;
}
/** Every comparison of a project whose words are held, open, set aside or drawn on, that names something since gone, and
 *  of which the call may see all the rest: by its id and the table of its words. */
export const comparisonsOfGone = (state: State, ctx: CallContext, project: string) =>
  state
    .rows(
      sql`SELECT proposal FROM ${COMPARISON_WORDS} WHERE project = ${project} UNION ALL SELECT proposal FROM ${COMPARISON_CONTENT} WHERE project = ${project}`,
    )
    .flatMap(({ proposal }) => {
      const kept = contentKept(state, ctx, String(proposal), missesOnlyGone);
      return kept === null || kept.table === null ? [] : [{ proposal: String(proposal), table: kept.table }];
    });
type NormNamed = Pick<NormKept, "norm" | "portion">;
/** Every document that something found would lay. */
function documentsLaidIn(lays: LaidAsked): readonly string[] {
  if (lays.lays !== "look") return [lays.of.document];
  return [
    ...[...lays.listed, ...lays.held.map(({ of }) => of)].map(({ document }) => document),
    ...lays.terms.map(({ piece }) => piece.document),
  ];
}
/** Whether every document of it is in the record still, so that it may be laid. */
const isAllHeld = ({ state }: Eyes, lays: LaidAsked): boolean =>
  documentsLaidIn(lays).every((document) => !isGone(state, document));
/** By what one thing laid is the same as another, however its kind or its day was given: the passage, or all of a look. */
const passageOf = (lays: LaidAsked): unknown => (lays.lays === "look" ? lays : [lays.lays, lays.shows]);
/** What the comparison that a determination drew on found for a question of a norm that nobody laid there yet, as far as
 *  the call sees every document of it. What of it was laid or left out is no more to be laid, nor what began as it: a look
 *  that a member changed before they laid it. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
export function foundToLay(eyes: Eyes, kept: DeterminationKept, reads: readonly NormRead[]): readonly C.FoundToLay[] {
  const row = eyes.state.row(sql`SELECT content FROM ${COMPARISON_CONTENT} WHERE proposal = ${kept.comparison}`);
  if (row === null) return [];
  return readAs<ComparisonContent>(row.content).norms.flatMap((one) => {
    const at = kept.norms.findIndex((its) => normKey(its.norm, its.portion) === normKey(one.norm, one.portion));
    const norm = kept.norms[at];
    const read = reads[at];
    if (norm === undefined || read === undefined || !eyes.sees(norm.norm)) return [];
    return one.found.flatMap(({ question, lays, draft }) => {
      const its = read.answers.find((each) => each.question === question);
      if (its === undefined) return [];
      const taken = [...its.laid, ...its.leftOut.flatMap(({ what }) => ("laid" in what ? [what.laid] : []))];
      const same = written(passageOf(lays));
      const isTaken = taken.some(
        ({ asLaid, drafted }) =>
          asLaid !== null && (written(passageOf(asLaid)) === same || (draft !== null && drafted?.draft === draft)),
      );
      const isSeen = documentsLaidIn(lays).every((document) => eyes.sees(document));
      const isLeft = !isTaken && isSeen && isAllHeld(eyes, lays);
      const drafted = draft === null ? null : { draft, edited: false };
      return isLeft ? [{ norm: norm.norm, portion: norm.portion, question, lays, drafted }] : [];
    });
  });
}
type NamedIn = Pick<ComparisonKept, "proposal" | "event" | "office" | "at" | "content">;
type Seeing = (eyes: Eyes) => boolean;
/** What a comparison names, and itself, each as what tells whether some eyes see it. */
function* namedIn({ proposal, event, office, at, content }: NamedIn): Generator<Seeing> {
  const thing =
    (id: string): Seeing =>
    (eyes) =>
      eyes.sees(id);
  const calculation =
    (id: string): Seeing =>
    (eyes) => {
      const read = calculationRead(eyes.state, eyes.ctx, id);
      return (read.ok || read.code === "calculation_stale") && !eyes.tellsOfSource(id);
    };
  yield (eyes) => !eyes.tellsOfSource(proposal);
  yield (eyes) => eyes.seesEvent(event, at);
  yield (eyes) => tellsOfAct(eyes, event, at);
  yield (eyes) => eyes.seesEntity(office);
  for (const { norm, rows, found } of content.norms) {
    yield thing(norm);
    for (const { lays } of found) yield* documentsLaidIn(lays).map(thing);
    for (const { requires, did } of rows) {
      yield thing(requires.document);
      if (did !== null) yield "piece" in did ? thing(did.piece.document) : calculation(did.calculation);
    }
  }
}
function seesAll(eyes: Eyes, named: NamedIn): boolean {
  for (const isSeenBy of namedIn(named)) if (!isSeenBy(eyes)) return false;
  return true;
}
/** Whether something that a comparison names is gone, so that not even whoever sees the whole record is told of it, and
 *  the call may see all the rest. What is hidden from it alone is no such thing. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function missesOnlyGone(eyes: Eyes, named: NamedIn): boolean {
  const unseen = [...namedIn(named)].filter((isSeenBy) => !isSeenBy(eyes));
  const whole = wholeEyes(eyes.state, eyes.project);
  return unseen.length > 0 && unseen.every((isSeenBy) => !isSeenBy(whole));
}

/** One as it is read: what it proposes, as sent, but that a row against a norm that doesn't bind reads below it, and
 *  that a note kept from the call is withheld, which is said. */
// canon:dwfzth — An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal
// canon:rq3rct — Measuring conduct against a norm
export function comparisonRead(eyes: Eyes, { content, event, office }: ComparisonKept): C.ComparisonShown {
  const { state, ctx } = eyes;
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isKept = (row: C.RowAsked): boolean => row.note !== null && eyes.isNoteKept(row);
  return {
    ...content,
    event: eventTold(eyes, event),
    office: officeNow(state, office),
    norms: content.norms.map((one) => {
      const [read = null] = readFor(state, ctx, { project: eyes.project, event, office } as ActOf, [
        { norm: one.norm as NormNamed["norm"], portion: one.portion as NormNamed["portion"] },
      ]);
      const isBenchmark = read?.binds?.answer === "benchmark";
      const rows = one.rows.map((row) => ({
        ...row,
        reading: isBenchmark && row.reading === "diverges" ? ("below_benchmark" as const) : row.reading,
        note: isKept(row) ? null : row.note,
      }));
      const found = one.found
        .filter(({ lays }) => isAllHeld(eyes, lays))
        .map(({ question, lays }) => ({ question, lays }));
      return { ...one, rows, found, removed: toldTo(eyes, notesOf(read?.inForce?.removed, read?.binds?.removed)) };
    }),
    withheld: content.norms.some(({ rows }) => rows.some(isKept)),
    removed: eventGone(eyes, event),
  };
}

/** The open ones of a request, or of every one, after a proposal, in the order they came. One that was drawn on since
 *  is held here no more, so the page goes on from when it came. */
export function* openAfter(state: State, after: string | null, request: string | null): Generator<string> {
  const from =
    after === null
      ? null
      : state.row(
          sql`SELECT coalesce((SELECT n FROM ${COMPARISON} WHERE proposal = ${after}), (SELECT max(c.n) FROM ${COMPARISON} c JOIN ${COMPARISON_USED} u ON u.proposal = ${after} WHERE c.at < u.at), 0) AS n`,
        );
  for (let past = Number(from?.n ?? 0); ; ) {
    const row = state.row(
      sql`SELECT n, proposal FROM ${COMPARISON} WHERE n > ${past} AND state = 'open' AND (${request} IS NULL OR request = ${request}) ORDER BY n LIMIT 1`,
    );
    if (row === null) return;
    past = Number(row.n);
    yield String(row.proposal);
  }
}

/** The same of those set aside, drawn on since or not. A place may be given again once one left it, so two of one place
 *  are told in the order of their ids. */
export function* asideAfter(state: State, after: string | null, request: string | null): Generator<string> {
  const [from] =
    after === null
      ? []
      : state.rows(
          sql`SELECT n FROM ${COMPARISON} WHERE proposal = ${after} UNION ALL SELECT n FROM ${COMPARISON_USED} WHERE proposal = ${after} AND aside IS NOT NULL`,
        );
  for (let [past, last] = [Number(from?.n ?? 0), after ?? ""]; ; ) {
    const row = state.row(
      sql`SELECT n, proposal FROM (SELECT n, proposal, request FROM ${COMPARISON} WHERE state = 'aside' UNION ALL SELECT n, proposal, request FROM ${COMPARISON_USED} WHERE aside IS NOT NULL) WHERE (n > ${past} OR (n = ${past} AND proposal > ${last})) AND (${request} IS NULL OR request = ${request}) ORDER BY n, proposal LIMIT 1`,
    );
    if (row === null) return;
    [past, last] = [Number(row.n), String(row.proposal)];
    yield last;
  }
}

/** Sets one aside: its content stays with it, to be counted among what was proposed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function putAside(
  tx: Transaction,
  proposal: string,
  aside: { readonly by: Actor; readonly at: Instant; readonly reason: string | null },
): void {
  runIn(
    tx,
    sql`UPDATE ${COMPARISON} SET state = 'aside', aside = ${written({ by: aside.by, at: aside.at })} WHERE proposal = ${proposal} AND state = 'open'`,
  );
  runIn(tx, sql`UPDATE ${COMPARISON_WORDS} SET reason = ${aside.reason} WHERE proposal = ${proposal}`);
}

/** Has a determination draw on one: one of its project, event and office, open or set aside, or the one that was drawn on by the
 *  determination whose place it takes. Why any other can't be is not told. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function drawOn(
  eyes: Eyes,
  tx: Transaction,
  asked: string,
  act: { readonly event: string; readonly office: string },
  inPlaceOf: Pick<DeterminationKept, "comparison"> | null,
): Outcome<WorkProposalId, C.ComparisonUnknown, OffendingItems> {
  const { state, ctx, project } = eyes;
  const isAgain = inPlaceOf !== null && inPlaceOf.comparison === asked;
  if (isAgain && contentKept(state, ctx, asked) !== null) return accept(inPlaceOf.comparison);
  const seen = isAgain ? null : comparisonSeen(state, ctx, asked);
  // One of an act that the call had lost before its event was joined to this one is of another act to it.
  const isOfAct =
    seen !== null && sameAct(state, seen.kept, act) && knewEvent(eyes, seen.kept.event, seen.kept.at, act.event);
  if (seen === null || seen.kept.project !== project || !isOfAct)
    return refuse("comparison_unknown", { items: [idOf(asked)] });
  const { proposal } = seen.kept;
  // Of one set aside both acts are kept.
  const taken = seen.kept.aside === null ? null : written({ by: ctx.caller, at: state.instant() });
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_USED} (proposal, project, event, office, machine, by_actor, at, n, request, aside, taken) SELECT proposal, project, event, office, machine, by_actor, at, n, request, aside, ${taken} FROM ${COMPARISON} WHERE proposal = ${proposal}`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_CONTENT} (proposal, project, content, reason) SELECT proposal, project, content, reason FROM ${COMPARISON_WORDS} WHERE proposal = ${proposal}`,
  );
  for (const table of [COMPARISON, COMPARISON_WORDS]) runIn(tx, sql`DELETE FROM ${table} WHERE proposal = ${proposal}`);
  return accept(proposal);
}
