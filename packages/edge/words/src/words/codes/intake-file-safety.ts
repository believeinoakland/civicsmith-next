// The words of `intake/file-safety`'s codes.

import type * as FileSafety from "@civicsmith/intake-file-safety";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | FileSafety.HeldWhy
  | FileSafety.NextTry
  | At<FileSafety.HoldRelease, "how">
  | At<FileSafety.HoldFinding, "is">
  | At<FileSafety.VerdictNote, "looked">
  | At<FileSafety.VerdictNote, "tool">
  | FileSafety.ActivePart
  | At<FileSafety.FileUse, "use">
  | At<FileSafety.FileUse, "by">
  | At<FileSafety.ThreatGrade, "threat">
  | At<FileSafety.DeeperCheck, "state">
  | At<FileSafety.DeeperCheck, "parts.tool">
  | At<FileSafety.DeeperCheck, "passedOver.why">
  | At<FileSafety.OriginalOpens, "opens">
  | FileSafety.OpeningWarning
  | FileSafety.FileNotInUse
  | FileSafety.ScanNotFresh
  | At<FileSafety.ViewShown, "view">
  | At<FileSafety.ViewShown, "why">
  | At<FileSafety.SafeCopy, "copy">
  | At<FileSafety.SecurityTool, "state">
  | FileSafety.FindingKind
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "file-scanner": [
    "clamav",
    "scanii",
    "metadefender-cloud",
    "metadefender-core",
    "icap",
    "defender-storage",
    "sophos-intelix",
    "opswat-deep-cdr",
    "glasswall-halo",
    "joe-sandbox",
    "vmray",
    "falcon-sandbox",
    "wildfire",
    "cloudflare-intel",
    "google-web-risk",
    "splunk-hec",
    "sentinel",
    "google-secops",
    "elastic",
    "syslog-tls",
    "https-webhook",
  ],
  refusal: ["budget_spent", "over_tools_size"],
} as const satisfies Elsewhere<Met>;

export const fileSafety = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    awaiting_scan: "It is waiting to be checked.",
    scanner_absent: "Your team has no file scanner.",
    scanner_unreachable: "The file scanner did not answer.",
    signatures_absent: "The file scanner has no list of threats yet.",
    signatures_stale: "The file scanner's list of threats is out of date.",
    scan_undecided: "The file scanner could not decide.",
    file_unreadable: "The file could not be read.",
    file_altered: "The file is not the one that was brought in.",
    scan_hold: "The file scanner found a threat in it.",
    encrypted: "It is locked with a password, so it can't be checked.",
    unscannable: "The file scanner can't look inside a file of this kind.",
    too_large: "It is too large to be checked.",
    wait: "Wait",
    deeper_check: "Ask for a deeper check",
    release_hold: "Two members can release it",
    copy_without_password: "Bring in a copy without the password",
    readable_copy: "Bring in a copy that can be read",
    tell_administrator: "Tell an administrator",
    members: "Released by two members",
    second_engine: "Released by a second scanner",
    found: "A threat was found.",
    warned: "There was a warning.",
    scan: "Scan",
    sandbox: "Opened in a closed room",
    address: "Its address was looked up",
    copy: "A rebuilt copy",
    structure: "What it is made of",
    macros: "Macros",
    script: "Script",
    open_action: "Something that runs when it is opened",
    form_action: "A form that sends what is typed",
    launch: "Something that starts another program",
    control: "A control that can act",
    embedded_object: "An object from another program",
    embedded_file: "A file inside it",
    rich_media: "Sound, video or something that moves",
    outside_reference: "Something fetched from outside when it is opened",
    released: "May be used",
    held: "Held back",
    clear_verdict: "Checked, and nothing was found.",
    hold_released: "The hold was released.",
    low: "Little risk to open",
    high: "Risky to open",
    waiting: "Waiting",
    running: "Being checked",
    ended: "Ended",
    no_longer_on: "The tool is no longer switched on.",
    limited_since: "The document has been limited to certain projects since.",
    in_one_step: "Opens at once",
    after_warnings: "Opens after you confirm the warnings",
    not_now: "Can't be opened now",
    own_device: "It opens on your own device, outside Civicsmith.",
    macros_off: "Macros must be switched off before you open it.",
    file_not_in_use: "This file is being held back.",
    scan_not_fresh: "It has not been checked within the last week, and can't be checked now.",
    pages: "Pages",
    picture: "Picture",
    cells: "Cells",
    text: "Text",
    not_begun: "Not begun",
    none: "None",
    not_drawable: "It can't be drawn.",
    not_drawn: "It could not be drawn.",
    kind_not_shown: "Files of this kind have no safe view.",
    made: "Made",
    kept_back: "Made, and held back",
    not_made: "Not made",
    untested: "Not tested yet",
    on: "On",
    test_failed: "Failed its test",
    switched_off: "Switched off",
    handling_changed: "Off, because how it handles files has changed",
    not_offered: "No longer offered",
    downloader: "A program that fetches others",
    dropper: "A program that installs others",
    trojan: "A program that hides what it does",
    macro: "A harmful macro",
    exploit: "Something that uses a weakness in another program",
    phishing: "A page or letter that asks for passwords under a false name",
    potentially_unwanted: "A program few people want",
    heuristic: "Something that looks like a known threat",
    worm: "A program that spreads by itself",
    ransomware: "A program that locks files and asks for money",
    backdoor: "A program that lets others in",
    virus: "A program that spreads through files",
    spyware: "A program that watches what you do",
    test_file: "A harmless file for testing scanners",
  },
  ELSEWHERE,
);

