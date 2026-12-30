// What a member is told where something read in a letter's old file went, or in a document that is gone itself: that it
// did, and the day, on the field that it stood in. A row that is still held, by a hold or till the next firing, and the
// mark that is left in its place once it is removed, give one instant, that of the first file or document to go after it
// was read; so no answer tells the two apart.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  bundlesGaveWay,
  expungedAt,
  expungedSeen,
  heldAndVisible,
  originalsGone,
  type RecordHold,
} from "@civicsmith/kernel-record";
import { keepAt, keptAt, recordPlace, startingAt } from "@civicsmith/kernel-record-declared";
import { read, run, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** Where a record keeps the reader registered with it. */
const READER = recordPlace<C.WentReader>();
export const registerWentReader: typeof C.registerWentReader = (record, reader) => {
  if (startingAt(record, READER) !== null) return refuse("went_reader_registered");
  if (typeof reader !== "function") throw new TypeError("passages: a reader of what went is a function");
  keepAt(record, READER, reader);
  return accept(true);
};
/** Whether a call may be told on a person or an organisation that what was read in a file went with it. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function isToldOfParty(hold: RecordHold, ctx: CallContext, gone: { document: Id<string>; until: Instant }): boolean {
  try {
    return keptAt(hold, READER)?.(ctx, gone.document, gone.until) === true;
  } catch {
    return false;
  }
}

const FIELD = /^[a-z][a-z_]*$/u;
function checked({ of, field }: C.NotePlace): C.NotePlace {
  if (!FIELD.test(field)) throw new TypeError("passages: a note's field is a name in code");
  return { of, field };
}

/** When each file of a document gave way, and when the document went itself, or `null`. */
type Goings = { readonly files: readonly Instant[]; readonly whole: Instant | null };
const goingsOf = (hold: RecordHold, document: Id<string>): Goings => ({
  files: originalsGone(hold, document).map(({ at }) => at),
  whole: expungedAt(hold, document),
});
const STANDS: Goings = Object.freeze({ files: Object.freeze([]), whole: null });

// canon:tnxf4b — The removal of cited material is never silent
export const wentAt: typeof C.wentAt = (hold, document) => {
  const { files, whole } = goingsOf(hold, document);
  return Object.freeze(whole === null ? files : [...files, whole]);
};

/** The document that was the first to go after a thing was read, of those that it was read in, by a file of it or
 *  itself, and when; `null` where each still stands. What was read in a document that is gone went with it at the latest,
 *  whatever its time says, since that may be a moment ahead of the clock. */
function goneFirst(goings: (document: Id<string>) => Goings, { readIn, at }: C.ReadThen) {
  const [first] = readIn
    .flatMap((document) => {
      const { files, whole } = goings(document);
      const file = files.find((one) => Date.parse(at) <= Date.parse(one));
      const until = file ?? whole;
      return until === null ? [] : [{ document, until, by: file === undefined ? "document" : "file" }];
    })
    .sort((one, other) => Date.parse(one.until) - Date.parse(other.until) || (one.document < other.document ? -1 : 1));
  return first ?? null;
}

/** A judgment of an id, made once in a call. */
function once<T>(judge: (id: Id<string>) => T): (id: Id<string>) => T {
  const known = new Map<Id<string>, { readonly judged: T }>();
  return (id) => {
    const found = known.get(id) ?? { judged: judge(id) };
    known.set(id, found);
    return found.judged;
  };
}
const listed = (ids: readonly Id<string>[]): string => canonicalJson([...new Set(ids)].sort());
const idsIn = (kept: unknown) => JSON.parse(String(kept)) as readonly Id<string>[];

// canon:tnxf4b — The removal of cited material is never silent
export const keepRemovedNote: typeof C.keepRemovedNote = (tx, { record, tables }, place, rests) => {
  const { of, field } = checked(place);
  // What is gone itself has no page left to tell anything on.
  if (rests.length === 0 || expungedAt(record, of) !== null) return;
  const goings = once((document) => goingsOf(record, document));
  for (const one of rests) {
    const gone = goneFirst(goings, one);
    if (gone === null) continue;
    const kept = run(
      tx,
      sql`INSERT INTO ${tables.notes} (of, field, read_in, seen_by, until) VALUES (${of}, ${field}, ${listed(one.readIn)}, ${listed(one.seenBy)}, ${gone.until}) ON CONFLICT DO NOTHING`,
    );
    if (!kept.ok) throw new TypeError(`passages: a note of what went was refused (${kept.code})`);
  }
};

// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:m3nb22 — A count is a disclosure
export const removedNotes: typeof C.removedNotes = (keeps, ctx, place, { holds, rests, about }) => {
  const { store, record, tables } = keeps;
  const { of, field } = checked(place);
  const gaveWay = bundlesGaveWay(record, ctx);
  // Where no file ever gave way and no document went, nothing went by that, and no mark was left.
  if (gaveWay.size === 0) return Object.freeze([]);
  const marks = read(
    store,
    sql`SELECT read_in, seen_by, until FROM ${tables.notes} WHERE of = ${of} AND field = ${field}`,
  );
  if (!marks.ok) throw new TypeError(`passages: the notes of what went are refused (${marks.code})`);
  const marked = marks.value.map(
    (row): C.ReadThen => ({
      readIn: idsIn(row.read_in),
      seenBy: idsIn(row.seen_by),
      at: String(row.until) as Instant,
    }),
  );
  const isHeld = once((document) => heldAndVisible(record, ctx, document).ok);
  const { sees } = keeps;
  const isMet = sees === undefined ? isHeld : once((id) => sees(ctx, id));
  const goings = once((id) => (gaveWay.has(id) ? goingsOf(record, id) : STANDS));
  const seenGone = once((id) => (gaveWay.has(id) ? expungedSeen(record, ctx, id) : null));
  const told = new Map<Id<string>, Instant>();
  let isFilled = false;
  for (const one of [...rests, ...marked]) {
    const isOld = one.readIn.some((document) => gaveWay.has(document));
    if (!isOld && holds === "several") continue;
    // Whoever may not see all that it takes, or couldn't as it went, never saw it, so they aren't told that it went.
    if (!one.readIn.every((id) => isHeld(id) || seenGone(id) !== null)) continue;
    if (!one.seenBy.every((id) => isMet(id) || seenGone(id) !== null)) continue;
    const gone = isOld ? goneFirst(goings, one) : null;
    if (gone === null) {
      // What stands fills the field only for who sees it now: one by a document that is gone is shown to nobody.
      isFilled ||= one.seenBy.every(isMet);
      continue;
    }
    // Judged by the going that took it, before the letter's own is looked at: what went with a file on a confidence stays
    // untold though the letter has gone since, whose later day would tell it.
    if (about === "party" && gone.by === "file" && !isToldOfParty(record, ctx, gone)) continue;
    const last = told.get(gone.document);
    if (last === undefined || Date.parse(last) < Date.parse(gone.until)) told.set(gone.document, gone.until);
  }
  // One entry of a list read again doesn't bring back the others that went.
  if (holds === "one" && isFilled) return Object.freeze([]);
  return Object.freeze(
    [...told]
      .sort(([one], [other]) => (one < other ? -1 : 1))
      .map(([document, at]) => {
        const whole = seenGone(document);
        return Object.freeze({
          went: whole === null ? ("passage" as const) : ("document" as const),
          document,
          on: (whole ?? at).slice(0, 10),
        });
      }),
  );
};
