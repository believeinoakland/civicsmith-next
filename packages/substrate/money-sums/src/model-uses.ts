// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { figureStandings } from "@civicsmith/found-calc";
import { civilPeriodUnits } from "@civicsmith/found-civil-time";
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { either, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const fact = text("The money fact's id.");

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
      facts: list("The ids of states chosen by themselves, one for a figure at most.", fact, { most: 500 }),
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

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  money_summable: {
    purpose:
      "Find whether some money facts may be added together: which of them count, which are left out, what has to be settled first, and if not, why. It answers no total. `removed` names a document from which something was removed that said how settled a figure is, or which facts state one figure, and the day: say so, and that the answer is what is left. Of a state to choose, `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
    args: record("The facts.", { facts: list("Their ids.", fact, { most: 500 }), chosen }),
  },
  money_reconcile: {
    purpose:
      "Compare two money facts: how they differ, and whether they state one figure, with the earlier of the two. Where membersOnly is given, a payer or a payee can't be told of one of them, since only members may read who it is: whether that side differs is undetermined, and the other side is compared. `removed` names a document from which something was removed that said how settled a figure is, or which facts state one figure, and the day: say so, and that the answer is what is left.",
    args: record("The two facts.", { a: fact, b: text("The other fact's id.") }),
  },
  authority_chain: {
    purpose:
      "Follow a money fact up to the acts that authorized the spending. `removed` names a document from which something of those acts was removed, and the day: say so, since one may be missing.",
    args: record("The fact.", { fact }),
  },
  contract_checks: {
    purpose:
      "Check the amounts held for a contract against one another, such as payments over the sum committed. `shareRemoved` names a document from which the share a check is measured by was removed, and the day; `removed` one from which a fact, an event that facts were found by, or something that said how settled a figure is, or which facts state one figure, was: say so. Of a state to choose, `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
    args: record("The contract.", { contract: text("The contract's entity id."), chosen }),
  },
  flow_checks: {
    purpose:
      "Check the amounts held for one instance of a declared flow against one another. `shareRemoved` names a document from which the share a check is measured by was removed, and the day; `removed` one from which a fact, an event that facts were found by, or something that said how settled a figure is, or which facts state one figure, was: say so. Of a state to choose, `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
    args: record("The instance.", {
      progression: text("The declared flow's key."),
      entity: text("The entity id of the instance."),
      chosen,
    }),
  },
  detectors: {
    purpose:
      "Read the detectors that look for unusual money facts. `removed` on a parameter names a document from which its value was removed, and the day: say so.",
    args: record("Nothing.", {}),
  },
  detector_results: {
    purpose: "List what the detectors switched on for a project noticed. Each is a prompt to look, not a finding.",
    args: record("The project.", { project: text("The project's id."), after, limit: limit(500) }),
  },
};
