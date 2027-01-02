// What binds a body by an event which Bo withdrew as recorded by mistake, and which somebody else reads by a paper that he
// can't see, once another event, which he reads, is joined into it.
import assert from "node:assert/strict";
import { attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindsAt, recordAdoption, recordReliance, whomItBinds } from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  entity,
  event,
  hiddenEvent,
  norm,
  on,
  page,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "The minutes say so.";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "what an adoption and a reliance go by, withdrawn for somebody, leaves it undetermined still once another is joined into that, and names neither":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const board = await entity(w);
      const [text, minutes] = [captured(w), captured(w)];
      const period = { start: on("2010-01-01", page(text, 0)), end: on("2030-12-31", page(text, 0)) };
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {}, period }, text);
      const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", period }, text);
      const vote = (await attestedEvent(w, minutes, "2025-02-01", "vote", [board])).id;
      const [paper = assert.fail("it is attested")] = (await hiddenEvent(w, "2025-02-01")).attestations;
      assert.ok("datedFact" in paper.by);
      await wrote(w, attest, { event: vote, attestation: { datedFact: paper.by.datedFact, passage: null } });
      const other = (await event(w, "2025-01-10", "vote", [board])).id;
      const cites = whole(minutes);
      await wrote(w, recordAdoption, {
        ...{ norm: code.id, body: board, act: { event: vote }, cites, from: { event: vote } },
        ...{ takes: { whole: true }, detail: null, reason },
      });
      await wrote(w, recordReliance, { norm: policy.id, body: board, decision: vote, cites, reason });
      const told = () =>
        Promise.all(
          [code.id, policy.id].map(async (one) =>
            value(await act(w, bindsAt, { norm: one, body: board, date: "2025-06-01" }, bo)),
          ),
        );
      assert.deepEqual(
        (await told()).map(({ answer }) => answer),
        ["binds", "binds"],
      );
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." }, bo);
      const before = await told();
      assert.deepEqual(
        before.map((one) => "why" in one && one.why),
        ["date_undetermined", "date_undetermined"],
      );

      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: vote, absorb: other, reason: "They are one." });
      assert.deepEqual(await told(), before);
      const whom = async (one: string) => value(await act(w, whomItBinds, { norm: one }, bo));
      const [adopted, relied] = [(await whom(code.id)).adoptions, (await whom(policy.id)).reliances];
      const lost = { withdrawn: true };
      assert.deepEqual(
        [adopted.map(({ act: by, from }) => [by, from]), relied.map(({ decision }) => decision)],
        [[[lost, lost]], [null]],
      );
      assert.ok(![vote, other].some((one) => JSON.stringify([adopted, relied]).includes(one)));
    },
});
