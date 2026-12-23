// The lane of the team's own text: each item found by its title, its parts, what its owner says of it, and the
// documents its edges name.

import type { Term } from "@civicsmith/found-query";
import type { SqlValue } from "@civicsmith/kernel-store";
import type { TeamHit } from "../contract.ts";
import type { Call } from "./call.ts";
import { type Fragment, fragment, joinedBy } from "./gate.ts";
import { indexLook } from "./index-look.ts";
import { itemMeets } from "./judging.ts";
import type { Found, LookIn } from "./looking.ts";
import type { Way } from "./plan.ts";
import { type ItemHeld, indexedTogether, itemFrom, itemTexts, orderOf } from "./reading.ts";
import { ITEM, ITEM_WORDS } from "./tables.ts";
import { excerptOf, spansOf, termsOf, tokensOf } from "./tokens.ts";
import { ORDER_CHARS, orderedBy, written } from "./values.ts";

type Column = { readonly by: Fragment; readonly of: (one: ItemHeld) => string | number | null };

const COLUMNS: Readonly<Record<string, Column>> = {
  name: { by: fragment`i.title_order`, of: ({ title }) => orderOf(title) },
  type: { by: fragment`i.type`, of: ({ type }) => type },
  state: { by: fragment`i.state`, of: ({ state }) => state },
  changed: { by: fragment`i.changed`, of: ({ changed }) => changed },
};

/** A field of one type's own: every item of another type holds nothing in it. */
function ownColumn(name: string): Column | null {
  const [type = "", field = "", ...more] = name.split(".");
  if (field === "" || more.length > 0) return null;
  const path = `$."${field}"`;
  const held = fragment`json_extract(i.held, ${path as SqlValue})`;
  return {
    by: fragment`CASE WHEN i.type <> ${type} THEN NULL WHEN json_type(i.held, ${path}) = 'array' THEN substr(json_extract(i.held, ${`${path}[0]`}), 1, ${ORDER_CHARS}) WHEN json_type(i.held, ${path}) = 'text' THEN NULL ELSE ${held} END`,
    of: (one) => {
      const value = one.type === type ? one.held[field] : undefined;
      if (value === undefined || value === "undetermined") return null;
      const [first] = typeof value === "number" ? [value] : value;
      return typeof first === "string" ? orderedBy(first) : (first ?? null);
    },
  };
}
export const teamColumn = (name: string): Column | null => COLUMNS[name] ?? ownColumn(name);

/** The condition that an item is where the call looks: named or the project's own, or resting on a document carried
 *  over; in a later batch only the second, since the first were given in the first. */
function whereLooked(call: Call, look: Parameters<LookIn<ItemHeld>>[1]): Fragment {
  const { scope } = look.ask;
  const { documents, isFirst } = look.batch;
  const rests =
    documents === null
      ? fragment`1 = 1`
      : fragment`EXISTS (SELECT 1 FROM json_each(i.documents) AS r WHERE r.value IN (SELECT value FROM json_each(${written(documents)})))`;
  if (scope.named === null) return rests;
  const self = fragment`(i.item IN (SELECT value FROM json_each(${written([...scope.named.others])})) OR (${scope.named.project} IS NOT NULL AND i.project IS ${scope.named.project}))`;
  return isFirst ? fragment`(${self} OR ${rests})` : fragment`(NOT ${self} AND ${rests})`;
}

export const lookInTeam: LookIn<ItemHeld> = (call, look) => {
  const { scope } = look.ask;
  const { documents, isFirst } = look.batch;
  const carried = documents === null ? null : new Set<string>(documents);
  /** Whether an item is looked at for itself, whatever it rests on. */
  const isNamed = (one: ItemHeld): boolean => scope.named !== null && scope.holdsItem(one);
  const rests = (one: ItemHeld) => call.facts.seen(one.documents);
  const inScope = scope.named === null ? null : new Set<string>(scope.named.documents);
  const restsAmong = (one: ItemHeld, among: ReadonlySet<string> | null) =>
    isNamed(one) || among === null ? rests(one) : rests(one).filter((id) => among.has(id));
  return indexLook(call, look, {
    column: teamColumn,
    idColumn: fragment`i.item`,
    id: ({ item }) => item,
    others: () =>
      [...call.fresh.items.values()].filter((one) =>
        isNamed(one) ? isFirst : carried === null || one.documents.some((id) => carried.has(id)),
      ),
    rows: ({ sought, past, order, limit }) =>
      call
        .itemRows(
          (gate) =>
            fragment`SELECT i.* FROM ${ITEM} AS i WHERE ${joinedBy(
              [
                gate.items("i"),
                past,
                whereLooked(call, look),
                ...(sought === null
                  ? []
                  : [
                      fragment`(i.whole = 0 OR i.item_no IN (SELECT rowid FROM ${ITEM_WORDS} WHERE words MATCH ${sought}))`,
                    ]),
                ...(scope.marked === null
                  ? []
                  : [fragment`i.item IN (SELECT value FROM json_each(${written([...scope.marked])}))`]),
                ...(scope.since === null ? [] : [fragment`julianday(i.changed) > julianday(${scope.since})`]),
                ...(scope.awaiting ? [fragment`i.awaits = 1`] : []),
              ],
              " AND ",
            )} ORDER BY ${order} LIMIT ${limit}`,
        )
        .map((row) => itemFrom(call.state, row)),
    admits: (one) => scope.admitsItem(one),
    own: itemMeets,
    rests,
    lookedFor: (one) => restsAmong(one, inScope),
    documents: (one) => restsAmong(one, carried),
    kept: (one) => indexedTogether(itemTexts(one)),
    size: ({ parts }) => parts.reduce((n, { text }) => n + text.length, 0),
  });
};

/** The terms ways look for by words. */
export const termsIn = (ways: readonly Way[]): readonly Term[] =>
  ways.flatMap((way) => way.flatMap((part) => (part.by === "words" ? termsOf(part.words) : [])));

/** An item found, as an answer gives it, with the words of the part that holds the most of those asked. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function teamHit({ thing, undetermined }: Found<ItemHeld>, terms: readonly Term[]): Omit<TeamHit, "key"> {
  const { item, type, title, state, project, changed, parts } = thing;
  const held = parts.map(({ text }) => {
    const tokens = tokensOf(text);
    return terms.filter((term) => spansOf(term, tokens).length > 0).length;
  });
  const most = Math.max(0, ...held);
  const holding = most === 0 ? undefined : parts[held.indexOf(most)];
  return {
    undetermined,
    item,
    type,
    title,
    state,
    project,
    changed,
    excerpt:
      holding === undefined
        ? null
        : { ...excerptOf(holding.text, terms), part: holding.part, machineWritten: holding.machineWritten },
  };
}
