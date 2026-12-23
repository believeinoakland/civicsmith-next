// Values as they enter from outside: each reader checks types alone and answers the value with its own fields. What a
// subject says is judged in `subjects.ts`. Pure.
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type {
  FollowProposal,
  FollowSettings,
  FollowSubject,
  FollowWordsItem,
  FollowWork,
  MarkedItem,
  WatchRef,
} from "../contract.ts";
import { CADENCES, isObject } from "./values.ts";

type Loose = { readonly [key: string]: unknown };

export const PAGES_AS = ["as_served", "as_seen"];
export const ACCESSES = ["open", "account", "fee"];
export const ARCHIVE_SAVES = ["ask", "declined", "team_setting"];
export const IDENTIFIERS = ["filer", "license", "docket", "registration", "other"];
export const WATCHES = ["follow", "address", "duty", "question"];
export const SUBJECTS = ["body", "register", "register_query", "dataset", "policy_portal"];

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isTexts = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every(isText);
const isOneOf = (value: unknown, words: readonly string[]): boolean => isText(value) && words.includes(value);

const isPeriod = (value: unknown): boolean =>
  isObject(value) && keysAre(value, ["from", "until"]) && isText(value.from) && isTextOrNull(value.until);
const isAbout = (value: unknown): boolean =>
  value === null ||
  (isObject(value) &&
    keysAre(value, ["of", "id"]) &&
    isOneOf(value.of, ["proceeding", "standard", "entity"]) &&
    isText(value.id));

export function followSubject(value: unknown): FollowSubject | null {
  if (!isObject(value)) return null;
  const fits = ((): boolean => {
    switch (value.of) {
      case "body":
        return keysAre(value, ["of", "body", "period"]) && isText(value.body) && isPeriod(value.period);
      case "register":
        return keysAre(value, ["of", "address", "about"]) && isText(value.address) && isAbout(value.about);
      case "register_query":
        return (
          keysAre(value, ["of", "address", "identifier", "is", "entity"]) &&
          isText(value.address) &&
          isText(value.identifier) &&
          isOneOf(value.is, IDENTIFIERS) &&
          isTextOrNull(value.entity)
        );
      case "dataset":
        return keysAre(value, ["of", "address", "key"]) && isText(value.address) && isText(value.key);
      case "policy_portal":
        return keysAre(value, ["of", "listings", "under"]) && isTexts(value.listings) && isTexts(value.under);
      default:
        return false;
    }
  })();
  return fits ? (value as unknown as FollowSubject) : null;
}

export const followSettings = (value: unknown): FollowSettings | null =>
  isObject(value) &&
  keysAre(value, ["every", "page", "access", "archiveSave"]) &&
  isOneOf(value.every, CADENCES) &&
  isOneOf(value.page, PAGES_AS) &&
  isOneOf(value.access, ACCESSES) &&
  isOneOf(value.archiveSave, ARCHIVE_SAVES)
    ? (value as FollowSettings)
    : null;

export const followProposal = (value: unknown): FollowProposal | null =>
  isObject(value) &&
  keysAre(value, ["subject", "settings", "project", "until", "why"]) &&
  followSubject(value.subject) !== null &&
  followSettings(value.settings) !== null &&
  isTextOrNull(value.project) &&
  isTextOrNull(value.until) &&
  isText(value.why)
    ? (value as unknown as FollowProposal)
    : null;

export const followWork = (value: unknown): FollowWork | null =>
  isObject(value) && keysAre(value, ["want", "project"]) && isText(value.want) && isTextOrNull(value.project)
    ? (value as FollowWork)
    : null;

export const markedItem = (value: unknown): MarkedItem | null =>
  isObject(value) && keysAre(value, ["kind", "id"]) && isText(value.kind) && isText(value.id)
    ? (value as MarkedItem)
    : null;

export const watchRef = (value: unknown): WatchRef | null =>
  isObject(value) && keysAre(value, ["of", "id"]) && isOneOf(value.of, WATCHES) && isText(value.id)
    ? (value as WatchRef)
    : null;

export const watchAnswer = (value: unknown): { readonly keep: string } | "stop" | null => {
  if (value === "stop") return value;
  return isObject(value) && keysAre(value, ["keep"]) && isText(value.keep) ? { keep: value.keep } : null;
};

export const meetingsOf = (value: unknown): { readonly body: string; readonly notice: string } | null =>
  isObject(value) && keysAre(value, ["body", "notice"]) && isText(value.body) && isText(value.notice)
    ? (value as { readonly body: string; readonly notice: string })
    : null;

/** What an expunging names: an object of one of the three forms, with its own fields alone. */
export function followWords(value: unknown): FollowWordsItem | null {
  if (!isObject(value)) return null;
  const isOne =
    (keysAre(value, ["follow"]) && isText(value.follow)) ||
    (keysAre(value, ["flagged"]) && markedItem(value.flagged) !== null) ||
    (keysAre(value, ["proposal"]) && isText(value.proposal));
  return isOne ? (value as FollowWordsItem) : null;
}

/** A ground of one of the four forms, each with its own fields alone; whether an order or a demand is named in them is
 *  judged by the act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function expungeGround(value: unknown): ExpungeGround | null {
  if (!isObject(value)) return null;
  const isOne =
    (keysAre(value, ["ground"]) && isOneOf(value.ground, ["unlawful_to_hold", "confidential"])) ||
    (keysAre(value, ["ground", "order"]) && value.ground === "court_order" && isText(value.order)) ||
    (keysAre(value, ["ground", "demandKind", "demand"]) &&
      value.ground === "lawful_demand" &&
      isText(value.demandKind) &&
      isText(value.demand));
  return isOne ? (value as ExpungeGround) : null;
}
