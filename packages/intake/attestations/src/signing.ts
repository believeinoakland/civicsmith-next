// The team's own signature: an SSH signature over a text any holder can check with `ssh-keygen -Y verify`, and the
// record of every key it was ever made with.
import { NS_TEAM } from "@civicsmith/found-signatures";
import { canonicalJson, type Instant, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type {
  Attesting,
  SigningKeyMissing,
  StatementKind,
  StatementKindMalformed,
  TeamReceipt,
  TeamSignature,
  TeamStatement,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { base64Of, bytesOf, platform, utf8 } from "./platform.ts";
import { AttestationsState } from "./state.ts";
import { TEAM_KEY } from "./tables.ts";

export const TEAM_NAMESPACE: typeof NS_TEAM = NS_TEAM;

export const RECEIPT_KIND: TeamReceipt["kind"] = "capture-receipt/1";

const KIND = /^[a-z0-9]+(?:-[a-z0-9]+)*\/[1-9]\d{0,8}$/;

/** A receipt's kind is refused in every version, so that no other statement is ever read as one. */
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
export function parseStatementKind(value: unknown): Outcome<StatementKind, StatementKindMalformed> {
  const receipt = RECEIPT_KIND.replace(/\d+$/, "");
  return typeof value === "string" && KIND.test(value) && !value.startsWith(receipt)
    ? accept(value as StatementKind)
    : refuse("statement_kind_malformed");
}

// ---- the key ----

/** The key's bytes (PKCS #8), from the base64 or the PEM the environment holds; `null` for anything else. */
function keyBytes(bound: unknown): Uint8Array | null {
  if (typeof bound !== "string") return null;
  const text = bound.replace(/-----(?:BEGIN|END) PRIVATE KEY-----/g, "").replace(/\s+/g, "");
  return text === "" ? null : bytesOf(text);
}

/** Whether a signing key is set, as far as is known: that the bytes bound are no Ed25519 key shows only once they are
 *  used. */
export const keySet = (state: AttestationsState): boolean =>
  !state.keyUnusable && keyBytes(state.signingKey()) !== null;

type Key = { readonly secret: object; readonly raw: Uint8Array };

async function teamKey(state: AttestationsState): Promise<Key | null> {
  const bytes = keyBytes(state.signingKey());
  if (bytes === null) return null;
  const { subtle } = platform().crypto;
  try {
    const secret = await subtle.importKey("pkcs8", bytes, { name: "Ed25519" }, true, ["sign"]);
    const { x = "" } = await subtle.exportKey("jwk", secret);
    const raw = bytesOf(
      x
        .replace(/-/g, "+")
        .replace(/_/g, "/")
        .padEnd(Math.ceil(x.length / 4) * 4, "="),
    );
    return raw?.length === 32 ? { secret, raw } : null;
  } catch {
    return null;
  }
}

// ---- the SSH form ----

const joined = (...parts: readonly Uint8Array[]): Uint8Array => {
  const all = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};

/** A string of the SSH wire form: its length in four bytes, then its bytes. */
const wire = (value: Uint8Array | string): Uint8Array => {
  const bytes = typeof value === "string" ? utf8(value) : value;
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, bytes.length);
  return joined(length, bytes);
};

const ALGORITHM = "ssh-ed25519";
const HASH = "sha512";
const LINE = 70;

/** The armored SSHSIG over a message, as `ssh-keygen -Y sign` writes one. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:azw8qf — A trust primitive with no verification path outside Civicsmith is not adopted
async function sshSignature({ secret, raw }: Key, message: Uint8Array): Promise<string> {
  const { subtle } = platform().crypto;
  const magic = utf8("SSHSIG");
  const digest = new Uint8Array(await subtle.digest("SHA-512", message));
  const signed = joined(magic, wire(TEAM_NAMESPACE), wire(""), wire(HASH), wire(digest));
  const signature = new Uint8Array(await subtle.sign({ name: "Ed25519" }, secret, signed));
  const blob = joined(
    magic,
    new Uint8Array([0, 0, 0, 1]),
    wire(joined(wire(ALGORITHM), wire(raw))),
    wire(TEAM_NAMESPACE),
    wire(""),
    wire(HASH),
    wire(joined(wire(ALGORITHM), wire(signature))),
  );
  const lines = base64Of(blob).match(new RegExp(`.{1,${LINE}}`, "g")) ?? [];
  return ["-----BEGIN SSH SIGNATURE-----", ...lines, "-----END SSH SIGNATURE-----", ""].join("\n");
}

/** Signs a statement of the team's, keeping the public key it is checked by. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export async function signed(
  state: AttestationsState,
  stated: TeamReceipt | TeamStatement,
): Promise<Outcome<TeamSignature, SigningKeyMissing>> {
  const key = await teamKey(state);
  if (key === null) {
    state.keyUnusable = true;
    return refuse("signing_key_missing");
  }
  const statement = `${canonicalJson(stated)}\n`;
  const signature = await sshSignature(key, utf8(statement));
  const publicKey = `${ALGORITHM} ${base64Of(joined(wire(ALGORITHM), wire(key.raw)))}`;
  state.put(
    sql`INSERT INTO ${TEAM_KEY} (public_key, first_used) VALUES (${publicKey}, ${state.instant()}) ON CONFLICT DO NOTHING`,
  );
  return accept({ statement, signature, publicKey });
}

export const signStatement = (
  attesting: Attesting,
  kind: StatementKind,
  digest: Sha256Hex,
): Promise<Outcome<TeamSignature, SigningKeyMissing>> =>
  signed(AttestationsState.of(attesting), { kind, sha256: digest });

export const teamKeys = (
  attesting: Attesting,
): readonly { readonly publicKey: string; readonly firstUsed: Instant }[] =>
  AttestationsState.of(attesting)
    .rows(sql`SELECT public_key, first_used FROM ${TEAM_KEY} ORDER BY first_used, public_key`)
    .map((row) => ({ publicKey: String(row.public_key), firstUsed: String(row.first_used) as Instant }));
