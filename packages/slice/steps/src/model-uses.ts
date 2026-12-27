// What steps' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, list, orNull, record, text, whole, word } = shapes;

const step = text("The step's id.");
const question = text("The question's id.");
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 200 });
const project = text("The project's id.");
const on = (kind: string) => word("Which kind.", [kind]);

const place = either("Where the step is taken, which settles who sees it.", [
  record("On questions: the ordinary case.", {
    on: on("questions"),
    questions: list("The questions it serves, all the team's or all limited alike.", question, { least: 1, most: 50 }),
  }),
  record("In a project, for work that serves no one question.", { on: on("project"), project }),
  record("For the whole team.", { on: on("team") }),
]);
const product = either("Something the record holds.", [
  record("A document or any other thing of the record.", { record: text("Its id.") }),
  record("A piece of a document.", {
    piece: record("The piece.", { document: text("The document's id."), address: text("The piece's address.") }),
  }),
  record("A lead.", { lead: text("Its id.") }),
]);
const why = text("Why, in your words, at most 2,000 characters.");
const proposal = either("What is proposed. A member takes it up or sets it aside; until then it is no step.", [
  record("A step to be done.", {
    propose: on("step"),
    work: text("What is to be done, on one line, at most 500 characters."),
    place,
    why,
  }),
  record("That a question refer to a step that does the work already.", { propose: on("refer"), step, question, why }),
]);

const USES: Readonly<Record<string, ModelUse>> = {
  alike_steps: {
    purpose:
      "Lists the steps that do the work described or work like it, on any question and in any state. Look here before proposing a step.",
    args: record("The work.", { work: text("What is to be done, in your words.") }),
  },
  step_finds: {
    purpose:
      "Lists what a step looked for, with what came of each look, and what it brought into the record. Where membersOnly is given, the words of a reference and what it was found to be are left out, since only members may read them: they are not missing from the document.",
    args: record("Which step.", { step, after, limit }),
  },
  steps_behind: {
    purpose: "Lists the steps that brought something into the record or were helped by it, which says why it is held.",
    args: record("Of what.", { product, after, limit }),
  },
  read_step: {
    purpose: "Reads one step: its work, its questions and outcomes, what it waits for, its day and its costs.",
    args: record("Which step.", { step }),
  },
  steps: {
    purpose: "Lists the work done on a question, in a project or for the team, newest first.",
    args: record("Which steps.", {
      which: either("Whose steps.", [
        record("Those that serve a question.", { of: on("question"), question }),
        record("A project's.", { of: on("project"), project }),
        record("The team's.", { of: on("team") }),
      ]),
      states: orNull(
        list("The states wanted, or null for any.", word("A state.", ["planned", "under_way", "ended", "set_aside"])),
      ),
      after,
      limit,
    }),
  },
  step_history: {
    purpose: "Lists what was done to a step, newest first, with who did it and what they wrote.",
    args: record("Which step.", { step, after, limit }),
  },
  propose_step: {
    purpose: "Proposes a step toward an answer, or that a question refer to a step that does the work already.",
    args: proposedShape(proposal),
  },
  open_step_proposals: {
    purpose: "Lists the proposed steps no member has decided on yet, oldest first.",
    args: {
      ...openProposalsShape,
      properties: {
        ...openProposalsShape.properties,
        question: orNull(text("The question's id, for the steps proposed on it, or null for all.")),
      },
      required: [...openProposalsShape.required, "question"],
    },
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
