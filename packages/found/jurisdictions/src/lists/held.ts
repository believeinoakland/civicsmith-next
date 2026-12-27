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
  { holds: contractsOver50000, sha256: "3ca221226f8936fa824a2c74dccadce96e7f91512d2a1ab3184e810a7b6dd6e5" },
  { holds: answersToComplaints, sha256: "74ec59af3b6c98ce43c2fe2c303a072fe7d42c11580819560fc080768251c8d3" },
];
