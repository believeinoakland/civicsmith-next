// What several of these screens share: their addresses, pages of a list, and the look of what is done.

import type { IconName } from "@civicsmith/ui-assets";
import {
  called,
  layout,
  link,
  type Phrase,
  press,
  row,
  said,
  screenAddress,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";

/** The address parts of each screen. */
export const AT = {
  settings: ["app", "settings"],
  account: ["app", "account"],
  recoveryCodes: ["app", "recovery-codes"],
  ties: ["app", "ties"],
  notes: ["app", "notes"],
  identity: ["app", "team-identity"],
  members: ["app", "members"],
  team: ["app", "team"],
  places: ["app", "places"],
  security: ["app", "security"],
  updates: ["app", "updates"],
  translations: ["app", "translations"],
  bias: ["app", "bias", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** A way to one of these screens: which, its name, and its icon. */
export type Way = readonly [screen: keyof typeof AT, words: Phrase, icon: IconName];
/** Ways on, a line for each. */
export const waysTo = (...ways: readonly Way[]): View =>
  layout("links", ...ways.map(([screen, words, icon]) => link(screenAddress(AT[screen]), withIcon(icon, said(words)))));

export const space: View = called(" ");
/** Several facts in one line, a dot between them. */
export const line = (...parts: readonly ViewPart[]): View => {
  const shown = parts.filter((part) => part !== null);
  return together(...shown.map((part, index) => (index === 0 ? part : [called(" · "), part])));
};

/** That something is done: the first words in bold, then what follows from it. */
export const done = (is: Phrase, ...then: readonly View[]): View =>
  layout(
    "sheet",
    row({ mark: withIcon("accepted"), words: [strong(said(is)), ...then.flatMap((one) => [space, one])] }),
  );

/** What a member typed in a field, `null` where that is nothing. */
export const orNull = (typed: string): string | null => typed.trim() || null;

// ---- pages of a list ----

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page and back, where there is one. `name` tells the list from another on the same screen. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: IconName, to: Turned): View =>
    press({ key: name, label, means: "screen.settings.page-means", icon, tone: "quiet", does: () => turn(to) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.settings.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.settings.page-next", "next", [...turned, next]),
  );
}
