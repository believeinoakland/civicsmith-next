// What time's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);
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

const event = text("The event's id.");
const oneEvent = record("The event.", { event });
const days = {
  from: orNull(day("The first day read, in local days; null for no start")),
  to: orNull(day("The last day read, in local days; null for no end")),
};
const lead = either("How long before.", [
  whole("Calendar days."),
  json("An amount counted as a rule counts: `amount`, and where wanted `count` (calendar or business) and `units`."),
]);

/** The closed lists what a model is told names. */
export type Lists = {
  readonly eventKinds: readonly string[];
  readonly datedFactKinds: readonly string[];
  readonly roles: readonly string[];
  readonly relationKinds: readonly string[];
};

/** What each op tells a model, by the op's name, given time's closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  dated_facts_for: {
    purpose: "Read the dates a document states of itself, such as when it was adopted, issued or received.",
    args: record("The document.", { document: text("The document's id.") }),
  },
  read_event: {
    purpose: "Read an event: its kind, when it was, who took part and what the documents attest of it.",
    args: oneEvent,
  },
  events_for: {
    purpose: "List the events an entity took part in or that concern it.",
    args: record("Whose events.", {
      entity: text("The entity's id."),
      kinds: orNull(list("The kinds of event; null for all.", word("A kind.", lists.eventKinds))),
      ...days,
      after,
      limit: limit(500),
    }),
  },
  who_was_sent: {
    purpose: "Read who the documents say was sent, copied on or present at an event. It never says who knew.",
    args: oneEvent,
  },
  event_sequence: {
    purpose: "Find whether one event came before another, or that the dates held do not settle it.",
    args: record("The two events.", { a: event, b: text("The other event's id.") }),
  },
  event_for_act: {
    purpose: "Find the event an older identifier of an act now names.",
    args: record("The identifier.", { act: text("The act's older identifier.") }),
  },
  statements_of: {
    purpose: "Read an entity's statements and communications, in order.",
    args: record("Whose statements.", { entity: text("The entity's id."), ...days, limit: limit(500) }),
  },
  timeline: {
    purpose: "Read a timeline over entities and events, in lanes.",
    args: record("What it covers.", {
      over: list("The entities' and events' ids.", text("An id."), { most: 500 }),
      ...days,
      limit: whole("How many items each lane answers at most.", { least: 1, most: 500 }),
    }),
  },
  expected_meetings: {
    purpose: "Read a body's meetings its schedule leads one to expect, against those held in the record.",
    args: record("The body and the days.", {
      body: text("The body's entity id."),
      from: day("The first day"),
      to: day("The last day"),
      sight: word("own for what the member may see; team for only what every member may see.", ["own", "team"]),
    }),
  },
  propose_deadline: {
    purpose:
      "Work out a due date from a rule, a stated date or a lead before an event, with every step. It writes nothing.",
    args: record("What it is counted from.", {
      ask: either("One of these.", [
        record("A rule of the jurisdiction.", {
          basis: word("Always rule.", ["rule"]),
          rule: text("The rule's key in the jurisdiction's deadlines."),
          anchor: either("What starts it.", [
            record("A date.", { at: dateTime("The date.") }),
            record("An event.", { event }),
          ]),
          office: orNull(
            either("Whose calendar counts.", [
              text("The entity id of an office."),
              record("A venue the team files at.", {
                venue: text("The kind of action the jurisdiction's profile names the venue under."),
              }),
            ]),
          ),
        }),
        record("The body's own stated date.", {
          basis: word("Always commitment.", ["commitment"]),
          date: dateTime("The date it stated."),
          cites: passage("The passage that states it."),
        }),
        record("The team's own date.", {
          basis: word("Always window.", ["window"]),
          date: dateTime("The date."),
        }),
        record("A lead before an event.", {
          basis: word("Always dependency.", ["dependency"]),
          precedes: text("The id of the event it must precede."),
          lead,
          why: text("Why it must come first."),
        }),
      ]),
    }),
  },
  local_fact: {
    purpose:
      "Read a fact of the jurisdiction's calendar, such as a year's holidays, and whether a member confirmed it.",
    args: record("The fact.", { path: text("The fact's path in the jurisdiction's profile.") }),
  },
  facts_due: {
    purpose: "List the calendar facts live deadlines rest on that are due for a member to confirm.",
    args: record("Which page.", { after, limit: limit(500) }),
  },
  read_progression: {
    purpose: "Read the definition of a progression: the stages something such as a permit or a budget passes through.",
    args: record("The progression.", {
      key: text("The progression's key."),
      version: orNull(whole("The version; null for the current one.", { least: 1 })),
    }),
  },
  read_instance: {
    purpose: "Read how far one entity has come through a progression, and what is missing or late.",
    args: record("The progression and the entity.", {
      progression: text("The progression's key."),
      entity: text("The entity's id."),
    }),
  },
  instances_for: {
    purpose: "List the progressions several entities are passing through.",
    args: record("Which entities.", {
      over: list("The entities' ids.", text("An id."), { most: 500 }),
      after,
      limit: limit(500),
    }),
  },
  open_time_proposals: {
    purpose: "List the proposals of events and dates that no member has decided yet. None of them is held as fact.",
    args: openProposalsShape,
  },
  propose_to_time: {
    purpose:
      "Propose a dated fact, an event, a participant, a relation between events or a deadline read from a document. It is held apart until a member takes it up.",
    args: proposedShape(
      either("One of these.", [
        record("A date a document states of itself.", {
          datedFact: record("The dated fact.", {
            passage: passage("The passage that states it."),
            kind: word("Its kind.", lists.datedFactKinds),
            value: dateTime("The date it states, no more precisely than it does."),
          }),
        }),
        record("An event.", {
          event: record("The event.", {
            kind: word("Its kind.", lists.eventKinds),
            passage: passage("The passage that attests it."),
            concerns: list("The ids of what it concerns.", text("An id.")),
          }),
        }),
        record("Someone who took part in an event.", {
          participant: record("The participant.", {
            event,
            entity: text("The entity id of who took part."),
            role: word("The role the document states.", lists.roles),
            passage: passage("The passage that states it."),
          }),
        }),
        record("A relation between two events.", {
          relation: record("The relation.", {
            from: event,
            to: text("The other event's id."),
            kind: word("Its kind.", lists.relationKinds),
            passage: passage("The passage that states it."),
          }),
        }),
        record("A deadline from a rule.", {
          deadline: record("The deadline.", {
            rule: text("The rule's key in the jurisdiction's deadlines."),
            anchor: text("The id of the event it counts from."),
            office: orNull(text("The entity id of the office whose calendar counts; null for none.")),
          }),
        }),
      ]),
    ),
  },
});
