// The words of `intake/capture`'s codes.

import type * as Capture from "@civicsmith/intake-capture";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Capture.InformationState
  | Capture.Classification
  | Capture.Criticality
  | Capture.GradeBasis
  | Capture.GapToA
  | At<Capture.GradeNote, "owed">
  | Capture.AddressCutBack
  | Capture.PartNotHeld
  | Capture.PageUnreadable
  | At<Capture.Completeness, "rendered">
  | At<Capture.Captured, "outcome">
  | At<Capture.AlreadyHeld, "outcome">
  | At<Capture.AlreadyHeld, "confirmed">
  | Capture.BrowserStopped
  | Capture.CaptureStopped
  | At<Capture.SourceStatus, "status">
  | Capture.RemovalClass
  | At<Capture.CopySaid, "made">
  | At<Capture.DocumentCourse, "did">
  | At<Capture.DocumentCourse, "because">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "html-capture": [
    "source_refused",
    "fetch_failed",
    "too_large",
    "cap_reached",
    "budget_exhausted",
    "deferred",
    "platform_limit",
    "refused_scheme",
    "unresolvable",
    "refused_locator",
    "page_too_large",
    "too_many_references",
    "too_many_links",
    "third_party",
    "outside_the_document",
    "collapsed_srcset_family",
  ],
  fetch: ["failed", "blocked", "still_open"],
} as const satisfies Elsewhere<Met>;

export const capture = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    collected: "Collected",
    verified: "Released for use",
    retired: "Retired",
    fact: "Fact",
    analysis: "Analysis",
    judgment: "Judgment",
    crucial: "Crucial",
    supporting: "Supporting",
    fetched: "because it was fetched from its source",
    archived: "because it was fetched from a web archive",
    member: "because a member brought it in",
    in_person: "because a member made or got it in person",
    container: "because it was taken out of an archive that has this grade",
    page: "because it came as part of a page that has this grade",
    original: "because it was made from an original that has this grade",
    imported: "because it came with another team's published case",
    register_part: "because it is what was kept of a public register's file",
    cited_only: "because only a citation of it is held",
    no_replayable_archive: "No way of capturing here reaches grade A, which takes an archive anybody can play back.",
    timestamp: "a timestamp",
    day_end_timestamp: "the timestamp at the end of the day",
    archive_save: "a copy in a web archive",
    signed_receipt: "a signed receipt",
    address_cut_back: "Its address was shortened, so it can't be asked for again.",
    page_unreadable: "The page that names it can't be read, so what it names isn't known.",
    settled: "The page had finished loading.",
    settled_with_open_requests: "The page had settled, with some parts still loading.",
    timed_out: "The page never finished loading.",
    captured: "Captured",
    already_held: "Your team already holds it.",
    same_bytes: "The file is the same, byte for byte.",
    said_unchanged: "Its source says that it has not changed.",
    browser_stopped: "Your team's browser stopped three times on this page, so it was given up.",
    capture_stopped:
      "Civicsmith stopped three times while working on this address, so it was given up. Its source may well have answered.",
    unchanged: "Unchanged at its source",
    modified: "Changed at its source",
    removed: "Gone from its source",
    unwatchable: "Can't be watched",
    identity: "Who somebody is",
    home_address: "A home address",
    contact: "A way to reach somebody",
    health: "Something about somebody's health",
    child: "Something about a child",
    financial_account: "An account number",
    security: "Something that would endanger security",
    privileged: "Something between a lawyer and a client",
    confidential_source: "Who a source is",
    other: "Something else",
    here: "Made in Civicsmith",
    by_member: "Made by a member",
    weighed: "How much rests on it was said.",
    graded: "Its grade became another.",
    second_sighting: "because a better copy of it came",
    part_unprotected: "because a part of its page came over a connection that is not protected",
    released: "Released for use",
  },
  ELSEWHERE,
);
