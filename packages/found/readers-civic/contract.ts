// The contract of `found/readers-civic`: readers of civic records. A legislative system's Web API capture read into
// its own rows; a roster, an organization chart, a roster table's columns and a staff directory's names read as the
// document states them; a proceeding's register read from its publishing system's page; and a government's financial
// documents read as tables with every figure as printed. Each reader parses the bytes or text it is given and fetches
// nothing; each comparison of two readings reports what differs, by code, and grades nothing. Every word a reader reads
// by comes from the jurisdiction given: the words its clerks, staff and systems write are its profiles' document-word
// keys, and the words of its language (month names, function, unit, scale and street words, currency signs) are the
// shared list of the view's language with what its profiles add. A reader whose words the jurisdiction lacks answers
// its stated code. Pure: no storage, no clock, no words; every refusal is a returned code.
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code

import type { Jurisdiction, Recognized, SystemUnknown } from "@civicsmith/found-id-spaces";
import type { JsonValue, Locality } from "@civicsmith/found-jurisdictions";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import * as budget from "./src/budget/index.ts";
import * as compare from "./src/compare.ts";
import * as court from "./src/court/index.ts";
import * as legistar from "./src/legistar.ts";
import * as roster from "./src/roster/index.ts";

export type { Jurisdiction, Recognized };

// ---- what every reader shares ----

/** How sure a match is: `certain` when the document's own address or words name it, `likely` on its structure
 *  alone. */
export type Confidence = "certain" | "likely";

/** Where a part was read, as the caller's locator answers for an offset of the text it handed in; this package never
 *  composes one. `page` is a zero-based page index where the locator gives one. */
export interface Position {
  readonly page?: number | null;
  readonly [field: string]: JsonValue | undefined;
}

/** The caller's locator: the position of an offset in the text it handed in, or `null` where it cannot say. */
export type Locate = (offset: number) => Position | null;

/** An input over a stated limit of `found/runtime-limits`; the same input is refused again. */
export type OverLimitCode = "over_limit";

/** A refusal for size: the limit's code, its figure, and the size measured in the limit's unit. */
export interface OverLimit {
  readonly ok: false;
  readonly code: OverLimitCode;
  readonly key: BoundKey;
  readonly limit: number;
  readonly size: number;
}

/** Why a reader read nothing: the jurisdiction lacks words it reads by. */
export type WordsLackingCode =
  /** The jurisdiction names no language, or one with no shared list, so no word of its language can be read. */
  | "no_language"
  /** The jurisdiction gives no `financial_words` for a use the reader reads. */
  | "no_financial_words"
  /** The jurisdiction gives no `register_words` for a use the system's reader reads. */
  | "no_register_words";

/** A refusal for want of words: the reader reads nothing rather than read by fewer words than it needs. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export interface WordsLacking {
  readonly ok: false;
  readonly code: WordsLackingCode;
}

// ---- comparing two readings ----

/** What differs between two readings of one list, by kind. Grading a change for members is the event catalogue's,
 *  never this package's. */
export type ChangeCode =
  /** A row listed before is not listed now, and both readings hold the whole list. */
  | "delisted"
  /** A row listed before is not in the later reading, and at least one reading does not hold the whole list. */
  | "possibly_delisted"
  /** A row is listed now that was not listed before. */
  | "item_added"
  /** A fact of a row or of the list's subject reads otherwise. */
  | "item_changed"
  /** A recorded outcome reads otherwise: a vote, a passed flag, a held figure, a register row's own text. */
  | "outcome_changed"
  /** The proceeding's status as written reads otherwise. */
  | "status_changed"
  /** A meeting is now marked cancelled by the jurisdiction's markers. */
  | "cancelled"
  /** A meeting's date or time reads otherwise. */
  | "rescheduled"
  /** A meeting was added to the list. */
  | "scheduled"
  /** A meeting's agenda carries a new last-publication time. */
  | "agenda_published"
  /** A meeting's minutes carry a new last-publication time. */
  | "minutes_published"
  /** A body's or person's name reads otherwise. */
  | "renamed";

/** One difference: its kind, the row's key (`null` for a fact of the list's subject), the field that moved (`null`
 *  for a whole row), what it read before and now, and, where a row gone and a row added are likely one row with a key
 *  field edited, the other's key. */
export interface Change {
  readonly change: ChangeCode;
  readonly key: string | null;
  readonly field: string | null;
  readonly was: JsonValue;
  readonly now: JsonValue;
  readonly counterpart?: string;
}

/** Why two readings cannot be compared: neither is ever read as a list emptied. */
export type CompareRefusalCode =
  /** One reading holds no rows, so an emptied list cannot be told from a failed read. */
  | "reading_empty"
  /** The readings are of different lists: another endpoint, client, kind or proceeding. */
  | "readings_differ"
  /** A reading is itself a failed read. */
  | "reading_failed";

/** Two readings compared: the differences, most significant first by kind, and how many rows read the same; or the
 *  refusal. */
export type Comparison =
  | {
      readonly ok: true;
      readonly changes: readonly Change[];
      readonly unchanged: number;
      readonly rows: number;
    }
  | { readonly ok: false; readonly code: CompareRefusalCode };

// ---- legislative records: a Legistar Web API capture ----

/** An endpoint of the Legistar Web API this package reads. */
export type LegistarEndpoint = "bodies" | "persons" | "officerecords" | "events" | "eventitems" | "votes" | "matters";

/** The kind of row an endpoint gives. */
export type LegistarRowKind = "body" | "person" | "seat" | "event" | "event_item" | "vote" | "matter";

/** Each endpoint read, with the id field every row of it carries and the kind of row it gives. */
export const LEGISTAR_ENDPOINTS: Readonly<
  Record<LegistarEndpoint, { readonly id: string; readonly kind: LegistarRowKind }>
> = legistar.ENDPOINTS;

/** The page size the API serves when an address asks no smaller one. */
export const LEGISTAR_PAGE_SIZE: 1000 = legistar.PAGE_SIZE;

/** The most rows one capture is read with: the JSON row limit of `found/runtime-limits`. */
export const LEGISTAR_MAX_ROWS: number = legistar.MAX_ROWS;

