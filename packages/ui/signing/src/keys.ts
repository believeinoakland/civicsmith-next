// The private half: the only code in which it stands open. Each function draws it, or opens it, uses it and lets it go.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  BrowserCannotSign,
  DeviceCannotSign,
  DeviceKeyElsewhere,
  DeviceKeyOther,
  DeviceUnconfirmed,
  KeyBrowser,
  Making,
  MemberKey,
  MemberNamespace,
  Opening,
  PassphraseShort,
  PassphraseWrong,
  PersonalKey,
  Signed,
  TextUnsignable,
} from "../contract.ts";
import { type Bytes, utf8 } from "./bytes.ts";
import { makeDeviceKey, signWithDevice } from "./device.ts";
import { accept, refuse } from "./outcome.ts";
import { boundTo, IV, personalKey, SALT, sealedOf } from "./sealed.ts";
import { armoredSignature, signingKeyOf } from "./sshsig.ts";

export const PASSPHRASE_LEAST = 12;
const ROUNDS = 600_000;

/** A passphrase in one form, since one device types an accented letter as one character and another as two. */
const inOneForm = (passphrase: string): string => passphrase.normalize("NFC");

/** The key a passphrase and a salt make, which seals and opens the private half and can't itself be read. */
async function lockOf(subtle: SubtleCrypto, passphrase: string, salt: Bytes): Promise<CryptoKey> {
  const typed = await subtle.importKey("raw", utf8(inOneForm(passphrase)), "PBKDF2", false, ["deriveKey"]);
  return subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: ROUNDS, salt },
    typed,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function makePersonalKey(
  { crypto }: KeyBrowser,
  passphrase: string,
): Promise<Outcome<PersonalKey, PassphraseShort | BrowserCannotSign>> {
  if ([...inOneForm(passphrase)].length < PASSPHRASE_LEAST) return refuse("passphrase_short");
  try {
    const { subtle } = crypto;
    const pair = await subtle.generateKey("Ed25519", true, ["sign", "verify"]);
    const key = signingKeyOf(new Uint8Array(await subtle.exportKey("raw", pair.publicKey)));
    const salt = crypto.getRandomValues(new Uint8Array(SALT));
    const iv = crypto.getRandomValues(new Uint8Array(IV));
    const lock = await lockOf(subtle, passphrase, salt);
    const open = new Uint8Array(await subtle.exportKey("pkcs8", pair.privateKey));
    try {
      const sealed = await subtle.encrypt({ name: "AES-GCM", iv, additionalData: boundTo(key) }, lock, open);
      return accept(personalKey(key, { salt, iv, sealed: new Uint8Array(sealed) }));
    } finally {
      open.fill(0);
    }
  } catch {
    // The browser has no Ed25519, or no cryptography at all on a page that is not secure.
    return refuse("browser_cannot_sign");
  }
}

export const makeKey = (
  browser: KeyBrowser,
  making: Making,
): Promise<Outcome<MemberKey, PassphraseShort | BrowserCannotSign | DeviceUnconfirmed | DeviceCannotSign>> =>
  making.kind === "device" ? makeDeviceKey(browser, making.named) : makePersonalKey(browser, making.passphrase);

/** The private half, open, as a key that signs and can't be read. */
async function opened(
  { crypto }: KeyBrowser,
  key: PersonalKey,
  passphrase: string,
): Promise<Outcome<CryptoKey, PassphraseWrong | BrowserCannotSign>> {
  const { salt, iv, sealed } = sealedOf(key);
  try {
    const { subtle } = crypto;
    const lock = await lockOf(subtle, passphrase, salt);
    let open: Bytes;
    try {
      open = new Uint8Array(
        await subtle.decrypt({ name: "AES-GCM", iv, additionalData: boundTo(key.key) }, lock, sealed),
      );
    } catch {
      return refuse("passphrase_wrong");
    }
    try {
      return accept(await subtle.importKey("pkcs8", open, "Ed25519", false, ["sign"]));
    } finally {
      open.fill(0);
    }
  } catch {
    // As in `makeKey`.
    return refuse("browser_cannot_sign");
  }
}

export async function signWith(
  browser: KeyBrowser,
  key: MemberKey,
  opening: Opening,
  namespace: MemberNamespace,
  texts: readonly string[],
): Promise<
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
> {
  // Copied before anything is awaited: what the caller changes meanwhile is not what the member was shown.
  const shown = [...texts];
  if (shown.some((text) => /\p{Surrogate}/u.test(text))) return refuse("text_unsignable");
  if (key.kind === "device" && opening.kind === "device") return signWithDevice(browser, key, namespace, shown);
  if (key.kind !== "personal" || opening.kind !== "personal") throw new TypeError("a key opened as another kind");
  const held = await opened(browser, key, opening.passphrase);
  if (!held.ok) return held;
  const signatures: string[] = [];
  for (const text of shown)
    signatures.push(await armoredSignature(browser.crypto.subtle, held.value, key.key, namespace, text));
  return accept({ key: key.key, signatures });
}
