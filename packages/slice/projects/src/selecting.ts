// What a project selected, folded from its changes. Pure.
import type * as C from "../contract.ts";
import { type Act, isAct, type SelectionDid } from "./acts.ts";
import { keyOf } from "./values.ts";

export type Change = Act<SelectionDid>;
export type SelectedHeld = { readonly selected: C.Selected; readonly change: Change };

/** What names a thing selected: its id, or a passage with its document. */
export const selectedKey = (selected: C.Selected): string => keyOf(selected);

/** Everything selected now, in the order it was chosen, each with the change that chose it. */
export function selectedNow(acts: readonly Act[]): readonly SelectedHeld[] {
  const held = new Map<string, SelectedHeld>();
  for (const change of acts) {
    if (!isAct(change, "changed")) continue;
    for (const one of change.removed) held.delete(selectedKey(one));
    for (const selected of change.added) held.set(selectedKey(selected), { selected, change });
  }
  return [...held.values()];
}
/** The last change that added or removed each thing. */
export function lastChanged(acts: readonly Act[]): ReadonlyMap<string, C.ActId> {
  const last = new Map<string, C.ActId>();
  for (const change of acts)
    if (isAct(change, "changed"))
      for (const one of [...change.added, ...change.removed]) last.set(selectedKey(one), change.act);
  return last;
}
