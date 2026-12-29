// What follows a change to who stands behind documents: the feed of those a case may have to be judged again for, at
// once; and, by the consumer, what was made from them, and what cites them.
import { arrivalsOf, type CaptureFeedPosition, factsChanged, filesArrived } from "@civicsmith/intake-capture";
import type { SourceFeedPosition } from "@civicsmith/intake-inbox";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Sources } from "../contract.ts";
import { originOf } from "./origin.ts";
import { idOf, runIn, SourcesState, setPlace } from "./state.ts";
import { CHANGED, DETAIL, ENTRY, LEARNED_FROM, MADE_FROM, TELLING } from "./tables.ts";
import { feedLimit } from "./values.ts";
import { givenOf, itemsOfDocument } from "./view.ts";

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

/** Has it told, of what was made from a document that is gone, that what stands behind it changed. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const tellMade = (tx: Transaction, document: string): void =>
  void runIn(tx, sql`INSERT INTO ${TELLING} (document, flags) VALUES (${document}, 0)`);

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

const hasTold = (state: SourcesState): boolean => state.row(sql`SELECT seq FROM ${TELLING} LIMIT 1`) !== null;

const sightingsRead = (state: SourcesState, limit: number) =>
  factsChanged(state.given.capturing, state.place("sightings") as CaptureFeedPosition | null, limit);

const filesRead = (state: SourcesState, limit: number) =>
  filesArrived(state.given.capturing, state.place("files") as CaptureFeedPosition | null, limit);

/** Whether there is something to tell of, or to read. What was made from what is read as it comes, since it can't be
 *  once a document between the two is expunged. */
export const hasTelling = (state: SourcesState): boolean =>
  hasTold(state) || sightingsRead(state, 1).changed.length > 0 || filesRead(state, 1).files.length > 0;

type Made = { readonly document: string; readonly origin: string; readonly redacted: boolean };

/** What a document was made from, by each of its arrivals. */
const originsOf = (state: SourcesState, document: Id<string>): readonly Made[] =>
  arrivalsOf(state.given.capturing, document).flatMap(({ from, came }) =>
    from === null ? [] : [{ document, origin: from, redacted: came === "redacted" }],
  );

function keepMade(tx: Transaction, made: readonly Made[]): void {
  for (const { document, origin, redacted } of made)
    runIn(
      tx,
      sql`INSERT INTO ${MADE_FROM} (document, origin, redacted) VALUES (${document}, ${origin}, ${redacted ? 1 : 0}) ON CONFLICT (document, origin) DO UPDATE SET redacted = min(redacted, excluded.redacted)`,
    );
}

/** What the sources gave of whom a public detail was learned from a document: whether it may be shown rests on who may
 *  see that document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function givenByThoseLearnedOf(state: SourcesState, document: string): readonly string[] {
  const given = JSON.stringify([document, ...itemsOfDocument(state, document).map(({ item }) => item)]);
  return state
    .rows(
      sql`SELECT DISTINCT e.source FROM ${LEARNED_FROM} l JOIN ${ENTRY} e ON e.entry = l.entry JOIN ${DETAIL} d ON d.entry = l.entry WHERE d.public_at IS NOT NULL AND l.given IN (SELECT value FROM json_each(${given}))`,
    )
    .flatMap(({ source }) => documentsOf(state, String(source)));
}

/** Reads which documents came again, or were limited, shared or opened, from where that was last read: what each may have been
 *  made from beside what is known, and that what it stands on changed, unless every arrival of it, the earlier among
 *  them, came from no person; and the same of what stands on a source of whom a public detail was learned from it.
 *  Answers whether it was read to the end. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
function followSightings(state: SourcesState): boolean {
  for (let page = 0; page < PAGES; page += 1) {
    const { changed, next } = sightingsRead(state, FILES);
    if (changed.length === 0 || next === null) return true;
    const made = changed.flatMap(({ document }) => originsOf(state, document));
    const given = changed
      .map(({ document }) => document)
      .filter((document) => originOf(state, document, { untold: true }).arrivals.some(({ gave }) => gave !== "no_one"));
    const learned = changed.flatMap(({ document }) => givenByThoseLearnedOf(state, document));
    state.write(null, (tx) => {
      keepMade(tx, made);
      tell(tx, [...new Set([...given, ...learned])], false);
      setPlace(tx, "sightings", next);
    });
  }
  return false;
}

/** Reads what was made from what, from where it was last read, and answers whether it was read to the end. */
function followFiles(state: SourcesState): boolean {
  for (let page = 0; page < PAGES; page += 1) {
    const { files, next } = filesRead(state, FILES);
    if (files.length === 0 || next === null) return true;
    const made = files.filter(({ is }) => is === "document").flatMap(({ document }) => originsOf(state, document));
    state.write(null, (tx) => {
      keepMade(tx, made);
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

/** What the sources gave whose detail is public by a document: whether that may be shown rests on who gave it. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const givenByThoseIn = (state: SourcesState, document: string): readonly string[] =>
  state
    .rows(
      sql`SELECT DISTINCT e.source FROM ${DETAIL} d JOIN ${ENTRY} e ON e.entry = d.entry WHERE d.public_document = ${document}`,
    )
    .flatMap(({ source }) => documentsOf(state, String(source)));

/** Flags what cites each document told of and each made from it, naming the document and never the source; and says of
 *  each made from it, and of what stands on a source whose detail one of them made public, that what stands behind it
 *  changed. */
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function runTelling(state: SourcesState, ctx: CallContext): boolean {
  if (!hasTelling(state)) return false;
  if (!followSightings(state) || !followFiles(state)) return true;
  for (const row of state.rows(sql`SELECT * FROM ${TELLING} ORDER BY seq LIMIT ${BATCH}`)) {
    const document = String(row.document);
    const made = madeFrom(state, document);
    const beside = [document, ...made]
      .flatMap((each) => givenByThoseIn(state, each))
      .flatMap((each) => [each, ...madeFrom(state, each)]);
    state.write(null, (tx) => {
      if (Number(row.flags) === 1)
        // One that is gone has nothing left to flag: its removal flagged what cited it.
        for (const each of [document, ...made])
          cascade(state.given.record, tx, ctx, { cause: "source_status", source: each as Id<string> });
      for (const each of new Set([...made, ...beside]))
        runIn(tx, sql`INSERT INTO ${CHANGED} (document) VALUES (${each})`);
      runIn(tx, sql`DELETE FROM ${TELLING} WHERE seq = ${Number(row.seq)}`);
    });
  }
  return true;
}
