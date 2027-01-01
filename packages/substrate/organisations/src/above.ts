// What the packages above read here in the middle of their own work, where no op can be waited for: an entity's lines, the
// people lines lead from, the sector that governs, the marks by which a package above knows that lines have changed, and
// what a line is seen by.
import { type Id, type Instant, type Outcome, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type RemovedNote, readBefore } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import { ENTITY_ID, type EntityId, type Page } from "@civicsmith/substrate-entities";
import type { LineKind, LineSeenBy, LinesConcerning, Organisations, SectorHeld } from "../contract.ts";
import {
  bare,
  entityAt,
  isTie,
  lineRow,
  lineStands,
  linesAt,
  linesMarkOf,
  lineView,
  seenBy,
  tookToSee,
} from "./lines.ts";
import { linesGone, sectorGone } from "./notes.ts";
import { sectorsSeen } from "./offices.ts";
import { accept, refuse } from "./outcome.ts";
import { json, text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { LINE, LINE_REMOVED, LINE_REMOVED_DOCUMENT, LINE_WITHDRAWAL, LINES_WENT } from "./tables.ts";

/** The most one of these reads answers. */
const READ_MAX = 1000;
const isLimit = (limit: number): boolean => Number.isInteger(limit) && limit >= 1 && limit <= READ_MAX;

export function linesConcerning(
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
  kinds: readonly LineKind[],
  direction: "from" | "to" | "both",
  after: string | null,
  limit: number,
): Outcome<LinesConcerning, "arguments_malformed" | "position_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!isLimit(limit)) return refuse("arguments_malformed");
  const [last] = after === null ? [] : state.rows(sql`SELECT * FROM ${LINE} WHERE id = ${after}`);
  if (after !== null && (last === undefined || lineView(state, ctx, last, "no ties") === null))
    return refuse("position_malformed");
  const { lines, more } = linesAt(state, ctx, entity, kinds, direction, false, limit, Number(last?.seq ?? 0));
  return accept({ lines: lines.map(bare), more, removed: after === null ? linesGone(state, ctx, entity) : [] });
}

export function peopleWithLines(
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<EntityId>, "arguments_malformed" | "position_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!isLimit(limit)) return refuse("arguments_malformed");
  if (after !== null && !parseId(ENTITY_ID, after).ok) return refuse("position_malformed");
  const items: EntityId[] = [];
  const stands = state.standing();
  const standing = sql`SELECT DISTINCT from_entity FROM ${LINE} WHERE from_entity > ${after ?? ""} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY from_entity`;
  for (const { from_entity } of state.rows(standing)) {
    const from = text(from_entity) as EntityId;
    if (entityAt(state, ctx, from)?.kind !== "person") continue;
    const lines = state.rows(
      sql`SELECT * FROM ${LINE} WHERE from_entity = ${from} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY seq`,
    );
    if (!lines.some((row) => lineView(state, ctx, row, "no ties", stands) !== null)) continue;
    // The position is the last one answered, so it tells of none passed over.
    if (items.length === limit) return accept({ items, next: items.at(-1) ?? null });
    items.push(from);
  }
  return accept({ items, next: null });
}

export const sectorsFor = (
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
): readonly SectorHeld[] => [...sectorsSeen(OrgState.of(organisations).serve(), ctx, entity)];

export const sectorRemovedFor = (
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
): readonly RemovedNote[] => sectorGone(OrgState.of(organisations).serve(), ctx, entity);

export const linesMark = (organisations: Organisations): string => linesMarkOf(OrgState.of(organisations));

/** The kinds of line that put the body they lead from under another. */
const ABOVE = ["part_of", "acts_for"] as const satisfies readonly LineKind[];

/** A digest of every line of those kinds that led from the body, each with whether it was withdrawn, of every line from it
 *  since expunged, of which no kind is kept, and of how many went with a file. No mark comes again: an expunging takes a
 *  line and its withdrawal away but adds to what is kept of those expunged, which only grows, and between two of them the
 *  lines and the withdrawals only grow. A line whose document is expunged, or whose file gave way, counts as it will once
 *  its row is gone from that moment, so that no mark moves as a hold lets go of it. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function linesAboveMark(organisations: Organisations, body: Id<string>): string {
  const state = OrgState.of(organisations).serve();
  const stands = state.standing();
  const held = state.rows(
    sql`SELECT id, kind, document, made_at, id IN (SELECT line FROM ${LINE_WITHDRAWAL}) AS withdrawn FROM ${LINE} WHERE from_entity = ${body} ORDER BY id`,
  );
  const lines = held
    .filter((row) => ABOVE.some((kind) => kind === row.kind) && lineStands(row, stands))
    .map((row) => [text(row.id), Number(row.withdrawn) === 1]);
  const expunged = state
    .rows(sql`SELECT line FROM ${LINE_REMOVED} WHERE entity = ${body}`)
    .map((row) => text(row.line));
  const hidden = held.filter((row) => !lineStands(row, stands));
  const ofFiles = hidden.filter((row) =>
    readBefore(state.record, text(row.document) as Id<string>, text(row.made_at) as Instant),
  );
  const removed = [
    ...new Set([...expunged, ...hidden.filter((row) => !ofFiles.includes(row)).map((row) => text(row.id))]),
  ].sort();
  const [counted] = state.rows(sql`SELECT went FROM ${LINES_WENT} WHERE entity = ${body}`);
  const went = Number(counted?.went ?? 0) + ofFiles.length;
  return sha256(JSON.stringify([body, lines, removed, ...(went === 0 ? [] : [went])]));
}

/** What a line is seen by, held or since expunged, or `null` for no line, for a declared tie, and for one of which nothing
 *  is kept. One that goes with its document or its file is seen by nobody from that moment, whether its row is held yet or
 *  not: what it hid stays hidden. */
export function lineSeenBy(organisations: Organisations, line: Id<string>): LineSeenBy | null {
  const state = OrgState.of(organisations).serve();
  const row = lineRow(state, line);
  if (row !== null) {
    if (isTie(row)) return null;
    const isHeld = lineStands(row, state.standing());
    return {
      held: isHeld,
      purged: !isHeld,
      ...(isHeld ? seenBy(row) : tookToSee(row)),
      at: isHeld ? (text(row.made_at) as Instant) : null,
    };
  }
  const [kept] = state.rows(sql`SELECT * FROM ${LINE_REMOVED} WHERE line = ${line}`);
  if (kept === undefined) return null;
  const by = seenByRemoved(state, kept);
  return Number(kept.along) === 1 ? { ...by, purged: true } : by;
}

/** What a line since expunged was seen by, from what was kept of it. */
export function seenByRemoved(state: OrgState, kept: Row): LineSeenBy {
  const documents = state
    .rows(sql`SELECT document FROM ${LINE_REMOVED_DOCUMENT} WHERE line = ${text(kept.line)}`)
    .map((one) => text(one.document) as Id<string>);
  return { held: false, purged: documents.length < Number(kept.cited), documents, events: json(kept.events), at: null };
}
