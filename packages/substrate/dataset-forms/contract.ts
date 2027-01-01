// The contract of `substrate/dataset-forms`: what the parts of a table are. By what key it is known and where in a
// capture it was read from; what a column is, with its role, how its values resolve and how its figures are written;
// its version; a row, and why a cell is undetermined; what was left out of its cells; what a member says, and is told,
// of its data: how settled its source calls it, its natural resolution and its source's date; and what a frozen table
// of acts tells and was asked for. It holds types alone: it does nothing, keeps no table and has no handle. Whether a
// table is held or may be seen, how its cells are read, and which of two tables is the later, are `substrate/datasets`'
// alone to say.
//
// Where a comment tells how a table is read, told or seen, "here" is `substrate/datasets`, whose behavior it is: whoever
// changes it there changes the comment in the same pull request. A rule that a comment names stands below or at the head of its
// contract, and a name that this contract doesn't declare is an item of its, but where the comment names another package.
//
// `substrate/datasets` passes on every item of this contract; other packages take them from there.
//
// Rule: what a frozen table of acts tells. A member freezes one, of the uses of powers or of the acts that one duty or
// prohibition covers, one row per act, and never both in one: what an office decided and how a duty stands never share
// a column. Its columns are:
//
// | Column | Holds | Empty where |
// |---|---|---|
// | `event`, `act` | the event and its kind | never |
// | `provision` | the source of each power used, or of the duty, at its version: its id, with the portion's path | never |
// | `covered` | how the provision stood to the act, by the next rule | never |
// | `decider`, `subject` | the id of whoever the act states took part so; with no decider stated, the office of the power or the duty | none is stated |
// | `subject_class` | the class picked (`ClassBy`), or `NOT_STATED` where nothing held states one | no class was picked, or what is held doesn't agree |
// | `relationship` | the kinds of line held between a subject and a decider, or the office, that day, or `NONE_HELD` | it can't be told whether a line held that day, and no other did |
// | `date`, `month`, `year` | the act's day, or a date less exact as the record states it, undetermined; the month and the year that lies whole in | not known |
// | `reason_said` | of the office's reason: `stated` in a document of its own, `reported` by another's alone, `not_found` or `not_checked` (below), `none_stated` or `not_looked_for` | `covered` is `no`, of a duty's act; or two offices differ |
// | `reason` | its words, each once: the office's own, or, where it is `reported`, those of whoever tells it | none is stated or found, nobody looked, or two offices differ |
// | `decision_said`, of uses alone | of the decision, the same six | two offices differ |
// | `decision`, of uses alone | what the office decided, by the codes of `substrate/office-acts` | nobody looked, none is stated or found, or two statements or offices differ |
// | `state`, of a duty's acts alone | the occurrence's own (`OccurrenceState`) | `covered` is `no` |
//
// Of the statements of one office, those whose words their document's text was found to hold tell (`SourceWords.inText` of
// `substrate/office-acts`), its own before another's. With none of these it is `not_checked` where that couldn't be told
// of one, and else `not_found`: a member entered the words, and the paper isn't shown to have them, so they are no reason
// or decision stated, and the cell beside is not settled. The same is said where a statement of its own couldn't be
// checked and only another's was found.
//
// Several values in one cell stand each once, in the order of their text, joined by `; `, and are one value: what two
// decided together is not counted with what either decided alone. Of an act that used powers of several offices, what
// is said of it is asked of each, and a cell of the reason or the decision is filled only where it is the same of all:
// what one said is never another's. Whoever counts reasons or decisions counts the reported ones apart, as
// `substrate/office-acts` asks. An act with no known day, and one canceled, is no row, and is told beside (`FrozenOf`).
// A member's declared tie is never told, nor who a source is. Nothing is left out of these cells, whose words are
// quotations: what a reason or a class says of a person's race, health or home stands inside the team, and is judged
// where it leaves (`Column.ofPeople`). What was frozen stays as it was, and `frozenStands` says whether it would read
// otherwise now. No column has the name of an axis of money (`sumRule` of `found/calc`), so counts over one can be
// added.
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
//
// Rule: how the provision stood to an act, `covered`. The first line that holds, by what `substrate/obligations`
// answers for the act's day, or for a duty the day that sets it off:
//
// | Of a use | Of a duty's act | `covered` | `state` |
// |---|---|---|---|
// | the power's source is known not to have been in force | the same, so that it gives no occurrence (`notOwed` of `occurrenceAt`) | `no` | none |
// | whether it was isn't known | the same (`sourceInForce`), or whether the act lies within the duty's condition isn't (`heldAgainst`) | `not_told` | its own |
// | | the source ended before the act was due (`sourceEnded`), so that nothing was owed any more | `ended` | its own, `discharged` |
// | anything else, a source that is no norm or order and so has no days among it | the same | `yes` | its own |
//
// Of several powers, one `yes` is enough, and else one `not_told`. Neither `state` nor `covered` says whether a rule
// was followed: a match is a member's, and the other is how the source stood. So an act that the duty asked nothing of,
// or no more, is never counted with one that an exception freed, whose `covered` is `yes`.
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:xpbt1b — What would fall due after its source ended is no longer owed

