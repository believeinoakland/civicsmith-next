// A placing under way, as its row holds it, and how one is stopped.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { entryMoved, type PrintedDetails, type ToPublish } from "@civicsmith/slice-docket";
import type { EntryBody } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import type { Prepared } from "./prepare.ts";
import { entryAt } from "./record.ts";
import { addTo, maybe, runIn, type State } from "./state.ts";
import { PLACED, UNDER_WAY, VISIBLE_REASON } from "./tables.ts";
import { digestOf, must } from "./values.ts";

export type Why = C.PlaceRefused | "not_an_owner";
export type Place = C.EntryAsked["place"];
/** What a placing's row in `PLACED` will hold, and what is asked again of it until then. */
export type Keeps = Pick<Prepared, "answers" | "refers" | "cause" | "named" | "carried"> & {
  readonly printed: C.PlacingShown["printed"];
  /** What `slice/docket` is asked of it, `null` for nothing. */
  readonly goes: ToPublish | null;
  /** What `aroundDeletion` is given again, for a deletion alone. */
  readonly deletion: { readonly asked: C.DeletionAsked; readonly seen: string } | null;
};
export type Going = {
  readonly placing: C.PlacingId;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly place: Place;
  readonly filing: C.PlacingShown["filing"];
  readonly document: Id<string> | null;
  readonly keeps: Keeps;
  readonly signed: { readonly text: string; readonly signature: string };
  readonly sha256: Sha256Hex;
  readonly signer: Actor;
  readonly upload: string | null;
  readonly row: Row;
};
export function goingOf(row: Row): Going {
  return {
    placing: String(row.placing) as C.PlacingId,
    case: String(row.case_id) as Id<"CASE">,
    entry: Number(row.entry),
    place: row.place as Place,
    filing: maybe(row.filing) as Going["filing"],
    document: maybe(row.document) as Id<string> | null,
    keeps: JSON.parse(String(row.keeps)) as Keeps,
    signed: { text: String(row.entry_text), signature: String(row.signature) },
    sha256: String(row.sha256) as Sha256Hex,
    signer: String(row.signer) as Actor,
    upload: maybe(row.upload),
    row,
  };
}
export const bodyOf = ({ signed }: Going): EntryBody => JSON.parse(signed.text).body;
export const rowOf = (state: State, placing: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${UNDER_WAY} WHERE placing = ${placing}`)[0];
export const placedRow = (state: State, placing: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${PLACED} WHERE placing = ${placing}`)[0];

/** When the public docket took a placing's own entry, `null` where it has not. */
export function publicSince(state: State, one: Pick<Going, "case" | "entry" | "sha256">) {
  const held = entryAt(state, one.case, one.entry);
  return held !== null && held.sha256 === one.sha256 ? held.publishedAt : null;
}

/** Stops a placing under way, in the open transaction, with whatever filing it is of, and empties what it holds but the
 *  digest of its file, which the consumer drops; none that is in public already. The digest of its text goes too: it
 *  would let words of a filing that are expunged be found by trying. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function stopIn(state: State, tx: Transaction, placing: C.PlacingId, why: Why): void {
  const row = rowOf(state, placing);
  if (row === undefined || row.stopped !== null) return;
  const one = goingOf(row);
  if (publicSince(state, one) !== null) return;
  runIn(
    tx,
    sql`UPDATE ${UNDER_WAY} SET stopped = ${why}, stopped_at = ${state.instant()}, leaves = ${one.keeps.carried}, keeps = NULL, entry_text = NULL, sha256 = NULL, signature = NULL WHERE placing = ${placing}`,
  );
  if (one.filing !== null)
    must(entryMoved(state.given.docket, tx, one.filing, { placing, did: "stopped" }), "that an entry stopped");
}
/** What `slice/docket` calls at every expunging of a filing's words, whether or not an entry of it was ever signed. It has
 *  only what is still under way to stop: whichever stopped before gave up all it held as it did (`stopIn`), and the digest
 *  of what was asked, which stays, is over the filing's id and the owner's own words. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const stopsFiling =
  (state: State) =>
  (open: Transaction, filing: string): void => {
    const tx = state.join(open);
    for (const { placing } of state.rows(
      sql`SELECT placing FROM ${UNDER_WAY} WHERE filing = ${filing} AND stopped IS NULL`,
    ))
      stopIn(state, tx, String(placing) as C.PlacingId, "filing_barred");
  };

/** Why a home address was left visible, as a placing keeps it: with its document, and whether it is still under way. */
export function addressLeft(state: State, placing: string) {
  const [held] = state.rows(sql`SELECT document, words FROM ${VISIBLE_REASON} WHERE placing = ${placing}`);
  if (held !== undefined)
    return { document: String(held.document) as InformationId, reason: String(held.words), isUnderWay: false };
  const row = rowOf(state, placing);
  if (row === undefined || row.stopped !== null) return null;
  const { document, keeps } = goingOf(row);
  const reason = keeps.printed?.is === "left_visible" ? keeps.printed.reason : null;
  return document === null || reason === null
    ? null
    : { document: document as InformationId, reason, isUnderWay: true };
}
/** The digest of what was asked, by which the same sent again is known. Of why an address was left visible it says
 *  nothing, since it stays once that is expunged, and would let it be found by trying. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function askedDigest(asked: C.EntryAsked): Sha256Hex {
  const unsaid = (printed: PrintedDetails | null) =>
    printed?.is === "left_visible" ? { ...printed, reason: null } : printed;
  if (asked.place === "court_order") return digestOf({ ...asked, printed: unsaid(asked.printed) });
  if (asked.place !== "disclosure" || asked.document === null) return digestOf(asked);
  return digestOf({ ...asked, document: { ...asked.document, printed: unsaid(asked.document.printed) } });
}
/** Stops a placing whose reason is to be expunged, and puts that where an expunging takes it from. One that is in public
 *  already, and only not written so here, keeps the rest. */
export function takeAddressLeft(state: State, tx: Transaction, placing: C.PlacingId): void {
  const row = rowOf(state, placing);
  const left = addressLeft(state, placing);
  if (row === undefined || left === null || !left.isUnderWay) return;
  const printed = { is: "left_visible", reason: null } as const;
  const keeps: Keeps = { ...goingOf(row).keeps, printed, goes: null };
  runIn(tx, sql`UPDATE ${UNDER_WAY} SET keeps = ${JSON.stringify(keeps)} WHERE placing = ${placing}`);
  stopIn(state, tx, placing, "document_barred");
  addTo(tx, VISIBLE_REASON, { placing, document: left.document, words: left.reason });
}
