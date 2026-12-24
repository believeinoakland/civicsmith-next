// A member's request to read a document again, while it goes on, and a reading in progress. Neither leaves the team's
// copy: what is told of them once they end is told by the readings and the tries of pictures.
import type { OcrWorkerRefused, StepFailed } from "@civicsmith/found-reading";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { owe, stalledOf, type TaskKind } from "./queue.ts";
import { asJson, jsonIn, numberIn, orNull, runIn, type State, textIn } from "./state.ts";
import { LADDER, REQUEST, REQUEST_ITEM, SPEED } from "./tables.ts";
import { SECOND } from "./values.ts";

/** A request that is not finished. `engine` is the one that read its first picture, by which the rest are held; `down`
 *  what the OCR worker answered that holds for every picture left, so that it is asked for none of them; the project and
 *  the account are a transcription's, and are in no answer. */
export type RequestRow = {
  readonly document: Id<string>;
  readonly what: C.Again["what"];
  readonly asked: C.ReadingAsked;
  readonly detail: {
    readonly engine?: { readonly engine: string; readonly version: string };
    readonly down?: OcrWorkerRefused | StepFailed;
    /** A picture of it was tried as often as a step may be. */
    readonly isSpent?: boolean;
    /** It asked for what the reading that ends it will not have done (`stopRequest`). */
    readonly isShort?: boolean;
    readonly project?: Id<string> | null;
    readonly account?: string;
  };
};
/** The work a request is done by. */
export const WORK_OF: Readonly<Record<C.Again["what"], TaskKind>> = {
  whole: "again",
  pages: "again",
  pictures: "pictures",
  transcription: "transcription",
};
/** The work by which a document waits, or by which its reading goes on: its request's, or its first reading's. What
 *  holds it up is `stalledOf` that. */
export function workOf(state: State, document: string): TaskKind {
  const request = requestOf(state, document);
  return request === null ? "first" : WORK_OF[request.what];
}
/** One page or picture (by its canonical place) of a request, and whether it gave words: `null` while it is not done. */
export type RequestItem = {
  readonly at: number;
  readonly page: number | null;
  readonly picture: string | null;
  readonly gave: boolean | null;
};
export function requestOf(state: State, document: string): RequestRow | null {
  const row = state.row(sql`SELECT * FROM ${REQUEST} WHERE document = ${document}`);
  if (row === null) return null;
  return {
    document: String(row.document) as Id<string>,
    what: String(row.what) as RequestRow["what"],
    asked: { by: String(row.by_actor) as Actor, at: String(row.at) as Instant, reason: String(row.reason) },
    detail: jsonIn<RequestRow["detail"]>(row.detail) ?? {},
  };
}
export const requestItems = (state: State, document: string): readonly RequestItem[] =>
  state.rows(sql`SELECT * FROM ${REQUEST_ITEM} WHERE document = ${document} ORDER BY at`).map((row) => ({
    at: Number(row.at),
    page: numberIn(row.page),
    picture: textIn(row.picture),
    gave: orNull(row.gave, (gave) => Number(gave) === 1),
  }));
/** Writes a request, with its pages or pictures, none for the whole, and owes its work. The act has judged in this same
 *  transaction that none is under way (`isUnderWay`, `landing.ts`), and awaits `arm` after it. */
export function putRequest(
  state: State,
  tx: Transaction,
  one: RequestRow,
  items: readonly ({ readonly page: number } | { readonly picture: string })[],
): void {
  const { document, what, asked, detail } = one;
  runIn(
    tx,
    sql`INSERT INTO ${REQUEST} (document, what, by_actor, at, reason, detail) VALUES (${document}, ${what}, ${asked.by}, ${asked.at}, ${asked.reason}, ${asJson(detail)})`,
  );
  for (const [at, item] of items.entries())
    runIn(
      tx,
      sql`INSERT INTO ${REQUEST_ITEM} (document, at, page, picture) VALUES (${document}, ${at}, ${"page" in item ? item.page : null}, ${"picture" in item ? item.picture : null})`,
    );
  owe(state, tx, { document, kind: WORK_OF[what], asker: asked.by, since: asked.at });
}
export const putRequestDetail = (tx: Transaction, document: string, detail: RequestRow["detail"]): void =>
  void runIn(tx, sql`UPDATE ${REQUEST} SET detail = ${asJson(detail)} WHERE document = ${document}`);
export const itemDone = (tx: Transaction, document: string, at: number, gave: boolean): void =>
  void runIn(tx, sql`UPDATE ${REQUEST_ITEM} SET gave = ${gave ? 1 : 0} WHERE document = ${document} AND at = ${at}`);
