// What the cases on links and on what members are told have linked: plans, and one of each thing that runs.
import assert from "node:assert/strict";
import { followSubject } from "@civicsmith/slice-following";
import { watchDocument } from "@civicsmith/slice-operations";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { linkWatch, type WatchRef } from "../../contract.ts";
import { capture, entity, type Plan, TIPS, type Who, type World } from "./world.ts";

export const PLAN = "PLAN-2026-aaaaaaaaaaaaaaaa";
export const OTHER = "PLAN-2026-bbbbbbbbbbbbbbbb";
export const THIRD = "PLAN-2026-dddddddddddddddd";

export const plan = (w: World, name: string, over: Partial<Plan> = {}): Plan => {
  const made: Plan = { project: TIPS, matters: {}, closed: null, met: null, ...over };
  w.plans.set(name, made);
  return made;
};

/** A dataset followed for a project, or for the team at large; each `name` is an address of its own. */
export const follow = async (
  w: World,
  name = "a",
  project: string | null = null,
  who: Who = "ann",
): Promise<WatchRef> => {
  const { follow } = await w.done(who, followSubject, {
    subject: { of: "dataset", address: `https://data.example.gov/${name}.csv`, key: "id" },
    settings: { every: "weekly", page: "as_served", access: "open", archiveSave: "declined" },
    project,
    until: null,
  });
  return { of: "follow", id: follow.follow };
};

export const link = async (w: World, who: Who, watch: WatchRef, to = PLAN, matters: readonly string[] | null = null) =>
  (await w.done(who, linkWatch, { plan: to, matters, watch })).link;

export const addressWatched = async (w: World, project: string | null = null): Promise<WatchRef> => {
  const document = await capture(w, "https://board.example.gov/agenda", "The agenda.\n");
  const { watch } = await w.done("ann", watchDocument, {
    document,
    project,
    page: "as_served",
    archiveSave: "declined",
    until: null,
  });
  return { of: "address", id: watch.watch ?? assert.fail("ann may see the watch she set running") };
};

/** A duty of the board, by what it rests on: the team's own word, unless said. */
const DEPENDENCY = { kind: "dependency", why: "The audit needs them." };
export const duty = async (w: World, source: object = DEPENDENCY, who: Who = "ann"): Promise<WatchRef> => {
  const { obligation } = await w.done(who, declareObligation, {
    clause: "the board's own calendar",
    fields: {
      modality: "duty",
      obligor: await entity(w, "body", "Selectboard"),
      obligee: null,
      actingFor: null,
      performance: { act: "Publish the minutes.", moneyFacts: [], reaches: [] },
      source,
      commitsTo: null,
      trigger: { kind: "date", date: { value: "2027-02-01", precision: "day", zone: "America/Halifax" } },
      due: { basis: "window", date: { value: "2027-02-01", precision: "day", zone: "America/Halifax" } },
      exceptions: [],
      enforcer: null,
      observers: [],
      matter: null,
      reported: [],
      delegation: null,
      reviews: null,
      focus: null,
    },
  });
  return { of: "duty", id: obligation };
};
