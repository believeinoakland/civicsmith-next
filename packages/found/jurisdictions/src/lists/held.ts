// The lists of rule questions that are shipped, each in a file of its own that holds its newest version, with the digest
// of that version. A list once shipped is never edited in place: its next version takes the file, with a higher `version`
// and what it corrects, and `past.ts` gets the line of the one before, its digest taken from here. A change of the data
// alone leaves the digest wrong, which the package's tests tell.
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
import type { JsonValue } from "../../contract.ts";
import { answersToComplaints } from "./test-port-ellery/port-ellery-answers-to-complaints.ts";
import { contractsHarbourBoard } from "./test-port-ellery/port-ellery-contracts-harbour-board.ts";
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
  { holds: contractsOver50000, sha256: "abd22d75ef21872b9d588ff790c8cbf988034665e119623dee93b7d411a57344" },
  { holds: answersToComplaints, sha256: "9c431ddced996f486739c9d05a06041828d80a8987dde468a923f4a5fdf260da" },
  { holds: contractsHarbourBoard, sha256: "1438b47c1a6438efb70c3c34c279ddd6630c9d212a58b6874a89549ee47b36a7" },
];
