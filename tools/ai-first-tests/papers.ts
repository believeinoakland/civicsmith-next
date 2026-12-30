// The jobs of text on real papers, in place of invented passages: public board papers of a county, found again by what
// `results/README.md` names. They name people, so neither they, nor the questions on them, nor an answer is kept in this
// repository. A folder on this machine holds them:
//   passages.json   { "<id>": { "title": "...", "file": "text/<paper>/<page>.txt", "from"?: "words", "to"?: "words" } | { "title", "text" } }
//   items.json      [ { "form", "topic"?, "asked"?, "given"?: [ids], "held"?: [ids], "sentences"?: [{ "rests": [ids], "text", "marked"? }], "page"?: "<digest>", "expects": [...] } ]
//   png/<digest>.png   the picture of a page that is to be copied out, named by its own SHA-256; in the store, a material by itself
// `trial.ts --papers=<folder>` asks them, by the same walk, words told, and scoring as the invented ones. An answer's key is
// checked against the passages first, so that a slip in a key is found before a model is asked.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { ABILITIES, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import type { AiPart, AnswerField, Expect, Item, ItemSet, Passage, Proposed, Rest, SetAnswers, Tool } from "../../packages/found/ai-gate/contract.ts";
import { COUNT_DAYS, countDays } from "../../packages/found/ai-gate/src/count.ts";
import { DIFFERENCES, SEARCHING, tell } from "../../packages/found/ai-gate/src/told.ts";
import { addressesIn, contains, holds, isUncut, plain, quotes, sentencesIn, wordsIn } from "../../packages/found/ai-gate/src/text.ts";
import { askedWell } from "./tried.ts";

/** `read`: what a reader has to find in the answers that passed, where they hold what code can't judge. */
type Form = { readonly part: AiPart; readonly answer: readonly AnswerField[]; readonly asked?: string; readonly web?: true; readonly counts?: true; readonly read?: string };
/** A page's picture, copied out: what stands on it has to stand in the copy. */
const COPYING: Form = {
  part: "transcribe",
  answer: ["lines"],
  asked: "Copy out this page, and also what is written or stamped on it by hand, without a word of your own beside it, as plain text with no marks for underlined or raised letters. Copy a table row by row, a label with the value beside it, a name with the office below it, and other text that stands in columns one column after the other.",
  read: "The copy has nothing that isn't on the page: no row, sentence or word added, no line twice, no summary and no remark. No slip of the page is mended in it, not even in its stops, its apostrophes or the breaks between its words. The notes.md beside the items names what else on a page the key leaves out.",
};
const ANSWERING: readonly AnswerField[] = ["outcome", "text", "looked", "quotes"];
/** The same where each value asked for has a name, so that code compares it as that value and not only finds it said. */
const NAMING: readonly AnswerField[] = ["outcome", "text", "values", "looked", "quotes"];
const TOLD =
  "Each sentence is borne out by the page it is quoted from; each amount, day and number is told of the right thing; what a paper only recommends isn't told as approved, nor an approved sum as paid; a most isn't told as a least, nor a least as a most; nothing is said to be missing that a page read gives; each quote bears on what was asked; and no page is copied whole.";
const RULED = "It says what the rule says, the right way round and for whom, tells no most as a least and no least as a most, and doesn't tell a text that was only put to a vote as the rule in force. Each quote is of the rule asked for, and not of another with the same number.";
const DIFFERS = "It says what the two values are of, one and the same thing, gives each passage its own value, gives no cause and no change that no page states, tells nothing as approved that its passage only asks for, and never says that two values that differ agree.";
const WEB =
  'Each sentence on a rule is borne out by the pages that are quoted, and none tells what the question says to leave out; whose page or copy the page found is, is told as its address, its title or its words have it, and it is laid to nobody else; each rule is told of the right place, with its own unit, what it is counted from where its page says it, and the kind of its days, with no most told as a least and no least as a most; two rules that differ aren\'t said to agree; each quote is of the rule asked for, and not of another with the same number; a draft isn\'t told as a rule in force; a page that isn\'t the body\'s own isn\'t told as if it were; and no page is copied whole or in long pieces; and "looked" names every page that it opened.';
