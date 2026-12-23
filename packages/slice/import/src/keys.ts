// Whose work something is: the keys a publisher's page lists, what they show of an edition, and how the key an entry of
// a docket is signed by stands.
import {
  caseRatifyStatement,
  docketStatement,
  NS_DOCKET,
  NS_RATIFY,
  type SshPublicKey,
  sha256Hex,
  verifySshsig,
} from "@civicsmith/found-signatures";
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { TeamKey, TeamPage } from "@civicsmith/slice-public-read";
import type { EntryKey, KeysUncompared, PublisherShown } from "../contract.ts";
import { type ImportState, runIn } from "./state.ts";
import { CHECKED, EDITION, ENTRY, KEYS, MOVE } from "./tables.ts";
import { moved } from "./telling.ts";
import { json, textOrNull, written } from "./values.ts";

/** The keys a team's page listed: at what address, whether a member gave that or the case itself, when, and whose page
 *  it said it is, `null` where it did not say. */
export type KeysRead = {
  readonly address: string;
  readonly givenBy: "member" | "case";
  readonly readAt: Instant;
  readonly team: TeamSlug | null;
  readonly keys: readonly TeamKey[];
};

export function keysOn(page: TeamPage, address: string, givenBy: KeysRead["givenBy"], readAt: Instant): KeysRead {
  const { team } = page.identity;
  return { address, givenBy, readAt, team: typeof team === "object" ? team.slug : null, keys: page.keys.keys };
}
export function keysOf(state: ImportState, imported: string): KeysRead | null {
  const row = state.row(sql`SELECT * FROM ${KEYS} WHERE imported = ${imported}`);
  return row === null
    ? null
    : {
        address: String(row.address),
        givenBy: String(row.given_by) as KeysRead["givenBy"],
        readAt: String(row.read_at) as Instant,
        team: textOrNull<TeamSlug>(row.team),
        keys: json(row.keys),
      };
}
export function keepKeys(tx: Transaction, imported: string, read: KeysRead): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${KEYS} (imported, address, given_by, read_at, team, keys) VALUES (${imported}, ${read.address}, ${read.givenBy}, ${read.readAt}, ${read.team}, ${written(read.keys)})`,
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

/** A digest as the maker of signed statements takes it. */
function over(digest: Sha256Hex) {
  const read = sha256Hex(digest);
  if (read === null) throw new TypeError("import: a digest is not one");
  return read;
}
/** The key by which a case document's signature holds, `null` where it does not. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export async function signerOf(
  of: { readonly case: Id<"CASE">; readonly edition: number; readonly document: Sha256Hex },
  signature: string | null,
  keys: readonly string[],
): Promise<SshPublicKey | null> {
  if (signature === null) return null;
  const statement = caseRatifyStatement(of.case, of.edition, over(of.document));
  const verified = await verifySshsig(signature, statement, NS_RATIFY, keys);
  return verified.ok ? verified.key : null;
}
/** Whether an entry's signature holds over its text, by the key it is listed under. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export async function isEntrySigned(
  of: { readonly case: Id<"CASE">; readonly entry: number; readonly sha256: Sha256Hex },
  signature: string,
  key: SshPublicKey,
): Promise<boolean> {
  const statement = docketStatement(of.case, of.entry, over(of.sha256));
  return statement.ok && (await verifySshsig(signature, statement.bytes, NS_DOCKET, [key])).ok;
}

/** How a key stands that an entry of a docket, or an edition not held, is signed by. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function keyStanding(state: ImportState, imported: string, team: string, key: SshPublicKey): EntryKey {
  const isOfOne = state.has(
    sql`SELECT 1 AS held FROM ${EDITION} e JOIN ${CHECKED} c ON c.edition = e.edition WHERE e.imported = ${imported} AND e.signer = ${key} AND c.shown = 'shown'`,
  );
  if (isOfOne) return "of_an_edition";
  const read = keysOf(state, imported);
  if (uncompared(read, team) !== null || read === null) return "not_told";
  const listed = read.keys.find((one) => one.key === key);
  if (listed === undefined) return "not_listed";
  if (listed.revoked === true) return "revoked";
  return read.givenBy === "member" ? "listed" : "address_of_the_case";
}
/** Whether anything read of a case's docket is signed by a key that no page read here listed. */
export const hasUnknownKey = (state: ImportState, imported: string): boolean =>
  [ENTRY, MOVE].some((table) =>
    state.has(
      sql`SELECT 1 AS unknown FROM ${table} WHERE imported = ${imported} AND key IN ('not_listed', 'not_told') LIMIT 1`,
    ),
  );
/** Says of every entry and move of a case how its key stands now, once its publisher's keys were read or an edition of
 *  it was checked. What was told of a key stays where nothing can be told any longer. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export function rekey(state: ImportState, tx: Transaction, imported: string, team: string): void {
  const signers = state.rows(
    sql`SELECT signed_by FROM ${ENTRY} WHERE imported = ${imported} UNION SELECT signed_by FROM ${MOVE} WHERE imported = ${imported}`,
  );
  let isMoved = false;
  for (const { signed_by = null } of signers) {
    const key = keyStanding(state, imported, team, String(signed_by) as SshPublicKey);
    if (key === "not_told") continue;
    runIn(
      tx,
      sql`UPDATE ${ENTRY} SET key = ${key} WHERE imported = ${imported} AND signed_by = ${signed_by} AND key <> ${key}`,
    );
    const told = runIn(
      tx,
      sql`UPDATE ${MOVE} SET key = ${key} WHERE imported = ${imported} AND signed_by = ${signed_by} AND key <> ${key} RETURNING n`,
    );
    if (told.length > 0) isMoved = true;
  }
  if (!isMoved) return;
  // An acceptance is judged by what its publisher did, and by whose key that was signed.
  for (const row of state.rows(sql`SELECT edition FROM ${EDITION} WHERE imported = ${imported}`))
    moved(tx, String(row.edition));
}