/** Why a locator is not a Legistar Web API address of an endpoint read here. */
export type LegistarAddressCode =
  /** No locator was given. */
  | "no_address"
  /** The locator is not `webapi.legistar.com/v1/<client>/<endpoint>`. */
  | "not_legistar_address"
  /** The address names a client but no endpoint. */
  | "no_endpoint"
  /** The address names a record id but no endpoint. */
  | "record_without_endpoint"
  /** The address names an endpoint this package does not read. */
  | "endpoint_unread";

/** A Legistar Web API address: its client as written, its endpoint, the record id of a one-record address, and its
 *  query as written. The client is read from the address, never matched against a held list. */
export interface LegistarAddress {
  readonly ok: true;
  readonly client: string;
  readonly endpoint: LegistarEndpoint;
  readonly record: number | null;
  readonly query: string | null;
}

/** Takes a locator, and returns what Legistar Web API address it is, or the code saying why it is none. */
// canon:v4vvtc — What is followed, and how each is read
export const readLegistarAddress: (
  locator: unknown,
) => LegistarAddress | { readonly ok: false; readonly code: LegistarAddressCode } = legistar.readAddress;

/** A capture as the caller holds it: the address it was read from, its bytes or text, and the capture's own time. */
export interface LegistarCapture {
  readonly locator: string;
  readonly text: string | Uint8Array;
  readonly at?: string | null;
}

/** Why a capture is not one this package reads. */
export type LegistarCaptureCode =
  | LegistarAddressCode
  /** No text or bytes were given with the address. */
  | "no_text"
  /** The text is not JSON. */
  | "not_json"
  /** A list address's JSON is not an array. */
  | "not_array"
  /** A one-record address's JSON is neither an object nor an array of objects. */
  | "not_object"
  /** An entry of the array is not an object. */
  | "entry_not_object"
  /** An entry carries no whole-number id in its endpoint's id field. */
  | "entry_without_id"
  /** A one-record address's record carries another id than its address names. */
  | "record_mismatch";

/** A capture refused: its code, and for an entry the index of the first one refused. */
export type LegistarCaptureRefusal =
  { readonly ok: false; readonly code: LegistarCaptureCode; readonly entry?: number } | OverLimit;

/** Takes a capture, and returns whether it is a Legistar Web API capture of an endpoint read here: certain, with its
 *  client, endpoint and row count, or the refusal. */
// canon:v4vvtc — What is followed, and how each is read
export const detectLegistar: (capture: LegistarCapture) =>
  | {
      readonly match: true;
      readonly confidence: "certain";
      readonly client: string;
      readonly endpoint: LegistarEndpoint;
      readonly rows: number;
    }
  | ({ readonly match: false } & LegistarCaptureRefusal) = legistar.detect;

/** A mark a clerk writes into a body's name, read by the jurisdiction's `meeting_markers`. */
export type MeetingMarker = "cancelled" | "special" | "concurrent";

/** A body's name read against the jurisdiction: its base name (the marked words, and the separators beside them,
 *  removed), its markers, whether it marks the meeting cancelled, its kind of meeting, and the organization the
 *  jurisdiction's `body_variants` name for it. With no marker or variant in the jurisdiction, nothing is marked. */
export interface BodyName {
  readonly base: string;
  readonly markers: readonly MeetingMarker[];
  readonly status: "cancelled" | null;
  readonly meetingKind: "special" | "concurrent" | null;
  readonly organization: string | null;
}

/** Takes a body's name as Legistar writes it and the jurisdiction, and returns the name read against its words. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export const readBodyName: (name: unknown, jurisdiction: Jurisdiction) => BodyName = legistar.readBodyName;

/** Whether a field's name is a contact field (an e-mail, phone, fax, street or web address of a person or body),
 *  which no fact of a reading ever is. Of a person's address, `LegistarRow.localities` says what is kept. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const isLegistarContactField: (name: string) => boolean = legistar.isContactField;

/** Why a seat's `endPlanned` cannot be said. */
export type EndPlannedUnknownCode =
  /** The capture names no date to set the seat's end against. */
  "capture_date_unknown";

/** One row of a capture, as the source states it: its kind; its key `legistar:<kind>:<id>`; its label; the source's
 *  ids at both ends; its facts, each from its endpoint's closed list of fields and never inferred, completed or
 *  corrected; its index in the capture; and that it is the system's own assertion. A seat's `endPlanned` says whether
 *  its end date is after the capture's day (`null` with `capture_date_unknown` when the capture names no date). Two
 *  persons whose names fold to one each name the other in `sameNameAs`; nothing merges. `upperBound` names the facts
 *  that are a last publication, an upper bound on when it was published. `localities` says of each address the source
 *  gives a person where it is, never its street, whether it is their home or an office, which the source does not say;
 *  it is absent where nothing of one can be told, and `compareLegistar` reports no change in it, since what a profile
 *  holds can change it too. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export interface LegistarRow {
  readonly kind: LegistarRowKind;
  readonly key: string;
  readonly label: string | null;
  readonly ids: Readonly<Record<string, JsonValue>>;
  readonly facts: Readonly<Record<string, JsonValue>>;
  readonly source: number;
  readonly assertion: "system";
  readonly markers?: readonly MeetingMarker[];
  readonly endPlanned?: boolean | null;
  readonly endPlannedWhy?: EndPlannedUnknownCode;
  readonly sameNameAs?: readonly number[];
  readonly upperBound?: readonly string[];
  readonly localities?: readonly Locality[];
}

/** A list capture's page: where it starts, its size, whether a further page may exist (it was full), and the address
 *  of the next page when it may. */
export interface LegistarPage {
  readonly skip: number;
  readonly top: number;
  readonly mayContinue: boolean;
  readonly next: string | null;
}

/** A capture read: its client, endpoint and record, its rows, its page (`null` for a one-record address), and the
 *  capture's own time. */
export interface LegistarReading {
  readonly ok: true;
  readonly client: string;
  readonly endpoint: LegistarEndpoint;
  readonly record: number | null;
  readonly rows: readonly LegistarRow[];
  readonly page: LegistarPage | null;
  readonly at: string | null;
}