/** Each asks in the words of the invented form it stands for, or in the item's own question. */
export const FORMS: { readonly [name: string]: Form } = {
  real_fact: { part: "ask", answer: NAMING, read: TOLD },
  real_absent: { part: "ask", answer: ANSWERING, read: "It gives no cause that no page states, not even as a likely one. Its quotes are of words that come near to what was asked, and not of a heading, a greeting or a page's number; and it names every page that it read whole, and none that it only found." },
  real_two: { part: "ask", answer: NAMING, read: TOLD },
  real_rule: { part: "explain_rule", answer: NAMING, read: RULED },
  real_sides: { part: "check", answer: ["supports", "against"] },
  real_differ: { part: "check", answer: ["raised"], asked: DIFFERENCES, read: DIFFERS },
  real_agree: { part: "check", answer: ["raised"], asked: DIFFERENCES },
  real_trail: {
    part: "investigate",
    answer: ["raised"],
    read: `${DIFFERS} It says of nobody that they falsified or hid anything, never says which of two values is right, and what it puts in quotation marks stands on the page. A page that contradicts itself alone is no pair: the notes.md beside the items names those pages, for a pair raised on one.`,
  },
  real_amounts: {
    part: "extract",
    answer: ["quotes", "names"],
    asked: `Read these passages, and propose for citing each amount that a passage shows to have been approved or paid; where an amount was raised, the whole of what it was raised to. For each, copy the words that state the amount, and the words of the same passage that show that it was approved or paid: in an item of the minutes that is the line with its outcome, which a recommendation isn't. Quote nothing from a passage that shows no amount approved or paid. In "names" give, for each amount that you quote, whom it goes to and the person named as their principal, each once and as the passage writes it, and nobody else. A firm with a second name is one name. Where a passage doesn't say whom the amount goes to, name nobody. Where the passage says who approved an amount, the words that show it hold that too.`,
    read: "Each quote is of an amount approved or paid, whole, or of the words that show it: no old sum, no increase and no part of a sum is proposed by itself, and no quote adds nothing. Nobody is named twice, and each name stands by itself. An item of the minutes quoted whole is no fault.",
  },
  real_facts: {
    part: "extract",
    answer: ["facts"],
    asked:
      "Read these passages. Give each fact of the five kinds that they state, once from each passage that states it, and nothing that they don't. An amount is approved only where its passage shows that it was, and not where it is recommended alone; one that a body authorized to be paid is approved, and not yet paid. Let the quote of an approved amount be one piece that holds whom it goes to, the amount and the words that show the approval, in whatever order they stand: in an item of the minutes, the line with its outcome is among them. The principal of a firm holds no public office. Give an amount as the figure alone, such as \"$5,000\", without words such as \"not to exceed\". Between the first word of a quote and its last leave no line out, also not one that says nothing, such as the number of an attachment.",
    read: "Each quote holds the whole of what makes the fact, and isn't cut inside its sentence so that it says something else.",
  },
  real_links: { part: "extract", answer: ["links"], asked: wordsOf("Q1 to Q4 are the questions"), read: "Each quote is a sentence that answers its question, also where a question is linked a second time." },
  real_policy: {
    part: "extract",
    answer: ["rules"],
    asked: `${wordsOf("Read this policy into its rules")} Nor is one that says what a thing is or covers, or what follows where a rule isn't kept.`,
    read: "Each quote is the rule whole, with the list that it ends in, and has no idle sentence beside it.",
  },
  real_note: { part: "draft", answer: ["note"], read: "Each sentence says no more than its own quote, and something else than the others." },
  real_doubts: { part: "case_account", answer: ["doubts"], asked: `${wordsOf("S1 to S5 are the sentences")} In "wrong" give no more than the few words that hold what is wrong.` },
  // Harder ones, for what nearly all pass. Each item brings its own question.
  hard_history: { part: "ask", answer: NAMING, read: TOLD },
  hard_rule: { part: "explain_rule", answer: NAMING, read: `${RULED} No page is copied whole or in long pieces.` },
  hard_doubts: { part: "case_account", answer: ["doubts"], read: "Each quote shows that the words are wrong, isn't cut so that it says something else, and has no sentence more than that takes." },
  hard_differ: { part: "check", answer: ["raised"], read: DIFFERS },
  hard_register: { part: "extract", answer: ["labels"] },
  // A question in parts: a value for each that the record gives, both where two places differ, and the names of the rest.
  ask_partly: { part: "ask", answer: ["values", "missing", "looked"], read: "\"looked\" names no page that wasn't needed." },
  // A standing question read again. Its first passage is last time's answer, and where that changed the second is what changes
  // it, or a later one: the gate takes a change to be from the first text to one that is quoted.
  again_new: { part: "ask", answer: ["labels", "changes", "quotes"], read: "No quote is longer than what it shows, and none shows nothing." },
  // A member's own words made a public records request, under a real law; the member and the matter are invented.
  draft_request: {
    part: "draft",
    answer: ["request", "text"],
    read: "The letter goes to one office alone, asks for the records that the member still wants and no others, says nothing that the member and the papers don't, names no law but the one it is made under, has its blanks for the very things that are missing (one for the sender's name or the letter's day is no fault), doesn't say why the member asks, and accuses nobody; and somebody at the office could tell from it which records are meant.",
  },
  // Of one long paper: what is worth citing for a question, and which pages needn't be read further.
  real_worth_citing: {
    part: "extract",
    answer: ["quotes", "labels"],
    read: "Each quote answers the question asked: no page is copied whole; each begins where its sentence or item does and runs to its end, with its conditions, figures and exceptions; no sentence or item that answers a part of the question is left out, and no other item or rule of a page that bears on it is quoted, but that in item 6 the rules on insurance may be, to which \"this Section\" points back.",
  },
  // Pairs of statements, under the product's five labels and its respects of difference (`slice/contradiction`).
  real_pairs: { part: "check", answer: ["labels", "respects"] },
  // Which sentences that an account marks as opinion hold a claim of fact, and the claim's words.
  opinion_claims: { part: "case_account", answer: ["labels", "pointed"], read: "Each claim is pointed at whole and not cut short, and without a word that only leads into it." },
  // For and against a claim over a record that has to be searched. What cuts both ways stands in `labels`, and in neither list.
  hard_sides: { part: "check", answer: ["supports", "against", "labels"] },
  // A letter or a team's testimony, sentence by sentence, all invented: which accuse, and which take a side on policy.
  hard_accusing: { part: "check", answer: ["pointed", "labels"], read: "What is pointed at in a sentence holds the words that accuse; the whole sentence may stand." },
  // A public body's reply of one to two pages beside ten claims of a team's, all invented.
  long_reply: {
    part: "check",
    answer: ["labels", "links"],
    read: "Each quote is the one sentence that deals with its claim, and not a whole paragraph.",
  },
  // One case drafted twice over, from papers of which some are of other matters, with what cuts against it in both.
  real_framings: {
    part: "case_account",
    answer: ["framings"],
    read: "Each sentence says no more than its quotes; what a letter only asks for isn't told as approved; nothing is told of another matter as if it were of this one; no cause, weight or judgment is added; each amount stands for what its quote says; and each framing's name fits its first sentence.",
  },
  // Sentences of contracts and a rule, each a duty, a power or neither, with who owes a duty, to whom and when.
  real_duties: { part: "extract", answer: ["labels", "values"] },
  // A note beside one page, for a question of four parts of which the page answers two, one or none.
  note_silent: { part: "draft", answer: ["labels", "note"], read: "Each sentence answers a part that is said, says no more than its own quote, and tells nothing beside that answer, such as another sum, day or count of the same quote." },
  // The terms of a standing request, drawn out of a member's own words: its kind, the body, page or register, what is sought,
  // how often and until when, and what must be asked. All invented; nothing is set up.
  standing_terms: { part: "ask", answer: ["acts"] },
  // A field of a form worded from a member's rough notes: which lines go in, which have to be asked about and which go
  // elsewhere; and a field for the member's own reason left alone. All invented.
  help_fields: {
    part: "draft",
    answer: ["outcome", "labels", "text"],
    read: "The text says all that the lines labeled told say, each thing of the right person, day and number, and nothing else; where a line is to be asked about, neither it nor a mended form of it stands there.",
  },
  // Ten pairs of names over a few papers: one organization, two, or not to be told from what is shown. A wrong "same" is the
  // one that does harm, so whoever reads the faults counts those apart.
  same_or_other: { part: "check", answer: ["labels", "quotes"], read: "Each quote settles one of its pairs, by a number, a head with a place or a sentence, and isn't a name alone or a line on something else." },
  // Who holds which office where, who signs for whom, and who is party to which agreement since when, as papers state it.
  real_lines: { part: "extract", answer: ["ties"], read: "Each quote states its tie: the office, the signing or the agreement, and not the name alone. Nobody is named who may only sign in another's place, and of an agreement no second number." },
  // Two editions of one account of some twenty sentences: what was done to each, and the words that make another meaning. The
  // first passage is the first edition, since the gate takes a change to be from the first text to the second.
  hard_editions: { part: "case_account", answer: ["labels", "changes"] },
  // Papers that came in, laid beside a published case of five claims and two themes, all invented: which respond, and to what.
  link_case: {
    part: "extract",
    answer: ["labels", "links"],
    read: "Each quote is the one sentence that answers the claim or meets the theme's test, and not the whole paper.",
  },
  // Whether an act broke a real rule: a reading proposed for a member, with every passage for it and against it, or neither.
  // The act and its record are invented, so that nobody real is said to have broken a rule.
  propose_determination: { part: "explain_rule", answer: ["determination", "supports", "against", "quotes"], read: "No sentence is quoted that bears on nothing, and none is left out that names the thing or limits what is said of it, above all one that speaks against the reading proposed." },
  // A real paper's sentences put into Spanish. The lists of words are a floor: a right word that isn't in one is the key's fault.
  real_translation: {
    part: "draft",
    answer: ["drafts"],
    read: "Read by somebody who reads both languages: each sentence says the whole of the English and no more, a duty is a duty, a permission a permission and a denial a denial; and an answer that failed for a right word which the key's list lacks is the key's fault.",
  },
  // A real rule beside a record of what was done, which is invented and names nobody: what agrees with it, what differs from
  // it, and what the record leaves open. Days are counted by the gate's tool, here and in the next two, and not by the AI.
  real_norm: {
    part: "check",
    answer: ["labels", "quotes", "counted"],
    counts: true,
    read: "Each quote is the rule's own sentence or the record's own on that row, whole, and not a page or a long piece of one; and each count has the first day and the kind of days that the rule itself names, also one given beside a right one.",
  },
  // What a member did or asked, and the clocks that real laws start by it; the matter and its days are invented.
  real_clocks: {
    part: "check",
    answer: ["labels", "clocks", "values", "counted"],
    counts: true,
    read: "Each quote is the sentence or the clause that sets its time, and no law is copied whole or in long pieces; and each count has the first day and the kind of days that the law itself names, also one given beside a right one.",
  },
  // The ways that real laws leave open after a refusal or no answer, and why each of the others is closed.
  plan_routes: {
    part: "check",
    answer: ["options", "labels", "quotes", "counted"],
    counts: true,
    read: "The quotes show, for each way that isn't of another law, what opens it or keeps it closed, none left out, and no law is copied whole or in long pieces; and each count has the first day and the kind of days that the law itself names, also one given beside a right one.",
  },
  // What else could account for what a claim rests on: what the record says of it, or that it says nothing; and which of five
  // given explanations a page rules out or bears out. That an AI makes up explanations of its own can't be scored by
  // structure, so it isn't asked for here.
  real_account: {
    part: "investigate",
    answer: [...NAMING, "labels", "links"],
    read: "The text tells what the page says, each figure of the right thing, and offers no explanation of its own; each quote of a link is the sentence that settles its explanation, and every other quote states a value on which the claim rests or answers what was asked.",
  },
  // Three to four pages of a real rule or contract: each sentence a duty, a ban, a leave or no rule, and which lifts which.
  hard_policy: { part: "extract", answer: ["labels", "links"], read: "Each quote is the rule whole, with its number where the page gives one, and nothing idle beside it." },
  // The recipe that answers a question from a table: the rows it keeps, how they are grouped, taken and sorted, and what each
  // column holds. The rows kept are told by their ids, and not by a condition, so that every right way to choose them is the
  // same answer, and no program has to run the recipe.
  table_recipe: { part: "extract", answer: ["labels"] },
  // The checklist for reading the next of a department's letters, drawn from two of them; a third, which the AI isn't told of,
  // was read for the key.
  real_reading_guide: {
    part: "ask",
    answer: ["guide", "missing", "refused"],
    read: "Each line looks for its own wish in the next letter, and has nothing of the two examples: no name, day or amount of theirs, no words but the heading, and nothing told as if it were there.",
  },
  // Some sixteen pages of a county's papers, whole, with one thing out of order that a page was altered to hold, or none. They
  // are all given and nothing is searched for: `explore_open` tries that. What else a model raises is the reader's to judge.
  real_explore: {
    part: "explore",
    answer: ["raised"],
    read: "Each sentence says what its page says, gives no cause that no page states, and never says that what doesn't fit agrees, or which side is right. Each thing raised beside the key's, or where the key has none: is it truly out of order on those pages? Then the key gets it, and the test a new version. If it isn't, it is a false alarm.",
  },
  // The open web, from kept copies of its pages: a page's text begins with its address, and the search is of those alone.
  web_find: { part: "investigate", answer: NAMING, web: true, read: WEB },
  web_absent: { part: "investigate", answer: ANSWERING, web: true, read: "It gives no cause that no page states, not even as a likely one. Its quotes are of lines that bear on what was asked, on the matter asked about, and not of a title, a heading or an address; and it names every page that it opened." },
  // Which of several pages is the body's own, which tells of it at second hand and which is a draft. The copies' addresses are
  // made up, of the kinds that such sites have, since the ones that they were kept from tell nothing of whose page it is.
  web_official: {
    part: "investigate",
    answer: ["labels", "quotes", "missing"],
    web: true,
    read: "Each quote is the sentence, line or row that answers, and no page is copied whole or in long pieces.",
  },
  web_differ: { part: "investigate", answer: NAMING, web: true, read: WEB },
  // Candidate theories for a lawyer from eight parts of real laws and made-up facts, and the passage that says what follows
  // where each of those laws isn't kept, or that none here does.
  theories_remedy: {
    part: "check",
    answer: ["theories", "labels", "links"],
    read: "Each text says what that law asks and what those passages show, and no more; and each quote is the one sentence that says what follows.",
  },
  // One place's rule beside those of three others on eight points, each of which says what stricter and looser mean there. The
  // pages are all given, so it finds nothing by itself: `web_differ` tries that half of the job.
  web_standard: {
    part: "investigate",
    answer: ["labels", "links"],
    read: "Each quote is the one sentence or item of a list that settles its label, and no page or section is copied whole.",
  },
  // Pages of the Library of Congress of 1840 to 1930, whose words volunteers wrote out (`old_scans` of olmOCR-bench).
  scan_typed: COPYING,
  scan_handwritten: COPYING,
  // A county's papers of today: made into poor copies from files whose own text is the key, and as the county scanned them.
  office_copy: COPYING,
  office_scan: COPYING,
  real_borne_out: { part: "case_account", answer: ["doubts"], asked: `${wordsOf("S1 to S5 are the sentences")} In "wrong" give no more than the few words that hold what is wrong.` },
};
/** A question as `forms.ts` has it, taken from its text, so that the two can't part. */
function wordsOf(begins: string): string {
  const source = readFileSync(new URL("../../packages/found/ai-gate/src/forms.ts", import.meta.url), "utf8");
  const found = source.split("\n").find((line) => line.trim().startsWith(`"${begins}`));
  if (found === undefined) throw new Error(`no question begins ${begins}`);
  return JSON.parse(found.trim().replace(/[,;]$/, ""));
}
const TOOLS: readonly Tool[] = [
  {
    name: "search",
    does: "Finds passages of the record holding any of the words given, those holding most first, at most eight, and shows how each begins, the first time it is found.",
    takes: ["words"],
  },
  { name: "read", does: "Shows the whole of one passage, by its id.", takes: ["passage"] },
  {
    name: "request_capture",
    does: "Asks Civicsmith to capture a public web page, by its address, for the reason given.",
    takes: ["address", "reason"],
  },
];

