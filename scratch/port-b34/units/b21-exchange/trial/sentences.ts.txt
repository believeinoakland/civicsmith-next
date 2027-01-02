// A text's sentences, each with a number, so that an AI points at one and the program sets its words. A sentence is a run of
// the text as it stands: it ends at its stop, at the next item of a list, at an empty line, and at a heading's end.

export type Sentence = { readonly at: string; readonly text: string };

const SHORT =
  /(?:^|[\s("'[.])(?:No|Nos|Mr|Mrs|Ms|Dr|St|Sec|Secs|Ord|Res|Art|Ch|Inc|Co|Corp|Ltd|vs|e\.g|i\.e|cf|al|approx|\p{Lu})\.$/u;
/** What an item of a list begins with. */
const ITEM = /^\s*(?:\(?(?:\p{L}|\d{1,2}|[ivx]{1,4})[.)]|[•*▪‣])\s+\S/u;
const ITEM_ALONE = /^\s*(?:\(?(?:\p{L}|\d{1,2}|[ivx]{1,4})[.)]|[•*▪‣])$/u;
const NEW = /^\s*["'“‘([]*[\p{Lu}\p{N}$]/u;

/** The places in a text where a sentence ends. */
function endsIn(text: string): readonly number[] {
  const ends: number[] = [];
  const lines: { readonly from: number; readonly to: number; readonly words: string }[] = [];
  for (let from = 0; from <= text.length; ) {
    const end = text.indexOf("\n", from);
    const to = end < 0 ? text.length : end;
    lines.push({ from, to, words: text.slice(from, to) });
    from = to + 1;
  }
  // A line that is filled runs on into the next.
  const filled = Math.max(...lines.map(({ words }) => words.trim().length)) * 0.75;
  for (const [n, { from, words }] of lines.entries()) {
    const before = lines[n - 1];
    if (before === undefined) continue;
    // An item that goes on with its lead's own sentence: "only after", "i. the contract is signed and", "ii. ...".
    const runsOn = /^\s*\S+\s+\p{Ll}/u.test(words) && !/(?:[.!?:;]|[;,] (?:and|or))$/.test(before.words.trim());
    const isHeading =
      before.words.trim().length < filled &&
      NEW.test(words) &&
      !/^\s*\(/.test(words) &&
      !/[,\-–(]$/.test(before.words.trim());
    if (words.trim() === "" || before.words.trim() === "" || (ITEM.test(words) && !runsOn) || isHeading)
      ends.push(from);
  }
  for (const { index, 0: stop } of text.matchAll(/[.!?]["'”’)\]]*(?=\s)/g)) {
    const end = index + stop.length;
    if (!NEW.test(text.slice(end)) || SHORT.test(text.slice(Math.max(0, index - 12), index + 1))) continue;
    const begun = Math.max(0, ...ends.filter((one) => one <= index));
    // The number of an item is no sentence.
    if (ITEM_ALONE.test(text.slice(begun, end))) continue;
    ends.push(end);
    ends.sort((a, b) => a - b);
  }
  return [...new Set([...ends, text.length])].sort((a, b) => a - b);
}

/** A source's sentences, numbered `V4.1`, `V4.2` and on, each just as it stands there. */
export function sentencesOf(id: string, text: string): readonly Sentence[] {
  let from = 0;
  const found: string[] = [];
  for (const end of endsIn(text)) {
    const words = text.slice(from, end).trim();
    if (words !== "") found.push(words);
    from = end;
  }
  return found.map((words, at) => ({ at: `${id}.${at + 1}`, text: words }));
}

/** A sentence on one line. */
export const inLine = (text: string): string => text.replace(/\s+/g, " ").trim();
/** Sentences as an AI is shown them. */
export const shownAs = (sentences: readonly Sentence[]): string =>
  sentences.map(({ at, text }) => `${at} ${inLine(text)}`).join("\n");
/** The sentence that leads into the list in which one stands, as "The limit doesn't apply to:", or `null`. */
export function leadOf(sentences: readonly Sentence[], at: string): Sentence | null {
  const place = sentences.findIndex((one) => one.at === at);
  if (place < 0 || !ITEM.test(sentences[place]?.text ?? "")) return null;
  for (let n = place - 1; n >= 0; n--) {
    const one = sentences[n] as Sentence;
    if (one.text.endsWith(":")) return one;
    if (!ITEM.test(one.text)) return null;
  }
  return null;
}