/** Takes a capture and the jurisdiction, and returns its rows, or the refusal. A contact field is never read: each
 *  endpoint's fields come from a closed list, and any fact named as a contact field is dropped besides. Of a person's
 *  address only the town, the postal code, the neighborhood and the council district are answered (`localities`). */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const readLegistar: (
  capture: LegistarCapture,
  jurisdiction: Jurisdiction,
) => LegistarReading | LegistarCaptureRefusal = legistar.read;

/** Takes a list address and, optionally, the page a reading of it gave, and returns the next page's address: the
 *  same address with `$skip` advanced by the page's size and every other part of its query kept as written; `null`
 *  for a one-record address, an address not read here, or a page that was short. */
export const nextLegistarPage: (locator: string, page?: LegistarPage | null) => string | null = legistar.nextPage;

/** Pages of one endpoint of one client joined by row key: a key read twice with the same facts is one row; with
 *  different facts the first reading is kept and the other reported, never silently overwritten. A page of another
 *  endpoint or client is refused and named. `complete` is true when some page given was short. */
export interface LegistarJoined {
  readonly client: string | null;
  readonly endpoint: LegistarEndpoint | null;
  readonly rows: readonly LegistarRow[];
  readonly conflicts: readonly {
    readonly key: string;
    readonly kept: Readonly<Record<string, JsonValue>>;
    readonly other: Readonly<Record<string, JsonValue>>;
  }[];
  readonly refused: readonly { readonly client: string; readonly endpoint: LegistarEndpoint }[];
  readonly pages: number;
  readonly complete: boolean;
}

/** Takes readings of the pages of one list, and returns them joined. */
export const joinLegistarPages: (readings: readonly LegistarReading[]) => LegistarJoined = legistar.joinPages;

/** Takes two readings of one address, and compares them by row key: a meeting marked cancelled, moved, or with a new
 *  agenda or minutes publication; a vote or outcome changed; a name changed; any other fact moved; a row added or no
 *  longer listed, `delisted` only when both readings hold the whole list. A one-record reading and a list reading are
 *  readings of different lists. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:e7asd4 — How a follow's reads are taken and handed on
export const compareLegistar: (
  before: LegistarReading | LegistarJoined,
  after: LegistarReading | LegistarJoined,
) => Comparison = compare.legistar;

// ---- rosters and organization charts ----

/** A document's text as the caller read it, with the locator of its offsets and the capture's own time. */
export interface CivicText {
  readonly text: string;
  readonly locate?: Locate;
  readonly at?: string | null;
}

/** The most characters of text one reading reads: the held-text limit of `found/runtime-limits`. */
export const MAX_TEXT_CHARS: number = roster.MAX_TEXT_CHARS;

/** The fewest lines carrying a name with something beside it for a document to be a roster. */
export const ROSTER_FLOOR: number = roster.ROSTER_FLOOR;
/** The least share of a roster's lines that carry a name. */
export const ROSTER_SHARE: number = roster.ROSTER_SHARE;
/** The count of distinct addresses at one domain that make a document a staff directory, never a roster. */
export const DIRECTORY_FLOOR: number = roster.DIRECTORY_FLOOR;
/** The fewest box labels a chart lays out. */
export const CHART_FLOOR: number = roster.CHART_FLOOR;
/** The fewest of a chart's box labels that name a unit or a post. */
export const CHART_MIN_LABELS: number = roster.CHART_MIN_LABELS;
/** The least share of a chart's lines that are box labels. */
export const CHART_SHARE: number = roster.CHART_SHARE;
/** The most words a chart's median line holds. */
export const CHART_SHORT: number = roster.CHART_SHORT;

/** Why a text is not a roster or not a chart. */
export type RosterNoMatchCode =
  /** No line of text was read. */
  | "no_text"
  /** Fewer lines than the floor carry a name with something beside it, or label a box. */
  | "below_floor"
  /** As many distinct addresses at one domain as a staff directory holds. */
  | "directory_shape"
  /** Contact points on as many lines as half the rows: a contact list. */
  | "contact_list"
  /** Dates on as many lines as half the rows: the rows are dated events that name people. */
  | "dated_rows"
  /** Too small a share of the lines carry a name, or label a box. */
  | "below_share"
  /** Posts or units printed with no name beside them, as many as the rows: a chart's boxes. */
  | "chart_boxes"
  /** The median line is longer than a box label. */
  | "lines_long"
  /** The document names itself, with the jurisdiction's words, only as the other kind. */
  | "named_other_kind"
  /** The jurisdiction names no language, or one with no shared list, so no name, address or date in words can be
   *  read. */
  | "no_language";

/** A text matched as a roster or chart, or not: the counts the decision read, `named` being the lines that carry a name
 *  or what was counted as one, and for a match the self-naming line, whose presence raises `likely` to `certain` and
 *  which is never sufficient alone. It raises nothing where lines counted only because of it make the match. */
export type RosterDetection =
  | {
      readonly match: true;
      readonly confidence: Confidence;
      readonly lines: number;
      readonly named: number;
      readonly selfNamed: string | null;
    }
  | { readonly match: false; readonly code: RosterNoMatchCode; readonly lines: number }
  | ({ readonly match: false } & OverLimit);

/** Takes a text and the jurisdiction, and returns whether it is a staff or membership roster: its rows are its body,
 *  carry no contact points as their body, are not dated, and are not a chart's boxes. A line told as
 *  `may_be_surname_first`, or divided as a name printed so, counts as a name where a comma or semicolon sets a staff
 *  title of the jurisdiction off after it; where words of it are shaped as a name printed the other way, "Garcia, Maria
 *  Elena"; and where the document names itself a roster or prints `ROSTER_FLOOR` such lines with a title, which may as
 *  well be posts over two units each, so that without the document's own name for itself they make it only `likely`. */
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
// canon:sg26r9 — Roster
export const detectStaffRoster: (document: CivicText, jurisdiction: Jurisdiction) => RosterDetection =
  roster.detectStaffRoster;

/** Takes a text and the jurisdiction, and returns whether it is an organization chart: its box labels are its body
 *  and are short. */
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export const detectOrgChart: (document: CivicText, jurisdiction: Jurisdiction) => RosterDetection =
  roster.detectOrgChart;

