// Where a selection and a milestone stand, worked out from the acts of the bundle that has them, oldest first. Pure, and
// without sight: who sees what of it is `eyes.ts`'.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { ActId } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type Act, isDid, type Waited } from "./acts.ts";
import type { Text } from "./values.ts";

/** By which two things selected are the same: an id, or a passage by its document and its address. A document and a
 *  passage of it are two. */
export const keyOf = (selected: C.Selected): string => canonicalJson(selected);
/** The thing by whose sight a selected one is seen: a passage's document, or itself. */
export const thingOf = (selected: C.Selected): Id<string> =>
  "record" in selected ? selected.record : selected.piece.document;

/** Something that is in a selection now: the act that put it there, and which of that act's it was. */
export type Chosen = {
  readonly selected: C.Selected;
  readonly act: Pick<Act, "n" | "act" | "by" | "at">;
  readonly at: number;
};
/** What a selection holds now, and which change was the last on each thing that was ever in it. */
export function selectedFrom(acts: readonly Act[]) {
  const held = new Map<string, Chosen>();
  const last = new Map<string, ActId>();
  for (const act of acts.filter(isDid("selected"))) {
    for (const one of act.removed) {
      held.delete(keyOf(one));
      last.set(keyOf(one), act.act);
    }
    act.added.forEach((selected, at) => {
      held.set(keyOf(selected), { selected, act, at });
      last.set(keyOf(selected), act.act);
    });
  }
  return { held, last };
}

export type TakenOff = {
  readonly item: Waited;
  readonly act: ActId;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Text;
};
export type MilestoneKept = {
  readonly milestone: C.MilestoneKey;
  /** The place of the act that set it first, which tells two of one day apart. */
  readonly begun: number;
  /** The last act on it. */
  readonly act: ActId;
  /** The act that set it last, which gave its name and its day. */
  readonly set: Pick<Act, "act" | "by" | "at">;
  readonly name: Text;
  readonly day: string;
  readonly waitsFor: readonly Waited[];
  readonly takenOff: readonly TakenOff[];
  /** Whether it was taken off whole. */
  readonly off: boolean;
};
export const waitedKey = (item: C.WaitsFor | Waited): Id<string> => ("question" in item ? item.question : item.step);
const without = <T>(items: readonly T[], of: (item: T) => Waited, gone: readonly Waited[]): readonly T[] => {
  const keys = new Set(gone.map(waitedKey));
  return items.filter((item) => !keys.has(waitedKey(of(item))));
};

/** Every milestone ever set, by its name, those taken off among them. */
export function milestonesFrom(acts: readonly Act[]): ReadonlyMap<C.MilestoneKey, MilestoneKept> {
  const all = new Map<C.MilestoneKey, MilestoneKept>();
  for (const act of acts.filter(isDid("milestone_set", "taken_off"))) {
    const before = all.get(act.milestone);
    const { by, at } = act;
    const off = (items: readonly Waited[], why: Text | null): readonly TakenOff[] =>
      items.map((item) => ({ item, act: act.act, by, at, why: why ?? { words: null, drafted: null } }));
    if (act.did === "milestone_set") {
      all.set(act.milestone, {
        milestone: act.milestone,
        begun: before?.begun ?? act.n,
        act: act.act,
        set: act,
        name: act.name,
        day: act.day,
        waitsFor: act.waitsFor,
        // What it waits for again is no longer said to be off it.
        takenOff: without(
          [...(before?.takenOff ?? []), ...off(act.takenOff, act.reason)],
          ({ item }) => item,
          act.waitsFor,
        ),
        off: false,
      });
    } else if (before !== undefined) {
      const items = act.item === null ? before.waitsFor : [act.item];
      all.set(act.milestone, {
        ...before,
        act: act.act,
        waitsFor: without(before.waitsFor, (item) => item, items),
        takenOff: [...before.takenOff, ...off(items, act.reason)],
        off: act.item === null,
      });
    }
  }
  return all;
}
