// Who had put a sweep in force that was stopped since.
import assert from "node:assert/strict";
import test from "node:test";
import { watched } from "../src/watched.ts";
import { AT, drawn, page, yes } from "./drawing.ts";

// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
test("a sweep that was stopped says who had last ratified it, as its history tells, and one never ratified doesn't", () => {
  const sweep = (state: string) => ({
    ...{ sweep: "SWEEP-1", version: "v", project: "PROJ-1", state, ratified: null, standings: [], from: null },
    fields: {
      ...{ title: "Town pages", scope: ["https://a.example"], pages: ["https://a.example/p"], terms: [], paths: [] },
      ...{ formats: [], cadence: "weekly", budget: { perRun: 9, backlog: 9 }, archiveSave: "ask" },
    },
    takenOut: state === "unratified" ? null : { by: "bo", at: AT, reason: "Too wide.", code: null },
    behind: { member: "ana", since: AT, active: true },
    running: { next: null, due: false, overdue: false, runs: false, why: ["not_in_force"] },
    ...{ waiting: 0, conditions: [], last: null },
  });
  const done = (did: string, by: string) => ({ did, by, at: AT, version: "v", from: null });
  const told = (state: string, ...entries: readonly object[]) =>
    drawn(watched, { subject: "SWEEP-1", readings: { sweep: yes(sweep(state)), history: page(...entries) } });
  const made = done("made", "ana");
  const stopped = { did: "stopped", by: "bo", at: AT, reason: "Too wide.", code: null };
  const out = told("out_of_force", stopped, done("ratified", "cy"), done("ratified", "di"), made);
  assert.ok(out.keys.includes("screen.watched.ratified-by") && out.keys.includes("screen.watched.taken-out"));
  assert.ok(out.text.includes('"cy"') && !out.text.includes('"di"'));
  assert.ok(!told("unratified", made).keys.includes("screen.watched.ratified-by"));
});
