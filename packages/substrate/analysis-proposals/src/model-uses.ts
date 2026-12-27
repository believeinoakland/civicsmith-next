// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. What a recipe is told as is `substrate/analysis`'s to say.
import { type ModelUse, type RecordShape, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, word } = shapes;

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

/** The standings but for what stands where a source says none. */
const settled = (standings: readonly string[]) => standings.filter((one) => one !== "undetermined");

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

const undetermined = word("That it can't be told.", ["undetermined"]);
/** What is said of a table's data, for a member to take up. */
const tableSaid = (standings: readonly string[], units: readonly string[]) =>
  record("What a document says of the table's data, each part null where none does; null for nothing.", {
    standing: orNull(
      record("How settled the source itself calls the data; never what you think of it.", {
        standing: word("The standing that the source's words come to.", settled(standings)),
        words: text("The source's own words, as written, leaving out a telephone number or a street address."),
        passage: passage("The passage that says it."),
      }),
    ),
    resolution: orNull(
      either("Which period the data is of.", [
        record("Each row is of a period of its own.", {
          rows: either("Its unit.", [
            record("A calendar unit.", { unit: word("The unit.", units) }),
            record("A fiscal year.", {
              unit: word("The unit.", ["fiscal_year"]),
              body: text("Whose fiscal year it is, as its profile names the body; * for every body's."),
            }),
          ]),
        }),
        record("The whole table is of one period.", {
          whole: record("The period.", {
            start: text("Its first day, as YYYY-MM-DD."),
            end: text("Its last day, as YYYY-MM-DD."),
          }),
        }),
        undetermined,
      ]),
    ),
    sourceDate: orNull(
      either("The source's own date, only where its document states none.", [
        record("The date.", {
          date: dateTime("The date."),
          reason: text("What it is known by, in words before any web address."),
        }),
        undetermined,
      ]),
    ),
  });

/** The closed lists what a model is told names, and the form of a recipe. */
export type Lists = {
  readonly recipe: RecordShape;
  readonly columnRoles: readonly string[];
  readonly figureLocales: readonly string[];
  readonly lintKinds: readonly string[];
  readonly standings: readonly string[];
  readonly periodUnits: readonly string[];
};

/** What each op tells a model, by the op's name. */
export const modelUses = (
  lists: Lists,
): Readonly<Record<"open_analysis_proposals" | "propose_to_analysis", ModelUse>> => ({
  open_analysis_proposals: {
    purpose:
      "List the proposals of recipes, of tables' column types and structures, and of explanations of lint findings, that you sent and no member has decided yet, oldest first. None of them is held as fact.",
    args: openProposalsShape,
  },
  propose_to_analysis: {
    purpose:
      "Propose a recipe, a table's column types or its structure, or explain a lint finding. It is held apart until a member adopts it, and carries no figure of your own.",
    args: proposedShape(
      either("One of these.", [
        record("A recipe for a member's question.", {
          recipe: lists.recipe,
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
            said: orNull(tableSaid(lists.standings, lists.periodUnits)),
          }),
        }),
        record("What a lint finding means.", {
          lint: record("The explanation.", {
            calculation: text("The workbook's calculation id."),
            kind: word("The finding's kind.", lists.lintKinds),
            sheet: text("The sheet's name."),
            cell: text("The cell, such as B7."),
            words: text("The explanation, in plain words before any web address."),
          }),
        }),
      ]),
    ),
  },
});
