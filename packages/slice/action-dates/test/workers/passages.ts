// Dates that go by a passage, as the cases of a day that it doesn't give state and read them.
import assert from "node:assert/strict";
import { value, type Who } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import {
  ACTION_DATES_PACKAGE,
  actionHistory,
  type ClockAsked,
  type ClockShown,
  clocks,
  registerDayReader,
} from "../../contract.ts";
import { datesOf, day, type world } from "./world.ts";

type World = ReturnType<typeof world>;
/** What a case says of whether the passage of a document gives the day of a date: that can't be told, until it does. */
export function passagesOf(w: World) {
  const found = new Map<string, boolean | null>();
  value(registerDayReader(datesOf(w), (_ctx, { document }) => found.get(document) ?? null));
  return found;
}
export const cited = (document: string) => ({ document, extent: paragraph(0) });
export const promised = (document: string, on: string) =>
  ({ basis: { basis: "commitment", date: day(on), cites: cited(document) } }) as Partial<ClockAsked>;
export const all = async (w: World, action: string, who: Who = "ann") =>
  (await w.done(who, clocks, { project: null, action, owedBy: null, stands: null, after: null, limit: 50 })).items;
export const dayOf = ({ due }: Pick<ClockShown, "due">) =>
  due !== null && "due" in due && "value" in due.due ? due.due.value : null;
/** How each of some dates reads: how it stands, whether it says that its day wasn't found, and the day. */
export async function read(w: World, action: string, which: readonly { readonly clock: string }[]) {
  const items = await all(w, action);
  return which.map(({ clock: one }) => {
    const held = items.find((date) => date.clock === one) ?? assert.fail("no such date");
    return [held.stands, held.isDueUnfound ?? false, dayOf(held)];
  });
}
/** The dates whose passing the history has, and those that a member is told of, each with its item. */
export const passings = async (w: World, action: string) =>
  (await w.done("ann", actionHistory, { action, after: null, limit: 50 })).items
    .filter((one) => one.did === "date_passed")
    .map((one) => String(one.on));
export const told = async (w: World) =>
  new Map(
    (await w.items("ann", ACTION_DATES_PACKAGE))
      .filter(({ kind }) => String(kind.name) === "action_date_passed")
      .flatMap((item) => item.instances.map((one) => [String(one.id), item.id] as const)),
  );
