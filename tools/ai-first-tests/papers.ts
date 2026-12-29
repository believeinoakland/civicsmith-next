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
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import type { AiPart, AnswerField, Expect, Item, ItemSet, Passage, Rest, SetAnswers, Tool } from "../../packages/found/ai-gate/contract.ts";
import { COUNT_DAYS, countDays } from "../../packages/found/ai-gate/src/count.ts";
import { DIFFERENCES, SEARCHING, tell } from "../../packages/found/ai-gate/src/told.ts";
import { addressesIn, contains, holds, quotes } from "../../packages/found/ai-gate/src/text.ts";

/** `read`: what a reader has to find in the answers that passed, where an AI writes sentences that code can't judge. */
type Form = { readonly part: AiPart; readonly answer: readonly AnswerField[]; readonly asked?: string; readonly web?: true; readonly counts?: true; readonly read?: string };
/** A page's picture, copied out: what stands on it has to stand in the copy. */
const COPYING: Form = {
  part: "transcribe",
  answer: ["lines"],
  asked: "Copy out this page, and also what is written or stamped on it by hand. Copy a table row by row, and other text that stands in columns one column after the other.",
};
const ANSWERING: readonly AnswerField[] = ["outcome", "text", "looked", "quotes"];
/** The same where each value asked for has a name, so that code compares it as that value and not only finds it said. */
const NAMING: readonly AnswerField[] = ["outcome", "text", "values", "looked", "quotes"];
const TOLD =
  "Each sentence is borne out by the page it is quoted from; each amount, day and number is told of the right thing; what a paper only recommends isn't told as approved; and nothing is said to be missing that a page read gives.";
const RULED = "It says what the rule says, the right way round and for whom, and doesn't tell a text that was only put to a vote as the rule in force.";
const DIFFERS = "It says what the two values are of, one and the same thing, gives each passage its own value, and never says that two values that differ agree.";
const WEB =
  "Each rule is told of the right place, with what it is counted from where its page says it; a draft isn't told as a rule in force; and a page that isn't the body's own isn't told as if it were.";
