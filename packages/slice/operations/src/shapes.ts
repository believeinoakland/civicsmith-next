// Values as they enter from outside: each reader checks types alone and answers the value with its own fields. What a
// request or a sweep says is judged field by field in `fields.ts`. Pure.
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { FrequencyReason, StandingProposal, StandingWordsItem, StandingWork } from "../contract.ts";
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

/** One of the four grounds of an expunging, with the order or the demand it names. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function expungeGround(value: unknown): ExpungeGround | null {
  if (!isObject(value)) return null;
  const names = (...keys: readonly string[]) =>
    keysAre(value, ["ground", ...keys]) && keys.every((key) => isText(value[key]));
  const fits =
    value.ground === "court_order"
      ? names("order")
      : value.ground === "lawful_demand"
        ? names("demandKind", "demand")
        : isOneOf(value.ground, ["unlawful_to_hold", "confidential"]) && names();
  return fits ? (value as ExpungeGround) : null;
}

export function standingWordsItem(value: unknown): StandingWordsItem | null {
  if (!isObject(value)) return null;
  const names = (...keys: readonly string[]) => keysAre(value, keys) && keys.every((key) => isText(value[key]));
  const { act, instead } = value;
  const replaces =
    instead === null ||
    (isObject(instead) &&
      keysAre(instead, ["title", "description"]) &&
      isText(instead.title) &&
      isTextOrNull(instead.description));
  return names("pausedAt") ||
    names("proposal") ||
    names("declined", "project") ||
    (keysAre(value, ["act", "instead"]) && isText(act) && replaces)
    ? (value as StandingWordsItem)
    : null;
}
