// The words of `slice/export`'s codes.

import type * as Export from "@civicsmith/slice-export";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Export.TableStated, "carried">
  | At<Export.PageEntry, "entry">
  | At<Export.MarkersEntry, "entry">
  | Export.FileHolding
  | Export.RenderingFormat
  | Export.TeamCopyKind
  | Export.LeftOutCode
  | Export.RenderingWithheld
  | At<Export.ExportVerdict, "verdict">
  | Export.UncheckedCode
  | Export.RemarkCode
  | Export.PageMissing
  | Export.WithheldCarried
  | Export.TableUnstated
  | Export.TableMisstated
  | Export.TableUnread
  | Export.CountsDiffer
  | Export.RowUnreadable
  | Export.RowMisplaced
  | Export.FileUnlisted
  | Export.FileStray
  | Export.FileMissing
  | Export.TextMissing
  | Export.TextAltered
  | Export.HistoryBroken
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  page: "shape",
  markers: "shape",
} as const satisfies Unworded<Met>;

export const exported = vocabulary<Met, typeof UNMET>()({
  rows: "All of it is copied out.",
  rule: "It is worked out again from the rest.",
  none: "It is not copied out.",
  whole: "Whole",
  in_parts: "In parts",
  absent: "Not there",
  ftm_events: "Events (FollowTheMoney)",
  ocel: "Events (OCEL)",
  popolo: "People and organizations (Popolo)",
  ftm_people: "People and organizations (FollowTheMoney)",
  ftm_money: "Money (FollowTheMoney)",
  ocds: "Contracts (Open Contracting)",
  fiscal_data_package: "Budget and spending (Fiscal Data Package)",
  complete: "Complete copy",
  reduced: "Reduced copy",
  private_leads: "Leads their authors have not shared are left out.",
  party_in_words: "A person described only in words is left out, since that may tell where somebody lives.",
  place_in_words: "A place described only in words is left out, since it may be a home.",
  parcel: "A parcel of land is left out, since it may be a home.",
  title_in_words: "A title is left out, since it may tell where somebody lives.",
  verified: "The copy is whole and unchanged.",
  verified_with_remarks: "The copy is unchanged since it was made, with remarks.",
  not_verified: "The copy is not whole, or was changed.",
  fingerprint_unknown: "You gave no fingerprint, so it can't be told whether this is the copy you mean.",
  tables_unknown: "It isn't known which parts this copy should have.",
  absent_at_source: "A file was already missing when the copy was made.",
  size_misstated: "A file's size was given wrongly in the record.",
  table_unexpected: "The copy holds a part this release does not recognize.",
  table_unsettled:
    "One part of the record kept changing while it was copied. Something in it may be missing or there twice.",
  page_missing: "A page is missing.",
  withheld_carried: "The copy holds something that has to stay out of it.",
  table_unstated: "The copy does not say what became of one part of the record.",
  table_misstated: "The copy says something wrong about one part of the record.",
  table_unread: "One part of the record could not be followed.",
  counts_differ: "A number the copy gives is not what it holds.",
  row_unreadable: "A row can't be read.",
  row_misplaced: "A row stands in the wrong place.",
  file_unlisted: "A file is used and not listed.",
  file_stray: "A file is listed and nothing uses it.",
  file_missing: "A file is missing.",
  text_missing: "A text is missing.",
  text_altered: "A text was changed.",
  history_broken: "The history of something has a gap.",
});

export const exportedUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
