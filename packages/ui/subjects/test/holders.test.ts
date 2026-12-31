// What is said of who holds an office where nobody can be told to hold it for certain. Drawn from given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { HolderAt, Line } from "@civicsmith/substrate-organisations";
import { keysIn, together } from "@civicsmith/ui-shell";
import { whoSaid } from "../src/people-rows.ts";

const line = (id: string, from: string, since: string): Line => ({
  ...{ id: id as Line["id"], kind: "holds", from: { entity: from as never }, to: { entity: "ENT-9" as never } },
  ...{ role: null, capacity: "appointed", title: "Harbour Master" },
  valid: { valid: { from: since, to: null, precision: "day" } },
  basis: { testimony: { author: "ann" as never, statement: "I met them." } },
  assertion: { scale: "testimony", letter: "D", author: "ann" as never },
  ...{ ends: null, attribution: null, machineWritten: false, by: "ann" as Line["by"] },
  ...{ at: "2026-12-29T10:00:00.000Z" as Line["at"], withdrawn: null },
});
const said = (at: HolderAt) => {
  const view = together(
    whoSaid({
      given: { of: "office", at },
      names: {
        entity: (id) => ({ label: `Named ${id}`, kind: "person" }),
        document: () => "unseen",
        event: () => "unseen",
      },
    }),
  );
  const keys = keysIn(view).filter((key) => key.startsWith("screen.subject.") || key.startsWith("organisations."));
  return { keys, text: JSON.stringify(view) };
};

// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
test("whoever began to hold an office and has no stated end is named with since when, and is never told to hold it", () => {
  const begun = (...lines: readonly Line[]): HolderAt => ({
    ...{ holder: null, undetermined: "end_unstated", begun: lines, lines: lines.map(({ id }) => id), removed: [] },
  });
  const one = said(begun(line("LIN-1", "ENT-1", "2024-04-01")));
  assert.deepEqual(one.keys, [
    "screen.subject.recorded-holder",
    "screen.subject.since",
    "screen.subject.holder-end-untold",
  ]);
  assert.ok(one.text.includes("Named ENT-1"));
  const two = said(begun(line("LIN-1", "ENT-1", "2024-04-01"), line("LIN-2", "ENT-2", "2025-01-01")));
  assert.ok(two.text.includes("Named ENT-1") && two.text.includes("Named ENT-2"));
  assert.equal(two.keys.at(-1), "screen.subject.holders-end-untold");
  assert.deepEqual(said({ holder: null, undetermined: "no_line_covers", lines: [], removed: [] }).keys, [
    "screen.subject.who-holds",
    "organisations.no_line_covers",
  ]);
});
