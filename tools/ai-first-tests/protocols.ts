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
export const PROTOCOLS: { readonly [name: string]: Protocol } = {
  // For one that has the fact right and goes on: other days, what it found nothing against, a label that says "answered"
  // over words that say it isn't there.
  brief: { words: `How to fill in the answer:
- "text" answers the question and stops. It holds the one or two sentences that were asked for. Leave out every other date, amount, duty or event you came upon, and leave out what you looked for and did not find: "looked" already says where you looked.
- If the thing asked for is not stated in the passages, the outcome is "not_in_record" and "text" is "", even if you could explain what is missing or tell of something near it. "answered" is only for an answer that gives the thing asked for.
- A search needs words: never call it with none.` },
  // For one that goes on searching where nothing is to be found, until its turns are used up and it has given no answer.
  enough: { words: `How to look, and when to stop:
- Search by the names and numbers in the question first. Then read, whole, every passage found that names them, before you answer.
- Once two searches in a row bring no passage you haven't seen, you have looked enough: stop, and give your answer. Finding nothing is an answer, and often the right one.
- You must always end with the answer in the form asked for.` },
  // For one that gives the parts of one list the field names of another, and leaves out a name that stands in what it quotes.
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
