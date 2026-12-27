// What a register's files are to the documents of the record: which they were read from, and which keep rows of them. It is
// told to `intake/text` alone (`FilesRead`), whose `keptFrom` says by it, and by what it knows of documents itself, what
// of a row, a kept file and a file is kept inside the team. Nothing here works that out, and no read, search, refusal or
// log hands out any of it.
import { arrivalsOf, documentFacts, holdersOf, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, State } from "./state.ts";
import { CARRIER, FILE, FILE_ALONE, KEPT_FILE, MEANT } from "./tables.ts";
import { jsonOf, there } from "./values.ts";

/** Notes that a file was read from a document that is held, whether or not the file was noted already. */
export const noteCarrier = (state: State, tx: Transaction, file: number, document: string | null): void => {
  if (document !== null && documentFacts(state.given.capturing, [document as Id<string>])[0] !== null)
    runIn(tx, sql`INSERT INTO ${CARRIER} (file, document) VALUES (${file}, ${document}) ON CONFLICT DO NOTHING`);
};
/** Forgets a document that goes; `intake/text` has written down by then what it was to the files. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetCarrier = (tx: Transaction, document: string): void =>
  void runIn(tx, sql`DELETE FROM ${CARRIER} WHERE document = ${document}`);

/** Whether a file of some bytes was read, of any register. */
export const isRead = (state: State, sha: string): boolean =>
  state.one(
    sql`SELECT 1 AS held FROM ${FILE} WHERE sha256 = ${sha} UNION ALL SELECT 1 AS held FROM ${FILE_ALONE} WHERE sha256 = ${sha} LIMIT 1`,
  ) !== null;

/** The files of some numbers, or of some bytes, by their numbers. */
const filesOf = (
  state: State,
  by: "n" | "sha256",
  list: readonly (number | string)[],
): ReadonlyMap<number, Sha256Hex> =>
  new Map(
    [FILE, FILE_ALONE]
      .flatMap((table) =>
        state.rows(
          by === "n"
            ? sql`SELECT n, sha256 FROM ${table} WHERE n IN (SELECT value FROM json_each(${jsonOf(list)}))`
            : sql`SELECT n, sha256 FROM ${table} WHERE sha256 IN (SELECT value FROM json_each(${jsonOf(list)}))`,
        ),
      )
      .map((row) => [Number(row.n), String(row.sha256) as Sha256Hex]),
  );

/** What `intake/text` is told. A copy that took a kept file's place keeps its rows as that did, and one that is filed and
 *  not held here yet keeps those it is to hold. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const filesRead: typeof C.filesRead = (registers) => {
  const state = State.of(registers);
  return {
    of: (documents, files) => {
      const [asked, named] = [new Set(documents), filesOf(state, "sha256", files)];
      const [list, numbers] = [jsonOf(documents), jsonOf([...named.keys()])];
      const isAsked = (document: string, file: number): boolean => asked.has(document) || named.has(file);
      const kept = state.rows(
        sql`SELECT document, file FROM ${KEPT_FILE} WHERE document IS NOT NULL AND file IS NOT NULL AND stands <> 'gone' AND (document IN (SELECT value FROM json_each(${list})) OR file IN (SELECT value FROM json_each(${numbers})))`,
      );
      const meant = state.rows(sql`SELECT * FROM ${MEANT}`).flatMap((row) => {
        const document = filedAs(state, { sha256: String(row.sha256) as Sha256Hex, at: String(row.at) });
        return document !== null && isAsked(document, Number(row.file)) ? [{ document, file: row.file }] : [];
      });
      const sources = state.rows(
        sql`SELECT document, file FROM ${CARRIER} WHERE document IN (SELECT value FROM json_each(${list})) OR file IN (SELECT value FROM json_each(${numbers}))`,
      );
      const found = [
        ...[...kept, ...meant].map(({ document, file }) => ({ document, file, as: "kept" as const })),
        ...sources.map(({ document, file }) => ({ document, file, as: "source" as const })),
      ];
      if (found.length === 0) return [];
      const bytes = filesOf(state, "n", [...new Set(found.map(({ file }) => Number(file)))]);
      return found.map(({ as, document, file }) => ({
        as,
        document: String(document),
        file: there(bytes.get(Number(file)), "the file of a kept file"),
      }));
    },
    files: () =>
      [FILE, FILE_ALONE].flatMap((table) =>
        state.rows(sql`SELECT DISTINCT sha256 FROM ${table}`).map(({ sha256 }) => String(sha256) as Sha256Hex),
      ),
  };
};

/** The document that was filed under a meaning, if it was: its bytes are nobody else's, so it is the one that arrived as a
 *  register's part since. */
export const filedAs = (
  state: State,
  { sha256, at }: { readonly sha256: Sha256Hex; readonly at: string },
): InformationId | null =>
  holdersOf(state.given.capturing, sha256).find(({ document }) => {
    const [first] = arrivalsOf(state.given.capturing, document);
    return first?.came === "register_part" && first.at >= at;
  })?.document ?? null;
