// What people's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { either, json, orNull, record, text, whole } = shapes;

const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const person = text("The person's entity id.");
const onePerson = record("The person.", { person });
const at = either("The date read on.", [
  text("A day, as YYYY-MM-DD, or an instant, as YYYY-MM-DDTHH:MM:SSZ."),
  json("A date-time: `value`, `precision` (day, minute, second or edtf) and `zone`."),
]);

/** What each op tells a model, by the op's name. */
export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  person_at: {
    purpose:
      "Read a person as of a date: the posts and facts that held then. `removed`, of the facts, and `linesRemoved`, of the posts, name a document from which something read there was removed, and the day: say so.",
    args: record("The person and the date.", { person, at }),
  },
  person_facts_of: {
    purpose:
      "Read the facts documents state of a person. Read `person_facts_removed` too: it tells whether one went that an answer lacks.",
    args: onePerson,
  },
  person_facts_removed: {
    purpose:
      "Read whether any fact read of a person went because a document, or a passage of one, was removed: `removed` names the document and the day, and is empty where nothing did.",
    args: onePerson,
  },
  identity_of: {
    purpose:
      "Read which other records members judged to be the same person as this one, or not. `removed` names a document from which what such a judgment rested on was removed, and the day: say so.",
    args: onePerson,
  },
  same_person_candidates: {
    purpose: "Find records that may be the same person, each explained field by field. A member decides.",
    args: record("The person.", { person, limit: limit(50) }),
  },
  removed_of_person: {
    purpose: "Read that something held of a person was removed for good: on what ground, by whom and when, never what.",
    args: record("The person.", {
      person,
      after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
      limit: limit(500),
    }),
  },
  source_links_of: {
    purpose: "Read whether links are held between a source and a person. The assistant is always answered none.",
    args: record("The source or the person, never both.", {
      source: orNull(text("The source's id; null where a person is given.")),
      person: orNull(text("The person's entity id; null where a source is given.")),
    }),
  },
};
