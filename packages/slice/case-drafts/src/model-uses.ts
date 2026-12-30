// What case-drafts' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, list, orNull, record, text, whole, word } = shapes;

const project = text("The project's id.");
const draft = text("The draft's id.");
const statement = record("A bias statement.", { set: text("Its set's id."), statement: text("Its id in the set.") });
const to = (name: string) => word(`Always "${name}".`, [name]);

const cite = either("What the sentence rests on, by the record's own ids.", [
  record("A finding, by its question.", { to: to("finding"), question: text("The question's id.") }),
  record("One leg of a question.", {
    to: to("leg"),
    question: text("The question's id."),
    leg: text("The leg's key, as a read of the question gave it."),
  }),
  record("A document or an observation.", {
    to: to("material"),
    document: text("Its id."),
    capture: orNull(text("The digest of the capture read, or null for whichever the case comes to cite.")),
  }),
  record("A calculation.", { to: to("calculation"), calculation: text("Its id.") }),
  record("An occurrence of the timeline.", { to: to("timeline"), occurrence: text("Its id.") }),
  record("An act of the team's.", { to: to("action"), action: text("Its id.") }),
  record("A determination.", { to: to("determination"), determination: text("Its id.") }),
  record("An outcome a member carried to the case.", {
    to: to("outcome"),
    carried: text("The act that carried it, as a read gave it."),
  }),
  record("What one level of search found.", {
    to: to("level"),
    level: word("The level.", ["meaning", "content", "documents", "internet"]),
  }),
  record("One look.", { to: to("look"), look: text("Its id.") }),
  record("Something the draft leaves out.", { to: to("exclusion"), key: text("Its key, as the draft gave it.") }),
  record("A bias statement in force.", { to: to("lens"), statement }),
  record("A contradiction.", { to: to("contradiction"), contradiction: text("Its id.") }),
  record("The edition before.", { to: to("previous_edition") }),
]);
const nothing: ArgumentShape = { type: "null" };
const sentences = list(
  "The sentences, in order. Each states one thing, and cites what shows it.",
  record("A sentence.", {
    text: text("Its words, at most 2,000 characters."),
    cites: list("What it rests on, each once.", cite, { most: 50 }),
    // canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
    as: word("Whether it states a fact or a question. An opinion and a reason are the member's to give.", [
      "fact",
      "question",
    ]),
    framedBy: nothing,
  }),
  { least: 1, most: 500 },
);

const proposal = either("What is proposed for the draft. A member takes it up or sets it aside.", [
  record("The case's account, in one order.", {
    project,
    draft,
    is: to("account"),
    framing: word("How it is ordered: in time, by question, or by rule.", ["in_time", "by_question", "by_rule"]),
    sentences,
  }),
  record("What changed in this edition and, as far as can be told, why: a description and no list of differences.", {
    project,
    draft,
    is: to("what_changed"),
    sentences,
  }),
  record("Sentences of the account that what they cite does not support. It proposes no words.", {
    project,
    draft,
    is: to("flags"),
    over: text("The account's stamp, as the read of the draft gave it."),
    flags: list(
      "The sentences, each once.",
      record("One sentence.", {
        sentence: whole("Its place in the account, from 0.", { least: 0, most: 499 }),
        why: text("What it says that its cites do not show, at most 2,000 characters."),
      }),
      { least: 1, most: 500 },
    ),
  }),
]);

const USES: Readonly<Record<string, ModelUse>> = {
  case_drafts: {
    purpose: "Lists a project's drafts of cases, the last changed first.",
    args: record("Which project, and which page.", {
      project,
      after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
      limit: whole("How many to answer at most.", { least: 1, most: 200 }),
    }),
  },
  read_case_draft: {
    purpose: "Reads a draft of a case as it is written, part by part, each with its stamp.",
    args: record("Which draft.", { project, draft }),
  },
  propose_drafting: {
    purpose:
      "Proposes the account of a case, or what changed since its last edition, or flags sentences that their cites do not support. Nothing of the draft changes until a member acts.",
    args: proposedShape(proposal),
  },
  open_draftings: {
    purpose: "Lists what was proposed for a project's drafts and no member has decided on, the oldest first.",
    args: {
      ...openProposalsShape,
      properties: { project, ...openProposalsShape.properties },
      required: ["project", ...openProposalsShape.required],
    },
  },
};

export function modelUse(name: string): ModelUse {
  const use = USES[name];
  if (use === undefined) throw new TypeError(`case-drafts: ${name} tells a model nothing`);
  return use;
}
