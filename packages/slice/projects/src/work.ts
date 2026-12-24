// What a project set out to do, folded from the acts on it: its objective, its condition, its bar, its closing, its
// milestones and whether its work is watched. Pure.
import type * as C from "../contract.ts";
import { type Act, isAct, type WorkDid } from "./acts.ts";
import { keyOf } from "./values.ts";

export type ActOf<N extends WorkDid["did"]> = Act<Extract<WorkDid, { readonly did: N }>>;

/** A milestone as its acts leave it. `text` is the act that named it last, and `took` what was taken off it, whether by
 *  itself or by a list that left it out, each with the act that says why. */
export type MilestoneHeld = {
  readonly key: C.MilestoneKey;
  readonly set: ActOf<"milestone">;
  readonly act: C.ActId;
  readonly waitsFor: readonly C.WaitsFor[];
  readonly took: readonly { readonly item: C.WaitsFor; readonly by: Act }[];
  /** The act that took the whole milestone off, or `null`. */
  readonly off: ActOf<"took_off"> | null;
};

export type Work = {
  readonly objective: ActOf<"objective"> | null;
  /** The condition that stands, `null` for none. */
  readonly condition: ActOf<"condition"> | null;
  readonly bar: ActOf<"bar"> | null;
  /** The last act on each, one that took it away among them. */
  readonly last: { readonly condition: ActOf<"condition"> | null; readonly bar: ActOf<"bar"> | null };
  readonly milestones: ReadonlyMap<string, MilestoneHeld>;
  readonly watched: { readonly act: ActOf<"watched">; readonly sources: ActOf<"watched">["sources"] } | null;
};

export const isSame = (one: C.WaitsFor, other: C.WaitsFor): boolean => keyOf(one) === keyOf(other);

function milestoneSet(had: MilestoneHeld | undefined, act: ActOf<"milestone">): MilestoneHeld {
  // canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
  const dropped = (had?.waitsFor ?? []).filter((item) => !act.waitsFor.some((one) => isSame(one, item)));
  return {
    key: act.key,
    set: act,
    act: act.act,
    waitsFor: act.waitsFor,
    took: [...(had?.took ?? []), ...dropped.map((item) => ({ item, by: act }))],
    off: null,
  };
}

export function foldWork(acts: readonly Act[]): Work {
  let work: Work = {
    objective: null,
    condition: null,
    bar: null,
    last: { condition: null, bar: null },
    milestones: new Map(),
    watched: null,
  };
  const milestones = new Map<string, MilestoneHeld>();
  for (const act of acts) {
    if (isAct(act, "objective")) work = { ...work, objective: act };
    else if (isAct(act, "condition"))
      work = {
        ...work,
        condition: act.needs.length === 0 ? null : act,
        last: { ...work.last, condition: act },
        watched: act.needs.length === 0 ? null : work.watched,
      };
    else if (isAct(act, "bar"))
      work = { ...work, bar: act.bar === null ? null : act, last: { ...work.last, bar: act } };
    else if (isAct(act, "milestone")) milestones.set(act.key, milestoneSet(milestones.get(act.key), act));
    else if (isAct(act, "took_off")) {
      const had = milestones.get(act.key);
      if (had === undefined) continue;
      const { item } = act;
      milestones.set(act.key, {
        ...had,
        act: act.act,
        ...(item === null
          ? { off: act }
          : {
              waitsFor: had.waitsFor.filter((one) => !isSame(one, item)),
              took: [...had.took, { item, by: act }],
            }),
      });
    } else if (isAct(act, "watched")) work = { ...work, watched: act.watched ? { act, sources: act.sources } : null };
    else if (isAct(act, "watches_fitted") && work.watched !== null)
      work = { ...work, watched: { ...work.watched, sources: act.sources } };
    // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
    else if (isAct(act, "closed")) work = { ...work, watched: null };
  }
  return { ...work, milestones };
}

/** What closed the project here and still stands, `null` for none. One abandoned is closed by authority alone. */
// canon:tg3dnr — A project's states
export function closingHeld(acts: readonly Act[]): ActOf<"closed"> | null {
  let closing: ActOf<"closed"> | null = null;
  for (const act of acts) {
    if (isAct(act, "closed") && act.as !== "abandoned") closing = act;
    if (isAct(act, "reopened")) closing = null;
  }
  return closing;
}
/** What was written here as the project was abandoned, since it was last opened again here, or `null`. */
export function abandoningHeld(acts: readonly Act[]): ActOf<"closed"> | null {
  let abandoning: ActOf<"closed"> | null = null;
  for (const act of acts) {
    if (isAct(act, "closed") && act.as === "abandoned") abandoning = act;
    if (isAct(act, "reopened")) abandoning = null;
  }
  return abandoning;
}
