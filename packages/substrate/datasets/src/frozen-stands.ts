// What is asked of a frozen table of acts as a whole: whether it would read the same if it were frozen again now, and
// what its rows are of, for the packages that count over it.
import { type Outcome, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { OBLIGATION_ID, type ObligationId } from "@civicsmith/substrate-obligations";
import { linesConcerning } from "@civicsmith/substrate-organisations";
import type { EventId } from "@civicsmith/substrate-time";
import type { ActsOfTable, Column, Datasets, TableKey, TableUnknown } from "../contract.ts";
import { bytesOf } from "./acts-table.ts";
import { frozenOf, isTableKept, rowsOf, tableRow, usesOf } from "./datasets.ts";
import { parseFrozenStands } from "./declare.ts";
import { composeOccurrences } from "./occurrence-acts.ts";
import { accept, refuse } from "./outcome.ts";
import { json, shaKey, text } from "./shapes.ts";
import { DatasetsState } from "./state.ts";
import { composeUses } from "./uses.ts";

/** The columns by which acts can be alike. */
const ALIKE = ["act", "provision", "decider", "subject", "subject_class", "relationship", "month", "year"];

/** Works the same asking out again for the call, and holds it against the table, writing nothing. */
export async function frozenStandsRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly now: "same" | "differ" | "untold" },
    "arguments_malformed" | "table_unknown" | "not_a_session",
    OffendingItems
  >
> {
  const args = parseFrozenStands(given);
  if (!args.ok) return args;
  const key = shaKey(args.value.table);
  const row = key === null ? null : tableRow(state, ctx, key);
  const frozen = row === null ? null : frozenOf(row);
  if (key === null || row === null || frozen === null) return refuse("table_unknown");
  if (isTableKept(state, ctx, key)) return refuse("not_a_session");
  const focus = row.focus === null ? null : text(row.focus);
  const composed =
    frozen.of === "uses" ? composeUses(state, ctx, frozen, focus) : await composeOccurrences(state, ctx, frozen, focus);
  // The wait may have taken the table along.
  if (tableRow(state, ctx, key) === null) return refuse("table_unknown");
  if (!composed.ok) return accept({ now: "untold" });
  return accept({ now: sha256(bytesOf(state, composed.value).bytes) === key ? "same" : "differ" });
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function actsOfTable(datasets: Datasets, ctx: CallContext, table: TableKey): Outcome<ActsOfTable, TableUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = tableRow(state, ctx, table);
  const frozen = row === null ? null : frozenOf(row);
  if (row === null || frozen === null) return refuse("table_unknown");
  const columns = json<readonly Column[]>(row.columns);
  const { events, rests } = usesOf(state, row);
  // Of an act that uses several powers, any one may have told the call of it: the others aren't named here.
  const isPowerSeen = (id: string): id is ObligationId => parseId(OBLIGATION_ID, id).ok && state.sees(ctx, id);
  const names = (column: string): boolean => {
    if (column !== "subject" && column !== "decider") return false;
    const at = columns.findIndex(({ name }) => name === column);
    const ids = new Set(rowsOf(state, table).flatMap(({ cells }) => cells[at]?.split("; ") ?? []));
    return [...ids].some((id) => isPrivate(state, ctx, id as EntityId));
  };
  return accept({
    of: frozen.of,
    obligations: frozen.of === "occurrences" ? [frozen.obligation] : [...new Set(rests.flat(2).filter(isPowerSeen))],
    acts: events as readonly EventId[],
    columns: columns
      .filter(({ name }) => ALIKE.includes(name) && (name !== "subject_class" || frozen.classBy !== null))
      .map(({ name, ofPeople }) => ({
        column: name,
        called: name === "subject_class" && frozen.classBy?.by === "table" ? frozen.classBy.column : null,
        ofPeople: ofPeople === true,
        namesPersons: names(name),
      })),
  });
}

/** Whether it is a person of whom the call sees no office, seat or post held. */
function isPrivate(state: DatasetsState, ctx: CallContext, id: EntityId): boolean {
  const read = entityOf(state.entities, ctx, id);
  if (!read.ok || read.value.kind !== "person") return false;
  const held = linesConcerning(state.organisations, ctx, id, ["holds", "seat_on"], "from", null, 1);
  return !held.ok || held.value.lines.length === 0;
}
