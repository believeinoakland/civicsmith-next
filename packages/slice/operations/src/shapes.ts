// Values as they enter from outside: each reader checks types alone and answers the value with its own fields. What a
// request says is judged field by field in `fields.ts`. Pure.
import type { FrequencyReason } from "@civicsmith/slice-standing-acts";
import { isObject } from "./fields.ts";

type Loose = { readonly [key: string]: unknown };

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

const isText = (value: unknown): value is string => typeof value === "string";
const isOneOf = (value: unknown, words: readonly string[]): boolean => isText(value) && words.includes(value);

export function frequencyReason(value: unknown): FrequencyReason | null {
  if (!isObject(value)) return null;
  if (value.reason === "own_words")
    return keysAre(value, ["reason", "words"]) && isText(value.words) ? (value as FrequencyReason) : null;
  return keysAre(value, ["reason"]) &&
    isOneOf(value.reason, ["changes_rarely", "changes_often", "deadline_approaching", "unreliable"])
    ? (value as FrequencyReason)
    : null;
}
