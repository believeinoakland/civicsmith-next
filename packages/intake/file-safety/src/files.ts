// The files file safety knows of: a row for each file of a document, whether a call may see it, and the file as the
// scanner and this package's readers are given it.
import type { Target } from "@civicsmith/fleet-file-scanner";
import type { RangeSource } from "@civicsmith/found-formats-container";
import { type FileArrived, filesArrived } from "@civicsmith/intake-capture";
import { type Id, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DocumentUnknown, FileUnknown } from "../contract.ts";
import { refuse } from "./outcome.ts";
import { digestOf, type SafetyState } from "./state.ts";
import { BYTES, FILE } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** One file of a document. `no` is `null` for one that arrived and is not taken up yet. */
export type FileRow = {
  readonly no: number | null;
  readonly document: Id<string>;
  readonly file: Sha256Hex;
  readonly own: boolean;
  readonly bytes: number;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly fetched: boolean;
  readonly arrived: string;
  /** Since when what the storage holds is not its bytes, or `null`. */
  readonly alteredAt: string | null;
};

/** Since when a file's stored bytes are not those captured, as far as is known here, or `null` where they are. */
export const alteredSince = (state: SafetyState, document: string, file: string): string | null =>
  textOrNull(
    state.row(sql`SELECT altered_at FROM ${BYTES} WHERE document = ${document} AND file = ${file}`)?.altered_at,
  );

export const fileOf = (state: SafetyState, row: Row): FileRow => ({
  no: Number(row.file_no),
  document: String(row.document) as Id<string>,
  file: digestOf(row.file),
  own: row.is_a === "document",
  bytes: Number(row.bytes),
  name: textOrNull(row.name),
  mediaType: textOrNull(row.media_type),
  fetched: Number(row.fetched) === 1,
  arrived: String(row.arrived),
  alteredAt: alteredSince(state, String(row.document), String(row.file)),
});

const arrivedAs = (state: SafetyState, one: FileArrived): FileRow => ({
  no: null,
  document: one.document,
  file: one.capture,
  own: one.is === "document",
  bytes: one.bytes,
  name: one.name,
  mediaType: one.mediaType,
  fetched: one.fetched,
  arrived: one.at,
  alteredAt: alteredSince(state, one.document, one.capture) ?? (one.sound ? null : one.at),
});

/** A file as it was last given: one that arrived since the last run as not sound is out of use from then. One that
 *  arrived sound after it was altered is read before it is in use again. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
const asGiven = (row: FileRow, arrived: readonly FileRow[]): FileRow => {
  const last = arrived.findLast(({ document, file }) => document === row.document && file === row.file);
  return last === undefined ? row : { ...row, alteredAt: row.alteredAt ?? last.alteredAt };
};

/** The mark under which the place in capture's feed is kept. */
export const ARRIVALS = "arrivals";

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: SafetyState, ctx: CallContext): boolean =>
  !ctx.away && ctx.class === "interface" && ctx.session !== null && state.given.activeMember(ctx.caller) === true;

/** Whether the call may see a held document. */
export function sees(state: SafetyState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

/** A document's file by its digest, or its own capture for `null`; whoever may see it. */
export function rowOf(state: SafetyState, document: string, file: string | null): FileRow | null {
  const found =
    file === null
      ? state.row(
          sql`SELECT * FROM ${FILE} WHERE document = ${document} AND is_a = 'document' ORDER BY file_no LIMIT 1`,
        )
      : state.row(sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  const arrived = [...arriving(state)];
  if (found !== null) return asGiven(fileOf(state, found), arrived);
  return arrived.findLast((one) => one.document === document && (file === null ? one.own : one.file === file)) ?? null;
}

/** Whether a document, or that file of it, is held here: work that waited for an answer writes nothing of one that was
 *  forgotten meanwhile. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const isHeld = (state: SafetyState, document: string, file: string | null = null): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${FILE} WHERE document = ${document} AND (${file} IS NULL OR file = ${file}) LIMIT 1`,
  ) !== null;

/** The files that arrived since the last run, which are told of as waiting though no run has taken them up. */
export function* arriving(state: SafetyState): Generator<FileRow> {
  for (let after = state.mark(ARRIVALS); ; ) {
    const { files, next } = filesArrived(state.given.capturing, after as Parameters<typeof filesArrived>[1], 200);
    yield* files.map((one) => arrivedAs(state, one));
    if (files.length === 0 || next === null) return;
    after = next;
  }
}

/** The documents whose own capture is of a digest, the earliest first; whoever may see them. */
export function documentsOf(state: SafetyState, capture: Sha256Hex): readonly FileRow[] {
  const arrived = [...arriving(state)].filter(({ own, file }) => own && file === capture);
  const held = state
    .rows(sql`SELECT * FROM ${FILE} WHERE file = ${capture} AND is_a = 'document' ORDER BY arrived, file_no`)
    .map((row) => asGiven(fileOf(state, row), arrived));
  return [...held, ...arrived.filter(({ document }) => held.every((one) => one.document !== document))];
}

/** The file asked about where the call may see its document; or why there is none. */
export function askedFile(
  state: SafetyState,
  ctx: CallContext,
  { document, file }: { readonly document: string; readonly file: string | null },
):
  | { readonly ok: true; readonly value: FileRow }
  | { readonly ok: false; readonly code: DocumentUnknown | FileUnknown } {
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  if (file !== null && !parseSha256(file).ok) return refuse("file_unknown");
  const row = rowOf(state, document, file);
  return row === null ? refuse("file_unknown") : { ok: true, value: row };
}

/** Every project a document is limited to, whoever may see them, or `null` where it is open to the team. */
export const limitedTo = (state: SafetyState, document: string): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, document as Id<string>);

/** Whether everyone who may see the one document may see the other: the other is open, or is limited to at least every
 *  project the one is. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function seenByAllWhoSee(state: SafetyState, one: string, other: string): boolean {
  const reach = limitedTo(state, other);
  if (reach === null) return true;
  return limitedTo(state, one)?.every((project) => reach.includes(project)) ?? false;
}

/** A captured file as the scanner is told of it: its key, size and digest, and nothing of whose it is. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export const targetOf = (
  state: SafetyState,
  { file, bytes }: { readonly file: Sha256Hex; readonly bytes: number },
  files: "captured" | "derived" = "captured",
): Target => ({ digest: file, objects: [{ key: state.given.keyOf(files, file), bytes, digest: file }] });

/** A captured file as this package's readers read it, by ranges. */
export const sourceOf = (state: SafetyState, file: Sha256Hex, size: number): RangeSource => ({
  size,
  read: async (offset, length) => {
    if (length === 0) return new Uint8Array();
    const got = await state.given.raw.read(file, offset, length);
    if (!got.ok) throw new Error(`file safety: the file could not be read (${got.code})`);
    return got.value;
  },
});
