// What `slice/action` offers this package and has no code for yet, over `slice/action-keeping`, which has its own. The
// suites put it in that package's place (`../suite.ts`); its code takes it over by the same names.
import type * as Action from "@civicsmith/slice-action";
import { refuse } from "../../src/values.ts";

export * from "@civicsmith/slice-action-keeping";

export const ACTION_TEXT_MAX: typeof Action.ACTION_TEXT_MAX = { long: 2000, note: 500, name: 200 };

const registered = new WeakMap<Action.Actions, Map<string, Action.WordsCopied>>();
export const registerWordsCopied: typeof Action.registerWordsCopied = (actions, name, empty) => {
  const packages = registered.get(actions) ?? new Map<string, Action.WordsCopied>();
  if (packages.has(name)) return refuse("slot_filled");
  registered.set(actions, packages.set(name, empty));
  return { ok: true, value: true };
};
export const copiesEmptied: typeof Action.copiesEmptied = async (actions, ctx, { acts, ground, reason }) => {
  for (const empty of registered.get(actions)?.values() ?? []) {
    const done = await empty(ctx, acts as readonly Action.ActionActId[], ground, reason);
    if (!done.ok) return done;
  }
  return { ok: true, value: true };
};
