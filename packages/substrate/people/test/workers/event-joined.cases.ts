// A claim of identity whose line is bounded by an event that was joined to another since.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { claimIdentity, expungeOfPerson, identityOf, removedOfPerson } from "../../contract.ts";
import { document, entity, event, hiddenEvent, line, looked, onPage, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a claim that rests on a line, and that it was removed, is told to who knew the event bounding that line": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const [office, open] = [await entity(w, "office", "Town Clerk"), document(w)];
    const hidden = await hiddenEvent(w, "appointment", "2020-01-01");
    const since = { valid: { from: { event: hidden.id, edge: "start" }, to: null, precision: "day" } };
    const fact = { a: await line(w, pat, office, { valid: since }), b: await line(w, kim, office) };
    const basis = { corroborated: { a: onPage(open), b: onPage(open, 2), fact } };
    const claim = { a: pat, b: kim, kind: "same_as", basis, grade: "D", note: "One clerk." };
    const { id } = await wrote(w, claimIdentity, claim);
    w.clock.advance(60_000);
    const kept = await event(w, "appointment", "2020-01-01");
    await wrote(w, mergeEvents, { keep: kept.id, absorb: hidden.id, reason: "One appointment." });
    const claims = async (ctx: CallContext) => (await looked(w, identityOf, { person: pat }, ctx)).claims.length;
    assert.deepEqual([await claims(ann), await claims(bo)], [1, 0]);
    await wrote(w, expungeOfPerson, { item: { claim: id }, ground: { ground: "unlawful_to_hold" } });
    const removed = async (ctx: CallContext) =>
      (await looked(w, removedOfPerson, { person: pat, after: null, limit: 9 }, ctx)).items.length;
    assert.deepEqual([await removed(ann), await removed(bo)], [1, 0]);
  },
});
