// Holds and what is said of them, read from the tables, for every judge and every read: whole, whoever asks.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { ActionActId, ActionId, EntryId } from "@civicsmith/slice-action";
import type { FilingId, PressureKind } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { DEED, HOLD, PRESSURE } from "./tables.ts";
import { textOf } from "./values.ts";

/** Where what prompted a hold stands: a reply with its action, a filing with its case, or pressure recorded here. */
export type Origin =
  | { readonly entry: EntryId; readonly action: ActionId }
  | { readonly filing: FilingId; readonly case: Id<"CASE"> }
  | { readonly pressure: C.PressureId };
/** The one id by which a threat is known, wherever it came. */
export const idOf = (from: C.HoldFromAsked): string =>
  "entry" in from ? from.entry : "filing" in from ? from.filing : from.pressure;

type Done = { readonly act: ActionActId; readonly by: Actor; readonly at: Instant };
export type Notice = Done & { readonly on: string; readonly document: Id<string> | null };
export type HeldHold = {
  /** Its place among all, in the order placed. */
  readonly n: number;
  readonly hold: C.LitigationHoldId;
  readonly on: C.HoldOn;
  /** The project of what it is on, `null` for an action of none. */
  readonly project: Id<string> | null;
  readonly from: Origin | null;
  /** The document that a filing rested on when it prompted this. */
  readonly restedOn: Id<string> | null;
  readonly placed: Done;
  readonly released: Done | null;
  readonly notices: readonly Notice[];
};

const onOf = (row: Row): C.HoldOn => {
  const id = String(row.on_id);
  if (row.on_is === "action") return { action: id as ActionId };
  if (row.on_is === "entry") return { entry: id as EntryId, action: String(row.on_action) as ActionId };
  if (row.on_is === "case") return { case: id as Id<"CASE">, project: String(row.project) as Id<string> };
  return { project: id as Id<string> };
};
const fromOf = (row: Row): Origin | null => {
  const id = textOf(row.from_id);
  if (id === null) return null;
  if (row.from_is === "entry") return { entry: id as EntryId, action: String(row.from_in) as ActionId };
  if (row.from_is === "filing") return { filing: id as FilingId, case: String(row.from_in) as Id<"CASE"> };
  return { pressure: id as C.PressureId };
};
const doneOf = (row: Row): Done => ({
  act: String(row.act) as ActionActId,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});

type Which = { readonly hold?: string; readonly standing?: boolean; readonly from?: string };
/** Holds in the order placed: every one, or those asked for, the one of an id, those that stand, those that one thing
 *  prompted. */
export function holdsHeld(state: State, { hold, standing = false, from }: Which = {}): readonly HeldHold[] {
  const rows = state.rows(
    sql`SELECT * FROM ${HOLD} WHERE (${hold ?? null} IS NULL OR thing = ${hold ?? null}) AND (${from ?? null} IS NULL OR from_id = ${from ?? null}) AND (${standing ? 1 : 0} = 0 OR thing NOT IN (SELECT thing FROM ${DEED} WHERE did = 'released')) ORDER BY write_order`,
  );
  if (rows.length === 0) return [];
  const deeds = new Map<string, Row[]>();
  for (const row of state.rows(
    hold === undefined
      ? sql`SELECT * FROM ${DEED} WHERE did IN ('placed', 'released', 'notice') ORDER BY write_order`
      : sql`SELECT * FROM ${DEED} WHERE thing = ${hold} ORDER BY write_order`,
  ))
    deeds.set(String(row.thing), [...(deeds.get(String(row.thing)) ?? []), row]);
  return rows.map((row) => {
    const its = deeds.get(String(row.thing)) ?? [];
    const one = (did: string) => its.find((deed) => deed.did === did);
    const [placed, released] = [one("placed"), one("released")];
    if (placed === undefined) throw new TypeError("litigation-holds: a hold that nobody placed");
    return {
      n: Number(row.write_order),
      hold: String(row.thing) as C.LitigationHoldId,
      on: onOf(row),
      project: textOf(row.project) as Id<string> | null,
      from: fromOf(row),
      restedOn: textOf(row.from_document) as Id<string> | null,
      placed: doneOf(placed),
      released: released === undefined ? null : doneOf(released),
      notices: its
        .filter((deed) => deed.did === "notice")
        .map((deed) => ({
          ...doneOf(deed),
          on: String(deed.on_day),
          document: textOf(deed.document) as Id<string> | null,
        })),
    };
  });
}
/** Whether any hold stands in the team. */
export const anyStands = (state: State): boolean =>
  state.rows(sql`SELECT 1 FROM ${HOLD} WHERE thing NOT IN (SELECT thing FROM ${DEED} WHERE did = 'released') LIMIT 1`)
    .length > 0;

/** One mark of pressure recorded here: what it was marked as, `null` for none, by which act. */
export type Mark = Done & { readonly kind: PressureKind | null };
/** Pressure recorded outside any action, as it was recorded, with the mark it has now. */
export type HeldPressure = {
  readonly pressure: C.PressureId;
  readonly project: Id<string> | null;
  readonly on: string;
  readonly document: Id<string> | null;
  readonly mark: Mark;
};
export function pressureHeld(state: State, id: string): HeldPressure | null {
  const [row] = state.rows(sql`SELECT * FROM ${PRESSURE} WHERE thing = ${id}`);
  if (row === undefined) return null;
  const [mark] = marksOf(state, id);
  if (mark === undefined) throw new TypeError("litigation-holds: pressure that nobody recorded");
  return {
    pressure: id as C.PressureId,
    project: textOf(row.project) as Id<string> | null,
    on: String(row.on_day),
    document: textOf(row.document) as Id<string> | null,
    mark,
  };
}
/** Every mark of pressure recorded here, the newest first; the last is the act that recorded it. */
export const marksOf = (state: State, id: string): readonly Mark[] =>
  state
    .rows(sql`SELECT * FROM ${DEED} WHERE thing = ${id} AND did IN ('recorded', 'marked') ORDER BY write_order DESC`)
    .map((row) => ({ ...doneOf(row), kind: textOf(row.kind) as PressureKind | null }));
