// How a search's ask is answered over records already read under the call's sight: each condition judged in three ways,
// as holding, not holding or undetermined; the records in their order, a page at a time from an opaque position; and the
// bound on one look, which counts only records the call may see.
import { isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type FieldCondition, wordsMatch } from "@civicsmith/found-query";
import type {
  CountAsk,
  FindAsk,
  FindCount,
  FindCursor,
  FindField,
  FindItem,
  FindPage,
} from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { accept, refuse } from "./outcome.ts";

/** The most records the call may see that one look goes through. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const LOOK_MAX = 1000;

/** What a record holds in a field: a value, `null` where it holds none, or `undefined` where what it holds is
 *  undetermined. */
export type FieldValue = string | number | null | undefined;

/** Whether something holds: yes, no, or `null` for undetermined. */
export type Holds = boolean | null;

/** A record read under the call's sight: what it answers, less what depends on the ask; its fields; the words it shows;
 *  and whether it holds within the inclusive local days given. */
export type Found = {
  readonly item: Omit<FindItem, "undeterminedAt" | "undetermined">;
  readonly fields: Readonly<Record<string, FieldValue>>;
  readonly texts: readonly string[];
  readonly within: (from: string, to: string) => Holds;
};

/** The records to look through: their ids in order, after one where given; and one read, `null` where the call may not
 *  see it. */
export type Records = {
  readonly ids: (after: string | null) => Iterable<string>;
  readonly read: (id: string) => Found | null;
};

/** How an instant held stands to the day or the instant asked, a day compared by whole local days. */
function dateOrder(held: string, asked: string, zone: string): number {
  // Civil time reads an instant to the second; one held finer falls in the second it is written with.
  const second = held.replace(/\.\d+Z$/, "Z");
  const at = isCalendarDate(asked) ? localDay(second, zone) : second;
  if (typeof at !== "string") throw new TypeError("a date held is no instant");
  return at < asked ? -1 : at > asked ? 1 : 0;
}

/** Whether a field's value meets a condition; an undetermined one meets only the asking for undetermined. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function meets(field: FindField, held: FieldValue, condition: FieldCondition, zone: string): Holds {
  if (held === undefined) return condition.is === "=" && condition.value === "undetermined" ? true : null;
  if (held === null) return false;
  const order = (asked: string | number): number =>
    field.holds === "date" ? dateOrder(String(held), String(asked), zone) : held < asked ? -1 : held > asked ? 1 : 0;
  switch (condition.is) {
    case "present":
      return true;
    case "matching":
      return wordsMatch(condition.match, [String(held)]);
    case "between":
      return order(condition.from) >= 0 && order(condition.to) <= 0;
    case "=":
      return order(condition.value) === 0;
    case "<":
      return order(condition.value) < 0;
    case "<=":
      return order(condition.value) <= 0;
    case ">":
      return order(condition.value) > 0;
    case ">=":
      return order(condition.value) >= 0;
  }
}

/** The record as answered where everything asked holds or is undetermined, marked with what is; `null` where any of it
 *  does not hold. */
function judged(found: Found, ask: CountAsk, fields: readonly FindField[], zone: string): FindItem | null {
  const { item } = found;
  if (ask.types !== null && !ask.types.includes(item.type)) return null;
  if (ask.entities !== null && !ask.entities.some((entity) => item.concerns.includes(entity))) return null;
  if (ask.documents !== null && !item.cites.some((cite) => ask.documents?.includes(cite.document))) return null;
  if (ask.terms !== null && !wordsMatch(ask.terms, found.texts)) return null;
  const within = ask.on === null ? true : found.within(ask.on.from, ask.on.to);
  if (within === false) return null;
  const undetermined = new Set<string>();
  for (const condition of ask.fields) {
    const field = fields.find((one) => one.name === condition.field);
    const holds = field === undefined ? false : meets(field, found.fields[field.name], condition, zone);
    if (holds === false) return null;
    if (holds === null) undetermined.add(condition.field);
  }
  return { ...item, undeterminedAt: within === null, undetermined: [...undetermined] };
}

// ---- positions ----

