// Which row is which, and what a file says of each: rows that arrive are taken, set against what is held, and what a
// stretch of them came to is marked. Nothing here writes how a row stands but through `restate`.
import type { RowStated } from "@civicsmith/found-register-files";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import { registerRead } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { STRETCH_ROWS_MAX } from "./bounds.ts";
import {
  type Cells,
  type Column,
  type Compared,
  cellsKept,
  comparedOf,
  hasBareNumber,
  isAlike,
  isAlikeBy,
  keptColumns,
  keptText,
  mayBeLeftOut,
  readCell,
  type Taker,
  takeRow,
  takerOf,
  toldBefore,
} from "./cells.ts";
import {
  dataHeld,
  datedNow,
  displaced,
  type FileRow,
  fileAt,
  fileCounts,
  fileHeld,
  judgeLesser,
  noteFile,
  placedWith,
  standingNow,
  worldOf,
  writePlaces,
} from "./files.ts";
import { asksNothing, meets, normalFilter } from "./filter.ts";
import { noteDescribed } from "./held.ts";
import { historyOf, type Say, standsAfter, until, type World } from "./history.ts";
import {
  alikeIn,
  covers,
  ENDED,
  jobOf,
  keysMet,
  keyText,
  leaveMoves,
  type Moving,
  passesOf,
  type Ready,
  type RowRow,
  readied,
  restate,
  rowOf,
  rowsKnown,
  saysOf,
  setJob,
  spoke,
  writeSay,
} from "./moving.ts";
import {
  barKey,
  barsOf,
  bump,
  hiddenBy,
  isBarring,
  isBeingKept,
  markOf,
  noteChanged,
  noteKnownBy,
  type Older,
  parsed,
  rowsIn,
  runIn,
  State,
} from "./state.ts";
import { BAR, DATA, DATA_ALONE, FILLED, FOUND, KEPT_FILE, KNOWN_BY, PASS, ROW, SETTLED } from "./tables.ts";
import { cellsOf, keptAt, textsAt } from "./texts.ts";
import { accept, digestOf, grouped, headingForm, jsonOf, limitOf, refuse, there } from "./values.ts";

export const filterFor: typeof C.filterFor = (_, read, filter) =>
  normalFilter(read === null ? null : read.columns.flatMap((one) => (one.keeps ? [one.role] : [])), filter) as Outcome<
    C.RowFilter,
    C.FilterMalformed | C.FilterUnanswerable,
    { readonly facts: readonly never[] }
  >;

// ---- a row as it arrives ----

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const arrivingRow: typeof C.arrivingRow = (registers, read, filter, told, row: RowStated) => {
  if ("unread" in row) return refuse(row.unread);
  const state = State.of(registers);
  const memo = state.memo.get(told) as Taking | undefined;
  const taking = memo?.read === read ? memo : takingOf(state, read, told.headings);
  state.memo.set(told, taking);
  const { taker, before } = taking;
  const taken = takeRow(taker, read.key, row.cells);
  if (!taken.ok) return taken;
  const { known, emptied } = taken.value;
  const kept: Cells = { ...taken.value.kept, ...(before === null ? {} : { older: before(row.cells) }) };
  const cells = asksNothing(filter) ? [] : cellsAsRead(taker.columns, kept);
  return accept({ line: row.line, known, kept: keptText(kept), wanted: meets(filter, cells), emptied });
};
/** How the rows of one opened file are taken: by its columns now, and by what its register's rows were known and kept by
 *  before, `null` where that was never otherwise. */
