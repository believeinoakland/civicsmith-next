// What stands in for `slice/action` until its code stands: its contract, with the few items that this package calls. It
// writes by the real `slice/action-keeping`, and judges nothing but who may act.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "@civicsmith/slice-action";
import {
  actionOf,
  type EntryKept,
  entryOf,
  type HeldActionsWriter,
  type LawKey,
  writeAction,
} from "@civicsmith/slice-action-keeping";

export * from "@civicsmith/slice-action";

export const ACTION_TEXT_MAX: typeof C.ACTION_TEXT_MAX = { long: 2000, note: 500, name: 200 };

const writers = new WeakMap<object, HeldActionsWriter>();
const slots = new WeakMap<object, C.LawCites>();
/** The handle over the two holds of the keeper. */
export const standIn = (held: object, writing: HeldActionsWriter): C.Actions => {
  writers.set(held, writing);
  return held as C.Actions;
};
export const registerLawCites: typeof C.registerLawCites = (actions, cites) => {
  slots.set(actions, cites);
  return { ok: true, value: true };
};
export const citesOf = (actions: C.Actions, action: C.ActionId, law: LawKey) => slots.get(actions)?.(action, law);

const NOTHING: Omit<EntryKept, "is" | "at"> = {
  ...{ by: null, held: null, note: null, stage: null, answers: null, spokenBy: null, receipt: null, saidBy: null },
  ...{ came: null, decided: null, fee: null, pressure: null },
};
function write(actions: C.Actions, tx: Transaction, ctx: CallContext, action: string, entry: EntryKept) {
  const writing = writers.get(actions);
  if (writing === undefined) throw new TypeError("no writing hold was given");
  if (!actionOf(actions, ctx, action).ok) return { ok: false, code: "action_unknown" } as const;
  const done = writeAction(writing, tx, ctx, action as C.ActionId, { write: "entry", entry });
  if (!done.ok) return done;
  return entryOf(actions, ctx, done.value.entry);
}
export const entryIn = ((actions, tx, ctx, { action, ...sent }) =>
  write(actions, tx, ctx, action, { ...NOTHING, ...sent, is: "sent" } as unknown as EntryKept)) as typeof C.entryIn;
export const receivedIn = ((actions, tx, ctx, { action, ...came }) =>
  write(actions, tx, ctx, action, {
    ...{ ...NOTHING, ...came, is: "received" },
  } as unknown as EntryKept)) as typeof C.receivedIn;
