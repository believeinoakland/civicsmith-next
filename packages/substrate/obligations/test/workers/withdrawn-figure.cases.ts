// What a pass records of a duty that a calculation met, which goes by an event that Bo withdrew and that somebody else reads
// still by a paper that he can't see.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type MeasuredEvidence, transitionsFor } from "../../contract.ts";
import {
  at,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  heldFact,
  norm,
  PROJECT_A,
  value,
  world,
  wrote,
} from "./support.ts";

const ONE: MeasuredEvidence = {
  calculation: "CALC-2026-0001" as MeasuredEvidence["calculation"],
  when: day("2026-02-16") as MeasuredEvidence["when"],
  grade: { scale: "capture", letter: "B" },
  ...{ current: true, meets: true },
};

/** What Ann and Bo are told that became of the duty, where the calculation is as given to whoever is in Ann's project. */
const told = (theirs: MeasuredEvidence, hers: string) => async (s: DurableObjectState) => {
  const w = await world(s);
  at(w, "2026-02-17T12:00:00Z");
  const clerk = await entity(w);
  const due = { basis: "window", date: day("2026-02-20") };
  const obligation = await declared(w, fields(clerk, await norm(w), { due }));
  const filing = (await event(w, "filing", "2026-02-16", [clerk])).id;
  const attestation = { datedFact: await heldFact(w, "2026-02-16", PROJECT_A), passage: null };
  await wrote(w, attest, { event: filing, attestation }, w.ctx.ada);
  await wrote(w, withdrawEvent, { event: filing, reason: "I read the wrong line." }, w.ctx.bo);
  w.fakes.evidence = ({ sight: { projects } }) =>
    projects === "all" || projects.includes(PROJECT_A) ? [theirs] : [{ ...ONE, meets: null, withdrawn: [filing] }];
  const changes = async (ctx: CallContext) => {
    const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
    return value(await transitionsFor(w.obligations, ctx, asked)).items.map(({ state }) => state);
  };
  // The second pass finds nothing that either lacks.
  for (const hour of ["12", "13"]) {
    at(w, `2026-03-20T${hour}:00:00Z`);
    await firePass(w);
    assert.deepEqual([await changes(w.ctx.ann), await changes(w.ctx.bo)], [[hers], ["undetermined"]]);
  }
};

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty met by a calculation is recorded as undetermined to whom an event that it goes by was withdrawn, and as met to the others":
    told(ONE, "met"),

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor is it recorded as overdue to them where the calculation is stale to the others, by what they can't see": told(
    { ...ONE, current: false, stalings: [{ by: "STA-1", stands: true }] },
    "overdue",
  ),
});
