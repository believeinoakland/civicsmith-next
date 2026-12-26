// What a publisher's pages say beside anything signed: of the team itself and its stake in the matter, and which editions
// they list, each with what they stamp it with. Such a page moves nothing.
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { MatterStake, TeamIdentity } from "@civicsmith/slice-public-read";
import type { ImportId, PageSaid, PublisherSays, WordsExpunged } from "../contract.ts";
import { entryUnsaid, WITHDRAWAL } from "./moves.ts";
import { type HeldState, runIn } from "./state.ts";
import { LISTED, LISTED_REASON, LISTED_STAMP, PAGES, SAYS, UNSAID } from "./tables.ts";
import { goneAs } from "./texts.ts";
import { json, written } from "./values.ts";

/** Keeps what a page said, in place of what was said before. Of an identity or a stake that still gives words expunged
 *  here, only that they were is kept; and where that leaves nothing, nothing is. Its caller tells of what then stands
 *  otherwise (`comparing`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function keepPage(state: HeldState, tx: Transaction, imported: ImportId, said: PageSaid): void {
  runIn(
    tx,
    sql`INSERT INTO ${PAGES} (imported, listed, last_whole) VALUES (${imported}, ${said.editions === null ? 0 : 1}, ${said.docketWhole ? said.readAt : null}) ON CONFLICT (imported) DO UPDATE SET listed = max(listed, excluded.listed), last_whole = coalesce(excluded.last_whole, last_whole)`,
  );
  if (said.laterMissing !== undefined) {
    const missing = said.laterMissing === null ? null : written(said.laterMissing);
    runIn(tx, sql`UPDATE ${PAGES} SET later_missing = ${missing} WHERE imported = ${imported}`);
  }
  if (said.editions !== null) keepListed(state, tx, imported, said.editions);
  const { identity, matterStake, address, readAt } = said;
  // A page that does not give the case's own stake says nothing against what one that does gave before.
  const before = state.row(sql`SELECT stake FROM ${SAYS} WHERE imported = ${imported}`)?.stake;
  const who = saidOr(state, imported, identity);
  const what =
    matterStake === "stake_untold" && before != null ? json<Said>(before) : saidOr(state, imported, matterStake);
  if (isUnsaid(who) && (what === "stake_untold" || isUnsaid(what)))
    runIn(tx, sql`DELETE FROM ${SAYS} WHERE imported = ${imported}`);
  else
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${SAYS} (imported, identity, stake, address, read_at) VALUES (${imported}, ${written(who)}, ${written(what)}, ${address}, ${readAt})`,
    );
}
function keepListed(
  state: HeldState,
  tx: Transaction,
  imported: string,
  editions: NonNullable<PageSaid["editions"]>,
): void {
  for (const table of [LISTED, LISTED_STAMP, LISTED_REASON])
    runIn(tx, sql`DELETE FROM ${table} WHERE imported = ${imported}`);
  for (const { edition, document, standing } of editions) {
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${LISTED} (imported, edition, document) VALUES (${imported}, ${edition}, ${document})`,
    );
    for (const stamp of standing.stamps) {
      // What a court's order did or withholds is not read: its arms go from the stamps with the orders themselves.
      if (stamp.is === "deleted" || stamp.is === "ordered" || typeof stamp.reason !== "string") continue;
      const [material, ground] = stamp.is === "document_deleted" ? [stamp.material, stamp.ground] : [WITHDRAWAL, null];
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${LISTED_STAMP} (imported, edition, entry, material, ground) VALUES (${imported}, ${edition}, ${stamp.entry}, ${material}, ${ground})`,
      );
      if (entryUnsaid(state, imported, stamp.entry) === null)
        runIn(
          tx,
          sql`INSERT OR REPLACE INTO ${LISTED_REASON} (imported, entry, words) VALUES (${imported}, ${stamp.entry}, ${stamp.reason})`,
        );
    }
  }
}
export function saysOf(state: HeldState, imported: string): PublisherSays | null {
  const row = state.row(sql`SELECT * FROM ${SAYS} WHERE imported = ${imported}`);
  return row === null
    ? null
    : {
        identity: json(row.identity),
        matterStake: json(row.stake),
        address: String(row.address),
        readAt: String(row.read_at) as Instant,
      };
}

type Said = TeamIdentity | MatterStake | WordsExpunged;
const isUnsaid = (said: Said): said is WordsExpunged => typeof said === "object" && "expungedBy" in said;
/** What a page says, or, where any word of it was expunged here, who did that and when. */
function saidOr(state: HeldState, imported: string, said: TeamIdentity | MatterStake): Said {
  for (const words of keysIn(said)) {
    const gone = state.row(sql`SELECT * FROM ${UNSAID} WHERE imported = ${imported} AND words = ${words}`);
    if (gone !== null) return goneAs(gone);
  }
  return said;
}
/** What an identity or a stake says, a digest for each text of the team's own in it; or one for it whole, where it has
 *  none. */
function keysIn(said: TeamIdentity | MatterStake): readonly string[] {
  const texts =
    typeof said === "string"
      ? []
      : "says" in said
        ? [said.says]
        : [
            typeof said.team === "object" ? said.team.displayName : null,
            said.domain?.host,
            said.logo?.sha256,
            said.stake?.says,
          ].filter((one) => one != null);
  return texts.length === 0 ? [sha256(`whole\n${written(said)}`)] : texts.map((one) => sha256(`words\n${one}`));
}
/** The digests by which what is held of a publisher's word is known again once it is expunged. */
export const saidKeys = (identity: Said, stake: Said): readonly string[] =>
  [identity, stake].flatMap((one) => (isUnsaid(one) || one === "stake_untold" ? [] : keysIn(one)));