type Taking = {
  readonly read: C.RegisterRead;
  readonly taker: Taker;
  readonly before: ((cells: readonly (string | null)[]) => Older) | null;
};
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takingOf(state: State, read: C.RegisterRead, headings: readonly string[]): Taking {
  const view = state.given.view();
  const viewed = digestOf(view);
  const columns = keptColumns(read);
  const taker = takerOf(columns, headings, view, viewed);
  if (taker === null) throw new TypeError("registers: the file has not the columns its register keeps");
  const were = state.rows(sql`SELECT kind, by_these FROM ${KNOWN_BY} WHERE register = ${read.register}`);
  const by = (kind: string): readonly string[] =>
    were.flatMap((row) => (row.kind === kind ? [String(row.by_these)] : []));
  const [keys, sets, secret] = [by("key"), by("columns"), barKey(state, read.register)];
  const isSame = keys.every((key) => key === keyText(read.key)) && sets.every((set) => set === jsonOf(columns));
  if (secret === null || isSame) return { read, taker, before: null };
  const forms = new Set(headings.map(headingForm));
  const takers = sets.flatMap((set) => {
    const were = parsed<readonly Column[]>(set);
    const here = were.filter(({ heading }) => forms.has(headingForm(heading)));
    const one = takerOf(here, headings, view, viewed);
    return one === null ? [] : [{ taker: one, hasAll: here.length === were.length }];
  });
  const keyed = keys.map((key) => parsed<readonly string[]>(key));
  return {
    read,
    taker,
    before: (cells) => {
      const { known, stated } = toldBefore(takers, keyed, cells);
      return {
        known: known.map((one) => hiddenBy(secret, "known", one)),
        cells: stated.map((one) => hiddenBy(secret, "cells", one)),
      };
    },
  };
}
export const cellsAsRead = (columns: Taker["columns"], kept: Cells) => {
  const addresses = new Map(kept.at.map(([cell, , address]) => [cell, address]));
  return columns.map((column, at) => {
    const address = addresses.get(at);
    const later = address === undefined ? null : { address, since: "" };
    return {
      role: column.role,
      written: kept.cells[at] ?? "",
      read: readCell(column, kept.cells[at] ?? "", () => null, later),
    };
  });
};

// ---- whether a part can be compared ----

export const partStands: typeof C.partStands = (registers, read, part, file) => {
  const state = State.of(registers);
  const { register } = read;
  noteDescribed(state, register);
  if (isBeingKept(state, register, part) || jobOf(state, register, part) !== null) return null;
  const barring = state.one(
    sql`SELECT 1 AS held FROM ${KEPT_FILE} WHERE register = ${register} AND part = ${part} AND stands = 'barring' LIMIT 1`,
  );
  if (barring !== null) return null;
  const otherwise = state.one(
    sql`SELECT 1 AS held FROM ${DATA} d WHERE d.register = ${register} AND d.part = ${part} AND d.keyed IS NOT NULL AND d.keyed <> ${keyText(read.key)} LIMIT 1`,
  );
  if (otherwise !== null) {
    state.transact(null, (tx) => {
      setJob(tx, register, part, { job: "key", key: read.key, isCut: true }, "0");
      noteKnownBy(tx, register, "key", keyText(read.key));
      bump(tx, register, part);
      return accept(true);
    });
    return null;
  }
  const held = file === null ? null : fileHeld(state, register, part, file);
  const isSettled =
    held !== null && state.one(sql`SELECT 1 AS held FROM ${SETTLED} WHERE file = ${held.n} LIMIT 1`) !== null;
  return {
    settled:
      held === null || !isSettled
        ? null
        : {
            data: { part, covers: held.covers },
            confirmed: held.confirmed,
            dated: datedNow(held),
            standing: standingNow(held),
          },
  };
};

// ---- the rows a filter covers ----

