// Removing the files nothing names any longer: those of an expunging, a purge, an abandoned upload, or a call that was
// stopped before its commit; the uploads nobody goes on with; and what was kept of a removed document while something
// still held its bytes.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { abandonFile, deleteFile, parseFileUpload, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { remainingOf } from "./expunge.ts";
import { unname } from "./keep.ts";
import { type CaptureState, runIn } from "./state.ts";
import { COMPANION, FILE, HELD_FILE, NAMED_FILE, REMAINS, SWEEP, UPLOAD, WAITING_FILE } from "./tables.ts";
import { drop } from "./uploads.ts";
import { jsonOrNull } from "./values.ts";

const DAY = 86_400_000;
/** How many files one run removes, and how many it looks through. */
const REMOVED_MOST = 50;
const LOOKED_MOST = 2000;

/** Whether anything still names a file. */
function isNamed(tx: Transaction, capture: string, kind: string): boolean {
  const [named] = runIn(
    tx,
    kind === "derived"
      ? sql`SELECT 1 AS named FROM ${COMPANION} WHERE digest = ${capture} LIMIT 1`
      : sql`SELECT 1 AS named FROM ${HELD_FILE} WHERE capture = ${capture} UNION ALL SELECT 1 FROM ${WAITING_FILE} WHERE capture = ${capture} UNION ALL SELECT 1 FROM ${NAMED_FILE} WHERE capture = ${capture} LIMIT 1`,
  );
  return named !== undefined;
}

/** When there is next something to clear. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function clearDue(state: CaptureState): number | null {
  const [upload] = state.rows(sql`SELECT min(until_ms) AS due FROM ${UPLOAD}`);
  const [loose] = state.rows(sql`SELECT min(kept_until) AS due FROM ${FILE} WHERE loose = 1`);
  const [any] = state.rows(sql`SELECT 1 AS held FROM ${FILE} LIMIT 1`);
  const sweep = state.row(sql`SELECT * FROM ${SWEEP} WHERE sweep = 1`);
  // A purge clears rows and says nothing of it here, so every file is looked through once a day.
  const next =
    any === undefined ? null : sweep === null ? state.now() : sweep.reached !== null ? 0 : Number(sweep.began) + DAY;
  const dues = [upload?.due, loose?.due, next].filter((due) => due !== null && due !== undefined).map(Number);
  return dues.length === 0 ? null : Math.min(...dues);
}

/** Clears what is due, as far as the time allows. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export async function clear(state: CaptureState, until: number): Promise<boolean> {
  const now = state.now();
  let did = false;
  for (const row of state.rows(sql`SELECT upload FROM ${UPLOAD} WHERE until_ms <= ${now} LIMIT 100`)) {
    state.write(null, (tx) => drop(tx, String(row.upload)));
    did = true;
  }
  for (const row of state.rows(sql`SELECT position FROM ${REMAINS} ORDER BY position LIMIT ${LOOKED_MOST}`)) {
    const position = Number(row.position);
    if (remainingOf(state, position) !== null) continue;
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${REMAINS} WHERE position = ${position}`));
    did = true;
  }
  if (sweepOn(state)) did = true;
  const loose = state.rows(
    sql`SELECT * FROM ${FILE} WHERE loose = 1 AND kept_until <= ${now} ORDER BY kept_until LIMIT ${REMOVED_MOST}`,
  );
  for (const row of loose) {
    if (await remove(state, row)) did = true;
    if (state.now() >= until) break;
  }
  return did;
}

/** Looks through some of the files for those that nothing names, once a day from the first to the last. */
function sweepOn(state: CaptureState): boolean {
  const now = state.now();
  const sweep = state.row(sql`SELECT * FROM ${SWEEP} WHERE sweep = 1`);
  const going = sweep !== null && sweep.reached !== null;
  if (sweep !== null && !going && Number(sweep.began) + DAY > now) return false;
  const from = going ? String(sweep.reached) : "";
  return state.write(null, (tx) => {
    const rows = runIn(
      tx,
      sql`SELECT capture, kind FROM ${FILE} WHERE capture > ${from} ORDER BY capture LIMIT ${LOOKED_MOST}`,
    );
    for (const { capture, kind } of rows)
      if (!isNamed(tx, String(capture), String(kind)))
        runIn(tx, sql`UPDATE ${FILE} SET loose = 1 WHERE capture = ${capture as string} AND kind = ${kind as string}`);
    const reached = rows.length < LOOKED_MOST ? null : String(rows.at(-1)?.capture);
    const began = going ? Number(sweep.began) : now;
    runIn(
      tx,
      sql`INSERT INTO ${SWEEP} (sweep, began, reached) VALUES (1, ${began}, ${reached}) ON CONFLICT (sweep) DO UPDATE SET began = excluded.began, reached = excluded.reached`,
    );
    return true;
  });
}

/** Removes one file, where nothing names it at this moment. Its row says that it is going while it goes, so that the
 *  same bytes arriving meanwhile are not taken for held. */
async function remove(state: CaptureState, row: Row): Promise<boolean> {
  const capture = String(row.capture) as Sha256Hex;
  const kind = String(row.kind);
  const going = state.write(null, (tx) => {
    if (isNamed(tx, capture, kind)) {
      runIn(tx, sql`UPDATE ${FILE} SET loose = 0, going = 0 WHERE capture = ${capture} AND kind = ${kind}`);
      return false;
    }
    unname(tx, `file:${capture}`);
    return (
      runIn(
        tx,
        sql`UPDATE ${FILE} SET going = 1 WHERE capture = ${capture} AND kind = ${kind} AND kept_until <= ${state.now()} RETURNING capture`,
      ).length > 0
    );
  });
  if (!going) return false;
  const { files, derived } = state.given;
  const store = kind === "derived" ? derived : files;
  // An upload still open could hold the file again, so it is given up first.
  const putting = jsonOrNull<{ readonly put?: unknown }>(row.putting);
  const upload = putting?.put === undefined ? null : parseFileUpload(putting.put);
  const abandoned = upload?.ok === true ? await abandonFile(store, upload.value) : null;
  const gone = abandoned?.ok === false ? abandoned : await deleteFile(store, capture);
  state.write(null, (tx) =>
    gone.ok
      ? runIn(tx, sql`DELETE FROM ${FILE} WHERE capture = ${capture} AND kind = ${kind} AND going = 1`)
      : runIn(
          tx,
          sql`UPDATE ${FILE} SET kept_until = ${state.now() + 60_000} WHERE capture = ${capture} AND kind = ${kind}`,
        ),
  );
  return gone.ok;
}
