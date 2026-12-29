// What like-cases' looks tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { COLUMNS } from "./recipes.ts";

const { either, list, orNull, record, text, word } = shapes;

const column = (description: string) => word(description, COLUMNS);
const ended = list(
  "The endings asked for, not all there are: of uses what the office decided (granted, granted_in_part, denied, imposed, not_imposed, other), of a duty's acts how each stands (met, met_late, overdue).",
  text("One."),
  { least: 1 },
);
const asked = record("The measure.", {
  table: text("The key of a frozen table of acts."),
  measures: either("What is measured.", [
    record("How often acts ended so.", { kind: word("The kind.", ["outcome_share"]), ended }),
    record("How often like cases ended alike.", {
      kind: word("The kind.", ["consistency"]),
      alike: list("The columns whose values two acts share to be alike.", column("One."), { least: 1 }),
    }),
    record("How often acts ended so from a day on, beside before it.", {
      kind: word("The kind.", ["before_after"]),
      ended,
      day: text("The day, as YYYY-MM-DD."),
    }),
    record("How often no reason is stated, how often a reason is repeated, or how many acts are waivers.", {
      kind: word("The kind.", ["reasons_missing", "reasons_repeated", "waiver_share"]),
    }),
  ]),
  within: list(
    "The values an act must have to be among those asked for; none for every act.",
    record("One.", {
      column: column("The column, each once."),
      value: text("The value, as a cell of the table has it."),
    }),
  ),
});

export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  compose_measure: {
    purpose:
      "Make the recipe that measures what an office did over a frozen table of its acts, with what a calculation is given for it. It works nothing out and stores nothing. No measure says why acts differ, or that any was wrong.",
    args: record("What to measure.", { asked }),
  },
  read_measure: {
    purpose:
      "Read what is behind a measure of what an office did: how many acts are counted, how many apart and why, and the groups, wordings or values. Say what is counted apart before any number.",
    args: record("Which measure.", {
      of: either("The measure, or a calculation made of one.", [
        record("A measure.", { asked }),
        record("A calculation.", { calculation: text("The calculation's id.") }),
      ]),
      by: orNull(column("The column to tell it by; null for none, and for like cases and repeated reasons.")),
    }),
  },
  what_calculation_tells: {
    purpose:
      "Read what a calculation goes by that keeps its figure inside the team: how a duty's acts stand, columns that say of people their race, ethnicity, sex, age or the like, or any table of what an office did.",
    args: record("The calculation.", { calculation: text("The calculation's id.") }),
  },
  measure_columns: {
    purpose: "Read the columns by which a frozen table of acts can be measured, and by what its acts ended.",
    args: record("The table.", { table: text("The frozen table's key.") }),
  },
};
