// What a test has stop a reading, and what a copy put back leaves out: an engine that reads what a test says, a landing
// that ends between two transactions, and a store without what never leaves the team's copy.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { acquisitionRebuild } from "../../contract.ts";
import { State } from "../../src/state.ts";
import type { Fleet, Own } from "./world.ts";

export type Ocr = NonNullable<Fleet["ocr"]>;
/** An engine that reads these words, with the page's number, on whatever it is given. */
export const reads =
  (words: string): Ocr =>
  ({ page, picture }) =>
    ({
      ok: true,
      build: "ocr-1",
      engine: { name: "tesseract", version: "5", model: "eng", coreSha256: "", modelSha256: "" },
      page,
      kind: picture === undefined ? "page" : "picture",
      digestChecked: true,
      lines: [
        {
          text: `${words} ${page}`,
          confidence: { basis: "engine", value: 0.9 },
          source: { kind: "pdf-page", page, rect: [0, 0, 10, 10], space: "pixels" },
        },
      ],
      dropped: { blank: 0, unanchored: 0 },
      image: {},
      legibility: { words: 2, read: 2 },
      notes: [],
      cap: "B",
      measuredBy: "a bench",
    }) as never;
/** An engine that reads so many lines on whatever it is given, of which two are as much as a unit holds. */
export const long =
  (many: number): Ocr =>
  (request) => {
    const answer = reads("")(request) as unknown as { readonly lines: readonly object[] };
    const lines = Array.from({ length: many }, (_, i) => ({
      ...answer.lines[0],
      text: `${i}`.padEnd(60_000, " abcde"),
    }));
    return { ...answer, lines } as never;
  };
/** Has every landing fail that gives text of a page, once so many have passed, until what it answers is called. */
export function stopsLanding(w: Own, page: number, passes: number): () => void {
  const state = State.of(w.acquiring);
  const { index } = state;
  let landed = 0;
  state.index = index && {
    ...index,
    take: (tx, document, reading, units) => {
      if (units.some(({ place }) => place.kind === "pdf-page" && place.page === page)) landed += 1;
      if (landed > passes) throw new Error("it is ended");
      index.take(tx, document, reading, units);
    },
  };
  return () => {
    state.index = index;
  };
}
/** The documents taken up, in the order they came in. */
export const documentsIn = (it: DurableObjectState): readonly Id<string>[] =>
  it.storage.sql
    .exec(`SELECT document FROM "${tableOf(it, "document")}" ORDER BY rowid`)
    .toArray()
    .map(({ document }) => String(document) as Id<string>);
/** Has the saved state of a document's reading read no longer, as after a change of the program. */
export const loses = (it: DurableObjectState, document: string): void =>
  void it.storage.sql.exec(`DELETE FROM "${tableOf(it, "ladder_part")}" WHERE document = ?`, document);
/** A table's own name in the store. */
export const tableOf = (it: DurableObjectState, table: string): string =>
  it.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .map(({ name }) => String(name))
    .find((name) => name.endsWith(`intake_acquisition__${table}`)) ?? assert.fail(`no table ${table}`);

/** Leaves of a copy what an export of it holds. */
export function forgets(it: DurableObjectState): void {
  const never = [
    ...["request", "request_item", "work", "try", "kept", "found_by", "found_word", "ladder", "ladder_part"],
    ...["rests_on", "speed"],
  ];
  for (const table of never) it.storage.sql.exec(`DELETE FROM "${tableOf(it, table)}"`);
}
export function rebuilt(w: Own): void {
  const rebuild = acquisitionRebuild(w.acquiring);
  for (let after = rebuild.rebuild(null); after !== null; ) after = rebuild.rebuild(after);
}
