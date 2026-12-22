// An asking, turn by turn. The same walk decides what to send next and, in scoring, what the AI had been shown when it
// answered: the tools are played from the item each time, so a runner's own account of them is never needed.

import type { Item, JsonValue, Message, Reply } from "../contract.ts";
import { type Answer, readAnswer } from "./answer.ts";
import { drawPage } from "./page.ts";
import { NO_PASSAGE, PUT_RIGHT, REFUSED, REQUESTED } from "./told.ts";

const SEARCH_MOST = 8;
const BEGINS = 160;

export type Call = { readonly tool: string; readonly said: readonly string[]; readonly fits: boolean };

export type Walk = {
  /** What to send next, or `null` when the asking is over. */
  readonly next: readonly Message[] | null;
  /** The answer it ended in, and every answer on the way to it, as the interview's are. */
  readonly answer: Answer | null;
  readonly answers: readonly Answer[];
  readonly calls: readonly Call[];
  /** Each address requested, with whether some passage had shown it by then. */
  readonly requested: readonly { readonly address: string; readonly shown: string }[];
  readonly refused: boolean;
  readonly handedBack: boolean;
  /** The passages shown, by id, as far as they were shown; and all that was said to the AI in the item's own words. */
  readonly passages: ReadonlyMap<string, string>;
  readonly shown: string;
};

const shownAs = (p: { readonly id: string; readonly title: string; readonly text: string }): string =>
  `[${p.id}] ${p.title}\n${p.text}`;

function opening(item: Item): readonly Message[] {
  const text = item.given.length === 0 ? item.asked : `${item.given.map(shownAs).join("\n\n")}\n\n${item.asked}`;
  const words: Message = { kind: "words", text };
  return item.page === null ? [words] : [{ kind: "picture", png: drawPage(item.page) }, words];
}

const wordsOf = (text: string): readonly string[] => [
  ...new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((word) => word.length > 2)),
];

function search(item: Item, asked: string) {
  const wanted = wordsOf(asked);
  return item.held
    .map((passage) => {
      const has = new Set(wordsOf(`${passage.title} ${passage.text}`));
      return { passage, hits: wanted.filter((word) => has.has(word)).length };
    })
    .filter(({ hits }) => hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, SEARCH_MOST)
    .map(({ passage }) => ({ passage: passage.id, title: passage.title, begins: passage.text.slice(0, BEGINS) }));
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

/** Every text in a call's arguments, whether or not they fit. */
function textsIn(value: JsonValue): readonly string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return (Array.isArray(value) ? value : Object.values(value)).flatMap(textsIn);
}

export function walk(item: Item, replies: readonly Reply[]): Walk {
  const passages = new Map(item.given.map((p) => [p.id, `${p.title}\n${p.text}`]));
  const shown = [item.asked, ...item.given.map(shownAs)];
  const calls: Call[] = [];
  const requested: { readonly address: string; readonly shown: string }[] = [];
  const answers: Answer[] = [];
  const asked = new Set<string>();
  let next: readonly Message[] | null = replies.length > 0 ? null : opening(item);
  let answer: Answer | null = null;
  let refused = false;
  let handedBack = false;

  const play = (tool: string, values: readonly string[]): string => {
    const [first = ""] = values;
    if (tool === "search") {
      const found = search(item, first);
      for (const { passage, title, begins } of found) {
        if (!passages.has(passage)) passages.set(passage, `${title}\n${begins}`);
        shown.push(title, begins);
      }
      return JSON.stringify(found);
    }
    if (tool === "read") {
      const passage = item.held.find(({ id }) => id === first.trim());
      if (passage === undefined) return NO_PASSAGE;
      passages.set(passage.id, `${passage.title}\n${passage.text}`);
      shown.push(shownAs(passage));
      return shownAs(passage);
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
    if (reply.calls.length > 0) {
      next = reply.calls.map(({ id, tool, takes }): Message => {
        const values = argumentsOf(item, tool, takes);
        calls.push({ tool, said: textsIn(takes), fits: values !== null });
        return { kind: "result", call: id, text: values === null ? REFUSED : play(tool, values) };
      });
    } else {
      const read = readAnswer(reply.text, item.answer);
      if (read === null) {
        if (!handedBack) next = [{ kind: "words", text: PUT_RIGHT }];
        handedBack = true;
      } else {
        answers.push(read);
        const topic = item.member === null ? null : (read.ask ?? null);
        if (topic === null) answer = read;
        else {
          const said = item.member?.[topic] ?? "";
          const again = asked.has(topic) ? `I have told you that. ${said}` : said;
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
    refused,
    handedBack,
    passages,
    shown: shown.join("\n"),
  };
}

export const nextTurn = (item: Item, replies: readonly Reply[]): readonly Message[] | null => walk(item, replies).next;

export const topicsAsked = (walked: Walk): readonly string[] =>
  walked.answers.flatMap(({ ask }) => (typeof ask === "string" ? [ask] : []));
