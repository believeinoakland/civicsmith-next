// The comparisons held apart, and what becomes of each. An open one is drawn on by a determination, and leaves for the
// tables that go along with a copy; or it is set aside, for good.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Eyes, eyesOn } from "./eyes.ts";
import { calculationRead } from "./figures.ts";
import type { DeterminationKept } from "./kept.ts";
import { actDaySeen, normThen } from "./norms.ts";
import { sameAct } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { COMPARISON, COMPARISON_CONTENT, COMPARISON_USED } from "./tables.ts";
import { accept, orNullText, readAs, refuse, written } from "./values.ts";

/** An open one becomes either of the others; one set aside becomes nothing more, and one drawn on is no longer here. */
export type ComparisonState = "open" | "aside";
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
const comparisonIn = (row: Row): ComparisonKept => ({
  n: Number(row.n),
  proposal: String(row.proposal) as WorkProposalId,
  project: String(row.project),
  event: String(row.event),
  office: String(row.office),
  request: orNullText(row.request),
  machine: row.machine === 1,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  state: String(row.state) as ComparisonState,
  content: readAs(row.content),
});

/** Holds one apart, as it was sent. Whose work it is is told by the caller's class. */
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
    sql`INSERT INTO ${COMPARISON} (proposal, project, event, office, request, machine, by_actor, at, state, content) VALUES (${one.proposal}, ${one.project}, ${one.event}, ${one.office}, ${one.request}, ${machine}, ${ctx.caller}, ${state.instant()}, 'open', ${written(one.content)})`,
  );
}

/** A comparison no member has decided on, where the call may see all that it names; or `null`. */
// canon:3c03sk — Proposal
export function openSeen(state: State, ctx: CallContext, proposal: string) {
  const row = state.row(sql`SELECT * FROM ${COMPARISON} WHERE proposal = ${proposal} AND state = 'open'`);
  if (row === null) return null;
  const kept = comparisonIn(row);
  const eyes = eyesOn(state, ctx, kept.project);
  return eyes !== null && seesAll(eyes, kept) ? { kept, eyes } : null;
}
function seesAll(eyes: Eyes, { proposal, event, office, content }: ComparisonKept): boolean {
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
    norms: content.norms.map((one) => {
      const then = normThen(state, ctx, one as Parameters<typeof normThen>[2], { event, office }, day);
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
export function* openAfter(state: State, after: string | null, request: string | null): Generator<ComparisonKept> {
  const from =
    after === null
      ? null
      : state.row(
          sql`SELECT coalesce((SELECT n FROM ${COMPARISON} WHERE proposal = ${after}), (SELECT max(c.n) FROM ${COMPARISON} c JOIN ${COMPARISON_USED} u ON u.proposal = ${after} WHERE c.at < u.at), 0) AS n`,
        );
  for (let past = Number(from?.n ?? 0); ; ) {
    const row = state.row(
      sql`SELECT * FROM ${COMPARISON} WHERE n > ${past} AND state = 'open' AND (${request} IS NULL OR request = ${request}) ORDER BY n LIMIT 1`,
    );
    if (row === null) return;
    past = Number(row.n);
    yield comparisonIn(row);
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
    sql`UPDATE ${COMPARISON} SET state = 'aside', aside = ${written(aside)} WHERE proposal = ${proposal} AND state = 'open'`,
  );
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
  if (inPlaceOf !== null && inPlaceOf.comparison === asked) return accept(inPlaceOf.comparison);
  const seen = openSeen(state, ctx, asked);
  if (seen === null || seen.kept.project !== project || !sameAct(state, seen.kept, act))
    return refuse("comparison_unknown", { items: [idOf(asked)] });
  const { proposal } = seen.kept;
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_USED} (proposal, project, event, office, machine, by_actor, at) SELECT proposal, project, event, office, machine, by_actor, at FROM ${COMPARISON} WHERE proposal = ${proposal}`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${COMPARISON_CONTENT} (proposal, project, content) SELECT proposal, project, content FROM ${COMPARISON} WHERE proposal = ${proposal}`,
  );
  runIn(tx, sql`DELETE FROM ${COMPARISON} WHERE proposal = ${proposal}`);
  return accept(proposal);
}
