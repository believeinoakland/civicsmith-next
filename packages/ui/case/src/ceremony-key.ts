// The member's signing key within the ceremony: the one this browser keeps, using another, and making and registering
// one here. The private half is `ui/signing`'s alone.

import { codeWord, say } from "@civicsmith/edge-words";
import type { Actor } from "@civicsmith/kernel-store";
import {
  act,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  type Missing,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  subsection,
  together,
  toKeep,
  turnedAway,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import {
  DEVICE_KEY_NAME,
  deviceKeyFrom,
  KEY_ADVICE,
  KEY_KINDS,
  type KeyBrowser,
  keepKey,
  keptKey,
  keyFileOf,
  type Making,
  type MemberKey,
  makeKey,
  PASSPHRASE_LEAST,
  readKeyFile,
  SIGNING_WORDS,
} from "@civicsmith/ui-signing";
import type { CeremonyView, Held, Kept } from "./ceremony-seen.ts";
import { OPS } from "./ops.ts";
import { missing, note, space, unreadSaid, valueIn, way } from "./parts.ts";

const heldAs = (browser: KeyBrowser, key: MemberKey): Held => ({
  key,
  file: key.kind === "personal" ? keyFileOf(browser, key).name : null,
});
/** What this browser keeps for a member. */
export function keptHere(browser: KeyBrowser, member: Actor): Kept {
  const kept = keptKey(browser, member);
  return kept.ok
    ? { is: "read", held: kept.value === null ? null : heldAs(browser, kept.value) }
    : { is: "refused", why: SIGNING_WORDS[kept.code] };
}

/** The end of a key's public half, by which people tell one from another. */
const ENDING = 8;
export const ending = (key: string): View =>
  together(said("screen.account.key-ending"), space, identifier(key.replace(/=+$/, "").slice(-ENDING)));

/** Whether any key of the member's is accepted now, `null` where that can't be told. */
export const hasKey = ({ readings: { roster } }: CeremonyView): boolean | null =>
  valueIn(roster)?.some(({ accepted }) => accepted) ?? null;

// ---- a way to sign ----

/** By what name a key that comes from its file is chosen. */
const FILE = "file";
/** A screen where something is signed: which key this browser keeps, and which was chosen. */
export type Signs = {
  readonly memory: { readonly kept: Kept; readonly with: string | null };
  readonly remember: (some: { readonly with: string }) => void;
};
export type Way = { readonly value: string; readonly key: MemberKey | null; readonly words: View };

/** The ways to a key that a signature would be accepted under now: the one this browser keeps, which comes first; each
 *  other that a device holds; and the file of any other personal one. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export function waysToSign({ memory: { kept } }: Signs, accepted: readonly string[]): readonly Way[] {
  const held = kept.is === "read" ? kept.held?.key : undefined;
  const here = held !== undefined && accepted.includes(held.key) ? held : null;
  const others = accepted.filter((key) => key !== here?.key);
  const devices = others.flatMap((key) => {
    const device = deviceKeyFrom(key as MemberKey["key"]);
    return device === null ? [] : [device];
  });
  return [
    ...(here === null ? [] : [{ value: here.key, key: here, words: ending(here.key) }]),
    ...devices.map((device) => ({ value: device.key, key: device, words: ending(device.key) })),
    ...(devices.length < others.length ? [{ value: FILE, key: null, words: said("screen.team.copy-key-file") }] : []),
  ];
}
/** The one that signs: as the member chose; else the one this browser keeps, or the only one there is. */
export const wayTaken = ({ memory }: Signs, ways: readonly Way[]): Way | undefined => {
  const isKept = memory.kept.is === "read" && memory.kept.held?.key.key === ways[0]?.value;
  return ways.find(({ value }) => value === memory.with) ?? (ways.length === 1 || isKept ? ways[0] : undefined);
};

/** Choosing the key, and what opens it. `name` tells the fields of one signing from another's. */
export function choosingKey({ remember }: Signs, ways: readonly Way[], taken: Way | undefined, name: string): View {
  return together(
    field({
      name: `${name}-key`,
      label: "screen.team.copy-key",
      takes: { one: ways.map(({ value, words }) => ({ value, words })) },
      choices: "plain",
      atOnce: { stands: taken?.value ?? "", choose: (value) => remember({ with: value }) },
    }),
    taken !== undefined && taken.key === null
      ? field({ name: `${name}-file`, label: "screen.account.key-file", takes: { file: ".json,application/json" } })
      : null,
    taken !== undefined && taken.key?.kind !== "device"
      ? field({
          name: `${name}-passphrase`,
          label: "screen.document.key-passphrase",
          takes: "password",
          autocomplete: "off",
        })
      : null,
    taken?.key?.kind === "device" ? note("screen.team.copy-key-device") : null,
  );
}
/** What is missing of that, before anything is sent. */
export function keyMissing(taken: Way | undefined, { file, typed }: Given, name: string): Missing | null {
  if (taken === undefined) return missing("screen.team.copy-key-needed");
  if (taken.key === null && file(`${name}-file`) === null) return missing("screen.account.key-file-needed");
  return taken.key?.kind !== "device" && typed(`${name}-passphrase`) === ""
    ? missing("screen.document.key-passphrase-needed")
    : null;
}
/** The key itself, once its public half is seen to be one that is accepted; so nothing is signed that would be refused
 *  for the key. */
export async function keyGiven(
  taken: Way,
  { file }: Given,
  name: string,
  accepted: readonly string[],
): Promise<MemberKey | Missing> {
  if (taken.key !== null) return taken.key;
  const chosen = file(`${name}-file`);
  if (chosen === null) return missing("screen.account.key-file-needed");
  const read = await readKeyFile(chosen);
  if (!read.ok) return missing(SIGNING_WORDS[read.code]);
  return accepted.includes(read.value.key) ? read.value : missing("screen.publish.key-not-accepted");
}

// ---- making one here ----

const MEANS = { personal: "screen.account.kind-personal", device: "screen.account.kind-device" } as const;
const BEFORE: Readonly<Record<MemberKey["kind"], readonly Phrase[]>> = {
  personal: ["screen.account.personal-unrecoverable", "screen.account.personal-lost"],
  device: ["screen.account.device-address", "screen.account.device-no-file", "screen.account.device-browser"],
};
const password = (name: string, label: Phrase, help?: Phrase): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: "password", autocomplete: "off" });

