// What calendar's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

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
const lead = either("How long before.", [
  whole("Calendar days."),
  json("An amount counted as a rule counts: `amount`, and where wanted `count` (calendar or business) and `units`."),
]);

/** What each op tells a model, by the op's name. */
export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  expected_meetings: {
    purpose:
      "Read a body's meetings its schedule leads one to expect, against those held in the record. `removed` names a document from which a schedule read there was removed, and the day: say so. In the team's sight it is always empty.",
    args: record("The body and the days.", {
      body: text("The body's entity id."),
      from: day("The first day"),
      to: day("The last day"),
      sight: word("own for what the member may see; team for only what every member may see.", ["own", "team"]),
    }),
  },
  propose_deadline: {
    purpose:
      "Work out a due date from a rule, a stated date or a lead before an event, with every step. It writes nothing. `removed` names a document from which something of the event it is counted from was removed, and the day: say so.",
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
        record("A day that a law or an order states itself.", {
          basis: word("Always rule.", ["rule"]),
          statedBy: word("Always law.", ["law"]),
          anchor: record("The day.", { at: dateTime("The day it states. Nothing is counted from it.") }),
          cites: passage("The passage of the law or the order that states it."),
        }),
        record("The body's own stated date.", {
          basis: word("Always commitment.", ["commitment"]),
          date: dateTime("The date it stated."),
          cites: passage("The passage that states it."),
        }),
        record("A day that a report recommends or a contract states, which no law sets.", {
          basis: word("Always commitment.", ["commitment"]),
          statedBy: word("Whose day it is: the report's or the contract's.", ["report", "contract"]),
          date: dateTime("The day."),
          cites: passage("The passage of the report or the contract that states it."),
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
  work_out_deadline: {
    purpose:
      "Work out when something falls due, and how a day stands to that. Never count or compare days yourself. `stands`: `on` is before the day due, on_the_day, or after it; nothing_owed; or undetermined. after doesn't say that anything was late. Give with it `on`, `countedFrom` and what was `counted`. Two days in `due` are the first and last it may be; it ends at `hour`. `longer` is with the rule's extension. Say so where `calendar` isn't confirmed or `removed` names a document.",
    args: record("The deadline.", {
      from: text("The day (YYYY-MM-DD) or event id it is counted from; with no rule, the day due."),
      rule: orNull(text("The rule's key.")),
      office: orNull(text("The id of the office whose calendar counts.")),
      on: orNull(text("The day judged; null for today.")),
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
    purpose:
      "Read the definition of a progression: the stages something such as a permit or a budget passes through. `removed` names a document from which its basis, read there, was removed, and the day: say so.",
    args: record("The progression.", {
      key: text("The progression's key."),
      version: orNull(whole("The version; null for the current one.", { least: 1 })),
    }),
  },
  read_instance: {
    purpose:
      "Read how far one entity has come through a progression, and what is missing or late. A stage's `removed` names a document from which something it is read by was removed, and the day: say so.",
    args: record("The progression and the entity.", {
      progression: text("The progression's key."),
      entity: text("The entity's id."),
    }),
  },
  placings_in: {
    purpose:
      "List what members placed in the stages of one entity's progression, and what they took out again, with who, when and why. `removed` names a document from which an event placed here was removed, and the day: say so.",
    args: record("The progression and the entity.", {
      progression: text("The progression's key."),
      entity: text("The entity's id."),
      after,
      limit: limit(500),
    }),
  },
  placings_of: {
    purpose: "List the stages of progressions a document or an event stands in.",
    args: record("What was placed.", {
      item: text("The document's or the event's id."),
      after,
      limit: limit(500),
    }),
  },
  instances_for: {
    purpose:
      "List the progressions several entities are passing through. A stage's `removed` names a document from which something it is read by was removed, and the day: say so.",
    args: record("Which entities.", {
      over: list("The entities' ids.", text("An id."), { most: 500 }),
      after,
      limit: limit(500),
    }),
  },
};
