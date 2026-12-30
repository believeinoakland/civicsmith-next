// What a model is told of the arguments of the two ops that take more than a word or two.
import { type ArgumentShape, shapes } from "@civicsmith/kernel-ops";

const { either: one, flag, json, list, orNull: or, record, text: said, word } = shapes;

const STARTS = said(
  "What it is the start of, by the rule's own word, as a date that wants a start names it: `received`.",
);

const DRAFTED = or(
  record("Which draft it began as, or null.", {
    draft: said("The draft's id."),
    edited: flag("Whether it was edited since."),
  }),
);
const words = (what: string) => record(what, { words: said("The words."), drafted: DRAFTED });
const why = record("Why.", { words: said("The words."), drafted: { type: "null" } });
const DATE = record("A day.", {
  value: said("The day, YYYY-MM-DD."),
  precision: word("How exact it is.", ["day"]),
  zone: said("The name of its time zone, as America/Halifax."),
});
const RESTS = (["determination", "success", "question", "document"] as const).map((kind) =>
  record(`A ${kind}.`, {
    on: record(`The ${kind}.`, { [kind]: said("Its id.") }),
    as: word("Whether the action rests on it or advances it.", ["rests_on", "advances"]),
  }),
);
/** What `before_starting` takes. */
export const ACTION_ASKED = record("What the action would state.", {
  states: record("The action.", {
    project: or(said("The id of the project it would be made in, or null.")),
    kind: said("The key of its kind."),
    name: words("Its name."),
    asks: or(words("What it asks.")),
    to: one("Whom it speaks to.", [
      record("An office.", { is: word("An office.", ["office"]), office: said("The office's id.") }),
      record("A reporter.", {
        is: word("The press.", ["press"]),
        role: said("The reporter's role."),
        outlet: said("The outlet's id."),
        name: or(said("The reporter's name, which stays inside the team.")),
      }),
      record("An organization or another civic team.", {
        is: word("Which.", ["organization", "civic_team"]),
        role: said("The role spoken to."),
        of: said("The organization's id."),
      }),
      record("An audience.", { is: word("An audience.", ["audience"]), described: words("Who they are.") }),
      record("Nobody yet.", { is: word("Undetermined.", ["undetermined"]), why }),
    ]),
    rests: list("What it rests on or advances.", one("One thing.", RESTS)),
    states: list(
      "The statements of Civicsmith's that it would carry, of what the evidence shows of a norm. No other word says that a norm was not followed.",
      record("One statement, whose outcome nobody gives.", {
        determination: said("The id of the determination."),
        norm: said("The id of one of its norms."),
        portion: or(said("The part of the norm, as the determination names it, or null for the whole.")),
      }),
    ),
    claimsBreach: flag("Whether its text claims that a norm was broken."),
    override: or(
      record("The ground of a claim that no determination carries.", {
        ground: one("The ground.", [
          record("A legal deadline that falls first.", {
            ground: word("A legal deadline.", ["legal_deadline"]),
            cites: words("The law that sets it."),
            day: said("The day, YYYY-MM-DD."),
          }),
          record("An act that can't be undone.", {
            ground: word("An irreversible act.", ["irreversible_act"]),
            what: words("What is about to happen."),
            when: words("When."),
          }),
        ]),
        reason: why,
      }),
    ),
    replyOwed: or(flag("Whether whoever it speaks to owes a reply, or null where nobody says.")),
    follows: or(
      record("The action it follows.", {
        action: said("The action's id."),
        entry: or(said("The id of the reply it follows, or null.")),
      }),
    ),
    forStep: or(said("The id of the step it is started for, or null.")),
  }),
  countedFrom: or(
    one("When something was that the law's time counts from, or null. Only rules that count from that are counted.", [
      record("A day.", { starts: STARTS, at: DATE }),
      record("An event.", { starts: STARTS, event: said("The event's id.") }),
    ]),
  ),
});

const ACTION = said("The id of the action.");
const WHY = said("Why, in a sentence or two.");
const PROPOSALS: readonly ArgumentShape[] = [
  record("The laws that govern it, the whole list.", {
    action: ACTION,
    propose: word("The laws.", ["laws"]),
    laws: list(
      "The laws.",
      one("A law.", [
        record("One on the list already, which stays as it stands.", { law: said("Its key on the list.") }),
        record("One stated anew.", {
          level: said("The level it is made at, as its place's profile names it."),
          citation: said("Its citation."),
          norm: or(said("The id of the norm the record holds of it, or null.")),
        }),
      ]),
    ),
    why: WHY,
  }),
  record("How much lasting harm a wrong filing could do.", {
    action: ACTION,
    propose: word("The risk.", ["tier"]),
    tier: word("The risk.", ["file_freely", "file_with_caution", "not_without_counsel"]),
    why: WHY,
  }),
  record("What a records request seeks that a flow of the record waits for, the whole list.", {
    action: ACTION,
    propose: word("What is sought.", ["seeks"]),
    seeks: list(
      "Each thing sought.",
      record("One thing.", {
        progression: said("The key of the flow."),
        of: said("The id of the entity the flow is followed for."),
        stage: said("The key of its stage."),
      }),
    ),
    why: WHY,
  }),
  record("A date it runs under.", {
    action: ACTION,
    propose: word("A date.", ["clock"]),
    entry: or(said("The id of the letter that carries it, or null.")),
    says: said("What is due."),
    basis: json("Why it is due, as `clocks` answers the basis of a date."),
    owedBy: word("Whose the date is.", ["them", "us", "undetermined"]),
    law: or(said("The key of a law on the action's list that sets it, or null.")),
  }),
  record("How a reply to a request for comment bears on each claim.", {
    action: ACTION,
    propose: word("A layout.", ["layout"]),
    entry: said("The id of the reply."),
    claims: list(
      "Each claim.",
      record("One claim.", {
        claim: said("The id of the question the request rests on or advances."),
        bearing: word("How the claim fares in the reply.", [
          "new_evidence",
          "disputed_without_evidence",
          "not_addressed",
        ]),
        note: or(said("A short note, or null.")),
      }),
    ),
  }),
];
/** What `propose_for_action` takes about its proposal. */
export const ACTION_PROPOSED = one("What is proposed.", PROPOSALS);
