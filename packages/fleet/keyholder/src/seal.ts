// What the sealing key is used for: to seal each connection's secrets, to mark the tickets the keyholder gives out, and
// to give the installation an id of its own for the providers that ask for one. Each use has a key of its own, derived
// from the sealing key, so nothing made for one can serve another.

import type { ConnectionName } from "../contract.ts";

const text = new TextEncoder();
const FORM = "1";

export type Bytes = Uint8Array<ArrayBuffer>;

export const base64url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

/** Takes base64url text and returns its bytes, or `null` where it is not that. */
export function bytesOf(encoded: string): Bytes | null {
  if (!/^[A-Za-z0-9_-]*$/.test(encoded)) return null;
  try {
    return Uint8Array.from(atob(encoded.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export const digestOf = async (value: string): Promise<string> =>
  base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", text.encode(value))));

/** Which of a connection's secrets a sealed one is. It opens only as the same one of the same connection. */
export type Sealed = "access" | "rest" | "verifier";

export type Sealer = {
  readonly seal: (connection: ConnectionName, what: Sealed, secret: string) => Promise<string>;
  /** Returns the secret, or `null` where it does not open: sealed under another key, altered, or moved. */
  readonly open: (connection: ConnectionName, what: Sealed, sealed: string) => Promise<string | null>;
  /** A ticket for a connection, which names it and which only this keyholder could have made. */
  readonly ticket: (connection: ConnectionName) => Promise<string>;
  /** Returns the connection a ticket names, or `null` for one this keyholder did not make. */
  readonly ticketFor: (ticket: string) => Promise<ConnectionName | null>;
  /** This installation's own id, always the same: a random UUID as a URN. */
  readonly host: () => Promise<string>;
};

/** Takes the sealing key and a source of random bytes, and returns what they are used through. */
export function sealer(sealingKey: string, random: (length: number) => Bytes): Sealer {
  const from = async (use: string) => ({
    material: await crypto.subtle.importKey("raw", text.encode(sealingKey), "HKDF", false, ["deriveKey", "deriveBits"]),
    how: { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: text.encode(`civicsmith keyholder ${use}`) },
  });
  const sealKey = async (connection: ConnectionName) => {
    const { material, how } = await from(`seal ${connection}`);
    return crypto.subtle.deriveKey(how, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  };
  const markKey = async () => {
    const { material, how } = await from("ticket");
    const hmac = { name: "HMAC", hash: "SHA-256", length: 256 };
    return crypto.subtle.deriveKey(how, material, hmac, false, ["sign", "verify"]);
  };
  const about = (connection: ConnectionName, what: Sealed) => text.encode(`${FORM} ${what} ${connection}`);

  return {
    async seal(connection, what, secret) {
      const iv = random(12);
      const key = await sealKey(connection);
      const cipher = { name: "AES-GCM", iv, additionalData: about(connection, what) };
      const closed = await crypto.subtle.encrypt(cipher, key, text.encode(secret));
      return `${FORM}.${base64url(iv)}.${base64url(new Uint8Array(closed))}`;
    },
    async open(connection, what, sealed) {
      const [form, ivText, closedText] = sealed.split(".");
      const iv = bytesOf(ivText ?? "");
      const closed = bytesOf(closedText ?? "");
      if (form !== FORM || iv === null || closed === null) return null;
      try {
        const cipher = { name: "AES-GCM", iv, additionalData: about(connection, what) };
        return new TextDecoder().decode(await crypto.subtle.decrypt(cipher, await sealKey(connection), closed));
      } catch {
        return null;
      }
    },
    async ticket(connection) {
      const named = `${connection}.${base64url(random(24))}`;
      const mark = await crypto.subtle.sign("HMAC", await markKey(), text.encode(named));
      return `${named}.${base64url(new Uint8Array(mark))}`;
    },
    async ticketFor(ticket) {
      const [connection, once, markText, ...more] = ticket.split(".");
      const mark = bytesOf(markText ?? "");
      if (!connection || !once || mark === null || more.length > 0) return null;
      const named = text.encode(`${connection}.${once}`);
      return (await crypto.subtle.verify("HMAC", await markKey(), mark, named)) ? (connection as ConnectionName) : null;
    },
    async host() {
      const { material, how } = await from("host");
      const id = new Uint8Array(await crypto.subtle.deriveBits(how, material, 128));
      // A UUID's version and variant bits, which providers check.
      id[6] = ((id[6] ?? 0) & 0x0f) | 0x40;
      id[8] = ((id[8] ?? 0) & 0x3f) | 0x80;
      const hex = Array.from(id, (byte) => byte.toString(16).padStart(2, "0")).join("");
      return `urn:uuid:${hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5")}`;
    },
  };
}
