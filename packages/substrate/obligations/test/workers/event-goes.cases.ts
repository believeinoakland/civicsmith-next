// What a member is told that duties lose before they withdraw the event that set them off; and a duty met under an event
// that was joined with another, which stays met though what the one was read from is withdrawn since.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { holdEvent, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, occurrenceAt, startedByEvent } from "../../contract.ts";
import {
  act,
  at,
  day,
  declared,
  entity,
  event,
  fields,
  heldFact,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  world,
  wrote,
} from "./support.ts";

const reason = "I read the wrong line.";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what an event set off is told of each duty that the caller sees, with whether it is overdue, and of no other":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-20T12:00:00Z");
      const clerk = await entity(w);
      const meeting = (await event(w, "meeting", "2026-02-02", [clerk])).id;
      const n = await norm(w);
      const given = (eventKind: string) => ({
        trigger: { kind: "event", eventKind, entity: clerk },
        due: { basis: "window", date: day("2026-02-20") },
      });
      const late = await declared(w, fields(clerk, n, given("meeting")));
      const met = await declared(w, fields(clerk, n, given("meeting")));
      await declared(w, fields(clerk, n, given("vote")));
      const unseen = await declared(
        w,
        fields(clerk, await norm(w, { kind: "policy", citation: "Policy 9" }, true), given("meeting")),
      );
      const keyOf = (duty: typeof late) => occurrenceKeyOf(duty, "event", meeting);
      await wrote(w, matchOccurrence, {
        ...{ obligation: met, occurrence: keyOf(met), exception: null, payment: null, reason: "It was filed." },
        event: (await event(w, "filing", "2026-02-16", [clerk])).id,
      });
      const asked = { event: meeting, asOf: "2026-03-20T12:00:00Z" };
      const told = async (ctx: CallContext) =>
        new Map((await looked(w, startedByEvent, asked, ctx)).map(({ obligation, ...one }) => [obligation, one]));
      const one = (duty: typeof late, overdue: boolean) =>
        [duty, { act: "answer the examiner's report", occurrence: keyOf(duty), overdue }] as const;
      assert.deepEqual(await told(w.ctx.bo), new Map([one(late, true), one(met, false)]));
      assert.deepEqual([...(await told(w.ctx.ann)).keys()].sort(), [late, met, unseen].sort());
      await wrote(w, withdrawEvent, { event: meeting, reason });
      refusedWith(await act(w, startedByEvent, asked), "event_unknown");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty met under one of two votes that were joined stays met once what that one was read from is withdrawn": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo, ada, scheduler } = w.ctx;
    const eve = { ...bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
    at(w, "2026-03-10T16:00:00Z");
    const council = await entity(w, "body", "Selectboard");
    const vote = async (project: typeof PROJECT_A) => {
      const attestation = { datedFact: await heldFact(w, "2026-03-05", project), passage: null };
      const given = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [council], within: null };
      return (await wrote(w, holdEvent, given, ada)).id;
    };
    const [kept, joined] = [await vote(PROJECT_B), await vote(PROJECT_A)];
    const duty = await declared(
      w,
      fields(council, await norm(w), {
        source: { kind: "dependency", why: "the notice must precede the vote" },
        trigger: { kind: "event", eventKind: "vote", entity: council },
        due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
      }),
    );
    const letter = (await event(w, "communication", "2026-02-26")).id;
    const match = { obligation: duty, event: letter, exception: null, payment: null, reason: "By the letter." };
    await wrote(w, matchOccurrence, { ...match, occurrence: occurrenceKeyOf(duty, "event", joined) }, ada);
    at(w, "2026-03-10T16:01:00Z");
    await wrote(w, mergeEvents, { keep: kept, absorb: joined, reason: "They are one vote." }, ada);
    at(w, "2026-03-10T16:02:00Z");
    await wrote(w, withdrawEvent, { event: joined, reason }, ann);
    at(w, "2026-03-10T16:03:00Z");
    const read = async (ctx: CallContext) => {
      const occurrence = occurrenceKeyOf(duty, "event", kept);
      const one = await occurrenceAt(w.obligations, ctx, {
        obligation: duty,
        occurrence,
        asOf: "2026-03-10T16:03:00Z",
      });
      return one.ok ? one.value.occurrence.state : one.code;
    };
    assert.deepEqual([await read(ada), await read(scheduler)], ["met", "met"]);
    // Who sees the other paper alone never heard of the match; who withdrew theirs sees no vote.
    assert.deepEqual([await read(eve), await read(ann)], ["overdue", "occurrence_unknown"]);
  },
});
