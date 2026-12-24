// The words of `slice/registers`' codes.

import type * as RegisterImports from "@civicsmith/slice-register-imports";
import type * as Registers from "@civicsmith/slice-registers";
import {
  type AnswerOf,
  type At,
  type Codes,
  type Elsewhere,
  type UnmetWhy,
  type Unworded,
  vocabulary,
} from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Registers.RegisterAccess
  | Registers.ColumnLeftOut
  | Registers.DayOrder
  | At<Registers.ColumnRole, "holds" | "is">
  | At<Registers.RegisterFound, "columns.reads">
  | At<Registers.Figure, "how" | "why">
  | At<Registers.RegisterFrom, "from">
  | At<RegisterImports.ImportFrom, "at">
  | RegisterImports.ImportFor
  | RegisterImports.NotWatched
  | At<RegisterImports.ImportPlan, "watched.every">
  | At<RegisterImports.ImportReading, "because">
  | At<RegisterImports.ImportReading, "doing">
  | At<Registers.FileOrigin, "came">
  | At<Registers.SourceFile, "of">
  | At<Registers.RowStanding, "standing">
  | At<Registers.Searched, "others">
  | RegisterImports.AlertServiceName
  | At<RegisterImports.RegisterWork, "want">
  | At<RegisterImports.RegisterProposal, "propose">
  | At<AnswerOf<typeof RegisterImports.acceptForRegisters>, "took">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  following: [
    "open",
    "account",
    "fee",
    "act_required",
    "filer",
    "license",
    "docket",
    "registration",
    "other",
    "member_asked",
  ],
} as const satisfies Elsewhere<Met>;

export const registers = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    phone: "It holds telephone numbers, which are never kept.",
    not_said: "Nobody has said what it holds, so it is not kept.",
    year_month_day: "Year, month, day",
    month_day_year: "Month, day, year",
    day_month_year: "Day, month, year",
    organization: "An organization's name",
    address: "A street address. Only its town, ZIP code and neighborhood are kept.",
    entry_kind: "What kind of filing or entry it is",
    words: "Other words",
    place: "A place",
    town: "A town",
    region: "A state or country",
    postal_code: "A ZIP code",
    name: "A name, which may be a person's",
    day: "A day",
    identifier: "A number that tells one from another",
    amount: "An amount of money",
    stated: "as its source says",
    counted: "counted",
    estimated: "estimated from a part of it",
    not_stated: "because its source doesn't say",
    not_asked: "because nobody has asked yet",
    profiles: "Listed for the places your team works in",
    no_longer_listed: "It is no longer listed for the places your team works in.",
    member: "Named by a member",
    source: "From the register's own site",
    document: "From a document in the record",
    team: "For the whole team",
    no_project: "It was brought in for the whole team, and no project has said that it is interested.",
    asks_by_name: "It asks by a name that may be a person's, and only a member makes such a search.",
    source_whole: "Its site gives the file only as a whole, and it is too large to be read that way.",
    ended: "Its last day has passed.",
    member_chose: "A member chose not to watch it.",
    weekly: "Every week",
    watched: "It is watched, and its turn came.",
    waiting: "Waiting",
    reading: "Reading",
    awaiting_verdict: "Waiting until its files are checked",
    taking_rows: "Taking in the rows",
    done: "Done",
    cut: "Ended before all of it was read",
    served: "Taken from its site",
    given: "Given to a member",
    file: "The whole file",
    file_in_archive: "One file inside an archive",
    answer: "Its site's answer to a question",
    stands: "It was there when the register was last read.",
    gone: "It is gone from the register.",
    not_found: "It was looked for and not found. It can't be told whether it is gone or now says something else.",
    not_read: "It is not looked for any more.",
    not_told: "Rows may also have come in for work you can't see.",
    courtlistener: "CourtListener",
    search: "A search of the rows held",
    matches: "Whom the numbers in the rows belong to",
    watches: "Numbers worth watching",
    match: "Whose a number is",
    watch: "A number to watch",
  },
  ELSEWHERE,
);

export const registersRegisterKind = vocabulary<Codes<Registers.RegisterKind>>()({
  campaign_finance: "Campaign money",
  economic_interests: "Economic interests of officials",
  lobbyists: "Lobbyists",
  licenses: "Licenses",
  company_officers: "Company officers",
  other: "Another register",
});

export const registersNamePart = vocabulary<Codes<At<Registers.NamePart, "is">>>()({
  title: "Title",
  given: "First name",
  middle: "Middle name",
  family: "Last name, or an organization's whole name",
  suffix: "What follows the name, such as Jr.",
});

/** What nobody meets of a form, each with why (`UnmetWhy`). */
const FORM_UNMET = {
  "utf-8": "format",
  "utf-16": "format",
  "windows-1252": "format",
} as const satisfies Unworded<Codes<At<Registers.RegisterForm, "encoding">>>;

export const registersRegisterForm = vocabulary<
  Codes<
    | At<Registers.RegisterForm, "as">
    | At<Registers.RegisterForm, "encoding">
    | At<Registers.RegisterForm, "delimiter">
    | At<Registers.RegisterForm, "headings.stand">
  >,
  typeof FORM_UNMET
>()({
  delimited: "Rows of text",
  spreadsheet: "A sheet of a spreadsheet",
  json_rows: "A list of rows in JSON",
  comma: "Parted by commas",
  tab: "Parted by tabs",
  pipe: "Parted by upright bars",
  semicolon: "Parted by semicolons",
  first_row: "The headings are its first row.",
  at_address: "The headings are at another address.",
  given: "A member gave the headings.",
});

export const registersPlanCount = vocabulary<Codes<At<RegisterImports.PlanCount, "count">>>()({
  not_asked: "Not counted",
  going_on: "Being counted",
  done: "Counted",
  ended: "Ended before every row was counted",
});

export const registersReadingCut = vocabulary<
  Codes<At<RegisterImports.ReadingCut, "why"> | At<RegisterImports.PlanCount, "cut.why">>,
  Record<never, never>,
  { operations: readonly ["member_gone"] }
>()(
  {
    source: "Its site refused, failed or could not be reached.",
    file_changed: "The file changed while it was being read.",
    headings_changed: "The headings of the file are not the ones this register had.",
    register_changed: "What is said of the register has changed since.",
    source_whole: "Its site gives the file only as a whole, and it is too large to be read that way.",
    held_from_use: "What came is being held back.",
    stopped: "A member stopped it.",
  },
  { operations: ["member_gone"] },
);

export const registersAlertNotRunning = vocabulary<
  Codes<RegisterImports.AlertNotRunning>,
  Record<never, never>,
  {
    operations: readonly ["fetching_paused", "pause_unread", "member_gone", "stopped", "ended", "project_deactivated"];
  }
>()(
  {
    not_connected: "Its service is not connected.",
    key_refused: "Its service refuses your team's key.",
  },
  {
    operations: ["fetching_paused", "pause_unread", "member_gone", "stopped", "ended", "project_deactivated"],
  },
);

export const registersUnmet: Readonly<Record<string, UnmetWhy>> = FORM_UNMET;
