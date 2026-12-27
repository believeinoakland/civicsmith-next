// What the contract bundle's own files name, for the record to give each only to a call that sees all of it. Contracts'
// reads leave out each name the call may not see; a file's text is one piece, so it is given whole or not at all.
import type { Id } from "@civicsmith/kernel-grammar";
import type { FileReference, FileReferencesReader } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import { type HeldRecord, type HeldVersion, heldVersion, RECORD_PATH, termsPath, versionMade } from "./bundle.ts";
import { type ContractsState, text } from "./state.ts";
import { CONTRACT } from "./tables.ts";

const named = (one: CitedPassage): FileReference => ({
  document: one.document as Id<string>,
  extent: one.extent as never,
});

const clausePassages = (clause: HeldVersion["clauses"][number]): readonly CitedPassage[] => [
  clause.passage,
  ...clause.requires.map((one) => one.quoted),
];

/** Answers what a file of a contract's bundle names. A version's file: the passages of its text, each clause's passage
 *  and requirements, and the document that amended it. The record's own file: the passage of each clause its period
 *  cites, which says where a date was read. `null` for any other file, for a period citing a clause not held, and for a
 *  file that says what was read in a file some document no longer has, which is given to nobody. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function contractFileReferences(state: ContractsState): FileReferencesReader {
  return (file, ctx) => {
    if (file.path === RECORD_PATH) {
      const { contract, period } = JSON.parse(file.text) as HeldRecord;
      const { start, end, longestExtension } = period;
      const names: FileReference[] = [];
      for (const bound of [start, end, longestExtension]) {
        if (bound.stated === false) continue;
        if (bound.stated === "withheld") return null;
        const { version, path } = bound.cites;
        const clause = heldVersion(state, ctx, file.bundle, Number(version)).clauses.find((one) => one.path === path);
        const made = versionMade(state, contract, Number(version));
        if (clause === undefined || made === null || !state.stands(clause.passage, made)) return null;
        names.push(named(clause.passage));
      }
      return names;
    }
    const held = JSON.parse(file.text) as HeldVersion;
    if (file.path !== termsPath(Number(held.version))) return null;
    const amending: readonly FileReference[] = held.amendedBy === null ? [] : [{ id: held.amendedBy as Id<string> }];
    const [row] = state.rows(sql`SELECT entity FROM ${CONTRACT} WHERE bundle = ${file.bundle}`);
    const made = row === undefined ? null : versionMade(state, text(row.entity) as EntityId, Number(held.version));
    const cited = [...held.text, ...held.clauses.flatMap(clausePassages)];
    if (made === null || !cited.every((one) => state.stands(one, made))) return null;
    return [...cited.map(named), ...amending];
  };
}
