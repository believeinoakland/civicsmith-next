// What of the locked copies goes into a lawyer's file, and what stays out: the table "what goes in" of the contract, row
// by row. It is asked anew for each file, and nothing of an answer is kept or logged.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { INBOX_ID, SOURCE_ID } from "@civicsmith/intake-inbox";
import { type Id, type IdKind, type Instant, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type LockedCopy, type LockedRemoval, lockedRemovals, lockedRows } from "@civicsmith/kernel-store";
import { nameOf } from "./declare.ts";
import type { State } from "./state.ts";

// ---- the ids that stand in a row ----

/** Where ids of one kind stand in a text, each as all that it may be read as, by the kind's own reader: one of an earlier
 *  form may end in a slug, so each reading of what follows its year counts. */
function readingsIn<P extends string>(kind: IdKind<P>, prefix: P, text: string): readonly (readonly Id<P>[])[] {
  const all: (readonly Id<P>[])[] = [];
  for (const [whole, core = ""] of text.matchAll(new RegExp(`${prefix}-\\d{4}-([a-z0-9]+)(?:-[a-z0-9]+)*`, "g"))) {
    const head = whole.slice(0, prefix.length + "-0000-".length);
    const parts = whole.split("-");
    // An opaque core is of sixteen characters, whatever stands after it unparted.
    const forms = [`${head}${core.slice(0, 16)}`, ...parts.map((_, at) => parts.slice(0, at + 1).join("-"))];
    const found = new Set<Id<P>>();
    for (const form of forms) {
      const read = parseId(kind, form);
      if (read.ok) found.add(read.value);
    }
    if (found.size > 0) all.push([...found]);
  }
  return all;
}
/** The ids themselves: what may be one is taken for one. */
const idsIn = <P extends string>(kind: IdKind<P>, prefix: P, text: string): readonly Id<P>[] => [
  ...new Set(readingsIn(kind, prefix, text).flat()),
];
/** Whether each place in a text at which an id of a source, an item or a document stands names one that `isSeen` knows. */
export const areAllSeen = (text: string, isSeen: (id: string) => boolean): boolean =>
  [
    ...readingsIn(SOURCE_ID, "SRC", text),
    ...readingsIn(INBOX_ID, "INBX", text),
    ...readingsIn(INFORMATION_ID, "INFO", text),
  ].every((readings) => readings.some(isSeen));
export type Named = { readonly sources: readonly string[]; readonly documents: readonly Id<string>[] };
/** What a text names of sources, of items of the inbox, and of documents. */
export const namedIn = (text: string): Named => ({
  sources: [...idsIn(SOURCE_ID, "SRC", text), ...idsIn(INBOX_ID, "INBX", text)],
  documents: idsIn(INFORMATION_ID, "INFO", text),
});

/** Bytes as a text in which an id can be looked for, each byte a character; `null` where they are no text, as what is
 *  packed isn't: nothing can be looked for in it. */
function textOfBytes(bytes: Uint8Array): string | null {
  let text = "";
  for (const byte of bytes) {
    if (byte < 9 || (byte > 13 && byte < 32)) return null;
    text += String.fromCharCode(byte);
  }
  return text;
}
/** All that a row holds as one text; `null` where some of it can't be read. */
export function textOfRow(values: NonNullable<LockedCopy["values"]>): string | null {
  const all = Object.values(values).map((one) => (one instanceof Uint8Array ? textOfBytes(one) : String(one)));
  return all.includes(null) ? null : all.join("\n");
}

// ---- how a document came ----

export const CAPTURE = nameOf("intake-capture");
export const FILES = nameOf("intake-captured-files");
export const PROVENANCE = nameOf("kernel-provenance");
/** The tables that tell how a document came to the team, by whom, or why somebody brought it. */
const ARRIVALS: readonly (readonly [owner: string, table: string])[] = [
  [CAPTURE, "arrival"],
  [CAPTURE, "noted"],
  [CAPTURE, "gone_arrival"],
  [PROVENANCE, "receipts"],
  [PROVENANCE, "register"],
  [PROVENANCE, "directions"],
  [nameOf("intake-review"), "brought_in"],
  [nameOf("slice-norm-answers"), "answers_handed"],
];
/** The column that names who brought a document in, wherever one stands. */
const BROUGHT_BY = "brought_by";
const isOf = ({ from }: LockedCopy, owner: string, table: string): boolean =>
  from?.owner === owner && from.table === table;

/** A table's name as a file has it: `<owner>/<table>`. */
export const nameOfTable = ({ owner, table }: NonNullable<LockedCopy["from"]>): string =>
  `${owner.replace("@civicsmith/", "")}/${table}`;

// ---- the walk ----

/** Stands in the place of a table's name, with an empty row, where files are named apart from any row. */
export const FILES_ALONE = "files";

/** A copy that goes in. */
export type Copied = {
  readonly is: "copy";
  /** What tells it apart from any other, for the walk alone: no more of it goes into a file than `making` is made of. */
  readonly key: string;
  /** When it was made; `null` where the file isn't to tell that. */
  readonly at: Instant | null;
  readonly table: string;
  readonly row: NonNullable<LockedCopy["values"]>;
  readonly files: readonly { readonly digest: Sha256Hex; readonly name: string }[];
};
/** What stays out, as the walk met it: the things; the documents taken for ones that somebody may have given; whether a row
 *  couldn't be read; and, of each document whose arrivals were met, whether all show that no person gave it. */