/** Why a roster line is kept whole rather than divided into a name and a post. */
export type LineUndividedCode =
  /** What follows the line's colon is not names alone. */
  | "colon_not_names"
  /** The line prints staff titles and words shaped as names, a surname of several words among them, that do not divide
   *  into one name beside its title. */
  | "titles_not_divided"
  /** The line opens with words shaped as a name, and what follows is not a staff title of the jurisdiction: a name and
   *  words about its bearer, or, before a comma, a surname of several words and its given names, "Van Dyke, Dick". */
  | "name_not_divided"
  /** Words, a comma and words open the line, stand beside its staff title or are all that follows its colon: a name
   *  printed surname first, or as well two units, a place, or two people by one name each. The words before the comma are
   *  not shaped as a name themselves, and neither side opens with a word of headings and sentences, as "Office" or
   *  "The". */
  | "may_be_surname_first";

/** One roster row as its line states it: a name, with the post's title and unit where a staff title of the
 *  jurisdiction divides it; or the line kept whole with why, never paired by guess. A name printed surname first is
 *  read as a name only where a comma or semicolon sets a staff title off after it, and given as printed, never turned
 *  round. After a colon, words shaped as names and parted by commas are a name each. What is given as a name has the
 *  shape of one and stands where one does, and nothing says that it is a person's: "Dredging, Moorings, Harbour Master"
 *  reads as "Birch, Bo, Harbour Master" does. A contact point is never read, nor a number of seven digits or more, which
 *  may be a telephone's, or what may be a street in a line kept whole. */
export type RosterRow =
  | {
      readonly name: string;
      readonly title?: string;
      readonly unit?: string;
      readonly source: Position | null;
    }
  | { readonly line: string; readonly why: LineUndividedCode; readonly source: Position | null };

/** A line of a document whose words its reading does not otherwise all give, without its contact points: a heading, a
 *  note, or a line whose name the reader cannot see, as one in capitals, of a single word, or opening with a month's name.
 *  Which of these it is, is not known. The line is `null`, its place alone being told, where it may be an address that no
 *  street's word shows, "1234 Broadway"; a shorter number opening such a line, a row's as soon as a house's, is left out
 *  of it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export interface UnreadLine {
  readonly line: string | null;
  readonly source: Position | null;
}

/** The document's own stated date: as written, as `YYYY-MM-DD` or `YYYY-MM`, its precision and its position. The date
 *  is `null`, and its precision with it, where the text names no day of the calendar: a two-digit year, which is never
 *  expanded; a numeric date where the jurisdiction states no locale whose order of day and month reads it; and a day
 *  its month does not have. */
export interface StatedDate {
  readonly text: string;
  readonly date: string | null;
  readonly precision: "day" | "month" | null;
  readonly source: Position | null;
}

/** The organization a document's heading names, as written, with its position. */
export interface NamedOrganization {
  readonly text: string;
  readonly source: Position | null;
}

/** A roster read: its rows, how many divided and how many were kept whole, every line that gave no row (but one of
 *  contact points alone), its stated date and the organization its heading names (each `null` where the document states
 *  none), and the capture's time. Nothing here asserts that a row's person holds the post. */
export interface StaffRosterReading {
  readonly rows: readonly RosterRow[];
  readonly divided: number;
  readonly whole: number;
  readonly unread: readonly UnreadLine[];
  readonly asOf: StatedDate | null;
  readonly organization: NamedOrganization | null;
  readonly at: string | null;
}

/** Takes a roster's text and the jurisdiction, and returns its rows as its lines state them, or the refusal for size
 *  or for want of the language's words. */
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const readStaffRoster: (
  document: CivicText,
  jurisdiction: Jurisdiction,
) => StaffRosterReading | OverLimit | WordsLacking = roster.readStaffRoster;

/** A box of a chart: a unit's label, or a post's label with the name printed beside it on its own line. */
export interface ChartBox {
  readonly label: string;
  readonly name?: string;
  readonly source: Position | null;
}

/** A reporting relation the document states in words; the drawing's lines are never read. */
export interface StatedReport {
  readonly from: string;
  readonly to: string;
  readonly source: Position | null;
}

/** A chart read: its units and posts as labels, the reporting relations stated in words, every line whose words these do
 *  not all give (but one of contact points alone), as a name on a line of its own or beside a post it does not divide
 *  from, its stated date and the organization its heading names, and the capture's time. */
export interface OrgChartReading {
  readonly units: readonly ChartBox[];
  readonly posts: readonly ChartBox[];
  readonly reportsTo: readonly StatedReport[];
  readonly unread: readonly UnreadLine[];
  readonly asOf: StatedDate | null;
  readonly organization: NamedOrganization | null;
  readonly at: string | null;
}

/** Takes a chart's text and the jurisdiction, and returns its boxes as read, or the refusal for size or for want of
 *  the language's words. */
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export const readOrgChart: (
  document: CivicText,
  jurisdiction: Jurisdiction,
) => OrgChartReading | OverLimit | WordsLacking = roster.readOrgChart;

/** Takes two readings of one roster, and compares them by row: a name gone, added, or with its title or unit moved;
 *  a row kept whole is keyed by its line. What is gone is `possibly_delisted` where one line of the later reading, read
 *  or not, still holds all its words, as when a roster turns its names round. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export const compareStaffRosters: (before: StaffRosterReading, after: StaffRosterReading) => Comparison =
  roster.compareStaffRosters;

/** Takes two readings of one chart, and compares them by box: a unit or post gone or added, or the names beside a
 *  post moved. A unit or post gone is `possibly_delisted` where a line that the later reading left unread holds all its
 *  words. Where such a line of either reading holds all the words of a post and of a name that the other gives beside it,
 *  the whole line stands among the post's names. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export const compareOrgCharts: (before: OrgChartReading, after: OrgChartReading) => Comparison =
  roster.compareOrgCharts;

/** A roster column's role, as the jurisdiction's `roster_headers` name it. */
export type RosterRole =
  | "name"
  | "title"
  | "unit"
  | "start"
  | "end"
  | "as_of"
  | "employee_id"
  | "address"
  | "town"
  | "region"
  | "postal_code"
  | "contact";

