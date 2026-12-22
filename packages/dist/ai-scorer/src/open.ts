// Opens what a tester sealed: a JWE in its compact form, by RFC 7516, 7518 and 8037, with `ECDH-ES` over X25519 and
// `A256GCM`.

const utf8 = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);
const X25519 = { name: "X25519" };

const base64url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

/** The bytes of a base64url text, or `null` for a text that is not one. */
function bytesOf(text: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[\w-]*$/.test(text) || text.length % 4 === 1) return null;
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Whether a base64url text is the one its bytes are written as. Bits its last character has to spare could say anything,
 *  so that one sealed text could be sent as many. */
function isExact(text: string): boolean {
  const last = text.slice(text.length - (text.length % 4));
  const bytes = bytesOf(last);
  return bytes !== null && base64url(bytes) === last;
}

function joined(...parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
const u32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const counted = (text: string) => joined(u32(text.length), utf8(text));

type Opened =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly code: "not_sealed" | "other_key" | "not_opened" };

/** The key that opens results: its name, which is the thumbprint a tester puts in what it seals; its public half; and
 *  opening with it. */
export type ResultsKey = {
  readonly id: string;
  readonly publicHalf: string;
  readonly open: (sealed: string) => Promise<Opened>;
};

type Header = { readonly kid: string; readonly x: string };
function headerOf(stated: string): Header | null {
  try {
    const bytes = bytesOf(stated);
    const header: unknown = bytes === null ? null : JSON.parse(new TextDecoder().decode(bytes));
    const { alg, enc, kid, epk, ...more } = header as { readonly [field: string]: unknown };
    const { kty, crv, x } = epk as { readonly [field: string]: unknown };
    const isOurs = alg === "ECDH-ES" && enc === "A256GCM" && kty === "OKP" && crv === "X25519";
    // A field that says more, as that the text is compressed, would change what is to be done.
    return isOurs && Object.keys(more).length === 0 && typeof kid === "string" && typeof x === "string"
      ? { kid, x }
      : null;
  } catch {
    return null;
  }
}

/** Takes the private half of the key, 32 bytes of X25519 as base64url, and returns the key, or `null` for a text that is
 *  not one. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function resultsKeyOf(given: string): Promise<ResultsKey | null> {
  const half = bytesOf(given.trim());
  if (half === null || half.length !== 32) return null;
  // The fixed head of a PKCS #8 file that holds an X25519 key.
  const head = Uint8Array.from([48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, 110, 4, 34, 4, 32]);
  const { subtle } = crypto;
  const key = await subtle.importKey("pkcs8", joined(head, half), X25519, true, ["deriveBits"]);
  const { x: publicHalf } = await subtle.exportKey("jwk", key);
  if (publicHalf === undefined) return null;
  const thumb = JSON.stringify({ crv: "X25519", kty: "OKP", x: publicHalf });
  const id = base64url(new Uint8Array(await subtle.digest("SHA-256", utf8(thumb))));

  async function opened(sealed: string): Promise<Opened> {
    const parts = sealed.split(".");
    const [stated = "", inner, iv = "", text = "", tag = ""] = parts;
    const header = headerOf(stated);
    if (parts.length !== 5 || inner !== "" || header === null) return { ok: false, code: "not_sealed" };
    if (header.kid !== id) return { ok: false, code: "other_key" };
    const [theirs, start, body, end] = [header.x, iv, text, tag].map(bytesOf);
    if (theirs?.length !== 32 || start?.length !== 12 || !body || end?.length !== 16)
      return { ok: false, code: "not_sealed" };
    if (![iv, text, tag].every(isExact)) return { ok: false, code: "not_opened" };
    try {
      const their = await subtle.importKey("raw", theirs, X25519, false, []);
      const shared = new Uint8Array(await subtle.deriveBits({ name: "X25519", public: their }, key, 256));
      // RFC 7518 §4.6.2, whose one round gives the 256 bits.
      const round = joined(u32(1), shared, counted("A256GCM"), counted(""), counted(""), u32(256));
      const secret = await subtle.importKey("raw", await subtle.digest("SHA-256", round), "AES-GCM", false, [
        "decrypt",
      ]);
      const how = { name: "AES-GCM", iv: start, additionalData: utf8(stated) };
      return { ok: true, text: new TextDecoder().decode(await subtle.decrypt(how, secret, joined(body, end))) };
    } catch {
      return { ok: false, code: "not_opened" };
    }
  }
  return { id, publicHalf, open: opened };
}
