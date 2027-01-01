// A member's signing keys, on their account: those registered as theirs, the one this browser keeps, and making another.
// The private half is `ui/signing`'s alone; here is what a member is told of it, and what they press.

import { codeWord, say } from "@civicsmith/edge-words";
import type { KeyEntry, KeyKindOffered } from "@civicsmith/kernel-credentials";
import type { Actor } from "@civicsmith/kernel-store";
import {
  act,
  empty,
  field,
  fold,
  form,
  identifier,
  layout,
  moment,
  type Phrase,
  press,
  row,
  type ScreenView,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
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
  removeKey,
  SIGNING_WORDS,
  signWith,
} from "@civicsmith/ui-signing";
import { OPS } from "./ops.ts";
import { done, line, space } from "./parts.ts";

type Kind = KeyKindOffered["kind"];
/** A key at hand, and the name of its file, `null` for one that has none. */
type Held = { readonly key: MemberKey; readonly file: string | null };
/** What this browser keeps for the member: not looked at yet; a key, or none; or why that can't be told. */
export type Kept =
  | { readonly is: "unread" }
  | { readonly is: "read"; readonly held: Held | null }
  | { readonly is: "refused"; readonly why: Phrase; readonly there: boolean };

/** What the account's screen remembers of keys: the kind chosen; one made on this visit, and whether it is registered
 *  yet; what the browser keeps; and what came of the last press beside it. */
export type SigningKeys = {
  readonly kind: Kind | null;
  readonly made: Held | null;
  readonly registered: boolean;
  readonly kept: Kept;
  readonly told: { readonly words: Phrase; readonly good: boolean } | null;
};
export const NO_KEYS: SigningKeys = {
  kind: null,
  made: null,
  registered: false,
  kept: { is: "unread" },
  told: null,
};
type Keys = ScreenView<{ readonly keys: readonly KeyEntry[] }, SigningKeys>;

const heldAs = (browser: KeyBrowser, key: MemberKey): Held => ({
  key,
  file: key.kind === "personal" ? keyFileOf(browser, key).name : null,
});
/** Reads what this browser keeps for a member. */
export function keptHere(browser: KeyBrowser, member: Actor): Kept {
  const kept = keptKey(browser, member);
  if (!kept.ok) return { is: "refused", why: SIGNING_WORDS[kept.code], there: kept.code === "kept_key_unreadable" };
  return { is: "read", held: kept.value === null ? null : heldAs(browser, kept.value) };
}

/** The end of a key's public half, by which people tell one from another. */
const ENDING = 8;
export const ending = (key: string): View =>
  together(said("screen.account.key-ending"), space, identifier(key.replace(/=+$/, "").slice(-ENDING)));

const nameOfKind = (kind: Kind): Phrase => codeWord("credentials", kind);

// ---- those registered ----

const STANDS = { pending: "plain", approved: "good", revoked: "attention" } as const;

/** A key registered as theirs: what it is, whether a signature under it would be accepted now, that this browser doesn't
 *  have it, where that is known of one that has a file, and revoking it. Whether its file was saved nobody can tell. */
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
const keyRow = (
  { key, kind, status, registeredBy, member, at, accepted, why }: KeyEntry,
  isKept: boolean,
  isNowhereHere: boolean,
): View =>
  row({
    key,
    mark: withIcon("signed"),
    words: [strong(said(nameOfKind(kind))), space, tag(codeWord("credentials", status), { as: STANDS[status] })],
    beneath: line(
      ending(key),
      together(
        registeredBy === member
          ? said("screen.account.key-registered-by-you")
          : said({ key: "screen.account.key-registered-by", values: { member: registeredBy } }),
        space,
        moment(at),
      ),
      isKept ? said("screen.account.key-kept-here") : null,
    ),
    says: [
      accepted || why === null || status === "revoked" ? null : said(codeWord("credentials", why)),
      registeredBy === member || status === "revoked" ? null : [space, said("screen.account.key-not-yours")],
      isNowhereHere && kind === "personal" && status !== "revoked"
        ? [space, said("screen.account.key-nowhere-here")]
        : null,
    ],
    end: status === "revoked" ? null : act(OPS.revokeOwnKey, { args: () => ({ key }) }),
  });

// ---- the one this browser keeps ----

