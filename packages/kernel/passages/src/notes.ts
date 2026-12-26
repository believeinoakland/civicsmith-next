// What a member is told where something read in a letter's old file went: that it did, and the day, on the field that it
// stood in. A row that is still held, by a hold or till the next firing, and the mark that is left in its place once it
// is removed, give one instant, that of the first file to give way after it was read; so no answer tells the two apart.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { heldAndVisible, originalsOf, type RecordHold } from "@civicsmith/kernel-record";
import { read, run, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";

const FIELD = /^[a-z][a-z_]*$/u;
function checked({ of, field }: C.NotePlace): C.NotePlace {
  if (!FIELD.test(field)) throw new TypeError("passages: a note's field is a name in code");
  return { of, field };
}

/** The document whose file was the first to give way after a thing was read, of those that it is seen by, and when it
 *  did; `null` where the file of each still stands. */
function goneFirst(hold: RecordHold, { seenBy, at }: C.ReadThen) {
  const [first] = seenBy
    .flatMap((document) => {
      const gone = originalsOf(hold, document).gone.find((one) => Date.parse(at) <= Date.parse(one.at));
      return gone === undefined ? [] : [{ document, until: gone.at }];
    })
    .sort((one, other) => Date.parse(one.until) - Date.parse(other.until) || (one.document < other.document ? -1 : 1));
  return first ?? null;
}

// canon:tnxf4b — The removal of cited material is never silent
export const keepRemovedNote: typeof C.keepRemovedNote = (tx, { record, tables }, place, rests) => {
  const { of, field } = checked(place);
  for (const one of rests) {
    const gone = goneFirst(record, one);
    if (gone === null) continue;
    const seenBy = canonicalJson([...new Set(one.seenBy)].sort());
    const kept = run(
      tx,
      sql`INSERT INTO ${tables.notes} (of, field, seen_by, until) VALUES (${of}, ${field}, ${seenBy}, ${gone.until}) ON CONFLICT DO NOTHING`,
    );
    if (!kept.ok) throw new TypeError(`passages: a note of what went was refused (${kept.code})`);
  }
};

// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:m3nb22 — A count is a disclosure
export const removedNotes: typeof C.removedNotes = ({ store, record, tables }, ctx, place, { holds, rests }) => {
  const { of, field } = checked(place);
  const marks = read(store, sql`SELECT seen_by, until FROM ${tables.notes} WHERE of = ${of} AND field = ${field}`);
  if (!marks.ok) throw new TypeError(`passages: the notes of what went are refused (${marks.code})`);
  const marked = marks.value.map(
    (row): C.ReadThen => ({
      seenBy: JSON.parse(String(row.seen_by)) as readonly Id<string>[],
      at: String(row.until) as Instant,
    }),
  );
  const seen = new Map<Id<string>, boolean>();
  const isSeen = (document: Id<string>): boolean => {
    const known = seen.get(document) ?? heldAndVisible(record, ctx, document).ok;
    seen.set(document, known);
    return known;
  };
  const told = new Map<Id<string>, Instant>();
  const standing = new Set<Id<string>>();
  let isFilled = false;
  for (const one of [...rests, ...marked]) {
    // Whoever may not see all that it rested on never saw it, so they aren't told that it went.
    if (!one.seenBy.every(isSeen)) continue;
    const gone = goneFirst(record, one);
    if (gone === null) {
      isFilled = true;
      for (const document of one.seenBy) standing.add(document);
      continue;
    }
    const last = told.get(gone.document);
    if (last === undefined || Date.parse(last) < Date.parse(gone.until)) told.set(gone.document, gone.until);
  }
  if (holds === "one" && isFilled) return Object.freeze([]);
  return Object.freeze(
    [...told]
      .filter(([document]) => !standing.has(document))
      .sort(([one], [other]) => (one < other ? -1 : 1))
      .map(([document, at]) => Object.freeze({ went: "passage" as const, document, on: at.slice(0, 10) })),
  );
};
