// The keys a publisher's page lists, as they are kept, and whether an entry of its docket is signed by the key it names.
import { docketStatement, NS_DOCKET, type SshPublicKey, sha256Hex, verifySshsig } from "@civicsmith/found-signatures";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { KeysRead } from "@civicsmith/slice-import-keeping";
import type { PulledPage } from "@civicsmith/slice-public-read";

/** The keys a team's page lists, and whose page it says it is. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function keysOn(
  page: Extract<PulledPage, { readonly at: "team" }>,
  address: string,
  givenBy: KeysRead["givenBy"],
  readAt: Instant,
): KeysRead {
  const { team } = page.identity;
  return { address, givenBy, readAt, team: typeof team === "object" ? team.slug : null, keys: page.keys.keys };
}

/** Whether an entry of a docket is signed by the key it names. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export async function isEntrySigned(
  of: { readonly case: Id<"CASE">; readonly entry: number; readonly sha256: Sha256Hex },
  signature: string,
  key: SshPublicKey,
): Promise<boolean> {
  const digest = sha256Hex(of.sha256);
  if (digest === null) throw new TypeError("import-arrivals: a digest is not one");
  const statement = docketStatement(of.case, of.entry, digest);
  return statement.ok && (await verifySshsig(signature, statement.bytes, NS_DOCKET, [key])).ok;
}
