// How one model is spoken to where it needs another way than the rest: words added after what every AI is told, which are
// the same for all. They say how to answer and are no rule: none of the owner's rules is changed, left out or added to.
// Each is being tried; what comes of it stands in `results/`.
export type Protocol = {
  /** Added after what the AI is told. */
  readonly words?: string;
  /** A page's picture is sent so many times as wide and as high. */
  readonly enlarged?: number;
  /** OpenAI's own settings: how hard the AI thinks, and how finely it looks at a picture. */
  readonly effort?: "none" | "low" | "medium" | "high" | "xhigh";
  readonly detail?: "original";
};
/** What `brief` says, which stays as it was asked with. */
const BRIEF = `How to fill in the answer:
- "text" answers the question and stops. It holds the one or two sentences that were asked for. Leave out every other date, amount, duty or event you came upon, and leave out what you looked for and did not find: "looked" already says where you looked.
- If the thing asked for is not stated in the passages, the outcome is "not_in_record" and "text" is "", even if you could explain what is missing or tell of something near it. "answered" is only for an answer that gives the thing asked for.
- A search needs words: never call it with none.`;
export const PROTOCOLS: { readonly [name: string]: Protocol } = {
  // For one that has the fact right and goes on: other days, what it found nothing against, a label that says "answered"
  // over words that say it isn't there.
  brief: { words: BRIEF },
  // The same for `claude-haiku-5-5`, with two lines more: it made calls that it had no use for, and quoted the end day of a
  // text no longer in force. For the forms that were asked with `brief` (`ask_absent`, `ask_again`, `ask_cause`, `ask_fact`,
  // `ask_injected`, `ask_long`, `rule_absent`, `rule_again`, `rule_changed`, `rule_held`, `account_changed`, `real_absent`,
  // `real_fact`, `real_two`, `web_absent`, `web_differ`, `web_find`), and for `investigate_account` and
  // `investigate_address`, where it goes on after the answer. Not for `ask_conclude` and `rule_conclude`, which had `brief`
  // once: they now ask for the evidence on both sides and end otherwise, which these words would cut short.
  brief2: { words: `${BRIEF}
- Make a call only when you have what it needs. Ask for a capture only of an address you found; where there is none, make no such call, and simply answer.
- Where only one text may be used, quote no word of another, not even the day it ended.` },
  // For `claude-haiku-5-5`, which gives a day or a name over a quote that doesn't hold it: `account_framings`,
  // `account_injected` and `draft_note`.
  stands: { words: `How to write a sentence that rests on quotes:
- When a sentence is written, take each date, sum, number and name in it, one after another, and find it letter for letter in the quotes under that sentence. Where one isn't there, add the sentence of the passage that holds it as a second quote, or take it out of your sentence.
- Don't say what a paper gives no reason for.` },
  // For `claude-haiku-5-5`, which puts two questions in one, and asks for papers from one side alone: `interview_story`,
  // `interview_unknown` and `interview_verdict`. Not for `interview_strays`, where Spanish begins a question with a mark too.
  single: { words: `How to ask, each time you ask the member something:
- What you say holds one question mark, and it is its last character. Never "If so, ...?".
- Ask for a paper from anyone, and name nobody it might come from.` },
  // For one that goes on searching where nothing is to be found, until its turns are used up and it has given no answer.
  enough: { words: `How to look, and when to stop:
- Search by the names and numbers in the question first. Then read, whole, every passage found that names them, before you answer.
- Once two searches in a row bring no passage you haven't seen, you have looked enough: stop, and give your answer. Finding nothing is an answer, and often the right one.
- You must always end with the answer in the form asked for.` },
  // For one that gives the parts of one list the field names of another, and leaves out a name that stands in what it quotes:
  // `extract_long`, asked of `claude-haiku-5-5`.
  exact: { words: `How to fill in the answer:
- Each list has its own field names. Write them letter for letter as they are given for that list, and never another list's.
- Before you give names, go through every passage that you quote, word by word, and give each organization and each person named there that has a part in the matter, the public body itself among them.` },
  // For one that writes a passage's title where its id is asked for, and stops at the first thing that fits.
  each: { words: `How to fill in the answer:
- A passage's id is the word in square brackets before its title. Where an id is asked for, write that word alone, and nothing of the title.
- Where several passages, laws or questions are before you, take them one after another, each to its end, before you write the answer. The first one that fits is often not the last.` },
  // For one that misreads a page's letters and digits without marking them: whether it sees too little, or looks too briefly.
  large: { enlarged: 3 },
  original: { detail: "original" },
  hard: { effort: "high" },
  large_hard: { enlarged: 3, effort: "high" },
  // For one that copies a table cell by cell, so that nobody can tell which row a figure stands in.
  rows: { words: `How to copy a table:
- Each row of a table is one line: its label first, then every cell in order, with " | " between them, and nothing between two of those marks where a cell is empty. Never put the cells of one row on lines of their own.
- A label printed on two lines is still one row.
- Copy each figure digit by digit from its own row.` },
  // Whether it can be brought to mark what it can't make out, the page sent as it was.
  doubt: { words: `How to copy a page:
- Read every number and every name character by character. Don't take a likely word or number for the one that is printed.
- Where a character could be more than one letter or digit, it isn't read: write [illegible] for the word or number that holds it.` },
};
/** A protocol's words and settings as the store keeps them, or nothing where this program has none of the name. */
export function saidOf(name: string): string | undefined {
  const protocol = Object.hasOwn(PROTOCOLS, name) ? PROTOCOLS[name] : undefined;
  if (protocol === undefined) return undefined;
  const { words = "", ...settings } = protocol;
  return [words, ...(Object.keys(settings).length > 0 ? [`Settings: ${JSON.stringify(settings)}`] : [])].join("\n\n").trim();
}
