// Removing the files nothing names any longer: those of an expunging, a purge, an abandoned upload, or a call that was
// stopped before its commit; the uploads nobody goes on with; and what was kept of a removed document while something
// still held its bytes.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { abandonFile, deleteFile, parseFileUpload, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { holdersLeft, remainingOf } from "./expunge.ts";
import { namedBy, unname } from "./keep.ts";
import { type CaptureState, runIn } from "./state.ts";
import { COMPANION, FILE, NAMED_FILE, REMAINS, STILL_HELD, SWEEP, UPLOAD } from "./tables.ts";
import { drop } from "./uploads.ts";
import { jsonOrNull } from "./values.ts";

const DAY = 86_400_000;
/** How many files one run removes, and how many it looks through. */
const REMOVED_MOST = 50;
const LOOKED_MOST = 2000;

/** What names a file of either kind, as `namedBy` says. */
function naming(tx: Transaction, capture: string, kind: string): "work" | number | null {
  if (kind !== "derived") return namedBy(tx, capture);
  return runIn(tx, sql`SELECT 1 AS named FROM ${COMPANION} WHERE digest = ${capture} LIMIT 1`).length > 0
    ? "work"
    : null;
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
  for (const row of state.rows(sql`SELECT * FROM ${STILL_HELD} ORDER BY still LIMIT ${LOOKED_MOST}`)) {
    if (holdersLeft(state, row).length > 0) continue;
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${STILL_HELD} WHERE still = ${Number(row.still)}`));
    did = true;
  }
  state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${NAMED_FILE} WHERE until_ms <= ${now}`));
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
      if (naming(tx, String(capture), String(kind)) !== "work")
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
 *  same bytes arriving meanwhile are not taken for held, and a large file that did is made whole once this one is gone. */
async function remove(state: CaptureState, row: Row): Promise<boolean> {
  const capture = String(row.capture) as Sha256Hex;
  const kind = String(row.kind);
  const [going] = state.write(null, (tx) => {
    const named = naming(tx, capture, kind);
    if (named === "work") {
      runIn(tx, sql`UPDATE ${FILE} SET loose = 0, going = 0 WHERE capture = ${capture} AND kind = ${kind}`);
      return [];
    }
    if (named !== null) {
      runIn(tx, sql`UPDATE ${FILE} SET kept_until = ${named} WHERE capture = ${capture} AND kind = ${kind}`);
      return [];
    }
    const gone = runIn(
      tx,
      sql`UPDATE ${FILE} SET going = 1, due = NULL, mark = NULL WHERE capture = ${capture} AND kind = ${kind} AND kept_until <= ${state.now()} RETURNING putting`,
    );
    if (gone.length > 0 && kind === "captured") unname(tx, `file:${capture}`);
    return gone;
  });
  if (going === undefined) return false;
  const { files, derived } = state.given;
  const store = kind === "derived" ? derived : files;
  // An upload still open could hold the file again, so it is given up first.
  const putting = jsonOrNull<{ readonly put?: unknown }>(going.putting);
  const upload = putting?.put === undefined ? null : parseFileUpload(putting.put);
  const abandoned = upload?.ok === true ? await abandonFile(store, upload.value) : null;
  const gone = abandoned?.ok === false ? abandoned : await deleteFile(store, capture);
  state.write(null, (tx) => {
    runIn(
      tx,
      gone.ok
        ? sql`DELETE FROM ${FILE} WHERE capture = ${capture} AND kind = ${kind} AND going = 1`
        : sql`UPDATE ${FILE} SET kept_until = ${state.now() + 60_000} WHERE capture = ${capture} AND kind = ${kind} AND going = 1`,
    );
    runIn(
      tx,
      sql`UPDATE ${FILE} SET going = 0, due = CASE WHEN state = 'parts' THEN ${state.now()} ELSE due END WHERE capture = ${capture} AND kind = ${kind} AND going = 2`,
    );
  });
  return gone.ok;
}
