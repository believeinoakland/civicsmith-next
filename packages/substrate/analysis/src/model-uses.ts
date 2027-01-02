// What analysis' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, type RecordShape, shapes } from "@civicsmith/kernel-ops";

const { either, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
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
/** A period that figures are combined over. */
const overOf = (description: string, units: readonly string[]) =>
  either(description, [
    record("A calendar unit.", { unit: word("The unit.", units) }),
    record("A fiscal year.", {
      unit: word("The unit.", ["fiscal_year"]),
      body: text("Whose fiscal year it is, as its profile names the body; * for every body's."),
    }),
    record("A period named by its two days, such as an election cycle.", {
      unit: word("The unit.", ["named"]),
      start: text("Its first day, as YYYY-MM-DD."),
      end: text("Its last day, as YYYY-MM-DD."),
    }),
  ]);
/** The terms, as a member chose them; or, `proposed`, as a machine suggests them, which nobody asked for. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
const termsOf = ({ combinings, standings, periodUnits }: Lists, proposed = false) =>
  record("What is counted, pinned down first.", {
    counts: text("What counts, in the member's words."),
    population: orNull(text("The population counted, for a measure that has one; null otherwise.")),
    definition: orNull(text("The measure's own definition, for a measure set beside a norm; null otherwise.")),
    measuresOn: orNull(dateTime("The date it measures, for evidence of an occurrence; null otherwise.")),
    figures: orNull(
      record("What the member chose of its figures, and only that: null for whatever they didn't choose.", {
        resolution: orNull(
          either("The period to combine figures over; null for each figure's own.", [
            record("Each figure's own period.", { by: word("That it is so.", ["natural"]) }),
            record("A longer period.", {
              by: proposed
                ? word("That it holds once the member accepts the proposal.", ["accepted"])
                : word("Whether the member asked for it, or accepted it when it was suggested.", ["asked", "accepted"]),
              over: overOf("The period.", periodUnits),
            }),
          ]),
        ),
        combining: orNull(
          word("How the figures of one such period are made one; null where rows are counted.", combinings),
        ),
        states: orNull(
          either("Which counts where sources give different figures for one thing.", [
            record("The latest by the sources' own dates.", { by: word("That it is so.", ["latest"]) }),
            record("That of a standing.", {
              by: word("That it is so.", ["standing"]),
              standing: word("What the source says of how settled it is.", standings),
            }),
          ]),
        ),
        named: list(
          "What the member chose by itself: money facts by id, tables and cited figures by input name.",
          text("One."),
        ),
      }),
    ),
  });
const held = [
  record("A table.", { table: text("The table's key.") }),
  record("Money facts.", { moneyFacts: list("Their ids.", text("An id."), { least: 1 }) }),
  record("Another calculation.", { calculation: text("Its id.") }),
  record("A frozen set.", { set: text("Its key.") }),
  record("A recorded draw.", { draw: text("Its key.") }),
];
const figureOf = (standings: readonly string[]) =>
  record("A figure a passage states.", {
    figure: json("The figure, exactly as a read answered it."),
    cites: passage("The passage that states it."),
    says: orNull(
      record("What the passage says of the figure; null where nobody read it.", {
        measures: orNull(
          text(
            "What it measures, in the source's words, leaving out a telephone number or a street address; null where it doesn't say.",
          ),
        ),
        period: orNull(dateTime("Its own period; null where the source doesn't say.")),
        standing: either("How settled the source itself calls it; never what you think of it.", [
          record("A standing.", {
            standing: word("The standing that the source's words come to.", settled(standings)),
            words: text("The source's own words, as written, leaving out a telephone number or a street address."),
          }),
          record("The source doesn't say.", { standing: word("That it doesn't.", ["undetermined"]) }),
        ]),
      }),
    ),
  });
/** The standings but for what stands where a source says none. */
const settled = (standings: readonly string[]) => standings.filter((one) => one !== "undetermined");
const inputOf = (refs: Parameters<typeof either>[1]) =>
  record("An input.", { name: text("The name the recipe calls it by."), ref: either("What it refers to.", refs) });
/** An input of a recipe proposed, which carries no figure. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
const inputProposed = inputOf(held);
const recipe = json(
  "A recipe: `method`, its version; `inputs`, each a `name` and a `kind` (table or figure); `steps`, each named by `as` with an `op` of select, count, sum, difference, ratio, share, group, span, compare, round, join or sort and that op's fields; and `output`, the name of the step answered. In `bio-calc/2` a group's `measure` may take sum, last, first, average (with places and mode), highest or lowest of a field, beside count; and `over`, a period, combines the rows that lie whole in each such period, only where the terms choose that period and that way.",
);

/** The closed lists what a model is told names. */
export type Lists = {
  readonly calculationKinds: readonly string[];
  readonly standings: readonly string[];
  readonly combinings: readonly string[];
  readonly periodUnits: readonly string[];
};

/** What each op tells a model, by the op's name, given analysis' closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => {
  const terms = termsOf(lists);
  const input = inputOf([...held, figureOf(lists.standings)]);
  return {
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
    suggest_resolution: {
      purpose:
        "Suggest a period and a way to combine the figures of some inputs, where they are of several resolutions. It chooses nothing: only the member may accept it.",
      args: record("The inputs.", { inputs: list("The inputs.", input) }),
    },
    read_calculation: {
      purpose:
        "Read a calculation with its stored results and trace. Where membersOnly is given, the recipe, the trace, a list of figures with its span, the words of a source or the digests are left out, since only members may read them. `targetRemoved` names a document from which something was removed that said whether the target binds or its norm was in force, and `figuresRemoved` one that said how settled a figure is or whether two are one, or that an edition of a table's dataset was read in, each with the day: say so. Where `targetInText` is given, say that it isn't known whether the target was met, whatever `target` says: false, the words cited for its limit don't have that figure, and it is its declarer's word; null, it can't be told whether they do. `inText` tells of each figure typed in whether the words cited have it: false, they don't; null, it can't be told. Where `countsUnfound` is given, the result rests on a figure that wasn't found as a member entered it: say so, and never tell the result as a fact.",
      args: calculation,
    },
    export_calculation: {
      purpose: "Make a calculation into a spreadsheet file that recomputes it.",
      args: calculation,
    },
    calculations_of: {
      purpose:
        "List calculations, the newest first: those a project focuses on, those that use an input, or every one. `removed` names a document from which something behind one that is listed no more was removed, and the day: say so. Where `countsUnfound` is given of one, its result rests on a figure that wasn't found as a member entered it: say so, and never tell the result as a fact.",
      args: record("Which calculations: a project's or an input's, never both; every one where both are null.", {
        focus: orNull(text("The project's id; null where an input is given, or for every one.")),
        input: orNull(
          either(
            "An input's id or key, or several, for the calculations that use any; null where a project is given, or for every one.",
            [text("The input's id or key."), list("The ids or keys of several.", text("An input's id or key."))],
          ),
        ),
        after,
        limit: limit(500),
      }),
    },
    read_workbook: {
      purpose:
        "Read a workbook a member brought: what its input cells are bound to and how they compare, its recomputes and which was kept with its acceptance, its lint findings, and members' notes and checks. `inText` tells whether the words cited for a figure that cells are tied to have it: false, they don't, and it is what a member entered; null, it can't be told. `results` are the cells its results stand in, with what the file holds there: say that they are the file's own, and were not worked out here. `more` counts those beyond the ones listed, and `untold` those the file holds no value of, or of which a telephone number or a street address was left out; where `allRead` is false, one told may not be a result. Where membersOnly is given, cells are left out, since only members may read them.",
      args: record("The workbook.", { calculation: text("The workbook's calculation id.") }),
    },
  };
};

/** What a model is told of a recipe that it proposes. */
export const recipeShape = (lists: Lists): RecordShape =>
  record("The recipe.", {
    question: text("The question it answers."),
    kind: word("What it computes.", lists.calculationKinds),
    terms: termsOf(lists, true),
    period: dateTime("The period it covers, an EDTF band for more than one day."),
    inputs: list("Its inputs, none of them a figure.", inputProposed),
    recipe,
  });