const pressed = (
  { remember }: Keys,
  came: { readonly ok: true } | { readonly ok: false; readonly code: keyof typeof SIGNING_WORDS },
  good: Phrase,
): void => remember({ told: came.ok ? { words: good, good: true } : { words: SIGNING_WORDS[came.code], good: false } });

/** Removing what the browser keeps, after what that can end is said. */
function removing(view: Keys, member: Actor, says: readonly Phrase[]): View {
  return fold(
    "remove-key",
    "screen.account.key-remove",
    layout(
      "stack",
      ...says.map((one) => layout("note", said(one))),
      press({
        label: "screen.account.key-remove-act",
        means: "screen.account.key-remove-means",
        does: () => {
          pressed(view, removeKey(window, member), "screen.account.key-removed");
          view.remember({ kept: keptHere(window, member) });
        },
      }),
    ),
  );
}

function keptKeyShown(view: Keys, member: Actor): View | null {
  const { kept } = view.memory;
  if (kept.is === "unread" || (kept.is === "read" && kept.held === null)) return null;
  const { keys } = view.readings;
  return subsection(
    "screen.account.key-here",
    kept.is === "refused"
      ? together(
          turnedAway(said(kept.why)),
          kept.there ? removing(view, member, ["screen.account.key-remove-unread"]) : null,
        )
      : kept.held === null
        ? null
        : together(
            layout(
              "sheet",
              row({
                mark: withIcon("signed"),
                words: strong(said(nameOfKind(kept.held.key.kind))),
                beneath: ending(kept.held.key.key),
                says:
                  keys.is === "read" && !keys.value.some(({ key }) => key === kept.held?.key.key)
                    ? said("screen.account.key-here-unregistered")
                    : null,
              }),
            ),
            kept.held.file === null ? null : keyFile(kept.held.key.text, kept.held.file),
            removing(
              view,
              member,
              kept.held.key.kind === "personal"
                ? ["screen.account.key-remove-personal"]
                : ["screen.account.key-remove-device"],
            ),
          ),
  );
}

/** A key's file, to be taken away; `once` where the page alone has the key. */
const keyFile = (text: string, file: string, once: { readonly once?: true } = {}): View =>
  together(
    layout("note", said("screen.account.key-file-says")),
    toKeep({ text: `${text}\n`, file, shown: false, ...once }),
  );

/** Keeps a key in this browser. What stands here that can't be read is removed first, since no key is written over. */
function keepHere(view: Keys, member: Actor, key: MemberKey): void {
  const { kept } = view.memory;
  const room = kept.is === "refused" && kept.there ? removeKey(window, member) : ({ ok: true } as const);
  pressed(view, room.ok ? keepKey(window, member, key) : room, "screen.account.key-kept");
  view.remember({ kept: keptHere(window, member) });
}
/** Whether a key may be put here: on the member's own computer, where no key is kept, or none that can be read. */
const mayKeep = ({ device, memory: { kept } }: Keys): boolean =>
  device.own && (kept.is === "read" ? kept.held === null : kept.is === "refused" && kept.there);

/** What a member's signatures on their own statements are declared to be for (`NS_RATIFY` of `found/signatures`). Nothing
 *  is signed here: a key is only tried. */
const NAMESPACE = "bio-ratify" as const;

/** A member's key from its file, once its passphrase was seen to open it; else why it may not be kept. */
export async function openedKey(
  browser: KeyBrowser,
  file: File | null,
  passphrase: string,
): Promise<{ readonly key: MemberKey } | { readonly why: Phrase }> {
  if (file === null) return { why: "screen.account.key-file-needed" };
  if (passphrase === "") return { why: "screen.document.key-passphrase-needed" };
  const read = await readKeyFile(file);
  if (!read.ok) return { why: SIGNING_WORDS[read.code] };
  const tried = await signWith(browser, read.value, { kind: "personal", passphrase }, NAMESPACE as never, []);
  return tried.ok ? { key: read.value } : { why: SIGNING_WORDS[tried.code] };
}

/** Keeping a personal key here that was made in another browser, from its file. A damaged file, and a passphrase that
 *  doesn't open the key, are found out before it is kept, and not when something is first signed. */
