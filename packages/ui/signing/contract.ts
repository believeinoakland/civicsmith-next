// The contract of `ui/signing`: the one place where a member's private signing key is made, kept and used, in their own
// browser. It makes a key that a passphrase opens, keeps it on the device, gives it out as a file and takes it back, says
// its public half for registering, and signs the texts it is given. It draws nothing, asks the program for nothing and
// sends nothing. Registering the key, showing a member what their key signs, and sending the signatures are the screens'.
//
// Rule: the private half. It leaves this package only sealed by the member's passphrase, and is open only while a key is
// made and while it signs. Neither it nor the passphrase is ever kept, written to a log, or carried by an answer or a
// refusal. The passphrase is taken at every signing and never remembered. Nobody can recover it: a key whose passphrase
// is lost is revoked, and another registered. What can read the page while a member types, such as an add-on, can take
// both, which is what `KEY_ADVICE` tells them.
//
// Rule: the sealed form. On the device and in its file a key is one text of JSON: `civicsmith` is "signing-key",
// `version` 1, `kind` "passphrase", `key` the public half, and `salt` (16 bytes), `iv` (12) and `sealed` in base64, and
// `check`, by which a damaged text is known before any passphrase is tried: the CRC-32, in eight lowercase hexadecimal
// digits, of the UTF-8 of `<key> <salt> <iv> <sealed>`, each as the text writes it.
// `sealed` is the private key's PKCS #8 bytes under AES-256-GCM, whose key is PBKDF2-HMAC-SHA-256 of the passphrase's
// UTF-8, in Unicode's form NFC, with the salt and 600,000 rounds; its additional data is the UTF-8 of
// `civicsmith signing-key 1 passphrase <key>`, so that no other public half can be put beside it. Other settings are
// another version.

import type { ScreenWordKey } from "@civicsmith/edge-words";
import type { NS_DOCKET, NS_NOTICE, NS_RATIFY } from "@civicsmith/found-signatures";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Branded, Outcome } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { keepKey as keepKeyImpl, keptKey as keptKeyImpl, removeKey as removeKeyImpl } from "./src/keep.ts";
import {
  makeKey as makeKeyImpl,
  PASSPHRASE_LEAST as PASSPHRASE_LEAST_IMPL,
  signWith as signWithImpl,
} from "./src/keys.ts";
import { keyFileOf as keyFileOfImpl, readKeyFile as readKeyFileImpl } from "./src/sealed.ts";
import { KEY_ADVICE as KEY_ADVICE_IMPL, SIGNING_WORDS as SIGNING_WORDS_IMPL } from "./src/words.ts";

/** What this package needs of the browser: a screen passes its `window`. */
export type KeyBrowser = Pick<Window & typeof globalThis, "crypto" | "localStorage" | "File">;

// ---- a key ----

/** Of which kind a key is, by what opens it. `passphrase`: a personal key, held by the browser or in its file. */
export type KeyKind = "passphrase";

/** The kinds a member is offered, in the order they are offered in. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const KEY_KINDS: readonly KeyKind[] = ["passphrase"];

/** What makes or opens a key, by its kind: for a personal key, its passphrase as the member typed it. */
export type Opening = { readonly kind: "passphrase"; readonly passphrase: string };

/** A member's key, sealed: its kind; `key`, its public half, as `registerOwnKey` of `kernel/credentials` takes it and as
 *  the roster of keys and `whatToSign` of `slice/case-signing` name it; and its sealed text (rule: the sealed form).
 *  Whoever holds one holds nothing that signs without the passphrase. */
export type MemberKey = Branded<
  { readonly kind: KeyKind; readonly key: SigningKey; readonly text: string },
  "MemberKey"
>;

/** The fewest characters a passphrase may have. */
export const PASSPHRASE_LEAST: 12 = PASSPHRASE_LEAST_IMPL;

/** The passphrase chosen has fewer than `PASSPHRASE_LEAST` characters. */
export type PassphraseShort = "passphrase_short";
/** This browser can't make or use an Ed25519 key: it is too old, or the page didn't come over a secure connection. */
export type BrowserCannotSign = "browser_cannot_sign";

/** Makes a new key, sealed by the passphrase given (rule: the private half). It is kept nowhere: `keepKey` keeps it on
 *  this device, `keyFileOf` gives it as a file, and one that is neither kept nor saved is gone with the page. That the
 *  passphrase was typed twice alike is the screen's to check. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const makeKey: (
  browser: KeyBrowser,
  opening: Opening,
) => Promise<Outcome<MemberKey, PassphraseShort | BrowserCannotSign>> = makeKeyImpl;

// ---- on this device ----

/** The device's storage can't be used: the browser refuses it to this page, or it is full. Nothing was kept or removed,
 *  and whether a key kept earlier is still there isn't known. */
