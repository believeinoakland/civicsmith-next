// The consumer that makes the copies nobody waits for: of each member's document as it comes into use, and of a photo
// whose mark's act was stopped before it made one; and that removes the files no copy names.
import { useChangesAfter } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { CLEANED_BEFORE, clearFiles, filesDue, makeCopy } from "./copies.ts";
import { must } from "./outcome.ts";
import { type RenditionsState, runIn, setReached } from "./state.ts";
import { COPY } from "./tables.ts";
import { at, idOf } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of the copies");
/** How long one run works before it leaves the rest to the next. */
const RUN_MS = 20_000;
const CHANGES_AT_ONCE = 200;
/** The name the place reached in the feed of what came into use is kept under. */
const USES = "uses";
/** That the copies cleaned in an older way were asked for anew, once for all. */
const CLEANED_ANEW = "cleaned-3";

const usesAfter = (state: RenditionsState, limit: number) => {
  const reached = state.reached(USES);
  return useChangesAfter(state.given.safety, reached === 0 ? null : (reached as never), limit);
};

/** Notes what came into use, or went out of it, since the last run, answering whether there was any. */
function takeUses(state: RenditionsState): boolean {
  const { changes, next } = usesAfter(state, CHANGES_AT_ONCE);
  if (changes.length === 0 || next === null) return false;
  const now = state.now();
  state.write(null, (tx) => {
    for (const { document, file, own, use } of changes) {
      if (!own) continue;
      runIn(tx, sql`INSERT OR IGNORE INTO ${COPY} (document, capture) VALUES (${document}, ${file})`);
      const due = use === "released" ? now : null;
      // One that a run has is left to it: it asks whether the file is in use at every range.
      runIn(
        tx,
        sql`UPDATE ${COPY} SET due = ${due}, tries = 0 WHERE document = ${document} AND (claim IS NULL OR claimed_until <= ${now})`,
      );
    }
    setReached(tx, USES, Number(next));
  });
  return true;
}

/** Asks for every copy that was cleaned in an older way to be made anew. */
function cleanAnew(state: RenditionsState): void {
  if (state.reached(CLEANED_ANEW) > 0) return;
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${COPY} SET due = ${state.now()}, tries = 0 WHERE of IN (${CLEANED_BEFORE[0]}, ${CLEANED_BEFORE[1]}) AND due IS NULL AND claim IS NULL`,
    );
    setReached(tx, CLEANED_ANEW, 1);
  });
}
const hasOlder = (state: RenditionsState): boolean =>
  state.reached(CLEANED_ANEW) === 0 &&
  state.row(sql`SELECT 1 AS n FROM ${COPY} WHERE of IN (${CLEANED_BEFORE[0]}, ${CLEANED_BEFORE[1]}) LIMIT 1`) !== null;

/** When the consumer has work: at once where something came into use, or as the next copy or file is due. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function dueAt(state: RenditionsState): Instant | null {
  if (usesAfter(state, 1).changes.length > 0 || hasOlder(state)) return state.instant();
  const row = state.row(sql`SELECT MIN(due) AS due FROM ${COPY} WHERE due IS NOT NULL`);
  const dues = [row?.due ?? null, filesDue(state)].filter((due) => due !== null).map(Number);
  return dues.length === 0 ? null : at(Math.min(...dues));
}

/** The document whose copy has been due longest, but for those this run took up already. */
function nextDue(state: RenditionsState, turned: ReadonlySet<string>): Id<string> | null {
  const rows = state.rows(
    sql`SELECT document FROM ${COPY} WHERE due <= ${state.now()} ORDER BY due LIMIT ${turned.size + 1}`,
  );
  const row = rows.find(({ document }) => !turned.has(String(document)));
  return row === undefined ? null : idOf(row.document);
}

async function run(state: RenditionsState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  cleanAnew(state);
  while (takeUses(state)) did = true;
  const turned = new Set<string>();
  const faults: unknown[] = [];
  while (state.now() < until) {
    const document = nextDue(state, turned);
    if (document === null) break;
    turned.add(document);
    did = true;
    // Out of use, it is told of when it comes into use again.
    const isInUse = await makeCopy(state, ctx, document, false).catch((fault: unknown) => {
      faults.push(fault);
      return true;
    });
    if (!isInUse)
      state.write(null, (tx) =>
        runIn(tx, sql`UPDATE ${COPY} SET claim = NULL, due = NULL WHERE document = ${document}`),
      );
  }
  const isCleared = await clearFiles(state);
  // One document's fault keeps no other waiting, and is told of once the rest is done.
  if (faults.length > 0) throw faults[0];
  return isCleared || did;
}

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const copiesConsumer = (state: RenditionsState): ConsumerSpec => ({
  name: "renditions-copies",
  phase: PHASE,
  holdsItself: false,
  wake: () => dueAt(state),
  due: () => dueAt(state),
  run: async (ctx) => ({ endedRows: await run(state, ctx) }),
});
