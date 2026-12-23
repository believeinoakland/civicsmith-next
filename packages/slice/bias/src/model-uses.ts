// What bias' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no member
// reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { flag, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const project = (description: string) => orNull(text(description));
const set = text("The bias set's id.");
const statement = text("The statement's id within its set.");
const kind = text("The kind of work product, such as ai_run.");
const product = text("The work product's id, as its owner gave it.");

/** A subject and a justification are the member's to write, so a proposal states none. */
const memberWrites = { type: "null" } as const;

const proposed = record("What reading the policy proposes. A member takes it up, sets it aside or writes their own.", {
  title: text("A title for the set."),
  project: project("The project the set would be for, or null for the team, as it was asked."),
  source: record("Where the policy comes from, as it was asked.", {
    name: text("The organization or the policy's title."),
    address: orNull(text("Its address, or null.")),
    retrieved: orNull(text("The day it was retrieved, as YYYY-MM-DD, or null.")),
    sha256: orNull(text("The digest of what was read, or null.")),
  }),
  statements: list(
    "The statements the policy could become: how to look at a source, or what does or does not follow. Never a claim about how someone behaves, a judgment that a source is false, or a rule of how much support is enough.",
    record("A statement.", {
      kind: word("What it does.", ["scrutiny", "inference"]),
      effect: orNull(
        word("For an inference, whether it permits or blocks it; null for scrutiny.", ["licenses", "blocks"]),
      ),
      text: text("The statement, in one sentence."),
      subject: memberWrites,
      justification: memberWrites,
    }),
    { most: 200 },
  ),
  bars: list(
    "The policy's sentences that say how much support is enough, as written: they belong to a project's required strength.",
    text("A sentence."),
    { most: 500 },
  ),
  doesNotEnforce: orNull(text("What in the policy these statements would not enforce, or null.")),
});

const USES: Readonly<Record<string, ModelUse>> = {
  read_bias_set: {
    purpose: "Reads one revision of a bias set: its statements, what it does not enforce and where it stands.",
    args: record("The set.", {
      set,
      revision: orNull(whole("The revision's number, or null for the standing one.", { least: 1 })),
    }),
  },
  bias_sets: {
    purpose: "Lists the bias sets made for the team or for one project, newest first.",
    args: record("Which sets.", {
      project: project("The project whose own sets to list, or null for the team's."),
      after,
      limit: limit(200),
    }),
  },
  bias_set_history: {
    purpose:
      "Lists what happened to a bias set, newest first: its revisions, moves and adoptions, each with its reason.",
    args: record("Which set.", { set, after, limit: limit(200) }),
  },
  read_lens: {
    purpose:
      "Reads the lens in force: the declared statements that govern how evidence is weighed for a project, or that none does.",
    args: record("Whose lens.", {
      project: project("The project, or null for work outside any project."),
      after,
      limit: limit(500),
    }),
  },
  read_statement_standing: {
    purpose: "Says whether one statement is in force for a project, is not, or cannot be told.",
    args: record("Which statement.", {
      project: project("The project, or null for work outside any project."),
      set,
      statement,
    }),
  },
  read_bias_debt: {
    purpose: "Says whether a piece of work was made under a lens that has since changed, and what it owes.",
    args: record("Which work.", { kind, id: product }),
  },
  bias_debt_settlements: {
    purpose: "Lists how a piece of work's bias debt was settled each time, newest first.",
    args: record("Which work.", { kind, id: product, after, limit: limit(200) }),
  },
  bias_debts: {
    purpose: "Lists the bias debts on work the caller may see, newest first.",
    args: record("Which debts.", {
      project: project("The project the work was made for, or null for every one."),
      open: flag("Whether to answer open debts, or settled ones."),
      after,
      limit: limit(200),
    }),
  },
  statement_evidence: {
    purpose: "Reads how a measured statement's evidence stands, with the cases its measure counts.",
    args: record("Which statement.", { set, statement, after, limit: limit(200) }),
  },
  read_policy_sentences: {
    purpose:
      "Reads an outside policy sentence by sentence: what could become a statement, what is a rule of how much support is enough, and what is left over. It writes nothing.",
    args: record("The policy.", {
      text: text("The policy's text, at most 500,000 characters."),
      after,
      limit: limit(500),
    }),
  },
  propose_statements: {
    purpose: "Proposes statements read from an outside policy, held apart until a member decides.",
    args: proposedShape(proposed),
  },
  open_statement_proposals: {
    purpose: "Lists the proposals of statements that no member has decided yet, oldest first.",
    args: openProposalsShape,
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
