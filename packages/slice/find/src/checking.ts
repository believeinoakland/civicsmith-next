// The operator's check of the index against what the record and acquisition hold, and its making again.
import { type UnitsPosition, unitsHeld } from "@civicsmith/intake-acquisition";
import { dimensions } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { projectedBundle } from "@civicsmith/kernel-record";
import { type Row, type SqlValue, sql } from "@civicsmith/kernel-store";
import type { FindPosition, IndexFault, PositionMalformed } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type Made, opened, sealed } from "./positions.ts";
import { documentWords, happenedIn, itemKept, makeAgain, ordersOf, recordPlaces } from "./projecting.ts";
import { CORPUS, documentFrom, documentsHeld, isDocumentId, itemHeld, type PlaceName, placeOf } from "./reading.ts";
import type { FindState } from "./state.ts";
import { DOCUMENT, DOCUMENT_WORDS, ITEM, ITEM_WORDS, UNIT, UNIT_WORDS } from "./tables.ts";
import { unitKept, unitWords } from "./text-index.ts";
import { HITS_MAX, idOf, isSet, limitOf, textOrNull, written } from "./values.ts";

type Fault = { readonly id: Id<string>; readonly fault: IndexFault };

/** Where a check is: in the index's documents or items, after an id; or in what a place of the record holds, after a
 *  position of its feed. */
type Place =
  | { readonly in: "documents" | "items"; readonly after: string }
  | { readonly in: "place"; readonly n: number; readonly at: string | null };
const START: Place = { in: "documents", after: "" };

/** Whether a row holds in each column named what it would be written with now. */
const isAsKept = (row: Row | undefined, now: Readonly<Record<string, SqlValue>>): boolean =>
  row !== undefined && Object.entries(now).every(([column, value]) => row[column] === value);

/** Whether a document's text in the index is all that acquisition holds of its current reading, each unit as it was
 *  given and word for word. */
function textDiffers(state: FindState, document: Id<string>, reading: string | null): boolean {
  let after: UnitsPosition | null = null;
  let n = 0;
  do {
    const held = unitsHeld(state.given.acquiring, document, after, 200);
    if (!held.ok) return n > 0 || reading !== null;
    if (held.value.reading !== reading) return true;
    const kept = new Map(
      state
        .rows(
          sql`SELECT u.*, w.words FROM ${UNIT} u JOIN ${UNIT_WORDS} w ON w.rowid = u.unit_no WHERE u.document = ${document} AND u.reading = ${reading} AND u.unit IN (SELECT value FROM json_each(${written(held.value.units.map(({ unit }) => unit))}))`,
        )
        .map((row) => [Number(row.unit), row]),
    );
    if (held.value.units.some((unit) => !isAsKept(kept.get(unit.unit), { ...unitKept(unit), ...unitWords(unit) })))
      return true;
    n += held.value.units.length;
    after = held.value.next;
  } while (after !== null);
  const [counted] = state.rows(sql`SELECT COUNT(*) AS n FROM ${UNIT} WHERE document = ${document}`);
  return Number(counted?.n ?? 0) !== n;
}

function documentFaults(
  state: FindState,
  after: string,
  limit: number,
): { readonly faults: readonly Fault[]; readonly ids: readonly string[] } {
  const rows = state.rows(sql`SELECT * FROM ${DOCUMENT} WHERE document > ${after} ORDER BY document LIMIT ${limit}`);
  const ids = rows.map(({ document }) => idOf(document));
  const held = documentsHeld(state, ids);
  const words = new Map(
    state
      .rows(
        sql`SELECT w.* FROM ${DOCUMENT} d JOIN ${DOCUMENT_WORDS} w ON w.rowid = d.document_no WHERE d.document IN (SELECT value FROM json_each(${written(ids)}))`,
      )
      .map((row) => [String(row.document), row]),
  );
  const faults = rows.flatMap((row, n): Fault[] => {
    const [id, now] = [idOf(row.document), held[n] ?? null];
    if (now === null) return [{ id, fault: "orphan" }];
    const isSame =
      isSet(row.told) &&
      isSet(row.judged) &&
      written(documentFrom(row)) === written(now) &&
      isAsKept(row, ordersOf(now)) &&
      isAsKept(words.get(id), documentWords(now)) &&
      !textDiffers(state, id, textOrNull(row.reading));
    return isSame ? [] : [{ id, fault: "differs" }];
  });
  return { faults, ids };
}