/** Why a column has no role. */
export type ColumnUnnamedCode =
  /** The column has no header text. */
  | "no_header_text"
  /** Its header matches the jurisdiction's words for more than one role. */
  | "roles_ambiguous"
  /** No header word of the jurisdiction names a role for it. */
  | "no_header_word"
  /** The jurisdiction supplies no roster header words. */
  | "no_header_words";

/** One column: its index, its header as written, and its role or why it has none. */
export type RosterColumn =
  | { readonly index: number; readonly header: string; readonly role: RosterRole }
  | { readonly index: number; readonly header: string | null; readonly role: null; readonly why: ColumnUnnamedCode };

/** The most columns one header is read with: the sheet column limit of `found/runtime-limits`. */
export const MAX_COLUMNS: number = roster.MAX_COLUMNS;

/** Why a header is not read. */
export type RosterHeaderCode =
  /** The header is not a list of cells. */
  "no_header";

/** A header's columns read: whether the table is a roster (a column is named `name` or `employee_id`), each column's
 *  role, and how many of the jurisdiction's header entries name no known role or do not compile. */
export type RosterColumns =
  | {
      readonly ok: true;
      readonly roster: boolean;
      readonly columns: readonly RosterColumn[];
      readonly skipped: number;
    }
  | { readonly ok: false; readonly code: RosterHeaderCode }
  | OverLimit;

/** Takes a captured table's header cells and the jurisdiction, and returns each column's role. It reads the header
 *  only, never a row; a contact column is named `contact` so that a reader leaves it unread. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const rosterColumns: (header: unknown, jurisdiction: Jurisdiction) => RosterColumns = roster.rosterColumns;

/** A held roster table: its header cells, its rows (each a list of cells in the header's order, or an object keyed by
 *  header text), and its own stated date. */
export interface RosterTable {
  readonly header: readonly unknown[];
  readonly rows: readonly unknown[];
  readonly asOf?: string | null;
}

/** One table row read through its columns' roles, in place: each role's value as written, with any contact point
 *  inside it left unread, and the row's index. Of an address only `locality` is given: where it is, never its street or
 *  its unit; whether it is a home or an office the table does not say, and it is absent where nothing of one can be
 *  told. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export interface RosterTableRow {
  readonly name?: string;
  readonly title?: string;
  readonly unit?: string;
  readonly start?: string;
  readonly end?: string;
  readonly employeeId?: string;
  readonly asOf?: string;
  readonly locality?: Locality;
  readonly row: number;
}

/** The most cells one roster table is read with: the table cell limit of `found/runtime-limits`. */
export const MAX_TABLE_CELLS: number = roster.MAX_TABLE_CELLS;

/** Why a held table is not read as a roster. */
export type RosterTableCode =
  /** The table carries no header. */
  | "no_header"
  /** No column is named `name` or `employee_id`. */
  | "not_a_roster"
  /** The table carries no list of rows. */
  | "no_rows";

/** Takes a held table and the jurisdiction, and returns its rows read through its columns' roles: a contact column
 *  and a column with no role are never read, a row with no value in a roster column (`name` or `employee_id`) gives
 *  nothing, and the table's date is its own (`null` where it states none). An object row is read by each header as
 *  written. A jurisdiction without the language's words reads none (`no_language`). */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const readRosterTable: (
  table: RosterTable,
  jurisdiction: Jurisdiction,
) =>
  | {
      readonly ok: true;
      readonly columns: readonly RosterColumn[];
      readonly rows: readonly RosterTableRow[];
      readonly asOf: string | null;
    }
  | { readonly ok: false; readonly code: RosterTableCode }
  | OverLimit
  | WordsLacking = roster.readRosterTable;

/** A staff directory's contact entry: its key (the address the directory assigns it) and its line as read. */
export interface DirectoryEntry {
  readonly key: string;
  readonly line: string;
}

/** Why no name is read beside a directory entry. */
export type DirectoryNameCode =
  /** The entry carries no line. */
  | "no_line"
  /** More than one name-shaped span remains on the line, which may hold several people's text. */
  | "spans_several"
  /** No name-shaped span remains once the line's address, phone numbers and staff titles are removed. */
  | "no_name_span"
  /** What remains may be a name printed surname first, or as well two units, a place, two people by one name each, or a
   *  name and a word about its bearer. Letters after a name, "Bo Birch, PE", are no given name: two capitals, more
   *  without a vowel, or a word ending in a capital after a small letter. */
  | "may_be_surname_first";

/** Why an entry given is no directory entry. */
export type DirectoryEntryCode =
  /** The entry is not an object, or carries no key the directory assigns. */
  "no_key";

/** A directory entry as a person reference, keyed by its address: a name read only where exactly one name-shaped span
 *  remains, or a comma or semicolon sets a staff title off after one name printed surname first, graded `C`, a name
 *  alone, as a ceiling the matcher applies; an entry with no key is kept in its place, with why. */
export type DirectoryReference =
  | { readonly contactKey: string; readonly name: string; readonly matchGrade: "C" }
  | { readonly contactKey: string; readonly matchGrade: null; readonly why: DirectoryNameCode }
  | { readonly contactKey: null; readonly matchGrade: null; readonly why: DirectoryEntryCode };

/** The most entries one directory is read with: the text row limit of `found/runtime-limits`. */
export const MAX_DIRECTORY_ENTRIES: number = roster.MAX_DIRECTORY_ENTRIES;

/** Takes a staff directory's entries and the jurisdiction, and returns one person reference for each entry, in order,
 *  or the refusal for size or for want of the language's words. */
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export const directoryPersonRefs: (
  entries: readonly DirectoryEntry[],
  jurisdiction: Jurisdiction,
) => readonly DirectoryReference[] | OverLimit | WordsLacking = roster.directoryPersonRefs;

// ---- proceedings' registers ----

/** A register's publishing system, each read from its own page structure; its addresses are the jurisdiction's
 *  `systems` entries under this name. */
export type RegisterKind = "courtlistener_docket" | "cpuc_proceeding" | "ecourt_roa";

