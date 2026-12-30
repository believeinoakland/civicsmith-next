// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { proposedShape } from "@civicsmith/kernel-work";
import { DECIDED, SAID } from "./shapes.ts";

const { either, json, list, orNull, record, text, whole, word } = shapes;

const act = either("The act: a use of a power, or one occurrence of a duty or a prohibition.", [
  record("A use of a power.", { power: text("The power's id."), event: text("The event's id.") }),
  record("An occurrence.", { obligation: text("The obligation's id."), occurrence: text("The occurrence's key.") }),
]);

const says = either("The part of the act, and what is said of it.", [
  record("The reason the office gave, of any act; or, of a waiver, what it covers or what it asks in return.", {
    part: word("Which.", ["reason", "scope", "conditions"]),
  }),
  record("What the office decided in the case before it, of a use alone. Never whether a rule was followed.", {
    part: word("The decision.", ["decision"]),
    decided: word("What it did.", DECIDED),
  }),
  record("When a waiver ends.", {
    part: word("Its end.", ["expiry"]),
    on: orNull(
      record("The day the words give; null where they give none that can be told.", {
        value: text("The date, as YYYY-MM-DD, or as its precision has it."),
        precision: word("How exact it is.", ["day", "minute", "second", "edtf"]),
        zone: text("The time zone it is read in, such as America/Los_Angeles."),
      }),
    ),
  }),
]);

// canon:g666ab — The machine never names an unstated reason
export const modelUses: Readonly<Record<string, ModelUse>> = {
  read_office_acts: {
    purpose:
      "Read what offices said and decided on their acts, as documents state it. `not_looked_for` means that nobody has looked, never that no reason was given. `none_stated` is a member's word on the documents named alone. A statement `reported` is told by another's document: never give it as the office's own words. `decided` is what the office did with the case, never whether a rule was followed. `removed` names a document from which something said of the act was removed, and the day: say so.",
    args: record("The acts, up to 200.", { acts: list("The acts.", act) }),
  },
  open_office_acts_proposals: {
    purpose: "List the statements proposed that no member has decided yet. None of them counts as stated.",
    args: record("Which proposals.", {
      request: orNull(text("The request they answer; null for every one.")),
      after: orNull(text("The proposal to read after, or null for the first page.")),
      limit: whole("How many to answer at most.", { least: 1, most: 200 }),
    }),
  },
  propose_to_office_acts: {
    purpose:
      "Propose what a document states an office said or decided on one act, in the document's exact words. Never propose a reason that no document states, and never that none was stated. It is held apart until a member takes it up.",
    args: proposedShape(
      record("The statement.", {
        act,
        says,
        said: word(
          "`by_office` where the document is the office's own, as its letter or its minutes; `reported` where it is another's that tells what the office said, as a complaint or a newspaper.",
          SAID,
        ),
        words: text("The document's own words, copied exactly."),
        cites: record("Where they stand.", {
          document: text("The document's id."),
          extent: json("Where in it, exactly as a read answered the extent."),
        }),
        why: text(
          "Why these words are taken for that, in words before any web address; an empty text where there is nothing to say.",
        ),
      }),
    ),
  },
};