/** Makes a key as the member presses, and registers its public half. One that was made and couldn't be registered is kept
 *  at hand for the next press, since another would stand beside it in the device's own list. */
// canon:byydpx — Register a signing key
const register = ({ memory, remember, liking, now }: CeremonyView, member: Actor, kind: MemberKey["kind"]): View =>
  act(OPS.registerOwnKey, {
    label: memory.made === null ? "screen.account.key-make" : "screen.account.key-register-again",
    tone: "primary",
    args: ({ typed }) => {
      if (memory.made !== null) return { key: memory.made.key.key };
      if (kind === "personal" && [...typed("passphrase")].length < PASSPHRASE_LEAST)
        return missing(SIGNING_WORDS.passphrase_short);
      if (kind === "personal" && typed("passphrase") !== typed("passphrase-again"))
        return missing("screen.account.passphrases-differ");
      // The public half is put in once the key is made.
      return { key: "" };
    },
    first: async (args, { typed }) => {
      if (memory.made !== null) return args;
      const date = new Intl.DateTimeFormat(liking.language, { dateStyle: "medium", timeStyle: "short" }).format(now());
      const making: Making =
        kind === "personal"
          ? { kind, passphrase: typed("passphrase") }
          : { kind, named: say({ key: DEVICE_KEY_NAME, values: { date, member } }) };
      const made = await makeKey(window, making);
      if (!made.ok) return missing(SIGNING_WORDS[made.code]);
      remember({ made: heldAs(window, made.value) });
      return { key: made.value.key };
    },
    then: () => remember({ registered: true, told: null }),
  });

function making(view: CeremonyView, member: Actor): View {
  const { memory, remember } = view;
  const { made } = memory;
  const kind = made?.key.kind ?? memory.kind;
  return form(
    note("screen.account.key-new-says"),
    note(KEY_ADVICE),
    made !== null
      ? note("screen.account.key-unregistered")
      : field({
          name: "key-kind",
          label: "screen.account.key-kind",
          takes: {
            one: KEY_KINDS.map(({ kind: value }) => ({
              value,
              words: said(codeWord("credentials", value)),
              means: MEANS[value],
            })),
          },
          atOnce: {
            stands: kind ?? "",
            choose: (value) => remember({ kind: KEY_KINDS.find((one) => one.kind === value)?.kind ?? null }),
          },
        }),
    ...(kind === null || made !== null ? [] : BEFORE[kind].map((one) => note(one))),
    kind === "personal" && made === null
      ? together(
          password("passphrase", "screen.account.passphrase", "screen.account.passphrase-help"),
          password("passphrase-again", "screen.account.passphrase-again"),
        )
      : null,
    kind === null ? null : layout("acts", register(view, member, kind)),
  );
}

