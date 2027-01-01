// What asking a list of items takes, before any is asked.

import type { Item, Span } from "../contract.ts";
import { COUNT_DAYS, NOT_COUNTED } from "./count.ts";
import { NO_PASSAGE, PUT_RIGHT, READ_BEFORE, REFUSED, REQUESTED } from "./told.ts";
import { CALLS_MOST, foundAs, openingWords, SEARCH_MOST, TOLD_BEFORE, walk } from "./walk.ts";

const longest = (lengths: readonly number[]): number => lengths.reduce((most, length) => Math.max(most, length), 0);

/** How many times as long as its first message each later one of an exchange is counted. */
const BACK_MOST = 3;

/** The most that all the results of one asking's calls can come to: each passage found once and read once, and beside
 *  that, for every call, the longest answer that shows nothing new. */
function resultsMost({ held, tools }: Item): number {
  const found = JSON.stringify(held.map(foundAs)).length;
  const read = held.reduce((sum, { id, title, text }) => sum + id.length + title.length + text.length + 4, 0);
  const again = JSON.stringify(
    held
      .map(({ id }) => ({ passage: id }))
      .sort((a, b) => b.passage.length - a.passage.length)
      .slice(0, SEARCH_MOST),
  );
  const counting = tools.some(({ name }) => name === COUNT_DAYS.name) ? [NOT_COUNTED] : [];
  return (
    found +
    read +
    CALLS_MOST * longest([again, REFUSED, READ_BEFORE, NO_PASSAGE, REQUESTED, ...counting].map((text) => text.length))
  );
}

export function sizeOf(items: readonly Item[]): {
  readonly calls: Span;
  readonly characters: Span;
  readonly pictures: Span;
} {
  const calls = { low: 0, high: 0 };
  const characters = { low: 0, high: 0 };
  const pictures = { low: 0, high: 0 };
  for (const item of items) {
    const { times, turns } = item;
    calls.low += times;
    calls.high += times * turns;
    const first = item.through === undefined ? null : walk(item, []).next;
    if (first !== null && "kind" in first) {
      // Each message is a conversation of its own. One that goes back has the matter again, with what was found of each answer.
      const most = first.told.length + first.text.length;
      characters.low += times * most;
      characters.high += times * most * (1 + (turns - 1) * BACK_MOST);
      continue;
    }
    const opening = item.told.length + JSON.stringify(item.tools).length + openingWords(item).length;
    const said = longest(Object.values(item.member ?? {}).map((text) => TOLD_BEFORE.length + text.length));
    // Every turn sends all before it again, and each adds the member's words or a request to put the answer right.
    const added = (Math.max(said, PUT_RIGHT.length) * turns * (turns - 1)) / 2;
    characters.low += times * opening;
    characters.high += times * (turns * opening + (turns - 1) * resultsMost(item) + added);
    if (item.page !== null) {
      pictures.low += times;
      pictures.high += times * turns;
    }
  }
  return { calls, characters, pictures };
}
