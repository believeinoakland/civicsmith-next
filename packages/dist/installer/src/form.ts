// The form of what the page sends, and of the plan that stands in the account. What is of another form is no plan.
import { type ProfileId, profileId } from "@civicsmith/found-jurisdictions";
import { parseTeamSlug } from "@civicsmith/kernel-grammar";
import { LOCATION_HINTS } from "@civicsmith/kernel-store";
import type { AddressName, Begun, Level, Place, Plan, RemovalAgreed } from "../contract.ts";
import { shortNameFault } from "./cloudflare/names.ts";
import { digestOf, isFields, textIn } from "./read.ts";

const LEVELS: readonly Level[] = ["team", "institution", "enterprise"];

/** An account's id as Cloudflare writes one. */
export const isAccountId = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{32}$/.test(value);

/** Each of a list as `one` reads it, or `null` where it is no list, one can't be read, or one stands in it twice. */
function each<T>(value: unknown, one: (item: unknown) => T | null): readonly T[] | null {
  if (!Array.isArray(value)) return null;
  const read = value.map(one).filter((item) => item !== null);
  return read.length === value.length && new Set(read).size === read.length ? read : null;
}

/** A place, `null` where none was chosen, or `undefined` for what is neither. */
function placeIn(value: unknown): Place | null | undefined {
  if (value === null) return null;
  if (!isFields(value) || Object.keys(value).length !== 1) return undefined;
  const { near, kept_in } = value;
  const hint = LOCATION_HINTS.find((one) => one === near);
  if (hint !== undefined) return { near: hint };
  return kept_in === "eu" || kept_in === "us" ? { kept_in } : undefined;
}

/** Takes a value from outside and answers the plan it is, holding nothing that no plan has, or `null`. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:zadfe4 — The installer never asks the founder for a token or an account id
export function readPlan(value: unknown): Plan | null {
  if (!isFields(value)) return null;
  const { account } = value;
  const name = parseTeamSlug(value["name"]);
  const aiPrograms = each(value["aiPrograms"], (one) =>
    typeof one === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(one) ? one : null,
  );
  if (!isAccountId(account) || !name.ok || aiPrograms === null) return null;
  const either = { account, name: name.value, aiPrograms };
  if (value["do"] === "update") {
    const version = textIn(value["version"]);
    return version !== null && /^\d+\.\d+\.\d+$/.test(version) ? { ...either, do: "update", version } : null;
  }
  const level = LEVELS.find((one) => one === value["level"]);
  const place = placeIn(value["place"]);
  const profiles = each<ProfileId>(value["profiles"], profileId);
  const { forCopy } = value;
  if (value["do"] !== "install" || shortNameFault(name.value) !== null) return null;
  if (level === undefined || place === undefined || profiles === null || typeof forCopy !== "boolean") return null;
  return { ...either, do: "install", level, place, profiles, forCopy };
}

// ---- one plan and another ----

/** The three numbers of a version, or `null` where it is none. */
const numbersOf = (version: string): readonly number[] | null =>
  /^\d+\.\d+\.\d+$/.test(version) ? version.split(".").map(Number) : null;

/** Whether the first version came before the second, or `null` where one of them is no version. */
export function isBefore(first: string, second: string): boolean | null {
  const [a, b] = [numbersOf(first), numbersOf(second)];
  if (a === null || b === null) return null;
  const at = a.findIndex((number, place) => number !== b[place]);
  return at !== -1 && (a[at] ?? 0) < (b[at] ?? 0);
}

const placeOf = (place: Place | null): string =>
  place === null ? "" : "near" in place ? `near ${place.near}` : `kept in ${place.kept_in}`;

/** Whether work begun by one plan goes on by another. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export function goesOn(begun: Plan, plan: Plan): boolean {
  if (begun.account !== plan.account || begun.name !== plan.name) return false;
  if (begun.do === "update") return plan.do === "update" && isBefore(plan.version, begun.version) === false;
  return (
    plan.do === "install" &&
    begun.level === plan.level &&
    begun.forCopy === plan.forCopy &&
    placeOf(begun.place) === placeOf(plan.place) &&
    [...begun.profiles].sort().join() === [...plan.profiles].sort().join()
  );
}

/** What the mark "finished" says of a plan (`Marks`): the digest of all that it chose, in whatever order. */
export function markOf(plan: Plan): Promise<string> {
  const { account, name } = plan;
  const programs = [...plan.aiPrograms].sort();
  const chosen =
    plan.do === "update" ? [plan.version] : [plan.level, placeOf(plan.place), [...plan.profiles].sort(), plan.forCopy];
  return digestOf(JSON.stringify([plan.do, account, name, programs, chosen]));
}

export function readAddressName(value: unknown): AddressName | null {
  if (!isFields(value)) return null;
  const { account, name } = value;
  return isAccountId(account) && typeof name === "string" ? { account, name } : null;
}

/** The copy that a removal is of. */
export function readRemoval(value: unknown): Pick<RemovalAgreed, "account" | "name"> | null {
  if (!isFields(value)) return null;
  const { account } = value;
  const name = parseTeamSlug(value["name"]);
  return isAccountId(account) && name.ok ? { account, name: name.value } : null;
}
export function readRemovalAgreed(value: unknown): RemovalAgreed | null {
  const of = readRemoval(value);
  const typed = isFields(value) ? textIn(value["typed"]) : null;
  return of === null || typed === null ? null : { ...of, typed };
}

export function readBegun(value: unknown): Begun | null {
  const what = isFields(value) ? value["for"] : null;
  return what === "install" || what === "update" || what === "remove" ? { for: what } : null;
}