/** Keeps a key in this browser, where none is kept. */
function keeping(view: CeremonyView, member: Actor, key: MemberKey): View {
  const { memory, remember, device } = view;
  if (memory.kept.is === "read" && memory.kept.held?.key.key === key.key) return note("screen.account.key-kept");
  if (!device.own) return note("screen.account.keep-shared");
  return layout(
    "stack",
    note(key.kind === "personal" ? "screen.account.keep-personal" : "screen.account.keep-device"),
    press({
      label: "screen.account.key-keep",
      means: "screen.account.key-keep-means",
      does: () => {
        const kept = keepKey(window, member, key);
        remember({
          told: kept.ok
            ? { words: "screen.account.key-kept", good: true }
            : { words: SIGNING_WORDS[kept.code], good: false },
          kept: keptHere(window, member),
        });
      },
    }),
  );
}

/** What stands once a key was made and registered here: its file, which this page alone has until it is saved or the key is
 *  kept in this browser; keeping it; and that it has to be approved. */
function registered(view: CeremonyView, member: Actor, { key, file }: Held): View {
  const { memory, device } = view;
  const isKept = memory.kept.is === "read" && memory.kept.held?.key.key === key.key;
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("accepted"),
        words: [strong(said("screen.account.key-registered")), space, ending(key.key)],
      }),
    ),
    note("screen.account.key-waits"),
    file === null
      ? null
      : together(
          isKept ? null : note(device.own ? "screen.account.key-only-here" : "screen.account.key-only-here-shared"),
          note("screen.account.key-file-says"),
          toKeep({ text: `${key.text}\n`, file, shown: false, ...(!isKept && { once: true }) }),
        ),
    keeping(view, member, key),
  );
}

/** The keys that are the member's and not accepted now, each with why. */
const unaccepted = ({ readings: { roster } }: CeremonyView): View | null => {
  const waiting = (valueIn(roster) ?? []).filter(({ accepted, status }) => !accepted && status !== "revoked");
  return waiting.length === 0
    ? null
    : layout(
        "sheet",
        ...waiting.map(({ key, kind, why }) =>
          row({
            key,
            mark: withIcon("clock"),
            words: strong(said(codeWord("credentials", kind))),
            beneath: ending(key),
            says: why === null ? null : said(codeWord("credentials", why)),
          }),
        ),
      );
};

/** Whether the member can sign here: which of their keys are accepted, whether this browser keeps one, and registering
 *  one, so that a missing key is never found only after signing. */
// canon:cg6zej — Publication ceremony
export function signingKey(view: CeremonyView): View {
  const { me, memory, readings, offers } = view;
  const { kept, made, told } = memory;
  const has = hasKey(view);
  const accepted = (valueIn(readings.roster) ?? []).filter((one) => one.accepted).map(({ key }) => String(key));
  const keeps = kept.is === "read" && kept.held !== null && accepted.includes(kept.held.key.key);
  const needsOne = has === false || (made !== null && !keeps);
  return section(
    "screen.publish.key",
    layout(
      "stack",
      unreadSaid(readings.roster),
      keeps && kept.held !== null
        ? layout(
            "sheet",
            row({
              mark: withIcon("signed"),
              words: strong(said("screen.account.key-here")),
              beneath: ending(kept.held.key.key),
            }),
          )
        : null,
      kept.is === "refused" ? turnedAway(said(kept.why)) : null,
      has === true && !keeps && kept.is !== "unread" ? note("screen.publish.key-elsewhere") : null,
      has === false ? note("screen.publish.key-none") : null,
      unaccepted(view),
      told === null
        ? null
        : told.good
          ? layout("sheet", row({ mark: withIcon("accepted"), words: strong(said(told.words)) }))
          : turnedAway(said(told.words)),
      me === null || !offers(OPS.registerOwnKey)
        ? null
        : made !== null && memory.registered
          ? subsection("screen.account.key-made", registered(view, me.member, made))
          : needsOne
            ? subsection("screen.account.key-new", making(view, me.member))
            : fold("another-key", "screen.publish.key-another", making(view, me.member)),
      layout("links", way("/app/account", "screen.publish.key-account")),
    ),
    { means: "screen.account.keys-means" },
  );
}
