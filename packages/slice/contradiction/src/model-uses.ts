// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { ALL_RESPECTS } from "./respects.ts";
import { PAIRING_KEYS } from "./sides.ts";

const { either, list, orNull, record, text, whole, word } = shapes;

const candidate = text("The candidate's id.");
const question = text("The question's id.");
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 50 });
const piece = record("A passage.", { document: text("The document's id."), address: text("The passage's address.") });

const side = either("One of the two things said.", [
  record("The claim of a version of a question.", {
    claim: record("Which.", { question, version: text("The version's name.") }),
  }),
  record("What a project concluded on a question.", {
    conclusion: record("Which.", { question, project: text("The project's id.") }),
  }),
  record("A passage of a document.", { passage: piece }),
  record("What a law, a policy or another norm says at one of its portions.", {
    rule: record("Which.", { norm: text("The norm's id."), portion: text("The portion's path.") }),
  }),
  record("An amount as a money fact records it.", { amount: text("The fact's id.") }),
]);
const key = word("Why the two were put side by side.", [...PAIRING_KEYS]);
const pair = record("A pair, as it was listed.", { key, a: side, b: side });
const about = orNull(
  either("What the pairs must be of, or null for the whole record.", [
    record("A question.", { question }),
    record("A document.", { document: text("Its id.") }),
    record("One passage.", { passage: piece }),
    record("A norm.", { norm: text("Its id.") }),
    record("A money fact.", { amount: text("Its id.") }),
    record("A person, body, office or place.", { entity: text("Its id in the registry.") }),
    record("What a project draws on.", { project: text("The project's id.") }),
  ]),
);
const judgment = record("A judgment of one pair. It says nothing of cause, or of which side is wrong.", {
  pair,
  label: word("What you find.", ["world", "record", "precision", "unrelated", "undetermined"]),
  quoted: record("The words of each side you go by, word for word.", {
    a: text("From the side given as a."),
    b: text("From the side given as b."),
  }),
  reason: text("One sentence of reason, on one line."),
});
const recommendation = record("The respects in which the two sides of a candidate may differ.", {
  candidate,
  respects: list(
    "Each respect once.",
    record("One respect.", {
      respect: word("Which.", [...ALL_RESPECTS]),
      reason: text("What you saw that suggests it, in one sentence, on one line."),
    }),
    { least: 1, most: 10 },
  ),
});

const USES: Readonly<Record<string, ModelUse>> = {
  pairs_to_compare: {
    purpose:
      "Lists pairs of things the record says or the team holds that may be worth comparing, with why each was paired and what was already judged of it. It says why where a rule finds none.",
    args: record("Which pairs.", {
      keys: orNull(list("The rules to run, or null for every one.", key, { least: 1, most: 6 })),
      about,
    }),
  },
  pairs_to_judge: {
    purpose:
      "Reads pairs as they are to be judged: the words, date and kind of each side and what joined them, and nothing more. Judge from this alone.",
    args: record("Which pairs.", { pairs: list("The pairs, as they were listed.", pair, { least: 1, most: 50 }) }),
  },
  propose_judgment: {
    purpose: "Proposes whether the two sides of one pair conflict. A member decides what becomes of it.",
    args: proposedShape(judgment),
  },
  read_candidate: {
    purpose:
      "Reads one candidate contradiction: both sides, where it stands, and what the record holds that bears on it.",
    args: record("Which.", { candidate }),
  },
  candidates: {
    purpose: "Lists candidate contradictions with both sides, and says why where there are none.",
    args: record("Which candidates.", {
      about,
      weights: orNull(
        list("The weights wanted, or null for any.", word("A weight.", ["lead", "duty", "plurality"]), {
          least: 1,
          most: 3,
        }),
      ),
      states: orNull(
        list(
          "The states wanted, or null for any.",
          word("A state.", ["open", "explained", "taken_up", "resolved", "dismissed"]),
          { least: 1, most: 5 },
        ),
      ),
      order: word("Newest first, or by the earlier date the two sides' documents state.", ["newest", "stated_date"]),
      after,
      limit,
    }),
  },
  candidate_history: {
    purpose: "Lists what was done on a candidate, newest first, with who did it and what they wrote.",
    args: record("Which.", { candidate, after, limit }),
  },
  marks_on: {
    purpose:
      "Reads what stands beside each of several things said: that it is in tension, was found wrong, or is qualified.",
    args: record("Of what.", { sides: list("The things said, in order.", side, { least: 0, most: 200 }) }),
  },
  recommend_respects: {
    purpose:
      "Recommends in which respects the two sides of a candidate may differ, so that both could be so. Never which side is wrong.",
    args: proposedShape(recommendation),
  },
  open_recommendations: {
    purpose: "Lists the recommended respects no member has decided on yet, oldest first.",
    args: openProposalsShape,
  },
  how_judgments_fared: {
    purpose:
      "Counts how often members took the respects recommended and how many of the machine's leads they dismissed.",
    args: record("Since when.", { since: orNull(text("An instant to count from, or null for all.")) }),
  },
  contradiction_question: {
    purpose:
      "Reads a question a candidate was taken up as: the candidate, its legs, and how far each respect was looked into.",
    args: record("Which question.", { question }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
