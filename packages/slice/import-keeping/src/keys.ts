// Whose work something is: the keys a publisher's page lists, what they show of an edition, and how a key that signed
// something of its publisher's stands.
import {
  caseRatifyStatement,
  NS_RATIFY,
  type SshPublicKey,
  sha256Hex,
  verifySshsig,
} from "@civicsmith/found-signatures";
import type { Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EditionComing, EntryKey, KeysRead, KeysUncompared, PublisherShown } from "../contract.ts";
import { type HeldState, runIn } from "./state.ts";
import { CHECKED, EDITION, IMPORTED, KEYS, MOVE } from "./tables.ts";
import { json, textOrNull, written } from "./values.ts";

const keysRead = (row: Row): KeysRead => ({
  address: String(row.address),
  givenBy: String(row.given_by) as KeysRead["givenBy"],
  readAt: String(row.read_at) as Instant,
  team: textOrNull<TeamSlug>(row.team),
  keys: json(row.keys),
});
/** The publisher's keys as last read for a case, whoever's page that was. */
export function keysOf(state: HeldState, imported: string): KeysRead | null {
  const row = state.row(sql`SELECT * FROM ${KEYS} WHERE imported = ${imported} ORDER BY own LIMIT 1`);
  return row === null ? null : keysRead(row);
}
/** Those of the last page that was the named team's own. */
function ownKeysOf(state: HeldState, imported: string): KeysRead | null {
  const row = state.row(sql`SELECT * FROM ${KEYS} WHERE imported = ${imported} AND own = 1`);
  return row === null ? null : keysRead(row);
}
/** Writes the keys read last, in place of those before; a page that is not the named team's leaves the last that was. */
export function writeKeys(tx: Transaction, imported: string, team: string, read: KeysRead): void {
  const own = read.team === team ? 1 : 0;
  if (own === 1) runIn(tx, sql`DELETE FROM ${KEYS} WHERE imported = ${imported}`);
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${KEYS} (imported, own, address, given_by, read_at, team, keys) VALUES (${imported}, ${own}, ${read.address}, ${read.givenBy}, ${read.readAt}, ${read.team}, ${written(read.keys)})`,
  );
}

/** The keys to go by where some were read before and some now: those read now, but for a page the case alone names, which
 *  takes no place of one a member gave. A page a member gave stays theirs when it is read again. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export function betterKeys(before: KeysRead | null, now: KeysRead | null): KeysRead | null {
  if (now === null || before === null) return now ?? before;
  if (now.givenBy === "member" || before.givenBy === "case") return now;
  return now.address === before.address ? { ...now, givenBy: "member" } : before;
}

/** Why the keys read can't be set beside an edition of a team, `null` where they can. */
export const uncompared = (read: KeysRead | null, team: string): KeysUncompared | null =>
  read === null || read.team === null ? "publisher_unread" : read.team === team ? null : "publisher_other_team";

/** Whether an edition is shown to be the named team's, by the key its signature holds by. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function shownBy(signer: SshPublicKey | null, read: KeysRead | null, team: string): PublisherShown {
  if (signer === null) return "signature_not_held";
  const why = uncompared(read, team);
  if (why !== null || read === null) return why ?? "publisher_unread";
  const listed = read.keys.find(({ key }) => key === signer);
  if (listed === undefined) return "key_not_listed";
  if (read.givenBy === "case") return "address_of_the_case";
  return listed.revoked === true ? "key_revoked" : "shown";
}

/** The key by which a case document's signature holds, `null` where it does not. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export async function signerOf(
  of: Pick<EditionComing, "case" | "edition" | "document">,
  signature: string | null,
  keys: readonly string[],
): Promise<SshPublicKey | null> {
  if (signature === null) return null;
  const statement = caseRatifyStatement(of.case, of.edition, over(of.document));
  const verified = await verifySshsig(signature, statement, NS_RATIFY, keys);
  return verified.ok ? verified.key : null;
}
/** A digest as the maker of signed statements takes it. */
function over(digest: Sha256Hex) {
  const read = sha256Hex(digest);
  if (read === null) throw new TypeError("import-keeping: a digest is not one");
  return read;
}

/** How a key stands by which something of a publisher's is signed, from the editions held and the last page read that
 *  was the named team's own. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function keyStanding(state: HeldState, imported: string, key: SshPublicKey): EntryKey {
  const isOfOne = state.has(
    sql`SELECT 1 AS held FROM ${EDITION} e JOIN ${CHECKED} c ON c.edition = e.edition WHERE e.imported = ${imported} AND e.signer = ${key} AND c.shown = 'shown'`,
  );
  if (isOfOne) return "of_an_edition";
  const read = ownKeysOf(state, imported);
  if (read === null) return "not_told";
  const listed = read.keys.find((one) => one.key === key);
  if (listed === undefined) return "not_listed";
  if (listed.revoked === true) return "revoked";
  return read.givenBy === "member" ? "listed" : "address_of_the_case";
}
/** The team a case is of. */
export const teamOf = (state: HeldState, imported: string): string =>
  textOrNull(state.row(sql`SELECT team FROM ${IMPORTED} WHERE imported = ${imported}`)?.team) ?? "";
/** Whether anything recorded of a case's publisher is signed by a key that no page read here lists. */
export const hasUnknownKey = (state: HeldState, imported: string): boolean =>
  state
    .rows(sql`SELECT DISTINCT signed_by FROM ${MOVE} WHERE imported = ${imported}`)
    .map((row) => keyStanding(state, imported, String(row.signed_by) as SshPublicKey))
    .some((standing) => standing === "not_listed" || standing === "not_told");
