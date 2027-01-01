// What several of these screens share: their addresses, the panel of a public page, and the fields of a sign-in.

import type { Device } from "@civicsmith/kernel-credentials";
import type { TeamPage } from "@civicsmith/slice-public-read";
import {
  called,
  field,
  HANDED,
  layout,
  link,
  type Missing,
  type Phrase,
  type Reading,
  row,
  type SignsIn,
  said,
  screenAddress,
  strong,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";

/** The address parts of each screen. */
export const AT = {
  front: [],
  tour: ["how-we-work", ":subject"],
  join: ["join", ":subject"],
  setup: HANDED.claim,
  forgot: ["forgot-password"],
  newPassword: HANDED.password_reset,
  doorbell: ["hand-over"],
  give: ["give"],
  about: ["about"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** Where the published cases are listed, and each one's own page: addresses fixed for good by `slice/public-read`'s
 *  `publicPath`. */
export const CASES = "/public/cases";
export const caseAddress = (id: string): string => `${CASES}/${encodeURIComponent(id)}`;
/** The team's logo, as a file. */
const LOGO_FILE = "/public/logo";
/** The team's public signing keys, as a file the checker reads. */
export const KEYS_FILE = "/public/keys";

/** The team's name as people read it: the one it shows, or its short name; `null` where neither can be told. */
// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
export const nameOf = ({ identity: { team } }: Pick<TeamPage, "identity">): string | null =>
  typeof team === "string" ? null : (team.displayName ?? team.slug);

/** Where the team's logo is, or `null` where it has none or that isn't known. */
export const logoOf = (team: Reading<TeamPage>): string | null =>
  team.is === "read" && team.value.identity.logo !== null ? LOGO_FILE : null;

type IconName = Parameters<typeof withIcon>[0];
/** The screens at work in the team that a line here says to go to, each as a way to it: its address, name and icon. This
 *  is the one place that says so. */
const WORK = {
  account: ["/app/account", "screen.account.title", "subject"],
  add: ["/app/add", "screen.add.title", "add"],
  places: ["/app/places", "screen.places.title", "group"],
  providers: ["/app/ai-providers", "screen.ai-providers.title", "machine"],
  security: ["/app/security", "screen.security.title", "status"],
  settings: ["/app/settings", "screen.settings.title", "settings"],
} as const satisfies Readonly<Record<string, readonly [address: string, name: Phrase, icon: IconName]>>;
/** The way to one of them, for a member, under the line that names it. */
export const wayTo = (screen: keyof typeof WORK): View => {
  const [address, name, icon] = WORK[screen];
  return layout("links", link(address, withIcon(icon, said(name))));
};

export const toFront: View = link(screenAddress(AT.front), said("screen.front.to"));

/** A handle as somebody typed it: phones begin a line with a capital, and no handle has one. */
export const handleTyped = (text: string): string => text.trim().toLowerCase();

/** The least length of a password (`kernel/credentials` refuses a shorter one). */
// canon:xg0af9 — A password has at least 12 characters
const PASSWORD_LEAST = 12;

/** A new password, asked twice, since nobody sees what they type. */
export const newPasswordFields = (
  label: "screen.entry.password" | "screen.entry.new-password" = "screen.entry.new-password",
): readonly View[] => [
  field({
    name: "password",
    label,
    help: "screen.entry.password-help",
    takes: "password",
    autocomplete: "new-password",
  }),
  field({
    name: "again",
    label: "screen.entry.again",
    help: "screen.entry.again-help",
    takes: "password",
    autocomplete: "new-password",
  }),
];
/** The password given in those fields, or what is missing. */
export function newPassword(typed: (field: string) => string): string | Missing {
  const password = typed("password");
  if ([...password].length < PASSWORD_LEAST) return { missing: "screen.entry.password-short" };
  return password === typed("again") ? password : { missing: "screen.entry.passwords-differ" };
}

export type Computer = "own" | "shared";
/** Whose device this is. Nothing is chosen beforehand but what whoever signed in here last said: that it is their own. */
// canon:cagrsg — Your team's page
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const computerField = (stands: Computer | null, choose: (computer: Computer) => void): View =>
  field({
    name: "computer",
    label: "screen.entry.device",
    takes: {
      one: [
        { value: "own", words: said("screen.entry.device-own") },
        { value: "shared", words: said("screen.entry.device-shared") },
      ],
    },
    choices: "plain",
    atOnce: { stands: stands ?? "", choose: (value) => choose(value === "own" ? "own" : "shared") },
  });

/** What kind of thing this browser runs on, as it says itself, or `null` where it doesn't: a phone, a tablet or a
 *  computer, and nothing finer is read of it. A tablet that asks for a computer's pages is told by its touching. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export function deviceHere(
  browser: Partial<Pick<Navigator, "userAgent" | "maxTouchPoints">> | undefined = globalThis.navigator,
): Device | null {
  const says = browser?.userAgent ?? "";
  if (/\b(?:Smart-?TV|TV|CrKey)\b/i.test(says)) return null;
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(says)) return "tablet";
  if (/iPhone|iPod|Mobi/i.test(says)) return "phone";
  if (/Macintosh/.test(says)) return (browser?.maxTouchPoints ?? 0) > 1 ? "tablet" : "computer";
  return /Windows NT|X11|CrOS/.test(says) ? "computer" : null;
}

/** What the shell is told of the device a session begins on, by what the sign-in itself said. */
export const signsOn = ({ computer }: { readonly computer?: unknown }): SignsIn =>
  computer === "own" ? "own_device" : "shared_device";

/** What stands in place of an act that somebody signed in can't take, since it is for those without an account. */
export const alreadyIn = ({ member }: { readonly member: string }, why: Phrase): View =>
  done(said({ key: "screen.shell.signed-in-as", values: { member } }), said(why));

/** That something is done: the first words in bold, then what follows from it. */
export const done = (is: View, ...then: readonly View[]): View =>
  layout(
    "sheet",
    row({ mark: withIcon("accepted"), words: [strong(is), ...then.flatMap((one) => [called(" "), one])] }),
  );

/** That an answer is kept, said beside it. */
// canon:f02fb3 — Set up your team's Civicsmith
export const saved = (...given: readonly ViewPart[]): View =>
  row({ mark: withIcon("accepted"), words: [said("screen.setup.saved"), called(" "), ...given] });

/** What a new password loses where the old one was forgotten, said before it is set. */
// canon:91cyry — Choose a new password
// canon:4bdaaa — Forgot your password
export const forgottenLoses: View = layout("note", said("screen.entry.forgotten-loses"));

export const toSignIn: View = layout("acts", link(screenAddress(AT.front), said("screen.entry.to-sign-in")));
