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
  readonly standings: readonly string[];
  readonly purposes: readonly string[];
};

/** What each op tells a model, by the op's name, given money's closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  read_money_fact: {
    purpose:
      "Read one money fact: its figure as printed, its kind, phase, basis, period, parties and source, how settled its source says it is, and which other facts state the same figure or may state the same payment. Where membersOnly is given, the source's own words are left out, since only members may read them: they are not missing from the source. `removed` and `standingRemoved` name a document from which something was removed that stood beside the fact or said how settled it is, and the day: say so. `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one. `ties` are what members said of the events it belongs to, never what the source says; where dayWithdrawn is given, no event tells its day: say that the day isn't known, and not why.",
    args: oneFact,
  },
  money_of: {
    purpose:
      "List the money facts of a party, a fund or a thing they concern, oldest period first. It never answers a total. `removed` names a document from which something read there was removed, and the day: say so. Where membersOnly is given on one, the source's own words are left out, since only members may read them. `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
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
  money_facts_removed: {
    purpose:
      "Read whether any money fact read in a document went because a passage of it was removed: `removed` names the document and the day, and is empty where nothing did.",
    args: record("The document.", { document: text("The document's id.") }),
  },
  money_fact_labels: {
    purpose:
      "Name money facts in short, by their ids: each figure as printed, its currency, kind, phase, standing, sides and period. Where membersOnly is given, the figure is its digits and a side's words are left out, since only members may read them. `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.",
    args: record("The facts.", {
      ids: list("Ids of any kind; one that names no fact is answered null.", fact, { most: 500 }),
    }),
  },
  fund_type_of: {
    purpose:
      "Read a fund's type, who set it and on what basis. `removed` names a document from which that basis was removed, and the day: say so.",
    args: record("The fund.", { fund: text("The fund's entity id.") }),
  },
  read_money_set: {
    purpose:
      "Read a set of money facts a member gathered, such as a money trail, as it stood at a moment. `removed` names a document from which a fact in it was removed, and the day: say so.",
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
  follow_flow: {
    purpose:
      "Follow money from one entity to others, each hop cited. A hop is a figure of money that may only be planned or committed, so never call it a payment by this alone: read its `phase`, `stage` and `period` by `read_money_fact`, with the hop's `id`. `undetermined` stands on a hop whose period lies before the moment asked, or isn't known. `removed` names a document from which something this rests on was removed, and the day: say so, since a hop may be missing.",
    args: record("The flow.", {
      from: text("The entity id it starts from."),
      to: orNull(text("The entity id it must reach; null for every flow within the depth.")),
      at: text("The moment asked, as YYYY-MM-DDTHH:MM:SSZ."),
      depth: orNull(whole("The most hops; null for the usual depth.", { least: 1, most: 10 })),
    }),
  },
  open_money_proposals: {
    purpose:
      "List the proposals of money facts and their inclusion in trails that no member has decided yet. None of them is held as fact. Where membersOnly is given, the source's own words are left out, since only members may read them.",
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
            standing: either("How settled the source says that the figure is.", [
              record("Where the source says it, whatever document says it.", {
                standing: word(
                  "The standing the source states. Never final where the source does not say so.",
                  lists.standings.filter((one) => one !== "undetermined"),
                ),
                words: text("The source's own words for it, exactly as written."),
                passage: passage("The passage those words stand in."),
              }),
              record("Where the source does not say it.", {
                standing: word("Undetermined.", ["undetermined"]),
                why: word("not_stated where you looked and the source says nothing; not_read where you did not look.", [
                  "not_stated",
                  "not_read",
                ]),
              }),
            ]),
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
