// The acts on lines (a member's record and withdrawal; the rows a source system holds, the one way the machine writes
// lines) and the two plain reads, one line and an entity's page of them.
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Page, Removed } from "@civicsmith/substrate-entities";
import type { Line, LineId, LineKind, SourceRowRefusal } from "../contract.ts";
import { seenByRemoved } from "./above.ts";
import { hypothesisIn, inTransaction, isMember } from "./acts.ts";
import {
  LINE_KINDS,
  oneOf,
  parseImportRows,
  parseLinesOf,
  parseReadLine,
  parseRecordLine,
  parseWithdrawLine,
} from "./declare.ts";
import {
  bare,
  basisInUse,
  citedBy,
  correctLine,
  entityAt,
  holdLine,
  holdWithdrawal,
  isOfNow,
  isTie,
  judgeLine,
  type LineCode,
  lineRow,
  linesAt,
  lineView,
  readBasis,
  refusalOf,
  removedFrom,
  withdrawalOf,
} from "./lines.ts";
import { linesGone } from "./notes.ts";
import { aboutField, accept, refuse } from "./outcome.ts";
import { sawEvent } from "./removed.ts";
import { isObject, json, markFits, memberReason, pageLimit, text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { LINE, LINE_GIVEN } from "./tables.ts";
import { asKnown, type HeldValidity, validityGiven } from "./validity.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Records a line as the caller's act, from a passage or their own testimony; the machine writes none through it. */
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
// canon:nb5m8x — Any line from a name match is a member's decision
// canon:t27rzp — No free-text biography and no second home for one fact; a gift is never also a line
export async function recordLineRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly line: LineId },
  "arguments_malformed" | "amount_refused" | "not_a_member" | LineCode | "hypothesis_cited" | "hypotheses_unreadable"
> {
  const args = parseRecordLine(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const basis = readBasis(args.value.basis);
  // A member's act rests on a passage or their own word: a rule or a source row is the machine's.
  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  if (basis === null || "rule" in basis || "sourceRow" in basis) return refuse("basis_refused");
  const cited = await citedBy(state, ctx, basis);
  const judged = judgeLine(state, ctx, args.value, basis, ctx.caller, cited);
  if ("code" in judged) return refusalOf(judged);
  const hypothesis = hypothesisIn(state, args.value);
  if (!hypothesis.ok) return hypothesis;
  if (!isOfNow(cited)) return recordLineRun(state, ctx, given);
  return inTransaction(state, ctx, (tx) => {
    const used = basisInUse(state, ctx, judged.basis);
    if (!used.ok) return used;
    return accept({
      line: holdLine(
        state,
        tx,
        ctx,
        { ...judged, from: { entity: judged.from }, attribution: null, machine: false },
        ctx.caller,
      ),
    });
  });
}

/** Withdraws a line the call may see, the withdrawal kept; a declared tie only by its member or an administrator,
 *  which its sight already says. */
export async function withdrawLineRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly line: LineId },
  "arguments_malformed" | "not_a_member" | "text_malformed" | "line_unknown" | "line_withdrawn"