export const rowsMeeting: typeof C.rowsMeeting = async (registers, read, of, filter, after, limit) => {
  const state = State.of(registers);
  const most = limitOf(limit, STRETCH_ROWS_MAX);
  const data = dataHeld(state, read.register, of);
  const found: C.RowCovered[] = [];
  let from: string = after ?? "";
  while (data !== null) {
    const page = state
      .rows(
        sql`SELECT * FROM ${ROW} WHERE data = ${data} AND known > ${from} AND into_row IS NULL AND frozen = 0 ORDER BY known, n LIMIT ${most}`,
      )
      .map(rowOf);
    const last = page.at(-1)?.known;
    if (last === undefined) return { rows: found, next: null };
    // Rows of one `RowKnown` stay together, however many there are.
    const whole = new Map([...page, ...rowsKnown(state, data, [last])].map((row) => [row.n, row]));
    const rows = [...whole.values()].filter((row) => row.into === null && !row.frozen);
    for (const [known, group] of grouped(await meetingOf(state, rows, filter), (row) => row.known)) {
      if (found.length > 0 && found.length + group.length > most) return { rows: found, next: from as C.RowKnown };
      found.push(...group.map(({ row }) => ({ row, known })));
      from = known;
    }
    from = last;
    if (found.length >= most) {
      const more = state.one(
        sql`SELECT 1 AS held FROM ${ROW} WHERE data = ${data} AND known > ${from} AND into_row IS NULL AND frozen = 0 LIMIT 1`,
      );
      return { rows: found, next: more === null ? null : (from as C.RowKnown) };
    }
  }
  return { rows: found, next: null };
};
/** The rows of which any version held meets a filter. */
async function meetingOf(state: State, rows: readonly RowRow[], filter: C.RowFilter): Promise<readonly RowRow[]> {
  if (asksNothing(filter)) return rows;
  const says = saysOf(
    state,
    rows.map(({ n }) => n),
  );
  const textsIn = (row: RowRow) => (says.get(row.n) ?? []).flatMap(({ text }) => (text === null ? [] : [text]));
  const cells = await cellsOf(state, textsAt(state, rows.flatMap(textsIn)).values());
  return rows.filter((row) =>
    textsIn(row).some((text) => {
      const read = cells.get(text) ?? null;
      return read !== null && meets(filter, read) === true;
    }),
  );
}

// ---- a stretch set against what is held ----

/** What a file is found to say of a row held; or, `unkept`, that it has it otherwise, which `keepRows` says once that
 *  is kept. */
type Item = {
  readonly row: RowRow;
  readonly did: Say["did"];
  readonly text: number | null;
  /** That it says no more than how the row stood, so that it is written only of a reading every member may know. */
  readonly ifOpen: boolean;
};
/** What an address held is told by a later view of the profiles: the text, the cell of it, and what is told. */
type Fill = { readonly text: number; readonly cell: number; readonly address: string; readonly view: string };
type Plan = {
  readonly read: C.RegisterRead;
  readonly file: C.FileToPlace;
  readonly upTo: C.RowKnown | null;
  readonly isFirst: boolean;
  readonly mark: number;
  readonly isStale: boolean;
  readonly items: readonly Item[];
  readonly fills: readonly Fill[];
  /** Rows that came in since this file's own were listed, some of which it may have. */
  readonly late: readonly RowRow[];
  /** What tells the rows of this stretch that came or were dropped. */
  readonly knowns: ReadonlySet<string>;
  readonly ready: Ready;
};
/** A row to be kept, as `keepRows` takes it back. */
export type ToKeep = {
  readonly row: C.RowId | null;
  readonly known: C.RowKnown;
  readonly line: number;
  readonly kept: C.RowKept;
};
export const toKeep = (keep: C.RowToKeep): ToKeep => JSON.parse(keep) as ToKeep;

/** The file a stretch is of, as it is held or would be, by a number that no file has: and where the files of its data
 *  stand with it, whether or not anything goes by it. */
