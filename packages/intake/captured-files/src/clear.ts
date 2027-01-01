// The consumer that removes what nothing needs: the files that nothing names, and the parts of files finished or given
// up. A row goes last, after the bytes it stands for. A file that a locked copy names stays, whatever its day, and is
// looked at again at every firing; none is set for it.
import { compareInstants, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { abandonFile, isLocked, sql } from "@civicsmith/kernel-store";
import { type Begun, begunOf, giveUp, madeOf } from "./begun.ts";
import { removeUnwanted } from "./bytes.ts";
import { afterRest, claimed, type Ended, restsUntil } from "./resting.ts";
import { type FileRow, fileOf, isNamed, runIn, type State } from "./state.ts";
import { BEGUN, FILE, PART, REMOVED } from "./tables.ts";
import { must, UNFINISHED } from "./values.ts";

const NAME = "capture-clear";
/** The most files, and files begun, one run clears. */
const BATCH = 100;

/** The files to be cleared up to a time, the first first, so many at most, without those that a locked copy names. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function filesToClear(state: State, until: string, most: number): readonly { capture: Sha256Hex; at: Instant }[] {
  const first = (limit: number) =>
    state
      .rows(
        sql`SELECT capture, clear_at FROM ${FILE} WHERE clear_at <= ${until} ORDER BY clear_at, capture LIMIT ${limit}`,
      )
      .map((row) => ({ capture: String(row.capture) as Sha256Hex, at: String(row.clear_at) as Instant }));
  const found = first(most);
  const { store } = state.given;
  if (found.length === 0 || !isLocked(store, null)) return found;
  const free: typeof found = [];
  for (const file of first(-1)) {
    if (free.length === most) break;
    if (!isLocked(store, file.capture)) free.push(file);
  }
  return free;
}
/** Later than any day that is given. */
const EVER = "9999-12-31T23:59:59.999Z";

const earliest = (state: State): Instant | null => {
  const [row] = state.rows(
    sql`SELECT min(at) AS at FROM (SELECT min(clear_at) AS at FROM ${BEGUN} WHERE clear_at IS NOT NULL UNION ALL SELECT min(clear_at) FROM ${REMOVED})`,
  );
  const begun = row?.at === null || row?.at === undefined ? null : (String(row.at) as Instant);
  const file = filesToClear(state, EVER, 1)[0]?.at ?? null;
  return begun === null || (file !== null && compareInstants(file, begun) < 0) ? file : begun;
};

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

/** Clears one file, where nothing names it still, nor a locked copy. Answers whether the files could be reached. */
async function clearFile(state: State, { capture }: FileRow): Promise<boolean> {
  const made = madeOf(state, capture);
  const isGoing = state.write((tx) => {
    if (isNamed(state, capture) || isLocked(state.given.store, capture)) return false;
    runIn(tx, sql`UPDATE ${FILE} SET state = 'going', read_hash = NULL WHERE capture = ${capture}`);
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
  // A copy locked meanwhile keeps the bytes, and with them the row by which they are found again.
  if (isLocked(state.given.store, capture)) return true;
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // One kept again meanwhile is going no more, and stays.
  state.write((tx) => void runIn(tx, sql`DELETE FROM ${FILE} WHERE capture = ${capture} AND state = 'going'`));
  return true;
}

async function run(state: State): Promise<Ended> {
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
  for (const { capture } of filesToClear(state, now, BATCH)) {
    const file = fileOf(state, capture);
    // Its day may have been given anew while others were cleared.
    if (file === null || !isDue(state, file, now)) continue;
    if (!(await clearFile(state, file))) return { endedRows, isReachable: false };
    endedRows = true;
  }
  const gone = state.rows(
    sql`SELECT capture FROM ${REMOVED} WHERE clear_at <= ${now} ORDER BY clear_at, capture LIMIT ${BATCH}`,
  );
  for (const row of gone) {
    const capture = String(row.capture) as Sha256Hex;
    if (!(await removeUnwanted(state, capture, true))) return { endedRows, isReachable: false };
    // One removed anew meanwhile has another time.
    state.write((tx) => void runIn(tx, sql`DELETE FROM ${REMOVED} WHERE capture = ${capture} AND clear_at <= ${now}`));
    endedRows = true;
  }
  return { endedRows, isReachable: true };
}
const isDue = (state: State, { capture }: FileRow, now: Instant): boolean =>
  state.rows(sql`SELECT 1 FROM ${FILE} WHERE capture = ${capture} AND clear_at <= ${now}`).length > 0;

export function clearConsumer(state: State): ConsumerSpec {
  const wants = (now: Instant) => afterRest(state, NAME, now, earliest(state));
  return {
    name: NAME,
    // After whatever lets files go.
    phase: must(parsePhase(9), "the phase"),
    wake: wants,
    due: wants,
    holdsItself: false,
    run: async (_ctx, began) => ({
      endedRows: restsUntil(state, NAME, began) === null && (await claimed(state, NAME, () => run(state))),
    }),
  };
}
