// The contract of `ui/signing`: the one place where a member's private signing key is made, kept and used, in their own
// browser. It makes a key that a passphrase opens, keeps it on the device, gives it out as a file and takes it back, or
// has a device or a security key make and hold one; says its public half for registering, and signs the texts it is
// given. It draws nothing, asks the program for nothing and sends nothing. Registering the key, showing a member what
// their key signs, and sending the signatures are the screens'.
//
// Rule: the private half. A personal key's leaves this package only sealed by the member's passphrase, and is open only
// while a key is made and while it signs. Neither it nor the passphrase is ever kept, written to a log, or carried by an
// answer or a refusal. The passphrase is taken at every signing and never remembered. Nobody can recover it: a key whose passphrase
// is lost is revoked, and another registered. What can read the page while a member types, such as an add-on, can take
// both, which is what `KEY_ADVICE` tells them. A device's is made and held by what the member picks in the browser's own
// window: this device, a security key, or a program that keeps such keys, which may copy it to the member's other
// devices. It is used only where its owner confirms it there. This package and the page are never given it, and can't
// ask for it.
//
// Rule: the sealed form. On the device and in its file a personal key is one text of JSON: `civicsmith` is "signing-key",
// `version` 1, `kind` "passphrase", `key` the public half, and `salt` (16 bytes), `iv` (12) and `sealed` in base64, and
// `check`, by which a damaged text is known before any passphrase is tried: the CRC-32, in eight lowercase hexadecimal
// digits, of the UTF-8 of `<key> <salt> <iv> <sealed>`, each as the text writes it.
// `sealed` is the private key's PKCS #8 bytes under AES-256-GCM, whose key is PBKDF2-HMAC-SHA-256 of the passphrase's
// UTF-8, in Unicode's form NFC, with the salt and 600,000 rounds; its additional data is the UTF-8 of
// `civicsmith signing-key 1 passphrase <key>`, so that no other public half can be put beside it. Other settings are
// another version.
//
// Rule: a device's key as it is kept. One text of JSON too: `civicsmith` and `version` as above, `kind` "device", `key`
// the public half, `credential` the id in base64 by which the browser finds the key again, empty where it isn't known,
// and `check`, as above over `<key> <credential>`. Nothing in it signs. The public half is no secret: it is what is
// registered, and stands in every signature. The id goes to nobody but the browser it came from.
//
// Rule: a device's address. A device's key is made for the host of the page it is made at, and signs only at that host,
// over https. A team that moves to another address has its owners register a key there; what was signed before stays
// checkable.

import type { ScreenWordKey } from "@civicsmith/edge-words";
import type { NS_COPY, NS_DOCKET, NS_NOTICE, NS_RATIFY } from "@civicsmith/found-signatures";
import type { KeyKindOffered, SigningKey } from "@civicsmith/kernel-credentials";
import type { Branded, Outcome } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { deviceKeyFrom as deviceKeyFromImpl } from "./src/device.ts";
import { keepKey as keepKeyImpl, keptKey as keptKeyImpl, removeKey as removeKeyImpl } from "./src/keep.ts";
import {
  makeKey as makeKeyImpl,
  PASSPHRASE_LEAST as PASSPHRASE_LEAST_IMPL,
  signWith as signWithImpl,
} from "./src/keys.ts";
import { KEY_KINDS as KEY_KINDS_IMPL } from "./src/kinds.ts";
import { keyFileOf as keyFileOfImpl, readKeyFile as readKeyFileImpl } from "./src/sealed.ts";
import {
  DEVICE_KEY_NAME as DEVICE_KEY_NAME_IMPL,
  KEY_ADVICE as KEY_ADVICE_IMPL,
  SIGNING_WORDS as SIGNING_WORDS_IMPL,
} from "./src/words.ts";

/** What this package needs of the browser: a screen passes its `window`. */
export type KeyBrowser = Pick<
  Window & typeof globalThis,
  "crypto" | "localStorage" | "File" | "navigator" | "location"
>;

// ---- a key ----

/** The kinds a member is offered, in the order they are offered in, with what is told of each where a key is registered:
 *  `SIGNING_KEY_KINDS` of `kernel/credentials`, as it stands there. `personal`, first, is the ordinary way, complete
 *  without any device; `device` is a key that this device or a security key holds. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const KEY_KINDS: readonly KeyKindOffered[] = KEY_KINDS_IMPL;

/** What a key is made with, by its kind: for a personal key, the passphrase as the member typed it; for a device's, the
 *  name its owner will find it by in the device's own list of keys, `DEVICE_KEY_NAME` said in the member's language. It
 *  is all that tells the key from others there, so no two keys are given the same. */
export type Making =
  { readonly kind: "personal"; readonly passphrase: string } | { readonly kind: "device"; readonly named: string };

/** What opens a key, by its kind: for a personal key, its passphrase as the member typed it. A device asks its owner
 *  itself, so nothing is given for its key. */
export type Opening = { readonly kind: "personal"; readonly passphrase: string } | { readonly kind: "device" };