> {
  const args = parseWithdrawLine(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", aboutField("reason"));
  const row = lineRow(state, args.value.line);
  if (row === null || lineView(state, ctx, row, "ties") === null) return refuse("line_unknown");
  if (withdrawalOf(state, row) !== null) return refuse("line_withdrawn");
  return inTransaction(state, ctx, (tx) => {
    holdWithdrawal(state, tx, row, reason, ctx.caller);
    return accept({ line: text(row.id) as LineId });
  });
}

/** The most rows one call takes. */
const ROWS_MAX = 500;

type RowAnswer =
  | { readonly key: string; readonly written: LineId }
  | { readonly key: string; readonly held: LineId }
  | { readonly key: string; readonly corrected: LineId; readonly before: LineId }
  | { readonly key: string; readonly refused: SourceRowRefusal; readonly detail: string | null };

/** A validity by what a source's row says of it: its days as written, whatever zone they were read in, since the zone of
 *  a day is the caller's to give; a time of day is another moment in another zone. */
function saidOf({ valid }: HeldValidity): string {
  const { zone, ...said } = valid;
  return canonicalJson(said.precision === "minute" || said.precision === "second" ? { ...said, zone } : said);
}

/** Whether a row states what the line held from it states: its kind, ends, role, capacity and validity. The validity is
 *  compared as stated, not judged again: an event bounding it may since have moved, and the row says what it said; and
 *  two ids of one event say the same. */
function isAsHeld(state: OrgState, ctx: CallContext, held: Row, row: Readonly<Record<string, unknown>>): boolean {
  const valid = validityGiven(state, row.valid);
  return (
    valid !== null &&
    saidOf(asKnown(state, ctx, valid)) === saidOf(asKnown(state, ctx, json<HeldValidity>(held.valid))) &&
    row.kind === held.kind &&
    row.from === held.from_entity &&
    row.to === held.to_entity &&
    (row.role ?? null) === held.role &&
    (row.capacity ?? null) === held.capacity
  );
}

/** The lines that a source's row was written as under a mark, or found held by, in the order written, each with its row,
 *  whether it was written, and the answer that tells of it, `null` for one the call may not see: held; written; or
 *  corrected, naming the line whose place it took where that one is held still and seen. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function doneUnder(state: OrgState, ctx: CallContext, mark: string | null, source: string, key: string) {
  if (mark === null) return [];
  const lines = state.rows(
    sql`SELECT l.*, g.wrote FROM ${LINE} l LEFT JOIN ${LINE_GIVEN} g ON g.line = l.id AND g.mark = ${mark} WHERE l.source_key = ${source} ORDER BY l.seq`,
  );
  const isSeen = (line: Row) => lineView(state, ctx, line, "no ties") !== null;
  return lines
    .filter((line) => line.wrote !== null)
    .map((line) => {
      const id = text(line.id) as LineId;
      const isWritten = Number(line.wrote) === 1;
      const before = lines.find((one) => withdrawalOf(state, one)?.replacedBy === id);
      const told: RowAnswer =
        before === undefined || !isSeen(before)
          ? { key, written: id }
          : { key, corrected: id, before: text(before.id) as LineId };
      const answer: RowAnswer = isWritten ? told : { key, held: id };
      return { line, isWritten, answer: isSeen(line) ? answer : null };
    });
}

/** Keeps under the import's mark the line that a row was written as, or found held by. */
function keepGiven(tx: Transaction, mark: string | null, line: LineId, wrote: 0 | 1): void {
  if (mark === null) return;
  runIn(
    tx,
    sql`INSERT INTO ${LINE_GIVEN} (line, mark, wrote) VALUES (${line}, ${mark}, ${wrote}) ON CONFLICT (line, mark) DO NOTHING`,
  );
}

/** Records a line from each row a source system holds that an identifier backs, asserted by the system's own row and
 *  marked machine-written; a row whose system and key a standing line already holds is listed where it states the same,
 *  and where it states otherwise the line is corrected: another takes its place and the one before is kept, withdrawn.
 *  A row refused leaves the line held from it as it stands. A line a member withdrew is not written again by a row that
 *  states what it stated, nor any line by a row of which one was expunged. Under a mark, what was written from a row
 *  under it before is told first; and where the row states what the last line it was written as or found held by under
 *  it states, nothing more is done with it, whatever another import wrote since. */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export async function importSourceLinesRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly RowAnswer[], "arguments_malformed" | "rows_over"> {
  const args = parseImportRows(given);
  if (!args.ok) return args;
  const rows = args.value.rows;
  const mark = args.value.mark ?? null;
  if (!markFits(mark)) return refuse("arguments_malformed");
  if (rows.length > ROWS_MAX) return refuse("rows_over");
  const fields = ["kind", "from", "to", "role", "capacity", "valid", "system", "key", "identifier"];
  for (const row of rows) {
    if (!isObject(row) || Object.keys(row).some((key) => !fields.includes(key))) return refuse("arguments_malformed");
    if (typeof row.system !== "string" || typeof row.key !== "string" || typeof row.identifier !== "string")
      return refuse("arguments_malformed");
  }
  const keyOf = (row: Record<string, unknown>): string => `${String(row.system)}\u0000${String(row.key)}`;
  if (new Set((rows as readonly Record<string, unknown>[]).map(keyOf)).size !== rows.length)
    return refuse("arguments_malformed");
  const by = ctx.caller as Actor;
  const out: RowAnswer[] = [];
  for (const row of rows as readonly Record<string, unknown>[]) {
    const key = String(row.key);
    const done = doneUnder(state, ctx, mark, keyOf(row), key);
    out.push(...done.flatMap(({ isWritten, answer }) => (isWritten && answer !== null ? [answer] : [])));
    const last = done.at(-1);
    if (last !== undefined && isAsHeld(state, ctx, last.line, row)) {
      if (last.answer === null) out.push({ key, refused: "event_unknown", detail: null });
      else if (!last.isWritten) out.push(last.answer);
      continue;
    }
    // The last line held from the source's row: standing, or withdrawn by a member, since a correction adds another; one
    // that a correction withdrew only where the line that took its place was expunged.
    const [held] = state.rows(sql`SELECT * FROM ${LINE} WHERE source_key = ${keyOf(row)} ORDER BY seq DESC LIMIT 1`);
    // A held line the call may not see (an event bounding it is out of its sight) is not named to it.
    // canon:p80hn5 — A fact from a public document follows that document's visibility
    if (held !== undefined && lineView(state, ctx, held, "no ties") === null) {
      out.push({ key, refused: "event_unknown", detail: null });
      continue;
    }
    const withdrawal = held === undefined ? null : withdrawalOf(state, held);
    if (held !== undefined && withdrawal?.replacedBy === undefined && isAsHeld(state, ctx, held, row)) {
      const line = text(held.id) as LineId;
      if (mark !== null)
        inTransaction(state, ctx, (tx) => {
          keepGiven(tx, mark, line, 0);
          return accept(line);
        });
      out.push({ key, held: line });
      continue;
    }
    // Nothing left tells what an expunged line said, so the machine can't tell whether the row says it again, and writes
    // nothing more from it; that one was removed is told as the reads tell it.
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
    const removed = removedFrom(state, keyOf(row));
    if (removed.length > 0) {
      const isSeen = removed.every((one) =>
        seenByRemoved(state, one).events.every((event) => sawEvent(state, ctx, event, null)),
      );
      out.push({ key, refused: isSeen ? "line_expunged" : "event_unknown", detail: null });
      continue;
    }
    const basis = { sourceRow: { system: String(row.system), key, identifier: String(row.identifier) } };
    const judged = judgeLine(
      state,
      ctx,
      {
        kind: row.kind,
        from: row.from,
        to: row.to,
        role: row.role ?? null,
        capacity: row.capacity ?? null,
        title: null,
        valid: row.valid,
      },
      basis,
      by,
    );
    if ("code" in judged) {
      out.push({ key, refused: judged.code as SourceRowRefusal, detail: judged.detail });
      continue;
    }
    const hypothesis = hypothesisIn(state, row);
    if (!hypothesis.ok) {
      out.push({ key, refused: hypothesis.code, detail: hypothesis.items?.[0] ?? null });
      continue;
    }
    const line = { ...judged, from: { entity: judged.from }, attribution: null, machine: true } as const;
    const standing = held !== undefined && withdrawal === null ? held : null;
    const written = inTransaction(state, ctx, (tx) => {
      const id =
        standing === null ? holdLine(state, tx, ctx, line, by) : correctLine(state, tx, ctx, standing, line, by);
      keepGiven(tx, mark, id, 1);
      return accept(id);
    });
    if (!written.ok) continue;
    out.push(
      standing === null
        ? { key, written: written.value }
        : { key, corrected: written.value, before: text(standing.id) as LineId },
    );
  }
  return accept(out);
}

/** Answers a line as the call may see it; a declared tie only to its own sight. */
export async function readLineRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Line, "arguments_malformed" | "line_unknown"> {
  const args = parseReadLine(given);
  if (!args.ok) return args;
  const row = lineRow(state, args.value.line);
  const line = row === null ? null : lineView(state, ctx, row, "ties");
  return line === null ? refuse("line_unknown") : accept(line);
}

/** Answers a page of an entity's lines, never a declared tie; lines are not walked here. */
// canon:g7n2jv — Lines are not walked by this dimension; every chain is a preset of the one exploration
export async function linesOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<Line> & Removed,
  "arguments_malformed" | "entity_refused" | "vocabulary_unknown" | "position_malformed"
> {
  const args = parseLinesOf(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  const direction = args.value.direction;
  if (limit === null || (direction !== "from" && direction !== "to" && direction !== "both"))
    return refuse("arguments_malformed");
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_refused");
  const kinds = args.value.kinds ?? LINE_KINDS;
  if (!kinds.every((kind) => oneOf(LINE_KINDS, kind))) return refuse("vocabulary_unknown", aboutField("kind"));
  // The position is the last line answered, by its opaque id: a count in it would tell how many lines the caller may
  // not see, and declared ties, were recorded between two it sees.
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  let after = 0;
  if (args.value.after !== null) {
    const anchor = lineRow(state, args.value.after);
    const atEntity =
      anchor !== null && (text(anchor.from_entity ?? "") === entity.id || text(anchor.to_entity) === entity.id);
    if (anchor === null || isTie(anchor) || !atEntity || lineView(state, ctx, anchor, "no ties") === null)
      return refuse("position_malformed");
    after = Number(anchor.seq);
  }
  const read = linesAt(state, ctx, entity.id, kinds as LineKind[], direction, args.value.withdrawn, limit, after);
  const last = read.lines[read.lines.length - 1];
  return accept({
    items: read.lines.map(bare),
    next: read.more && last !== undefined ? last.id : null,
    removed: args.value.after === null ? linesGone(state, ctx, entity.id) : [],
  });
}

/** Whether a row is a standing line, not a declared tie, held and seen by the call. */
export function standingLine(state: OrgState, ctx: CallContext, id: unknown): boolean {
  const row = lineRow(state, id);
  if (row === null || isTie(row)) return false;
  const line = lineView(state, ctx, row, "no ties");
  return line !== null && line.withdrawn === null;
}

export { entityAt };
