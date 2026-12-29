// What a view holds, for a screen's tests.

import type { WordKey } from "@civicsmith/edge-words";
import type { View } from "../contract.ts";
import { type Content, contentOf, helpOf, type Phrase, parts } from "./view.ts";

const keysOf = (said: Phrase): readonly WordKey[] =>
  typeof said === "string"
    ? [said]
    : [
        said.key,
        ...Object.values(said.values ?? {}).flatMap((value) =>
          typeof value === "object" && value !== null ? keysOf(value) : [],
        ),
      ];

type Seen = { readonly keys: WordKey[]; readonly acts: string[] };

function see(content: Content, seen: Seen): void {
  const all = (many: Iterable<Content>): void => {
    for (const one of many) see(one, seen);
  };
  switch (content.is) {
    case "said":
      seen.keys.push(...keysOf(content.said));
      return;
    case "several":
      return all(content.parts);
    case "placed":
      return see(content.content, seen);
    case "narrow":
      return see(content.wide, seen);
    case "thing":
      return all([content.name, ...content.card.lines]);
    case "headed":
      return see(content.heading, seen);
    case "docked":
      return all([content.beside, content.body, ...(content.foot === null ? [] : [content.foot])]);
    case "letters":
      return see(content.of, seen);
    case "sized":
      return see(content.draw({ letters: () => 0, kept: (_, work) => work() }), seen);
    case "press":
      seen.keys.push(...keysOf(content.options.label), ...keysOf(content.options.means));
      return;
    case "assistant":
      seen.keys.push("screen.shell.open-assistant", "screen.shell.open-assistant-means");
      return;
    case "rows": {
      const { rows, hold, empty } = content.options;
      for (const { mark, words, end, beneath, says } of rows) all([mark, words, end, beneath, says].flatMap(parts));
      all([...parts(hold.until), ...parts(hold.changed), ...parts(hold.acts([]))]);
      if (rows.length === 0) all(parts(empty));
      return;
    }
    case "act":
      seen.acts.push(content.op);
      if (content.options.label !== undefined) seen.keys.push(...keysOf(content.options.label));
      return;
    case "field": {
      const { label, help, takes, draft } = content.options;
      seen.keys.push(...keysOf(label), ...helpOf(help).flatMap(keysOf));
      const choices = typeof takes === "object" && !("file" in takes) ? ("one" in takes ? takes.one : takes.any) : [];
      for (const { words, means } of choices) {
        see(contentOf(words), seen);
        if (means !== undefined) seen.keys.push(...keysOf(means));
      }
      return all(parts(draft));
    }
    case "table": {
      const { columns, rows, panel, hold, empty } = content.options;
      for (const { heading, means } of columns)
        seen.keys.push(...keysOf(heading), ...(means === undefined ? [] : keysOf(means)));
      for (const row of rows) {
        for (const { cell, undetermined } of columns) all([...parts(cell(row)), ...parts(undetermined?.(row))]);
        all(parts(panel?.(row)));
      }
      if (hold !== undefined) all([...parts(hold.until), ...parts(hold.changed), ...parts(hold.acts([]))]);
      if (rows.length === 0) all(parts(empty));
      return;
    }
    case "element":
      for (const value of Object.values(content.attributes))
        if (typeof value === "object" && value !== null) all(value.words);
      all(content.children);
      all(content.tip?.lines ?? []);
      return;
    case "text":
    case "figure":
    case "day":
    case "moment":
    case "hour":
    case "age":
    case "keep":
    case "drawn":
  }
}

const seenIn = (view: View): Seen => {
  const seen: Seen = { keys: [], acts: [] };
  see(contentOf(view), seen);
  return seen;
};
export const keysIn = (view: View): readonly WordKey[] => seenIn(view).keys;
export const actsIn = (view: View): readonly string[] => seenIn(view).acts;