/** A register's page as captured: its address, its markup, the capture's time, whether it came by a member's own act
 *  (`memberCapture`), and the locator of its offsets.
 *
 *  `memberCapture` is what the caller knows and answers for: that the page came by a member's own act, never
 *  unattended: made in their own browser, fetched for them signed in with their account or the team's, or, where the
 *  caller takes such a copy, given by them as a file. Of a document that arrived more than once, one such arrival is
 *  enough. Absent is no. */
export interface RegisterPage {
  readonly locator?: string | null;
  readonly text: string;
  readonly at?: string | null;
  readonly memberCapture?: boolean;
  readonly locate?: Locate;
}

/** The most bytes of one register page read, its text measured as UTF-8: the docket-read limit of
 *  `found/runtime-limits`. */
export const MAX_REGISTER_BYTES: number = court.MAX_REGISTER_BYTES;

/** Why a page is not the register of its kind. */
export type RegisterNoMatchCode =
  /** A sign-in page. */
  | "sign_in_page"
  /** An error page. */
  | "error_page"
  /** A search page. */
  | "search_page"
  /** A page without the register's own structure. */
  | "not_register"
  /** The jurisdiction gives no `register_words` for a use the system's reader reads, so no page of it is told apart. */
  | "no_register_words"
  /** The jurisdiction names no language, or one with no shared list, and the system's reader reads its words. */
  | "no_language"
  /** An account-gated register in a capture that did not come by a member's own act (`RegisterPage.memberCapture`). */
  | "not_member_capture";

/** Why a register's structure is matched only as likely: its address is no system the jurisdiction names under the
 *  kind. */
export type RegisterAddressCode =
  /** The page carries no address. */
  | "no_address"
  /** The address is a system the jurisdiction names under another kind. */
  | "address_other_system"
  /** The address is no system the jurisdiction names, with `found/id-spaces`' code saying why. */
  | SystemUnknown;

/** A page matched as its kind's register: certain at an address the jurisdiction names under the kind, likely on the
 *  structure alone with why; or not, with why. */
export type RegisterDetection =
  | { readonly match: true; readonly confidence: "certain"; readonly system: string }
  | { readonly match: true; readonly confidence: "likely"; readonly why: RegisterAddressCode }
  | { readonly match: false; readonly code: RegisterNoMatchCode }
  | ({ readonly match: false } & OverLimit);

/** Takes a register's kind, a page and the jurisdiction, and returns whether the page is that register. */
// canon:xpkmpa — Register, of a proceeding
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export const detectRegister: (kind: RegisterKind, page: RegisterPage, jurisdiction: Jurisdiction) => RegisterDetection =
  court.detectRegister;

/** Why the proceeding's number is not recognized. */
export type NumberUnrecognizedCode =
  /** The page states no number. */
  | "not_stated"
  /** The number has the shape of no form of the jurisdiction's proceeding space; it is held as written. */
  | "form_unknown";

/** The proceeding as the page states it, every value as written with its markup removed: its number recognized in
 *  the proceeding space (or `null` with why), caption, forum, kind, status and filing date, each `null` where the page
 *  states none, its labelled fields as written, and where its heading was read. */
export interface RegisterProceeding {
  readonly number: Recognized | null;
  readonly numberWhy: NumberUnrecognizedCode | null;
  readonly numberAsWritten: string | null;
  readonly caption: string | null;
  readonly forumAsWritten: string | null;
  readonly kindAsWritten: string | null;
  readonly statusAsWritten: string | null;
  readonly filed: string | null;
  readonly fieldsAsWritten: Readonly<Record<string, string | null>>;
  readonly source: Position | null;
}

/** A party as the page names it, with its role only as written, never mapped. */
export interface RegisterParty {
  readonly name: string;
  readonly roleAsWritten: string | null;
  readonly assignedAsWritten?: string | null;
  readonly source: Position | null;
}

/** A document link of a row: its document's label and description, its own label, its address, and whether its label
 *  says following it costs money. No link is followed. */
export interface RegisterLink {
  readonly document: string | null;
  readonly description: string | null;
  readonly label: string;
  readonly href: string;
  readonly fee: boolean;
}

/** Whether a row's text states a document sealed or unsealed: the row's statement, never a finding. */
export type Sealing = "sealed" | "unsealed" | null;

/** One register row, every field as written: its key, the entry number the register assigns (`null` where none),
 *  date, text, filer, kind, links and documents, its sealing statement and its position. */
export interface RegisterRow {
  readonly key: string;
  readonly entryId: string | null;
  readonly date: string | null;
  readonly text: string | null;
  readonly filer: string | null;
  readonly kindAsWritten: string | null;
  readonly links: readonly RegisterLink[];
  readonly documents: readonly { readonly document: string | null; readonly description: string | null }[];
  readonly sealing: Sealing;
  readonly source: Position | null;
}

/** How a register's rows are keyed: by the entry number the register assigns, else date and text; by the composite
 *  of a row's fields and document link; or, provisionally, by date and order within the date. Twins on one reading
 *  are told apart by their order. */
export type KeyBasis = "entry_number" | "composite" | "date_order";

/** Why a reading holds only some rows, or cannot say. */
export type IncompleteCode =
  /** The page states no pagination. */
  | "no_pagination"
  /** The page is one of several. */
  | "page_of_several"
  /** The report states a total this reading does not hold. */
  | "rows_short"
  /** The page holds no register report. */
  | "no_report";

/** Why a reading failed. */
export type RegisterFailureCode =
  /** The page holds no register header of its kind. */
  | "no_header"
  /** The page holds neither a proceeding card nor a register report. */
  | "no_card_or_report"
  /** An account-gated register in a capture that did not come by a member's own act (`RegisterPage.memberCapture`). */
  | "not_member_capture"
  /** The page holds no register table. */
  | "no_register_table"
  /** No register row could be read. */
  | "no_rows";

/** A register read: its kind, proceeding, parties and rows; how its rows are keyed; whether it holds every row of the
 *  register, and why not; its page as the register states it; whether its row shape is provisional (not yet verified
 *  on a member's capture); whether the page carries a register at all (a card carries none); the capture's time; why
 *  it failed, if it did; and the offsets of entries that carried nothing to key them by. */
