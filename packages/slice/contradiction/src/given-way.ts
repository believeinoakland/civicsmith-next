// What was read in a letter's file that gave way while the letter stays: which of a candidate's words that takes, hidden
// from the commit in which it did, and the notes that say that something went. The candidate stays, with what members did
// and wrote on it. A passage's address is itself a digest of what stood there, so one under this package's secret takes
// its place in every answer from that commit on, by which whoever still cites the old one is answered.
import { canonicalJson, type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { type ReadThen, type RemovedNote, readBefore, removedNotes } from "@civicsmith/kernel-passages";
import { originalsOf } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Evidence, Side } from "../contract.ts";
import type { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { ACT, CANDIDATE, EVIDENCE, EXPUNGED, RECOMMENDATION, SIDE } from "./tables.ts";
import { bit, idOf, json, textOrNull } from "./values.ts";

/** Something read in a document, and when. */
type ReadIn = { readonly document: Id<string>; readonly at: Instant };

/** Whether what was read of a document at that instant was read in a file that gave way since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const isGone = ({ given }: ContradictionState, document: string, at: string): boolean =>
  readBefore(given.record, idOf(document), at as Instant);

/** When something read now of documents is held as read: the present, or just after the file that one has now took its
 *  place where the clock hasn't moved since, so that it is never taken for read in the one before. */
export function readAt(state: ContradictionState, documents: readonly string[]): Instant {
  const since = documents.flatMap((one) => originalsOf(state.given.record, idOf(one)).gone.at(-1)?.at ?? []);
  return instantAt(Math.max(state.now(), ...since.map((at) => Date.parse(at) + 1)), "millisecond");
}

/** The digest that stands for the address of a passage that went. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const standsFor = (state: ContradictionState, address: string): string =>
  sha256(canonicalJson([state.secret(), "address", address]));

/** A side as a row keeps it: `went` where its address was replaced already. */
type SideKept = Side & { readonly went?: true };
const isPassage = (side: Side): side is Extract<Side, { readonly passage: unknown }> => "passage" in side;
/** A side as it is to be named, given its row and when that was made. */
export function sideNamed(state: ContradictionState, kept: string, at: string): Side {
  const { went, ...rest } = json<SideKept>(kept);
  const side = rest as Side;
  if (went === true || !isPassage(side) || !isGone(state, side.passage.document, at)) return side;
  const { document, address } = side.passage;
  return { passage: { document, address: standsFor(state, address) as typeof address } };
}

/** The document by which a passage joined two sides, whether or not its address is there still. */
const joinedIn = (through: unknown): string | null =>
  through === null ? null : (json<{ passage?: { document?: string } }>(through).passage?.document ?? null);
/** The documents a candidate was read in: those its sides stood in, and that of the passage which joined them. */
export function documentsRead(state: ContradictionState, candidate: string): readonly Id<string>[] {
  const rows = state.rows(
    sql`SELECT document, NULL AS through FROM ${SIDE} WHERE candidate = ${candidate} AND document IS NOT NULL UNION SELECT NULL, through FROM ${CANDIDATE} WHERE candidate = ${candidate} AND through IS NOT NULL`,
  );
  const named = rows.flatMap((row) => textOrNull(row.document) ?? joinedIn(row.through) ?? []);
  return [...new Set(named)].map(idOf);
}
/** Whether something read of a candidate at that instant went, so that what a machine wrote of it then, and the words
 *  that were gone by, are told to nobody. */
export const wentOf = (state: ContradictionState, candidate: string, at: string): boolean =>
  documentsRead(state, candidate).some((document) => isGone(state, document, at));

/** The documents that what showed a difference was read in: a passage's; or, of a fact, those that state it, or that the
 *  side stands in which it is of. */
export function evidenceReadIn(state: ContradictionState, row: Row): readonly Id<string>[] {
  const evidence = json<Evidence | { readonly gone: true }>(row.shown);
  if ("gone" in evidence || "passage" in evidence) return row.named === null ? [] : [idOf(row.named)];
  if (!("fact" in evidence)) return [];
  const from = [evidence.fact.a, evidence.fact.b].flatMap((one) => ("from" in one ? [one.from] : []));
  const its = state.rows(
    sql`SELECT document FROM ${SIDE} WHERE candidate = ${String(row.candidate)} AND document IS NOT NULL AND (fact IN (SELECT value FROM json_each(${JSON.stringify(from)})) OR norm IN (SELECT value FROM json_each(${JSON.stringify(from)})))`,
  );
  return [...new Set([...from, ...its.map((one) => String(one.document))])].map(idOf);
}
/** Whether what showed a difference went, given its row with when it was given (`at`). */
export const isEvidenceGone = (state: ContradictionState, row: Row): boolean =>
  "gone" in json<object>(row.shown) ||
  evidenceReadIn(state, row).some((document) => isGone(state, document, String(row.at)));

// ---- what is told ----

const readThen = ({ document, at }: ReadIn): ReadThen => ({ readIn: [document], seenBy: [], at });
/** What the call, which sees a candidate, is told went from it: the words of a side, the machine's own on them, or what
 *  showed a difference. An amount is a payment between two and an entity joins two sides by whom they concern, so a note
 *  on such a one stands on a person or an organisation. `acts` are those the call may see. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function removedOf(eyes: Eyes, candidate: string, acts: readonly { readonly act: string }[]) {
  const { state, ctx } = eyes;
  const row = state.row(sql`SELECT at, join_key FROM ${CANDIDATE} WHERE candidate = ${candidate}`);
  if (row === null) return [];
  const read: ReadIn[] = [];
  const documents = documentsRead(state, candidate);
  const made = [row, ...state.rows(sql`SELECT at, machine FROM ${RECOMMENDATION} WHERE candidate = ${candidate}`)];
  for (const { at, machine } of made)
    if (machine === undefined || bit(machine))
      read.push(...documents.map((document) => ({ document, at: String(at) as Instant })));
  const shown = state.rows(
    sql`SELECT e.*, a.at FROM ${EVIDENCE} e JOIN ${ACT} a ON a.act = e.act WHERE e.candidate = ${candidate} ORDER BY e.n`,
  );
  const seen = new Set(acts.map(({ act }) => act));
  for (const one of shown)
    if (seen.has(String(one.act)))
      read.push(...evidenceReadIn(state, one).map((document) => ({ document, at: String(one.at) as Instant })));
  const isOfParty =
    ["same_entity", "same_subject", "same_payment"].includes(String(row.join_key)) ||
    state.row(sql`SELECT 1 AS held FROM ${SIDE} WHERE candidate = ${candidate} AND kind = 'amount'`) !== null;
  return removedNotes(
    { store: state.given.store, record: state.given.record, tables: EXPUNGED },
    ctx,
    { of: idOf(candidate), field: "read" },
    { holds: "several", rests: read.map(readThen), about: isOfParty ? "party" : "other" },
  );
}

/** Several answers' notes as one's: one of each letter, with its last day. */
export function togetherOf(notes: readonly (readonly RemovedNote[])[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const one of notes.flat()) {
    const held = last.get(one.document);
    if (held === undefined || held.on < one.on) last.set(one.document, one);
  }
  return [...last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
}
