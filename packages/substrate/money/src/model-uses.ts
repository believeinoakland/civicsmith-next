// What money's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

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
const period = (description: string) =>
  record(description, {
    period: dateTime("The period's days, an EDTF band for more than one."),
    fiscal: orNull(
      record("The fiscal year the source names; null for none.", {
        label: text("Its label, as written."),
        body: orNull(text("The entity id of the body whose fiscal year it is; null where the label names none.")),
      }),
    ),
  });

const fact = text("The money fact's id.");
const oneFact = record("The fact.", { fact });

/** The closed lists what a model is told names. */
export type Lists = {
  readonly kinds: readonly string[];
  readonly phases: readonly string[];
  readonly stages: readonly string[];
  readonly bases: readonly string[];
  readonly purposes: readonly string[];
};

/** What each op tells a model, by the op's name, given money's closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  read_money_fact: {
    purpose: "Read one money fact: its figure as printed, its kind, phase, basis, period, parties and source.",
    args: oneFact,
  },
  money_of: {
    purpose:
      "List the money facts of a party, a fund or a thing they concern, oldest period first. It never answers a total.",
    args: record("Whose facts.", {
      entity: text("The entity's id."),
      period: orNull(period("The period they fall in; null for every one.")),
      kinds: orNull(list("The kinds; null for all.", word("A kind.", lists.kinds))),
      phases: orNull(list("The phases; null for all.", word("A phase.", lists.phases))),
      withdrawn: flag("Whether withdrawn facts are listed."),
      after,
      limit: limit(500),
    }),
  },
  money_facts_from_passage: {
    purpose: "Find the money facts already read from a passage of a document.",
    args: record("The passage.", { passage: passage("The passage."), limit: limit(500) }),
  },
  money_fact_labels: {
    purpose:
      "Name money facts in short, by their ids: each figure as printed, its currency, kind, phase, sides and period.",
    args: record("The facts.", {
      ids: list("Ids of any kind; one that names no fact is answered null.", fact, { most: 500 }),
    }),
  },
  money_summable: {
    purpose: "Find whether some money facts may be added together, and if not, why.",
    args: record("The facts.", { facts: list("Their ids.", fact, { most: 500 }) }),
  },
  money_reconcile: {
    purpose: "Compare two money facts and state how they differ.",
    args: record("The two facts.", { a: fact, b: text("The other fact's id.") }),
  },
  fund_type_of: {
    purpose: "Read a fund's type, who set it and on what basis.",
    args: record("The fund.", { fund: text("The fund's entity id.") }),
  },
  read_money_set: {
    purpose: "Read a set of money facts a member gathered, such as a money trail, as it stood at a moment.",
    args: record("The set.", {
      set: text("The set's id."),
      at: orNull(text("The moment, as YYYY-MM-DDTHH:MM:SSZ; null for now.")),
    }),
  },
  money_sets_of: {
    purpose: "List the sets of money facts that concern a thing, that a project focuses on, or that do neither.",
    args: record("Which sets: what they concern or their project, never both; neither, for those of no project.", {
      concerns: orNull(text("The id of what they concern; null for none.")),
      focus: orNull(text("The project's id; null for none.")),
      purpose: orNull(word("The sets' purpose; null for all.", lists.purposes)),
      after,
      limit: limit(500),
    }),
  },
  authority_chain: {
    purpose: "Follow a money fact up to the acts that authorized the spending.",
    args: oneFact,
  },
  follow_flow: {
    purpose: "Follow money from one entity to others, payment by payment, each hop cited.",
    args: record("The flow.", {
      from: text("The entity id it starts from."),
      to: orNull(text("The entity id it must reach; null for every flow within the depth.")),
      at: text("A moment in the accounting period followed, as YYYY-MM-DDTHH:MM:SSZ."),
      depth: orNull(whole("The most hops; null for the usual depth.", { least: 1, most: 10 })),
    }),
  },
  contract_checks: {
    purpose: "Check the amounts held for a contract against one another, such as payments over the sum committed.",
    args: record("The contract.", { contract: text("The contract's entity id.") }),
  },
  flow_checks: {
    purpose: "Check the amounts held for one instance of a declared flow against one another.",
    args: record("The instance.", {
      progression: text("The declared flow's key."),
      entity: text("The entity id of the instance."),
    }),
  },
  detectors: { purpose: "Read the detectors that look for unusual money facts.", args: record("Nothing.", {}) },
  detector_results: {
    purpose: "List what the detectors switched on for a project noticed. Each is a prompt to look, not a finding.",
    args: record("The project.", { project: text("The project's id."), after, limit: limit(500) }),
  },
  open_money_proposals: {
    purpose:
      "List the proposals of money facts and their inclusion in trails that no member has decided yet. None of them is held as fact.",
    args: openProposalsShape,
  },
  propose_to_money: {
    purpose:
      "Propose a money fact read from a passage, or a fact's place in a money trail. It is held apart until a member takes it up.",
    args: proposedShape(
      either("One of these.", [
        record("A money fact.", {
          fact: record("The fact.", {
            figure: text("The figure exactly as the passage prints it."),
            kind: word("Its kind.", lists.kinds),
            phase: word("Where in the cycle it stands.", lists.phases),
            stage: orNull(word("How far an actual figure has gone; null for any other.", lists.stages)),
            basis: word("The basis of accounting; undetermined where the source does not say.", lists.bases),
            period: period("The accounting period it belongs to."),
            passage: passage("The passage that prints it."),
          }),
        }),
        record("A fact's place in a trail.", {
          inclusion: record("The inclusion.", {
            set: text("The trail's id."),
            fact,
            reason: text("Why it belongs in the trail."),
          }),
        }),
      ]),
    ),
  },
});