/** The request ended, or its document is gone from what can be read. The turn finishes its own row besides. */
export function dropRequest(tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${REQUEST_ITEM} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${REQUEST} WHERE document = ${document}`);
}

/** The text a request was to change was read of bytes that were not those captured, and is given up: the document is read
 *  from its start under the request, whatever of it was asked for. That reads a page that is a picture, and neither a
 *  picture beside the text nor anything by a model, so whoever asked for those is told that it stopped short. */
export function stopRequest(state: State, tx: Transaction, document: Id<string>): void {
  const request = requestOf(state, document);
  if (request === null) return;
  const isShort = request.detail.isShort === true || request.what === "pictures" || request.what === "transcription";
  runIn(tx, sql`DELETE FROM ${REQUEST_ITEM} WHERE document = ${document}`);
  runIn(tx, sql`UPDATE ${REQUEST} SET what = 'whole' WHERE document = ${document}`);
  putRequestDetail(tx, document, isShort ? { isShort } : {});
  owe(state, tx, { document, kind: WORK_OF.whole, asker: request.asked.by, since: request.asked.at });
}

// ---- a reading in progress ----

/** The reading a document has in progress, which `reading/` alone writes, with the state it keeps in `ladder_part`. */
export type LadderRow = {
  readonly reading: C.ReadingId;
  readonly body: number;
  readonly began: Instant;
  readonly revision: number;
  readonly landed: number;
  readonly batch: number;
  readonly progress: Omit<C.Progress, "about">;
};
export function ladderRow(state: State, document: string): LadderRow | null {
  const row = state.row(sql`SELECT * FROM ${LADDER} WHERE document = ${document}`);
  if (row === null) return null;
  return {
    reading: String(row.reading) as C.ReadingId,
    body: Number(row.body),
    began: String(row.began) as Instant,
    revision: Number(row.revision),
    landed: Number(row.landed),
    batch: Number(row.batch),
    progress: JSON.parse(String(row.progress)) as LadderRow["progress"],
  };
}
/** How far a document's reading, or its request, has come, and about when it ends: by what was read since it began, or,
 *  for a request's pages and pictures, by what this copy measured of others. While it stands still nothing says when. */
export function progressOf(state: State, document: string): C.Progress {
  const come = comeSoFar(state, document);
  return stalledOf(state, document, workOf(state, document)) === null ? come : { ...come, about: null };
}
function comeSoFar(state: State, document: string): C.Progress {
  const items = requestItems(state, document);
  if (items.length > 0) {
    const read = items.filter(({ gave }) => gave !== null).length;
    const isPictures = items[0]?.picture !== null;
    const isModels = requestOf(state, document)?.what === "transcription";
    const left = secondsFor(state, isPictures ? "picture" : isModels ? "model_page" : "ocr_page", items.length - read);
    const about = left === null ? null : instantIn(state, left * SECOND);
    return { of: isPictures ? "pictures" : "pages", read, total: items.length, about };
  }
  const ladder = ladderRow(state, document);
  if (ladder === null) return { of: null, read: 0, total: null, about: null };
  const { of, read, total } = ladder.progress;
  if (total === null || read === 0) return { of, read, total, about: null };
  const took = state.now() - Date.parse(ladder.began);
  return { of, read, total, about: instantIn(state, (took * (total - read)) / read) };
}
const instantIn = (state: State, milliseconds: number): Instant =>
  instantAt(state.now() + Math.max(0, Math.round(milliseconds)), "millisecond");

// ---- how fast this copy reads ----

/** What is measured: a page this program reads, a page and a picture the OCR worker reads, a page a model transcribes. */
export type Measured = "page" | "ocr_page" | "picture" | "model_page";
export const putSpeed = (tx: Transaction, work: Measured, pieces: number, took: number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${SPEED} (work, pieces, took) VALUES (${work}, ${pieces}, ${Math.max(0, Math.round(took))}) ON CONFLICT (work) DO UPDATE SET pieces = pieces + excluded.pieces, took = took + excluded.took`,
  );
/** About how many seconds so many pieces take, `null` until this copy has measured one. */
export function secondsFor(state: State, work: Measured, pieces: number): number | null {
  if (pieces === 0) return 0;
  const row = state.row(sql`SELECT pieces, took FROM ${SPEED} WHERE work = ${work}`);
  if (row === null || Number(row.pieces) === 0) return null;
  return Math.ceil((Number(row.took) / Number(row.pieces)) * (pieces / SECOND));
}
