// The captures a run asked for, until each has ended: what its next step waits for, and what its AI is told came of
// each. That one ended is told by `intake/gathering`, each end once, and is taken in here for every run.
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
import { type CaptureRequest, requestsEnded } from "@civicsmith/intake-gathering";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { aiMayHave } from "./read.ts";
import type { Run } from "./runs.ts";
import { keep, runIn, type State } from "./state.ts";
import { CAPTURE } from "./tables.ts";
import { accept, asText, type Json, orNothing, readBack, written } from "./values.ts";
import { wordsOf } from "./words.ts";

/** The states a request moves on from by itself. One that needs a sign-in goes on only as the run asks again. */
const GOES_ON: readonly string[] = ["waiting", "working"];

/** Keeps a request that a run made, or made again signed in. */
export function keepCapture(
  tx: Transaction,
  run: Pick<Run, "n" | "project">,
  answer: number,
  used: string,
  asked: CaptureRequest,
) {
  const ended = GOES_ON.includes(asked.state) ? 0 : 1;
  runIn(
    tx,
    sql`INSERT INTO ${CAPTURE} (request, n, answer, project, used, state, ended, document, expires) VALUES (${asked.request}, ${run.n}, ${answer}, ${run.project}, ${used}, ${asked.state}, ${ended}, ${asked.document}, ${asked.expires}) ON CONFLICT (request) DO UPDATE SET used = excluded.used, state = excluded.state, ended = excluded.ended, document = excluded.document, expires = excluded.expires`,
  );
}
/** Whether a run made that request before. */
export const hasCapture = (state: State, run: Pick<Run, "n">, request: string): boolean =>
  state.rows(sql`SELECT request FROM ${CAPTURE} WHERE request = ${request} AND n = ${run.n}`).length > 0;

const AT_ONCE = 100;
/** How far the ends that `intake/gathering` tells of were read. */
export const capturesAfter = (state: State): Parameters<typeof requestsEnded>[1] =>
  orNothing(state.kept("captures"), readBack<Parameters<typeof requestsEnded>[1]>);
/** Takes in every end told since it was last asked, and answers the runs they were for. Never called in an open
 *  transaction. */
export function takeEnds(state: State): readonly number[] {
  const runs = new Set<number>();
  for (;;) {
    const { ended } = requestsEnded(state.given.gathering, capturesAfter(state), AT_ONCE);
    const last = ended.at(-1);
    if (last === undefined) return [...runs];
    state.transact(null, (tx) => {
      for (const { request, state: came, document } of ended) {
        const [row] = runIn(
          tx,
          sql`UPDATE ${CAPTURE} SET state = ${came}, ended = 1, document = ${document} WHERE request = ${request} RETURNING n`,
        );
        if (row !== undefined) runs.add(Number(row.n));
      }
      keep(tx, "captures", written(last.position));
      return accept(true);
    });
    if (ended.length < AT_ONCE) return [...runs];
  }
}
/** Until when a run's next step waits for what it asked for, `null` where all of it has ended. */
export function waitsFor(state: State, run: Pick<Run, "n">): Instant | null {
  const [row] = state.rows(sql`SELECT max(expires) AS until FROM ${CAPTURE} WHERE n = ${run.n} AND ended = 0`);
  return orNothing(row?.until, asText) as Instant | null;
}
/** What came of each request of an answer, for its AI; a document it may not have is not named. */
export function capturesOf(
  state: State,
  run: Run,
  answer: number,
): readonly { readonly document: Id<string> | null; readonly told: Json }[] {
  const rows = state.rows(
    sql`SELECT used, state, document FROM ${CAPTURE} WHERE n = ${run.n} AND answer = ${answer} ORDER BY rowid`,
  );
  const named = rows.flatMap(({ document }) => (document === null ? [] : [asText(document) as Id<string>]));
  const may = aiMayHave(state, run, named);
  return rows.flatMap((row) => {
    const used = wordsOf(state, run, answer, "used", asText(row.used));
    if (used === null) return [];
    // None where what was asked went, with what it may have quoted.
    const address = (used.takes as { address?: string } | null)?.address ?? null;
    const document = orNothing(row.document, asText) as Id<string> | null;
    const had = document !== null && may.has(document) ? document : null;
    return [{ document: had, told: { address, state: asText(row.state), document: had } }];
  });
}
