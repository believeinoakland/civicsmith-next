// What contracts' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { figureStandings } from "@civicsmith/found-calc";
import { civilPeriodUnits } from "@civicsmith/found-civil-time";
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { either, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });

const contract = record("The contract.", { contract: text("The contract's entity id.") });

const over = either("The period.", [
  record("A calendar period.", {
    unit: word(
      "Its unit.",
      civilPeriodUnits.filter((unit) => unit !== "fiscal_year"),
    ),
  }),
  record("A body's fiscal year.", {
    unit: word("A fiscal year.", ["fiscal_year"]),
    body: text("The body, as its jurisdiction's profile names it; * for every body's."),
  }),
  record("A period named by its two days.", {
    unit: word("Named.", ["named"]),
    start: text("Its first day, YYYY-MM-DD."),
    end: text("Its last day, YYYY-MM-DD."),
  }),
]);
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
const chosen = orNull(
  record(
    "What the member chose for this answer alone; null where they chose nothing. Never choose for them: what waits for a choice is told to them.",
    {
      states: orNull(
        either("Which state counts where a figure is held in several; null where nothing was chosen.", [
          record("The latest, by the sources' own dates.", { by: word("The latest.", ["latest"]) }),
          record("That of a standing.", {
            by: word("A standing.", ["standing"]),
            standing: word("The standing.", figureStandings),
          }),
        ]),
      ),
      facts: list("The ids of states chosen by themselves, one for a figure at most.", text("The money fact's id."), {
        most: 500,
      }),
      resolution: orNull(
        either("Over which period facts are added; null for each at its own.", [
          record("Each at its own period.", { by: word("Natural.", ["natural"]) }),
          record("Over a longer period.", {
            by: word("Whether the member asked for it, or accepted one that was suggested.", ["asked", "accepted"]),
            over,
          }),
        ]),
      ),
    },
  ),
);

const money = record("The contract.", { contract: text("The contract's entity id."), chosen });

/** What each op tells a model, by the op's name, given the kinds of contract. */
export const modelUses = (kinds: readonly string[]): Readonly<Record<string, ModelUse>> => ({
  read_contract: {
    purpose:
      "Read a contract's record: its kind, period, clauses and requirements, and whether its parties are recorded. `removed`, also where no party is recorded, and `joinsRemoved` name a document from which something read there was removed, and the day, as `removed_from` and `removed_on` do where a contract has no record: say so.",
    args: contract,
  },
  contracts_of_kind: {
    purpose:
      "List the contracts held, by kind. `removed` names a document from which something read there was removed, and the day: say so.",
    args: record("Which contracts.", {
      kind: orNull(word("The kind of contract; null for all.", kinds)),
      after,
      limit: limit(500),
    }),
  },
  contract_value: {
    purpose:
      "Read what a contract committed and what was paid under it, from the money facts held now. `removed` names a document from which one of the facts, or the event it was found or dated by, was removed, or something that said how settled a figure is, or which facts state one figure, and the day: say so. Of a state to choose, `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
    args: money,
  },
  debt_service: {
    purpose:
      "Read the debt-service schedule of a debt instrument, from the money facts held. `removed` names a document from which one of the facts, or the event it was found or dated by, was removed, or something that said how settled a figure is, or which facts state one figure, and the day: say so. Of a state to choose, `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
    args: money,
  },
});