export type DeviceKeepsNothing = "device_keeps_nothing";
/** What this device keeps for the member is damaged, or not a key of a form known here. It stays until `removeKey`. */
export type KeptKeyUnreadable = "kept_key_unreadable";
/** This device keeps another key for this member, or this one sealed otherwise, which is never written over: `removeKey`
 *  comes first. */
export type OtherKeyKept = "other_key_kept";

/** Answers the key this device keeps for a member, or `null` where it keeps none. It tells nothing of a key kept for
 *  anybody else. It says neither that the key is registered nor that a signature under it would be accepted: that is
 *  `keyRoster`'s. */
export const keptKey: (
  browser: KeyBrowser,
  member: Actor,
) => Outcome<MemberKey | null, DeviceKeepsNothing | KeptKeyUnreadable> = keptKeyImpl;

/** Keeps a key on this device for a member, sealed as it is, until it is removed: signing out leaves it. One already kept
 *  just so is accepted. So a screen
 *  keeps one only where the member said to, and doesn't offer it on a computer others use, where the key's file serves
 *  each time. The browser may still lose what it keeps, as when its data is cleared; the file is what is left then. */
export const keepKey: (
  browser: KeyBrowser,
  member: Actor,
  key: MemberKey,
) => Outcome<true, DeviceKeepsNothing | KeptKeyUnreadable | OtherKeyKept> = keepKeyImpl;

/** Removes what this device keeps for a member, whatever it is; where it keeps nothing, that is so already. Without its
 *  file the key is then gone for good. It stays registered: `revokeOwnKey` ends that. */
export const removeKey: (browser: KeyBrowser, member: Actor) => Outcome<true, DeviceKeepsNothing> = removeKeyImpl;

// ---- as a file ----

/** Returns a key as a file for the member to save, sealed as it is: the way to another device, and what is left when
 *  this one is lost. */
export const keyFileOf: (browser: KeyBrowser, key: MemberKey) => File = keyFileOfImpl;

/** The file is not a key's, is damaged, or could not be read. It says nothing of a passphrase. */
export type KeyFileUnreadable = "key_file_unreadable";

/** Reads a key from its file, still sealed, and keeps it nowhere. Its public half can be told before any passphrase is
 *  asked. */
export const readKeyFile: (file: File) => Promise<Outcome<MemberKey, KeyFileUnreadable>> = readKeyFileImpl;

// ---- signing ----

/** What a member's key signs for: ratifying, a "working on" notice, or a docket entry. No other namespace of
 *  `found/signatures` is a member's, a release's least of all. */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export type MemberNamespace = typeof NS_RATIFY | typeof NS_NOTICE | typeof NS_DOCKET;

/** The passphrase doesn't open this key. Nothing was signed. */
export type PassphraseWrong = "passphrase_wrong";
/** One of the texts holds half a character (a lone surrogate), which can't be signed as it is shown. Nothing was
 *  signed. */
export type TextUnsignable = "text_unsignable";

/** What a key signed: its public half, and for each text, in the order given, an armored SSHSIG (version 1, `sha512`)
 *  as `ssh-keygen -Y sign` makes, which `verifySshsig` of `found/signatures` takes. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export type Signed = { readonly key: SigningKey; readonly signatures: readonly string[] };

/** Opens a key once and signs each text with it: exactly its UTF-8, a newline at its end included, as it stood when this
 *  was called, and nothing beside (rule: the private half). All are signed or none. The member's own passphrase, typed
 *  for this signing, is what confirms it, so the screen shows them every text first. Given no text it signs nothing, and
 *  says whether the passphrase opens the key, as before a key from a file is kept. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export const signWith: (
  browser: KeyBrowser,
  key: MemberKey,
  opening: Opening,
  namespace: MemberNamespace,
  texts: readonly string[],
) => Promise<Outcome<Signed, PassphraseWrong | TextUnsignable | BrowserCannotSign>> = signWithImpl;

// ---- words ----

/** The word that gives the one advice on a member's key. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export const KEY_ADVICE: ScreenWordKey = KEY_ADVICE_IMPL;

/** Every refusal of this package. */
export type SigningRefusal =
  | PassphraseShort
  | BrowserCannotSign
  | DeviceKeepsNothing
  | KeptKeyUnreadable
  | OtherKeyKept
  | KeyFileUnreadable
  | PassphraseWrong
  | TextUnsignable;

/** The word for each refusal, what is wrong and what to do next, for a screen to say beside the act (`Missing` of
 *  `ui/shell`). */
export const SIGNING_WORDS: Readonly<Record<SigningRefusal, ScreenWordKey>> = SIGNING_WORDS_IMPL;
