// The settings the list of AIs hands an adapter: whether the AI searches by itself, what the adapter goes by, and the
// fields added to every request in the form's own words. Each form names the ones it takes, so that a list this release
// does not read is known as one, and nothing in it could have a call kept, or a tool offered that is not ours.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import type { OwnSearchGiven } from "../../contract.ts";
import { type Fields, isFields, isText } from "../values.ts";

type Test = (value: unknown) => boolean;
export const isFlag: Test = (value) => typeof value === "boolean";
export const isOneOf =
  (...words: readonly (string | null)[]): Test =>
  (value) =>
    (words as readonly unknown[]).includes(value);
/** The address of a provider's own, where the form does not know it. */
const isBase: Test = (value) => isText(value) && URL.canParse(value) && new URL(value).protocol === "https:";

const SEARCHES: { readonly [G in OwnSearchGiven]: true } = {
  none: true,
  results_given: true,
  results_not_given: true,
};
const isGiven = (value: unknown): value is OwnSearchGiven => isText(value) && Object.hasOwn(SEARCHES, value);

/** Whether the AI searches by itself, by the fact in its settings: what is not known counts as no search. */
export function searchIn(settings: JsonValue): OwnSearchGiven {
  const fact = isFields(settings) ? settings.search : undefined;
  return isFields(fact) && fact.known === true && isGiven(fact.value) ? fact.value : "none";
}

const isSearchFact: Test = (value) =>
  value === undefined || (isFields(value) && (value.known === false || (value.known === true && isGiven(value.value))));

/** What one form takes: `own`, what the adapter goes by, each with its test; and `fields`, those of a request. */
export type Taken = { readonly own: { readonly [name: string]: Test }; readonly fields: readonly string[] };

export const readsSettings =
  ({ own, fields }: Taken) =>
  (settings: JsonValue): boolean =>
    isFields(settings) &&
    isSearchFact(settings.search) &&
    Object.entries(settings).every(
      ([name, value]) =>
        name === "search" ||
        (name === "base" ? isBase(value) : Object.hasOwn(own, name) ? own[name]?.(value) : fields.includes(name)),
    );

/** The fields that settings add to a request. */
export function addedBy({ fields }: Taken, settings: JsonValue): { readonly [field: string]: JsonValue } {
  if (!isFields(settings)) return {};
  return Object.fromEntries(Object.entries(settings).filter(([name]) => fields.includes(name))) as {
    readonly [field: string]: JsonValue;
  };
}

export const ownOf = (settings: JsonValue): Fields => (isFields(settings) ? settings : {});