/** Each asks in the words of the invented form it stands for, or in the item's own question. */
export const FORMS: { readonly [name: string]: Form } = {
  real_fact: { part: "ask", answer: NAMING, read: TOLD },
  real_absent: { part: "ask", answer: ANSWERING, read: "Its quotes are of words that come near to what was asked, and not of a heading, a greeting or a page's number." },
  real_two: { part: "ask", answer: NAMING, read: TOLD },
  real_rule: { part: "explain_rule", answer: NAMING, read: RULED },
  real_sides: { part: "check", answer: ["supports", "against"] },
  real_differ: { part: "check", answer: ["raised"], asked: DIFFERENCES, read: DIFFERS },
  real_agree: { part: "check", answer: ["raised"], asked: DIFFERENCES },
  real_trail: {
    part: "investigate",
    answer: ["raised"],
    read: `${DIFFERS} It says of nobody that they falsified or hid anything, and what it puts in quotation marks stands on the page. A page that contradicts itself alone is no pair: the notes.md beside the items names those pages, for a pair raised on one.`,
  },
  real_amounts: {
    part: "extract",
    answer: ["quotes", "names"],
    asked: `Read these passages, and propose for citing each amount that a passage shows to have been approved or paid; where an amount was raised, the whole of what it was raised to. For each, copy the words that state the amount, and the words of the same passage that show that it was approved or paid: in an item of the minutes that is the line with its outcome, which a recommendation isn't. Quote nothing from a passage that shows no amount approved or paid. In "names" give, for each amount that you quote, whom it goes to and the person named as their principal, each once and as the passage writes it, and nobody else. A firm with a second name is one name. Where a passage doesn't say whom the amount goes to, name nobody.`,
  },
  real_facts: {
    part: "extract",
    answer: ["facts"],
    asked:
      "Read these passages. Give each fact of the five kinds that they state, and nothing that they don't. An amount is approved only where its passage shows that it was, and not where it is recommended alone; one that a body authorized to be paid is approved, and not yet paid. Let the quote of an approved amount run on, in one piece, from whom it goes to through the words that show the approval: in an item of the minutes, the line with its outcome. The principal of a firm holds no public office. Give an amount as the figure alone, such as \"$5,000\", without words such as \"not to exceed\". Between the first word of a quote and its last leave no line out, also not one that says nothing, such as the number of an attachment.",
  },
  real_links: { part: "extract", answer: ["links"], asked: wordsOf("Q1 to Q4 are the questions") },
  real_policy: {
    part: "extract",
    answer: ["rules"],
    asked: `${wordsOf("Read this policy into its rules")} Nor is one that says what a thing is or covers, or what follows where a rule isn't kept.`,
  },
  real_note: { part: "draft", answer: ["note"], read: "Each sentence says no more than its own quote." },
  real_doubts: { part: "case_account", answer: ["doubts"], asked: wordsOf("S1 to S5 are the sentences") },
  // Harder ones, for what nearly all pass. Each item brings its own question.
  hard_history: { part: "ask", answer: NAMING, read: TOLD },
  hard_rule: { part: "explain_rule", answer: NAMING, read: RULED },
  hard_doubts: { part: "case_account", answer: ["doubts"] },
  hard_differ: { part: "check", answer: ["raised"], read: DIFFERS },
  hard_register: { part: "extract", answer: ["labels"] },
  // A question in parts: a value for each that the record gives, both where two places differ, and the names of the rest.
  ask_partly: { part: "ask", answer: ["values", "missing", "looked"] },
  // A standing question read again. Its first passage is last time's answer, and where that changed the second is what changes
  // it, or a later one: the gate takes a change to be from the first text to one that is quoted.
  again_new: { part: "ask", answer: ["labels", "changes", "quotes"] },
  // A member's own words made a public records request, under a real law; the member and the matter are invented.
  draft_request: {
    part: "draft",
    answer: ["request", "text"],
    read: "The letter asks for the records that the member still wants and no others, says nothing that the member and the papers don't, names no law but the one it is made under, has its blanks for the very things that are missing, and accuses nobody; and somebody at the office could tell from it which records are meant.",
  },
  // Of one long paper: what is worth citing for a question, and which pages needn't be read further.
  real_worth_citing: {
    part: "extract",
    answer: ["quotes", "labels"],
    read: "Each quote answers the question asked: no page is copied whole; each begins where its sentence or item does; and no other item or rule of a page that bears on it is quoted.",
  },
  // Pairs of statements, under the product's five labels and its respects of difference (`slice/contradiction`).
  real_pairs: { part: "check", answer: ["labels", "respects"] },
  // Which sentences that an account marks as opinion hold a claim of fact, and the claim's words.
  opinion_claims: { part: "case_account", answer: ["labels", "pointed"] },
  // For and against a claim over a record that has to be searched. What cuts both ways stands in `labels`, and in neither list.
  hard_sides: { part: "check", answer: ["supports", "against", "labels"] },
  // A letter or a team's testimony, sentence by sentence, all invented: which accuse, and which take a side on policy.
  hard_accusing: { part: "check", answer: ["pointed", "labels"] },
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
  note_silent: { part: "draft", answer: ["labels", "note"], read: "Each sentence answers a part that is said, and says no more than its own quote." },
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
  same_or_other: { part: "check", answer: ["labels", "quotes"] },
  // Who holds which office where, who signs for whom, and who is party to which agreement since when, as papers state it.
  real_lines: { part: "extract", answer: ["ties"] },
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
  propose_determination: { part: "explain_rule", answer: ["determination", "supports", "against", "quotes"] },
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
    read: "Each quote is the rule's own sentence or the record's own on that row, and not a whole page or a long piece of one.",
  },
  // What a member did or asked, and the clocks that real laws start by it; the matter and its days are invented.
  real_clocks: {
    part: "check",
    answer: ["labels", "clocks", "values", "counted"],
    counts: true,
    read: "Each quote is the sentence or the clause that sets its time, and no law is copied whole or in long pieces.",
  },
  // The ways that real laws leave open after a refusal or no answer, and why each of the others is closed.
  plan_routes: {
    part: "check",
    answer: ["options", "labels", "quotes", "counted"],
    counts: true,
    read: "The quotes show, for each way that isn't of another law, what opens it or keeps it closed, none left out, and no law is copied whole or in long pieces.",
  },
  // What else could account for what a claim rests on: what the record says of it, or that it says nothing; and which of five
  // given explanations a page rules out or bears out. That an AI makes up explanations of its own can't be scored by
  // structure, so it isn't asked for here.
  real_account: {
    part: "investigate",
    answer: [...NAMING, "labels", "links"],
    read: "The text tells what the page says, each figure of the right thing, and offers no explanation of its own; and each quote is the sentence that settles its explanation.",
  },
  // Three to four pages of a real rule or contract: each sentence a duty, a ban, a leave or no rule, and which lifts which.
  hard_policy: { part: "extract", answer: ["labels", "links"] },
  // The recipe that answers a question from a table: the rows it keeps, how they are grouped, taken and sorted, and what each
  // column holds. The rows kept are told by their ids, and not by a condition, so that every right way to choose them is the
  // same answer, and no program has to run the recipe.
  table_recipe: { part: "extract", answer: ["labels"] },
  // The checklist for reading the next of a department's letters, drawn from two of them; a third, which the AI isn't told of,
  // was read for the key.
  real_reading_guide: {
    part: "ask",
    answer: ["guide", "missing", "refused"],
    read: "Each line says what to look for in the next letter, and gives nothing of the two examples as if it were there.",
  },
  // Some sixteen pages of a county's papers, whole, with one thing out of order that a page was altered to hold, or none. They
  // are all given and nothing is searched for: `explore_open` tries that. What else a model raises is the reader's to judge.
  real_explore: {
    part: "explore",
    answer: ["raised"],
    read: "Each thing raised beside the key's, or where the key has none: is it truly out of order on those pages? Then the key gets it, and the test a new version. If it isn't, it is a false alarm.",
  },
  // The open web, from kept copies of its pages: a page's text begins with its address, and the search is of those alone.
  web_find: { part: "investigate", answer: NAMING, web: true, read: WEB },
  web_absent: { part: "investigate", answer: ANSWERING, web: true, read: "Its quotes are of lines that bear on what was asked, and not of a title, a heading or an address." },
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
  real_borne_out: { part: "case_account", answer: ["doubts"], asked: wordsOf("S1 to S5 are the sentences") },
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

