// What is offered to the package that computes: a table, a set or a draw whole; what is told of one without its rows;
// what superseded a table; and a proposal of a table taken up in one transaction with the proposal's own mark.
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DocumentId } from "@civicsmith/substrate-entities";
import type {
  CountedFacts,
  CountedRef,
  Datasets,
  DrawKey,
  DrawWhole,
  FrozenSet,
  SetKey,
  SetUnknown,
  SupersessionId,
  TableKey,
  TableTaking,
  TableUnknown,
  TableWhole,
} from "../contract.ts";
import {
  isSupersessionSeen,
  isTableKept,
  rowsOf,
  supersessionsIn,
  tableGrade,
  tableOf,
  tableRow,
  takeUpRun,
} from "./datasets.ts";
import { accountOf, drawRow, sampleOf, setRow, standingsOf, UNDETERMINED_CAPTURE } from "./drawing.ts";
import { accept, refuse } from "./outcome.ts";
import { drawOf, setOf } from "./sets.ts";
import { text } from "./shapes.ts";
import { DatasetsState } from "./state.ts";

export function tableWhole(datasets: Datasets, ctx: CallContext, table: TableKey): Outcome<TableWhole, TableUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = tableRow(state, ctx, table);
  if (row === null) return refuse("table_unknown");
  const kept = isTableKept(state, ctx, table) ? { membersOnly: true as const } : {};
  return accept({ table: tableOf(state, ctx, row), rows: () => rowsOf(state, table), ...kept });
}

export function setWhole(datasets: Datasets, ctx: CallContext, set: SetKey): Outcome<FrozenSet, SetUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = setRow(state, ctx, set);
  return row === null ? refuse("set_unknown") : accept(setOf(state, ctx, row));
}

// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export function drawWhole(datasets: Datasets, ctx: CallContext, draw: DrawKey): Outcome<DrawWhole, SetUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = drawRow(state, ctx, draw);
  if (row === null) return refuse("set_unknown");
  const drawn = drawOf(state, ctx, row);
  return accept({ draw: drawn, standings: drawn.question === null ? null : standingsOf(state, draw, drawn.sample) });
}

/** What is told of a set, or of a draw that says nothing by its visits: its key, and no grade. */
const ungraded = (key: string): CountedFacts => ({
  fingerprint: key as Sha256Hex,
  grade: UNDETERMINED_CAPTURE,
  why: "no_capture",
  document: null,
});

// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
export function countedOf(
  datasets: Datasets,
  ctx: CallContext,
  counted: CountedRef,
): Outcome<CountedFacts, TableUnknown | SetUnknown> {
  const state = DatasetsState.of(datasets).serve();
  if ("table" in counted) {
    const row = tableRow(state, ctx, counted.table);
    if (row === null) return refuse("table_unknown");
    const document = row.document === null ? null : (text(row.document) as DocumentId);
    return accept({ fingerprint: text(row.key) as Sha256Hex, ...tableGrade(row), document });
  }
  if ("set" in counted)
    return setRow(state, ctx, counted.set) === null ? refuse("set_unknown") : accept(ungraded(counted.set));
  const row = drawRow(state, ctx, counted.draw);
  if (row === null) return refuse("set_unknown");
  if (row.question === null) return accept(ungraded(counted.draw));
  const standings = standingsOf(state, counted.draw, sampleOf(state, row));
  const fingerprint = sha256(canonicalJson(standings.map(({ item, standing }): JsonValue => [item, standing])));
  const account = accountOf(state, counted.draw, () => true);
  return accept(
    account === null
      ? { ...ungraded(counted.draw), fingerprint }
      : { fingerprint, grade: account, why: "testimony", document: null },
  );
}

export const supersessionsOf = (datasets: Datasets, ctx: CallContext, table: TableKey): readonly SupersessionId[] =>
  supersessionsIn(DatasetsState.of(datasets).serve(), ctx, table);

export const supersessionSeen = (datasets: Datasets, ctx: CallContext, supersession: SupersessionId): boolean =>
  isSupersessionSeen(DatasetsState.of(datasets).serve(), ctx, supersession);

export const takeUpTable = <C extends string>(datasets: Datasets, ctx: CallContext, taking: TableTaking<C>) =>
  takeUpRun(DatasetsState.of(datasets).serve(), ctx, taking);
