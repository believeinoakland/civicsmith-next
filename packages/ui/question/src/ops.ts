// The ops this screen asks and presses, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as importing from "@civicsmith/slice-import";
import type * as stances from "@civicsmith/slice-project-stances";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as obligations from "@civicsmith/substrate-obligations";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof citing, "readVersion" | "versionsOf"> &
  Pick<typeof content, "readContent" | "readObservation"> &
  Pick<typeof contradiction, "marksOn"> &
  Pick<typeof importing, "importedFindings"> &
  Pick<typeof stances, "projectBar" | "readStance"> &
  Pick<typeof publicRead, "readPublishedFinding"> &
  Pick<typeof questionReading, "questionHistory" | "readQuestion" | "strengthOf" | "whatIf"> &
  Pick<typeof analysis, "readCalculation"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof obligations, "namesOfObligations">;

/** Every op of this screen, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  heldDocument: opRef("held_document"),
  importedFindings: opRef("imported_findings"),
  labelsOf: opRef("labels_of"),
  marksOn: opRef("marks_on"),
  namesOfObligations: opRef("names_of_obligations"),
  projectBar: opRef("project_bar"),
  projectStanding: opRef("project_standing"),
  questionHistory: opRef("question_history"),
  readCalculation: opRef("read_calculation"),
  readContent: opRef("read_content"),
  readNorm: opRef("read_norm"),
  readObservation: opRef("read_observation"),
  readPublishedFinding: opRef("read_published_finding"),
  readQuestion: opRef("read_question"),
  readStance: opRef("read_project_stance"),
  readText: opRef("read_text"),
  readVersion: opRef("read_version"),
  strengthOf: opRef("strength_of"),
  versionsOf: opRef("versions_of"),
  whatIf: opRef("what_if"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
