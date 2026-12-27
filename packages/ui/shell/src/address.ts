// Which screen an address opens, and the address a screen has.

import type { Address, AnyScreen, HandedLink, Landmark, Place, ReviewLink } from "../contract.ts";
import { type HeldScreen, heldScreen } from "./screen.ts";

const SUBJECT = ":subject";
const WITHIN = ":within";
/** The longest a part of an address may be. */
const PART_MOST = 2_000;

export const screenAddress = (at: readonly string[], about: Partial<Address> = {}): string => {
  const parts: string[] = [];
  for (const one of at) {
    const value = one === SUBJECT ? about.subject : one === WITHIN ? about.within : one;
    // What an address leaves out it leaves out to the end, so that no part is read as another's.
    if (value === undefined || value === null) break;
    parts.push(encodeURIComponent(value));
  }
  return `/${parts.join("/")}`;
};

export const HANDED: Readonly<Record<HandedLink, readonly string[]>> = {
  invitation: ["join"],
  join_link: ["join", "team"],
  password_reset: ["new-password"],
  claim: ["setup"],
  review_copy: ["review"],
};
export const handedAddress = (kind: HandedLink, secret: string): string =>
  `${screenAddress(HANDED[kind])}#${encodeURIComponent(secret)}`;

// Neither id holds a slash, so what follows the second is the secret, whatever it is made of.
export const reviewSecret = ({ project, grant, secret }: ReviewLink): string => [project, grant, secret].join("/");
export function readReviewSecret(text: string): ReviewLink | null {
  const [project, grant, ...rest] = text.split("/");
  const secret = rest.join("/");
  return project && grant && secret ? { project, grant, secret } : null;
}

/** The secret a link's address carries after its `#`, or none. */
export function secretIn(hash: string): string | null {
  const text = hash.replace(/^#/, "").slice(0, PART_MOST);
  if (text === "") return null;
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

const decoded = (part: string): string | null => {
  try {
    const text = decodeURIComponent(part);
    return text === "" || text.length > PART_MOST ? null : text;
  } catch {
    return null;
  }
};

function matched(at: readonly string[], parts: readonly string[]): Address | null {
  if (parts.length > at.length) return null;
  const about: { subject: string | null; within: string | null; secret: null } = {
    subject: null,
    within: null,
    secret: null,
  };
  for (const [index, one] of at.entries()) {
    const given = parts[index];
    const named = one === SUBJECT || one === WITHIN;
    if (given === undefined) {
      if (named) continue;
      return null;
    }
    if (one === SUBJECT) about.subject = given;
    else if (one === WITHIN) about.within = given;
    else if (one !== given) return null;
  }
  return about;
}

const isNamed = (part: string | undefined): boolean => part === SUBJECT || part === WITHIN;
/** How many of an address's parts are words of its own, by which one of two that match is chosen. */
const own = (at: readonly string[]): number => at.filter((part) => !isNamed(part)).length;
/** Whether some address would open either of two, with nothing to choose between them. */
function clash(one: readonly string[], other: readonly string[]): boolean {
  if (own(one) !== own(other)) return false;
  const least = (at: readonly string[]): number => at.findLastIndex((part) => !isNamed(part)) + 1;
  const from = Math.max(least(one), least(other));
  if (from > Math.min(one.length, other.length)) return false;
  return one.slice(0, from).every((part, at) => isNamed(part) || isNamed(other[at]) || part === other[at]);
}

export type Opened = { readonly screen: HeldScreen; readonly address: Address };

/** The screens by their addresses, places and the kinds they open. */
export type ScreenMap = {
  readonly screens: readonly HeldScreen[];
  readonly open: (path: string) => Opened | null;
  readonly leading: (place: Place) => HeldScreen | null;
  readonly landmark: (mark: Landmark) => HeldScreen | null;
  readonly opening: (kind: string) => HeldScreen | null;
  /** The screen opened with what the program that keeps keys sent the browser back with. */
  readonly taking: HeldScreen | null;
};

function once<K>(held: Map<K, HeldScreen>, key: K, screen: HeldScreen, what: string): void {
  if (held.has(key)) throw new Error(`two screens have ${what} ${String(key)}`);
  held.set(key, screen);
}

export function mapOf(given: readonly AnyScreen[]): ScreenMap {
  const screens = given.map(heldScreen);
  const ids = new Map<string, HeldScreen>();
  const places = new Map<Place, HeldScreen>();
  const landmarks = new Map<Landmark, HeldScreen>();
  const kinds = new Map<string, HeldScreen>();
  const taking = new Map<"brought", HeldScreen>();
  for (const screen of screens) {
    once(ids, screen.id, screen, "the id");
    const other = screens.find((one) => one !== screen && clash(one.at, screen.at));
    if (other !== undefined) throw new Error(`two screens have the address ${screenAddress(screen.at)}`);
    if (screen.opensPlace === true && screen.place !== undefined) once(places, screen.place, screen, "the place");
    if (screen.landmark !== undefined) once(landmarks, screen.landmark, screen, "the landmark");
    if (screen.takesBrought === true) once(taking, "brought", screen, "what is");
    for (const kind of screen.opens ?? []) once(kinds, kind, screen, "the kind");
  }
  // Of two that match, the one with more words of its own is meant: `question/new` before `question/:subject`.
  const tried = [...screens].sort((a, b) => own(b.at) - own(a.at));
  return {
    screens,
    open(path) {
      const parts = path.split("/").filter((part) => part !== "");
      const given = parts.map(decoded);
      if (given.some((part) => part === null)) return null;
      for (const screen of tried) {
        const address = matched(screen.at, given as readonly string[]);
        if (address !== null) return { screen, address };
      }
      return null;
    },
    leading: (place) => places.get(place) ?? null,
    landmark: (mark) => landmarks.get(mark) ?? null,
    opening: (kind) => kinds.get(kind) ?? null,
    taking: taking.get("brought") ?? null,
  };
}

export const refuseClashes = (screens: readonly AnyScreen[]): void => {
  mapOf(screens);
};
