// Whether what a member asks begins as a request to write or work something out, which lines of papers can't answer. Such a one goes
// the way that an AI writes by. To take a question for a request costs little, since that way answers questions too; to take a
// request for a question costs a search, and nothing is written. So one sentence that begins so is enough, and the list stays short:
// "show", "list", "find", "explain" and the like aren't in it, since lines of papers answer them.
//
// It reads English alone, as Civicsmith's own words and the check of an answer do. What it misses is asked of the papers, and under
// "none of the pages answers this" a line says how to begin.
import { inLine } from "@civicsmith/found-ai-exchange";

/** A request wherever a sentence begins with one. */
const MAKES = new Set("write rewrite compose reword rephrase shorten summarize summarise translate compare".split(" "));
/** These name things too ("Draft contract C-20: when does it end?"), so that they count only before a word that no name follows. */
const MAKES_OR_NAMES = new Set("draft prepare create propose suggest turn make".split(" "));
const BEFORE_A_THING = new Set("me us a an the my our this that it some one two three".split(" "));

/** What may stand before the word that says what to do. "I want to" and "we need to" tell of the member, and aren't among them. */
const AT_ITS_HEAD = new RegExp(
  `^(?:${[
    "(?:hi|hello|hey|good (?:morning|afternoon|evening))(?: (?:there|claude|civicsmith|everyone|all))?",
    "please",
    "(?:can|could|would|will) you",
    "(?:i|we)(?:(?: would|'d)? like| want| need) you to",
    "help (?:me|us)(?: to)?",
    ...["now", "then", "and", "also"],
  ].join("|")})(?![\\p{L}\\p{N}'-])[\\s,]*`,
  "iu",
);
/** Words in quotation marks are somebody else's. */
const QUOTED = /"[^"]*"|“[^”]*”|«[^»]*»|‘[^’]*’(?!\p{L})/gu;
/** A word is whole with its hyphen and apostrophe: "write-offs" is no "write". */
const WORD = /^[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/u;

function beginsAsRequest(sentence: string): boolean {
  let text = sentence.replace(/^[^\p{L}\p{N}]+/u, "");
  for (let left = ""; left !== text; ) {
    left = text;
    text = text.replace(AT_ITS_HEAD, "");
  }
  const [first = ""] = WORD.exec(text) ?? [];
  const [next = ""] = WORD.exec(text.slice(first.length).trimStart()) ?? [];
  const verb = first.toLowerCase();
  return MAKES.has(verb) || (MAKES_OR_NAMES.has(verb) && BEFORE_A_THING.has(next.toLowerCase()));
}

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const isRequest = (words: string): boolean =>
  words
    .replace(QUOTED, " ")
    .split(/\n|(?<=[.!?;:])\s/u)
    .some((sentence) => beginsAsRequest(inLine(sentence).replaceAll("’", "'")));