/** Where a page ended: the value its last record is ordered by, where an order was asked, and its id. */
type Position = { readonly key: string | number | null; readonly id: string };

const cursorOf = (at: Position): FindCursor => encodeURIComponent(JSON.stringify([at.key, at.id])) as FindCursor;

/** A position this package made, read back, or `null` where it is none. */
function positionOf(cursor: string): Position | null {
  try {
    const read: unknown = JSON.parse(decodeURIComponent(cursor));
    if (!Array.isArray(read) || read.length !== 2 || typeof read[1] !== "string") return null;
    const key: unknown = read[0];
    return key === null || typeof key === "string" || typeof key === "number" ? { key, id: read[1] } : null;
  } catch {
    return null;
  }
}

/** The order asked, a record with nothing to order it by last either way, and always ending with the id. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every listed field can be sorted on
function ordered(a: Position, b: Position, descending: boolean): number {
  if (a.key !== b.key) {
    if (a.key === null) return 1;
    if (b.key === null) return -1;
    return a.key < b.key === descending ? 1 : -1;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

// ---- the answers ----

/** Goes through the records after a position, giving each the call may see with its answer, and says whether the bound
 *  cut the look short: only where one more the call may see was there to look at. */
function* look(
  records: Records,
  after: string | null,
  judge: (found: Found) => FindItem | null,
): Generator<{ readonly found: Found; readonly item: FindItem | null }, boolean> {
  let looked = 0;
  for (const id of records.ids(after)) {
    const found = records.read(id);
    if (found === null) continue;
    if (looked === LOOK_MAX) return true;
    looked++;
    yield { found, item: judge(found) };
  }
  return false;
}

/** One page of a search's answer, by id, each page looking on from the last; or in the order asked, over the first
 *  records one look goes through. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function searchPage(
  records: Records,
  ask: FindAsk,
  fields: readonly FindField[],
  zone: string,
): Outcome<FindPage, ForeignCode> {
  const after = ask.after === null ? null : positionOf(ask.after);
  if (ask.after !== null && after === null) return refuse("position_malformed" as ForeignCode);
  const { order } = ask;
  const looking = look(records, order === null ? (after?.id ?? null) : null, (found) =>
    judged(found, ask, fields, zone),
  );
  const matched: { readonly at: Position; readonly item: FindItem }[] = [];
  let last: string | null = null;
  let step = looking.next();
  for (; step.done !== true; step = looking.next()) {
    const { found, item } = step.value;
    last = found.item.record;
    if (item === null) continue;
    const at = { key: order === null ? null : (found.fields[order.field] ?? null), id: item.record as string };
    if (order === null && matched.length === ask.limit)
      return accept({ items: matched.map((one) => one.item), next: nextAfter(matched), scanned: "whole" });
    if (order === null || after === null || ordered(at, after, order.descending) > 0) matched.push({ at, item });
  }
  const scanned = step.value ? ("bounded" as const) : ("whole" as const);
  if (order === null)
    return accept({
      items: matched.map((one) => one.item),
      next: step.value && last !== null ? cursorOf({ key: null, id: last }) : null,
      scanned,
    });
  matched.sort((a, b) => ordered(a.at, b.at, order.descending));
  const page = matched.slice(0, ask.limit);
  return accept({
    items: page.map((one) => one.item),
    next: matched.length > ask.limit ? nextAfter(page) : null,
    scanned,
  });
}

const nextAfter = (page: readonly { readonly at: Position }[]): FindCursor | null => {
  const last = page.at(-1);
  return last === undefined ? null : cursorOf(last.at);
};

/** How many records match, those undetermined in what was asked counted apart. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function searchCount(
  records: Records,
  ask: CountAsk,
  fields: readonly FindField[],
  zone: string,
): Outcome<FindCount, ForeignCode> {
  const looking = look(records, null, (found) => judged(found, ask, fields, zone));
  let n = 0;
  let undetermined = 0;
  let step = looking.next();
  for (; step.done !== true; step = looking.next()) {
    const { item } = step.value;
    if (item === null) continue;
    if (item.undeterminedAt || item.undetermined.length > 0) undetermined++;
    else n++;
  }
  return accept({ n, undetermined, bounded: step.value });
}
