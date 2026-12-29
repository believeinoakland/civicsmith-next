// The contract of `substrate/dataset-forms`: what the parts of a table are. By what key it is known and where in a capture
// it was read from; what a column is, with its role, how its values resolve and how its figures are written; its version;
// a row, and why a cell is undetermined; what was left out of its cells; and what a member says, and is told, of its
// data: how settled its source calls it, its natural resolution and its source's date. It holds types alone: it does
// nothing, keeps no table and has no handle. Whether a table is held or may be seen, how its cells are read, and which of
// two tables is the later, are `substrate/datasets`' alone to say.
//
// Where a comment tells how a table is read, told or seen, "here" is `substrate/datasets`, whose behavior it is: whoever
// changes it there changes the comment in the same pull request. A rule that a comment names stands at the head of its
// contract, and a name that this contract doesn't declare is an item of its, but where the comment names another package.
//
// `substrate/datasets` passes on every item of this contract; other packages take them from there.

import type { FieldType, FigureStanding, PeriodOver } from "@civicsmith/found-calc";
import type { CivilPeriod, DateTime, Validity } from "@civicsmith/found-civil-time";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage, Unchecked } from "@civicsmith/substrate-entities";

// ---- where a table is read from ----

/** A table's key: the SHA-256 of its canonical bytes, in which each row stands with the number its sheet gave it, one
 *  fingerprint whatever delimiter the source used. So every declaration of one key has the same rows under the same
 *  numbers, and cells that stand at other rows of a sheet are another table. It is made of the cells as they are held
 *  (rule: what is left out of a table's cells). Where a column is resolved through a crosswalk's table, the bytes name
 *  that one by its stand-in (`tableStandIn`), so such a key is the same within one team's copies alone. A table has no
 *  other identity; once it is expunged its stand-in is its key. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export type TableKey = Sha256Hex;

/** Where a table is read from within its capture: the whole file (a delimited file or a portal's export), or a sheet's
 *  range of a workbook (`null` for the sheet's used range). A sheet is given by the name the file gives it; or by the
 *  one it is held and answered under, where something is left out of that (rule: what is left out of a table's cells) and
 *  no other sheet of the workbook is held under the same. */
export type SourceExtent =
  { readonly whole: "file" | "export" } | { readonly sheet: string; readonly range: string | null };

// ---- columns, versions and cells ----

/** A column's role, a closed list: a money role (amount, payer, payee, fund, account, period, kind, phase, stage,
 *  basis, currency); a person's or an entity's key; a roster role (the organisation, the person, the post, the
 *  period); an end of a captured crosswalk; or `standing`, where the source says row by row how settled each row's
 *  figures are, held as written and never read into a standing here. */
// canon:6nfen5 — Role, of a column
export type ColumnRole =
  | "amount"
  | "payer"
  | "payee"
  | "fund"
  | "account"
  | "period"
  | "kind"
  | "phase"
  | "stage"
  | "basis"
  | "currency"
  | "person_key"
  | "entity_key"
  | "roster_organisation"
  | "roster_person"
  | "roster_post"
  | "roster_period"
  | "crosswalk_from"
  | "crosswalk_to"
  | "standing";

/** How a column whose values name an entity resolves them: through an identifier space, or a captured crosswalk (a
 *  table with the two crosswalk roles). Never by name alone. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export type Resolves = { readonly space: string } | { readonly crosswalk: TableKey };

/** How the figures of a column are written, as its declaring member states it: a point before the decimal fraction
 *  and commas grouping thousands (`1,234.5`), or a comma before the fraction and points grouping (`1.234,5`). A figure
 *  of a column stated in the second is held in canonical form with the two marks exchanged. A number that a workbook
 *  stores as one is in no locale: it is held with a point before its fraction whatever its column states, and with a
 *  fourth place, a zero, where it has three (`1.234` as `1.2340`), so that no reader takes the point for a grouping. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export type FigureLocale = "decimal_point" | "decimal_comma";

/** A column as declared: its name, its type, its role (`null` for none), how its values resolve (`null` unless its role
 *  names an entity), its unit or currency where it holds figures (`null` otherwise), whether a value composed in it
 *  is a combined measure, and the locale its figures are written in (`null` for none stated, so a figure two locales
 *  read differently is undetermined). `contacts` is there only where a member says that the telephone numbers and
 *  addresses in the column and its heading are those of offices, organizations or places, and none a person's: they are then kept
 *  (rule: what is left out of a table's cells). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type Column = {
  readonly name: string;
  readonly type: FieldType;
  readonly role: ColumnRole | null;
  readonly resolves: Resolves | null;
  readonly unit: string | null;
  readonly combinedMeasure: boolean;
  readonly locale: FigureLocale | null;
  readonly contacts?: "not_personal";
};

/** The period for which this version of a dataset is the valid one: the vintage's key (shared by the versions of one
 *  dataset) and its validity in the common form. */
// canon:f3zmz5 — Vintage, of a table
export type Vintage = { readonly key: string; readonly valid: AsJson<Validity> };

/** One row of a table as read: the row number its sheet gave it, and its cells in canonical form. */
export type TableRow = { readonly row: number; readonly cells: readonly (string | null)[] };

