// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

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
const about = orNull(
  either("What the candidates must be of, or null for the whole record.", [
    record("A question.", { question }),
    record("A document.", { document: text("Its id.") }),
    record("One passage.", { passage: piece }),
    record("A norm.", { norm: text("Its id.") }),
    record("A money fact.", { amount: text("Its id.") }),
    record("A person, body, office or place.", { entity: text("Its id in the registry.") }),
    record("What a project draws on.", { project: text("The project's id.") }),
  ]),
);
const USES: Readonly<Record<string, ModelUse>> = {
  read_candidate: {
    purpose:
      "Reads one candidate contradiction: both sides, where it stands, and what the record holds that bears on it. removed says that something this conflict was judged or explained by was read in a document that was removed since, or that a passage was removed from, and the day; say so with any answer that rests on it.",
    args: record("Which.", { candidate }),
  },
  candidates: {
    purpose:
      "Lists candidate contradictions with both sides, and says why where there are none. It never lists or counts one over a document that holds text only members may read, and membersOnly says that what was asked about is in such a document. removed on one says what read_candidate says by it.",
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
      "Reads what stands beside each of several things said: that it is in tension, was found wrong, or is qualified. membersOnly says that it is in a document that holds text only members may read, so what stands beside it isn't told. removed says that something these marks rested on was read in a document that was removed since, or that a passage was removed from, and the day; say so.",
    args: record("Of what.", { sides: list("The things said, in order.", side, { least: 0, most: 200 }) }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
