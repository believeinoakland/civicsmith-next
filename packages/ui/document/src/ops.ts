// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as acquisition from "@civicsmith/intake-acquisition";
import type * as capture from "@civicsmith/intake-capture";
import type * as sources from "@civicsmith/intake-sources";
import type * as content from "@civicsmith/slice-content";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as inquiry from "@civicsmith/slice-inquiry";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof acquisition,
  "besideText" | "compareCaptures" | "pagesOf" | "picturesOf" | "readText" | "readingsOf" | "textOf" | "unreadOf"
> &
  Pick<
    typeof capture,
    "captureAccounts" | "heldAt" | "heldDocument" | "linkVerdicts" | "linksOf" | "observationsOf" | "partsOf"
  > &
  Pick<typeof content, "contentOfDocument"> &
  Pick<typeof contradiction, "marksOn"> &
  Pick<typeof inquiry, "readQuestion" | "restingOn"> &
  Pick<typeof sources, "sourcesOf">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  besideText: opRef("beside_text"),
  captureAccounts: opRef("capture_accounts"),
  compareCaptures: opRef("compare_captures"),
  contentOfDocument: opRef("content_of_document"),
  heldAt: opRef("held_at"),
  heldDocument: opRef("held_document"),
  linkVerdicts: opRef("link_verdicts"),
  linksOf: opRef("links_of"),
  marksOn: opRef("marks_on"),
  observationsOf: opRef("observations_of"),
  pagesOf: opRef("pages_of"),
  partsOf: opRef("parts_of"),
  picturesOf: opRef("pictures_of"),
  readQuestion: opRef("read_question"),
  readText: opRef("read_text"),
  readingsOf: opRef("readings_of"),
  restingOn: opRef("resting_on"),
  sourcesOf: opRef("sources_of"),
  textOf: opRef("text_of"),
  unreadOf: opRef("unread_of"),
};

/** What an op answers. */
export type AnswerOf<O> = RefOf<O> extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
