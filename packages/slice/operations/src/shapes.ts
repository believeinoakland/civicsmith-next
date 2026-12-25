// Values as they enter from outside: each reader checks types alone and answers the value with its own fields. What a
// request or a sweep says is judged field by field in `fields.ts`. Pure.
import type { FrequencyReason } from "@civicsmith/slice-standing-acts";
import type { StandingProposal, StandingWork } from "../contract.ts";
import { ARCHIVE_SAVES, isObject, PAGES_AS } from "./fields.ts";

type Loose = { readonly [key: string]: unknown };

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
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

export function standingWork(value: unknown): StandingWork | null {
  if (!isObject(value) || !keysAre(value, ["of", "gather", "project"]) || !isText(value.gather)) return null;
  // canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
  const fits = value.of === "sweep" ? isText(value.project) : value.of === "request" && isTextOrNull(value.project);
  return fits ? (value as StandingWork) : null;
}

export function standingProposal(value: unknown): StandingProposal | null {
  if (!isObject(value) || !isText(value.why)) return null;
  const holds = (keys: readonly string[]) => keysAre(value, ["of", "why", "project", ...keys]);
  switch (value.of) {
    case "watch":
      return holds(["document", "page", "archiveSave", "until"]) &&
        isText(value.document) &&
        isTextOrNull(value.project) &&
        isOneOf(value.page, PAGES_AS) &&
        isOneOf(value.archiveSave, ARCHIVE_SAVES) &&
        isTextOrNull(value.until)
        ? (value as StandingProposal)
        : null;
    case "request":
      return holds(["fields"]) && isObject(value.fields) && isTextOrNull(value.project)
        ? (value as unknown as StandingProposal)
        : null;
    case "sweep":
      return holds(["fields"]) && isObject(value.fields) && isText(value.project)
        ? (value as unknown as StandingProposal)
        : null;
    default:
      return null;
  }
}
