// Members' words on whether text of a standard that is sold stands in a document, or in several together, where
// Civicsmith can't tell. Which
// standards the team holds, and so whether a word still answers, is judged by whoever asks: nothing here knows of norms.
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { add, RenditionsState } from "./state.ts";
import { SOLD_TEXT_WORD } from "./tables.ts";
import { inUse, type Seen, seenNow } from "./viewer.ts";

/** The files that a word is asked of, each digest once. */
const filesOf = (seen: readonly Seen[]): ReadonlySet<string> =>
  new Set(seen.flatMap(({ capture }) => (capture === null ? [] : [capture])));
const wordIn = (row: Row, ofThisFile: boolean): C.SoldTextWord => ({
  says: String(row.says) as C.SoldText,
  by: String(row.by_member) as Actor,
  at: String(row.at) as Instant,
  ofThisFile,
});

/** Whether the call may see every document that a word was given on, all its rows being held, those asked of among them. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const isTold = (state: RenditionsState, ctx: CallContext, asked: ReadonlySet<string>, its: readonly Row[]): boolean =>
  its.length === Number(its[0]?.files) &&
  its.every((row) => asked.has(String(row.document)) || seenNow(state, ctx, String(row.document)) !== null);

/** The word that stands on these documents, `null` for none, the first of them being the one asked about: the newest on
 *  their file, or on all their files together and no others, given without the same files (`lacking`), whichever
 *  documents it was given on, of those the call may see. A word on several, or without some, is none on one of them. Of
 *  one document whose file nobody looked at it is the last on another that it had. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
function wordOn(
  state: RenditionsState,
  ctx: CallContext,
  seen: readonly Seen[],
  lacking: string | null,
): C.SoldTextWord | null {
  const files = filesOf(seen);
  const asked = new Set<string>(seen.map(({ document }) => document));
  const given = new Map<string, Row[]>();
  const rows = state.rows(
    sql`SELECT word, document, files, says, by_member, at FROM ${SOLD_TEXT_WORD} WHERE files = ${files.size} AND lacking IS ${lacking} AND capture IN (SELECT value FROM json_each(${JSON.stringify([...files])})) ORDER BY write_order DESC`,
  );
  for (const row of rows) given.set(String(row.word), [...(given.get(String(row.word)) ?? []), row]);
  const [row] = [...given.values()].find((its) => isTold(state, ctx, asked, its)) ?? [];
  if (row !== undefined) return wordIn(row, true);
  const [one] = seen;
  if (one === undefined || seen.length > 1 || lacking !== null) return null;
  const [last] = state.rows(
    sql`SELECT says, by_member, at FROM ${SOLD_TEXT_WORD} WHERE document = ${one.document} AND files = 1 AND lacking IS NULL ORDER BY write_order DESC LIMIT 1`,
  );
  return last === undefined ? null : wordIn(last, false);
}
const saidOf = (
  state: RenditionsState,
  ctx: CallContext,
  [one, ...beside]: readonly [Seen, ...Seen[]],
  lacking: string | null,
): C.SoldTextSaid => ({
  document: one.document,
  capture: one.capture,
  word: wordOn(state, ctx, [one, ...beside], lacking),
});

export function soldTextSaid(
  state: RenditionsState,
  ctx: CallContext,
  {
    document,
    beside,
    lacking,
  }: {
    readonly document: string;
    readonly beside: readonly string[];
    readonly lacking: string | null;
  },
): Outcome<C.SoldTextSaid, DocumentUnknown> {
  const one = seenNow(state, ctx, document);
  const others = beside.flatMap((other) => seenNow(state, ctx, other) ?? []);
  if (one === null || others.length < beside.length) return refuse("document_unknown");
  return accept(saidOf(state, ctx, [one, ...others], lacking));
}

// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export function saySoldText(
  state: RenditionsState,
  ctx: CallContext,
  { beside, lacking, says, ...first }: C.SoldTextGiven,
): Outcome<C.SoldTextSaid, DocumentUnknown | NothingCaptured | DocumentNotInUse | C.FileReplaced> {
  const opened = new Map<string, Seen>();
  const all: Seen[] = [];
  for (const { document, capture } of [first, ...beside]) {
    const usable = inUse(state, ctx, document);
    if (!usable.ok) return usable;
    if (usable.value.capture !== capture) return refuse("file_replaced");
    all.push(usable.value);
    if (!opened.has(capture)) opened.set(capture, usable.value);
  }
  const [word, at] = [state.drawn("word"), state.instant()];
  state.write(ctx.caller, (tx) => {
    for (const [capture, { document }] of opened)
      add(tx, SOLD_TEXT_WORD, {
        word,
        document,
        capture,
        files: opened.size,
        lacking,
        says,
        by_member: ctx.caller,
        at,
      });
  });
  return accept(saidOf(state, ctx, all as [Seen, ...Seen[]], lacking));
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const soldTextLooked: typeof C.soldTextLooked = (renditions, ctx, document) => {
  const state = RenditionsState.of(renditions);
  const one = seenNow(state, ctx, document);
  if (one === null || one.capture === null) return false;
  const rows = state.rows(
    sql`SELECT word, document, files FROM ${SOLD_TEXT_WORD} WHERE word IN (SELECT word FROM ${SOLD_TEXT_WORD} WHERE capture = ${one.capture})`,
  );
  const words = new Set(rows.map(({ word }) => word));
  return [...words].some((word) => {
    const its = rows.filter((row) => row.word === word);
    return isTold(state, ctx, new Set([document]), its);
  });
};

export const soldTextAskable: typeof C.soldTextAskable = (renditions, ctx, document) =>
  inUse(RenditionsState.of(renditions), ctx, document).ok;

export const soldTextWords: typeof C.soldTextWords = (renditions, ctx, asked) => {
  const state = RenditionsState.of(renditions);
  return asked.map(({ documents, lacking }) => {
    const seen = documents.flatMap((document) => seenNow(state, ctx, document) ?? []);
    return seen.length < documents.length ? null : wordOn(state, ctx, seen, lacking);
  });
};
