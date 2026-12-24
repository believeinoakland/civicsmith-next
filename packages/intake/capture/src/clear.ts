// Removing the files that no row names any longer. A file let go is looked at once; and all are, once a day, since a
// purge takes rows away and tells nobody.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { abandonFile, deleteFile, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaptureRequestId } from "../contract.ts";
import { dropSpool, fileRow, letGo, namesStill, RUN_CLAIM, releasePieces, storeOf, wait, waited } from "./keep.ts";
import { remove, rowOf, runIn, update } from "./rows.ts";
import { letLoadsGo } from "./settle.ts";
import { claim, keep, release, type State } from "./state.ts";
import { FILE, type FileRow, INTENT, KEPT, LOAD, REQUEST, SPOOL } from "./tables.ts";
import { accept } from "./values.ts";

const DAY = 86_400_000;
const STEP = "clearing";
const SWEPT = "files looked over";
const SWEEPING = "files looked over up to";
/** The most files removed, and looked over, in one run. */
const REMOVED = 50;
const LOOKED = 200;

/** When all files are next to be looked over: nothing while there is none, and at once where that was never done, as
 *  after a purge of the whole store. */
function nextLooking(state: State, now: Instant): Instant | null {
  if (state.rows(sql`SELECT 1 AS held FROM ${FILE} LIMIT 1`).length === 0) return null;
  if (state.kept(SWEEPING) !== null) return now;
  return (state.kept(SWEPT) as Instant | null) ?? now;
}
/** When a file next may be cleared: one let go, one whose intent or spool ran out, or one a purge left. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function nextClear(state: State, now: Instant): Instant | null {
  const [row] = state.rows(
    sql`SELECT (SELECT MIN(loose) FROM ${FILE}) AS loose, (SELECT MIN(until_at) FROM ${INTENT}) AS intent,
          (SELECT MIN(until_at) FROM ${SPOOL}) AS spool`,
  );
  const all = [row?.loose, row?.intent, row?.spool, nextLooking(state, now)] as readonly (Instant | null)[];
  const next = all.reduce(
    (first, one) => (one !== null && (first === null || Date.parse(one) < Date.parse(first)) ? one : first),
    null,
  );
  return waited(state, STEP, next);
}

/** Removes such files, each marked first in a transaction that saw that nothing names it, its open uploads abandoned. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function clearFiles(state: State, _ctx: CallContext, until: number): Promise<boolean> {
  // Two runs at once could take away what came again between them.
  const held = claim(state, "files-cleared", RUN_CLAIM);
  if (held === null) {
    wait(state, STEP);
    return false;
  }
  try {
    state.transact(null, (tx) => {
      expire(tx, state);
      return accept(lookOver(tx, state));
    });
    for (let done = 0; done < REMOVED && state.now() < until; done += 1) {
      const row = markNext(state);
      if (row === null) break;
      if (!(await removed(state, row))) {
        wait(state, STEP);
        break;
      }
    }
  } finally {
    release(state, held);
  }
  return true;
}

/** Ends the intents and the spools whose time is over. */
// canon:amzw46 — A claim carries its time and expires by itself
function expire(tx: Transaction, state: State): void {
  const now = state.instant();
  const intents = runIn(tx, sql`SELECT * FROM ${INTENT} WHERE until_at <= ${now} LIMIT ${LOOKED}`);
  for (const row of intents.map((one) => rowOf(INTENT, one))) {
    remove(tx, INTENT, { n: row.n });
    letGo(tx, state, [row.digest], row.store);
  }
  const spools = runIn(tx, sql`SELECT * FROM ${SPOOL} WHERE until_at <= ${now} LIMIT ${LOOKED}`);
  for (const { spool } of spools.map((one) => rowOf(SPOOL, one))) dropSpool(tx, state, spool);
}

/** Looks over the next files of all, where that is due, and lets go each that nothing names. */
function lookOver(tx: Transaction, state: State): void {
  const now = state.instant();
  const due = nextLooking(state, now);
  if (due === null || Date.parse(due) > state.now()) return;
  dropLoads(tx, state);
  const [digestAt = "", storeAt = ""] = (state.kept(SWEEPING) ?? "").split(" ");
  const rows = state
    .rows(
      sql`SELECT * FROM ${FILE} WHERE digest >= ${digestAt} AND (digest > ${digestAt} OR store > ${storeAt})
          ORDER BY digest, store LIMIT ${LOOKED}`,
    )
    .map((row) => rowOf(FILE, row));
  for (const { digest, store, loose } of rows)
    if (loose === null && !namesStill(state, digest, store)) letGo(tx, state, [digest], store);
  const last = rows.length === LOOKED ? rows.at(-1) : undefined;
  if (last !== undefined) return keep(tx, SWEEPING, `${last.digest} ${last.store}`);
  runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${SWEEPING}`);
  keep(tx, SWEPT, state.later(DAY));
}

/** Lets go of what pages loaded whose requests are gone. A purge of a page's document takes the request with it, and not
 *  these, which name no document: they would hold the files, and the addresses, for good. */
function dropLoads(tx: Transaction, state: State): void {
  const left = state.rows(
    sql`SELECT DISTINCT request FROM ${LOAD} WHERE request NOT IN (SELECT request FROM ${REQUEST}) LIMIT ${LOOKED}`,
  );
  for (const { request } of left) letLoadsGo(tx, state, request as CaptureRequestId);
}

/** Marks the next file that was let go and that nothing names, from when on nothing may; one that is named stays. */
function markNext(state: State): FileRow | null {
  for (;;) {
    const [found] = state.rows(
      sql`SELECT * FROM ${FILE} WHERE loose <= ${state.instant()} ORDER BY loose, digest LIMIT 1`,
    );
    if (found === undefined) return null;
    const row = rowOf(FILE, found);
    const { digest, store } = row;
    if (row.state === "clearing") return row;
    const marked = state.transact(null, (tx) => {
      const goes = !namesStill(state, digest, store);
      update(tx, FILE, { digest, store }, goes ? { state: "clearing" } : { loose: null });
      return accept(goes);
    });
    if (marked.ok && marked.value) return { ...row, state: "clearing" };
  }
}
/** Takes a marked file out of its store, and then its row; `false` where the store can't be reached. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function removed(state: State, { digest, store, upload_json: upload }: FileRow): Promise<boolean> {
  const files = storeOf(state, store);
  if (upload !== null && !(await abandonFile(files, upload)).ok) return false;
  const gone = await deleteFile(files, digest);
  if (!gone.ok) {
    if (gone.code === "files_unavailable") return false;
    throw new TypeError(`capture: a file could not be removed (${gone.code})`);
  }
  state.transact(null, (tx) => {
    const row = fileRow(state, digest, store);
    if (row?.spool) releasePieces(tx, state, row.spool);
    return accept(remove(tx, FILE, { digest, store }));
  });
  return true;
}
