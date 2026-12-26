// Cutting the note of a member's edge back to a shorter one, in every version that holds it: each version's row goes with
// a tombstone and stands again under its own key, naming a document whose note alone differs.
import {
  canonicalJson,
  type FrontMatterFields,
  frontMatterCarries,
  type JsonValue,
  type Outcome,
  readDocument,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { CITES } from "@civicsmith/kernel-record-declared";
import { type HoldInPlace, type HoldUnknown, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  EdgeNotesCut,
  EditionsStand,
  ExpungingUnauthored,
  HeldFile,
  RecordHold,
  TypeNotOwned,
} from "../contract.ts";
import { expungeableUnseen, expungeRows, ownAct } from "./expunge.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { bundleRow, DOCUMENT, deletedType, edgesIn, query, type Reach, textOf, versionRows } from "./rows.ts";
import { BUNDLES, TEXTS, VERSIONS } from "./tables.ts";
import { machineEdgesOf } from "./withdraw.ts";
import { utf8Length } from "./words.ts";
import { add, write, writeEdges, writeReach, writerReader } from "./write.ts";

/** The words are confidential, which is the ground a cut goes by. */
const CONFIDENTIAL = { ground: "confidential" } as const;

/** Answers the shorter note, or the one given where it stays. */
type Shorten = (note: string) => string;

/** The caller's function, asked once of each note, so that one note becomes the same in every version. */
function shortenBy(shorter: EdgeNotesCut["shorter"]): Shorten {
  const asked = new Map<string, string>();
  return (note) => {
    const known = asked.get(note);
    if (known !== undefined) return known;
    const cut: unknown = shorter(note) ?? note;
    if (cut !== note && !(typeof cut === "string" && cut.length < note.length && frontMatterCarries(cut))) {
      throw new TypeError("record: a note is cut back to a shorter one, on one line");
    }
    asked.set(note, cut as string);
    return cut as string;
  };
}

const sameFields = (one: FrontMatterFields, other: FrontMatterFields): boolean =>
  canonicalJson(one as JsonValue) === canonicalJson(other as JsonValue);

/** The document with its fields made those given, which differ from its own in one note, written so in its place; every
 *  other byte stays, since a replayed creation's are the past's. The grammar escapes nothing, so a note stands in its
 *  document as it is, within quotation marks where it needs them, and the shorter one may need them where the longer
 *  did not. */
// canon:5mzwff — A replayed creation carries the past's bytes verbatim
function withNote(text: string, fields: FrontMatterFields, body: string, note: string, shorter: string): string {
  const end = text.length - body.length;
  const spellings = [shorter, `"${shorter}"`, `'${shorter}'`];
  for (let at = text.indexOf(note); at !== -1 && at < end; at = text.indexOf(note, at + 1)) {
    // As it stands, then with a mark on each side of it.
    for (const around of [0, 1]) {
      for (const spelt of spellings) {
        const cut = `${text.slice(0, at - around)}${spelt}${text.slice(at + note.length + around)}`;
        const read = readDocument(cut);
        if (read.body === body && read.fields !== null && sameFields(read.fields, fields)) return cut;
      }
    }
  }
  throw new Error("record: a note stands in its document's text, and front matter carries the shorter one there");
}

/** The document with each note that is to be cut, or `null` where it holds none. */
function documentCut(text: string, isMeant: (target: string, kind: string) => boolean, shorten: Shorten) {
  const { fields, body } = readDocument(text);
  const references = fields?.references;
  if (fields === null || !Array.isArray(references)) return null;
  let written = text;
  let entries: readonly unknown[] = references;
  for (const [at, entry] of references.entries()) {
    const [edge] = edgesIn({ references: [entry] }).edges;
    if (edge === undefined || !isMeant(edge.target, edge.kind)) continue;
    const note = shorten(edge.note);
    if (note === edge.note) continue;
    entries = entries.with(at, { ...(entry as object), note });
    const now = { ...fields, references: entries } as FrontMatterFields;
    written = withNote(written, now, body, edge.note, note);
  }
  return written === text ? null : written;
}

/** The other bundles where the reach is, live or deleted, one of whose versions has a document that names the bundle.
 *  The edges kept beside the live ones tell nothing of an earlier version, so the documents are read. */
const naming = (reach: Reach, bundle: string): readonly string[] =>
  query(
    reach,
    sql`SELECT DISTINCT v.bundle AS bundle FROM ${VERSIONS} AS v JOIN json_each(v.files) AS f JOIN ${TEXTS} AS t ON t.bundle = v.bundle AND t.sha256 = json_extract(f.value, '$.sha256') WHERE v.project IS ${reach.project} AND v.bundle <> ${bundle} AND json_extract(f.value, '$.path') = ${DOCUMENT} AND instr(t.text, ${bundle}) > 0`,
  ).map((row) => String(row.bundle));

const filesOf = (row: Row): readonly HeldFile[] => JSON.parse(String(row.files)) as HeldFile[];

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function cutEdgeNotes(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  { kind, bundle, shorter, hold: answer }: EdgeNotesCut,
): Outcome<true, BundleUnknown | TypeNotOwned | ExpungingUnauthored | EditionsStand | HoldInPlace | HoldUnknown> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  if (kind === CITES || !hold.kernel.declared.edgeKind(kind)) {
    throw new TypeError("record: notes are cut of a registered kind that is not the record's own");
  }
  if (answer.over.form !== "whole") {
    throw new TypeError(
      "record: a cut of notes reaches bundles it does not name, so the hold is asked of the whole store",
    );
  }
  const admitted = expungeableUnseen(hold, reach, bundle, ownAct(ctx, CONFIDENTIAL));
  if (!admitted.ok) return admitted;
  // Judged before anything is looked for, so that a refusal never tells that there was an edge.
  if (answer.stands !== false) return refuse(answer.stands === null ? "hold_unknown" : "hold_in_place");
  const shorten = shortenBy(shorter);
  for (const holder of [bundle, ...naming(reach, bundle)]) {
    const type = bundleRow(reach, holder)?.type ?? deletedType(reach, holder);
    if (type === null || hold.typeOf(type) === null) continue;
    const isMeant = (target: string, of: string): boolean => of === kind && (holder === bundle || target === bundle);
    cutIn(hold, reach, holder, isMeant, shorten, ctx, answer);
  }
  return accept(true);
}

