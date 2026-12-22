// What the contract bundle's own files name, for the record to give each only to a call that sees all of it. Contracts'
// reads leave out each name the call may not see; a file's text is one piece, so it is given whole or not at all.
import type { Id } from "@civicsmith/kernel-grammar";
import type { FileReference, FileReferencesReader } from "@civicsmith/kernel-record";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { type HeldRecord, type HeldVersion, heldVersion, RECORD_PATH, termsPath } from "./bundle.ts";
import type { ContractsState } from "./state.ts";

const named = (one: CitedPassage): FileReference => ({
  document: one.document as Id<string>,
  extent: one.extent as never,
});

const clausePassages = (clause: HeldVersion["clauses"][number]): readonly FileReference[] => [
  named(clause.passage),
  ...clause.requires.map((one) => named(one.quoted)),
];

/** Answers what a file of a contract's bundle names. A version's file: the passages of its text, each clause's passage
 *  and requirements, and the document that amended it. The record's own file: the passage of each clause its period
 *  cites, which says where a date was read. `null` for any other file, and for a period citing a clause not held. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function contractFileReferences(state: ContractsState): FileReferencesReader {
  return (file, ctx) => {
    if (file.path === RECORD_PATH) {
      const { start, end, longestExtension } = (JSON.parse(file.text) as HeldRecord).period;
      const names: FileReference[] = [];
      for (const bound of [start, end, longestExtension]) {
        if (bound.stated === false) continue;
        if (bound.stated === "withheld") return null;
        const { version, path } = bound.cites;
        const clause = heldVersion(state, ctx, file.bundle, Number(version)).clauses.find((one) => one.path === path);
        if (clause === undefined) return null;
        names.push(named(clause.passage));
      }
      return names;
    }
    const held = JSON.parse(file.text) as HeldVersion;
    if (file.path !== termsPath(Number(held.version))) return null;
    const amending: readonly FileReference[] = held.amendedBy === null ? [] : [{ id: held.amendedBy as Id<string> }];
    return [...held.text.map(named), ...held.clauses.flatMap(clausePassages), ...amending];
  };
}
