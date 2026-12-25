// A row removed by a member: marked, taken out of every answer, and each kept file that had it given up for a copy
// without it, one commit after another, so that whoever is stopped goes on from there.

import type { InformationId } from "@civicsmith/intake-capture";
import { giveWayToCopy } from "@civicsmith/intake-withholding";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type HoldAnswer, joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Removed, removedAlready, removedAs, rowHeld } from "./asked.ts";
import { bar, dropTexts, type Going, loseTexts, type Place, takeOut } from "./barring.ts";
import { copyWithout, giveWay } from "./copies.ts";
import { fileAt } from "./files.ts";
import { streamOf } from "./filing.ts";
import { jobOf, type RowRow, saysOf } from "./moving.ts";
import { isPutBy } from "./searched.ts";
import { isReason } from "./settling.ts";
import { actRefused, bumpAll, markOf, noteChanged, parsed, runIn, type State } from "./state.ts";
import { MEANT, PUT_BY, REMOVED, TEXT, UNDER_HOLD } from "./tables.ts";
import { type KeptRow, keptAt, type TextRow, textsAt } from "./texts.ts";
import { accept, coded, isBlank, jsonOf, refuse } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T extends JsonValue, infer _C, infer _N> ? A : never;
type Refusals = typeof C.removeRow extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Answer = Outcome<C.RowRemoved, Refusals, OffendingItems>;

const TRIES = 5;
/** What changed while a copy was made, by which its commit is undone and it is made again. */
class Stale extends Error {}

/** Whether the rows of a part are on their way elsewhere, or this one is in a file that is still being kept. */
function isBusy(state: State, register: string, part: string, row: string): boolean {
  if (jobOf(state, register, part) !== null) return true;
  return (
    state.one(
      sql`SELECT 1 AS held FROM ${MEANT} m JOIN ${PUT_BY} p ON p.reading = m.reading AND p.file_no = m.file_no WHERE m.register = ${register} AND m.part = ${part} AND json_extract(p.keep, '$.row') = ${row} LIMIT 1`,
    ) !== null
  );
}

/** What a removal has to do: which row; where its cells stand or stood; what it was read from; and, before its first
 *  commit, the row and what it is marked by. */
type Work = {
  readonly row: C.RowId;
  readonly register: string;
  readonly part: string;
  readonly places: readonly Place[];
  readonly files: readonly number[];
  readonly begins: { readonly row: RowRow; readonly texts: readonly TextRow[] } | null;
};
function workOf(state: State, row: RowRow): Work {
  const says = saysOf(state, [row.n]).get(row.n) ?? [];
  // What a file says that covers another period since is another row's.
  const own = says.filter(({ file, text }) => text !== null && fileAt(state, file)?.data === row.data);
  const texts = [
    ...textsAt(
      state,
      own.map(({ text }) => text as number),
    ).values(),
  ];
  const [kept] = keptAt(
    state,
    texts.map((text) => text.kept),
  ).values();
  return {
    row: row.row,
    register: kept?.register ?? "",
    part: kept?.part ?? "",
    places: texts.map(({ kept: n, line }) => [n, line]),
    files: [...new Set([...texts.map(({ file }) => file), ...own.map(({ file }) => file)])],
    begins: { row, texts },
  };
}
function workLeft(state: State, { row }: Removed): Work {
  const held = state.one(sql`SELECT * FROM ${REMOVED} WHERE row = ${row}`);
  const places = parsed<readonly Place[]>(held?.places);
  const [kept] = keptAt(
    state,
    places.map(([n]) => n),
  ).values();
  return {
    row,
    register: String(held?.register),
    part: kept?.part ?? "",
    places,
    files: parsed(held?.files),
    begins: null,
  };
}
const textsLeft = (state: State, { places }: Work): readonly TextRow[] => {
  const numbers = places.flatMap(([kept, line]) => {
    const text = state.one(sql`SELECT n FROM ${TEXT} WHERE kept = ${kept} AND line = ${line}`);
    return text === null ? [] : [Number(text.n)];
  });
  return [...textsAt(state, numbers).values()];
};

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function removeRun(
  state: State,
  ctx: CallContext,
  { row: asked, ground, reason }: ArgsOf<typeof C.removeRow>,
): Promise<Answer> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const find = (): Work | Answer => {
    const row = rowHeld(state, asked);
    if (row !== null) return workOf(state, row);
    const removed = removedAs(state, asked);
    if (removed === null) return refuse("row_unknown");
    return removed.ended === null ? workLeft(state, removed) : removedAlready(removed);
  };
  const found = find();
  if ("ok" in found) return found;
  const isNamed =
    ground.ground === "court_order"
      ? !isBlank(ground.order)
      : ground.ground !== "lawful_demand" || !(isBlank(ground.demandKind) || isBlank(ground.demand));
  if (!isNamed) return refuse("ground_incomplete", { facts: [coded("ground", ground.ground)] });
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
    return refuse("demand_kind_unlisted");
  // It is kept for good and nothing cuts it later.
  if (!isReason(reason)) return refuse("reason_malformed");

  let work = found;
  for (let tried = 0; tried < TRIES; ) {
    const { register, part, row } = work;
    if (isBusy(state, register, part, row)) return refuse("row_being_kept");
    const mark = markOf(state, register, part);
    const left = textsLeft(state, work);
    const [first] = left;
    if (first === undefined) break;
    const texts = left.filter(({ kept }) => kept === first.kept);
    const kept = keptAt(state, [first.kept]).get(first.kept);
    if (kept === undefined || kept.document === null || kept.sha256 === null) return refuse("row_being_kept");
    if (!(await isPutBy(state, ctx, kept))) return refuse("files_unavailable");
    const copy = await copyWithout(state, kept, texts);
    if (copy === null) return refuse("files_unavailable");
    const given = await giveUp(state, ctx, { work, kept, texts, copy, mark, ground, reason });
    if (given === null) tried += 1;
    else if (!given.ok) return given;
    const next = find();
    // Whoever removed it meanwhile, or the last file that had it, ended it.
    if ("ok" in next) {
      if (given === null) return next;
      break;
    }
    work = next;
  }
  const removed = removedAs(state, work.row);
  if (removed === null || removed.ended === null) return refuse("row_being_kept");
  return accept(told(state, ctx, work, removed));
}

