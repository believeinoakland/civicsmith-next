// What time answers in a copy put back: every event with the when its attestations give.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  attest,
  chooseGoverning,
  declareProgression,
  holdEvent,
  mergeEvents,
  placeInStage,
  readEvent,
  splitEvent,
  TIME_PACKAGE,
  timeRebuild,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const BY = TIME_PACKAGE.name;
const own = (table: string) => `meaning/substrate-time/${table}`;
const reason = "The minutes are dated.";

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "in a copy put back each event is read with the when it had, and the next scan judges which stages are settled":
    async (s) => {
      const old = await world(s);
      const council = await entity(old, "body", "Harbor Council");
      const stage = (key: string, after: readonly string[]) => ({
        ...{ key, name: key, after, holds: "one", required: "always" },
        timing: after.length === 0 ? null : { due: "after", amount: 10, unit: "days" },
      });
      await wrote(old, declareProgression, {
        ...{ key: "meetings", name: "Meetings", follows: ["body"], basis: null, revises: null },
        stages: [stage("meeting", []), stage("minutes", ["meeting"])],
      });
      const cited = { datedFact: (await datedFact(old, document(old), "2026-12-03")).id, passage: null };
      const dated = await wrote(old, holdEvent, {
        ...{ kind: "meeting", status: "scheduled", attestation: cited, where: null, concerns: [], within: null },
      });
      await wrote(old, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: dated.id,
        reason: "It is so.",
      });
      const undated = await event(old, "meeting", null);
      const told = await event(old, "meeting", "2026-12-01");
      const second = await wrote(old, attest, { event: told.id, attestation: testimony("I heard.", "2026-12-08") });
      const later = second.attestations.find(({ id }) => id !== told.attestations[0]?.id)?.id;
      await wrote(old, chooseGoverning, { event: told.id, attestation: later, reason });
      const [keep, absorb] = [await event(old, "hearing", "2026-12-01"), await event(old, "hearing", "2026-12-05")];
      await wrote(old, mergeEvents, { keep: keep.id, absorb: absorb.id, reason });
      const parted = await event(old, "hearing", "2026-11-01");
      const more = await wrote(old, attest, { event: parted.id, attestation: testimony("Twice.", "2026-11-08") });
      const moving = more.attestations.find(({ id }) => id !== parted.attestations[0]?.id)?.id;
      const { split } = await wrote(old, splitEvent, { event: parted.id, attestations: [moving], reason });
      for (let n = 0; n < 200; n += 1) await event(old, "meeting", "2026-12-20");
      old.clock.set(Date.UTC(2026, 11, 22, 17));
      await fireOnce(old);
      const ids = [dated, undated, told, keep, absorb, parted, split].map(({ id }) => id);
      const read = async (w: World) => {
        const all = [];
        for (const id of ids) all.push(value(await act(w, readEvent, { event: id })));
        return all;
      };
      const before = await read(old);

      const copy = takeCopy(kernelStore, s, old.store, BY);
      assert.equal(copy.held[own("settled_stage")]?.length, 1);
      await s.storage.deleteAll();
      const w = await world(s);
      putBack(kernelStore, w.store, BY, copy);
      const ofTime = () => differing(s, copy).filter((table) => table.startsWith(own("")));
      assert.deepEqual(ofTime(), [own("event_when"), own("settled_stage")]);
      assert.equal(rebuilt(timeRebuild(w.time)), 2, "so many events a call");
      assert.deepEqual(ofTime(), [own("settled_stage")]);
      assert.deepEqual(await read(w), before);
      w.clock.set(Date.UTC(2026, 11, 23, 17));
      await fireOnce(w);
      assert.deepEqual(ofTime(), [own("scanned")], "the day's scan judged the stages, and was noted");
    },
});
