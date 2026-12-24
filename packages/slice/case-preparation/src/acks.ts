// What owners acknowledged for a draft's case, what they said of how a withheld source knows, and what came of asking
// a page's reused parts again: each as it is kept.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { HowTheyKnow } from "@civicsmith/slice-case-document";
import type { PartNotTried, PartsAgain } from "../contract.ts";
import { type Shelf, wordsAt } from "./state.ts";
import { ACKNOWLEDGED, ASKED_AGAIN, KNOWS, PART_AGAIN } from "./tables.ts";
import { textOrNull } from "./values.ts";

export type Ack = {
  readonly id: string;
  readonly shown: string;
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** What a thing acknowledged is kept under. */
export const ofConflict = (conflict: string, finding: string): string => `conflict ${conflict} ${finding}`;
export const ofDocument = (document: string): string => `self_attested ${document}`;
export const OF_MATTER = "own_matter";

/** The last acknowledgment of a thing, whatever it was shown as; one of a document whose reason was expunged is none. */
export function ackOf(shelf: Shelf, draft: string, of: string): Ack | null {
  const row = shelf.row(
    sql`SELECT * FROM ${ACKNOWLEDGED} WHERE project = ${shelf.project} AND draft = ${draft} AND thing = ${of}`,
  );
  if (row === null) return null;
  const id = String(row.ack);
  const reason = wordsAt(shelf, id);
  if (reason === null && of.startsWith("self_attested ")) return null;
  return { id, shown: String(row.shown), reason, by: String(row.by_actor) as Actor, at: String(row.at) as Instant };
}

export function knowsOf(shelf: Shelf, draft: string, material: string): HowTheyKnow | null {
  const row = shelf.row(
    sql`SELECT said, safe FROM ${KNOWS} WHERE project = ${shelf.project} AND draft = ${draft} AND material = ${material}`,
  );
  if (row === null) return null;
  if (Number(row.safe) === 0) return { notSafeToSay: true };
  const words = wordsAt(shelf, String(row.said));
  return words === null ? null : { words };
}

export const askedAgainAt = (shelf: Shelf, draft: string, document: string): Instant | null =>
  textOrNull<Instant>(
    shelf.row(
      sql`SELECT at FROM ${ASKED_AGAIN} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document}`,
    )?.at,
  );

/** What came of a page's reused parts asked for again for a draft; `null` where none was. */
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
export function partsAgainOf(shelf: Shelf, draft: string, document: string): PartsAgain | null {
  const rows = shelf.rows(
    sql`SELECT came, why, at FROM ${PART_AGAIN} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document}`,
  );
  if (rows.length === 0) return null;
  const count = (came: string) => rows.filter((row) => row.came === came).length;
  const notTried = (why: PartNotTried) => rows.filter((row) => row.came === "not_tried" && row.why === why).length;
  return {
    same: count("same"),
    changed: count("changed"),
    notHad: count("not_had"),
    notTried: { bound: notTried("bound"), held_back: notTried("held_back"), no_address: notTried("no_address") },
    at: rows
      .map(({ at }) => String(at))
      .sort()
      .at(-1) as Instant,
  };
}