const fromFile = (view: Keys, member: Actor): View | null =>
  !mayKeep(view)
    ? null
    : fold(
        "key-from-file",
        "screen.account.key-from-file",
        form(
          layout("note", said("screen.account.key-from-file-says")),
          field({ name: "key-file", label: "screen.account.key-file", takes: { file: ".json,application/json" } }),
          field({
            name: "key-file-passphrase",
            label: "screen.account.key-file-passphrase",
            help: "screen.account.key-file-passphrase-help",
            takes: "password",
            autocomplete: "off",
          }),
          press({
            label: "screen.account.key-keep",
            means: "screen.account.key-keep-means",
            tone: "primary",
            secret: "key-file-passphrase",
            does: async ({ file, typed }) => {
              const came = await openedKey(window, file("key-file"), typed("key-file-passphrase"));
              if ("why" in came) return view.remember({ told: { words: came.why, good: false } });
              keepHere(view, member, came.key);
            },
          }),
        ),
      );

/** Keeping a device's key here that is registered and that this browser doesn't keep: its public half is enough. */
function fromDevice(view: Keys, member: Actor): View | null {
  const { keys } = view.readings;
  if (!mayKeep(view) || keys.is !== "read") return null;
  const theirs = keys.value.flatMap(({ key, status }) => {
    // The one made on this visit is offered to be kept where it is told of.
    const held = status === "revoked" || key === view.memory.made?.key.key ? null : deviceKeyFrom(key);
    return held === null ? [] : [held];
  });
  return theirs.length === 0
    ? null
    : fold(
        "key-from-device",
        "screen.account.key-from-device",
        together(
          layout("note", said("screen.account.key-from-device-says")),
          layout(
            "sheet",
            ...theirs.map((held) =>
              row({
                key: held.key,
                mark: withIcon("signed"),
                words: ending(held.key),
                end: press({
                  label: "screen.account.key-keep",
                  means: "screen.account.key-keep-means",
                  does: () => keepHere(view, member, held),
                }),
              }),
            ),
          ),
        ),
      );
}

// ---- making one ----

const MEANS = { personal: "screen.account.kind-personal", device: "screen.account.kind-device" } as const;

/** What is said before a key of a kind is made, and the fields it takes. */
const BEFORE: Readonly<Record<Kind, readonly Phrase[]>> = {
  personal: ["screen.account.personal-unrecoverable", "screen.account.personal-lost"],
  device: ["screen.account.device-address", "screen.account.device-no-file", "screen.account.device-browser"],
};
const passphraseFields = (): readonly View[] => [
  field({
    name: "passphrase",
    label: "screen.account.passphrase",
    help: "screen.account.passphrase-help",
    takes: "password",
    autocomplete: "off",
  }),
  field({ name: "passphrase-again", label: "screen.account.passphrase-again", takes: "password", autocomplete: "off" }),
];