const NOT_YET = Number.MAX_SAFE_INTEGER;
export function asPlaced(state: State, data: number | null, held: FileRow | null, file: C.FileToPlace) {
  const itself = held ?? { n: NOT_YET, dated: file.dated, datedBy: null, from: file.from };
  const world: World = data === null ? new Map() : worldOf(state, data);
  return { n: itself.n, after: placedWith(state, data, world, itself) };
}
export const setAgainstHeld: typeof C.setAgainstHeld = async (registers, _ctx, stretch) => {
  const state = State.of(registers);
  const { read, file, after, upTo } = stretch;
  const { register } = read;
  const { part } = file.data;
  const mark = markOf(state, register, part);
  const data = dataHeld(state, register, file.data);
  const held = fileHeld(state, register, part, file.from);
  const placed = asPlaced(state, data, held, file);
  const place = placed.after.get(placed.n) ?? null;

  const came = notBarred(state, register, part, stretch.came);
  const cells = new Map(stretch.came.map((one) => [one, cellsKept(one.kept)]));
  const knownsCome = [...stretch.came.map(({ known }) => known), ...stretch.dropped];
  const knowns = [...knownsCome, ...stretch.covered.map(({ known }) => known)];
  const all = data === null ? [] : rowsKnown(state, data, knowns).filter((row) => row.into === null && !row.frozen);
  const late = data === null || upTo !== null || place === null ? [] : latecomers(state, data, file.listed);
  const ready = await readied(state, unique([...all, ...late]), data === null ? [] : [data]);
  const lateTexts = late.flatMap(({ n }) =>
    (ready.says.get(n) ?? []).flatMap(({ text }) => ready.texts.get(text ?? -1) ?? []),
  );
  const lateCells = lateTexts.length === 0 ? [] : await cellsOf(state, lateTexts);
  const same = await sameness(state, ready, cells);
  const alike = alikeIn(ready.texts);

  const counts = { added: 0, changed: 0, gone: 0, notFound: 0, held: 0, behind: 0, passedOver: came.passedOver };
  const items: Item[] = [];
  const fills: Fill[] = [];
  const keep: ToKeep[] = [];
  const covered = new Set(stretch.covered.map(({ row }) => row));
  const cameBy = grouped(came.taken, ({ known }) => known);
  const isTaken = new Set(came.taken);
  const barredBy = grouped(
    stretch.came.filter((one) => !isTaken.has(one)),
    ({ known }) => known,
  );
  const allBy = grouped(stretch.came, ({ known }) => known);
  const droppedBy = grouped(stretch.dropped, (known) => known);
  const heldBy = grouped(all, ({ known }) => known);

  /** What the files said of a row as this one meets it: this one's own word, where it was read before; what stood just
   *  before it; what the next to speak says; and what is shown. */
  const metAt = (row: RowRow) => {
    const says = ready.says.get(row.n) ?? [];
    const own = says.find((say) => say.file === placed.n && say.did !== "unkept") ?? null;
    const isUnkept = says.some((say) => say.file === placed.n && say.did === "unkept");
    const history = historyOf(says, placed.after, alike);
    if (place === null) {
      const latest = history.runs[0]?.text ?? null;
      const before = { did: null, text: latest, standing: history.standing };
      return { own, isUnkept, before, next: null, beside: [], isLast: false } as const;
    }
    const before = until(says, placed.after, place);
    // Of a row that no file in order has, the texts that those out of order have.
    const beside = history.runs.every(({ order }) => order === "out_of_order")
      ? history.runs.map(({ text }) => text)
      : [];
    const later = [...placed.after]
      .filter(([, at]) => at !== null && at > place)
      .sort(([, a], [, b]) => (a ?? 0) - (b ?? 0));
    for (const [other] of later) {
      const said = says.find((say) => say.file === other && say.did !== "unkept");
      if (said !== undefined) return { own, isUnkept, before, next: said, beside, isLast: false } as const;
      if (spoke(state, ready, row, other))
        return { own, isUnkept, before, next: { ...before, file: other }, beside, isLast: false } as const;
    }
    return { own, isUnkept, before, next: null, beside, isLast: true } as const;
  };
  /** Whether nothing need be written for it to be told that this file found a row as it stood. */
  const isImplied = (row: RowRow): boolean => row.came < file.listed && covered.has(row.row);

  const pair = (row: RowRow, one: C.RowArrived, isBarred = false): void => {
    const { own, isUnkept, before, next, beside, isLast } = metAt(row);
    const reads = (text: number | null): boolean => text !== null && same(one, text);
    const say = (text: number | null, ifOpen = false): void => {
      items.push({ row, did: "reads", text, ifOpen });
      counts.held += 1;
    };
    const shown = [own?.text ?? null, before.text, next?.text ?? null, ...beside].find(reads) ?? null;
    if (shown !== null)
      fills.push(...fillsOf(there(cells.get(one), "its cells"), there(ready.texts.get(shown), "a text")));
    if (own !== null && own.did === "reads" && reads(own.text)) counts.held += 1;
    else if (reads(before.text) && (place === null || before.did === "reads")) {
      if (own === null && !isUnkept && place !== null && isImplied(row)) counts.held += 1;
      else say(before.text, own === null);
    } else if (reads(before.text)) say(before.text);
    else if (next !== null && next.did === "reads" && reads(next.text)) say(next.text);
    // It is held so beside the others already, which is kept no second time.
    else if (beside.some(reads))
      say(beside.find(reads) ?? null, own === null && before.did === null && row.standing === "stands");
    else if (isBarred) {
      // It reads otherwise, by what may not come in again: of that nothing is kept or said.
      if (own === null) items.push({ row, did: "unkept", text: null, ifOpen: false });
      counts.held += 1;
    } else {
      keep.push({ row: row.row, known: one.known, line: one.line, kept: one.kept });
      if (own === null) items.push({ row, did: "unkept", text: null, ifOpen: false });
      counts[isLast ? "changed" : "behind"] += 1;
    }
  };
  const missing = (row: RowRow, isTold: boolean): void => {
    const did = isTold ? "gone" : "not_found";
    const { own, isUnkept, before, isLast } = metAt(row);
    const isSame = own === null ? !isUnkept && place !== null && before.did === did : own.did === did;
    // Where the row stands as it stood, nothing moves by it: that is written only of a reading every member may know.
    const isAsItWas =
      own === null && (before.standing === null || standsAfter(before.standing, did) === before.standing);
    if (!isSame) items.push({ row, did, text: null, ifOpen: isAsItWas });
    const isMoved = !isSame && isLast && row.standing !== did && row.standing !== "gone";
    if (isMoved || (isLast && did === "gone" && row.standing === "not_found"))
      counts[isTold ? "gone" : "notFound"] += 1;
    else counts.held += 1;
  };

  for (const known of [...new Set(knowns)].sort()) {
    const rows = heldBy.get(known) ?? [];
    const taken = cameBy.get(known) ?? [];
    const left = new Set(taken);
    const unmet = new Set(rows);
    const matched = (row: RowRow, one: C.RowArrived): void => {
      unmet.delete(row);
      left.delete(one);
      pair(row, one);
    };
    // 1. Those that agree in all their cells: with what stood as the file was given, else with any version.
    for (const one of taken)
      for (const row of unmet) {
        const { own, before } = metAt(row);
        if (![own?.text ?? null, before.text].some((text) => text !== null && same(one, text))) continue;
        matched(row, one);
        break;
      }
    for (const one of [...left])
      for (const row of unmet)
        if ((ready.says.get(row.n) ?? []).some(({ text }) => text !== null && same(one, text))) {
          matched(row, one);
          break;
        }
    // 2. The one row of its key on either side.
    const stood = (allBy.get(known)?.length ?? 0) + (droppedBy.get(known)?.length ?? 0);
    const [one] = left;
    const [row] = unmet;
    if (read.key.length > 0 && stood === 1 && rows.length === 1 && one !== undefined && row !== undefined)
      matched(row, one);
    for (const other of left)
      if (other.wanted === true) {
        keep.push({ row: null, known: other.known, line: other.line, kept: other.kept });
        counts.added += 1;
      }
    // A row under a key that may not come in again is there all the same, so it isn't missed: one of another year may be
    // held under that key.
    const passed = new Set(barredBy.get(known) ?? []);
    for (const agrees of [true, false])
      for (const other of unmet) {
        if (!covered.has(other.row)) continue;
        const texts = (ready.says.get(other.n) ?? []).flatMap(({ text }) => (text === null ? [] : [text]));
        const itself = [...passed].find((one) => !agrees || texts.some((text) => same(one, text)));
        if (itself === undefined) continue;
        passed.delete(itself);
        unmet.delete(other);
        pair(other, itself, true);
      }
    // 3. What did not come, where this file speaks for it.
    for (const other of unmet)
      if (covered.has(other.row)) missing(other, file.speaks === "whole" && read.key.length > 0 && stood === 0);
  }
  const compared = {
    rows: counts,
    keep: keep.map((one) => JSON.stringify(one) as C.RowToKeep),
  } as unknown as C.StretchCompared;
  const plan: Plan = {
    read,
    file,
    upTo,
    isFirst: after === null,
    mark,
    // What a member settled the file to cover since is another data's; by `partStands` the reading learns of it.
    isStale: held !== null && held.data !== data,
    items,
    fills,
    late,
    knowns: new Set(knownsCome),
    ready: { ...ready, cells: new Map([...ready.cells, ...lateCells]) },
  };
  state.memo.set(compared, plan);
  return compared;
};

