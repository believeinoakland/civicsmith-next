// Values as they enter from outside: each reader checks types alone and answers the value with its own fields. Pure.
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { StandingWordsItem } from "../contract.ts";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

const isText = (value: unknown): value is string => typeof value === "string";
/** Whether an object holds exactly the keys given, each a text. */
const names = (value: Loose, ...keys: readonly string[]): boolean =>
  keysAre(value, keys) && keys.every((key) => isText(value[key]));

/** One of the four grounds of an expunging, with the order or the demand it names. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function expungeGround(value: unknown): ExpungeGround | null {
  if (!isObject(value)) return null;
  const fits = {
    court_order: () => names(value, "ground", "order"),
    lawful_demand: () => names(value, "ground", "demandKind", "demand"),
    unlawful_to_hold: () => names(value, "ground"),
    confidential: () => names(value, "ground"),
  };
  const { ground } = value;
  return isText(ground) && Object.hasOwn(fits, ground) && fits[ground as keyof typeof fits]()
    ? (value as ExpungeGround)
    : null;
}

export function standingWordsItem(value: unknown): StandingWordsItem | null {
  if (!isObject(value)) return null;
  const { act, instead } = value;
  const replaces =
    instead === null ||
    (isObject(instead) &&
      keysAre(instead, ["title", "description"]) &&
      isText(instead.title) &&
      (instead.description === null || isText(instead.description)));
  return names(value, "whole") ||
    names(value, "pausedAt") ||
    names(value, "proposal") ||
    names(value, "declined", "project") ||
    (keysAre(value, ["act", "instead"]) && isText(act) && replaces)
    ? (value as StandingWordsItem)
    : null;
}