export interface RegisterReading {
  readonly kind: RegisterKind;
  readonly proceeding: RegisterProceeding;
  readonly parties: readonly RegisterParty[];
  readonly rows: readonly RegisterRow[];
  readonly keyBasis: KeyBasis;
  readonly complete: boolean;
  readonly incomplete: IncompleteCode | null;
  readonly page: { readonly n: number | null; readonly of: number | null; readonly mayContinue: boolean };
  readonly provisional: boolean;
  readonly register: boolean;
  readonly at: string | null;
  readonly failed: RegisterFailureCode | null;
  readonly unkeyed: readonly number[];
}

/** Takes a register's kind, a page and the jurisdiction, and returns the page read, or the refusal for size or for want
 *  of the words the system's reader reads. Nothing is fetched, a document link included; a fee-bearing link is
 *  marked. */
// canon:xpkmpa — Register, of a proceeding
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export const readRegister: (
  kind: RegisterKind,
  page: RegisterPage,
  jurisdiction: Jurisdiction,
) => RegisterReading | OverLimit | WordsLacking = court.readRegister;

/** Takes two readings of one register, and compares them: the proceeding's status, caption, fields and parties, and
 *  its rows by key. A row gone is `delisted` only when both readings hold the whole register; under a composite key a
 *  row gone and a row added that are likely one row edited name each other. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:k96jgc — Following watches and captures, and never says what a change means
export const compareRegisters: (before: RegisterReading, after: RegisterReading) => Comparison = court.compareRegisters;

/** Takes a row's text and the jurisdiction, and returns whether the text states a document sealed or unsealed in the
 *  jurisdiction's `register_words` for it, a request to seal stating neither; or `no_register_words` where the
 *  jurisdiction lacks a use of sealing. */
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export const sealingOf: (text: string | null, jurisdiction: Jurisdiction) => Sealing | WordsLacking = court.sealingOf;

// ---- financial documents ----

/** A typed cell of a sheet as the office reader gives it: its place (`cell` as `A1`), value, type and declared
 *  format. */
export interface SheetCell {
  readonly source: { readonly cell: string; readonly [field: string]: JsonValue | undefined } | null;
  readonly value: JsonValue;
  readonly type?: string | null;
  readonly declared?: string | null;
}

/** What a text reader supplies beside a document's text: its pages and the markers of what it could not read, the
 *  images it painted, OCR transcriptions of pages, and a workbook's sheets with their typed cells. */
export interface SuppliedText {
  readonly container?: string | null;
  readonly pages?: readonly {
    readonly page: number;
    readonly undetermined?: readonly {
      readonly page: number;
      readonly reason: string;
      readonly rect?: readonly number[];
    }[];
  }[];
  readonly undetermined?: readonly {
    readonly page: number;
    readonly reason: string;
    readonly rect?: readonly number[];
  }[];
  readonly images?: readonly { readonly page: number; readonly rect: readonly number[] }[];
  readonly ocr?: readonly {
    readonly page: number;
    readonly engine: string;
    readonly regions: readonly { readonly text: string; readonly source: Position | null }[];
  }[];
  readonly sheets?: readonly { readonly name?: string | null; readonly cells?: readonly SheetCell[] }[];
}

/** A financial document as the caller read it: its text, the locator of its offsets, its content type and address,
 *  and what its text reader supplied. */
export interface FinancialDocument {
  readonly text: string;
  readonly locate?: Locate;
  readonly contentType?: string | null;
  readonly locator?: string | null;
  readonly supplied?: SuppliedText | null;
}

/** The kinds of financial document read as tables from a PDF's text. */
export type FinancialKind = "financial_report" | "budget_book";

/** The fewest lines bearing a figure in a financial document. */
export const FIGURE_LINE_FLOOR: number = budget.FIGURE_LINE_FLOOR;
/** The share of a table's rows of two or more figures that must have its modal number of cells for it to be usable. */
export const USABLE_SHARE: number = budget.USABLE_SHARE;

/** Why a document is not a financial document of the kind asked. */
export type FinancialNoMatchCode =
  /** Not a PDF. */
  | "not_pdf"
  /** Not a CSV or workbook sheet. */
  | "not_sheet"
  /** The jurisdiction holds no words the kind names itself by. */
  | "no_title_words"
  /** The jurisdiction names no language, or one with no shared list: no figure, scale or total can be read. */
  | "no_language"
  /** The jurisdiction gives no `financial_words` for a use the reader reads. */
  | "no_financial_words"
  /** The document's opening names it the kind in no words the jurisdiction holds. */
  | "not_titled"
  /** Fewer lines bear a figure than the floor. */
  | "below_floor"
  /** No header row names a fund or org column and an amount column by the jurisdiction's header words. */
  | "no_header_row";

/** A document matched as a financial document of its kind, with the words it names itself by (or, for a sheet, the
 *  columns its header names) and its lines bearing a figure; or not, with why. */
export type FinancialDetection =
  | {
      readonly match: true;
      readonly confidence: "certain";
      readonly title: string | null;
      readonly figureLines: number;
      readonly columns: readonly BudgetColumn[];
    }
  | { readonly match: false; readonly code: FinancialNoMatchCode }
  | ({ readonly match: false } & OverLimit);

/** Takes the kind, a document and the jurisdiction, and returns whether it is a financial report or budget book: a
 *  PDF whose opening names it by the jurisdiction's title words, holding at least the floor of lines bearing a
 *  figure. */
// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export const detectFinancialDocument: (
  kind: FinancialKind,
  document: FinancialDocument,
  jurisdiction: Jurisdiction,
) => FinancialDetection = budget.detectFinancialDocument;

/** A figure exactly as printed: never parsed, scaled, signed or totaled. */
export interface PrintedFigure {
  readonly asRead: string;
}

/** A table row: its label as read (`null` where none was read beside its figures), its figures, whether it is a
 *  total spanning other columns, and its position. */
export interface FinancialRow {
  readonly label: string | null;
  readonly cells: readonly PrintedFigure[];
  readonly span: boolean;
  readonly source: Position | null;
}

