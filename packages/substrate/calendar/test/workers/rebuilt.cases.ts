// What calendar answers in a copy put back: which stages are settled is judged by the next scan.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { CALENDAR_PACKAGE, calendarRebuild, declareProgression, placeInStage, takeOutOfStage } from "../../contract.ts";
import { datedFact, document, entity, fireOnce, world, wrote } from "./support.ts";

const BY = CALENDAR_PACKAGE.name;
const own = (table: string) => `meaning/substrate-calendar/${table}`;

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "in a copy put back the next scan judges which stages are settled": async (s) => {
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
    const placed = { progression: "meetings", entity: council, stage: "minutes", reason: "It is so." };
    const minutes = document(old);
    await wrote(old, placeInStage, { ...placed, item: minutes });
    await wrote(old, takeOutOfStage, { ...placed, item: minutes });
    old.clock.set(Date.UTC(2026, 11, 22, 17));
    await fireOnce(old);

    const copy = takeCopy(kernelStore, s, old.store, BY);
    assert.equal(copy.held[own("settled_stage")]?.length, 1);
    assert.equal(copy.held[own("taken_out")]?.length, 1);
    await s.storage.deleteAll();
    const w = await world(s);
    putBack(kernelStore, w.store, BY, copy);
    const ofCalendar = () => differing(s, copy).filter((table) => table.startsWith(own("")));
    assert.deepEqual(ofCalendar(), [own("settled_stage")]);
    assert.equal(rebuilt(calendarRebuild(w.calendar)), 1);
    assert.deepEqual(ofCalendar(), [own("settled_stage")]);
    w.clock.set(Date.UTC(2026, 11, 23, 17));
    await fireOnce(w);
    assert.deepEqual(ofCalendar(), [own("scanned")], "the day's scan judged the stages, and was noted");
  },
});
