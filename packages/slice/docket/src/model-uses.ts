// What the docket's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { DOCKET_PAGE_MAX } from "./limits.ts";

const { either, orNull, record, text, whole, word } = shapes;

const case_ = text("The published case's id.");
const edition = whole("The edition's number.", { least: 1 });
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: DOCKET_PAGE_MAX });
const name = text("Their name, exactly as the edition or the document has it.");

const suggestion = record("One document that answers, or speaks of, a published edition.", {
  case: case_,
  edition,
  document: text("The document's id."),
  kind: word(
    "What it is: sent to the team by its author; said in public by the case's subject or somebody given the subject's rights; or said elsewhere by anyone else.",
    ["response", "statement", "reaction"],
  ),
  from: either("Whom it is from.", [
    record("The subject the case names.", { who: word("The subject.", ["subject"]), name }),
    record("Somebody given the subject's rights on this docket.", {
      who: word("A holder.", ["holder"]),
      name,
      grant: whole("The number of the entry that gave them.", { least: 1 }),
    }),
    record("Anyone else.", { who: word("Another.", ["other"]), name }),
  ]),
  why: text("Why it is taken to answer or speak of this edition, in a sentence or two."),
  summary: orNull(
    text("For a reaction alone, a short summary of what it says, in plain words, or null. Null for anything else."),
  ),
});

const USES: Readonly<Record<string, ModelUse>> = {
  filings: {
    purpose:
      "Lists what members filed on the team's own record about published cases: responses, statements, reactions, outcomes, disclosures and court orders, newest first, with how each stands.",
    args: record("Which filings.", {
      case: orNull(text("The published case's id, or null for every case.")),
      stands: orNull(
        word("How a filing stands, or null for any.", [
          ...["to_place", "record_only", "placing", "placed", "received", "declined", "taken_back"],
        ]),
      ),
      after,
      limit,
    }),
  },
  read_filing: {
    purpose: "Reads one filing with everything done on it, oldest first.",
    args: record("Which.", { filing: text("The filing's id.") }),
  },
  suggest_response: {
    purpose:
      "Suggests that a document the record holds is a response, a statement or a reaction to a published edition. A member decides whether to file it.",
    args: proposedShape(suggestion),
  },
  open_suggested_responses: {
    purpose: "Lists the suggested responses no member has decided on yet, oldest first.",
    args: openProposalsShape,
  },
  subjects_of: {
    purpose: "Lists the offices and persons a published edition names whom a response can be from as its subject.",
    args: record("Which edition.", { case: case_, edition }),
  },
  standing_of: {
    purpose: "Lists those whom the team gave the subject's rights on a case's docket, oldest first.",
    args: record("Which case.", { case: case_, after, limit }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (named: string): ModelUse | undefined => USES[named];