/** The rows that came, but for those a mark stands against, by the key in this part or by the cells in the register. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function notBarred<T extends { readonly known: string; readonly kept: C.RowKept }>(
  state: State,
  register: string,
  part: string,
  came: readonly T[],
): { readonly taken: readonly T[]; readonly passedOver: number } {
  const secret = isBarring(state, register) ? barKey(state, register) : null;
  if (secret === null) return { taken: came, passedOver: 0 };
  const bars = came.map(({ known, kept }) => {
    const cells = cellsKept(kept);
    return barsOf(secret, part, known, comparedOf(cells).stated, cells.older);
  });
  const standing = rowsIn(
    (statement) => state.rows(statement),
    bars.flat(),
    (list) => sql`SELECT bar FROM ${BAR} WHERE bar IN (SELECT value FROM json_each(${list}))`,
  );
  const stands = new Set(standing.map(({ bar }) => String(bar)));
  const taken = came.filter((_, at) => !(bars[at] as readonly string[]).some((bar) => stands.has(bar)));
  return { taken, passedOver: came.length - taken.length };
}
const latecomers = (state: State, data: number, listed: string): readonly RowRow[] =>
  state
    .rows(sql`SELECT * FROM ${ROW} WHERE data = ${data} AND came >= ${listed} AND into_row IS NULL AND frozen = 0`)
    .map(rowOf);
const unique = (rows: readonly RowRow[]): readonly RowRow[] => [...new Map(rows.map((row) => [row.n, row])).values()];

/** Whether a row that came reads as a text held. One kept by other columns than the register has now is compared by
 *  those both have, whose cells are read first where what came lacks one of them. */
