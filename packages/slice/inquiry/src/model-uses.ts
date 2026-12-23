// What inquiry's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

const question = text("The question's id.");
const version = orNull(text("The version's name, or null for the legs cited to the question now."));
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 200 });
const leg = text("The leg's key, as a read of the question gave it.");
const subject = either("Something a question is about.", [
  record("A person, body, office, place or other registered thing.", { entity: text("Its id.") }),
  record("A document.", { document: text("Its id.") }),
]);
const about = list(
  "What the question is about: a passage earns its connection to the question through these.",
  subject,
);
const rests = either("What the leg rests on.", [
  record("A place in a document or observation.", {
    document: text("The document's id."),
    place: orNull(json("The place, as a read of the document gave it.")),
  }),
  record("Something else the record holds.", {
    target: json("The target: its kind and that kind's fields, as a read of a leg gives one."),
  }),
]);
const role = word("Whether it supports the claim or cuts against it.", ["supports", "cuts_against"]);

const proposal = record("One complete account of the support for a claim. A member takes it up or sets it aside.", {
  question,
  derivedFrom: orNull(text("The version it is derived from, or null for the legs cited now.")),
  name: text("A short name no other version of the question has: letters, digits, spaces, `.`, `-` and `_`."),
  description: text("What this account is and why it differs, on one line, at most 500 characters."),
  claim: orNull(text("The claim it supports, on one line, or null.")),
  legs: list(
    "What the claim would rest on, at least one. Every one counts as needed: a member says which belong together.",
    record("A leg.", {
      rests,
      role,
      note: orNull(text("How it bears on the claim, on one line, or null.")),
      limited: flag("Whether what it names is limited to some projects, so that the member knows."),
    }),
    { most: 500 },
  ),
});

const USES: Readonly<Record<string, ModelUse>> = {
  persons_named: {
    purpose: "Says which persons in no public role a text or its subjects may name. It keeps nothing.",
    args: record("What to look in.", {
      text: text("The text."),
      subjects: list("What the text is about.", subject),
    }),
  },
  surface_question: {
    purpose:
      "Raises a question worth asking from what this run found. It cites nothing and concludes nothing, and stays marked as the machine's until a member takes it up.",
    args: record("The question.", {
      question: text("The question in your words, on one line, at most 500 characters."),
      about,
      from: record("What it rose from.", {
        instances: list("The ids of what was found alike: one question for all of them.", text("An id."), {
          least: 1,
          most: 200,
        }),
        why: text("Why it is worth asking, on one line."),
      }),
    }),
  },
  hunches_to_clear: {
    purpose: "Lists the hunches a question leans on that nobody has cleared, those of the questions beneath included.",
    args: record("Which question.", { question, version }),
  },
  strength_of: {
    purpose: "Reads how strong a question's answer is, on each axis by itself, with the legs that set it.",
    args: record("Which question.", {
      question,
      version,
      asPublished: flag(
        "Whether to read it as a published case would, where an unnamed source's document counts lower.",
      ),
    }),
  },
  what_if: {
    purpose:
      "Reads what the strength would be with some legs left out or grouped otherwise. Exploration, kept nowhere.",
    args: record("What to try.", {
      question,
      version,
      without: list("The keys of the legs to leave out.", leg),
      grounds: orNull(
        list(
          "Sets of reasons to try in place of those it has.",
          record("A set.", { label: text("Its label."), legs: list("The keys of its legs.", leg) }),
        ),
      ),
    }),
  },
  versions_of_question: {
    purpose: "Lists the accounts of a question's support, newest first, with where each stands.",
    args: record("Which question.", { question, after, limit }),
  },
  read_question_version: {
    purpose: "Reads one account of a question's support, with its legs and what each has earned.",
    args: record("Which version.", {
      question,
      version: text("The version's name, or, for a suggestion nobody has decided on, its proposal's id."),
    }),
  },
  compare_question_versions: {
    purpose: "Says what differs between two accounts of a question's support, with the strength of each.",
    args: record("Which two.", { question, first: version, second: version }),
  },
  suggest_version: {
    purpose:
      "Proposes an account of the support for a claim, held apart until a member decides. It groups no legs and states no letter.",
    args: proposedShape(proposal),
  },
  open_suggested_versions: {
    purpose: "Lists the suggested accounts that no member has decided on yet, oldest first.",
    args: openProposalsShape,
  },
  narrower_parts: {
    purpose: "Lists parts of a cited passage that may be the ones that matter: mentions and marked passages inside it.",
    args: record("Which leg.", { question, version, leg }),
  },
  statements_bearing: {
    purpose: "Lists the declared bias statements in force that bear on what each leg rests on.",
    args: record("Which question.", {
      question,
      version,
      project: orNull(text("The project whose lens to read under, or null for the team's.")),
    }),
  },
  drawings_of: {
    purpose: "Lists the projects that draw on a question, with what each makes of it.",
    args: record("Which question.", { question, after, limit }),
  },
  read_question: {
    purpose:
      "Reads a question whole: its words, what it is about, its legs with what each has earned, its conclusion, and what it waits for.",
    args: record("Which question.", { question }),
  },
  questions: {
    purpose: "Lists questions, newest first.",
    args: record("Which questions.", {
      states: orNull(
        list(
          "The states wanted, or null for any.",
          word("A state.", ["surfaced", "open", "deferred", "dismissed", "concluded", "divided"]),
        ),
      ),
      about: orNull(subject),
      project: orNull(
        record("A project.", {
          project: text("Its id."),
          how: word("Those it draws on, or those asked in it.", ["draws", "asked_in"]),
        }),
      ),
      after,
      limit,
    }),
  },
  question_history: {
    purpose: "Lists what was done to a question, newest first, with who did it and why.",
    args: record("Which question.", { question, after, limit }),
  },
  resting_on: {
    purpose: "Lists the legs of questions that rest on something, or on any passage of it.",
    args: record("On what.", {
      on: text("The id of a document, a question, a law or anything else a leg names."),
      after,
      limit,
    }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
