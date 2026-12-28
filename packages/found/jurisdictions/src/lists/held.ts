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
  { holds: contractsOver50000, sha256: "938ef535c71e0f38452fbf5257bb6926aa3c7bb27efe5f82693197a615b16a3e" },
  { holds: answersToComplaints, sha256: "befd3fc9254b993ae68477a2296da9742da0399c4b79a929eef7b9b9295bace3" },
  { holds: contractsHarbourBoard, sha256: "5212cf930fbdc3686de8a640dd758fc89fed13c3cef63b220c8417a643962404" },
];