async function sameness(state: State, ready: Ready, came: ReadonlyMap<C.RowArrived, Cells>) {
  const files = keptAt(
    state,
    [...ready.texts.values()].map(({ kept }) => kept),
  );
  const formsOf = new Map(
    [...files].map(([n, { columns }]) => [n, columns.map(({ heading }) => headingForm(heading))]),
  );
  const [first] = came.values();
  const compared = new Map<C.RowArrived, Compared>([...came].map(([one, itself]) => [one, comparedOf(itself)]));
  const digests = new Set([...ready.texts.values()].map(({ written }) => written));
  const isAnyBare = [...came].some(
    ([one, itself]) => hasBareNumber(itself) && !digests.has(there(compared.get(one), "its digests").written),
  );
  const needed = [...ready.texts.values()].filter(
    ({ kept }) =>
      isAnyBare || (first !== undefined && (formsOf.get(kept) ?? []).some((form) => !first.by.includes(form))),
  );
  const cells = needed.length === 0 ? new Map() : await cellsOf(state, needed);
  return (one: C.RowArrived, text: number): boolean => {
    const held = there(ready.texts.get(text), "a text");
    const itself = there(came.get(one), "its cells");
    const forms = formsOf.get(held.kept) ?? [];
    const written = cells.get(text) as readonly { readonly written: string }[] | null | undefined;
    const isSame = forms.join("\n") === itself.by.join("\n");
    const alike = isSame ? isAlike(there(compared.get(one), "its digests"), held) : isAlikeBy(itself, held, forms);
    if (alike === true) return true;
    if (alike === false)
      return (
        itself.view === held.view &&
        written != null &&
        forms.every((form, at) => {
          const [was, now] = [written[at]?.written, itself.cells[itself.by.indexOf(form)] ?? ""];
          return was === now || mayBeLeftOut(was, now);
        })
      );
    const addressed = new Set(itself.at.map(([cell]) => itself.by[cell]));
    return forms.every((form, at) => {
      const other = itself.by.indexOf(form);
      const was = written?.[at]?.written;
      const now = itself.cells[other] ?? "";
      return other === -1 || addressed.has(form) || now === was || mayBeLeftOut(was, now);
    });
  };
}

