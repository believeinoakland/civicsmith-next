// Withdrawing a participant who took no part: kept and told of, and never brought back by the source's own row.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addParticipant, eventPutRight, importSourceRows, readEvent, withdrawParticipant } from "../../contract.ts";
import { act, entity, finding, refusedWith, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  "somebody withdrawn counts for nothing, is told of, and isn't brought back by the source's next row": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const [sam, jo] = [await entity(w, "person", "Sam Ortiz"), await entity(w, "person", "Jo Park")];
    const give = async (date: string) => {
      const participants = [{ entity: sam, role: "mover" }];
      const row = { system: "legistar", key: "I-7", kind: "vote", date, participants };
      return wrote(w, importSourceRows, { body: council, from: "2026-12-01", to: "2026-12-31", rows: [row] });
    };
    const [vote = ""] = (await give("2026-12-08")).written;
    const took = async () =>
      value(await act(w, readEvent, { event: vote })).participants.map((one) => [one.entity, one.role]);
    const [part] = value(await act(w, readEvent, { event: vote })).participants;
    assert.ok(part !== undefined);
    const rests = finding(w, [vote]);
    const reason = "He was not there.";
    refusedWith(await act(w, withdrawParticipant, { participant: part.id, reason: " " }), "text_malformed");
    const withdrawn = await wrote(w, withdrawParticipant, { participant: part.id, reason });
    assert.deepEqual([withdrawn.participant, withdrawn.cascade.flagged], [part, [rests]]);
    refusedWith(await act(w, withdrawParticipant, { participant: part.id, reason }), "part_unknown");
    await give("2026-12-09");
    assert.deepEqual(await took(), []);
    const look = value(await act(w, eventPutRight, { event: vote })).participants;
    assert.deepEqual(
      look.map(({ at, ...one }) => one),
      [{ was: part, now: null, by: w.ctx.ann.caller, reason }],
    );
    const { attestation } = part;
    await wrote(w, addParticipant, { event: vote, entity: jo, role: "mover", attestation, vote: null });
    await give("2026-12-10");
    assert.deepEqual(await took(), [[jo, "mover"]], "nor in place of whom a member added from the same row");
    await wrote(w, addParticipant, { event: vote, entity: sam, role: "mover", attestation, vote: null });
    await give("2026-12-11");
    assert.deepEqual((await took()).length, 2, "added again by a member, he stays");
  },
});
