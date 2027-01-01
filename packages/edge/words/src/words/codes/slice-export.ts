// The words of `slice/export`'s codes.

import type * as Export from "@civicsmith/slice-export";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Export.TableStated, "carried">
  | At<Export.PageEntry, "entry">
  | At<Export.MarkersEntry, "entry">
  | At<Export.SourcePageEntry, "entry">
  | At<Export.CopyAsking, "stands">
  | At<Export.SourcePartsProgress, "stands">
  | Export.FileHolding
  | Export.RenderingFormat
  | Export.TeamCopyKind
  | Export.LeftOutCode
  | Export.LacksCode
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
  | Export.SignatureFault
  | Export.SourcesMisstated
  | Export.SourcePageMissing
  | Export.SourcePageAltered
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  page: "shape",
  markers: "shape",
  source_page: "shape",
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
  sources: "Who your team's sources are and what is held of them is left out.",
  sources_unlocked:
    "What leaves only locked, about a source, about who gave something, or about which cover name is whose, is left out where nobody who may see it chose a passphrase in time. Only the members it concerns are told whether anything was.",
  giver_words: "Words that members may read and that may name who gave something are left out.",
  waiting_files: "Files still waiting in the inbox are left out.",
  earlier_parts: "The locked parts of an earlier copy that was put back here are left out, opened or not.",
  held_copies: "Where a locked copy of something removed stays for a litigation hold, it is left out.",
  cover_names:
    "Which cover name goes with whose handle is left out. An administrator gives each member one anew after a move. What was sent or published under a cover name goes along as it went out, so whoever compares it with who wrote it may still tell whose it is.",
  own_ties: "The ties members declared are left out. Each member declares theirs anew after a move.",
  people_contacts:
    "Addresses and other contacts that documents state of people are left out. They are recorded anew after a move, from the same documents.",
  standing_questions: "Members' standing questions are left out. Each member sets theirs up anew after a move.",
  reminders: "Members' reminders are left out. Each member sets theirs anew after a move.",
  security_tools: "The security tools your team connected are left out. They are connected anew after a move.",
  waits: "Waiting to be begun",
  lapsed: "Not begun in time",
  begun: "Being taken",
  completed: "Finished",
  withdrawn: "Withdrawn",
  ended: "Ended before it was finished",
  elsewhere: "Signed for before your team's record was put back here",
  choosing: "Members are choosing passphrases",
  making: "The locked parts are being made",
  made: "The locked parts can be taken",
  private_leads: "Leads their authors have not shared are left out.",
  party_in_words: "A person described only in words is left out, since that may tell where somebody lives.",
  place_in_words: "A place described only in words is left out, since it may be a home.",
  parcel: "A parcel of land is left out, since it may be a home.",
  title_in_words: "A title is left out, since it may tell where somebody lives.",
  standing_in_words:
    "A source's own words on how settled a figure is are left out, since they may hold an address or a phone number, or are of a text that only members may read.",
  verified: "The copy is whole and unchanged.",
  verified_with_remarks: "The copy is unchanged since it was made, with remarks.",
  not_verified: "The copy is not whole, or was changed.",
  fingerprint_unknown: "You gave no fingerprint, so it can't be told whether this is the copy you mean.",
  tables_unknown: "It isn't known which parts this copy should have.",
  signer_unknown:
    "You gave no fingerprint, so it can't be told whether an administrator of the team signed for a complete copy, nor whether it was this one.",
  signature_unjudged:
    "What was signed for this complete copy can't be checked on this machine, so it isn't known whether its signature matches.",
  parts_sealed:
    "The locked parts can't be looked into, so it isn't known what they hold, whose they are, or whether anything stayed out.",
  absent_at_source: "A file was already missing when the copy was made.",
  size_misstated: "A file's size was given wrongly in the record.",
  table_unexpected: "The copy holds a part this release does not recognize.",
  table_unsettled:
    "One part of the record kept changing while it was copied. Something in it may be missing or there twice.",
  table_apart:
    "One part of the record was changed, or may have been, after it was copied and before the copy was finished. Something done then may be in the copy only in part.",
  moment_unstated:
    "The copy was made before copies said whether anything was changed while they were taken, so it can't be told whether something is in it only in part.",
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
  signature_fault: "What was signed for this complete copy does not match its signature.",
  sources_misstated: "The locked parts are not listed as the copy says they were made.",
  source_page_missing: "A page of the locked parts is missing.",
  source_page_altered: "A page of the locked parts was changed.",
});

export const exportedUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