/** Why a cell is undetermined, a closed list the interface words: it does not parse as its column's declared type, two
 *  locales would read its figure differently and no locale is stated, `found/formats` could not read its text (an
 *  undecodable byte, a shared string not held, a formula with no cached value), or, in a frozen table of uses alone,
 *  nothing was looked up for it (`FrozenUses`). A cell that something was left out of has none of these (rule: what is
 *  left out of a table's cells). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CellWhy = "type_mismatch" | "locale_ambiguous" | "unreadable" | "not_looked_for";

/** A cell left undetermined: its row (as its sheet numbered it), its column and why. */
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export type CellUndetermined = { readonly row: number; readonly column: string; readonly why: CellWhy };

/** What was left out of a table's cells (rule: what is left out of a table's cells): for each column that lost something,
 *  in the columns' order, its name and how many of its cells hold a mark; and whether street addresses were looked for in
 *  the words of its cells, which they can't be where no active profile gives the words of a language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type TableLeftOut = {
  readonly cells: readonly { readonly column: string; readonly count: number }[];
  readonly streetsSought: boolean;
};

// ---- what is said of a table's data ----

/** Who said something, and when. */
export type Said = { readonly by: Actor; readonly at: Instant };

/** Why a table's data has no standing of its own: nobody said that its source states one that the call may see, or a
 *  member said that it states none (`said` tells who); or the source says it row by row, in the column of the role
 *  `standing`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type StandingWhy = "not_stated" | "by_row";

/** How settled its source says a table's data is, as a whole: the standing, the source's words and the passage that
 *  says it, with a bound that could not be checked (`unchecked`), and who read it so; or undetermined, with why, never
 *  `final`, and who said that it is, `null` where nobody did. The words and the passage are `null`, and `membersOnly`
 *  says so, where they are kept from the call (rule: what is kept inside the team). (Rule: what is said of a table's
 *  data.) */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
export type TableStanding =
  | ({
      readonly standing: Exclude<FigureStanding, "undetermined">;
      readonly words: string;
      readonly passage: CitedPassage;
      readonly said: Said;
    } & Unchecked)
  | {
      readonly standing: Exclude<FigureStanding, "undetermined">;
      readonly words: null;
      readonly passage: null;
      readonly said: Said;
      readonly membersOnly: true;
    }
  | { readonly standing: "undetermined"; readonly why: StandingWhy; readonly said: Said | null };

/** The unit of the period that each row of a table is of; a fiscal year with whose it is. */
export type RowsPeriod = Exclude<PeriodOver, { readonly unit: "named" }>;

/** Why a table's natural resolution can't be told: nobody said it and no column was read for it as the table was
 *  declared, or a member said that it can't be told (`said` tells who); or, of the column that holds each row's period,
 *  a cell is empty, undetermined or gives no exact first and last day, the rows' periods are of different units, they
 *  are of none, or they may be weeks or fiscal years and the jurisdiction doesn't say when one begins. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ResolutionWhy = "not_stated" | "cell_unread" | "units_differ" | "no_unit" | "unit_unknown";

/** The natural resolution of a table's data, as its source has it: the unit of the period each row is of, or the one
 *  period the whole table is of; or undetermined, with why. It is what a member said last; and
 *  until one says it, what was read as the table was declared from the cells of the column that holds each row's period
 *  (of the role `period`, or else `roster_period`), by the day a week begins on and the fiscal year that then held for
 *  every body, and is then nobody's word (`said` is `null`). A year alone is read as a calendar year: that it is a fiscal
 *  one, a member says. (Rule: what is said of a table's data.) */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export type TableResolution =
  | { readonly rows: RowsPeriod; readonly said: Said | null }
  | { readonly whole: AsJson<CivilPeriod>; readonly said: Said | null }
  | { readonly undetermined: ResolutionWhy; readonly said: Said | null };

/** The date a member states for a table's source, with their reason: their word, and never a date the document states of
 *  itself, which `substrate/time` holds. It counts in the order of two tables only while the document states none (rule:
 *  which of two tables is the later). (Rule: what is said of a table's data.) */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type SourceDate = { readonly date: AsJson<DateTime>; readonly reason: string; readonly said: Said };

/** What a member says of a table's data, each part `null` where it isn't said, or stays as it was said before: how
 *  settled the source calls it, in the source's words, with the passage; of which period the rows are, or the whole table,
 *  by its first and last day; and the date of the source, with the member's reason. `undetermined` says that none can be
 *  told, and takes back what was said. A telephone number or a street address in the source's words is not taken into
 *  the record: they are quoted without that part, and the source keeps it. (Rule: what is said of a table's data.) */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type TableSaid = {
  readonly standing:
    | {
        readonly standing: Exclude<FigureStanding, "undetermined">;
        readonly words: string;
        readonly passage: CitedPassage;
      }
    | { readonly standing: "undetermined" }
    | null;
  readonly resolution:
    | { readonly rows: RowsPeriod }
    | { readonly whole: { readonly start: string; readonly end: string } }
    | "undetermined"
    | null;
  readonly sourceDate: { readonly date: AsJson<DateTime>; readonly reason: string } | "undetermined" | null;
};
