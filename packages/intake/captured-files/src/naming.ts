// The one index of who names a file, and why one is out of use.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { fileGoes, joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { fileOf, give, Hold, isHeld, letGoNow, runIn, type State } from "./state.ts";
import { FILE, GIVEN, NAMED, OUTSIDE, WORK } from "./tables.ts";

/** Records what names a file, in a transaction on this package's own store, as `nameFile` says. */
export function nameAs(state: State, tx: Transaction, capture: string, named: C.FileNaming): void {
  const file = fileOf(state, capture);
  if (!isHeld(file)) throw new Error("captured files: the file named is held no more");
  if (named.as === "work")
    runIn(tx, sql`INSERT INTO ${WORK} (capture, work) VALUES (${capture}, ${named.work}) ON CONFLICT DO NOTHING`);
  else if (named.as === "outside")
    runIn(tx, sql`INSERT INTO ${OUTSIDE} (capture) VALUES (${capture}) ON CONFLICT DO NOTHING`);
  else {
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
    if (named === "outside")
      return runIn(own, sql`DELETE FROM ${OUTSIDE} WHERE capture BETWEEN ${from} AND ${to} RETURNING capture`).map(
        (row) => String(row.capture),
      );
    if ("work" in named)
      return runIn(
        own,
        sql`DELETE FROM ${WORK} WHERE work = ${named.work} AND capture BETWEEN ${from} AND ${to} RETURNING capture`,
      ).map((row) => String(row.capture));
    const copy = named.as === "waiting_copy" ? named.copy : null;
    return runIn(
      own,
      sql`DELETE FROM ${NAMED} WHERE document = ${named.document} AND named_as = ${named.as} AND (${copy} IS NULL OR copy = ${copy}) AND capture BETWEEN ${from} AND ${to} RETURNING capture`,
    ).map((row) => String(row.capture));
  };
  const gone = new Set((captures ?? [null]).flatMap(removeNames));
  for (const capture of gone) {
    // Work and what waits outside the record name a file by no document whose removal this could be.
    if (named !== "outside" && "document" in named)
      fileGoes(own, {
        digest: capture as Sha256Hex,
        of: named.document,
        isWhole: named.as === "document",
      });
    runIn(
      own,
      sql`DELETE FROM ${GIVEN} WHERE capture = ${capture} AND (document, named_as) NOT IN (SELECT document, named_as FROM ${NAMED} WHERE capture = ${capture})`,
    );
    letGoNow(state, own, capture);
  }
};

export const namingOf: typeof C.namingOf = (hold, capture) =>
  Hold.of(hold)
    .rows(sql`SELECT DISTINCT document, named_as FROM ${NAMED} WHERE capture = ${capture} ORDER BY document, named_as`)
    .map((row) => ({ document: String(row.document) as Id<string>, as: String(row.named_as) as "document" }));

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const partsNamed: typeof C.partsNamed = (hold, documents) => {
  const asked = JSON.stringify(documents);
  return Hold.of(hold)
    .rows(
      sql`SELECT d.document, p.document AS source FROM ${NAMED} d JOIN ${NAMED} p ON p.capture = d.capture AND p.named_as IN ('part', 'entry') AND p.document <> d.document WHERE d.named_as = 'document' AND d.document IN (SELECT value FROM json_each(${asked}))
        UNION SELECT d.document, p.document FROM ${NAMED} p JOIN ${NAMED} d ON d.capture = p.capture AND d.named_as = 'document' AND d.document <> p.document WHERE p.named_as IN ('part', 'entry') AND p.document IN (SELECT value FROM json_each(${asked}))`,
    )
    .map((row) => ({ document: String(row.document) as Id<string>, source: String(row.source) as Id<string> }));
};

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const filesNamed: typeof C.filesNamed = (hold, document) =>
  Hold.of(hold)
    .rows(
      sql`SELECT DISTINCT capture FROM ${NAMED} WHERE document = ${document} AND named_as IN ('part', 'entry') ORDER BY capture`,
    )
    .map((row) => String(row.capture) as Sha256Hex);

export const waitsOutside: typeof C.waitsOutside = (hold, capture) =>
  Hold.of(hold).rows(sql`SELECT 1 FROM ${OUTSIDE} WHERE capture = ${capture}`).length > 0;

const UNREADABLE = "uses_unreadable";
function heldFrom({ use }: State, document: Id<string>, capture: Sha256Hex): C.HeldFrom | null {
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
}
export const whyOutOfUse: typeof C.whyOutOfUse = (hold, document, capture) =>
  heldFrom(Hold.of(hold), document, capture);

/** The most documents asked about for one file: to ask of more would cost more than to read the file. Each is answered
 *  from rows at hand, so there may be the more of them the larger the file. */
const mostAsked = (bytes: number): number => Math.max(20, Math.ceil(bytes / (16 * 1024)));
/** What the judge's word leaves of a file's bytes: `altered`; `in_doubt`, where they must be read to tell, since it
 *  could not read them or can't be asked, or since no document names the file or too many do; or `sound`, as far as it
 *  knows. */
export type Word = "altered" | "in_doubt" | "sound";
/** Asks whoever judges files whether one that is `held` is altered, of each document that names it as something judged:
 *  each is judged apart, so one may know before another. Altered bytes are the first cause the judge gives, so none
 *  hides them. What it says of a file found sound and given again since the last firing is from before that. It is
 *  `null` for a file in another state. */
export function wordOn(state: State, capture: Sha256Hex): Word | null {
  const file = fileOf(state, capture);
  if (file?.state !== "held") return null;
  if (file.soundFrom !== null && file.soundFrom > state.lastFired()) return "sound";
  const most = mostAsked(file.bytes);
  const naming = state.rows(
    sql`SELECT DISTINCT document FROM ${NAMED} WHERE capture = ${capture} AND named_as <> 'entry' ORDER BY document LIMIT ${most + 1}`,
  );
  let isInDoubt = naming.length === 0 || naming.length > most;
  for (const { document } of naming.slice(0, most)) {
    const why: string | null = heldFrom(state, String(document) as Id<string>, capture);
    if (why === "file_altered") return "altered";
    isInDoubt ||= why === UNREADABLE || why === "file_unreadable";
  }
  return isInDoubt ? "in_doubt" : "sound";
}
