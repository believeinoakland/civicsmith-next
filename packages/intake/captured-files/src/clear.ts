// The consumer that removes what nothing needs: the files that nothing names, and the parts of files finished or given
// up. A row goes last, after the bytes it stands for.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { abandonFile, sql } from "@civicsmith/kernel-store";
import { type Begun, begunOf, giveUp, madeOf } from "./begun.ts";
import { removeUnwanted } from "./bytes.ts";
import { afterRest, claimed, type Ended, restsUntil } from "./resting.ts";
import { clearInTime, type FileRow, fileOf, fileRow, isNamed, keep, runIn, type State } from "./state.ts";
import { BEGUN, FILE, NAMED, NEEDED, PART } from "./tables.ts";
import { DAY, must, UNFINISHED } from "./values.ts";

const NAME = "capture-clear";
/** The most files, and files begun, one run clears. */
const BATCH = 100;
const LOOKED = "files nothing names were looked for";

const earliest = (state: State): Instant | null => {
  const [row] = state.rows(
    sql`SELECT min(at) AS at FROM (SELECT min(clear_at) AS at FROM ${FILE} WHERE clear_at IS NOT NULL UNION ALL SELECT min(clear_at) FROM ${BEGUN} WHERE clear_at IS NOT NULL)`,
  );
  return row?.at === null || row?.at === undefined ? null : (String(row.at) as Instant);
};

/** Gives a time to every file that lost its names without a word: a purge takes a document's rows and tells nobody. */
function findUnnamed(state: State): void {
  state.write((tx) => {
    const lost = state.rows(
      sql`SELECT * FROM ${FILE} f WHERE clear_at IS NULL AND NOT EXISTS (SELECT 1 FROM ${NAMED} n WHERE n.capture = f.capture) AND NOT EXISTS (SELECT 1 FROM ${NEEDED} n WHERE n.capture = f.capture)`,
    );
    for (const row of lost) clearInTime(state, tx, fileRow(row));
    keep(tx, LOOKED, state.instant());
  });
}

/** Drops what a file begun holds: its upload, then its parts, then, where its own time has come, its row. Answers
 *  whether the files could be reached. */
async function clearBegun(state: State, { begun, state: was, upload }: Begun): Promise<boolean> {
  if (upload !== null && !(await abandonFile(state.given.files, upload)).ok) return false;
  const parts = state.rows(sql`SELECT place, capture FROM ${PART} WHERE begun = ${begun} ORDER BY place`);
  for (const { place, capture } of parts) {
    if (!(await removeUnwanted(state, String(capture) as Sha256Hex))) return false;
    state.write(
      (tx) =>
        void runIn(
          tx,
          sql`DELETE FROM ${PART} WHERE begun = ${begun} AND place = ${Number(place)} AND capture = ${String(capture)}`,
        ),
    );
  }
  // One finished is still answered for: whoever finished it may not have heard, and asks again.
  const isAnswered = was === "done" && (parts.length > 0 || upload !== null);
  state.write((tx) => {
    if (!isAnswered) return void runIn(tx, sql`DELETE FROM ${BEGUN} WHERE begun = ${begun}`);
    return void runIn(
      tx,
      sql`UPDATE ${BEGUN} SET upload = NULL, clear_at = ${state.instant(UNFINISHED)} WHERE begun = ${begun}`,
    );
  });
  return true;
}

/** Clears one file, where nothing names it still. Answers whether the files could be reached. */
async function clearFile(state: State, { capture }: FileRow): Promise<boolean> {
  const made = madeOf(state, capture);
  const isGoing = state.write((tx) => {
    if (isNamed(state, capture)) return false;
    runIn(tx, sql`UPDATE ${FILE} SET state = 'going' WHERE capture = ${capture}`);
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET state = 'done', clear_at = ${state.instant()} WHERE whole = ${capture} AND state = 'made'`,
    );
    return true;
  });
  if (!isGoing) return true;
  // An upload of the same bytes still open could hold the file again.
  for (const { upload } of made)
    if (upload !== null && !(await abandonFile(state.given.files, upload)).ok) return false;
  if (!(await removeUnwanted(state, capture))) return false;
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // One kept again meanwhile is going no more, and stays.
  state.write((tx) => void runIn(tx, sql`DELETE FROM ${FILE} WHERE capture = ${capture} AND state = 'going'`));
  return true;
}

async function run(state: State): Promise<Ended> {
  findUnnamed(state);
  let endedRows = false;
  const now = state.instant();
  const begun = state.rows(
    sql`SELECT begun FROM ${BEGUN} WHERE clear_at <= ${now} ORDER BY clear_at, begun LIMIT ${BATCH}`,
  );
  for (const row of begun) {
    const id = String(row.begun);
    if (begunOf(state, id)?.state === "coming") state.write((tx) => giveUp(state, tx, id));
    const one = begunOf(state, id);
    if (one === null || (one.state !== "dropped" && one.state !== "done")) continue;
    if (!(await clearBegun(state, one))) return { endedRows, isReachable: false };
    endedRows = true;
  }
  const files = state.rows(
    sql`SELECT capture FROM ${FILE} WHERE clear_at <= ${now} ORDER BY clear_at, capture LIMIT ${BATCH}`,
  );
  for (const { capture } of files) {
    const file = fileOf(state, String(capture));
    // Its day may have been given anew while others were cleared.
    if (file === null || !isDue(state, file, now)) continue;
    if (!(await clearFile(state, file))) return { endedRows, isReachable: false };
    endedRows = true;
  }
  return { endedRows, isReachable: true };
}
const isDue = (state: State, { capture }: FileRow, now: Instant): boolean =>
  state.rows(sql`SELECT 1 FROM ${FILE} WHERE capture = ${capture} AND clear_at <= ${now}`).length > 0;

export function clearConsumer(state: State): ConsumerSpec {
  /** Files a purge left are looked for at any firing, once a day, and never wake the alarm for it. */
  const isLookingDue = () => {
    const looked = state.kept(LOOKED);
    return (
      (looked === null || looked <= state.instant(-DAY)) && state.rows(sql`SELECT 1 FROM ${FILE} LIMIT 1`).length > 0
    );
  };
  return {
    name: NAME,
    // After whatever lets files go.
    phase: must(parsePhase(9), "the phase"),
    wake: (now) => afterRest(state, NAME, now, earliest(state)),
    due: (now) => afterRest(state, NAME, now, isLookingDue() ? now : earliest(state)),
    holdsItself: false,
    run: async (_ctx, began) => ({
      endedRows: restsUntil(state, NAME, began) === null && (await claimed(state, NAME, () => run(state))),
    }),
  };
}
