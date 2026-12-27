// The lists of rule questions that are shipped, each in a file of its own that holds its newest version, with the digest
// of that version. A list once shipped is never edited in place: its next version takes the file, with a higher `version`
// and what it corrects, and `past.ts` gets the line of the one before, its digest taken from here. A change of the data
// alone leaves the digest wrong, which the package's tests tell.
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
import type { JsonValue } from "../../contract.ts";
import { answersToComplaints } from "./test-port-ellery/port-ellery-answers-to-complaints.ts";
import { contractsOver50000 } from "./test-port-ellery/port-ellery-contracts-over-50000.ts";

/** What this package itself reads of a list; the rest is `found/rule-questions`' to know. */
export type ListData = {
  readonly list: string;
  readonly version: number;
  readonly rule: {
    readonly citation: string;
    readonly title: string;
    readonly text: string;
    readonly printings: readonly string[];
    readonly [field: string]: JsonValue;
  };
  readonly [field: string]: JsonValue;
};

export const heldLists: readonly { readonly holds: ListData; readonly sha256: string }[] = [
  { holds: contractsOver50000, sha256: "e990c4acfa074c1bd23c6d67a43aafaf6f40e5bf479eaa56bb70c12c0b79448d" },
  { holds: answersToComplaints, sha256: "5a8e5830c46e9b88935c79b711a68801eb31cd9e92f38490c62d8ce2fec7ec3c" },
];