/** What a later view tells of the addresses of a row held, where it isn't what is told already. */
function fillsOf(came: Cells, held: { readonly n: number } & Compared): readonly Fill[] {
  if (came.view === held.view || comparedOf(came).written === held.written) return [];
  return came.at.map(([cell, , address]) => ({ text: held.n, cell, address: jsonOf(address), view: came.view }));
}

// ---- what a stretch came to, marked ----

const NOTHING: C.RowFilter = {
  names: null,
  organizations: null,
  identifiers: null,
  amount: null,
  days: null,
  places: null,
  entryKinds: null,
};

export const markRows: typeof C.markRows = (registers, open, ctx, reading, compared) => {
  const state = State.of(registers);
  const plan = state.memo.get(compared as object) as Plan | undefined;
  if (plan === undefined) throw new TypeError("registers: the stretch was not compared in this call");
  const { read, file, ready } = plan;
  const { register } = read;
  const { part } = file.data;
  const now = registerRead(state.given.list, register);
  if (plan.isStale || markOf(state, register, part) !== plan.mark || !now.ok || now.value.stamp !== read.stamp)
    return refuse("compared_stale");
  const tx = joinTransaction(open, state.given.store);
  const at = state.instant();
  const wasHeld = fileHeld(state, register, part, file.from) !== null;
  const n = noteFile(state, tx, register, file);
  const { data } = there(fileAt(state, n), "the file");
  runIn(tx, sql`UPDATE ${DATA} SET keyed = ${keyText(read.key)} WHERE data = ${data} AND keyed IS NULL`);
  // No row is held of data that nothing goes by, so none is known there by another key.
  runIn(tx, sql`UPDATE ${DATA_ALONE} SET keyed = ${keyText(read.key)} WHERE data = ${data}`);
  const { isOpen, isEvery, filter } = notePass(state, tx, reading, plan, n, data, compared.keep.length);

  const items = plan.items.filter(({ ifOpen }) => isOpen || !ifOpen);
  const isKeyed = read.key.length > 0;
  if (isOpen && plan.upTo === null && plan.late.length > 0) {
    const isWhole = file.speaks === "whole" && isKeyed && asksNothing(filter);
    const world = placedWith(state, data, worldOf(state, data), there(fileAt(state, n), "the file"));
    const passes = passesOf(state, data).get(n) ?? [];
    // Of a key that the file has on another row it can't tell that this one is gone; `keepRows` says so of one it adds.
    const met = isWhole
      ? keysMet(
          state,
          data,
          n,
          plan.late.map(({ known }) => known),
          world,
          passes,
        )
      : null;
    const paired = new Set(plan.items.map(({ row }) => row.n));
    for (const row of plan.late) {
      const says = ready.says.get(row.n) ?? [];
      const pass = {
        file: n,
        sha: file.from.sha256,
        reading,
        data,
        open: true,
        speaks: file.speaks,
        every: isEvery,
        keyed: isKeyed,
        listed: file.listed,
        upto: ENDED,
        owed: 0,
      };
      if (paired.has(row.n) || says.some((say) => say.file === n) || !covers(state, ready, row.n, pass)) continue;
      const isGone = met !== null && !met.has(row.known) && !plan.knowns.has(row.known);
      items.push({ row, did: isGone ? "gone" : "not_found", text: null, ifOpen: true });
    }
  }
  const counts = isOpen || items.some(({ did }) => did !== "unkept");
  const { before, after, changed } = counts
    ? takePlace(state, tx, register, part, n)
    : { before: worldOf(state, data), after: worldOf(state, data), changed: [] };
  // One that a hidden project's reading noted is judged again as something goes by it, by the files held then.
  if (!wasHeld || (after.has(n) && !before.has(n)))
    judgeLesser(state, tx, n, placedWith(state, data, after, there(fileAt(state, n), "the file")));

  const m: Moving = { state, tx, ctx, register, at, source: true, ready, modified: new Set() };
  for (const { row, did, text } of items) {
    if (did === "unkept") {
      writeSay(m, row.n, { file: n, did, text });
      continue;
    }
    const isBehind = plan.late.includes(row);
    const mine = after.get(n) ?? null;
    if (isBehind && mine === null) continue;
    const told = restate(m, row, {
      before,
      after,
      changed,
      finding: { file: n, did, text, isOpen: true },
      isNew: isBehind,
    });
    for (const one of told) if (one !== "changed") noteFound(tx, reading, one, row.n, row.shown, null);
  }
  if (isOpen) for (const fill of plan.fills) writeFill(tx, fill, at);
  if (changed.length > 0)
    displace(state, tx, { register, part, data, before, changed, done: items.map(({ row }) => row.row) });
  if (counts && items.length > 0) noteChanged(tx, register, at);
  if (items.length > 0 || !wasHeld || before !== after) bump(tx, register, part);
  return accept(true);
};

