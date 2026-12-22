// What follows a change to who stands behind documents: the feed of those a case may have to be judged again for, at
// once; and, by the consumer, what was made from them, and what cites them.
import { arrivalsOf, type CaptureFeedPosition, filesArrived } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { SourceFeedPosition, Sources } from "../contract.ts";
import { idOf, runIn, SourcesState, setPlace } from "./state.ts";
import { CHANGED, MADE_FROM, TELLING } from "./tables.ts";
import { feedLimit } from "./values.ts";
import { givenOf } from "./view.ts";

/** The documents a source gave, whoever may see them. */
export const documentsOf = (state: SourcesState, source: string): readonly string[] => [
  ...new Set(givenOf(state, source).flatMap(({ document }) => (document === null ? [] : [document]))),
];

/** Says that what stands behind documents changed, in the commit that changes it; `flags` where it makes a source of
 *  theirs better or less well known. */
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export function tell(tx: Transaction, documents: readonly string[], flags: boolean): void {
  for (const document of documents) {
    runIn(tx, sql`INSERT INTO ${CHANGED} (document) VALUES (${document})`);
    runIn(tx, sql`INSERT INTO ${TELLING} (document, flags) VALUES (${document}, ${flags ? 1 : 0})`);
  }
}

export function attributionsChanged(sources: Sources, after: SourceFeedPosition | null, limit: number) {
  const changed = SourcesState.of(sources)
    .rows(
      sql`SELECT position, document FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`,
    )
    .map((row) => ({ position: Number(row.position) as SourceFeedPosition, document: idOf<"INFO">(row.document) }));
  return { changed, next: changed.at(-1)?.position ?? after };
}

/** How many documents are told of in one run, and how many pages of capture's feed are read first. */
const BATCH = 25;
const PAGES = 10;
const FILES = 200;

export const hasTelling = (state: SourcesState): boolean => state.row(sql`SELECT seq FROM ${TELLING} LIMIT 1`) !== null;

/** Reads what was made from what, from where it was last read, and answers whether it was read to the end. */
function followFiles(state: SourcesState): boolean {
  for (let page = 0; page < PAGES; page += 1) {
    const from = state.place("files");
    const { files, next } = filesArrived(state.given.capturing, from as CaptureFeedPosition | null, FILES);
    if (files.length === 0 || next === null) return true;
    const made = files
      .filter(({ is }) => is === "document")
      .flatMap(({ document }) =>
        arrivalsOf(state.given.capturing, document).flatMap(({ from: origin }) =>
          origin === null ? [] : [{ document, origin }],
        ),
      );
    state.write(null, (tx) => {
      for (const { document, origin } of made)
        runIn(
          tx,
          sql`INSERT INTO ${MADE_FROM} (document, origin) VALUES (${document}, ${origin}) ON CONFLICT DO NOTHING`,
        );
      setPlace(tx, "files", next);
    });
  }
  return false;
}

/** Everything made from a document, at any depth. */
function madeFrom(state: SourcesState, document: string): readonly string[] {
  const found = new Set<string>();
  const look = (origin: string): void => {
    for (const row of state.rows(sql`SELECT document FROM ${MADE_FROM} WHERE origin = ${origin}`)) {
      const made = String(row.document);
      if (made === document || found.has(made)) continue;
      found.add(made);
      look(made);
    }
  };
  look(document);
  return [...found];
}

/** Flags what cites each document told of and each made from it, naming the document and never the source; and says of
 *  each made from it that what stands behind it changed. */
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function runTelling(state: SourcesState, ctx: CallContext): boolean {
  if (!hasTelling(state)) return false;
  if (!followFiles(state)) return true;
  for (const row of state.rows(sql`SELECT * FROM ${TELLING} ORDER BY seq LIMIT ${BATCH}`)) {
    const document = String(row.document);
    const made = madeFrom(state, document);
    state.write(null, (tx) => {
      if (Number(row.flags) === 1)
        // One that is gone has nothing left to flag: its removal flagged what cited it.
        for (const each of [document, ...made])
          cascade(state.given.record, tx, ctx, { cause: "source_status", source: each as Id<string> });
      for (const each of made) runIn(tx, sql`INSERT INTO ${CHANGED} (document) VALUES (${each})`);
      runIn(tx, sql`DELETE FROM ${TELLING} WHERE seq = ${Number(row.seq)}`);
    });
  }
  return true;
}
