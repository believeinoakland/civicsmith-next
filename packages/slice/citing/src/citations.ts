// The consumer that hands what is newly cited over to be interpreted. A passage is owed from the commit that cites it,
// and its row goes last, once `intake/interpretation` has answered, so that none is lost where a run is cut off.
import { interpretCited } from "@civicsmith/intake-interpretation";
import type { Id } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { inOrder, WEIGHED_MAX } from "./order.ts";
import { pieceOf } from "./passages.ts";
import { runIn, type State } from "./state.ts";
import { TO_INTERPRET } from "./tables.ts";
import { accept, must } from "./values.ts";

const BATCH = 20;
/** Beside `question-letters` of `slice/question-reading`, after the consumers of intake. */
export const PHASE = must(parsePhase(7), "the phase");

const isOwed = (state: State): boolean => state.rows(sql`SELECT n FROM ${TO_INTERPRET} LIMIT 1`).length > 0;

// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const citationsConsumer = (state: State): ConsumerSpec => ({
  name: "inquiry-citations",
  phase: PHASE,
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  wake: (now) => (isOwed(state) ? now : null),
  due: () => (isOwed(state) ? "every_firing" : null),
  holdsItself: false,
  async run(ctx) {
    const waiting = state.rows(sql`SELECT * FROM ${TO_INTERPRET} ORDER BY at, n LIMIT ${WEIGHED_MAX}`).map((row) => ({
      n: Number(row.n),
      question: String(row.question),
      document: String(row.document) as Id<string>,
      address: String(row.address) as never,
      since: Date.parse(String(row.at)),
    }));
    const batch = inOrder(state, waiting).slice(0, BATCH);
    for (const { n, question, document, address } of batch) {
      // A piece held no longer, or a member's own account, which is no document, leaves nothing to interpret; any
      // answer to the rest ends what is owed, a refusal too, since the document or the place is then gone.
      const piece = pieceOf(state, state.given.whole(), { kind: "content", document, address });
      if (piece !== null)
        await interpretCited(state.given.interpreting, ctx, {
          document,
          part: piece.place,
          finding: question as Id<string>,
        });
      state.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${TO_INTERPRET} WHERE n = ${n}`)));
    }
    return { endedRows: batch.length > 0 };
  },
});
