// What goes with a document: the files that an archive holds, at any depth, and the redacted copies made from any of
// them.
import { CAPTURE_PAGE_MAX, madeFrom } from "@civicsmith/intake-capture";
import { filesInArchive } from "@civicsmith/intake-gathering";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { factsOf, type State } from "./state.ts";
import { APPROVAL, REDACTION } from "./tables.ts";

type Document = Id<string>;

/** The documents that the files of an archive are held as; none of what is no archive. */
export function filesOf(state: State, document: Document): readonly Document[] {
  const found = new Set<Document>();
  for (let after: string | null = null; ; ) {
    const read = filesInArchive(state.given.gathering, document, after, CAPTURE_PAGE_MAX);
    if (!read.ok) return [];
    for (const { state: stands } of read.value.entries.items)
      if ("document" in stands && stands.document !== null) found.add(stands.document);
    after = read.value.entries.next;
    if (after === null) return [...found];
  }
}
/** The redacted copies of a document: those that it was made into, and those that turned out to be a document held. */
export const copiesOf = (state: State, document: Document): readonly Document[] => [
  ...new Set([
    ...madeFrom(state.given.capturing, document)
      .filter((one) => one.as === "redacted")
      .map((one) => one.document),
    ...state
      .rows(
        sql`SELECT a.document AS copy FROM ${APPROVAL} a JOIN ${REDACTION} r ON r.redaction = a.redaction WHERE r.document = ${document}`,
      )
      .map((row) => String(row.copy) as Document),
  ]),
];

const standing =
  (isLimited: boolean) =>
  (state: State, documents: readonly Document[]): readonly Document[] => {
    const facts = factsOf(state, documents);
    return documents.filter((_, at) => facts[at] && (facts[at].limitedTo !== null) === isLimited);
  };
export const limitedAmong = standing(true);
export const openAmong = standing(false);

/** All that is reached from some documents, step by step, those themselves left out. */
export function reached(
  from: readonly Document[],
  next: (document: Document) => readonly Document[],
): readonly Document[] {
  const found = new Set(from);
  for (const one of found) for (const further of next(one)) found.add(further);
  return [...found].slice(from.length);
}
/** Everything that goes with some documents, however it is limited itself: every file cut from them and every redacted
 *  copy made from any of these. What a limited one was made into may be open, and the other way round, so whoever asks
 *  for the one kind sorts it out of the whole. */
export const withAll = (state: State, documents: readonly Document[]): readonly Document[] =>
  reached(documents, (one) => [...filesOf(state, one), ...copiesOf(state, one)]);
/** The limited documents that files of a limited archive are held as, at any depth: they open with it, and nothing goes
 *  on past one that is open, whose files the team reads already. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const limitedWithin = (state: State, document: Document): readonly Document[] =>
  reached([document], (one) => limitedAmong(state, filesOf(state, one)));
