// What a line bounded by an event tells once that event was joined to another, and once the two are parted.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdEvent, mergeEvents, partEvents, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expunge, type Line, linesRemovedOf, readLine } from "../../contract.ts";
import {
  act,
  document,
  entity,
  line,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

/** A departure that only who sees one project knows of. */
async function departureOf(w: World, project: Id<string>): Promise<string> {
  const doc = document(w, project);
  const facts = [{ passage: onPage(doc), kind: "issued", value: "2021-03-01", method: "a reading", grade: "B" }];
  const asked = { document: doc, requestedBy: document(w, false, [doc]), facts };
  const [fact] = await wrote(w, recordDatedFacts, asked, w.ctx.admin);
  const attestation = { datedFact: fact?.id, passage: onPage(doc) };
  const given = { kind: "departure", status: "scheduled", attestation, where: null, concerns: [], within: null };
  return (await wrote(w, holdEvent, given, w.ctx.admin)).id;
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a line is told to who knew the event that bounds it by then, by the id they know, and is its recorder's once parted":
    async (s) => {
      const w = await world(s);
      const { ann, bo, admin } = w.ctx;
      const [hers, his] = [await departureOf(w, PROJECT_A), await departureOf(w, PROJECT_B)];
      const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
      const until = (event: string) => ({
        valid: { valid: { from: "2020-01-01", to: { event, edge: "start" }, precision: "day", zone: ZONE } },
      });
      const before = await line(w, pat, office, until(hers));
      /** The event that a line ends at, as the call reads it. */
      const endOf = async (one: string, ctx: CallContext) => {
        const { to } = (await looked<unknown, Line, string>(w, readLine, { line: one }, ctx)).valid.valid;
        return to !== null && typeof to === "object" && "event" in to ? to.event : to;
      };
      const isHidden = async (one: string) => refusedWith(await act(w, readLine, { line: one }, bo), "line_unknown");
      await isHidden(before);

      w.clock.advance(60_000);
      await wrote(w, mergeEvents, { keep: his, absorb: hers, reason: "One departure." }, admin);
      w.clock.advance(60_000);
      await isHidden(before);
      assert.equal(await endOf(before, ann), hers);
      const after = await line(w, pat, office, until(his));
      assert.deepEqual([await endOf(after, ann), await endOf(after, bo)], [hers, his]);

      await wrote(w, expunge, { item: { line: before }, ground: { ground: "unlawful_to_hold" } });
      const told = async (ctx: CallContext) =>
        (await looked(w, linesRemovedOf, { entity: pat, after: null, limit: 9 }, ctx)).items.length;
      assert.deepEqual([await told(ann), await told(bo)], [1, 0]);

      await wrote(w, partEvents, { event: hers, theirs: [], reason: "They are two." }, admin);
      assert.equal(await endOf(after, ann), hers, "what she recorded since stays hers");
      await isHidden(after);
    },
});
