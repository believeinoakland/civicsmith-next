// What people tells of what it read in a letter whose file gave way since, or in a document that is gone itself: that a
// person fact went, or an identity claim, on each of its two records, and the day. `kernel/passages` judges who is told
// and says it, as on a party; here is where each is noted. A contact went as any other fact: nothing says that it was
// one. (`removed.ts` tells of what somebody expunged.)
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  removedNotes,
  wentAt,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import { eventsRemoved } from "@civicsmith/substrate-time";
import { claimRests, statedStill } from "./identity.ts";
import { factStands } from "./people.ts";
import { json, text } from "./shapes.ts";
import { eventSaw, lineSaw } from "./sight.ts";
import type { PeopleState, Standing } from "./state.ts";
import { EXPUNGED, IDENTITY_CLAIM, PERSON_FACTS } from "./tables.ts";

const noted = (person: unknown, field: "facts" | "identity"): NotePlace => ({ of: text(person) as Id<string>, field });

/** Besides the documents, what a claim is seen by is the lines that corroborate it, and what bounds one that went. */
const keeps = (state: PeopleState): KeepsNotes => ({
  store: state.store,
  record: state.record,
  tables: EXPUNGED,
  sees: (ctx, id) =>
    state.sees(ctx, id) || lineSaw(state, ctx, lineSeenBy(state.organisations, id)) || eventSaw(state, ctx, id, null),
});

const factRead = (row: Row): ReadThen => ({
  readIn: [text(row.document) as Id<string>],
  seenBy: [],
  at: text(row.made_at) as Instant,
});

/** What the call is told went from a person's facts; one withdrawn is missed by nobody. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function factsGone(state: PeopleState, ctx: CallContext, person: string): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const stands = state.standing();
  const rests = PERSON_FACTS.flatMap((table) =>
    state.rows(
      sql`SELECT document, made_at FROM ${table} WHERE person = ${person} AND withdrawn_at IS NULL AND document IN (SELECT value FROM json_each(${canonicalJson([...gaveWay])}))`,
    ),
  )
    .filter((row) => !factStands(row, stands))
    .map(factRead);
  return removedNotes(keeps(state), ctx, noted(person, "facts"), { holds: "several", rests, about: "party" });
}

/** Marks that a person fact goes, given its row. */
export function keepFactNote(state: PeopleState, tx: Transaction, row: Row): void {
  if (row.withdrawn_at === null) keepRemovedNote(tx, keeps(state), noted(row.person, "facts"), [factRead(row)]);
}

/** The lines that corroborate a claim, given its row: those it takes to see it, and the documents of those that went with
 *  what they were read in, with the events that bound them, by which such a line is told of once nothing is kept of it. One
 *  that a member had expunged before takes nothing: the claim stands by what is kept of it. */
export function linesUnder(
  state: PeopleState,
  row: Row,
  stands: Standing,
): { readonly lines: readonly string[]; readonly documents: readonly string[]; readonly events: readonly string[] } {
  const lines: string[] = [];
  const documents: string[] = [];
  const events: string[] = [];
  for (const line of claimRests(row).lines) {
    const by = lineSeenBy(state.organisations, line as Id<string>);
    const isGone =
      by !== null &&
      !by.held &&
      by.purged &&
      by.documents.length > 0 &&
      by.documents.every((one) => !stands(one, text(row.made_at) as Instant));
    if (isGone) {
      documents.push(...by.documents);
      events.push(...by.events);
    } else lines.push(line);
  }
  return { lines, documents, events };
}

/** What a claim that no longer stands was read in, by its row: each document it cites that went or whose file gave way, or the one by which
 *  its identifier was last stated of a record, and what a line was read in that corroborated it and went; and what else it
 *  takes to see it. Nothing for one that stands. */
function claimRead(state: PeopleState, row: Row, stands: Standing): readonly ReadThen[] {
  const cited = claimRests(row).documents;
  // An identifier was read when it was last found stated, and the rest as the claim was made.
  const at = text(row.stated_at ?? row.made_at) as Instant;
  const goneAt = (document: string) => wentAt(state.record, document as Id<string>).at(-1) ?? "";
  const gone = cited.filter((one) => !stands(one, at));
  if (gone.length === 0 && row.stated_in !== null) {
    const kept = json<ReturnType<typeof statedStill>>(row.stated_in);
    const lost = Object.entries(statedStill(state, row, stands))
      .filter(([, stated]) => stated.length === 0)
      .flatMap(([record]) => kept[record] ?? [])
      .filter((one): one is string => one !== null && goneAt(one) !== "")
      .sort((one, other) => (goneAt(one) < goneAt(other) ? 1 : -1));
    gone.push(...lost.slice(0, 1));
  }
  const { lines, documents, events } = linesUnder(state, row, stands);
  if (gone.length === 0 && documents.length === 0) return [];
  const readIn = [...new Set([...gone, ...documents])] as Id<string>[];
  const others = [...new Set([...cited, ...lines, ...events])].filter((one) => !(readIn as string[]).includes(one));
  return [{ readIn, seenBy: others as Id<string>[], at }];
}

/** What the call is told went of the events that bound the lines corroborating a claim, given its row, though the lines
 *  themselves stand: it is shown to nobody who isn't shown each of them. Nothing where the call may not see the rest. */
function boundsGone(state: PeopleState, ctx: CallContext, row: Row): readonly RemovedNote[] {
  const rests = claimRests(row);
  if (rests.lines.length === 0 || !rests.documents.every((one) => state.sees(ctx, one))) return [];
  const lines = rests.lines.map((line) => lineSeenBy(state.organisations, line as Id<string>));
  if (!lines.every((by) => lineSaw(state, ctx, by))) return [];
  const events = new Set(lines.flatMap((by) => by?.events ?? []));
  return [...events].flatMap((event) => eventsRemoved(state.time, ctx, { event }, "party"));
}

/** Whether a claim, by its row, is hidden by a line that corroborated it and was read in the document: it names nothing of
 *  that itself, and organisations keeps nothing of the line once its row goes. */
export const isLineGone = (state: PeopleState, row: Row, document: string, stands: Standing): boolean =>
  row.withdrawn_at === null && linesUnder(state, row, stands).documents.includes(document);

/** Marks on both its records that a claim went with such a line, given its row, while the line's row still says what it
 *  was read in. */
export function keepClaimNote(state: PeopleState, tx: Transaction, row: Row, stands: Standing): void {
  for (const record of [row.a, row.b])
    keepRemovedNote(tx, keeps(state), noted(record, "identity"), claimRead(state, row, stands));
}

/** What the call is told went from the identity claims on records that are read together, each letter once, with the last
 *  day told of it. A claim's row stays with its documents and its time, so no mark is left of it but where a line alone
 *  took it (`keepClaimNote`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function claimsGone(state: PeopleState, ctx: CallContext, records: Iterable<string>): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const stands = state.standing();
  const told = new Map<string, RemovedNote>();
  for (const record of records) {
    const rows = state.rows(
      sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE (a = ${record} OR b = ${record}) AND withdrawn_at IS NULL`,
    );
    const rests = rows.flatMap((row) => claimRead(state, row, stands));
    const field = { holds: "several", rests, about: "party" } as const;
    for (const one of [
      ...removedNotes(keeps(state), ctx, noted(record, "identity"), field),
      ...rows.flatMap((row) => boundsGone(state, ctx, row)),
    ]) {
      const held = told.get(one.document);
      if (held === undefined || held.on < one.on) told.set(one.document, one);
    }
  }
  return [...told.values()];
}
