// What organisations tells of what it read in a letter whose file gave way since: that a line went, at each of its ends
// and at the office it says the holder of, or what an organisation's sector rested on, and the day. `kernel/passages`
// judges who is told and says it; here is where each is noted. A line joins people and organisations, and so stands on a
// party; a link from one proceeding to another stands on neither. (`removed.ts` tells of a line that somebody expunged.)
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotedField,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  removedNotes,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay, originalsGone } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Event } from "@civicsmith/substrate-time";
import type { Line } from "../contract.ts";
import { PROCEEDING_LINKS } from "./declare.ts";
import { lineStands, tookToSee } from "./lines.ts";
import { seesEvent } from "./removed.ts";
import { json, text } from "./shapes.ts";
import type { OrgState } from "./state.ts";
import { EXPUNGED, LINE, LINE_WITHDRAWAL, SECTOR } from "./tables.ts";

/** What each place on an entity is called: every line at it, the links of a proceeding, an office's holder, a sector. */
type Noted = "lines" | "links" | "holder" | "sector";
const noted = (of: unknown, field: Noted): NotePlace => ({ of: text(of) as Id<string>, field });

/** Besides its document, what a line is seen by is the events that bound it. */
const keeps = (state: OrgState): KeepsNotes => ({
  store: state.store,
  record: state.record,
  tables: EXPUNGED,
  sees: (ctx, event) => seesEvent(state, ctx, event),
});

/** What a line that went was read in, by its row, and when; nothing for one that cites no document. */
function lineRead(row: Row): readonly ReadThen[] {
  const { documents, events } = tookToSee(row);
  return documents.length === 0 ? [] : [{ readIn: documents, seenBy: events, at: text(row.made_at) as Instant }];
}

// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
const toldOf = (state: OrgState, ctx: CallContext, of: string, field: Noted, rests: readonly ReadThen[]) => {
  const about: NotedField["about"] = field === "links" ? "other" : "party";
  return removedNotes(keeps(state), ctx, noted(of, field), { holds: "several", rests, about });
};

/** The rows of an entity's lines, withdrawn ones apart, that no longer stand. The rest of a list tells nothing. */
function gone(state: OrgState, entity: string): readonly Row[] {
  const stands = state.standing();
  return state
    .rows(
      sql`SELECT * FROM ${LINE} WHERE (from_entity = ${entity} OR to_entity = ${entity}) AND document IS NOT NULL AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL})`,
    )
    .filter((row) => !lineStands(row, stands));
}

/** Whether no file ever gave way: then nothing went by that, and no list is looked through for it. */
const noneGaveWay = (state: OrgState, ctx: CallContext): boolean => bundlesGaveWay(state.record, ctx).size === 0;

/** What the call is told went from the lines at an entity, whatever their kind. */
export const linesGone = (state: OrgState, ctx: CallContext, entity: string): readonly RemovedNote[] =>
  noneGaveWay(state, ctx) ? [] : toldOf(state, ctx, entity, "lines", gone(state, entity).flatMap(lineRead));

/** Each letter once, with the last day told of it. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const told = new Map<string, RemovedNote>();
  for (const one of notes) {
    const held = told.get(one.document);
    if (held === undefined || held.on < one.on) told.set(one.document, one);
  }
  return [...told.values()];
}

/** The same of several entities together. */
export const linesGoneAt = (state: OrgState, ctx: CallContext, entities: readonly string[]): readonly RemovedNote[] =>
  oneEach(entities.flatMap((entity) => linesGone(state, ctx, entity)));

/** What the call is told went of who the parties of a contract are: its lines, and who took part in its signings. */
export const partiesGone = (
  state: OrgState,
  ctx: CallContext,
  contract: string,
  signings: readonly Pick<Event, "participantsRemoved">[],
): readonly RemovedNote[] =>
  oneEach([...linesGone(state, ctx, contract), ...signings.flatMap(({ participantsRemoved }) => participantsRemoved)]);

const isLink = (row: Row): boolean => PROCEEDING_LINKS.some((kind) => kind === row.kind);

/** What the call is told went from a proceeding's links to others. */
export const linksGone = (state: OrgState, ctx: CallContext, proceeding: string): readonly RemovedNote[] =>
  noneGaveWay(state, ctx)
    ? []
    : toldOf(state, ctx, proceeding, "links", gone(state, proceeding).filter(isLink).flatMap(lineRead));

/** What the call is told went from what an office's holder is told by, given the lines that now cover the date asked: until
 *  one of them was recorded after what went. Which date a line that went covered is known to nobody any more. */
export function holderGone(
  state: OrgState,
  ctx: CallContext,
  office: string,
  covering: readonly Line[],
): readonly RemovedNote[] {
  if (noneGaveWay(state, ctx)) return [];
  const lines = gone(state, office).filter((row) => row.kind === "holds" && row.to_entity === office);
  const told = toldOf(state, ctx, office, "holder", lines.flatMap(lineRead));
  // By the days told alone: that a file gave way later too, of which the call isn't told, changes nothing for it.
  const last = Math.max(
    ...told.flatMap(({ document, on }) =>
      originalsGone(state.record, document)
        .filter((one) => one.at.slice(0, 10) <= on)
        .map((one) => Date.parse(one.at)),
    ),
  );
  return covering.some((line) => Date.parse(line.at) > last) ? [] : told;
}

/** Marks that a line goes, given its row: one withdrawn was missed by nobody. */
export function keepLineNotes(state: OrgState, tx: Transaction, row: Row, withdrawn: boolean): void {
  if (withdrawn) return;
  const keep = (of: unknown, field: Noted) => keepRemovedNote(tx, keeps(state), noted(of, field), lineRead(row));
  for (const end of [row.from_entity, row.to_entity]) {
    keep(end, "lines");
    if (isLink(row)) keep(end, "links");
  }
  if (row.kind === "holds") keep(row.to_entity, "holder");
}

/** What the call is told went from an organisation's sector: of the acts later than the one that governs now for the call.
 *  An act stays with its document and its time, so no mark is left of it. */
export function sectorGone(state: OrgState, ctx: CallContext, organisation: string): readonly RemovedNote[] {
  if (noneGaveWay(state, ctx)) return [];
  const stands = state.standing();
  const rests: ReadThen[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${SECTOR} WHERE entity = ${organisation} ORDER BY seq DESC`)) {
    const at = text(row.made_at) as Instant;
    const document = row.basis === null ? null : json<{ readonly document: Id<string> }>(row.basis).document;
    if (document === null || (stands(document, at) && state.sees(ctx, document))) break;
    if (!stands(document, at)) rests.push({ readIn: [document], seenBy: [], at });
  }
  return toldOf(state, ctx, organisation, "sector", rests);
}
