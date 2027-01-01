// What is recorded of a duty that was matched in the very second in which the event that met it was joined with another, by
// who knows that by a paper added since: the match is held as made in the next second, and the record waits no longer.
import assert from "node:assert/strict";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { attest, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { transitionsFor } from "../../contract.ts";
import { firePass, heldFact, PROJECT_A, PROJECT_B, value, wrote } from "./support.ts";
import { OVERDUE, town } from "./vote-town.ts";

export const Cases = casesObject({
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "a match held as made in the next second is recorded by a pass a second later, and not with the next hour's": async (
    s,
  ) => {
    const { w, ann, ada, at, duty, kept, ...does } = await town(s, PROJECT_A, PROJECT_B);
    const paper = async (project: typeof PROJECT_A) => ({
      datedFact: await heldFact(w, "2026-02-26", project),
      passage: null,
    });
    const told = async () => {
      const asked = {
        obligation: duty,
        occurrence: occurrenceKeyOf(duty, "event", kept),
        knownOn: null,
        after: null,
        limit: 50,
      };
      return value(await transitionsFor(w.obligations, ada, asked)).items.map(({ state }) => state);
    };
    at("01:00");
    await firePass(w);
    assert.deepEqual(await told(), [OVERDUE]);
    const posted = async () => {
      const of = { kind: "communication", status: "scheduled", where: null, concerns: [], within: null };
      return (await wrote(w, holdEvent, { ...of, attestation: await paper(PROJECT_B) }, ada)).id;
    };
    const [letter, copy] = [await posted(), await posted()];
    at("02:00.500");
    await wrote(w, mergeEvents, { keep: letter, absorb: copy, reason: "They are one letter." }, ada);
    await wrote(w, attest, { event: letter, attestation: await paper(PROJECT_A) }, ada);
    at("02:00.700");
    assert.equal((await does.met(ann, kept, letter, "It was posted.")).at, "2026-03-10T16:02:01Z");
    await firePass(w);
    assert.deepEqual(await told(), [OVERDUE]);
    // It is recorded of each that reads another day's paper, and two rows of one state can't be of one second.
    for (const time of ["02:01.800", "02:03"]) {
      at(time);
      await firePass(w);
    }
    assert.deepEqual(await told(), [OVERDUE, "met"]);
  },
});
