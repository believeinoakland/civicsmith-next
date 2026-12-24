// A team's published keys, read from the text a reader saved.

import { normalizeKey, type SshPublicKey } from "@civicsmith/found-signatures";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PublishedKey, PublishedKeysMalformed } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// A bare key or a key line and nothing else: `normalizeKey` also reads a line that names who may sign, and would find
// a key in a page saved by mistake.
const LINE = /^(revoked )?((?:(?:ssh-ed25519|sk-ecdsa-sha2-nistp256@openssh\.com) )?[A-Za-z0-9+/]+={0,2}(?: .*)?)$/;

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export function readPublishedKeys(
  text: string,
): Outcome<readonly PublishedKey[], PublishedKeysMalformed, { readonly line: number | null }> {
  const revokedOf = new Map<SshPublicKey, boolean>();
  for (const [place, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const read = LINE.exec(line);
    const key = read === null ? null : normalizeKey(read[2] ?? "");
    if (key === null) return refuse("published_keys_malformed", { line: place + 1 });
    revokedOf.set(key, revokedOf.get(key) === true || read?.[1] !== undefined);
  }
  if (revokedOf.size === 0) return refuse("published_keys_malformed", { line: null });
  return accept([...revokedOf].map(([key, revoked]) => ({ key, revoked })));
}
