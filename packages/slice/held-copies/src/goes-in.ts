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

/** A place flagged in a document to be covered: what stands there by its kind, and why, in an AI's words or a member's.
 *  The kind alone can tell who a source is, and some members are never told it. */
const isFlag = (copy: LockedCopy): boolean => isOf(copy, nameOf("intake-withholding"), "candidate");

/** A table's name as a file has it: `<owner>/<table>`. */
export const nameOfTable = ({ owner, table }: NonNullable<LockedCopy["from"]>): string =>
  `${owner.replace("@civicsmith/", "")}/${table}`;

// ---- what something else is held back for ----

/** The tables of texts that an AI wrote, or that were put together from several documents. No row of one says all that its
 *  words were made from: what a run read, or a letter quotes, stands elsewhere, and isn't locked with them. */
const MADE: ReadonlySet<string> = new Set([
  ...["intake-interpretation/proposal_text", "intake-review/suggestion", "slice-action-dates/proposed"],
  ...["slice-assistant/words", "slice-assistant/find_words", "slice-case-drafts/proposal"],
  ...["slice-case-drafts/proposal_words", "slice-case-preparation/case_text", "slice-counsel-packets/proposal_words"],
  ...["slice-counsel-packets/words", "slice-determinations/comparison_words", "slice-docket-inbox/suggestion"],
  ...["slice-filings/proposed", "slice-filings/words", "slice-following/open_proposal", "slice-plan-replies/words"],
  ...["slice-register-imports/proposal", "slice-review-copies/drawn_words", "slice-run-web/words"],
  ...["slice-steps/proposal_words", "slice-sweeps/proposal", "slice-understanding/offered_words"],
]);

/** The documents of which a locked copy is held back as it may tell who a source is, whenever it was made; and each other
 *  one that came from one of those, with that one. It is one step and no more: what names a document of the second kind is
 *  not held back for it, or by names of names hardly anything would go in. */
type HeldBack = { readonly documents: ReadonlySet<string>; readonly madeFrom: ReadonlyMap<string, string> };
const EVER = "1970-01-01T00:00:00Z" as Instant;
function heldBackNow(state: State): HeldBack {
  const documents = new Set<string>();
  const others: LockedRemoval[] = [];
  for (const one of removalsIn(state, EVER, null)) {
    const own = namedIn(one.ids.join("\n")).documents;
    if (one.told === null && own.length > 0) others.push(one);
    if (one.told !== null) for (const document of own) documents.add(document);
  }
  const madeFrom = new Map<string, string>();
  if (documents.size > 0)
    for (const { removal } of others)
      for (const row of rowsOf(state, removal)) {
        const from = isOf(row, CAPTURE, "arrival") ? row.values?.from_document : null;
        if (typeof from === "string" && documents.has(from)) madeFrom.set(String(row.values?.document), from);
      }
  return { documents, madeFrom };
}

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

/** Every removal made from an instant on to another, or to now, in order. */
export function* removalsIn(state: State, from: Instant, until: Instant | null): Generator<LockedRemoval> {
  for (let after = 0; ; ) {
    const { removals, next } = lockedRemovals(state.given.copies, from, after, REMOVALS);
    for (const one of removals) if (until === null || Date.parse(one.at) <= Date.parse(until)) yield one;
    if (removals.length === 0 || next === after) return;
    after = next;
  }
}

/** One removal's copies that go in; what stays out is told to the tally. */
function* copiesOf(state: State, removal: LockedRemoval, back: HeldBack, tally: Tally): Generator<Copied> {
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
  const { told, ids } = removal;
  const outWhole =
    isOut(own) ??
    (told === null
      ? own.documents.map((document) => back.madeFrom.get(document)).find((one) => one !== undefined)
      : (own.documents[0] ?? `told/${told}`));
  /** The same of a row or a file, which counts with the document that it names where that is held back. Of a document that
   *  went with a "No" though a part of it was held back before, the answer stands. */
  const isOutBeside = (named: Named): string | undefined =>
    isOut(named) ?? named.documents.find((one) => back.documents.has(one) && !own.documents.includes(one));
  // A document's own locked rows show that no person gave it where each way that it came says so. What follows its removal
  // is locked in commits of their own, after it.
  const { ways } = tally;
  const called = new Map<string, string>();
  let isItself = false;
  for (const row of rowsOf(state, removal.removal)) {
    const { values } = row;
    if (values === null) continue;
    if (isOf(row, CAPTURE, "document")) isItself ||= own.documents.some((one) => one === values.document);
    if (isOf(row, FILES, "named") && typeof values.name === "string") called.set(String(values.capture), values.name);
    if (!isOf(row, CAPTURE, "arrival")) continue;
    const document = String(values.document);
    ways.set(document, ways.get(document) !== false && values.given !== null && Number(values.given) === 0);
  }
  const isShown = (document: string): boolean => ways.get(document) === true;
  // What follows the removal of a document, as a letter that quoted it, was answered for with that alone. Where it doesn't
  // name what else it was made from it may hold words of any document that is held back, so while one is it stays out, and
  // counts with the document that it went with.
  const isUntold = back.documents.size > 0 && own.documents.length > 0 && !isItself;
  const mayHoldOthers = (copy: LockedCopy, values: NonNullable<LockedCopy["values"]>): boolean => {
    if (back.documents.size === 0 || ids.length === 0 || copy.from === null) return false;
    const isMade = MADE.has(nameOfTable(copy.from));
    if (isMade && own.documents.length > 0) return true;
    return (isMade || isUntold) && !Object.values(values).some((one) => typeof one === "string" && ids.includes(one));
  };
  const withIt = own.documents[0] ?? `made/${removal.removal}`;

  /** The files that this removal let go and that go in, by digest, each with the name to save it by. */
  const files = new Map<Sha256Hex, string>();
  for (const { digest, of } of removal.files) {
    const thing = outWhole ?? isOutBeside(namedIn(of)) ?? (isUntold && !ids.includes(of) ? withIt : undefined);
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
    const thing =
      outWhole ??
      isOutBeside(names) ??
      (isFlag(copy) ? String(values.document) : mayHoldOthers(copy, values) ? withIt : undefined);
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
  const back = heldBackNow(state);
  for (const removal of removalsIn(state, from, until)) yield* copiesOf(state, removal, back, tally);
}
