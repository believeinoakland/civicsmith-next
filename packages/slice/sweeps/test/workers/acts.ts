// What the cases do and read by the same few ops: drafting a sweep and putting it in force, and reading its runs.
import assert from "node:assert/strict";
import {
  draftSweep,
  ratifySweep,
  type Sweep,
  type SweepFields,
  type SweepRun,
  sweepRuns,
  sweeps,
} from "../../contract.ts";
import { type CallerName, page, sweep, TIPS, type World } from "./support.ts";

export const draft = (w: World, who: CallerName, given: Partial<SweepFields> = {}, project = TIPS): Promise<Sweep> =>
  w.done(who, draftSweep, { fields: sweep(given), project });

export const inForce = async (w: World, given: Partial<SweepFields> = {}): Promise<Sweep> => {
  const { sweep: name, version } = await draft(w, "bo", given);
  return await w.done("ann", ratifySweep, { sweep: name, version });
};

export const runs = async (w: World, name: string, who: CallerName = "ann"): Promise<readonly SweepRun[]> =>
  (await w.done(who, sweepRuns, { sweep: name, after: null, limit: 50 })).items;

export const now = async (w: World, name: string): Promise<Sweep> =>
  (await w.done("ann", sweeps, page())).items.find((one) => one.sweep === name) ?? assert.fail("it is not listed");