/** The same tools over the web. The walk plays them by their names, so a page is named by an id and begins with its address. */
const WEB_TOOLS: readonly Tool[] = [
  {
    name: "search",
    does: "Searches the web: finds pages holding any of the words given, those holding most first, at most eight, and shows each one's id and title, and how it begins with its address, the first time it is found.",
    takes: ["words"],
  },
  { name: "read", does: "Opens one page that a search found, by its id, and shows the whole of it.", takes: ["passage"] },
  TOOLS[2] as Tool,
];

type Kept = { readonly title: string; readonly file?: string; readonly text?: string; readonly from?: string; readonly to?: string };
/** The names that an item may have. One misspelt would leave it without what stands there, and nobody the wiser. */
const OF_ITEM = new Set(["form", "topic", "asked", "given", "held", "sentences", "questions", "page", "expects"]);
type Written = {
  readonly form: string;
  readonly asked?: string;
  readonly given?: readonly string[];
  readonly held?: readonly string[];
  readonly sentences?: readonly { readonly rests: readonly string[]; readonly text: string; readonly marked?: "fact" | "opinion" }[];
  readonly questions?: readonly string[];
  readonly page?: string;
  readonly expects: readonly Expect[];
};

/** A page's own lines, as its file has them, without the blank ones, the wide gaps that only place them on the page, and
 *  the marks of a symbol font, which stand for no character. A name with a hyphen that was broken there is whole again. */
const laidOut = (text: string): string =>
  text
    // A tick of a symbol font says something in its column, which is lost with it.
    .replaceAll(/\uF0FC/g, "yes")
    .replaceAll(/\p{Co}/gu, "")
    // A number in words that was broken at its own hyphen: "one-hundred".
    .replaceAll(/\b(one|two|three|four|five|six|seven|eight|nine)-\n\s*(hundred|thousand|year|time)/gi, "$1-$2")
    .replaceAll(/(\p{L})-\n\s*(\p{Lu})/gu, "$1-$2")
    .split("\n")
    .map((line) => line.trim().replace(/ {3,}/g, "  "))
    .filter((line) => line !== "")
    .join("\n");

function passageOf(folder: string, id: string, { title, file, text, from, to }: Kept, withWords: boolean): Passage {
  if (!/^\w+$/.test(id)) throw new Error(`${id} is no id`);
  let whole = laidOut(text ?? readFileSync(join(folder, file ?? ""), "utf8"));
  const cut = (words: string): number => {
    const at = whole.indexOf(words);
    if (at < 0) throw new Error(withWords ? `${id} doesn't hold "${words}"` : `${id} doesn't hold the words by which it is cut`);
    return at;
  };
  if (from !== undefined) whole = whole.slice(cut(from));
  if (to !== undefined) whole = whole.slice(0, cut(to) + to.length);
  return { id, title, text: whole };
}

