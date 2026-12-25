// What analysis' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);
const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });
const dateTime = (description: string) =>
  record(description, {
    value: text("The date-time: YYYY-MM-DD, YYYY-MM-DDTHH:MM, YYYY-MM-DDTHH:MM:SS, or an EDTF level 1 string."),
    precision: word("How finely it is held.", ["day", "minute", "second", "edtf"]),
    zone: text("The IANA zone it is read in."),
  });

const calculation = record("The calculation.", { calculation: text("The calculation's id.") });
const terms = record("What is counted, pinned down first.", {
  counts: text("What counts, in the member's words."),
  population: orNull(text("The population counted, for a measure that has one; null otherwise.")),
  definition: orNull(text("The measure's own definition, for a measure set beside a norm; null otherwise.")),
  measuresOn: orNull(dateTime("The date it measures, for evidence of an occurrence; null otherwise.")),
});
const input = record("An input.", {
  name: text("The name the recipe calls it by."),
  ref: either("What it refers to.", [
    record("A table.", { table: text("The table's key.") }),
    record("Money facts.", { moneyFacts: list("Their ids.", text("An id."), { least: 1 }) }),
    record("A figure a passage states.", {
      figure: json("The figure, exactly as a read answered it."),
      cites: passage("The passage that states it."),
    }),
    record("Another calculation.", { calculation: text("Its id.") }),
    record("A frozen set.", { set: text("Its key.") }),
    record("A recorded draw.", { draw: text("Its key.") }),
  ]),
});
const recipe = json(
  "A recipe: `method`, its version; `inputs`, each a `name` and a `kind` (table or figure); `steps`, each named by `as` with an `op` of select, count, sum, difference, ratio, share, group, span, compare, round, join or sort and that op's fields; and `output`, the name of the step answered.",
);

const column = (roles: readonly string[], locales: readonly string[]) =>
  record("A column.", {
    name: text("Its name."),
    type: word("What its values are.", ["string", "number", "integer", "date", "datetime", "boolean"]),
    role: orNull(word("Its role; null for none.", roles)),
    resolves: orNull(
      either("How values that name an entity resolve; null for any other column.", [
        record("By an identifier space.", { space: text("The space's name.") }),
        record("By a captured crosswalk.", { crosswalk: text("The key of the crosswalk's table.") }),
      ]),
    ),
    unit: orNull(text("The unit or currency of its figures; null where it holds none.")),
    combinedMeasure: flag("Whether a value in it is composed from more than one quantity."),
    locale: orNull(
      word(
        "How its figures are written: a point before the decimals and commas between thousands, or a comma before the decimals and points between thousands; null where it isn't known or none is needed.",
        locales,
      ),
    ),
  });

/** The closed lists what a model is told names. */
export type Lists = {
  readonly calculationKinds: readonly string[];
  readonly columnRoles: readonly string[];
  readonly figureLocales: readonly string[];
  readonly lintKinds: readonly string[];
};

/** What each op tells a model, by the op's name, given analysis' closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  read_table: {
    purpose: "Read a table declared from a captured file, with its columns and a page of its rows.",
    args: record("The table.", { table: text("The table's key."), after, limit: limit(500) }),
  },
  table_valid_on: {
    purpose: "Find which edition of a dataset was valid on a date.",
    args: record("The dataset and the date.", {
      vintage: text("The key its editions share."),
      at: day("The date asked about"),
    }),
  },
  read_money_ingest: {
    purpose: "Read what became of each row when money facts were written from a table.",
    args: record("The ingest.", { ingest: text("The ingest's id."), after, limit: limit(500) }),
  },
  trial_evaluation: {
    purpose: "Work out a calculation from a recipe over held inputs, with every step, and store nothing.",
    args: record("The calculation to try.", {
      question: text("The question it answers."),
      terms,
      period: dateTime("The period it covers, an EDTF band for more than one day."),
      kind: word("What it computes.", lists.calculationKinds),
      inputs: list("Its inputs.", input),
      recipe: orNull(recipe),
      threshold: orNull(
        either("What the result is compared with; null for nothing.", [
          record("A value a passage states.", {
            value: json("The figure, exactly as a read answered it."),
            cites: passage("The passage that states it."),
          }),
          record("A norm's target.", {
            norm: text("The norm's id."),
            path: orNull(text("The portion's path; null for the whole norm.")),
          }),
        ]),
      ),
    }),
  },
  read_calculation: { purpose: "Read a calculation with its stored results and trace.", args: calculation },
  export_calculation: {
    purpose: "Make a calculation into a spreadsheet file that recomputes it.",
    args: calculation,
  },
  calculations_of: {
    purpose: "List the calculations a project focuses on, or that use an input.",
    args: record("Which calculations: a project's or an input's, never both.", {
      focus: orNull(text("The project's id; null where an input is given.")),
      input: orNull(text("The input's id or key; null where a project is given.")),
      after,
      limit: limit(500),
    }),
  },
  spot_check: {
    purpose: "Read the estimate a spot check gives from the items members visited.",
    args: record("The draw.", {
      draw: text("The draw's key."),
      confidence: orNull(text("The confidence, a decimal such as 0.95; null for 0.95.")),
    }),
  },
  read_workbook: {
    purpose:
      "Read a workbook a member brought: what its input cells are bound to and how they compare, its recomputes, its lint findings, and members' notes and checks.",
    args: record("The workbook.", { calculation: text("The workbook's calculation id.") }),
  },
  patterns: { purpose: "Read the patterns that look for irregularities in tables.", args: record("Nothing.", {}) },
  pattern_results: {
    purpose: "List what the patterns switched on for a project noticed. Each is a prompt to look, not a finding.",
    args: record("The project.", {
      project: text("The project's id."),
      pattern: orNull(text("The pattern's id; null for every one.")),
      after,
      limit: limit(500),
    }),
  },
  open_analysis_proposals: {
    purpose:
      "List the proposals of recipes, of tables' column types and structures, and of explanations of lint findings, that no member has decided yet. None of them is held as fact.",
    args: openProposalsShape,
  },
  propose_to_analysis: {
    purpose:
      "Propose a recipe, a table's column types or its structure, or explain a lint finding. It is held apart until a member adopts it, and carries no figure of your own.",
    args: proposedShape(
      either("One of these.", [
        record("A recipe for a member's question.", {
          recipe: record("The recipe.", {
            question: text("The question it answers."),
            kind: word("What it computes.", lists.calculationKinds),
            terms,
            period: dateTime("The period it covers, an EDTF band for more than one day."),
            inputs: list("Its inputs.", input),
            recipe,
          }),
        }),
        record("A table's column types.", {
          types: record("The types.", {
            table: text("The table's key."),
            columns: list("Every column, in order.", column(lists.columnRoles, lists.figureLocales)),
          }),
        }),
        record("A table's place in a captured file.", {
          structure: record("The structure.", {
            capture: text("The file's SHA-256 digest, in hexadecimal."),
            extent: either("Where the table is.", [
              record("The whole file.", { whole: word("What the file is.", ["file", "export"]) }),
              record("A sheet's range.", {
                sheet: text("The sheet's name."),
                range: orNull(text("The range, such as A1:F20; null for all the sheet uses.")),
              }),
            ]),
            header: list("The columns' names, in order.", text("A name.")),
          }),
        }),
        record("What a lint finding means.", {
          lint: record("The explanation.", {
            calculation: text("The workbook's calculation id."),
            kind: word("The finding's kind.", lists.lintKinds),
            sheet: text("The sheet's name."),
            cell: text("The cell, such as B7."),
            words: text("The explanation, in plain words."),
          }),
        }),
      ]),
    ),
  },
});
