// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as acquisition from "@civicsmith/intake-acquisition";
import type * as capture from "@civicsmith/intake-capture";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as finding from "@civicsmith/slice-find";
import type * as following from "@civicsmith/slice-following";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as looks from "@civicsmith/slice-looks";
import type * as standing from "@civicsmith/slice-standing";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as money from "@civicsmith/substrate-money";
import type * as norms from "@civicsmith/substrate-norms";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as ties from "@civicsmith/substrate-ties";
import type * as time from "@civicsmith/substrate-time";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof finding,
  | "browse"
  | "countMatches"
  | "countValues"
  | "findInThis"
  | "holdSelection"
  | "mySelections"
  | "readSelection"
  | "releaseSelection"
  | "search"
  | "vocabulary"
> &
  Pick<typeof acquisition, "cellsIn" | "interpretPart"> &
  Pick<typeof capture, "heldDocument"> &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof instance, "teamZone"> &
  Pick<typeof following, "clearSecondLook" | "flagSecondLook" | "markWatched"> &
  Pick<typeof inquiry, "citeLeg" | "questions"> &
  Pick<typeof looks, "readFrontier"> &
  Pick<typeof standing, "askStanding"> &
  Pick<typeof analysis, "declareTable"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof money, "recordFact"> &
  Pick<typeof norms, "declareNorm"> &
  Pick<typeof organisations, "recordPersonFact"> &
  Pick<typeof ties, "readTheme" | "themes"> &
  Pick<typeof time, "recordDatedFacts">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  askStanding: opRef("ask_standing"),
  browse: opRef("browse"),
  cellsIn: opRef("cells_in"),
  citeLeg: opRef("cite_leg"),
  clearSecondLook: opRef("clear_second_look"),
  countMatches: opRef("count_matches"),
  countValues: opRef("count_values"),
  declareNorm: opRef("declare_norm"),
  declareTable: opRef("declare_table"),
  findInThis: opRef("find_in_this"),
  flagSecondLook: opRef("flag_second_look"),
  heldDocument: opRef("held_document"),
  holdSelection: opRef("hold_selection"),
  interpretPart: opRef("interpret_part"),
  labelsOf: opRef("labels_of"),
  markWatched: opRef("mark_watched"),
  mySelections: opRef("my_selections"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  readFrontier: opRef("read_frontier"),
  readSelection: opRef("read_selection"),
  readTheme: opRef("read_theme"),
  recordDatedFacts: opRef("record_dated_facts"),
  recordFact: opRef("record_money_fact"),
  recordPersonFact: opRef("record_person_fact"),
  releaseSelection: opRef("release_selection"),
  search: opRef("search"),
  teamZone: opRef("team_zone"),
  themes: opRef("themes"),
  vocabulary: opRef("vocabulary"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