/** A member's personal key, sealed: `key`, its public half, as `registerOwnKey` of `kernel/credentials` takes it and as
 *  the roster of keys and `whatToSign` of `slice/case-signing` name it; and its sealed text (rule: the sealed form).
 *  Whoever holds one holds nothing that signs without the passphrase. */
export type PersonalKey = Branded<
  { readonly kind: "personal"; readonly key: SigningKey; readonly text: string },
  "MemberKey"
>;

/** A member's key that a device or a security key holds: `key`, its public half, named as a personal key's is; and what
 *  this browser finds it again by (rule: a device's key as it is kept). Whoever holds one holds nothing that signs. */
export type DeviceKey = Branded<
  { readonly kind: "device"; readonly key: SigningKey; readonly text: string },
  "MemberKey"
>;

/** A member's key, of either kind. */
export type MemberKey = PersonalKey | DeviceKey;

/** The fewest characters a passphrase may have. */
export const PASSPHRASE_LEAST: 12 = PASSPHRASE_LEAST_IMPL;

/** The passphrase chosen has fewer than `PASSPHRASE_LEAST` characters. */
export type PassphraseShort = "passphrase_short";
/** This browser can't make or use a personal key, which is an Ed25519 key: it is too old, or the page didn't
 *  come over a secure connection. */
export type BrowserCannotSign = "browser_cannot_sign";

/** The device gave no answer: the member declined or took too long, another request was open, or the device has no such
 *  key. The browser never says which. Nothing was signed, and no key was made. Asking again may do. */
export type DeviceUnconfirmed = "device_unconfirmed";
/** No device's key can be made or used here: this browser can't, the device makes no key of the one sort taken (ES256),
 *  the page's address is a number or isn't https, or what the browser wrote of the signature isn't taken by
 *  `found/signatures`. Nothing was signed. A personal key is not touched by it. */
export type DeviceCannotSign = "device_cannot_sign";

/** Makes a new key. A personal one is sealed by the passphrase given (rule: the private half); that the passphrase was
 *  typed twice alike is the screen's to check. A device's is made by the device the member picks in the browser's own
 *  window, for this page's host alone (rule: a device's address); its make and model are not asked for. Either is kept
 *  nowhere: `keepKey` keeps it on this device, and `keyFileOf` gives a personal one as a file. A personal key that is
 *  neither kept nor saved is gone with the page; a device's stays where it was made, but some security keys can't sign
 *  again where this browser doesn't keep it. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const makeKey: (
  browser: KeyBrowser,
  making: Making,
) => Promise<Outcome<MemberKey, PassphraseShort | BrowserCannotSign | DeviceUnconfirmed | DeviceCannotSign>> =
  makeKeyImpl;

/** Answers a device's key from its public half alone, as the roster of keys names it, for a browser that doesn't keep
 *  it: `null` for a key of the other kind. To sign with it, the device offers the member the keys it holds for this
 *  address; a security key that holds no such list signs only in the browser that keeps its key. */
export const deviceKeyFrom: (key: SigningKey) => DeviceKey | null = deviceKeyFromImpl;

// ---- on this device ----

/** The device's storage can't be used: the browser refuses it to this page, or it is full. Nothing was kept or removed,
 *  and whether a key kept earlier is still there isn't known. */
export type DeviceKeepsNothing = "device_keeps_nothing";
/** What this device keeps for the member is damaged, or not a key of a form known here. It stays until `removeKey`.
 *  The key itself may be whole: a personal one in its file, and a device's where it was made (`deviceKeyFrom`). */
export type KeptKeyUnreadable = "kept_key_unreadable";
/** This device keeps another key for this member, or this one with another text, which is never written over: `removeKey`
 *  comes first. */
export type OtherKeyKept = "other_key_kept";

/** Answers the key this device keeps for a member, or `null` where it keeps none. It tells nothing of a key kept for
 *  anybody else. It says neither that the key is registered nor that a signature under it would be accepted: that is
 *  `keyRoster`'s. */
export const keptKey: (
  browser: KeyBrowser,
  member: Actor,
) => Outcome<MemberKey | null, DeviceKeepsNothing | KeptKeyUnreadable> = keptKeyImpl;

/** Keeps a key on this device for a member, its text as it is, until it is removed: signing out leaves it. One key is
 *  kept for a member, of either kind. So a screen keeps a personal one only where the member said to, and doesn't offer
 *  it on a computer others use, where the key's file serves each time. One already kept just so is accepted. The browser may still lose what it keeps, as when its data is
 *  cleared; what is left then is a personal key's file, and for a device's key `deviceKeyFrom`. */
export const keepKey: (
  browser: KeyBrowser,
  member: Actor,
  key: MemberKey,
) => Outcome<true, DeviceKeepsNothing | KeptKeyUnreadable | OtherKeyKept> = keepKeyImpl;

/** Removes what this browser keeps for a member, whatever it is; where it keeps nothing, that is so already. Without its
 *  file a personal key is then gone for good. A device's key stays where it was made until its owner deletes it there,
 *  and signs again by `deviceKeyFrom`; but one on a security key that holds no list of its keys never signs again, since
 *  only what is removed here could find it. Nothing here tells which keys those are, so a screen says it before it
 *  removes any device's key. Either kind stays registered: `revokeOwnKey` ends that. */