/** Cuts the notes meant in every version of one bundle, and takes away the longer texts. A version goes by its own key
 *  alone, which holds its bundle's id: a tombstone that names the bundle accounts for a version gone from its history
 *  (`RECORD_READINGS`), and none goes here. The texts go by the bundle's, since the digest of a longer one would let
 *  whoever holds it test a guess of the words, all else of the document being held; those still named are added again. */
function cutIn(
  hold: Hold,
  reach: Reach,
  bundle: string,
  isMeant: (target: string, kind: string) => boolean,
  shorten: Shorten,
  ctx: CallContext,
  answer: EdgeNotesCut["hold"],
): void {
  const remove = (table: typeof VERSIONS, key: Row): void => {
    const removed = expungeRows(reach, table, key, { ground: CONFIDENTIAL, by: ctx.caller }, answer);
    // A refusal here would leave some versions cut and others not.
    if (!removed.ok) throw new Error(`record: a cut is refused midway (${removed.code})`);
  };
  const live = bundleRow(reach, bundle);
  let begun = false;
  const held = new Set<Sha256Hex>();
  for (const { write_order: _, ...row } of query(
    reach,
    sql`SELECT * FROM ${VERSIONS} WHERE bundle = ${bundle} ORDER BY seq`,
  )) {
    const files = filesOf(row);
    const document = files.find((file) => file.path === DOCUMENT);
    const text = document === undefined ? null : textOf(reach, bundle, document.sha256);
    const cut = text === null ? null : documentCut(text, isMeant, shorten);
    if (document === undefined || cut === null) {
      for (const { sha256 } of files) held.add(sha256);
      continue;
    }
    if (!begun && live !== null) {
      const machine = machineEdgesOf(reach, live, versionRows(reach, bundle, writerReader(hold.kernel)));
      write(reach, sql`UPDATE ${BUNDLES} SET machine_edges = ${JSON.stringify(machine)} WHERE id = ${bundle}`);
    }
    begun = true;
    const written: HeldFile = { ...document, sha256: sha256(cut), bytes: utf8Length(cut) };
    const now = files.map((file) => (file === document ? written : file));
    for (const file of now) held.add(file.sha256);
    remove(VERSIONS, { version: row.version ?? null });
    add(reach, TEXTS, { bundle, sha256: written.sha256, text: cut });
    if (!add(reach, VERSIONS, { ...row, files: JSON.stringify(now) })) {
      throw new Error("record: a version cut stands again under its own key");
    }
    if (row.version === live?.version) writeEdges(reach, bundle, edgesIn(readDocument(cut).fields ?? {}).edges);
  }
  if (!begun) return;
  const texts = [...held].map((digest) => ({ sha256: digest, text: textOf(reach, bundle, digest) }));
  remove(TEXTS, { bundle });
  for (const { sha256, text } of texts) if (text !== null) add(reach, TEXTS, { bundle, sha256, text });
}
