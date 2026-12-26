// What a publisher's pages say beside anything signed: of the team itself and its stake in the matter, and which editions
// they list, each with what they stamp it with. Such a page moves nothing.
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { MatterStake, TeamIdentity } from "@civicsmith/slice-public-read";
import type { ImportId, PageSaid, PublisherSays, WordsExpunged } from "../contract.ts";
import { entryUnsaid, WITHDRAWAL } from "./moves.ts";
import { type HeldState, runIn } from "./state.ts";
import { LISTED, LISTED_REASON, LISTED_STAMP, PAGES, SAYS, UNSAID } from "./tables.ts";
import { goneAs } from "./texts.ts";
import { json, textOrNull, written } from "./values.ts";

/** Whether what was read at one time takes the place of what was read at another, if ever. */
const isLater = (now: Instant, before: string | null): boolean =>
  before === null || Date.parse(now) >= Date.parse(before);
/** Keeps what a page said, in place of what was said before, but where a later page said otherwise already: pages are
 *  not always kept in the order they were read. Of an identity or a stake that still gives words expunged here, only
 *  that they were is kept. Its caller tells of what then stands otherwise (`comparing`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function keepPage(state: HeldState, tx: Transaction, imported: ImportId, said: PageSaid): void {
  const { readAt, editions, laterMissing } = said;
  runIn(tx, sql`INSERT OR IGNORE INTO ${PAGES} (imported) VALUES (${imported})`);
  const pages = state.row(sql`SELECT * FROM ${PAGES} WHERE imported = ${imported}`) ?? {};
  if (said.docketWhole && isLater(readAt, textOrNull(pages.last_whole)))
    runIn(tx, sql`UPDATE ${PAGES} SET last_whole = ${readAt} WHERE imported = ${imported}`);
  if (laterMissing !== undefined && isLater(readAt, textOrNull(pages.missing_at))) {
    const missing = laterMissing === null ? null : written(laterMissing);
    runIn(tx, sql`UPDATE ${PAGES} SET later_missing = ${missing}, missing_at = ${readAt} WHERE imported = ${imported}`);
  }
  if (editions !== null && isLater(readAt, textOrNull(pages.listed_at))) {
    runIn(tx, sql`UPDATE ${PAGES} SET listed_at = ${readAt} WHERE imported = ${imported}`);
    keepListed(state, tx, imported, editions);
  }
  const held = state.row(sql`SELECT * FROM ${SAYS} WHERE imported = ${imported}`);
  const before = held === null ? null : saysRead(held);
  const { identity, address } =
    before !== null && !isLater(readAt, before.readAt)
      ? before
      : { identity: saidOr(state, imported, said.identity), address: said.address };
  // A page that does not give the case's own stake says nothing against what one that does gave before.
  const stakeAt = textOrNull<Instant>(held?.stake_at);
  const isStakes = said.matterStake !== "stake_untold" && isLater(readAt, stakeAt);
  writeSays(tx, imported, {
    identity,
    matterStake: isStakes ? saidOr(state, imported, said.matterStake) : (before?.matterStake ?? "stake_untold"),
    address,
    readAt: before === null || isLater(readAt, before.readAt) ? readAt : before.readAt,
    stakeAt: isStakes ? readAt : stakeAt,
  });
}
function writeSays(tx: Transaction, imported: string, says: PublisherSays & { readonly stakeAt: string | null }): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${SAYS} (imported, identity, stake, address, read_at, stake_at) VALUES (${imported}, ${written(says.identity)}, ${written(says.matterStake)}, ${says.address}, ${says.readAt}, ${says.stakeAt})`,
  );
}
/** Keeps, in the place of a row just expunged, that what it said was, but of what was expunged before or never told. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function keepUnsaid(tx: Transaction, imported: string, row: Row, gone: WordsExpunged): void {
  const { identity, matterStake, ...rest } = saysRead(row);
  writeSays(tx, imported, {
    ...rest,
    identity: isUnsaid(identity) ? identity : gone,
    matterStake: isUnsaid(matterStake) || matterStake === "stake_untold" ? matterStake : gone,
    stakeAt: textOrNull(row.stake_at),
  });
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
const saysRead = (row: Row): PublisherSays => ({
  identity: json(row.identity),
  matterStake: json(row.stake),
  address: String(row.address),
  readAt: String(row.read_at) as Instant,
});
export function saysOf(state: HeldState, imported: string): PublisherSays | null {
  const row = state.row(sql`SELECT * FROM ${SAYS} WHERE imported = ${imported}`);
  return row === null ? null : saysRead(row);
}

type Said = TeamIdentity | MatterStake | WordsExpunged;
const isUnsaid = (said: Said): said is WordsExpunged => typeof said === "object" && "expungedBy" in said;
/** What a page says, or, where any word of it was expunged here, who did that and when. */
function saidOr<T extends TeamIdentity | MatterStake>(state: HeldState, imported: string, said: T): T | WordsExpunged {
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