import type { FieldType, FigureStanding, PeriodOver } from "@civicsmith/found-calc";
import type { CivilPeriod, DateTime, Validity } from "@civicsmith/found-civil-time";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage, Unchecked } from "@civicsmith/substrate-entities";
import type { ObligationId } from "@civicsmith/substrate-obligations";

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
 *  names an entity), its unit or currency where it holds figures (`null` otherwise), whether a value composed in it is
 *  a combined measure, and the locale its figures are written in (`null` for none stated, so a figure two locales read
 *  differently is undetermined). `contacts` is there only where a member says that the telephone numbers and addresses
 *  in the column and its heading are those of offices, organizations or places, and none a person's: they are then kept
 *  (rule: what is left out of a table's cells). `ofPeople` is there only in a frozen table of acts: on `subject_class`,
 *  where that says of people their race, ethnicity, sex, age or the like, and on `reason`, whose words may. */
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
  readonly ofPeople?: true;
};

/** The period for which this version of a dataset is the valid one: the vintage's key (shared by the versions of one
 *  dataset) and its validity in the common form. */
// canon:f3zmz5 — Vintage, of a table
export type Vintage = { readonly key: string; readonly valid: AsJson<Validity> };

/** One row of a table as read: the row number its sheet gave it, and its cells in canonical form. */
export type TableRow = { readonly row: number; readonly cells: readonly (string | null)[] };

/** Why a cell is undetermined, a closed list the interface words: it does not parse as its column's declared type, two
 *  locales would read its figure differently and no locale is stated, `found/formats` could not read its text (an
 *  undecodable byte, a shared string not held, a formula with no cached value); or, in a frozen table of acts alone,
 *  nobody looked for it, a member read that the document states none, what is held doesn't agree or can't tell it, or
 *  the duty asked nothing, its source not having been in force. A cell that something was left out of has none of these
 *  (rule: what is left out of a table's cells). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CellWhy =
  "type_mismatch" | "locale_ambiguous" | "unreadable" | "not_looked_for" | "none_stated" | "not_settled" | "not_owed";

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

// ---- frozen tables of acts ----

/** By what the subjects of a table's acts are classed: by the kind of entity; by the sector an organization is held
 *  under when it is frozen, which has no days; by the town, the postal code or the neighborhood that a person fact
 *  states for that day; or by a column of a declared table that says it of each subject, whose rows name the subject in
 *  a column that `Resolves`, never by name alone. Such a row says of no day. Where
 *  that table was declared in a project alone, it gives a class only to a table frozen with that project as its focus. In `ofPeople` the member says whether that
 *  column gives people's race, ethnicity, sex, age or the like, which is never read from a name, a face or where
 *  somebody lives. A "no" isn't taken where a subject so classed is a person, since what leaves the team hangs on it. A
 *  subject whom several of its rows class otherwise is undetermined. Where one act has several subjects, the cell has
 *  the class of each. */
// canon:1q03pn — People may be compared by race, ethnicity, sex, age or the like, inside the team
// canon:7cyfr6 — The group a person belongs to is taken from a cited document, never guessed
export type ClassBy =
  | { readonly by: "kind" | "sector" | "locality" }
  | { readonly by: "table"; readonly table: TableKey; readonly column: string; readonly ofPeople: boolean };

/** What a frozen table of acts was asked for, which is part of what its key is made of: two askings whose acts read alike
 *  are two tables. Of uses: the powers (`null` for every one the member saw), the office and
 *  the days. Of a duty: its id, the version read, the instant it was read as of, and the days; which acts lie within
 *  its condition, and which powers an act used, are told by what stood as it was frozen. And apart from the rows, each
 *  act once, by the first of these that holds: of a duty, how many lie outside its condition (`outside`), of the days
 *  asked or of no known day; how many were canceled, on whatever day (`canceled`); and how many have no known day, so that they may lie
 *  in the days asked or not (`undated`). Of uses besides, how many acts of a kind that uses a power, of these days and
 *  by the office asked for, or else by one whose powers these are, are linked to none of these powers that is that
 *  office's (`unlinked`), or, where every one was asked for, to none that the member saw: who linked only denials would
 *  have a table of denials. One linked to another power is in it, whoever sees that power. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export type FrozenOf = {
  readonly classBy: ClassBy | null;
  readonly undated: number;
  readonly canceled: number;
} & (
  | {
      readonly of: "uses";
      readonly powers: readonly ObligationId[] | null;
      readonly office: Id<string> | null;
      readonly from: string | null;
      readonly to: string | null;
      readonly unlinked: number;
    }
  | {
      readonly of: "occurrences";
      readonly obligation: ObligationId;
      readonly version: number;
      readonly asOf: Instant;
      readonly from: string;
      readonly to: string;
      readonly outside: number;
    }
);
