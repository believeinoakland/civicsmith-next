// Which documents have a register's file, since it is noted once, whichever of them it was read from first: each that it
// was read from, and each that has its bytes or names them as a file of its own. Of one that is expunged the id stays,
// sealed, for as long as rows of the file are held or a text is declared from it: a row is kept by it as before. Whoever
// can open the administrators' part of a copy can read there which removed documents had which file. The program alone
// uses it: no read, search, refusal or log hands out any of it.
import { documentFacts, holdersOf } from "@civicsmith/intake-capture";
import { keptFrom } from "@civicsmith/intake-text";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { barKey, barKeyDrawn, runIn, type State, textOrNull } from "./state.ts";
import { CARRIER, FILE, FILE_ALONE, KEPT_FILE, MEANT } from "./tables.ts";
import { jsonOf } from "./values.ts";

// ---- the seal ----

/** An id is filled up to this, so that its length tells nothing. */
const FILLED_TO = 64;
const HEX = 16;
const crossed = (secret: string, salt: string, bytes: readonly number[]): readonly number[] => {
  const stream = [0, 1].map((n) => sha256(`${secret}\ncarrier\n${salt}\n${n}`)).join("");
  return bytes.map((byte, at) => byte ^ Number.parseInt(stream.slice(2 * at, 2 * at + 2), HEX));
};
const checkOf = (secret: string, salt: string, document: string): string =>
  sha256(`${secret}\ncarrier\n${salt}\n${document}`).slice(0, 2 * HEX);
function sealed(secret: string, salt: string, document: string): string {
  const bytes = crossed(
    secret,
    salt,
    Array.from(document.padEnd(FILLED_TO), (one) => one.charCodeAt(0)),
  );
  return [salt, checkOf(secret, salt, document), bytes.map((one) => one.toString(HEX).padStart(2, "0")).join("")].join(
    ".",
  );
}
/** The id that was sealed, `null` where the secret is not the one it was sealed by. */
function opened(secret: string | null, gone: string): string | null {
  const [salt = "", check, said = ""] = gone.split(".");
  if (secret === null) return null;
  const bytes = Array.from({ length: said.length / 2 }, (_, at) =>
    Number.parseInt(said.slice(2 * at, 2 * at + 2), HEX),
  );
  const document = String.fromCharCode(...crossed(secret, salt, bytes)).trimEnd();
  return checkOf(secret, salt, document) === check ? document : null;
}

// ---- who has a file ----

const isHeld = (state: State, document: string): boolean =>
  documentFacts(state.given.capturing, [document as Id<string>])[0] !== null;

/** The documents that have a file of these bytes, or had it as they were expunged; `"untold"` where one that did can't be
 *  read any more. */
export function carriersOf(state: State, sha: string): ReadonlySet<string> | "untold" {
  const found = new Set(holdersOf(state.given.capturing, sha as never).map(({ document }) => String(document)));
  for (const { register, document, gone } of state.rows(
    sql`SELECT f.register, c.document, c.gone FROM ${CARRIER} c JOIN (SELECT n, register FROM ${FILE} WHERE sha256 = ${sha} UNION ALL SELECT n, register FROM ${FILE_ALONE} WHERE sha256 = ${sha}) f ON f.n = c.file`,
  )) {
    const one = textOrNull(document) ?? opened(barKey(state, String(register)), String(gone));
    if (one === null) return "untold";
    found.add(one);
  }
  return found;
}
/** Notes that a file was read from a document that is held, whether or not the file was noted already. */
export const noteCarrier = (state: State, tx: Transaction, file: number, document: string | null): void => {
  if (document !== null && isHeld(state, document))
    runIn(tx, sql`INSERT INTO ${CARRIER} (file, document) VALUES (${file}, ${document}) ON CONFLICT DO NOTHING`);
};

/** Seals, before a document goes, that it had the files it had. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function leaveCarrier(state: State, tx: Transaction, document: string): void {
  const files = runIn(
    tx,
    sql`SELECT n, register, sha256 FROM ${FILE} UNION ALL SELECT n, register, sha256 FROM ${FILE_ALONE}`,
  );
  const noted = new Set(
    runIn(tx, sql`DELETE FROM ${CARRIER} WHERE document = ${document} RETURNING file`).map(({ file }) => Number(file)),
  );
  const having = new Map<string, boolean>();
  const isHolder = (sha: string): boolean => {
    const known =
      having.get(sha) ??
      holdersOf(state.given.capturing, sha as never).some((holder) => String(holder.document) === document);
    having.set(sha, known);
    return known;
  };
  for (const { n = null, register, sha256: sha } of files) {
    if (!noted.has(Number(n)) && !isHolder(String(sha))) continue;
    const gone = sealed(barKeyDrawn(state, tx, String(register)), state.drawn(), document);
    runIn(tx, sql`INSERT INTO ${CARRIER} (file, gone) VALUES (${n}, ${gone})`);
  }
}
/** Takes away what is sealed of a file of which nothing is held any more once a document is gone, neither rows nor a
 *  document that has it, unless a text is declared still from the one that went; that is looked at again as the next
 *  document goes. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function dropCarriers(state: State, tx: Transaction, document: string): void {
  const rows = runIn(
    tx,
    sql`SELECT c.n, c.gone, f.register, f.sha256 FROM ${CARRIER} c JOIN (SELECT n, register, sha256 FROM ${FILE} UNION ALL SELECT n, register, sha256 FROM ${FILE_ALONE}) f ON f.n = c.file WHERE c.gone IS NOT NULL`,
  );
  if (rows.length === 0) return;
  const keptIn = keptFrom(state.given.text, null);
  const needed = new Map<string, boolean>();
  const isNeeded = (sha: string): boolean => {
    const known = needed.get(sha) ?? isAnyHeld(state, tx, sha, document);
    needed.set(sha, known);
    return known;
  };
  for (const { n = null, gone, register, sha256: sha } of rows) {
    if (isNeeded(String(sha))) continue;
    const one = opened(barKey(state, String(register)), String(gone));
    if (one !== null && keptIn(one, "above") === null) runIn(tx, sql`DELETE FROM ${CARRIER} WHERE n = ${n}`);
  }
}
/** Whether a document is held, other than one that goes, that has a file or keeps rows of it. */
function isAnyHeld(state: State, tx: Transaction, sha: string, going: string): boolean {
  const { capturing } = state.given;
  const files = jsonOf(
    runIn(
      tx,
      sql`SELECT n FROM ${FILE} WHERE sha256 = ${sha} UNION ALL SELECT n FROM ${FILE_ALONE} WHERE sha256 = ${sha}`,
    ).map(({ n }) => Number(n)),
  );
  return (
    holdersOf(capturing, sha as never).some((holder) => String(holder.document) !== going) ||
    runIn(tx, sql`SELECT file FROM ${MEANT} WHERE file IN (SELECT value FROM json_each(${files})) LIMIT 1`).length >
      0 ||
    runIn(
      tx,
      sql`SELECT document FROM ${KEPT_FILE} WHERE document IS NOT NULL AND file IN (SELECT value FROM json_each(${files})) UNION SELECT document FROM ${CARRIER} WHERE document IS NOT NULL AND file IN (SELECT value FROM json_each(${files}))`,
    ).some(({ document }) => document !== going && isHeld(state, String(document)))
  );
}
