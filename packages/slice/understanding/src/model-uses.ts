// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { proposedShape } from "@civicsmith/kernel-work";

const { either, flag, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 200 });
const page = { after, limit };
const question = text("The question's id.");
const project = orNull(text("The project's id, or null for none."));
const matter = either("A thing of the record.", [
  record("Anything the record holds, or an entry of its registry.", { record: text("Its id.") }),
  record("A passage of a document.", {
    piece: record("The passage.", { document: text("The document's id."), address: text("The passage's address.") }),
  }),
]);
const kind = word(
  "What is supposed: a cause, that two are the same, a relation, that something went from one to the other, or anything else.",
  ["cause", "identity", "relation", "flow", "other"],
);
const hypothesis = record(
  "What might explain something of the question. It says how it was worked out, and never how likely, important or suspicious anything is.",
  {
    question,
    project: orNull(text("Always null: the run says the project.")),
    kind,
    statement: text("What it supposes, at most 4,000 characters."),
    joins: orNull(
      record("The two different things it joins; null only for the kind `other`.", { from: matter, to: matter }),
    ),
    about: list("What else it is about.", matter, { least: 0, most: 50 }),
    how: text("How you worked it out, at most 2,000 characters."),
    from: list(
      "Each thing it was worked out from.",
      record("One.", { matter, contributes: text("What it contributes.") }),
      { least: 0, most: 50 },
    ),
  },
);
const finding = text("The key of what was noticed.");

const USES: Readonly<Record<string, ModelUse>> = {
  hypotheses: {
    purpose: "Lists what members suppose about a question, each labeled a hypothesis. None of them is evidence.",
    args: record("Which.", { question, withdrawn: flag("Whether those withdrawn are wanted too."), ...page }),
  },
  read_hypothesis: {
    purpose: "Reads one hypothesis with everything done on it, newest first.",
    args: record("Which.", { hypothesis: text("The hypothesis' id."), ...page }),
  },
  weigh_side_by_side: {
    purpose:
      "Sets hypotheses of one question side by side with how members say each leg and other thing bears on them. It ranks none.",
    args: record("Which.", {
      question,
      hypotheses: list("Their ids.", text("A hypothesis' id."), { least: 1, most: 20 }),
      ...page,
    }),
  },
  propose_hypothesis: {
    purpose:
      "Proposes what might explain something a question holds. A member takes it up as their own or sets it aside.",
    args: proposedShape(hypothesis),
  },
  open_hypothesis_proposals: {
    purpose: "Lists the proposed hypotheses no member has decided on yet, oldest first.",
    args: record("Which.", {
      question: orNull(text("The question they are on, or null for any.")),
      request: orNull(text("The id of the request they answer, or null for every one.")),
      after: orNull(text("The id of the last proposal of the page before, or null for the first page.")),
      limit,
    }),
  },
  read_hypothesis_proposal: {
    purpose: "Reads one proposed hypothesis, how it was worked out, and what was decided of it.",
    args: record("Which.", { proposal: text("The proposal's id.") }),
  },
  reevaluation_of: {
    purpose: "Reads what moved under a question since its legs were cited, and what members looked at again.",
    args: record("Which.", { question }),
  },
  reevaluations: {
    purpose: "Lists the findings something moved under, the newest move first.",
    args: record("Whose.", { project: orNull(text("A project whose findings are wanted, or null for any.")), ...page }),
  },
  reached_from: {
    purpose: "Lists the questions that rest on something, with how its moves reach each.",
    args: record("From what.", {
      target: text("Its id: a document, a question, a norm or anything a leg names."),
      ...page,
    }),
  },
  aspirations: {
    purpose: "Lists the aspirations in force for a project, or for the team. None ranks above another.",
    args: record("Which.", {
      project,
      members: flag("Whether every member's own are wanted too."),
      retired: flag("Whether those retired are wanted too."),
      ...page,
    }),
  },
  read_aspiration: {
    purpose: "Reads one aspiration.",
    args: record("Which.", { aspiration: text("Its id.") }),
  },
  contacts: {
    purpose: "Lists the aspirations that meet, and members' judgments of whether they contradict.",
    args: record("Which.", { aspiration: orNull(text("One of the two, or null for any.")), ...page }),
  },
  read_goal: { purpose: "Reads one goal.", args: record("Which.", { goal: text("Its id.") }) },
  goals: {
    purpose: "Lists the team's goals, newest first.",
    args: record("Which.", {
      under: orNull(text("The aspiration they are pursued under, or null for any.")),
      state: orNull(word("Open or closed, or null for either.", ["open", "closed"])),
      ...page,
    }),
  },
  pursuit: {
    purpose: "Lists what pursuing an aspiration left, dead ends included, newest first.",
    args: record("Which.", { aspiration: text("Its id."), ...page }),
  },
  noticed_findings: {
    purpose: "Lists what the system noticed and nobody asked for: hints to look into, never findings.",
    args: record("Which.", {
      project,
      states: orNull(
        list(
          "The states wanted, or null for any.",
          word("A state.", ["open", "adopted", "asked", "deferred", "set_aside"]),
          { least: 0, most: 5 },
        ),
      ),
      ...page,
    }),
  },
  read_noticed: {
    purpose: "Reads one thing noticed with every instance of it.",
    args: record("Which.", { finding, project, ...page }),
  },
  noticed_decisions: {
    purpose: "Lists what a project decided on things noticed, newest first.",
    args: record("Which.", { project, finding: orNull(finding), ...page }),
  },
  surface_noticed: {
    purpose:
      "Raises one question from something noticed, for all its instances. It stays the machine's until a member takes it up.",
    args: record("The question.", {
      finding,
      words: text("The question, on one line, at most 500 characters."),
      about: list(
        "What it is about.",
        either("A subject.", [
          record("An entry of the registry.", { entity: text("Its id.") }),
          record("A document.", { document: text("Its id.") }),
        ]),
        { least: 0, most: 50 },
      ),
    }),
  },
  words_kept: {
    purpose:
      "Lists every text members wrote on a question, a hypothesis, an aspiration or a goal here, replaced ones too.",
    args: record("On what.", { of: text("Its id."), ...page }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
