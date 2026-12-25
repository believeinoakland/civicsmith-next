// The one index of who names a file, and why one is out of use.
import type { Id } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { clearInTime, fileOf, give, Hold, isHeld, isNamed, runIn, type State } from "./state.ts";
import { FILE, GIVEN, NAMED, NEEDED } from "./tables.ts";

/** Records what names a file, in a transaction on this package's own store, as `nameFile` says. */
export function nameAs(state: State, tx: Transaction, capture: string, named: C.FileNaming): void {
  const file = fileOf(state, capture);
  if (!isHeld(file)) throw new Error("captured files: the file named is held no more");
  if (named.as === "work" || named.as === "outside") {
    const work = named.as === "work" ? named.work : "";
    runIn(
      tx,
      sql`INSERT INTO ${NEEDED} (capture, needed_as, work) VALUES (${capture}, ${named.as}, ${work}) ON CONFLICT DO NOTHING`,
    );
  } else {
    const copy = named.as === "waiting_copy" ? named.copy : "";
    const came = named.as === "entry" ? { name: null, mediaType: null, fetched: false } : named;
    runIn(
      tx,
      sql`INSERT INTO ${NAMED} (capture, document, named_as, copy, name, media_type, fetched, at, bytes, kind, format, checked) VALUES (${capture}, ${named.document}, ${named.as}, ${copy}, ${came.name}, ${came.mediaType}, ${came.fetched ? 1 : 0}, ${state.instant()}, ${file.bytes}, ${file.kind}, ${file.format}, ${file.state}) ON CONFLICT DO NOTHING`,
    );
    // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
    // One made of parts is given once it is read back (`settle`).
    if (named.as !== "entry" && file.state !== "unread") give(state, tx, capture, named.document, named.as);
  }
  runIn(tx, sql`UPDATE ${FILE} SET kept_from = NULL, clear_at = NULL WHERE capture = ${capture}`);
}

export const nameFile: typeof C.nameFile = (hold, tx, capture, named) => {
  const state = Hold.of(hold);
  nameAs(state, joinTransaction(tx, state.given.store), capture, named);
};

export const letFilesGo: typeof C.letFilesGo = (hold, tx, named, captures) => {
  const state = Hold.of(hold);
  const own = joinTransaction(tx, state.given.store);
  /** Removes the names of one file, or with `null` of every file, and answers the files that had one. */
  const removeNames = (capture: string | null): readonly string[] => {
    const [from, to] = capture === null ? ["", "g"] : [capture, capture];
    if (named === "outside" || "work" in named) {
      const [as, work] = named === "outside" ? ["outside", ""] : ["work", named.work];
      return runIn(
        own,
        sql`DELETE FROM ${NEEDED} WHERE needed_as = ${as} AND work = ${work} AND capture BETWEEN ${from} AND ${to} RETURNING capture`,
      ).map((row) => String(row.capture));
    }
    const copy = named.as === "waiting_copy" ? named.copy : null;
    return runIn(
      own,
      sql`DELETE FROM ${NAMED} WHERE document = ${named.document} AND named_as = ${named.as} AND (${copy} IS NULL OR copy = ${copy}) AND capture BETWEEN ${from} AND ${to} RETURNING capture`,
    ).map((row) => String(row.capture));
  };
  const gone = new Set((captures ?? [null]).flatMap(removeNames));
  for (const capture of gone) {
    runIn(
      own,
      sql`DELETE FROM ${GIVEN} WHERE capture = ${capture} AND (document, named_as) NOT IN (SELECT document, named_as FROM ${NAMED} WHERE capture = ${capture})`,
    );
    const file = fileOf(state, capture);
    if (file !== null && !isNamed(state, capture)) clearInTime(state, own, file);
  }
};

export const namingOf: typeof C.namingOf = (hold, capture) =>
  Hold.of(hold)
    .rows(sql`SELECT DISTINCT document, named_as FROM ${NAMED} WHERE capture = ${capture} ORDER BY document, named_as`)
    .map((row) => ({ document: String(row.document) as Id<string>, as: String(row.named_as) as "document" }));

export const waitsOutside: typeof C.waitsOutside = (hold, capture) =>
  Hold.of(hold).rows(sql`SELECT 1 FROM ${NEEDED} WHERE capture = ${capture} AND needed_as = 'outside'`).length > 0;

const UNREADABLE = "uses_unreadable";
export const whyOutOfUse: typeof C.whyOutOfUse = (hold, document, capture) => {
  const { use } = Hold.of(hold);
  if (use === null) return UNREADABLE;
  try {
    const answer: unknown = use(document, [capture]);
    if (typeof answer !== "object" || answer === null || !("use" in answer)) return UNREADABLE;
    if (answer.use === "released") return null;
    if (answer.use !== "held" || !("code" in answer) || typeof answer.code !== "string") return UNREADABLE;
    return /^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(answer.code) ? (answer.code as C.HeldFrom) : UNREADABLE;
  } catch {
    // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
    return UNREADABLE;
  }
};
