// The question for other words, before the first search or where one left something open. The search finds words only as they are
// written. The words are those of the page "Faults in the words of answering from the record", §3, to the letter: a change of one is
// a change of `VERSION`.
// Those behind a question that may lean on the one before came later (item 1415). "1" stayed for them: every other message is as it
// was, to the letter, and nobody was asked with a question before it until then. It stayed for `AHEAD` and for the
// words searched already too: no other version was ever on main.

import { inLine, type Job, type JsonValue, type OwnRead } from "@civicsmith/found-ai-exchange";
import type { Came, Handed, Made, OtherWords } from "../contract.ts";
import { aiWords } from "./found.ts";
import { beyond, lengthOf } from "./laid.ts";
import { figuresNotIn } from "./names.ts";
import { answersOf, besideOf, inOneList } from "./parts.ts";

const VERSION = "1";
const MOST_WORDS = 8;
/** Longer than this it is no word and no short phrase. */
const LONGEST = 100;
/** The most words told as searched already. */
const MOST_SEARCHED = 25;

const WORDS = "words";
const FORM = "a list of the words or short phrases, each in quotation marks";
/** What stands in the place of what a search didn't find, where none was made yet. */
const AHEAD = "A search will now be made for the member's question.";
/** `left` is what a search found nothing for, `null` before any was made, and `searched` the words that it was made by. */
const askedOf = (
  question: string,
  former: string | null,
  left: string | null,
  searched: string,
): string => `A member asks of a team's papers:
${question}
${former === null ? "" : `Before this, the member asked: ${former}\n`}${left === null ? AHEAD : `A search found nothing for this part of ${former === null ? "it" : "the member's question"}: ${left}`}${searched === "" ? "" : `\nSearched already, so give others: ${searched}.`}
The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight. Use no number, name or fact that ${former === null ? "the question doesn't" : "these questions don't"} have.`;

/** The list, each of its words once and on one line. None is an answer too: then there is nothing more to search by. */
function read(given: JsonValue): OwnRead {
  if (given === null) return { value: null, repairs: [], findings: [{ code: "left_out" }] };
  const list = typeof given === "string" ? given.split(/[,;]/) : Array.isArray(given) ? given : [];
  const words = [...new Set(list.flatMap((one) => (typeof one === "string" ? inLine(one) : [])))].filter(
    (one) => one !== "",
  );
  if (words.length === 0 && !(Array.isArray(given) && given.length === 0))
    return { value: null, repairs: [], findings: [{ code: "not_offered" }] };
  return { value: words, repairs: typeof given === "string" ? ["one_as_list"] : [], findings: [] };
}

export function otherWords(
  { rules, digest }: Handed,
  input: {
    readonly question: string;
    readonly notAnswered: readonly string[] | null;
    readonly former?: string | null;
    readonly searched?: readonly string[];
  },
): Made<OtherWords> {
  const question = inLine(input.question);
  const former = inLine(input.former ?? "") || null;
  if (question === "") throw new Error("there is no question");
  const parts = input.notAnswered?.map(inLine).filter((one) => one !== "") ?? null;
  const left = parts === null ? null : parts.join(" ... ") || "the whole question";
  const searched = (input.searched ?? [])
    .map(inLine)
    .filter((one) => one !== "" && one.length <= LONGEST)
    .slice(0, MOST_SEARCHED)
    .join(", ");
  const isTooLarge = beyond("text", lengthOf([question, former ?? "", left ?? "", searched]));
  if (isTooLarge !== null) return isTooLarge;
  const asked = askedOf(question, former, left, searched);
  const job: Job = {
    ...{ name: "other_words", version: VERSION, digest, told: rules.work, hasForm: true },
    elements: [{ id: WORDS, words: "", form: FORM, shape: { is: "own", read } }],
    asks: (again) =>
      again === null
        ? `${asked}\nAnswer with one JSON object and nothing else, with exactly this field:\n- "${WORDS}": ${FORM}`
        : asked,
    cite: () => null,
    mend: (_, value) => ({ value, repairs: [] }),
    check: () => new Map(),
    later: null,
  };
  return inOneList([job], ([came]: readonly Came[]) => {
    const answer = answersOf(job, came)(WORDS);
    const given = Array.isArray(answer.value) ? answer.value.filter((one) => typeof one === "string") : [];
    return {
      words: given
        .filter((one) => one.length <= LONGEST && figuresNotIn(one, [question, former ?? ""]).length === 0)
        .slice(0, MOST_WORDS)
        .flatMap((one) => aiWords(one) ?? []),
      ...besideOf(
        answer,
        () => null,
        (other) => other,
      ),
    };
  });
}
