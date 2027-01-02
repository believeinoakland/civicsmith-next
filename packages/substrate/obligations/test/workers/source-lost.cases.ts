// A duty's law ended at an event, or was displaced until one, that Bo withdrew as recorded by mistake, and that somebody
// else reads by a paper that he can't see. Another event, which he reads, is joined into it.
import assert from "node:assert/strict";
import { writeOverride } from "@civicsmith/substrate-norms";
import { attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { occurrencesOf } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  heldFact,
  looked,
  norm,
  PROJECT_A,
  page,
  portion,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty isn't overdue whose law ended, or was displaced until, at a vote withdrawn for somebody, once another is joined into that":
    async (s) => {
      const w = await world(s);
      const { ada, bo } = w.ctx;
      at(w, "2026-02-17T12:00:00Z");
      const clerk = await entity(w);
      const vote = (await event(w, "vote", "2026-02-10")).id;
      const attestation = { datedFact: await heldFact(w, "2026-02-10", PROJECT_A), passage: null };
      await wrote(w, attest, { event: vote, attestation }, ada);
      const other = (await event(w, "vote", "2026-02-05")).id;
      const law = async (citation: string, bounds: object, more = {}) => {
        const cites = page(captured(w));
        const stated = (on: string) => ({ stated: true, date: day(on), cites });
        const period = { start: stated("2020-01-01"), end: stated("2030-12-31"), ...bounds };
        const held = await norm(w, { citation, held: { state: "text", text: [cites] }, period, ...more });
        await portion(w, held, "2");
        return { id: held.id, cites };
      };
      const ended = await law("P.E.B.L. § 14", { end: { stated: true, event: vote } });
      const stands = await law("P.E.B.L. § 16", {});
      const order = await law("Clerk's order 4", {}, { kind: "policy", issuer: { entity: clerk } });
      const path = "2" as Parameters<typeof writeOverride>[2]["target"]["path"];
      value(
        await writeOverride(w.policies, w.ctx.ann, {
          ...{ by: { norm: order.id, path }, target: { norm: stands.id, path }, cites: order.cites },
          ...{ until: { event: vote }, reason: "It displaces the notice for a while." },
        }),
      );
      const first = await norm(w, { citation: "P.E.B.L. § 15" });
      const due = { basis: "window", date: day("2026-02-20") };
      const of = (source: string) => fields(clerk, first, { source: { kind: "norm", norm: source, path: "2" }, due });
      // The override was over as the second was set off.
      const trigger = { kind: "date", date: day("2026-02-12") };
      const duties = [await declared(w, of(ended.id)), await declared(w, { ...of(stands.id), trigger })];
      const read = () =>
        Promise.all(
          duties.map(async (obligation) => {
            const asked = { obligation, asOf: "2026-03-20T12:00:00Z", from: "2025-06-01", to: "2027-06-01" };
            const [one = assert.fail("it has no occurrence")] = (await looked(w, occurrencesOf, asked, bo)).occurrences;
            return one;
          }),
        );
      const told = async () => (await read()).map((one) => [one.state, one.reason]);
      assert.deepEqual(await told(), [
        ["discharged", null],
        ["overdue", null],
      ]);
      const untold = [
        ["undetermined", "event_withdrawn"],
        ["undetermined", "event_withdrawn"],
      ];
      at(w, "2026-02-18T12:00:00Z");
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." }, bo);
      assert.deepEqual(await told(), untold);
      at(w, "2026-02-19T12:00:00Z");
      await wrote(w, mergeEvents, { keep: vote, absorb: other, reason: "They are one." }, ada);
      at(w, "2026-02-19T13:00:00Z");
      assert.deepEqual(await told(), untold);
      const all = JSON.stringify(await read());
      assert.ok(![vote, other].some((one) => all.includes(one)));
    },
});
