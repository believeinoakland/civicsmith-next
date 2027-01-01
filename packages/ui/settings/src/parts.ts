// What several of these screens share: their addresses, pages of a list, and the look of what is done.

import type { IdentitySettings } from "@civicsmith/slice-public-read";
import type { IconName } from "@civicsmith/ui-assets";
import {
  called,
  type HandedLink,
  handedAddress,
  layout,
  link,
  type Phrase,
  paragraph,
  press,
  type Reading,
  row,
  type ScreenView,
  said,
  screenAddress,
  strong,
  thing,
  together,
  toKeep,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  settings: ["app", "settings"],
  account: ["app", "account"],
  recoveryCodes: ["app", "recovery-codes"],
  ties: ["app", "ties"],
  notes: ["app", "notes"],
  // That of `ui/wizards`, and the two of `ui/ai`, as their contracts have them.
  wizards: ["app", "wizards"],
  yourAi: ["app", "your-ai"],
  aiProviders: ["app", "ai-providers"],
  identity: ["app", "team-identity"],
  members: ["app", "members", ":subject"],
  team: ["app", "team", ":subject"],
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

/** The way to Your notes, only where the program has what keeps them: until then nothing leads to the screen, since it
 *  could do nothing. */
export const toNotes = (offers: ScreenView<unknown, unknown>["offers"]): readonly Way[] =>
  offers(OPS.notes) ? [["notes", "screen.notes.title", "case"]] : [];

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

/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T | undefined> | undefined): Reading<T> =>
  (reading ?? { is: "waiting" }) as Reading<T>;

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

// ---- hours and days ----

const HOUR = 3_600_000;
/** The beginning of the hour an instant is in. */
export const hourOf = (instant: number): number => Math.floor(instant / HOUR) * HOUR;
/** The instant a day (`YYYY-MM-DD`) begins in a zone. */
export function midnight(day: string, zone: string): number {
  const utc = Date.parse(`${day}T00:00:00Z`);
  const ahead = (at: number): number => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    }).formatToParts(at);
    const { year, month, day: on, hour, minute } = Object.fromEntries(parts.map(({ type, value }) => [type, +value]));
    return Date.UTC(year ?? 0, (month ?? 1) - 1, on, hour, minute) - at;
  };
  // The second time by what the zone is ahead at the instant found, since that may have changed on that day.
  return utc - ahead(utc - ahead(utc));
}

// ---- a project ----

/** Where the member stands in each project that something names: it gives the name of one they see, and refuses any other
 *  as though there were none. */
export type Standings = readonly Reading<Answer<"projectStanding">>[];
/** A project by its name, which leads to its page. One whose name the member isn't given is "a project", with no way to
 *  it, so that nothing says whether there is one they may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function projectNamed(id: string, standings: Standings): View {
  const held = standings.find((one) => one.is === "read" && String(one.value.project) === id);
  if (held?.is !== "read") return said("screen.ties.a-project");
  const name = called(held.value.name);
  return thing({ kind: "project", id, name, card: [name] });
}

// ---- members, and what is handed to somebody ----

/** A member by their handle, which leads to what they are in the team; the card says what is given of them. */
// canon:zyv5at — Other members are named by their handle, as the record shows them
export const memberNamed = (handle: string, ...card: readonly ViewPart[]): View =>
  thing({ kind: "member", id: handle, name: called(handle), card: [called(handle), ...card] });

/** A link that was made, shown the one time it is answered, with what it is: whoever made it sends it themselves. It is
 *  made of the team's public address, or while that is unknown or unread the one this page was opened at, which leads to
 *  the same place. */
// canon:rj5yxh — Civicsmith sends no email
export const handed = (
  identity: Reading<IdentitySettings>,
  link: HandedLink,
  secret: string,
  ...says: readonly View[]
) =>
  layout(
    "stack",
    paragraph(...says),
    toKeep({
      text: `${(identity.is === "read" ? identity.value.origin : null) ?? globalThis.location?.origin ?? ""}${handedAddress(link, secret)}`,
      once: true,
    }),
  );