/** Notes the reading of a file, or that it went on; by what it was asked, and whether every member could see that import
 *  as its first rows were marked, is asked once. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function notePass(
  state: State,
  tx: Moving["tx"],
  reading: C.ReadingId,
  { read, file, upTo, isFirst }: Plan,
  n: number,
  data: number,
  owed: number,
) {
  const asked = state.askedOf(reading, file.from.sha256);
  const filter = asked?.filter ?? NOTHING;
  const isEvery = asked !== null && asksNothing(filter);
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${PASS} (file, reading, data, open, speaks, every, keyed, listed, upto, owed) VALUES (${n}, ${reading}, ${data}, ${asked?.open === true ? 1 : 0}, ${file.speaks}, ${isEvery ? 1 : 0}, ${read.key.length > 0 ? 1 : 0}, ${file.listed}, ${upTo ?? ENDED}, ${owed})
      ON CONFLICT (file, reading) DO UPDATE SET data = excluded.data, speaks = excluded.speaks, listed = excluded.listed, upto = excluded.upto, owed = ${isFirst ? 0 : 1} * owed + excluded.owed RETURNING open`,
  );
  return { isOpen: Number(row?.open) === 1, isEvery, filter };
}

/** Gives a file its place among those by which something goes, and answers where they stood and stand, and which others
 *  lost or gained a place by it. */
export function takePlace(state: State, tx: Moving["tx"], register: string, part: string, n: number) {
  const file = there(fileAt(state, n), "the file");
  const { data } = file;
  const before = worldOf(state, data);
  if (before.has(n)) return { data, before, after: before, changed: [] };
  const after = placedWith(state, data, before, file);
  fileCounts(tx, file);
  writePlaces(tx, before, after);
  bump(tx, register, part);
  return { data, before, after, changed: displaced(before, after) };
}
/** Leaves the rows of files that lost or gained a place to be moved, but for those moved here. */
export function displace(
  state: State,
  tx: Moving["tx"],
  of: {
    readonly register: string;
    readonly part: string;
    readonly data: number;
    readonly before: World;
    readonly changed: readonly number[];
    readonly done: readonly string[];
  },
): void {
  const { register, part, data, before, changed, done } = of;
  leaveMoves(state, tx, register, part, {
    job: "files",
    stood: [[data, [...before]]],
    changed,
    moved: null,
    source: true,
    done,
  });
}
export const noteFound = (
  tx: Moving["tx"],
  reading: string,
  did: C.RowMoved["did"] | "added" | "behind",
  row: number,
  before: number | null,
  text: number | null,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${FOUND} (reading, did, row, before, text) VALUES (${reading}, ${did}, ${row}, ${before}, ${text}) ON CONFLICT (reading, did, row) DO NOTHING`,
  );
const writeFill = (tx: Moving["tx"], { text, cell, address, view }: Fill, at: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${FILLED} (text, cell, address, since, view) VALUES (${text}, ${cell}, ${address}, ${at}, ${view}) ON CONFLICT (text, cell) DO UPDATE SET address = excluded.address, since = excluded.since, view = excluded.view WHERE excluded.address <> address`,
  );
