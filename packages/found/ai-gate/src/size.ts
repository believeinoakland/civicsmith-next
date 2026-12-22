// What asking a list of items takes, before any is asked.

import type { Item, Span } from "../contract.ts";

export function sizeOf(items: readonly Item[]): {
  readonly calls: Span;
  readonly characters: Span;
  readonly pictures: Span;
} {
  const calls = { low: 0, high: 0 };
  const characters = { low: 0, high: 0 };
  const pictures = { low: 0, high: 0 };
  const length = (passages: Item["given"]): number =>
    passages.reduce((sum, { id, title, text }) => sum + id.length + title.length + text.length + 6, 0);
  for (const item of items) {
    const opening = item.told.length + JSON.stringify(item.tools).length + item.asked.length + length(item.given);
    // An item with tools takes at least one call to read and one to answer; an interview, one for each thing asked.
    const least = item.tools.length > 0 ? 2 : item.member !== null ? 5 : 1;
    const script = Object.values(item.member ?? {}).join("").length;
    const most = opening + length(item.held) + script;
    const { times, turns } = item;
    calls.low += times * least;
    calls.high += times * turns;
    characters.low += times * least * opening;
    characters.high += times * turns * most;
    if (item.page !== null) {
      pictures.low += times;
      pictures.high += times * turns;
    }
  }
  return { calls, characters, pictures };
}
