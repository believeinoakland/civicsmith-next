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
    payer_fund: "The fund of whoever paid",
    payee_fund: "The fund of whoever was paid",
    class_frozen: "It is itself a table of acts that a member froze",
    class_project: "It, or the table its identifiers are read through, was entered for another project alone",
    class_column: "It has no column of that name",
    class_names: "It needs exactly one other column that says by an identifier who each row is of",
    class_people: "Some of those concerned are people, so the column is of people",
  },
  { analysis: [...ROLES, "question", "reason"] },
);
