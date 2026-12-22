// An opened week beside the case it was opened for.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Id, parseTeamSlug, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { checkSeals } from "../contract.ts";
import { openingOf } from "./openings.ts";
import { caseOf, digest, instant, MINUTES_ID } from "./support.ts";

const doc = caseOf();

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
test("an opening of the case's own records agrees, and the limit of what it shows is always stated", () => {
  const opening = openingOf(doc, [doc.chain[0]?.inquiry as string, MINUTES_ID]);
  assert.deepEqual(checkSeals(doc, [opening]), [
    {
      given: 0,
      week: opening.week,
      part: 1,
      parts: 1,
      lines: 2,
      states: opening.timestamp.states,
      differs: [],
      limit: "shows_only_that_the_list_existed",
    },
  ]);
  assert.deepEqual(checkSeals(doc, []), []);
});

test("an opening of another team, case, edition or project, and a line on a record the case does not name, are told", () => {
  const sound = openingOf(doc, [MINUTES_ID, "INFO-2026-0099-another-letter"]);
  const differs = (over: object) => checkSeals(doc, [{ ...sound, ...over }])[0]?.differs;
  const line = { fault: "record_not_in_case", line: 1 };
  assert.deepEqual(differs({}), [line]);
  const other = { fault: "opening_other_case" };
  assert.deepEqual(differs({ case: "CASE-2026-0002-another-case" as Id<"CASE"> }), [other, line]);
  assert.deepEqual(differs({ edition: 2 }), [other, line]);
  const slug = parseTeamSlug("pier-watch");
  assert.ok(slug.ok);
  const team = openingOf({ ...doc, team: { ...doc.team, slug: slug.value } }, [MINUTES_ID]);
  assert.deepEqual(checkSeals(doc, [team])[0]?.differs, [other]);
  const project = openingOf({ ...doc, project: "PROJ-2026-8c5d2f7ha9jkm3wx" as Id<string> }, [MINUTES_ID]);
  assert.deepEqual(checkSeals(doc, [project])[0]?.differs, [other]);
});

test("a line, a root or a timestamp that does not agree with the rest is told by the seal's own check", () => {
  const sound = openingOf(doc, [MINUTES_ID]);
  const faults = (over: object) => checkSeals(doc, [{ ...sound, ...over }])[0]?.differs.map(({ fault }) => fault);
  assert.deepEqual(faults({ root: digest("another root") as Sha256Hex }), ["project_not_in_week", "timestamp_differs"]);
  const [work] = sound.work;
  assert.deepEqual(faults({ work: [{ ...work, salt: digest("another salt") }] }), ["work_not_in_seal"]);
  assert.deepEqual(faults({ timestamp: { ...sound.timestamp, token: "AAAA" } }), ["timestamp_unreadable"]);
  const early = { ...sound.timestamp, states: instant("2026-08-30T08:00:00.000Z") };
  assert.deepEqual(faults({ timestamp: early }), ["timestamp_differs", "timestamp_before_week_ended"]);
});