export const removeKey: (browser: KeyBrowser, member: Actor) => Outcome<true, DeviceKeepsNothing> = removeKeyImpl;

// ---- as a file ----

/** Returns a personal key as a file for the member to save, sealed as it is: the way to another device, and what is left when
 *  this one is lost. A device's key has no file. */
export const keyFileOf: (browser: KeyBrowser, key: PersonalKey) => File = keyFileOfImpl;

/** The file is not a key's, is damaged, or could not be read. It says nothing of a passphrase. */
export type KeyFileUnreadable = "key_file_unreadable";

/** Reads a personal key from its file, still sealed, and keeps it nowhere. Its public half can be told before any passphrase is
 *  asked. */
export const readKeyFile: (file: File) => Promise<Outcome<PersonalKey, KeyFileUnreadable>> = readKeyFileImpl;

// ---- signing ----

/** What a member's key signs for: ratifying, a "working on" notice, a docket entry, or, for an administrator, a complete
 *  copy of the team's record. No other namespace of `found/signatures` is a member's, a release's least of all. */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export type MemberNamespace = typeof NS_RATIFY | typeof NS_NOTICE | typeof NS_DOCKET | typeof NS_COPY;

/** The passphrase doesn't open this key. Nothing was signed. */
export type PassphraseWrong = "passphrase_wrong";
/** One of the texts holds half a character (a lone surrogate), which can't be signed as it is shown; or, for a device's
 *  key, a text given alone reads as the line that stands for several signed together. Nothing was signed. */
export type TextUnsignable = "text_unsignable";
/** The key was made for another address than this page's (rule: a device's address). The device was not asked. */
export type DeviceKeyElsewhere = "device_key_elsewhere";
/** The member picked another of the keys their device holds for this address. What it signed is given to nobody. */
export type DeviceKeyOther = "device_key_other";

/** What a key signed: its public half, and for each text, in the order given, an armored SSHSIG (version 1, `sha512`)
 *  as `ssh-keygen -Y sign` makes, which `verifySshsig` of `found/signatures` takes. Where a device signed several texts
 *  at once, each one's signature is followed by its way to what was signed (`stateTogether` there), and is passed on
 *  whole. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export type Signed = { readonly key: SigningKey; readonly signatures: readonly string[] };

/** Signs each text with a key: exactly its UTF-8, a newline at its end included, as it stood when this was called, and
 *  nothing beside. All are signed or none, by one confirmation, so the screen shows the member every text first.
 *
 *  A personal key is opened once (rule: the private half): the passphrase, typed for this signing, is what confirms it.
 *  Given no text it signs nothing, and says whether the passphrase opens the key, as before a key from a file is kept.
 *
 *  A device asks its owner once, in the browser's own window, however many texts there are, and each signature is
 *  verified for its text before any is answered. A reader learns of the device what `armorDeviceAnswer` of
 *  `found/signatures` states. Given no text, the device isn't asked. The browser may refuse to ask unless this is called
 *  from the member's own press. An opening of the other kind than the key's is a defect, and throws. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export const signWith: (
  browser: KeyBrowser,
  key: MemberKey,
  opening: Opening,
  namespace: MemberNamespace,
  texts: readonly string[],
) => Promise<
  Outcome<
    Signed,
    | PassphraseWrong
    | TextUnsignable
    | BrowserCannotSign
    | DeviceUnconfirmed
    | DeviceCannotSign
    | DeviceKeyElsewhere
    | DeviceKeyOther
  >
> = signWithImpl;

// ---- words ----

/** The word that gives the one advice on a member's key: what a passphrase risks, and that a device's key is advised and
 *  never required, as `KEY_KINDS` states of each. A screen says it once, where a key is registered, and nowhere else. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const KEY_ADVICE: ScreenWordKey = KEY_ADVICE_IMPL;

/** The word that names a device's key in the device's own list (`Making`), whose values are `date`, the day
 *  and the time it is made, to the minute, and `member`, the name the team knows its owner by: people who share a
 *  computer share its list. */
export const DEVICE_KEY_NAME: ScreenWordKey = DEVICE_KEY_NAME_IMPL;

/** Every refusal of this package. */
export type SigningRefusal =
  | PassphraseShort
  | BrowserCannotSign
  | DeviceKeepsNothing
  | KeptKeyUnreadable
  | OtherKeyKept
  | KeyFileUnreadable
  | PassphraseWrong
  | DeviceUnconfirmed
  | DeviceCannotSign
  | DeviceKeyElsewhere
  | DeviceKeyOther
  | TextUnsignable;

/** The word for each refusal, what is wrong and what to do next, for a screen to say beside the act (`Missing` of
 *  `ui/shell`). */
export const SIGNING_WORDS: Readonly<Record<SigningRefusal, ScreenWordKey>> = SIGNING_WORDS_IMPL;
