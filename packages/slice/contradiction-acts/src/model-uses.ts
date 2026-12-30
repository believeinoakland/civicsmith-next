// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { PAIRING_KEYS } from "./keys.ts";
import { ALL_RESPECTS } from "./respects.ts";

const { either, list, orNull, record, text, whole, word } = shapes;

const candidate = text("The candidate's id.");
const question = text("The question's id.");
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
      "Lists pairs of things the record says or the team holds that may be worth comparing, with why each was paired and what was already judged of it; membersOnly says that this last isn't told, since a document of the pair holds text only members may read. removed, and standingRemoved on a side, say that something which bore on the pair was read in a document that was removed since, or that a passage was removed from, and the day; say so. It says why where a rule finds none. Two documents are never paired by what one names only in such text.",
    args: record("Which pairs.", {
      keys: orNull(list("The rules to run, or null for every one.", key, { least: 1, most: 6 })),
      about,
    }),
  },
  pairs_to_judge: {
    purpose:
      "Reads pairs as they are to be judged: the words, date, kind and standing of each side and what joined them, and nothing more. Judge from this alone.",
    args: record("Which pairs.", { pairs: list("The pairs, as they were listed.", pair, { least: 1, most: 50 }) }),
  },
  propose_judgment: {
    purpose:
      "Proposes whether the two sides of one pair conflict. A member decides what becomes of it. membersOnly in the answer says that whether the pair was judged before isn't told; it is no reason to propose again.",
    args: proposedShape(judgment),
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