export type Tally = {
  readonly things: Set<string>;
  readonly unknown: Set<string>;
  readonly ways: Map<string, boolean>;
  unread: boolean;
};
export const newTally = (): Tally => ({ things: new Set(), unknown: new Set(), ways: new Map(), unread: false });
/** What the file says of them, each thing once. A document may be met before its arrivals are. */
export const countsOf = ({ things, unknown, ways, unread }: Tally) => ({
  stayedOut: things.size,
  giverUnknown: [...unknown].filter((document) => ways.get(document) !== true).length,
  unread,
});

/** As many of a removal's rows, and of the removals, as are read at once. */
const ROWS = 100;
const REMOVALS = 50;
export function* rowsOf(state: State, removal: number): Generator<LockedCopy> {
  for (let after = 0; ; ) {
    const { rows, next } = lockedRows(state.given.copies, removal, after, ROWS);
    yield* rows;
    if (rows.length === 0 || next === after) return;
    after = next;
  }
}

/** Every removal made from an instant on to another, in order. */
export function* removalsIn(state: State, from: Instant, until: Instant): Generator<LockedRemoval> {
  for (let after = 0; ; ) {
    const { removals, next } = lockedRemovals(state.given.copies, from, after, REMOVALS);
    for (const one of removals) if (Date.parse(one.at) <= Date.parse(until)) yield one;
    if (removals.length === 0 || next === after) return;
    after = next;
  }
}

/** One removal's copies that go in; what stays out is told to the tally. */
function* copiesOf(state: State, removal: LockedRemoval, tally: Tally): Generator<Copied> {
  const { givers } = state.given;
  const asked = new Map<string, boolean>();
  const isGiven = (document: Id<string>): boolean => {
    const known = asked.get(document) ?? givers.some(({ givenBy }) => givenBy(document));
    asked.set(document, known);
    return known;
  };
  const isOut = ({ sources, documents }: Named): string | undefined => sources[0] ?? documents.find(isGiven);

  const own = namedIn(removal.ids.join("\n"));
  // What may tell who a source is stays out with all that went with it, and counts once: by the document that it was of,
  // or else once for the act, by a key that no row has. Only whoever removed it can have said that it doesn't tell that.
  const { told } = removal;
  const outWhole = isOut(own) ?? (told === null ? undefined : (own.documents[0] ?? `told/${told}`));
  // A document's own locked rows show that no person gave it where each way that it came says so. What follows its removal
  // is locked in commits of their own, after it.
  const { ways } = tally;
  const called = new Map<string, string>();
  for (const row of rowsOf(state, removal.removal)) {
    const { values } = row;
    if (values === null) continue;
    if (isOf(row, FILES, "named") && typeof values.name === "string") called.set(String(values.capture), values.name);
    if (!isOf(row, CAPTURE, "arrival")) continue;
    const document = String(values.document);
    ways.set(document, ways.get(document) !== false && values.given !== null && Number(values.given) === 0);
  }
  const isShown = (document: string): boolean => ways.get(document) === true;

  /** The files that this removal let go and that go in, by digest, each with the name to save it by. */
  const files = new Map<Sha256Hex, string>();
  for (const { digest, of } of removal.files) {
    const thing = outWhole ?? isOut(namedIn(of));
    if (thing !== undefined) tally.things.add(thing);
    else files.set(digest, called.get(digest) ?? of);
  }
  /** A file is named once in a removal: by the first row that has its digest. */
  const filesIn = (text: string) => {
    const here = [...files].filter(([digest]) => text.includes(digest));
    for (const [digest] of here) files.delete(digest);
    return here.map(([digest, name]) => ({ digest, name }));
  };

  let n = 0;
  for (const copy of rowsOf(state, removal.removal)) {
    n += 1;
    const { from, values } = copy;
    const key = `${removal.removal}/${n}`;
    const text = values === null ? null : textOfRow(values);
    const names = namedIn(text ?? "");
    if (from?.exportClass === "leaves_locked") {
      // Of a document that went, all that stays out is one thing with it.
      tally.things.add(outWhole ?? own.documents[0] ?? names.sources[0] ?? names.documents[0] ?? key);
      continue;
    }
    if (from === null || values === null || text === null) {
      tally.unread = true;
      continue;
    }
    const thing = outWhole ?? isOut(names);
    if (thing !== undefined) {
      tally.things.add(thing);
      continue;
    }
    const isArrival = ARRIVALS.some(([owner, table]) => isOf(copy, owner, table));
    const whose = isArrival ? names.documents : own.documents;
    const unknown = whose.filter((document) => !isShown(document));
    for (const document of unknown) tally.unknown.add(document);
    if (isArrival && whose.length === 0) tally.things.add(key);
    if (isArrival && (unknown.length > 0 || whose.length === 0)) continue;
    const isToldWho = names.documents.length > 0 && names.documents.every(isShown);
    const { [BROUGHT_BY]: _, ...rest } = values;
    // The document's own row names its file, which the record lets go of only once no other document has it.
    const capture = isOf(copy, CAPTURE, "document") ? values.capture : null;
    if (typeof capture === "string" && own.documents.some((one) => one === values.document))
      files.set(capture as Sha256Hex, called.get(capture) ?? String(values.document));
    yield {
      is: "copy",
      key,
      at: removal.at,
      table: nameOfTable(from),
      row: isToldWho ? values : rest,
      files: filesIn(text),
    };
  }
  // What no row that went in names is still of the removal.
  if (files.size > 0)
    yield {
      is: "copy",
      key: `${removal.removal}/files`,
      at: removal.at,
      table: FILES_ALONE,
      row: {},
      files: [...files].map(([digest, name]) => ({ digest, name })),
    };
}

/** Every locked copy of a stretch of time that goes in, in the order they were made. */
export function* goesIn(state: State, from: Instant, until: Instant, tally: Tally): Generator<Copied> {
  for (const removal of removalsIn(state, from, until)) yield* copiesOf(state, removal, tally);
}
