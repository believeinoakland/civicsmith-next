// What a duty's page and a rule's say went with an event that was withdrawn, as recorded by mistake: a date of the duty,
// opened by an old link or among its dates, and what had undone something that the rule goes by. From given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { Occurrences } from "@civicsmith/substrate-obligations";
import { keysIn } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import type { Names } from "../src/parts.ts";
import { type Withdrawn, withdrawnBehind } from "../src/timeline-withdrawn.ts";
import { shown } from "./shown.ts";

type Went = NonNullable<Occurrences["withdrawn"]>[number];
const AT = "2026-12-29T10:00:00.000Z" as Went["at"];
const VOTE = "EVT-2" as Went["event"];
const went = (key: string): Went => ({ key: key as Went["key"], event: VOTE, at: AT });
const yes = <T>(value: T) => ({ is: "read", value }) as const;

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a date that went with a withdrawn event says so by an old link, and stands once among the duty's dates, whatever keys it had", () => {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null, versions: [{ version: 1 }] },
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "Answer it" }, matter: null, reported: [] },
      source: { kind: "practice", statement: "Letters are answered.", cites: [] },
      trigger: { kind: "event", eventKind: "vote", entity: "ENT-2" },
      due: { basis: "rule", statedBy: "law", norm: null, date: null },
    },
    adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "paragraph 4", inText: true },
  };
  const none = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
  const names: Names = {
    entity: () => ({ label: "Selectboard", kind: "body" }),
    document: () => "unseen",
    event: () => "unseen",
  };
  const page = (within: string | null, withdrawn: object = { withdrawn: [went("OCC-8"), went("OCC-9")] }) => {
    const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
      dueDate.draw({ ...view, address: { ...view.address, within } });
    const { says, text } = shown({ memory: dueDate.memory, draw }, "DUT-1", {
      facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
      duty: yes({ given, names }),
      beside: yes({ given, more: { ahead: yes({ ahead: none }) } }),
      occurrences: yes({ ...none, ...withdrawn }),
    });
    const told = ["withdrawn-date", "withdrawn-events", "withdrawn-on", "no-occurrence"];
    return [...told.map((one) => says(`screen.due-date.${one}`)), text.includes("/app/timeline/EVT-2")];
  };
  assert.deepEqual(page("OCC-9"), [1, 0, 1, 0, true]);
  assert.deepEqual(page("OCC-7"), [0, 0, 0, 1, false]);
  assert.deepEqual(page(null), [0, 1, 1, 0, true]);
  assert.deepEqual(page(null, {}), [0, 0, 0, 0, false]);
});

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("a rule tells which vote against what it goes by was withdrawn, by whom and why", () => {
  const vote: Withdrawn = {
    ...{ by: "ann" as Withdrawn["by"], at: AT, reason: "It never took place." },
    was: {
      ...{ id: VOTE, kind: "vote", kindBy: null, status: "scheduled", statusBy: null, putOff: false },
      ...{ when: { value: "2026-09-01", precision: "day", zone: "UTC" }, where: null, participants: [], concerns: [] },
      ...{ within: null, attestations: [], aliases: [], removed: [], participantsRemoved: [] },
    },
  };
  const says = "screen.standard.undone-withdrawn";
  const told = withdrawnBehind([vote], says) ?? assert.fail("it is told");
  assert.equal(withdrawnBehind([], says), null);
  assert.deepEqual(
    ([says, "screen.standard.withdrawn-event", "screen.timeline.withdrawn-by"] as const).map((key) =>
      keysIn(told).includes(key),
    ),
    [true, false, true],
  );
  for (const one of ["It never took place.", "/app/timeline/EVT-2"]) assert.ok(JSON.stringify(told).includes(one), one);
});
