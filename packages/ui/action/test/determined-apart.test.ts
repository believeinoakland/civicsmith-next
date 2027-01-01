// Where an action is to rest on a determination of the project, the office it judges is told from another of its name.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen } from "@civicsmith/ui-apart";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { type RestsView, restsOn } from "../src/start-rests.ts";
import { page, UNREAD, yes } from "./drawn.ts";

const clerk = (id: string): Entity => ({
  ...{ id: id as Entity["id"], kind: "office", label: "City Clerk", aliases: [], identifiers: [] },
  ...{ registered: "2026-12-30T10:00:00.000Z" as Entity["registered"], removed: [] },
});
const chosen = (id: string, shared: boolean) =>
  yes({ entity: clerk(id), others: { is: "read", value: { shared, who: null } } } satisfies Chosen);

// canon:b2hfhj — There is one entity per person across every role and every source
test("each determination offered says what tells its office apart, by the office that it judges", () => {
  const judging = (determination: string, office: string) => ({
    ...{ determination, act: { event: "EVT-1", office }, norms: [], at: "2026-12-30T10:00:00.000Z" },
  });
  // Two of one office and one of another: what tells an office apart is asked once for each office.
  const given = page(judging("DETR-1", "ENT-1"), judging("DETR-2", "ENT-1"), judging("DETR-3", "ENT-2"));
  const told = (each: readonly Reading<never>[]) => {
    const keys: readonly string[] = keysIn(
      restsOn({
        liking: { language: "en" },
        memory: { rests: [], states: [], looking: null, texts: {} },
        remember: () => {},
        readings: {
          determined: yes({ given, each: [yes([])] }),
          determinedApart: yes({ given, each }),
          successes: yes(page()),
        },
      } as unknown as RestsView),
    );
    return ["screen.subject.added-on", "screen.apart.others-unread"].map(
      (key) => keys.filter((one) => one === key).length,
    );
  };
  assert.deepEqual(told([chosen("ENT-1", true), chosen("ENT-2", false)]), [2, 0]);
  assert.deepEqual(told([chosen("ENT-1", false), chosen("ENT-2", true)]), [1, 0]);
  assert.deepEqual(told([chosen("ENT-1", false), UNREAD]), [0, 1]);
});