/** Registering a key: one is made in the browser as the member presses, and its public half alone is sent. Where that
 *  fails the key made is kept at hand and registered by the next press, since a second one would stand beside it in the
 *  device's own list. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:byydpx — Register a signing key
const register = ({ memory, remember, liking, now }: Keys, member: Actor, kind: Kind): View =>
  act(OPS.registerOwnKey, {
    label: memory.made === null ? "screen.account.key-make" : "screen.account.key-register-again",
    tone: "primary",
    args: ({ typed }) => {
      if (memory.made !== null) return { key: memory.made.key.key };
      if (kind === "personal") {
        if ([...typed("passphrase")].length < PASSPHRASE_LEAST) return { missing: SIGNING_WORDS.passphrase_short };
        if (typed("passphrase") !== typed("passphrase-again")) return { missing: "screen.account.passphrases-differ" };
      }
      // The public half is put in once the key is made.
      return { key: "" };
    },
    first: async (args, { typed }) => {
      if (memory.made !== null) return args;
      const making: Making =
        kind === "personal"
          ? { kind, passphrase: typed("passphrase") }
          : { kind, named: deviceKeyName(member, liking.language, now()) };
      const made = await makeKey(window, making);
      if (!made.ok) return { missing: SIGNING_WORDS[made.code] };
      remember({ made: heldAs(window, made.value) });
      return { key: made.value.key };
    },
    then: () => remember({ registered: true, told: null }),
  });

const deviceKeyName = (member: string, language: string, now: number): string =>
  say({
    key: DEVICE_KEY_NAME,
    values: {
      date: new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" }).format(now),
      member,
    },
  });

const isKind = (value: string): value is Kind => KEY_KINDS.some(({ kind }) => kind === value);

/** Choosing a kind and making a key of it. The kinds stand in their order, neither marked as the lesser; what a passphrase
 *  risks and that a device's is advised is said once, here. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:yj3j5p — The member is respected
function making(view: Keys, member: Actor): View {
  const { memory, remember, offers } = view;
  if (!offers(OPS.registerOwnKey)) return together();
  const { kind, made } = memory;
  return subsection(
    "screen.account.key-new",
    form(
      layout("note", said("screen.account.key-new-says")),
      layout("note", said(KEY_ADVICE)),
      made === null
        ? field({
            name: "key-kind",
            label: "screen.account.key-kind",
            takes: {
              one: KEY_KINDS.map(({ kind: value }) => ({ value, words: said(nameOfKind(value)), means: MEANS[value] })),
            },
            atOnce: {
              stands: kind ?? "",
              choose: (value) => isKind(value) && remember({ kind: value }),
            },
          })
        : null,
      made !== null
        ? together(
            layout("note", said("screen.account.key-unregistered")),
            layout(
              "acts",
              register(view, member, made.key.kind),
              press({
                label: "screen.account.key-start-over",
                means: "screen.account.key-start-over-means",
                tone: "quiet",
                does: () => remember({ made: null }),
              }),
            ),
          )
        : kind === null
          ? null
          : together(
              ...BEFORE[kind].map((one) => layout("note", said(one))),
              ...(kind === "personal" ? passphraseFields() : []),
              register(view, member, kind),
            ),
    ),
  );
}

/** What stands once a key was made and registered on this visit: its file, and keeping it in this browser. */
function registered(view: Keys, member: Actor, made: Held): View {
  const { kept } = view.memory;
  const isKept = kept.is === "read" && kept.held?.key.key === made.key.key;
  return subsection(
    "screen.account.key-made",
    together(
      done("screen.account.key-registered", ending(made.key.key)),
      layout("note", said("screen.account.key-waits")),
      made.file === null
        ? null
        : together(
            isKept
              ? null
              : layout(
                  "note",
                  said(view.device.own ? "screen.account.key-only-here" : "screen.account.key-only-here-shared"),
                ),
            keyFile(made.key.text, made.file, isKept ? {} : { once: true }),
          ),
      isKept
        ? null
        : view.device.own
          ? layout(
              "stack",
              layout(
                "note",
                said(made.key.kind === "personal" ? "screen.account.keep-personal" : "screen.account.keep-device"),
              ),
              press({
                label: "screen.account.key-keep",
                means: "screen.account.key-keep-means",
                does: () => keepHere(view, member, made.key),
              }),
            )
          : layout("note", said("screen.account.keep-shared")),
    ),
  );
}

/** The member's signing keys, whole. */
// canon:5eypw9 — Your account
export function signingKeys(view: Keys): View | null {
  const { me, memory, readings } = view;
  if (me === null) return null;
  const { member } = me;
  const { kept, told, made } = memory;
  const keptOne = kept.is === "read" ? kept.held?.key.key : undefined;
  return section(
    "screen.account.keys",
    layout(
      "stack",
      layout("note", said("screen.account.keys-says")),
      state(
        readings.keys,
        (keys) =>
          layout(
            "sheet",
            ...keys.map((one) => {
              const isKept = String(one.key) === String(keptOne);
              // One made on this visit is still on the page, which says so.
              const isMade = String(one.key) === String(made?.key.key);
              return keyRow(one, isKept, kept.is === "read" && !isKept && !isMade);
            }),
          ),
        {
          none: (keys) => keys.length === 0,
          empty: empty("screen.account.keys-none"),
        },
      ),
      told === null ? null : told.good ? done(told.words) : turnedAway(said(told.words)),
      keptKeyShown(view, member),
      made !== null && memory.registered ? registered(view, member, made) : making(view, member),
      fromFile(view, member),
      fromDevice(view, member),
    ),
    { means: "screen.account.keys-means" },
  );
}
