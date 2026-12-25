// One document in use, and the calls by which it is read, as every case here has them.
import assert from "node:assert/strict";
import type { StatedWhy } from "@civicsmith/found-reading";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type BodyBegun,
  beginBody,
  bodyText,
  endBody,
  giveUpBody,
  heldForReading,
  landPiece,
  type PieceGiven,
  type ReadingId,
} from "../../contract.ts";
import { type PageMade, type PROFILE, reading } from "./pieces.ts";
import { type CasesEnv, value, type World, world } from "./world.ts";

export const FILE = "the minutes of March";
export const ENCRYPTED: StatedWhy = { why: "encrypted" };
export const CUT = { why: "reader-failed", code: "worker-unreachable" } as const;

/** One document in use, and the calls by which it is read, each in a transaction of its own as the scheduler makes it. */
export async function one(state: DurableObjectState, env: CasesEnv) {
  const w = await world(state, env);
  const document = await w.brought(FILE);
  const ctx = await w.as("scheduler");
  const begin = (reads: BodyBegun["reads"], again: ReadingId | null = null, asked: BodyBegun["asked"] = null) =>
    w.inTx((tx) =>
      beginBody(w.landing, tx, ctx, document, { reads, capture: w.digestOf(FILE), build: "b1", asked, again }),
    );
  const land = (id: ReadingId, given: PieceGiven) => w.inTx((tx) => landPiece(w.landing, tx, ctx, document, id, given));
  const whole = (id: ReadingId, given: PieceGiven) => {
    for (let i = 0; i < 20; i += 1) if (value(land(id, given)).whole) return;
    assert.fail("the piece never landed whole");
  };
  const end = (id: ReadingId, finished: Parameters<typeof endBody>[5], profile = null as typeof PROFILE | null) =>
    w.inTx((tx) => endBody(w.landing, tx, ctx, document, id, finished, profile));
  const giveUp = (id: ReadingId, profile = null as typeof PROFILE | null) =>
    w.inTx((tx) => giveUpBody(w.landing, tx, document, id, CUT, profile));
  /** The text that would be read once a reading ended so. */
  const wouldRead = (id: ReadingId, finished: Parameters<typeof bodyText>[3]) => {
    const text = value(bodyText(w.landing, document, id, finished));
    return text === null
      ? null
      : { words: [...text.units].map((unit) => unit.text), whole: text.whole, takes: text.takes };
  };
  /** The pages of the text held, each with how many words stand on it, and why it is unread. */
  const pages = () =>
    (heldForReading(w.landing, document, [])?.pages ?? []).map(({ page, words, unread }) => [page, words, unread]);
  return { w, document, ctx, begin, land, whole, end, giveUp, wouldRead, pages, FILE };
}
/** The one read from its first piece to its end, with a word, or what is said of it, on each page. */
export async function readOf(state: DurableObjectState, env: CasesEnv, pages: readonly (string | PageMade)[]) {
  const r = await one(state, env);
  const id = value(r.begin("first"));
  const ladder = reading(pages.length);
  r.whole(
    id,
    ladder.piece(
      Object.fromEntries(pages.map((made, page) => [page, typeof made === "string" ? { words: [made] } : made])),
    ),
  );
  value(r.end(id, ladder.finished()));
  r.w.changes.length = 0;
  return { ...r, first: id };
}
export const runs = (page: number, count: number) => Array.from({ length: count }, (_, i) => `p${page}r${i} `);
export const seen = (w: World, document: Id<string>) => w.searched(document).words;
