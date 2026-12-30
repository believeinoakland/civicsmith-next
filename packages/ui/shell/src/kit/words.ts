// What a view says: Civicsmith's words by their keys, what people wrote, what a machine checks, and dates and figures.

import type { View, ViewPart } from "../../contract.ts";
import { type Content, contentOf, element, made, type Phrase, parts, several } from "../view.ts";

export const said = (word: Phrase): View => made({ is: "said", said: word });

// canon:sbqqjh — A serif for words people wrote, a sans for Civicsmith's words, a monospaced face only for identifiers a machine checks
export const written = (text: string): View => made(element("span", { class: "rec" }, [{ is: "text", text }]));
export const explained = (words: string | null, as?: "quoted"): View =>
  words === null || words.trim() === ""
    ? said("screen.shell.no-explanation")
    : written(as === "quoted" ? `“${words}”` : words);
export function foundIn(text: string, marked: readonly { readonly from: number; readonly to: number }[]): View {
  const words: Content[] = [];
  let until = 0;
  for (const { from, to } of [...marked].sort((one, other) => one.from - other.from)) {
    // Two that lie over each other are marked as one.
    const begins = Math.max(from, until);
    if (to <= begins) continue;
    words.push(
      { is: "text", text: text.slice(until, begins) },
      element("mark", {}, [{ is: "text", text: text.slice(begins, to) }]),
    );
    until = to;
  }
  return made(element("span", { class: "rec" }, [...words, { is: "text", text: text.slice(until) }]));
}
export const called = (text: string): View => made({ is: "text", text });
export const identifier = (text: string): View => made(element("span", { class: "id" }, [{ is: "text", text }]));

// canon:7ke4wp — Numbers line up in columns everywhere
export const figure = (value: number): View => made({ is: "figure", value });
export const day = (value: string): View => made(element("time", { datetime: value }, [{ is: "day", day: value }]));
export const moment = (at: string): View => made(element("time", { datetime: at }, [{ is: "moment", at }]));
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export const age = (at: string): View => made(element("time", { datetime: at }, [{ is: "age", at }]));

export const together = (...given: readonly ViewPart[]): View => made(several(...given.flatMap(parts)));

// canon:h3ek58 — Acts sit under what they act on, never in a distant toolbar
export const forWidth = (wide: View, phone: View): View =>
  made({ is: "narrow", wide: contentOf(wide), phone: contentOf(phone) });
