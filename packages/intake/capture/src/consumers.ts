// The work capture leaves for the alarm: what was begun and is not finished, what is made of a document once it is in
// use, and the files nothing names any longer.
import { type Id, type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { Capturing } from "../contract.ts";
import { advance } from "./advance.ts";
import { openArchive } from "./archives.ts";
import { clear, clearDue } from "./clear.ts";
import { derive } from "./derive.ts";
import { readFolder } from "./frontier.ts";
import { forRequest, makeWhole, TERM_MS, unname } from "./keep.ts";
import { must } from "./outcome.ts";
import { claimRequest, endRequest, resumable } from "./requests.ts";
import { useOf } from "./sight.ts";
import { CaptureState, runIn } from "./state.ts";
import { ARCHIVE, DOCUMENT, FILE, REQUEST } from "./tables.ts";

const DAY = 86_400_000;
/** How long one run works before it leaves the rest to the next. */
const RUN_MS = 20_000;
/** How many documents one run makes things of. */
const DERIVED_MOST = 20;

const PHASE: Phase = must(parsePhase(2), "the phase of capture's consumers");

const instantOf = (due: number | null): Instant | null =>
  due === null ? null : instantAt(Math.max(0, due), "millisecond");

/** The earliest of what is due, by the statements' `due` columns. */
function earliest(state: CaptureState, statements: readonly Parameters<CaptureState["rows"]>[0][]): number | null {
  const dues = statements.flatMap((statement) => {
    const due = state.row(statement)?.due;
    return due === null || due === undefined ? [] : [Number(due)];
  });
  return dues.length === 0 ? null : Math.min(...dues);
}

const consumer = (
  name: string,
  due: () => number | null,
  run: (ctx: CallContext, until: number) => Promise<boolean>,
  state: CaptureState,
): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: () => instantOf(due()),
  due: () => instantOf(due()),
  run: async (ctx) => ({ endedRows: await run(ctx, state.now() + RUN_MS) }),
});

// ---- finishing what was begun ----

const continueDue = (state: CaptureState): number | null => {
  if (resumable(state).length > 0) return state.now();
  return earliest(state, [
    sql`SELECT min(due) AS due FROM ${REQUEST} WHERE due IS NOT NULL`,
    sql`SELECT min(expires) AS due FROM ${REQUEST} WHERE expires IS NOT NULL AND document IS NULL`,
    sql`SELECT min(due) AS due FROM ${FILE} WHERE due IS NOT NULL`,
    sql`SELECT min(due) AS due FROM ${ARCHIVE} WHERE due IS NOT NULL`,
  ]);
};

/** Finishes what was begun: files made whole, then what has waited longest of the requests and the archives. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
async function goOn(state: CaptureState, ctx: CallContext, until: number): Promise<boolean> {
  const now = state.now();
  let did = expireRuns(state);
  for (const request of resumable(state))
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${REQUEST} SET state = 'waiting', due = ${now} WHERE request = ${request}`),
    );
  for (const row of state.rows(sql`SELECT capture FROM ${FILE} WHERE due <= ${now} ORDER BY due LIMIT 20`)) {
    did = (await makeWhole(state, String(row.capture) as Sha256Hex, until)) || did;
    if (state.now() >= until) return did;
  }
  const waiting = [
    ...state
      .rows(sql`SELECT request AS id, asked AS since FROM ${REQUEST} WHERE due <= ${now} ORDER BY asked LIMIT 50`)
      .map(({ id, since }) => ({ id, since, kind: "request" as const })),
    ...state
      .rows(sql`SELECT document AS id, since FROM ${ARCHIVE} WHERE due <= ${now} ORDER BY since LIMIT 50`)
      .map(({ id, since }) => ({ id, since, kind: "archive" as const })),
  ].sort((a, b) => (String(a.since) < String(b.since) ? -1 : 1));
  for (const { id, kind } of waiting) {
    const one = String(id);
    if (kind === "archive") did = (await openArchive(state, ctx, one, until)) || did;
    else {
      const mark = claimRequest(state, one);
      if (mark !== null) {
        await advance(state, ctx, one, mark, { until, signIn: null, thereAndThen: false, inCall: false });
        did = true;
      }
    }
    if (state.now() >= until) break;
  }
  return did;
}

/** Ends the runs' requests that were answered by nothing in a day. */
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
function expireRuns(state: CaptureState): boolean {
  const over = state.rows(
    sql`SELECT request FROM ${REQUEST} WHERE expires <= ${state.now()} AND document IS NULL LIMIT 100`,
  );
  for (const row of over)
    state.write(null, (tx) => {
      unname(tx, forRequest(String(row.request)));
      endRequest(state, tx, String(row.request), "expired", { inCall: false });
    });
  return over.length > 0;
}

// ---- making what waits on a verdict ----

const deriveDue = (state: CaptureState): number | null =>
  earliest(state, [sql`SELECT min(derive_due) AS due FROM ${DOCUMENT} WHERE derive_due IS NOT NULL`]);

async function deriveSome(state: CaptureState, ctx: CallContext, until: number): Promise<boolean> {
  const rows = state.rows(
    sql`SELECT document FROM ${DOCUMENT} WHERE derive_due <= ${state.now()} ORDER BY derive_due, seq LIMIT ${DERIVED_MOST}`,
  );
  for (const row of rows) {
    const document = String(row.document);
    const claimed = state.now() + TERM_MS;
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${claimed} WHERE document = ${document}`),
    );
    const made = await derive(state, ctx, document);
    const inUse = useOf(state, ctx, document)?.inUse === true;
    const more = made && inUse ? await readFolder(state, ctx, document) : false;
    const next = made ? (more ? state.now() + DAY : null) : state.now() + 60_000;
    // One told of again meanwhile keeps the later telling.
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${DOCUMENT} SET derive_due = ${next} WHERE document = ${document} AND derive_due = ${claimed}`,
      ),
    );
    if (state.now() >= until) break;
  }
  return rows.length > 0;
}

// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export function useJudged(capturing: Capturing, documents: readonly Id<string>[]): void {
  const state = CaptureState.of(capturing);
  state.write(null, (tx) => {
    for (const document of documents)
      runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${document}`);
  });
}

/** Capture's three consumers. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: CaptureState): readonly ConsumerSpec[] => [
  consumer(
    "capture-continue",
    () => continueDue(state),
    (ctx, until) => goOn(state, ctx, until),
    state,
  ),
  consumer(
    "capture-derive",
    () => deriveDue(state),
    (ctx, until) => deriveSome(state, ctx, until),
    state,
  ),
  consumer(
    "capture-clear",
    () => clearDue(state),
    (_ctx, until) => clear(state, until),
    state,
  ),
];