type GivingUp = {
  readonly work: Work;
  readonly kept: KeptRow;
  readonly texts: readonly TextRow[];
  readonly copy: string;
  readonly mark: number;
  readonly ground: ArgsOf<typeof C.removeRow>["ground"];
  readonly reason: string;
};
/** Has one kept file give way to its copy, in the one commit that says so here; `null` where what it was made from
 *  changed meanwhile. */
async function giveUp(state: State, ctx: CallContext, of: GivingUp): Promise<Outcome<true, Refusals> | null> {
  const { work, kept, texts, copy, mark, ground, reason } = of;
  const { register, part, row } = work;
  const document = kept.document as InformationId;
  const at = state.instant();
  const also = (open: Transaction, filed: InformationId): void => {
    if (markOf(state, register, part) !== mark || isBusy(state, register, part, row)) throw new Stale();
    const tx = joinTransaction(open, state.given.store);
    const going: Going = { state, tx, ctx, register, part, ground, by: ctx.caller, at };
    begin(going, work, reason);
    giveWay(tx, kept, texts, filed, copy);
    dropTexts(going, texts);
    noteChanged(tx, register, at);
    bumpAll(tx, register);
  };
  state.giving.set(document, (tx, hold) => noteHold(tx, row, document, of, ctx, at, hold));
  try {
    const given = await giveWayToCopy(
      state.given.withholding,
      ctx,
      { document, ground, reason, removed: { class: "other", reason } },
      streamOf(state.given.derived, copy as never),
      also,
    );
    if (given.ok) return accept(true);
    return given.code === "document_unknown" ? null : (given as Outcome<never, Refusals>);
  } catch (fault) {
    if (fault instanceof Stale) return null;
    throw fault;
  } finally {
    state.giving.delete(document);
  }
}
/** At the first commit the row gets its mark and goes from every answer; at each, the removal is on the ground given
 *  then. */
function begin(going: Going, { row, places, files, begins }: Work, reason: string): void {
  const { tx, register, ground, by, at } = going;
  if (begins === null) {
    runIn(
      tx,
      sql`UPDATE ${REMOVED} SET ground = ${jsonOf(ground)}, reason = ${reason}, by_actor = ${by}, at = ${at} WHERE row = ${row} OR into_row = ${row}`,
    );
    return;
  }
  bar(
    going,
    begins.texts.map(({ stated }) => ({ known: begins.row.known, stated })),
  );
  const named = takeOut(tx, begins.row);
  for (const id of [row, ...named])
    runIn(
      tx,
      sql`INSERT INTO ${REMOVED} (row, register, ground, reason, by_actor, at, ended, places, files, fed, into_row) VALUES (${id}, ${register}, ${jsonOf(ground)}, ${reason}, ${by}, ${at}, NULL, ${jsonOf(places)}, ${jsonOf(files)}, 0, ${id === row ? null : row})`,
    );
  // Of a period corrected, another row may have the very cells.
  loseTexts(going, begins.texts);
}
/** Notes for the package that keeps the holds that a file gave way under one. Every step takes a number, held or not. */
function noteHold(
  open: Transaction,
  row: string,
  over: string,
  { ground }: GivingUp,
  ctx: CallContext,
  at: string,
  hold: HoldAnswer,
): void {
  const [last] = runIn(open, sql`SELECT coalesce(max(fed), 0) AS fed FROM ${REMOVED}`);
  const position = Number(last?.fed ?? 0) + 1;
  runIn(open, sql`UPDATE ${REMOVED} SET fed = ${position} WHERE row = ${row}`);
  if (hold.stands === false) return;
  runIn(
    open,
    sql`INSERT INTO ${UNDER_HOLD} (position, row, over, ground, by_actor, at, hold) VALUES (${position}, ${row}, ${over}, ${ground.ground}, ${ctx.caller}, ${at}, ${hold.stands === true ? "in_place" : "unknown"})`,
  );
}

function told(state: State, ctx: CallContext, { row, places, files }: Work, { ground }: Removed): C.RowRemoved {
  const copies = keptAt(
    state,
    places.map(([kept]) => kept),
  );
  const sources = files.flatMap((n) => fileAt(state, n)?.from.document ?? []);
  return {
    row,
    ground,
    underHold: state.one(sql`SELECT 1 AS held FROM ${UNDER_HOLD} WHERE row = ${row} LIMIT 1`) !== null,
    copies: [...copies.values()].flatMap(({ document, stands }) =>
      document === null || stands === "gone" || stands === "barring" ? [] : [document as InformationId],
    ),
    stillHeld: [...new Set(sources)].filter(
      (document) => heldAndVisible(state.given.record, ctx, document as Id<string>).ok,
    ),
  };
}
