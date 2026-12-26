// The comparisons held apart, and what becomes of each. An open one is drawn on by a determination, and leaves for the
// tables that go along with a copy; or it is set aside, for good.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Eyes, eyesOn } from "./eyes.ts";
import { calculationRead } from "./figures.ts";
import type { DeterminationKept } from "./kept.ts";
import { actDaySeen, normThen } from "./norms.ts";
import { eventNow, officeNow, sameAct } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { COMPARISON, COMPARISON_CONTENT, COMPARISON_USED, COMPARISON_WORDS } from "./tables.ts";
import { accept, orNullText, readAs, refuse, written } from "./values.ts";

/** An open one is drawn on, and is then no longer here; or set aside or expunged, and becomes nothing more, but that one
 *  set aside is expunged too. */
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
  readonly content: C.ComparisonProposal;
};
/** What was sent goes with what is kept of it: only one that was expunged has none. */
const comparisonIn = (row: Row): ComparisonKept => ({
  ...comparisonNamed(row),
  n: Number(row.n),
  project: String(row.project),
  request: orNullText(row.request),
  machine: row.machine === 1,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  state: String(row.state) as ComparisonState,
});
const comparisonNamed = (row: Row) => ({
  proposal: String(row.proposal) as WorkProposalId,
  event: String(row.event),
  office: String(row.office),
  content: readAs<C.ComparisonProposal>(row.content),
});

/** Holds one apart, as it was sent but for each portion, which is spelled as its parsed path. Whose work it is is told by the caller's class. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function holdApart(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: Pick<ComparisonKept, "proposal" | "project" | "event" | "office" | "request" | "content">,
): void {
  const machine = ctx.class === "assistant" ? 1 : 0;
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON} (proposal, project, event, office, request, machine, by_actor, at, state) VALUES (${one.proposal}, ${one.project}, ${one.event}, ${one.office}, ${one.request}, ${machine}, ${ctx.caller}, ${state.instant()}, 'open')`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_WORDS} (proposal, project, content) VALUES (${one.proposal}, ${one.project}, ${written(one.content)})`,
  );
}

/** A comparison held apart, open or set aside, where the call may see all that it names; or `null`. */
export function comparisonSeen(state: State, ctx: CallContext, proposal: string) {
  const row = state.row(
    sql`SELECT c.*, w.content FROM ${COMPARISON} c JOIN ${COMPARISON_WORDS} w USING (proposal) WHERE c.proposal = ${proposal}`,
  );
  if (row === null) return null;
  const kept = comparisonIn(row);
  const eyes = eyesOn(state, ctx, kept.project);
  return eyes !== null && seesAll(eyes, kept) ? { kept, eyes } : null;
}
/** The same of one no member has decided on. */
// canon:3c03sk — Proposal
export function openSeen(state: State, ctx: CallContext, proposal: string) {
  const seen = comparisonSeen(state, ctx, proposal);
  return seen?.kept.state === "open" ? seen : null;
}
/** Which table holds what a comparison says, held apart or drawn on, where the call may see all that it names: `null` once
 *  it was expunged, of which only who sees the project learns; or nothing, where there is none such. */
export function contentKept(
  state: State,
  ctx: CallContext,
  proposal: string,
): { readonly eyes: Eyes; readonly table: TableDeclaration | null } | null {
  for (const [table, words] of [
    [COMPARISON, COMPARISON_WORDS],
    [COMPARISON_USED, COMPARISON_CONTENT],
  ] as const) {
    const row = state.row(
      sql`SELECT k.proposal, k.project, k.event, k.office, w.content FROM ${table} k LEFT JOIN ${words} w USING (proposal) WHERE k.proposal = ${proposal}`,
    );
    if (row === null) continue;
    const eyes = eyesOn(state, ctx, row.project);
    if (eyes === null) return null;
    if (row.content === null) return { eyes, table: null };
    return seesAll(eyes, comparisonNamed(row)) ? { eyes, table: words } : null;
  }
  return null;
}
type NamedIn = Pick<ComparisonKept, "proposal" | "event" | "office" | "content">;
function seesAll(eyes: Eyes, { proposal, event, office, content }: NamedIn): boolean {
  const seesCalculation = (id: string): boolean => {
    const read = calculationRead(eyes.state, eyes.ctx, id);
    return (read.ok || read.code === "calculation_stale") && !eyes.tellsOfSource(id);
  };
  return (
    !eyes.tellsOfSource(proposal) &&
    eyes.sees(event) &&
    eyes.seesEntity(office) &&
    content.norms.every(
      ({ norm, rows }) =>
        eyes.sees(norm) &&
        rows.every(
          ({ requires, did }) =>
            eyes.sees(requires.document) &&
            (did === null || ("piece" in did ? eyes.sees(did.piece.document) : seesCalculation(did.calculation))),
        ),
    )
  );
}

/** One as it is read: what it proposes, as sent, but that a row against a norm that doesn't bind reads below it. */
// canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
// canon:rq3rct — Measuring conduct against a norm
export function comparisonRead({ state, ctx }: Eyes, { content, event, office }: ComparisonKept): C.ComparisonShown {
  const day = actDaySeen(state, ctx, event) ?? "undated";
  return {
    ...content,
    event: eventNow(state, event),
    office: officeNow(state, office),
    norms: content.norms.map((one) => {
      // Whom a norm binds turns on no portion, and one whose text is kept from the call would answer nothing.
      const then = normThen(state, ctx, { norm: one.norm, portion: null }, { event, office }, day);
      const isBenchmark = then.ok && then.value.binds.answer === "benchmark";
      const rows = one.rows.map((row) =>
        isBenchmark && row.reading === "diverges" ? { ...row, reading: "below_benchmark" as const } : row,
      );
      return { ...one, rows };
    }),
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

/** Has a determination draw on one: an open one of its project, event and office, or the one that was drawn on by the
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
  const seen = isAgain ? null : openSeen(state, ctx, asked);
  if (seen === null || seen.kept.project !== project || !sameAct(state, seen.kept, act))
    return refuse("comparison_unknown", { items: [idOf(asked)] });
  const { proposal } = seen.kept;
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_USED} (proposal, project, event, office, machine, by_actor, at) SELECT proposal, project, event, office, machine, by_actor, at FROM ${COMPARISON} WHERE proposal = ${proposal}`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_CONTENT} (proposal, project, content) SELECT proposal, project, content FROM ${COMPARISON_WORDS} WHERE proposal = ${proposal}`,
  );
  for (const table of [COMPARISON, COMPARISON_WORDS]) runIn(tx, sql`DELETE FROM ${table} WHERE proposal = ${proposal}`);
  return accept(proposal);
}
