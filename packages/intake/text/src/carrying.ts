// What one text of a document is given of another: the pages the ladder kept, those half landed that a reading again
// gave no word of, and the words of its pictures; each with the chain it was read by.
import { composeChain } from "@civicsmith/found-reading";
import type { Chain } from "@civicsmith/found-text-chain";
import { sql } from "@civicsmith/kernel-store";
import { dropUnits } from "./clearing.ts";
import { pageSpot, pagesWithWords, type UnitKept, unitOf, wordsRead } from "./held.ts";
import { type Beside, picturesBeside } from "./picture-places.ts";
import { placer } from "./pictures.ts";
import type { Body, State, Writing } from "./state.ts";
import { BODY, LINES, PAGE, UNIT } from "./tables.ts";

/** The chain of a text some of whose pages were read under one chain and some under another. */
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
export function joined(
  parts: readonly { readonly chain: Chain | null; readonly pages: readonly number[] }[],
): Chain | null {
  const made = composeChain(
    parts.flatMap(({ chain, pages }) => (chain === null || pages.length === 0 ? [] : [{ by: "held", chain, pages }])),
    null,
  );
  if (!made.ok) throw new Error(`text: two chains of one document make none (${JSON.stringify(made.why)})`);
  return made.chain;
}

/** Gives a text beside the one held pages of that one: their words, under the numbers they have, so that the index
 *  holds each once; their accounts; and their lines. */
export function keepPages(w: Writing, held: Body, body: Body, pages: readonly number[]): void {
  const kept = JSON.stringify(pages);
  const spots = JSON.stringify(pages.map(pageSpot));
  for (const page of pages) dropUnits(w, body, page);
  w.run(
    sql`INSERT INTO ${UNIT[body.side]} SELECT ${body.body}, n, document, seq, at_seq, page, kind, spot, place, text, lead, numbers, hidden, level, cell, anchor, line_rows, words, try, machine FROM ${UNIT[held.side]} WHERE body = ${held.body} AND at_seq = 0 AND page IN (SELECT value FROM json_each(${kept}))`,
  );
  w.run(
    sql`INSERT OR REPLACE INTO ${PAGE[body.side]} SELECT ${body.body}, page, document, half, record, digest_checked FROM ${PAGE[held.side]} WHERE body = ${held.body} AND page IN (SELECT value FROM json_each(${kept}))`,
  );
  w.run(
    sql`INSERT OR REPLACE INTO ${LINES[body.side]} SELECT ${body.body}, spot, first, document, lines FROM ${LINES[held.side]} WHERE body = ${held.body} AND spot IN (SELECT value FROM json_each(${spots}))`,
  );
  // The words kept were read since the earlier reading began, and are no sounder than it.
  w.run(sql`UPDATE ${BODY[body.side]} SET begun = min(begun, ${held.begun}) WHERE body = ${body.body}`);
}

/** What a text is given of the one held as it takes that one's place: the pages half landed there of which it has no
 *  word (the contract's second table), and the words of each picture that it still shows. */
export type Carried = { readonly halves: readonly number[]; readonly units: readonly UnitKept[] };
export const NOTHING_CARRIED: Carried = { halves: [], units: [] };

/** The pages half landed in a text, of which another beside it has no word. */
export function halvesOf(state: State, held: Body, beside: Body): readonly number[] {
  const here = new Set(pagesWithWords(state, beside));
  return state
    .rows(sql`SELECT page FROM ${PAGE[held.side]} WHERE body = ${held.body} AND half = 1 ORDER BY page`)
    .map(({ page }) => Number(page))
    .filter((page) => !here.has(page));
}
/** The words of the held text's pictures as they stand in another, which shows those pages of the held one as its own. */
function picturesOver(state: State, held: Body, body: Body, halves: readonly number[]): readonly UnitKept[] {
  const read = wordsRead(state, held);
  if (read.size === 0) return [];
  const isHalf = ({ place }: Beside) => place.page !== undefined && halves.includes(place.page);
  const shown = [
    ...[...picturesBeside(state, body)].filter((one) => !isHalf(one)),
    ...(halves.length === 0 ? [] : [...picturesBeside(state, held)].filter(isHalf)),
  ];
  const place = placer(state, body);
  return shown.flatMap((beside) => {
    const was = read.get(beside.spot)?.unit;
    return was === undefined ? [] : [{ ...was, ...place(beside), place: beside.place }];
  });
}
export function carriedOver(state: State, held: Body, body: Body): Carried {
  const halves = halvesOf(state, held, body);
  const words = halves.flatMap((page) =>
    state
      .rows(
        sql`SELECT * FROM ${UNIT[held.side]} WHERE body = ${held.body} AND seq = ${page} AND at_seq = 0 AND page = ${page} ORDER BY n`,
      )
      .map(unitOf),
  );
  return { halves, units: [...words, ...picturesOver(state, held, body, halves)].sort(inOrder) };
}
export const inOrder = (a: UnitKept, b: UnitKept): number => a.seq - b.seq || a.atSeq - b.atSeq || a.n - b.n;
