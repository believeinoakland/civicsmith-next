// The words of `slice/public-read`'s codes.

import type * as PublicRead from "@civicsmith/slice-public-read";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<PublicRead.InBandStamp, "format">
  | PublicRead.TeamUnrecorded
  | PublicRead.TeamUntold
  | PublicRead.LogoMedia
  | PublicRead.StakeNone
  | PublicRead.StakeUntold
  | PublicRead.TeamKind
  | At<PublicRead.DomainUnasked, "why">
  | At<PublicRead.DomainCheck, "verdict">
  | At<PublicRead.DomainCheck, "why">
  | At<PublicRead.TeamPage, "at">
  | PublicRead.PublicFormat
  | At<PublicRead.CasesPage, "at">
  | At<PublicRead.CasePage, "at">
  | At<PublicRead.CasePage, "asked">
  | At<PublicRead.EditionShown, "document.shown">
  | At<PublicRead.SignedStatement, "over">
  | At<PublicRead.FindingPage, "at">
  | At<PublicRead.DocketPage, "at">
  | At<PublicRead.EntryPage, "at">
  | At<PublicRead.SealsPage, "at">
  | At<PublicRead.FingerprintPage, "at">
  | At<PublicRead.FingerprintPage, "found">
  | At<PublicRead.CheckerPage, "at">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-stamp/1": "format",
  team: "shape",
  "civicsmith-public/1": "format",
  cases: "shape",
  case: "shape",
  finding: "shape",
  docket: "shape",
  entry: "shape",
  seals: "shape",
  fingerprint: "shape",
  checker: "shape",
} as const satisfies Unworded<Met>;

export const publicRead = vocabulary<Met, typeof UNMET>()({
  team_unrecorded: "This team has not said what it is called.",
  team_untold: "It can't be told just now which team this is.",
  "image/png": "PNG picture",
  "image/jpeg": "JPEG picture",
  stake_none: "Nobody on the team has declared a stake in this matter.",
  stake_untold: "It can't be told just now whether anybody on the team has a stake in this matter.",
  professional: "Professional",
  issue_specific: "For one issue",
  neighborhood_or_community: "Neighborhood or community",
  catch_all: "For anything public",
  host_held: "The site is being left alone for a while.",
  requests_spent: "As many sites were asked as may be in one day.",
  own_hosts_unread: "Your team's own addresses can't be read just now.",
  verified: "Verified",
  absent: "Not verified, because the file is not there",
  mismatched: "Not verified, because the file does not match",
  undetermined: "Undetermined",
  no_file: "There is no file at the address shown.",
  redirected: "The address leads somewhere else.",
  other_address: "The file names another address.",
  other_team: "The file names another team.",
  not_the_file: "What is there is not the file.",
  no_answer: "The site did not answer.",
  other_answer: "The site gave an answer that can't be used.",
  no_team: "Your team's name has not been recorded.",
  no_origin: "The address of your team's Civicsmith is not known.",
  not_checked: "It has not been checked yet.",
  this_edition: "You asked for this edition.",
  newest: "You asked for the newest edition.",
  whole: "The whole document",
  in_part: "The document, with parts withheld",
  withheld: "Withheld",
  deleted: "Deleted",
  published: "A file with this fingerprint is published here.",
  not_published: "No file with this fingerprint is published here.",
});

export const publicReadUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
