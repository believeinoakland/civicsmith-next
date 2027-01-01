// The words of `substrate/datasets`' codes that a refusal tells: which text, which part of a table's columns, which
// list. What a member reads of a table or a sample itself is worded in the vocabulary `analysis`, whose screens show both.

import type * as Datasets from "@civicsmith/substrate-datasets";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a refusal of this package tells: what it calls wrong, and a money role by its own name. */
type Met = Codes<Datasets.RefusedPart | Datasets.ColumnRole>;

/** A column's roles, by the words they have wherever a table is read. */
const ROLES = [
  "amount",
  "payer",
  "payee",
  "fund",
  "account",
  "period",
  "kind",
  "phase",
  "stage",
  "basis",
  "currency",
  "person_key",
  "entity_key",
  "roster_organisation",
  "roster_person",
  "roster_post",
  "roster_period",
  "crosswalk_from",
  "crosswalk_to",
  "standing",
] as const;

export const datasets = vocabulary<
  Met,
  Record<never, never>,
  { analysis: readonly [...typeof ROLES, "question", "reason"] }
>()(
  {
    query: "What the set was chosen by",
    seed: "The starting word for the draw",
    header: "The heading row",
    columns: "How many columns are described",
    column: "The description of a column",
    column_name: "A column's name",
    column_role: "What a column holds, given to two columns",
    column_resolves: "What a column's identifiers belong to",
    column_unit: "The unit of a column",
    crosswalk: "The two ends of a table that joins identifiers",
    width: "How wide the rows are",
    column_roles: "What a column can hold",
    field_types: "The kinds of column",
    figure_locales: "How a figure's decimals can be marked",
    findings: "What can be found of a thing in a sample",
    standings: "How settled a source can call its figures",
    period_units: "The units of a period",
    vintage: "The time for which the table holds",
    whole_period: "The period all of the table is of",
    source_date: "The date of the table's source",
    words: "The source's own words",
    roles: "Which column holds what",
    payer_fund: "The fund that the money comes from",
    payee_fund: "The fund that the money goes to",
    class_frozen: "It is itself a table of acts that a member froze",
    class_project: "It, or the table its identifiers are read through, was entered for another project alone",
    class_column: "It has no column of that name",
    class_names: "It needs exactly one other column that says by an identifier who each row is of",
    class_people: "Some of those concerned are people, so the column is of people",
  },
  { analysis: [...ROLES, "question", "reason"] },
);

/** What a frozen table of acts holds: its columns by their names, and the codes in the three that say how the rule stood
 *  to an act and how its reason and its decision are told. `substrate/datasets` writes them as text, and has no type of
 *  them: the first rule at the head of `substrate/dataset-forms`. The other codes in its cells have their owners' words. */
type ActsTable =
  | ("event" | "act" | "provision" | "covered" | "decider" | "subject" | "subject_class" | "relationship")
  | ("date" | "month" | "year" | "reason_said" | "reason" | "decision_said" | "decision" | "state")
  | ("yes" | "no" | "not_told" | "ended")
  | ("stated" | "reported" | "not_found" | "not_checked" | "none_stated" | "not_looked_for");

// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
export const actsTable = vocabulary<ActsTable>()({
  event: "The act",
  act: "What kind of act",
  provision: "The rule",
  covered: "Whether the rule covered it",
  decider: "Who decided",
  subject: "Whom it concerned",
  subject_class: "The class of whom it concerned",
  relationship: "Ties held between them that day",
  date: "Day",
  month: "Month",
  year: "Year",
  reason_said: "Whether a reason is stated",
  reason: "The reason given",
  decision_said: "Whether a decision is stated",
  decision: "What the office decided",
  state: "How the duty stood",
  yes: "The rule covered it",
  no: "The rule was not in force that day",
  not_told: "Whether the rule covered it can't be told",
  ended: "The rule ended before the act was due",
  stated: "Stated in the office's own document",
  reported: "Told only by another's document",
  not_found: "Words were entered, and weren't found in the document's text as it was read",
  not_checked: "Words were entered, and it can't be told whether the document's text has them",
  none_stated: "None stated in the documents read",
  not_looked_for: "Nobody has looked yet",
});
