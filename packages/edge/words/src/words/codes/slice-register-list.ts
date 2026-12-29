// The words of `slice/register-list`'s codes: what registers there are, how their files are written and what their
// columns hold, and what a file says of itself; and of what its refusals tell. How a figure stands by its source, and
// what a period is by, are worded with `found/calc` and `found/civil-time`.

import type * as RegisterList from "@civicsmith/slice-register-list";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was said of a register it is about, what a column reads
 *  as, and that what a source gave is another register. The contract has no type of them. */
type Told =
  | "address"
  | "phone"
  | "amendment"
  | "columns"
  | "file"
  | "file_address"
  | "file_inside"
  | "files"
  | "heading"
  | "headings_address"
  | "key"
  | "limit_law"
  | "limit_words"
  | "name"
  | "name_part"
  | "not_that_register"
  | "page_address"
  | "sheet"
  | "source";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | RegisterList.RegisterAccess
  | At<RegisterList.RegisterFound, "columns.reads">
  | At<RegisterList.Figure, "how" | "why">
  | At<RegisterList.RegisterFrom, "from">
  | At<RegisterList.FileOrigin, "came">
>;

export const registerList = vocabulary<Met | Told>()({
  address: "Street addresses",
  phone: "Telephone numbers",
  amendment: "The column that says what an amendment changes",
  columns: "Its columns",
  file: "The name of a file",
  file_address: "The file's address",
  file_inside: "The name of the file inside an archive",
  files: "Its files",
  heading: "A column's heading",
  headings_address: "The address of its headings",
  key: "The columns that tell one row from another",
  limit_law: "The law or terms that limit its use",
  limit_words: "What the limit on its use says",
  name: "Its name",
  name_part: "The columns that hold parts of one name",
  not_that_register: "What came is not this register: its columns are others.",
  page_address: "The address of its page",
  sheet: "The sheet of the spreadsheet",
  source: "Who publishes it",
  open: "Anyone can read it.",
  account: "Only somebody with an account there can read it.",
  fee: "It costs money to read.",
  stated: "as its source says",
  counted: "counted",
  estimated: "estimated from a part of it",
  not_stated: "because its source doesn't say",
  not_asked: "because nobody has asked yet",
  profiles: "Listed for the places your team works in",
  no_longer_listed: "It is no longer listed for the places your team works in.",
  member: "Named by a member",
  served: "Taken from its site",
  given: "Given to a member",
});

export const registerListRegisterKind = vocabulary<Codes<RegisterList.RegisterKind>>()({
  campaign_finance: "Campaign money",
  economic_interests: "Economic interests of officials",
  lobbyists: "Lobbyists",
  licenses: "Licenses",
  company_officers: "Company officers",
  other: "Another register",
});

/** What a column holds, or why it is left out; and of a number, which kind it is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const registerListColumn = vocabulary<
  Codes<
    | RegisterList.ColumnLeftOut
    | RegisterList.DayOrder
    | At<RegisterList.ColumnRole, "holds">
    | At<RegisterList.ColumnRole, "is">
  >,
  Record<never, never>,
  { "follow-readings": readonly ["filer", "license", "docket", "registration", "other"] }
>()(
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
    amendment: "Which entry a row amends, or how many times it was amended",
  },
  { "follow-readings": ["filer", "license", "docket", "registration", "other"] },
);

/** What a column of amendments says. */
export const registerListAmendment = vocabulary<Codes<At<RegisterList.ColumnRole, "says">>>()({
  number: "A number that grows with each amendment",
  of: "The entry that it amends",
});

export const registerListNamePart = vocabulary<Codes<At<RegisterList.NamePart, "is">>>()({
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
} as const satisfies Unworded<Codes<At<RegisterList.RegisterForm, "encoding">>>;

export const registerListRegisterForm = vocabulary<
  Codes<
    | At<RegisterList.RegisterForm, "as">
    | At<RegisterList.RegisterForm, "encoding">
    | At<RegisterList.RegisterForm, "delimiter">
    | At<RegisterList.RegisterForm, "headings.stand">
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

/** What a file covers. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export const registerListCovers = vocabulary<Codes<At<RegisterList.FileCovers, "covers">>>()({
  period: "What happened in a period",
  as_it_stands: "How things stood on the file's own date",
});

/** How a file's own date is known. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export const registerListDated = vocabulary<Codes<At<RegisterList.FileDate, "dated">>>()({
  stated: "The file, its address or its document says so.",
  changed: "Its source says that it was last changed then.",
  served: "Its source gave it then, and nothing says more.",
  member: "A member dated it, with a reason.",
  undetermined: "Undetermined",
});

/** Where the words stand by which something is said of a file. */
export const registerListPassage = vocabulary<
  Codes<At<RegisterList.FilePassage, "in"> | At<RegisterList.FileSaid, "covers.from">>
>()({
  headings: "In its headings",
  name: "In its name",
  address: "In its address",
  line: "On a line of the file",
  document: "In a document in the record",
});

export const registerListUnmet: Readonly<Record<string, UnmetWhy>> = FORM_UNMET;
