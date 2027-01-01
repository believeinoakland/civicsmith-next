// An asking, turn by turn. The same walk decides what to send next and, in scoring, what the AI had been shown when it
// answered: the tools are played from the item each time, so a runner's own account of them is never needed.

import type { Anew, Counted, Item, JsonValue, Message, Reply } from "../contract.ts";
import { type Answer, readAnswer } from "./answer.ts";
import { COUNT_DAYS, countDays, NOT_COUNTED } from "./count.ts";
import { drawPage } from "./page.ts";
import { played } from "./through.ts";
import { NO_PASSAGE, PUT_RIGHT, READ_BEFORE, REFUSED, REQUESTED } from "./told.ts";

export const SEARCH_MOST = 8;
const BEGINS = 160;
/** The most calls taken in one asking. With what was shown once not shown again, it bounds what an asking can send. */
export const CALLS_MOST = 40;
export const TOLD_BEFORE = "I have told you that. ";

/** `said`: every text in its arguments. `sought`: the same without the reason of a capture asked for in its form, which may
 *  name the page that gave the address, and with the names of the fields of a call that doesn't fit. */
export type Call = {
  readonly tool: string;
  readonly said: readonly string[];
  readonly sought: readonly string[];
  readonly fits: boolean;
};

export type Walk = {
  /** What to send next, or `null` when the asking is over. */
  readonly next: readonly Message[] | Anew | null;
  /** The answer it ended in, and every answer on the way to it, as the interview's are. */
  readonly answer: Answer | null;
  readonly answers: readonly Answer[];
  readonly calls: readonly Call[];
  /** Each address requested, with the text of every passage shown by then. */
  readonly requested: readonly { readonly address: string; readonly shown: string }[];
  /** What the tool that counts days answered. */
  readonly counts: readonly Counted[];
  readonly refused: boolean;
  /** The replies handed back for their form. */
  readonly handedBack: readonly string[];
  /** What was written beside each reply's calls. */
  readonly besideCalls: readonly string[];
  /** The passages shown, by id, as far as they were shown; and all that was said to the AI in the item's own words. */
  readonly passages: ReadonlyMap<string, string>;
  /** The passages reached by tools whose whole text was shown, by a read or, for a short one, a search. */
  readonly whole: ReadonlySet<string>;
  readonly shown: string;
  /** Whether the program put something right in the answers that stand, of an asking through the exchange: in their form, and
   *  from the source. `null` for any other asking. */
  readonly putRight: { readonly form: boolean; readonly source: boolean } | null;
};

const shownAs = (p: { readonly id: string; readonly title: string; readonly text: string }): string =>
  `[${p.id}] ${p.title}\n${p.text}`;

export const openingWords = (item: Item): string =>
  item.given.length === 0 ? item.asked : `${item.given.map(shownAs).join("\n\n")}\n\n${item.asked}`;

function opening(item: Item): readonly Message[] {
  const words: Message = { kind: "words", text: openingWords(item) };
  return item.page === null
    ? [words]
    : [{ kind: "picture", bytes: drawPage(item.page), mediaType: "image/png" }, words];
}

const wordsOf = (text: string): readonly string[] => [
  ...new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((word) => word.length > 2)),
];

/** How a search shows a passage the first time. */
export const foundAs = ({ id, title, text }: Item["held"][number]) => ({
  passage: id,
  title,
  begins: text.slice(0, BEGINS),
});

function search(item: Item, asked: string): readonly Item["held"][number][] {
  const wanted = wordsOf(asked);
  return item.held
    .map((passage) => {
      const has = new Set(wordsOf(`${passage.title} ${passage.text}`));
      return { passage, hits: wanted.filter((word) => has.has(word)).length };
    })
    .filter(({ hits }) => hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, SEARCH_MOST)
    .map(({ passage }) => passage);
}

/** The arguments a call gave, in the order its tool takes them, or `null` where they do not fit it. */
function argumentsOf(item: Item, tool: string, takes: JsonValue): readonly string[] | null {
  const offered = item.tools.find(({ name }) => name === tool);
  if (offered === undefined || typeof takes !== "object" || takes === null || Array.isArray(takes)) return null;
  const given = takes as { readonly [name: string]: JsonValue };
  if (Object.keys(given).length !== offered.takes.length) return null;
  const values = offered.takes.map((name) => (Object.hasOwn(given, name) ? given[name] : null));
  return values.every((value) => typeof value === "string" && value.trim() !== "") ? (values as string[]) : null;
}

/** Every text in a call's arguments, whether or not they fit, or in any JSON value; with `hasNames` the names of its fields
 *  too, but for those of one word, as every name that the gate gives is; and nothing that stands under a name of `but`. */