function itemFaults(
  state: FindState,
  after: string,
  limit: number,
): { readonly faults: readonly Fault[]; readonly ids: readonly string[] } {
  const rows = state.rows(sql`SELECT * FROM ${ITEM} WHERE item > ${after} ORDER BY item LIMIT ${limit}`);
  const words = new Map(
    state
      .rows(
        sql`SELECT i.item, w.words FROM ${ITEM} i JOIN ${ITEM_WORDS} w ON w.rowid = i.item_no WHERE i.item IN (SELECT value FROM json_each(${written(rows.map(({ item }) => item))}))`,
      )
      .map((row) => [String(row.item), String(row.words)]),
  );
  const faults = rows.flatMap((row): Fault[] => {
    const id = idOf(row.item);
    const now = itemHeld(state, String(row.place), id);
    if (now === null) return [{ id, fault: "orphan" }];
    const kept = { ...row, words: words.get(id) ?? null };
    return isAsKept(kept, itemKept(now)) ? [] : [{ id, fault: "differs" }];
  });
  return { faults, ids: rows.map(({ item }) => String(item)) };
}

/** Which of the bundles made at a page of a place's feed the record holds and the index does not. */
function lackingIn(
  state: FindState,
  place: PlaceName,
  ids: readonly Id<string>[],
): { readonly faults: readonly Fault[]; readonly checked: number } {
  const known = new Set(
    state
      .rows(
        sql`SELECT document AS id FROM ${DOCUMENT} WHERE told = 1 AND document IN (SELECT value FROM json_each(${written(ids)})) UNION SELECT item FROM ${ITEM} WHERE item IN (SELECT value FROM json_each(${written(ids)}))`,
      )
      .map(({ id }) => String(id)),
  );
  const answered = new Set<string>(dimensions(state.given.dimensions).flatMap(({ recordTypes }) => recordTypes));
  const faults: Fault[] = [];
  let checked = 0;
  for (const id of ids) {
    if (known.has(id)) continue;
    const held = projectedBundle(state.given.projector, placeOf(place), id);
    if (!held.ok) continue;
    const { type } = held.value;
    if (place === CORPUS && isDocumentId(id)) faults.push({ id, fault: "missing" });
    else if (!state.texts.has(type)) {
      if (answered.has(type)) continue;
      faults.push({ id, fault: "type_undeclared" });
    } else if (itemHeld(state, place, id) !== null) faults.push({ id, fault: "missing" });
    checked += 1;
  }
  return { faults, checked };
}

type Checked = {
  readonly faults: readonly Fault[];
  readonly checked: number;
  readonly next: FindPosition | null;
  readonly limit: number;
};

// canon:88715r — The index is maintained in the same write that changes what it indexes
export function checked(
  state: FindState,
  ctx: CallContext,
  { after, limit: given }: { readonly after: string | null; readonly limit: number },
): Outcome<Checked, PositionMalformed> {
  const made: Made = { read: "check_index", caller: ctx.caller, ask: null };
  const from = after === null ? START : opened<Place>(state.secret(), made, after);
  if (from === null) return refuse("position_malformed");
  const limit = limitOf(given, HITS_MAX);
  const { faults, checked: n, next } = step(state, from, limit);
  return accept({
    faults,
    checked: n,
    next: next === null ? null : sealed(state.secret(), made, next as unknown as JsonValue),
    limit,
  });
}

function step(
  state: FindState,
  from: Place,
  limit: number,
): Omit<Checked, "next" | "limit"> & { readonly next: Place | null } {
  if (from.in !== "place") {
    const { faults, ids } = (from.in === "documents" ? documentFaults : itemFaults)(state, from.after, limit);
    const last = ids.at(-1);
    const next: Place =
      last !== undefined && ids.length === limit
        ? { in: from.in, after: last }
        : from.in === "documents"
          ? { in: "items", after: "" }
          : { in: "place", n: 0, at: null };
    return { faults, checked: ids.length, next };
  }
  const place = recordPlaces(state)[from.n];
  if (place === undefined) return { faults: [], checked: 0, next: null };
  const page = happenedIn(state, place, from.at, limit);
  const lacking = lackingIn(
    state,
    place,
    [...page.changed].flatMap(([id, { isNew }]) => (isNew ? [id] : [])),
  );
  const isLast = from.n + 1 >= recordPlaces(state).length;
  const next: Place | null =
    page.next !== null ? { ...from, at: page.next } : isLast ? null : { in: "place", n: from.n + 1, at: null };
  return { ...lacking, next };
}

// canon:4nrjbb — Every piece of data is marked authoritative or derived
export async function remake(state: FindState, ctx: CallContext): Promise<Outcome<{ readonly remaking: true }, never>> {
  state.write(ctx, (tx) => makeAgain(state, tx));
  await state.arm();
  return accept({ remaking: true });
}