export const fileSafetyNoteResult = vocabulary<
  Codes<FileSafety.NoteResult>,
  Record<never, never>,
  { "file-safety": readonly ["found"] }
>()(
  {
    encrypted: "It is locked with a password.",
    unscannable: "The tool can't look inside a file of this kind.",
    unknown: "The tool could not tell.",
    clean: "Nothing was found.",
    suspicious: "The tool was wary of it and named no threat.",
    not_scanned: "It was not checked.",
    listed: "Its address is on a list of dangerous ones.",
    not_listed: "Its address is on no list of dangerous ones.",
    flagged: "It holds something that could act when opened.",
    not_flagged: "It holds nothing that could act when opened.",
  },
  { "file-safety": ["found"] },
);

export const fileSafetyThreatReason = vocabulary<Codes<FileSafety.ThreatReason>>()({
  scan_hold: "because the file scanner found a threat in it",
  encrypted: "because it is locked with a password",
  active_content: "because it holds something that could act when opened",
  not_fetched: "because it was not fetched from its publisher",
  address_listed: "because its address is on a list of dangerous ones",
  address_waiting: "because its address is still being looked up",
  address_unchecked: "because its address could not be looked up",
  format_unchecked: "because files of this kind can't be looked into",
  structure_waiting: "because what it is made of is still being looked at",
  structure_unread: "because what it is made of could not be read",
  archive_not_open: "because the archive could not be opened",
  archive_link: "because the archive holds a link to another file",
  archive_file_high: "because a file in the archive is risky to open",
});

export const fileSafetyNoView = vocabulary<
  Codes<FileSafety.NoView>,
  Record<never, never>,
  { "file-safety": readonly ["scanner_absent", "file_altered", "kind_not_shown", "not_drawable", "not_drawn"] }
>()(
  {
    encrypted: "It is locked with a password.",
    too_large: "It is too large.",
  },
  { "file-safety": ["scanner_absent", "file_altered", "kind_not_shown", "not_drawable", "not_drawn"] },
);

export const fileSafetySafeCopyWhy = vocabulary<
  Codes<At<FileSafety.SafeCopy, "why">>,
  Record<never, never>,
  {
    "file-safety": readonly ["file_unreadable", "no_longer_on", "limited_since"];
    "file-scanner": readonly [
      "service-refused",
      "service-unreachable",
      "time-limit",
      "host-not-allowed",
      "private-mode-unconfirmed",
      "private-mode-not-honored",
    ];
  }
>()(
  {
    too_large: "It is too large.",
    kind_not_rebuilt: "No tool here rebuilds files of this kind.",
  },
  {
    "file-safety": ["file_unreadable", "no_longer_on", "limited_since"],
    "file-scanner": [
      "service-refused",
      "service-unreachable",
      "time-limit",
      "host-not-allowed",
      "private-mode-unconfirmed",
      "private-mode-not-honored",
    ],
  },
);

export const fileSafetyOriginalOpensAfter = vocabulary<Codes<At<FileSafety.OriginalOpens, "after">>>()({
  deeper_check: "after a deeper check",
  low: "because it is little risk to open",
});

export const fileSafetyDeeperCheckEndedResult = vocabulary<Codes<At<FileSafety.DeeperCheck, "ended.result">>>()({
  clean: "Nothing was found.",
  flagged: "The tool raised an alarm.",
  incomplete: "The check was not finished.",
});