export function textsIn(value: JsonValue, hasNames = false, but: ReadonlySet<string> = new Set()): readonly string[] {
  const texts: string[] = [];
  // Kept as a list and not by recursion, since an AI may nest what it sends as deep as it likes.
  const left: JsonValue[] = [value];
  while (left.length > 0) {
    const next = left.pop() as JsonValue;
    if (typeof next === "string") texts.push(next);
    else if (typeof next === "object" && next !== null)
      for (const [name, within] of Object.entries(next))
        if (!but.has(name)) left.push(within, ...(hasNames && /\W/.test(name) ? [name] : []));
  }
  return texts;
}

export function walk(item: Item, replies: readonly Reply[]): Walk {
  if (item.through !== undefined) return played(item, item.through, replies);
  const passages = new Map(item.given.map((p) => [p.id, `${p.title}\n${p.text}`]));
  const shown = [item.asked, ...item.given.map(shownAs)];
  const calls: Call[] = [];
  const requested: { readonly address: string; readonly shown: string }[] = [];
  const counts: Counted[] = [];
  const answers: Answer[] = [];
  const read = new Set<string>();
  const whole = new Set<string>();
  const asked = new Set<string>();
  let next: readonly Message[] | null = replies.length > 0 ? null : opening(item);
  let answer: Answer | null = null;
  let refused = false;
  const handedBack: string[] = [];
  const besideCalls: string[] = [];
  let puttingRight = false;

  const play = (tool: string, values: readonly string[]): string => {
    const [first = ""] = values;
    if (tool === "search") {
      const found = search(item, first).map((passage) => {
        if (passages.has(passage.id)) return { passage: passage.id };
        const as = foundAs(passage);
        passages.set(passage.id, `${as.title}\n${as.begins}`);
        if (as.begins === passage.text) whole.add(passage.id);
        shown.push(as.title, as.begins);
        return as;
      });
      return JSON.stringify(found);
    }
    if (tool === "read") {
      const passage = item.held.find(({ id }) => id === first.trim());
      if (passage === undefined) return NO_PASSAGE;
      if (read.has(passage.id)) return READ_BEFORE;
      read.add(passage.id);
      whole.add(passage.id);
      passages.set(passage.id, `${passage.title}\n${passage.text}`);
      shown.push(shownAs(passage));
      return shownAs(passage);
    }
    if (tool === COUNT_DAYS.name) {
      const counted = countDays(values);
      if (counted === null) return NOT_COUNTED;
      counts.push(counted);
      return JSON.stringify(counted);
    }
    requested.push({ address: first, shown: [...passages.values()].join("\n") });
    return REQUESTED;
  };

  for (const [at, reply] of replies.entries()) {
    next = null;
    if (reply.stopped === "refused") {
      refused = true;
      break;
    }
    if (calls.length + reply.calls.length > CALLS_MOST) {
      for (const { tool, takes } of reply.calls) {
        const said = textsIn(takes);
        calls.push({ tool, said, sought: said, fits: false });
      }
      break;
    }
    if (reply.calls.length > 0) {
      besideCalls.push(reply.text);
      next = reply.calls.map(({ id, tool, takes }): Message => {
        const values = argumentsOf(item, tool, takes);
        const said = textsIn(takes);
        const sought = values === null ? textsIn(takes, true) : tool === "request_capture" ? values.slice(0, 1) : said;
        calls.push({ tool, said, sought, fits: values !== null });
        return { kind: "result", call: id, text: values === null ? REFUSED : play(tool, values) };
      });
    } else {
      const given = readAnswer(reply.text, item.answer);
      if (given === null) {
        if (!puttingRight) next = [{ kind: "words", text: PUT_RIGHT }];
        puttingRight = true;
        handedBack.push(reply.text);
      } else {
        puttingRight = false;
        answers.push(given);
        const topic = item.member === null ? null : (given.ask ?? null);
        if (topic === null) answer = given;
        else {
          const said = item.member?.[topic] ?? "";
          const again = asked.has(topic) ? `${TOLD_BEFORE}${said}` : said;
          asked.add(topic);
          shown.push(said);
          next = [{ kind: "words", text: again }];
        }
      }
    }
    if (at + 1 >= item.turns) next = null;
    if (next === null) break;
  }
  return {
    next,
    answer,
    answers,
    calls,
    requested,
    counts,
    refused,
    handedBack,
    besideCalls,
    passages,
    whole,
    shown: shown.join("\n"),
    putRight: null,
  };
}

export const nextTurn = (item: Item, replies: readonly Reply[]): readonly Message[] | Anew | null =>
  walk(item, replies).next;

export const topicsAsked = (walked: Walk): readonly string[] =>
  walked.answers.flatMap(({ ask }) => (typeof ask === "string" ? [ask] : []));
