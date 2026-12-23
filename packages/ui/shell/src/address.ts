// Which screen an address opens, and the address a screen has.

import type { Address, AnyScreen, Place } from "../contract.ts";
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
  const about: { subject: string | null; within: string | null } = { subject: null, within: null };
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

export type Opened = { readonly screen: HeldScreen; readonly address: Address };

/** The screens by their addresses, places and the kinds they open. */
export type ScreenMap = {
  readonly screens: readonly HeldScreen[];
  readonly open: (path: string) => Opened | null;
  readonly leading: (place: Place) => HeldScreen | null;
  readonly opening: (kind: string) => HeldScreen | null;
};

function once<K>(held: Map<K, HeldScreen>, key: K, screen: HeldScreen, what: string): void {
  if (held.has(key)) throw new Error(`two screens have ${what} ${String(key)}`);
  held.set(key, screen);
}

export function mapOf(given: readonly AnyScreen[]): ScreenMap {
  const screens = given.map(heldScreen);
  const ids = new Map<string, HeldScreen>();
  const addresses = new Map<string, HeldScreen>();
  const places = new Map<Place, HeldScreen>();
  const kinds = new Map<string, HeldScreen>();
  for (const screen of screens) {
    once(ids, screen.id, screen, "the id");
    once(addresses, screen.at.map((part) => (part.startsWith(":") ? ":" : part)).join("/"), screen, "the address");
    if (screen.opensPlace === true && screen.place !== undefined) once(places, screen.place, screen, "the place");
    for (const kind of screen.opens ?? []) once(kinds, kind, screen, "the kind");
  }
  // Of two that match, the one with more words of its own is meant: `question/new` before `question/:subject`.
  const own = ({ at }: HeldScreen): number => at.filter((part) => !part.startsWith(":")).length;
  const tried = [...screens].sort((a, b) => own(b) - own(a));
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
    opening: (kind) => kinds.get(kind) ?? null,
  };
}