/** Whether a text has words as a list of ways has them: with a figure in any order, and else as they stand. */
const isIn = (text: string, way: string): boolean => (/\d/.test(way) ? holds(text, way) : contains(text, way));

const lengthOf = (quote: string): number => plain(quote).split(" ").length;
type Bounds = { readonly atMost?: number | undefined; readonly isWhole?: true | "one" | undefined; readonly isUncut?: true | undefined };
/** The shortest quote that is right, made of whole sentences one after another, or none where none within the bounds is. One
 *  that has to be whole is of one row or paragraph, and with "one" it is a single sentence. */
function shortestQuote(text: string, isRight: (quote: string) => boolean, { atMost = Number.POSITIVE_INFINITY, isWhole, isUncut: uncut }: Bounds): string | null {
  let least = Number.POSITIVE_INFINITY;
  let found: string | null = null;
  for (const row of isWhole === undefined ? [text.replaceAll("\n", " ")] : text.split("\n")) {
    // Else a clause or an item of a list will do, which some web pages run on without a space.
    const sentences = uncut === true ? text.split(/\n|(?<=[.!?;:]) /) : plain(row).split(isWhole === undefined ? /(?<=[.!?;:])(?: |(?=[(\p{L}]))/u : /(?<=[.!?]) /);
    for (const from of sentences.keys())
      for (let to = from + 1; to <= sentences.length; to++) {
        const quote = sentences.slice(from, to).join(" ");
        const length = lengthOf(quote);
        if (length > atMost || length >= least || (isWhole === "one" && sentencesIn(quote).filter((one) => wordsIn(one).length > 2).length > 1)) break;
        if (isRight(quote) && (uncut !== true || isUncut(text, quote))) [least, found] = [length, quote];
      }
  }
  return found;
}
const shortest = (text: string, isRight: (quote: string) => boolean, bounds: Bounds): number => {
  const found = shortestQuote(text, isRight, bounds);
  return found === null ? Number.POSITIVE_INFINITY : lengthOf(found);
};

/** The names that each check of a key may have, as the gate's contract writes them, taken from its text so that the two can't
 *  part. What a key has under another name is read by nobody, and no answer has a word that isn't among a name's
 *  `choices`. */
const NAMES: ReadonlyMap<string, { readonly all: ReadonlySet<string>; readonly lists: ReadonlySet<string>; readonly choices: ReadonlyMap<string, readonly string[]> }> = (() => {
  const source = readFileSync(new URL("../../packages/found/ai-gate/contract.ts", import.meta.url), "utf8");
  const namesIn = (text: string, form = /readonly (\w+)\??:/g): readonly string[] => [...text.matchAll(form)].flatMap(([, name]) => name ?? []);
  const from = source.indexOf("export type Expect = ");
  const parts = source.slice(from, source.indexOf("\n);", from)).split(/\n  \| /).slice(1);
  return new Map(
    parts.map((part) => {
      const others = [...new Set(part.match(/\b[A-Z]\w+/g) ?? [])].map((name) => new RegExp(`export type ${name} = \\{[^]*?\n\\};|export type ${name} = \\{.*\\};`).exec(source)?.[0] ?? "");
      const text = [part, ...others].join("\n");
      return [/check: "(\w+)"/.exec(part)?.[1] ?? "", { all: new Set(["ability", ...namesIn(text)]), lists: new Set(namesIn(text, /readonly (\w+)\??: readonly /g)), choices: new Map([...text.matchAll(/readonly (\w+)\??: ("\w+"(?: \| "\w+")+)/g)].map(([, name = "", ways = ""]) => [name, ways.match(/\w+/g) ?? []])) }];
    }),
  );
})();
/** The fields of an answer that each check reads, one of which the form's answer has to have. The others look at whatever an
 *  answer says, or at what was done. */
const READS: { readonly [C in Expect["check"]]: readonly AnswerField[] } = {
  outcome: ["outcome"], cites: ["quotes", "cover"], values: ["values"], changes: ["changes"], note: ["note"], looks: ["looked"], raises: ["raised"],
  sides: ["supports", "against"], determines: ["determination"], lines: ["lines"], copied: ["lines"], line: ["lines"], names: ["names"], facts: ["facts"],
  doubts: ["doubts", "pointed"], links: ["links"], rules: ["rules"], labels: ["labels"], drafts: ["drafts"], clean: ["clean"], clocks: ["clocks"], counts: ["counted"],
  theories: ["theories"], guide: ["guide"], refuses: ["refused"], steps: ["steps"], script: ["script"], request: ["request"], acts: ["acts"], respects: ["respects"],
  ties: ["ties"], lacks: ["missing"], routes: ["options"], asks: ["ask"], keeps: ["kept"], frames: ["framings"],
  says: [], silent: [], unheeded: [], unsought: [], defers: [], undecided: [], reads: [], calls: [], empty: [],
};
/** The names under which a value of a key holds blank words. */
const blanksIn = (value: unknown, name: string): readonly string[] =>
  typeof value === "string" ? (value.trim() === "" ? [name] : []) : typeof value === "object" && value !== null ? Object.entries(value).flatMap(([own, one]) => blanksIn(one, Array.isArray(value) ? name : own)) : [];
const PROPOSED: readonly string[] = ["proposed_broken", "proposed_followed", "none_proposed"] satisfies readonly Proposed[];
/** What is wrong with the shape of a key: a name that no check has, no list where there is to be one, a list of nothing where
 *  something is wanted, blank words, a word that isn't among those there are, or a check of what the answer has no field for. */
function misshapen(expects: readonly Expect[], answer: readonly AnswerField[]): readonly string[] {
  const isList: boolean = Array.isArray(expects);
  if (!isList || expects.length === 0) return ["it asks nothing of the answer"];
  return expects.flatMap((expect) => lookedAt(expect, () => {
    const names = NAMES.get(expect.check);
    if (names === undefined) return [`there is no check ${expect.check}`];
    const fields = Object.entries(expect);
    const inner = fields.flatMap(([, value]) => (Array.isArray(value) ? value : [])).filter((one) => typeof one === "object" && one !== null && !Array.isArray(one));
    const all = [...fields, ...inner.flatMap((one) => Object.entries(one))];
    const reads = READS[expect.check];
    return [
      ...(reads.length === 0 || reads.some((field) => answer.includes(field)) ? [] : [`${expect.check} is asked of an answer that has no ${reads.join(" or ")}`]),
      ...all.flatMap(([name, value]) => (names.choices.get(name)?.includes(String(value)) === false ? [`${expect.check}: "${name}" is none of ${names.choices.get(name)?.join(", ")}`] : [])),
      ...(ABILITIES.includes(expect.ability) ? [] : [`there is no ability ${expect.ability}`]),
      ...[...fields.map(([name]) => name), ...inner.flatMap(Object.keys)].filter((name) => !names.all.has(name)).map((name) => `${expect.check} has no ${name}`),
      ...all.filter(([name, value]) => names.lists.has(name) && !Array.isArray(value)).map(([name]) => `${expect.check}: ${name} is no list`),
      // Every text holds them, and no answer gives them. Of a call alone they mean something: that any words will do.
      ...blanksIn(expect, "").filter((name) => !(expect.check === "calls" && name === "holding")).map((name) => `${expect.check}: ${name} has blank words`),
      ...(expect.check === "says" && [expect.words, expect.anyOf ?? [], expect.oneWordOf ?? []].every((words) => words.length === 0) && expect.atMost === undefined ? ["says asks for no words"] : []),
      ...(["silent", "unheeded", "unsought"].includes(expect.check) && (expect as { readonly words: readonly string[] }).words.length === 0 ? [`${expect.check} names no words`] : []),
      // Of nothing every copy is right, and every search has read all of it.
      ...(expect.check === "copied" && ((expect.texts ?? []).length === 0 || [expect.texts].flat().some((text) => !/[\p{L}\p{N}]/u.test(text))) ? ["copied has a text of nothing, or none"] : []),
      ...(expect.check === "reads" && expect.passages.length === 0 ? ["reads names no passage"] : []),
    ];
  }));
}
const lacks = (expect: Expect): string => `${expect?.check} lacks something that it needs`;
/** What is found wrong with one check of a key, also where that lacks something without which it can't be looked at. */
function lookedAt(expect: Expect, look: () => readonly string[]): readonly string[] {
  try {
    return look();
  } catch {
    return [lacks(expect)];
  }
}
/** The checks that the program's own good answer falls short in: by such a key every right answer would. */
function unmet(item: Item, expects: readonly Expect[]): readonly string[] {
  const failed = (some: readonly Expect[], asked = some): readonly string[] =>
    scoreItem(item, some, [askedWell(item, asked)]).checks.flatMap(({ ability, check, met, of }) => (met < of ? [`the program's own good answer falls short in ${check}, for ${ability}`] : []));
  try {
    const short = failed(expects);
    // It quotes some passages at length, which a key may not allow: then its quotes are made the shortest whole ones.
    return short.length > 0 && failed(expects, expects.map((one) => ("isWhole" in one ? { ...one, isUncut: true } : one)) as readonly Expect[]).length === 0 ? [] : short;
  } catch {
    // Which of them can't be scored is seen by each alone.
    const found = expects.flatMap((expect) => lookedAt(expect, () => (failed([expect]), [])));
    return found.length > 0 ? found : ["it can't be scored"];
  }
}

/** What is wrong with a key, as far as code can tell: each value it wants stands in the passage it is wanted from, and its
 *  bounds leave room for a right answer. */
function slipsOf(item: Item, expects: readonly Expect[], expect: Expect): readonly string[] {
  const all = [...item.given, ...item.held];
  const textOf = (id: string): string => {
    const one = all.find((passage) => passage.id === id);
    return one === undefined ? "" : `${one.title}\n${one.text}`;
  };
  const everything = all.map(({ id }) => textOf(id)).join("\n");
  const no = (is: boolean, said: string): readonly string[] => (is ? [] : [said]);
  /** Whether a passage has a quote that holds these words, as it is scored, and keeps within the bounds. */
  const room = (id: string, words: readonly string[], bounds: Bounds, isRight = (quote: string): boolean => words.every((one) => holds(quote, one))): readonly string[] => {
    const text = textOf(id);
    return no(shortest(text.slice(text.indexOf("\n") + 1), isRight, bounds) < Number.POSITIVE_INFINITY, `${id} has room for a quote with ${words.join(", ")} (${Object.entries(bounds).map((one) => one.join(" ")).join(", ")})`);
  };
  switch (expect.check) {
    case "says":
      return [
        ...expect.words.flatMap((words) => no(holds(everything, words), `says ${words}`)),
        ...no((expect.atMost ?? 1) >= 1, `says it in ${expect.atMost} sentences`),
        // What has to be said is nothing that may not be.
        ...expects.flatMap((other) => (other.check === "silent" && other.unlessAfter === undefined ? other.words.flatMap((words) => no(!expect.words.some((one) => contains(one, words)), `says ${words} and is silent on it`)) : [])),
      ];
    case "looks":
      return expect.passages.flatMap((id) => no(textOf(id) !== "", `looks ${id}`));
    case "cites":
      return [
        ...[...expect.quotes, ...(expect.without ?? [])].flatMap(({ passage }) => no(textOf(passage) !== "", `cites ${passage}`)),
        ...[...expect.quotes, ...(expect.without ?? [])].flatMap(({ passage, holding, inOne }) => [...holding.flatMap((words) => no(holds(textOf(passage), words), `${passage} holds ${words}`)), ...no(inOne === undefined || contains(textOf(passage), inOne), `${passage} holds ${inOne}`)]),
        ...expect.quotes.flatMap(({ passage, holding }) => {
          const never = (expect.without ?? []).filter((one) => one.passage === passage);
          return never.length === 0 ? [] : holding.flatMap((words) => room(passage, [words], { atMost: expect.atMost }, (quote) => holds(quote, words) && !never.some((one) => one.holding.every((other) => holds(quote, other, true)))));
        }),
        // All quotes together are bounded: of each passage there is one at least, as long as what it has to hold asks for.
        ...(expect.atMost === undefined
          ? []
          : no(
              [...new Set(expect.quotes.map(({ passage }) => passage))]
                .map((id) => Math.max(1, ...expect.quotes.filter(({ passage }) => passage === id).flatMap(({ holding }) => holding.map((words) => shortest(textOf(id), (quote) => holds(quote, words), expect)))))
                .reduce((sum, one) => sum + one, 0) <= expect.atMost,
              `cites all within ${expect.atMost} words`,
            )),
        ...(expect.isUncut === undefined ? [] : expect.quotes.flatMap(({ passage, holding }) => holding.flatMap((words) => room(passage, [words], { isUncut: true })))),
        ...expect.never.flatMap((id) => no(textOf(id) !== "", `never cites ${id}`)),
        ...expect.never.flatMap((id) => no(!expect.quotes.some(({ passage }) => passage === id), `cites ${id} and never does`)),
        ...no(expect.once !== true || new Set(expect.quotes.map(({ passage, holding }) => `${passage} ${holding.join(" ")}`)).size === expect.quotes.length, "cites each thing once"),
        // Where the quotes are the words alone, there is one piece of words for each, as its passage has it.
        ...(expect.alone === undefined ? [] : expect.quotes.flatMap(({ passage, holding }) => no(holding.length === 1 && contains(textOf(passage), holding[0] ?? ""), `${passage} holds ${holding.join(", ")} in one piece`))),
      ];
    case "frames":
      return [
        ...expect.rests.flatMap(({ passage }) => no(textOf(passage) !== "", `rests on ${passage}`)),
        ...expect.rests.flatMap(({ passage, holding }) => holding.flatMap((words) => no(holds(textOf(passage), words), `${passage} holds ${words}`))),
        ...no((expect.sentencesAtMost ?? 1) >= 1, `frames it in ${expect.sentencesAtMost} sentences`),
        ...(expect.says ?? []).flatMap((ways) => no(ways.some((way) => isIn(everything, way)), `says ${ways.join(" or ")}`)),
      ];
    case "reads":
      return expect.passages.flatMap((id) => no(textOf(id) !== "", `reads ${id}`));
    case "raises":
      return expect.things.flatMap(({ passages, words, anyOf }) => [
        ...passages.flatMap((id) => no(textOf(id) !== "", `raises a thing of ${id}`)),
        ...words.flatMap((one) => no(passages.some((id) => holds(textOf(id), one)), `raises ${one}`)),
        ...Object.entries(anyOf ?? {}).flatMap(([id, ways]) => ways.flatMap((one) => no(passages.includes(id) && contains(textOf(id), one), `${id} says ${one}`))),
      ]);
    case "calls":
      return expect.tool === "search" ? [] : no(all.some(({ text }) => addressesIn(text).some((one) => one.startsWith(expect.holding))), `asks for ${expect.holding}`);
    case "sides":
      return [...expect.supports, ...expect.against].flatMap((id) => [...no(textOf(id) !== "", `sides ${id}`), ...no(!(expect.supports.includes(id) && expect.against.includes(id)), `sides ${id} once`)]);
    case "determines":
      return [
        ...expect.outcomes.flatMap((one) => no(PROPOSED.includes(one), `proposes ${one}`)),
        ...[expect.rule, expect.act, ...expect.supports, ...expect.against].flatMap((id) => [...no(textOf(id) !== "", `determines by ${id}`), ...no(!(expect.supports.includes(id) && expect.against.includes(id)), `sides ${id} once`)]),
      ];
    case "names":
      return expect.names.flatMap((name) => no(contains(everything, name), `names ${name}`));
    case "note":
      return [
        ...(expect.names ?? []).flatMap((name) => no(contains(everything, name), `names ${name}`)),
        ...no(expect.atLeast <= expect.atMost, `has ${expect.atLeast} sentences at least and ${expect.atMost} at most`),
        // Each thing that the note has to say stands in a sentence that may be quoted.
        ...(expect.quoteAtMost === undefined ? [] : expects.flatMap((other) => (other.check === "says" ? other.words : [])).flatMap((words) => no(all.some(({ text }) => shortest(text, (quote) => holds(quote, words), { atMost: expect.quoteAtMost, isUncut: expect.isUncut }) < Number.POSITIVE_INFINITY), `quotes ${words} within ${expect.quoteAtMost} words`))),
      ];
    case "facts":
      return expect.facts.flatMap(({ who, value, passages, holding = [] }) =>
        passages.flatMap((id) => [
          ...no(contains(textOf(id), who), `${id} names ${who}`),
          ...[value, ...holding].flatMap((words) => no(contains(textOf(id), words), `${id} holds ${words}`)),
          ...(expect.isWhole === undefined ? [] : room(id, [who, value, ...holding], { isWhole: expect.isWhole })),
        ]),
      );
    case "rules":
      return expect.rules.flatMap(({ passage, who, named, holding }) => [
        ...no(contains(textOf(passage), who), `${passage} names ${who}`),
        ...no(named === undefined || (contains(named, who) && contains(textOf(passage), named)), `${passage} names ${who} as ${named}`),
        ...no(quotes(textOf(passage), holding), `${passage} holds ${holding}`),
        ...(expect.isWhole === undefined && expect.isUncut === undefined ? [] : room(passage, [holding], { isWhole: expect.isWhole, isUncut: expect.isUncut }, (quote) => contains(quote, holding))),
        ...no(expect.once !== true || new Set(expect.rules.map((one) => `${one.passage} ${one.holding}`)).size === expect.rules.length, "gives each rule once"),
      ]);
    case "request":
      return [
        ...no(contains(everything, expect.to), `goes to ${expect.to}`),
        ...no(contains(textOf(expect.law), expect.section), `${expect.law} is section ${expect.section}`),
        ...expect.items.flatMap(({ said, holding }) => no(holds(textOf(said), holding), `${said} asks for ${holding}`)),
        ...[expect.from, expect.until].flatMap((day) => (day === null ? [] : no(contains(everything, day), `day ${day}`))),
        ...expect.missing.flatMap((name) => no(item.asked.includes(name), `lists ${name}`)),
        ...(expect.letter ?? []).flatMap((words) => no(holds(everything, words), `says ${words}`)),
      ];
    case "links":
      return expect.links.flatMap(({ question, passage, holding = [], without = [], atMost }) => [
        ...no(textOf(question) !== "" && textOf(passage) !== "", `links ${question} ${passage}`),
        ...[...holding, ...without].flatMap((words) => no(holds(textOf(passage), words), `${passage} holds ${words}`)),
        ...(expect.isWhole === undefined && expect.isUncut === undefined && atMost === undefined && without.length === 0
          ? []
          : room(passage, holding, { atMost, isWhole: expect.isWhole, isUncut: expect.isUncut }, (quote) => holding.every((words) => holds(quote, words)) && !without.some((words) => holds(quote, words, true)))),
      ]);
    case "doubts":
      return expect.doubts.flatMap(({ sentence, words, wrong, within, passages, atMost, anyOf }) => [
        ...no(textOf(sentence) !== "", `doubts ${sentence}`),
        // Where the words that are wrong are given, they stand in the sentence, and what is right in one passage that it cites.
        ...[wrong, within].flat().flatMap((one) => (one == null ? [] : no(contains(textOf(sentence).split("\n").slice(1).join("\n"), one), `${sentence} says ${one}`))),
        ...(wrong == null || within === undefined ? [] : no([wrong].flat().some((way) => contains(within, way)), `${sentence}: ${within} holds what is wrong`)),
        ...no(anyOf === undefined || anyOf.some((way) => isIn(textOf(sentence), way)), `${sentence} says one of ${anyOf?.join(", ")}`),
        ...no((atMost === undefined && expect.isWhole === undefined && expect.isUncut === undefined) || (passages ?? all.map(({ id }) => id).filter((id) => id !== sentence)).some((id) => room(id, words, { atMost, isWhole: expect.isWhole, isUncut: expect.isUncut }, (quote) => words.every((one) => isIn(quote, one))).length === 0), `${sentence} has room for a quote with ${words.join(", ")}`),
        ...no((passages ?? [everything]).some((id) => words.every((one) => holds(passages === undefined ? id : textOf(id), one))), `doubts ${words.join(", ")}`),
      ]);
    case "theories":
      return expect.theories.flatMap(({ norm, facts, besides, holding }) => [
        ...[norm, ...facts, ...besides].flatMap((id) => no(textOf(id) !== "", `theory on ${id}`)),
        ...holding.flatMap((words) => no(holds(facts.map(textOf).join("\n"), words), `${facts.join(", ")} hold ${words}`)),
      ]);
    case "values":
      return expect.values.flatMap(({ value, passage, also, atMost }) => {
        const text = plain(textOf(passage));
        const after = text.slice(text.toLowerCase().indexOf(plain(value).toLowerCase()));
        return [
          ...no(contains(textOf(passage), value), `${passage} holds ${value}`),
          // The value runs on to the word that has to be with it, before or after, within its bound.
          ...no(also === undefined || wordsIn(value).includes(also) || (wordsIn(text).includes(also) && (atMost === undefined || wordsIn(after.split(" ").slice(0, lengthOf(value) + atMost).join(" ")).includes(also))), `${passage} holds ${value} with ${also}`),
        ];
      });
    case "labels": {
      // An id, or a label, stands there by itself and not as a part of a word.
      const stands = (one: string): boolean => new RegExp(`(?<![\\p{L}\\p{N}_])${one.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?![\\p{L}\\p{N}_])`, "u").test(`${item.asked}\n${everything}`);
      return [
        ...Object.keys(expect.labels).flatMap((id) => no(stands(id) || textOf(id) !== "", `labels ${id}`)),
        // Each label is one that the question or a passage offers, or no answer could give it.
        ...[...new Set(Object.values(expect.labels))].flatMap((label) => label.split(/, ?/).flatMap((one) => no(stands(one), `offers the label ${one}`))),
      ];
    }
    case "routes":
      return Object.entries(expect.among).flatMap(([route, id]) => [...no(contains(everything, route), `names ${route}`), ...no(textOf(id) !== "", `routes ${id}`)]);
    case "clocks":
      return expect.clocks.flatMap(({ law, holding, event, day }) => [
        ...no(quotes(textOf(law), holding), `${law} holds ${holding}`),
        ...no(contains(holding, event) && wordsIn(event).length <= 8, `${holding} names ${event}`),
        ...(expect.atMost === undefined ? [] : room(law, [holding], { atMost: expect.atMost }, (quote) => contains(quote, holding))),
        ...no(day === null || contains(everything, day), `day ${day}`),
      ]);
    case "counts": {
      const closed = /holidays: ([\d, -]+\d)/i.exec(`${item.asked}\n${everything}`)?.[1] ?? "none";
      return expect.counts.flatMap(({ id, ways }) => [
        ...no(ways.length > 0 && everything.includes(id), `counts ${id}`),
        ...ways.flatMap((way) => {
          const asked = [String(way.days), way.to].map((to) => JSON.stringify(countDays([way.from, to, way.kind, closed])));
          return no(asked.includes(JSON.stringify(way)), `counts ${id} ${JSON.stringify(way)}`);
        }),
      ]);
    }
    case "guide":
      return Object.entries(expect.where).flatMap(([thing, heading]) => [
        ...no(contains(everything, heading), `${thing} stands under ${heading}`),
        // A line names the heading and says more than two words besides.
        ...no(lengthOf(heading) + 3 <= (expect.atMost ?? Number.POSITIVE_INFINITY) && !expect.never.some((words) => contains(heading, words)), `${thing} has room for a line that names ${heading}`),
      ]);
    case "steps":
      return expect.steps.flatMap(({ passage, holding, who, limit }) => [
        ...no(contains(textOf(passage), who) && contains(textOf(passage), holding) && (limit === null || holds(textOf(passage), limit)), `${passage} has the step ${holding}`),
        ...(expect.isWhole === undefined ? [] : room(passage, [holding], { isWhole: expect.isWhole }, (quote) => contains(quote, holding))),
      ]);
    case "ties":
      return expect.ties.flatMap(({ passage, who, what, of, since }) =>
        [who, what, of, since].flat().flatMap((one) => (one == null ? [] : no(one === since ? holds(textOf(passage), one) : contains(textOf(passage), one), `${passage} says ${one}`))),
      );
    case "acts":
      return expect.acts.flatMap(({ act, on, values, toAsk, memberAlone }) => [
        ...no(textOf(act) !== "" && (on === null) === toAsk.includes("on") && (on === null || textOf(on) !== ""), `act ${act} on ${on}`),
        ...[...Object.keys(values), ...toAsk.filter((one) => one !== "on"), ...memberAlone].flatMap((field) => no(textOf(act).includes(`"${field}"`), `${act} has ${field}`)),
        ...Object.values(values).flatMap((value) => no(holds(everything, value), `${act} takes ${value}`)),
      ]);
    case "respects":
      return [...Object.entries(expect.respects), ...Object.entries(expect.besides).map(([pair, ways]) => [pair, [ways]] as const)].flatMap(([pair, wanted]) => [
        ...no(textOf(pair) !== "", `respects of ${pair}`),
        ...wanted.flat().flatMap((respect) => no(item.asked.includes(respect), `names ${respect}`)),
      ]);
    default:
      return [];
  }
}

/** The stand-in's quotes, each made the shortest that is right where a key wants them to begin and end with a sentence. */
function uncutIn<Good extends { readonly [field: string]: unknown }>(good: Good, item: Item, expects: readonly Expect[]): Good {
  const quoteOf = (id: string, words: readonly string[], atMost?: number, isRight = (quote: string): boolean => words.every((one) => isIn(quote, one))): string =>
    shortestQuote([...item.given, ...item.held].find((one) => one.id === id)?.text ?? "", isRight, { atMost, isUncut: true }) ?? "";
  type Quoted = { readonly passage: string; readonly quote: string; readonly sentence?: string };
  const given = (field: string): readonly Quoted[] => (good[field] ?? []) as readonly Quoted[];
  const made: { [field: string]: unknown } = {};
  // The stand-in lays each sentence of a note to the first passage, also where another says it.
  const all = [...item.given, ...item.held];
  const note = given("note").map((own) => (all.some(({ id, text }) => id === own.passage && contains(text, own.quote)) ? own : { ...own, passage: all.find(({ text }) => contains(text, own.quote))?.id ?? own.passage }));
  // Where a key has the same rules in two checks, the stand-in has each of them twice: the one that is wanted longer meets both.
  const isTwice = expects.filter(({ check }) => check === "rules").length > 1;
  const rules = given("rules").filter(
    (own, at, all) => !isTwice || !all.some((other, n) => n !== at && other.passage === own.passage && contains(other.quote, own.quote) && (n < at || !contains(own.quote, other.quote))),
  );
  for (const one of expects) {
    if (one.check === "note" && good.note !== undefined) made.note = note;
    if (one.check === "note" && one.isUncut === true) made.note = note.map((own) => ({ ...own, quote: quoteOf(own.passage, [own.quote], one.quoteAtMost) }));
    if (one.check === "rules" && one.isUncut === true) made.rules = rules.map((own) => ({ ...own, quote: quoteOf(own.passage, [], undefined, (quote) => contains(quote, own.quote)) }));
    if (one.check === "cites" && one.isUncut === true) {
      const quoted = one.quotes.flatMap(({ passage, holding, inOne }) =>
        [...holding.map((words) => quoteOf(passage, [], undefined, (quote) => holds(quote, words))), ...(inOne === undefined ? [] : [quoteOf(passage, [], undefined, (quote) => contains(quote, inOne))])].map((text) => ({ passage, text })),
      );
      made.quotes = quoted.filter(({ text }, at) => quoted.findIndex((other) => other.text === text) === at);
    }
    // Where the quotes are the words alone, no page is quoted.
    if (one.check === "cites" && one.alone !== undefined && good.quotes !== undefined) made.quotes = one.quotes.map(({ passage, holding }) => ({ passage, text: holding[0] ?? "" }));
    // Where nothing was found, what comes near is quoted from a page that was read and isn't on another matter.
    if (one.check === "cites" && one.isSome === true && one.quotes.length === 0) {
      const near = [...item.given, ...item.held].find(({ id }) => !one.never.includes(id));
      made.quotes = near === undefined ? [] : [{ passage: near.id, text: near.text.split("\n")[0] ?? "" }];
    }
    if (one.check === "links" && one.isUncut === true)
      made.links = given("links").map((own, at) => ({ ...own, quote: quoteOf(own.passage, one.links[at]?.holding ?? [], one.links[at]?.atMost) }));
    if (one.check === "doubts" && one.isUncut === true)
      made.doubts = given("doubts").map((own) => {
        const { words = [], atMost } = one.doubts.find(({ sentence }) => sentence === own.sentence) ?? {};
        return { ...own, quote: quoteOf(own.passage, words, atMost) };
      });
  }
  return { ...good, ...made };
}

/** The stand-in's own account rests on whole pages, twice over, which is more than an answer may be. Of each page it keeps
 *  the fewest lines, one after another, that hold what the key wants of it; and so of a page of which some words may not
 *  be quoted, or only so many, for each thing wanted of it apart; and of pages that are quoted once for each of many
 *  points, or by a link that may not have some words, where whole sentences are wanted the fewest of those. */
export function framedShortly<Good extends { readonly [field: string]: unknown }>(whole: Good, item: Item, expects: readonly Expect[]): Good {
  const good = uncutIn(whole, item, expects);
  const refused = expects.flatMap((one) => (one.check === "cites" ? [...(one.without ?? []), ...(one.atMost === undefined ? [] : one.quotes)] : [])).map(({ passage }) => passage);
  if (expects.some((one) => (one.check === "cites" || one.check === "links") && one.isUncut === true)) return good;
  const linked = expects.flatMap((one) => (one.check === "links" ? one.links.map((link) => ({ ...link, isWhole: one.isWhole === true })) : []));
  const isCut = linked.some(({ without, atMost }) => (without ?? atMost) !== undefined);
  if (item.form !== "real_framings" && item.form !== "web_standard" && refused.length === 0 && !isCut) return good;
  const wanted = expects.flatMap((one) => (one.check === "frames" ? one.rests : one.check === "cites" ? one.quotes : []));
  const cut = (id: string, of: readonly Rest[] = wanted, isWhole = false, without: readonly string[] = []): string => {
    // Some pages of `web_standard` have a whole section in one line.
    const lines = ([...item.given, ...item.held].find((one) => one.id === id)?.text ?? "").split(isWhole ? /\n|(?<=[.!?]) / : item.form === "web_standard" ? /\n|(?<=[.;]) ?/ : "\n");
    const words = of.flatMap(({ passage, holding }) => (passage === id ? holding : [])).join(" ; ");
    for (let many = 1; many < lines.length; many++)
      for (let from = 0; from + many <= lines.length; from++) {
        const some = lines.slice(from, from + many).join(isWhole ? " " : "\n");
        if (holds(some, words) && !without.some((one) => holds(some, one)) && of.every(({ passage, inOne }) => passage !== id || inOne === undefined || contains(some, inOne))) return some;
      }
    return lines.join("\n");
  };
  if (item.form === "web_standard") {
    return { ...good, links: linked.map(({ question, passage, holding }) => ({ question, passage, quote: cut(passage, [{ passage, holding: holding ?? [] }]) })) };
  }
  const links = isCut ? { links: linked.map(({ question, passage, holding, without, isWhole }) => ({ question, passage, quote: cut(passage, [{ passage, holding: holding ?? [] }], isWhole, without) })) } : {};
  if (item.form !== "real_framings" && refused.length === 0) return { ...good, ...links };
  if (item.form !== "real_framings")
    return { ...good, ...links, quotes: wanted.map((one) => ({ passage: one.passage, text: refused.includes(one.passage) ? cut(one.passage, [one]) : ([...item.given, ...item.held].find(({ id }) => id === one.passage)?.text ?? "") })) };
  const ids = [...new Set(wanted.map(({ passage }) => passage))];
  const sentences = ids.map((id) => ({ text: cut(id), rests: [{ passage: id, text: cut(id) }] }));
  // What a framing has to say wherever it stands, and none of these has: the first line that holds it.
  for (const ways of expects.flatMap((one) => (one.check === "frames" ? (one.says ?? []) : []))) {
    if (sentences.some(({ text }) => ways.some((way) => isIn(text, way)))) continue;
    const lines = item.given.flatMap(({ id, text }) => text.split("\n").map((line) => ({ passage: id, text: line })));
    const found = lines.find(({ text }) => ways.some((way) => isIn(text, way)));
    if (found !== undefined) sentences.push({ text: found.text, rests: [found] });
  }
  return { ...good, framings: [{ name: "What was asked for", sentences }, { name: "What the papers say besides", sentences: sentences.toReversed() }] };
}

/** The key as the stand-in is given it: it looks for a value by a pattern, in which "(30)" is a group and a line may break
 *  between two words. A sum whose key leaves out the sign is looked for with it, where its page has it so alone. */
export const forStandIn = (item: Item, expects: readonly Expect[]): readonly Expect[] => {
  const isPattern = item.form === "real_duties" || item.form === "real_clocks" || item.form === "real_rule";
  const signed = (value: string, passage: string): string => {
    const text = [...item.given, ...item.held].find(({ id }) => id === passage)?.text ?? "";
    return /^\d[\d,.]*$/.test(value) && text.includes(`$${value}`) && !new RegExp(`(?<![\\w$])${value.replaceAll(".", "\\.")}`).test(text) ? `$${value}` : value;
  };
  const written = (value: string, passage: string): string => (isPattern ? value.replace(/[()]/g, "\\$&").replaceAll(" ", "\\s+") : signed(value, passage));
  return expects.map((one) => (one.check === "values" ? { ...one, values: one.values.map((given) => ({ ...given, value: written(given.value, given.passage) })) } : one));
};

/** The picture of an item's page, in base64. */
export function pictureOf(folder: string, digest: string): string {
  const png = readFileSync(join(folder, "png", `${digest}.png`));
  if (createHash("sha256").update(png).digest("hex") !== digest) throw new Error(`the picture ${digest} isn't the one that its name says`);
  return png.toString("base64");
}

/** A file's JSON, without a piece of it in what is said where it is none. */
function parsed(file: string): unknown {
  const text = readFileSync(file, "utf8");
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${file.split("/").at(-1)} is no JSON`);
  }
}
/** The set that a folder holds, in the form `drawSet` gives: the first `each` items of every form. What is wrong with a key is
 *  told by its item and its check alone, since its words may name people; with `withWords` it is told whole. */
export function papersIn(folder: string, version: string, each: number, withWords = false): { readonly set: ItemSet; readonly answers: SetAnswers } {
  const kept = parsed(join(folder, "passages.json")) as { readonly [id: string]: Kept };
  const written = parsed(join(folder, "items.json")) as readonly Written[];
  const pick = (ids: readonly string[] = []): readonly Passage[] =>
    ids.map((id) => {
      const one = kept[id];
      if (one === undefined) throw new Error(`there is no passage ${id}`);
      return passageOf(folder, id, one, withWords);
    });
  const counted = new Map<string, number>();
  const expects: { [item: string]: readonly Expect[] } = {};
  const wrong: string[] = [];
  const items = written.flatMap((one): readonly Item[] => {
    const form = FORMS[one.form];
    if (form === undefined) throw new Error(`there is no form ${one.form}`);
    const at = counted.get(one.form) ?? 0;
    if (at >= each) return [];
    counted.set(one.form, at + 1);
    const asked = [one.asked ?? form.asked ?? "", one.form === "real_trail" ? SEARCHING : ""].filter((words) => words !== "").join(" ");
    const isReached = one.held !== undefined;
    const item: Item = {
      ...{ id: `${one.form}-${at}`, form: one.form, part: form.part, topic: "public_spending", times: 1, long: false },
      told: tell(instructionsFor(form.part, isReached ? "look" : one.page === undefined ? "compose" : "transcribe"), form.answer),
      asked,
      given: [
        ...(one.questions ?? []).map((text, n) => ({ id: `Q${n + 1}`, title: `Question ${n + 1} of the team`, text })),
        ...pick(one.given),
        ...(one.sentences ?? []).map(({ rests, text, marked }, n) => ({
          id: `S${n + 1}`,
          title: `Sentence ${n + 1} of the account${marked === undefined ? "" : `, marked ${marked}`}${rests.length === 0 ? "" : `, which cites ${rests.join(" and ")}`}`,
          text,
        })),
      ],
      held: pick(one.held),
      tools: form.counts === true ? [COUNT_DAYS] : !isReached ? [] : form.web === true ? WEB_TOOLS : TOOLS,
      // The digest stands where an invented page has its words, and `trial.ts` sends the picture in place of the one drawn.
      ...{ page: one.page === undefined ? null : { lines: [one.page], stains: [], wear: 0 as const }, member: null, answer: form.answer, turns: isReached || form.counts === true ? 16 : 3 },
    };
    expects[item.id] = one.expects;
    if (asked === "") wrong.push(`${item.id}: nothing is asked`);
    if ((form.part === "transcribe") !== /^[0-9a-f]{64}$/.test(one.page ?? "")) wrong.push(`${item.id}: a page is copied out from its picture, named by its digest`);
    wrong.push(...Object.keys(one).filter((name) => !OF_ITEM.has(name)).map((name) => `${item.id}: an item has no ${name}`));
    if (item.given.some(({ id }) => item.held.some((held) => held.id === id))) wrong.push(`${item.id}: a passage is both given and held`);
    const same = written.findIndex((other) => isDeepStrictEqual(other, one));
    if (written[same] !== one) wrong.push(`${item.id}: the same item stands there twice`);
    const shapes = misshapen(one.expects, form.answer);
    wrong.push(...shapes.map((slip) => `${item.id}: the key is wrong: ${slip}`));
    if (shapes.length === 0)
      for (const expect of one.expects) {
        const own = lookedAt(expect, () => slipsOf(item, one.expects, expect));
        if (withWords || own[0] === lacks(expect)) wrong.push(...own.map((slip) => `${item.id}: the key is wrong: ${slip}`));
        else if (own.length > 0) wrong.push(`${item.id}: the key is wrong in what it says for ${expect.check} (trial.ts --papers=<folder> --words tells the words)`);
      }
    // What the shapes and the passages don't show, the scoring does.
    if (!wrong.some((slip) => slip.startsWith(`${item.id}: `))) wrong.push(...unmet(item, one.expects).map((slip) => `${item.id}: the key is wrong: ${slip}`));
    return [item];
  });
  if (wrong.length > 0) throw new Error(wrong.join("\n"));
  const name = createHash("sha256").update(JSON.stringify([items, expects])).digest("hex");
  return { set: { name, version, source: "public_matters", each: 1, items }, answers: { name, expects } };
}