/** Why a table is not usable as read. */
export type UnusableCode =
  /** Too few of its rows have its modal number of cells. */
  | "cells_irregular"
  /** Its headers are not in the text read. */
  | "no_headers";

/** A table as read: its title (a heading of the jurisdiction or a caption), its page, its period and scale as
 *  written, its header lines, its rows, whether it is usable and why not, the share of rows at the modal cell count,
 *  and whether it was read from the text layer or an OCR transcription (with its engine). */
export interface FinancialTable {
  readonly title: string | null;
  readonly page: number | null;
  readonly periodAsWritten: string | null;
  readonly scale: string | null;
  readonly columns: readonly string[];
  readonly rows: readonly FinancialRow[];
  readonly usable: boolean;
  readonly why: UnusableCode | null;
  readonly modalShare: number;
  readonly method: "text_layer" | "ocr";
  readonly engine?: string;
}

/** A financial document's tables read: the tables, the image tables left unread with their page and rectangle, the
 *  chart-label blocks set aside, the pages read, and the pages left unread because they have no text layer (and, for
 *  a budget book, no OCR transcription). */
export interface FinancialReading {
  readonly tables: readonly FinancialTable[];
  readonly unread: readonly { readonly page: number; readonly rect: readonly number[] }[];
  readonly skipped: readonly { readonly page: number | null; readonly lines: readonly string[] }[];
  readonly pagesRead: readonly number[];
  readonly pagesUnread: readonly number[];
}

/** Takes the kind, a document and the jurisdiction, and returns its tables with every figure as printed and the scale
 *  its heading states, or the refusal for size or for want of words. A financial report is read from its text layer only; a budget book
 *  sets its chart labels aside and reads an image table from an OCR transcription where one is supplied. */
// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export const readFinancialTables: (
  kind: FinancialKind,
  document: FinancialDocument,
  jurisdiction: Jurisdiction,
) => FinancialReading | OverLimit | WordsLacking = budget.readFinancialTables;

/** A column a budget line-item table's header words may name. */
export type BudgetColumn =
  "fund" | "org" | "department" | "department_code" | "program" | "project" | "account" | "amount" | "period" | "phase";

/** Takes a document and the jurisdiction, and returns whether it is a budget line-item table: a CSV or workbook sheet
 *  whose header row names a fund or org column and an amount column. */
// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export const detectBudgetTable: (document: FinancialDocument, jurisdiction: Jurisdiction) => FinancialDetection =
  budget.detectBudgetTable;

/** Why a classification code has no form of the jurisdiction. */
export type CodeFormlessCode =
  /** The jurisdiction has forms for the column, and none matches the code as written. */
  | "no_form_matches"
  /** The jurisdiction has no form for the column. */
  | "no_forms";

/** A classification code as written, with the jurisdiction's form it has (and the form's scheme), or no form with
 *  why. */
export type BudgetCode =
  | { readonly asWritten: string; readonly form: string; readonly scheme: string | null }
  | { readonly asWritten: string; readonly form: null; readonly why: CodeFormlessCode };

/** One budget line: its codes, department, period and phase as written, its amount as the cell holds it, its
 *  position, and its key (fund, org, program, project, account, period and phase as written). */
export interface BudgetLine {
  readonly key: string;
  readonly fund: BudgetCode;
  readonly org: BudgetCode;
  readonly department: string | null;
  readonly departmentCode: BudgetCode | null;
  readonly program: BudgetCode | null;
  readonly project: BudgetCode | null;
  readonly account: BudgetCode | null;
  readonly periodAsWritten: string | null;
  readonly phaseAsWritten: string | null;
  readonly amount: {
    readonly value: JsonValue;
    readonly type: string | null;
    readonly declared: string | null;
    readonly source: SheetCell["source"];
  };
  readonly source: SheetCell["source"];
}

/** A department as the table states it for one period, with the org codes its rows place under it; never carried or
 *  merged across periods. */
export interface BudgetGrouping {
  readonly department: string;
  readonly departmentCode: string | null;
  readonly periodAsWritten: string | null;
  readonly orgs: readonly string[];
}

/** Why a sheet or row is not read as budget lines. */
export type LineUnreadCode =
  /** No sheet was supplied. */
  | "no_sheet"
  /** The sheet's typed cells were not supplied, and its tab-joined text cannot place a value in its column. */
  | "no_cells"
  /** No header row names a fund or org column and an amount column. */
  | "no_header_row"
  /** The row holds no fund and no org code. */
  | "no_fund_or_org"
  /** The row holds no fund code. */
  | "no_fund"
  /** The row holds no org code. */
  | "no_org";

/** A line-item table read: its lines, the distinct codes read, the departments' groupings per period, and each sheet
 *  or row left unread with why (a row with the position of its first cell read). */
export interface BudgetLinesReading {
  readonly rows: readonly BudgetLine[];
  readonly codes: readonly BudgetCode[];
  readonly groupings: readonly BudgetGrouping[];
  readonly unread: readonly {
    readonly sheet: string | null;
    readonly row?: number;
    readonly source?: SheetCell["source"];
    readonly code: LineUnreadCode;
  }[];
}

/** Takes a document whose supplied sheets carry typed cells and the jurisdiction, and returns its budget lines, every
 *  code read by the jurisdiction's forms and every amount as the cell holds it, or the refusal for size. */
// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export const readBudgetLines: (
  document: FinancialDocument,
  jurisdiction: Jurisdiction,
) => BudgetLinesReading | OverLimit = budget.readBudgetLines;

/** Takes two readings of one financial document, and compares them by table (title and page) and row (label): a
 *  figure printed otherwise, a row or table added or gone. A table or row gone is `delisted` only when neither reading
 *  left a page or an image table unread. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export const compareFinancialTables: (before: FinancialReading, after: FinancialReading) => Comparison =
  budget.compareFinancialTables;

/** Takes two readings of one line-item table, and compares them by line key: an amount changed (its value compared as
 *  the cell holds it, and its type and declared format), a line added or gone, and an org moved between departments
 *  within one period. A line gone is `delisted` only when neither reading left a sheet or a row unread. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export const compareBudgetLines: (before: BudgetLinesReading, after: BudgetLinesReading) => Comparison =
  budget.compareBudgetLines;
