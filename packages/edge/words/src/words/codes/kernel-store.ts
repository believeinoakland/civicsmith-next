// The words of `kernel/store`'s codes.

import type * as Store from "@civicsmith/kernel-store";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Store.UnlawfulToHold, "ground">
  | At<Store.Confidential, "ground">
  | At<Store.CourtOrder, "ground">
  | At<Store.LawfulDemand, "ground">
  | Store.HeadScope
  | Store.CorpusScope
  | Store.MeaningScope
  | Store.ProjectScope
  | Store.PublishedScope
  | Store.Exported
  | Store.AdministratorsOnly
  | Store.CompleteCopyOnly
  | Store.LeavesLocked
  | Store.NeverExported
  | Store.TeamCopyKind
  | Store.CapturedFiles
  | Store.PublishedFiles
  | Store.ImportedFiles
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  head: "between_programs",
  corpus: "between_programs",
  meaning: "between_programs",
  project: "between_programs",
} as const satisfies Unworded<Met>;

export const store = vocabulary<Met, typeof UNMET>()({
  unlawful_to_hold: "It is unlawful to hold",
  confidential: "It was given in confidence",
  court_order: "A court ordered it",
  lawful_demand: "A lawful demand requires it",
  published: "Files your team published",
  exported: "Copied out in full",
  administrators_only: "Copied out for administrators alone",
  complete_copy_only: "Copied out in a complete copy alone",
  leaves_locked: "Copied out in a complete copy alone, and locked there",
  never: "Never copied out",
  complete: "A complete copy",
  reduced: "A reduced copy",
  captured: "Files your team captured",
  imported: "Files another team published",
});

export const storeUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
