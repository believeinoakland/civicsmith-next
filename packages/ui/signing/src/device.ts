// A key that a device or a security key holds, made and used by Web Authentication. The private half never leaves the
// device; `found/signatures` writes what the device answers in the form of an SSH signature.

import {
  armorDeviceAnswer,
  deviceChallenge,
  deviceKeyOf,
  type SshPublicKey,
  stateTogether,
  verifySshsig,
} from "@civicsmith/found-signatures";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  BrowserCannotSign,
  DeviceCannotSign,
  DeviceKey,
  DeviceKeyElsewhere,
  DeviceKeyOther,
  DeviceUnconfirmed,
  KeyBrowser,
  MemberNamespace,
  Signed,
  TextUnsignable,
} from "../contract.ts";
import { type Bytes, fromBase64, joined, utf8 } from "./bytes.ts";
import { accept, refuse } from "./outcome.ts";
import { credentialOf, deviceKey, isDeviceKey } from "./sealed.ts";
import { string } from "./sshsig.ts";

const ES256 = -7;
/** What the browser answers where asking again would end the same. */
const CANNOT: ReadonlySet<string> = new Set(["NotSupportedError", "SecurityError", "ConstraintError"]);

/** Why a device gave no answer. The browser tells a member who declined, one who took too long and a device without the
 *  key by one name, so that a page can't find out which keys a device holds. */
const unanswered = (error: unknown): DeviceUnconfirmed | DeviceCannotSign =>
  error instanceof DOMException && !CANNOT.has(error.name) ? "device_unconfirmed" : "device_cannot_sign";

/** The address a key is made for and used at: the page's own host. Null where no signature made could be accepted. */
const addressHere = ({ location }: KeyBrowser): string | null =>
  location.protocol === "https:" ? location.hostname : null;

/** Whether a device's key was made for an address, with which its wire form ends. The form has one length before it. */
function madeFor(key: SigningKey, address: string): boolean {
  const wire = fromBase64(key) as Bytes;
  const end = string(address);
  const from = wire.length - end.length;
  return from === WIRE_BEFORE_ADDRESS && end.every((byte, at) => wire[from + at] === byte);
}
/** The type's name, the curve's name and the point, each after its length. */
const WIRE_BEFORE_ADDRESS = 4 + "sk-ecdsa-sha2-nistp256@openssh.com".length + 4 + "nistp256".length + 4 + 65;

export function deviceKeyFrom(key: SigningKey): DeviceKey | null {
  return isDeviceKey(key) ? deviceKey(key, new Uint8Array(0)) : null;
}

export async function makeDeviceKey(
  browser: KeyBrowser,
  named: string,
): Promise<Outcome<DeviceKey, DeviceUnconfirmed | DeviceCannotSign>> {
  const address = addressHere(browser);
  if (address === null) return refuse("device_cannot_sign");
  const { crypto, navigator } = browser;
  try {
    const made = (await navigator.credentials.create({
      publicKey: {
        rp: { id: address, name: "Civicsmith" },
        // Another id for each key: a device writes a new key over one it holds for the same id.
        user: { id: crypto.getRandomValues(new Uint8Array(32)), name: named, displayName: named },
        // Nobody checks how a key was made, since no attestation is asked for.
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        pubKeyCredParams: [{ type: "public-key", alg: ES256 }],
        attestation: "none",
        authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
      },
    })) as PublicKeyCredential;
    const spki = (made.response as AuthenticatorAttestationResponse).getPublicKey();
    const key = spki === null ? null : deviceKeyOf(new Uint8Array(spki), address);
    if (key === null) return refuse("device_cannot_sign");
    return accept(deviceKey(key as string as SigningKey, new Uint8Array(made.rawId)));
  } catch (error) {
    return refuse(unanswered(error));
  }
}

export async function signWithDevice(
  browser: KeyBrowser,
  key: DeviceKey,
  namespace: MemberNamespace,
  texts: readonly string[],
): Promise<
  Outcome<
    Signed,
    DeviceUnconfirmed | DeviceCannotSign | DeviceKeyElsewhere | DeviceKeyOther | TextUnsignable | BrowserCannotSign
  >
> {
  const address = addressHere(browser);
  if (address === null) return refuse("device_cannot_sign");
  if (!madeFor(key.key, address)) return refuse("device_key_elsewhere");
  if (texts.length === 0) return accept({ key: key.key, signatures: [] });
  const messages = texts.map(utf8);
  const together = await stateTogether(messages);
  if (!together.ok) return refuse("text_unsignable");
  const challenge = joined(await deviceChallenge(together.statement, namespace));
  const credential = credentialOf(key);
  let answer: AuthenticatorAssertionResponse;
  try {
    const given = (await browser.navigator.credentials.get({
      publicKey: {
        challenge,
        rpId: address,
        // With none named, the device offers the member the keys it holds for this address.
        allowCredentials: credential.length === 0 ? [] : [{ type: "public-key", id: credential }],
        userVerification: "preferred",
      },
    })) as PublicKeyCredential;
    answer = given.response as AuthenticatorAssertionResponse;
  } catch (error) {
    return refuse(unanswered(error));
  }
  const wire = key.key as string as SshPublicKey;
  const armored = armorDeviceAnswer(wire, namespace, {
    clientDataJSON: new Uint8Array(answer.clientDataJSON),
    authenticatorData: new Uint8Array(answer.authenticatorData),
    signature: new Uint8Array(answer.signature),
  });
  if (!armored.ok) return refuse("device_cannot_sign");
  const signatures = together.after.map((after) => armored.armored + after);
  for (const [at, message] of messages.entries()) {
    const verified = await verifySshsig(signatures[at] as string, message, namespace, [wire]);
    if (verified.ok) continue;
    if (verified.code === "bad-signature") return refuse("device_key_other");
    return refuse(verified.code === "crypto-unavailable" ? "browser_cannot_sign" : "device_cannot_sign");
  }
  return accept({ key: key.key, signatures });
}