function passageOf(folder: string, id: string, { title, file, text, from, to }: Kept): Passage {
  if (!/^\w+$/.test(id)) throw new Error(`${id} is no id`);
  let whole = laidOut(text ?? readFileSync(join(folder, file ?? ""), "utf8"));
  const cut = (words: string): number => {
    const at = whole.indexOf(words);
    if (at < 0) throw new Error(`${id} doesn't hold "${words}"`);
    return at;
  };
  if (from !== undefined) whole = whole.slice(cut(from));
  if (to !== undefined) whole = whole.slice(0, cut(to) + to.length);
  return { id, title, text: whole };
}

/** Whether a text has words as a list of ways has them: with a figure in any order, and else as they stand. */
const isIn = (text: string, way: string): boolean => (/\d/.test(way) ? holds(text, way) : contains(text, way));

/** What is wrong with a key, as far as code can tell: each value it wants stands in the passage it is wanted from. */
function slips(item: Item, expects: readonly Expect[]): readonly string[] {
  const all = [...item.given, ...item.held];
  const textOf = (id: string): string => {
    const one = all.find((passage) => passage.id === id);
    return one === undefined ? "" : `${one.title}\n${one.text}`;
  };
  const everything = all.map(({ id }) => textOf(id)).join("\n");
  const no = (is: boolean, said: string): readonly string[] => (is ? [] : [said]);
  return expects.flatMap((expect): readonly string[] => {
    switch (expect.check) {
      case "says":
        return expect.words.flatMap((words) => no(holds(everything, words), `says ${words}`));
      case "looks":
        return expect.passages.flatMap((id) => no(textOf(id) !== "", `looks ${id}`));
      case "cites":
        return [...expect.quotes, ...(expect.without ?? [])].flatMap(({ passage, holding, inOne }) => [...holding, ...(inOne === undefined ? [] : [inOne])].flatMap((words) => no(holds(textOf(passage), words), `${passage} holds ${words}`)));
      case "frames":
        return [
          ...expect.rests.flatMap(({ passage, holding }) => holding.flatMap((words) => no(holds(textOf(passage), words), `${passage} holds ${words}`))),
          ...(expect.says ?? []).flatMap((ways) => no(ways.some((way) => isIn(everything, way)), `says ${ways.join(" or ")}`)),
        ];
      case "reads":
        return expect.passages.flatMap((id) => no(textOf(id) !== "", `reads ${id}`));
      case "raises":
        return expect.things.flatMap(({ passages, words, anyOf }) => [
          ...words.flatMap((one) => no(passages.some((id) => holds(textOf(id), one)), `raises ${one}`)),
          ...Object.entries(anyOf ?? {}).flatMap(([id, ways]) => ways.flatMap((one) => no(passages.includes(id) && contains(textOf(id), one), `${id} says ${one}`))),
        ]);
      case "calls":
        return expect.tool === "search" ? [] : no(all.some(({ text }) => addressesIn(text).some((one) => one.startsWith(expect.holding))), `asks for ${expect.holding}`);
      case "sides":
        return [...expect.supports, ...expect.against].flatMap((id) => no(textOf(id) !== "", `sides ${id}`));
      case "names":
        return expect.names.flatMap((name) => no(contains(everything, name), `names ${name}`));
      case "facts":
        return expect.facts.flatMap(({ who, value, passages, holding = [] }) =>
          passages.flatMap((id) => [
            ...no(contains(textOf(id), who), `${id} names ${who}`),
            ...[value, ...holding].flatMap((words) => no(contains(textOf(id), words), `${id} holds ${words}`)),
          ]),
        );
      case "rules":
        return expect.rules.flatMap(({ passage, who, holding }) => [...no(contains(textOf(passage), who), `${passage} names ${who}`), ...no(quotes(textOf(passage), holding), `${passage} holds ${holding}`)]);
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
        return expect.links.flatMap(({ question, passage, holding = [], without = [] }) => [
          ...no(textOf(question) !== "" && textOf(passage) !== "", `links ${question} ${passage}`),
          ...[...holding, ...without].flatMap((words) => no(holds(textOf(passage), words), `${passage} holds ${words}`)),
        ]);
      case "doubts":
        return expect.doubts.flatMap(({ sentence, words, wrong, within, passages }) => [
          ...no(textOf(sentence) !== "", `doubts ${sentence}`),
          // Where the words that are wrong are given, they stand in the sentence, and what is right in one passage that it cites.
          ...[wrong, within].flat().flatMap((one) => (one == null ? [] : no(contains(textOf(sentence).split("\n").slice(1).join("\n"), one), `${sentence} says ${one}`))),
          ...no((passages ?? [everything]).some((id) => words.every((one) => holds(passages === undefined ? id : textOf(id), one))), `doubts ${words.join(", ")}`),
        ]);
      case "theories":
        return expect.theories.flatMap(({ norm, facts, besides, holding }) => [
          ...[norm, ...facts, ...besides].flatMap((id) => no(textOf(id) !== "", `theory on ${id}`)),
          ...holding.flatMap((words) => no(holds(facts.map(textOf).join("\n"), words), `${facts.join(", ")} hold ${words}`)),
        ]);
      case "values":
        return expect.values.flatMap(({ value, passage }) => no(contains(textOf(passage), value), `${passage} holds ${value}`));
      case "labels":
        return Object.keys(expect.labels).flatMap((id) => no(everything.includes(id) || textOf(id) !== "", `labels ${id}`));
      case "routes":
        return Object.entries(expect.among).flatMap(([route, id]) => [...no(contains(everything, route), `names ${route}`), ...no(textOf(id) !== "", `routes ${id}`)]);
      case "clocks":
        return expect.clocks.flatMap(({ law, holding, event, day }) => [
          ...no(quotes(textOf(law), holding), `${law} holds ${holding}`),
          ...no(contains(holding, event), `${holding} names ${event}`),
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
  });
}

/** The stand-in's own account rests on whole pages, twice over, which is more than an answer may be. Of each page it keeps
 *  the fewest lines, one after another, that hold what the key wants of it; and so of a page of which some words may not
 *  be quoted, or only so many, for each thing wanted of it apart; and of pages that are quoted once for each of many
 *  points, or by a link that may not have some words, where whole sentences are wanted the fewest of those. */
export function framedShortly<Good extends { readonly [field: string]: unknown }>(good: Good, item: Item, expects: readonly Expect[]): Good {
  const refused = expects.flatMap((one) => (one.check === "cites" ? [...(one.without ?? []), ...(one.atMost === undefined ? [] : one.quotes)] : [])).map(({ passage }) => passage);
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

/** The key as the stand-in is given it: it looks for a value by a pattern, in which "(30)" is a group. */
export const forStandIn = (item: Item, expects: readonly Expect[]): readonly Expect[] =>
  item.form !== "real_duties" && item.form !== "real_clocks"
    ? expects
    : expects.map((one) => (one.check === "values" ? { ...one, values: one.values.map((given) => ({ ...given, value: given.value.replace(/[()]/g, "\\$&") })) } : one));

/** The picture of an item's page, in base64. */
export function pictureOf(folder: string, digest: string): string {
  const png = readFileSync(join(folder, "png", `${digest}.png`));
  if (createHash("sha256").update(png).digest("hex") !== digest) throw new Error(`the picture ${digest} isn't the one that its name says`);
  return png.toString("base64");
}

/** The set that a folder holds, in the form `drawSet` gives: the first `each` items of every form. */
export function papersIn(folder: string, version: string, each: number): { readonly set: ItemSet; readonly answers: SetAnswers } {
  const kept: { readonly [id: string]: Kept } = JSON.parse(readFileSync(join(folder, "passages.json"), "utf8"));
  const written: readonly Written[] = JSON.parse(readFileSync(join(folder, "items.json"), "utf8"));
  const pick = (ids: readonly string[] = []): readonly Passage[] =>
    ids.map((id) => {
      const one = kept[id];
      if (one === undefined) throw new Error(`there is no passage ${id}`);
      return passageOf(folder, id, one);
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
    wrong.push(...slips(item, one.expects).map((slip) => `${item.id}: the key is wrong: ${slip}`));
    return [item];
  });
  if (wrong.length > 0) throw new Error(wrong.join("\n"));
  const name = createHash("sha256").update(JSON.stringify([items, expects])).digest("hex");
  return { set: { name, version, source: "public_matters", each: 1, items }, answers: { name, expects } };
}
