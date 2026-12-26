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
/** The last page read that was the named team's own (1), or one beside it that was not (0). */
function keysAt(state: HeldState, imported: string, own: 0 | 1): KeysRead | null {
  const row = state.row(sql`SELECT * FROM ${KEYS} WHERE imported = ${imported} AND own = ${own}`);
  return row === null ? null : keysRead(row);
}
/** The publisher's keys as last read for a case, whoever's page that was. */
export const keysOf = (state: HeldState, imported: string): KeysRead | null =>
  keysAt(state, imported, 0) ?? keysAt(state, imported, 1);

/** The keys to go by of two readings: those of a page a member gave, before those of one the case alone names; and of
 *  two alike, the later. A page a member gave stays theirs when it is read again. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export function betterKeys(before: KeysRead | null, now: KeysRead | null): KeysRead | null {
  if (now === null || before === null) return now ?? before;
  const later = Date.parse(now.readAt) >= Date.parse(before.readAt) ? now : before;
  const isMembers = [before, now].map(({ givenBy }) => givenBy === "member");
  if (now.address === before.address) return { ...later, givenBy: isMembers.includes(true) ? "member" : "case" };
  return isMembers[0] === isMembers[1] ? later : isMembers[1] ? now : before;
}
/** Keeps the keys a page listed, where they are to go by; and beside a page that is not the named team's, the last that
 *  was, which is read again at its own address whatever stands before it. Its caller tells of what then stands
 *  otherwise (`comparing`). */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function keepRead(state: HeldState, tx: Transaction, imported: string, read: KeysRead): void {
  const team = teamOf(state, imported);
  const [own, other] = [keysAt(state, imported, 1), keysAt(state, imported, 0)];
  const last = betterKeys(other ?? own, read);
  const isOwn = read.team === team && (own !== null || last?.address === read.address);
  const ownNow = isOwn ? betterKeys(own, read) : own;
  runIn(tx, sql`DELETE FROM ${KEYS} WHERE imported = ${imported}`);
  if (ownNow !== null) writeKeys(tx, imported, 1, ownNow);
  if (last !== null && last.team !== team) writeKeys(tx, imported, 0, last);
}
const writeKeys = (tx: Transaction, imported: string, own: 0 | 1, read: KeysRead): void => {
  runIn(
    tx,
    sql`INSERT INTO ${KEYS} (imported, own, address, given_by, read_at, team, keys) VALUES (${imported}, ${own}, ${read.address}, ${read.givenBy}, ${read.readAt}, ${read.team}, ${written(read.keys)})`,
  );
};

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
  const read = keysAt(state, imported, 1);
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
