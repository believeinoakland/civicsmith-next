import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { checkOpening, type Opening, readOpening, readWeek, weekStatement, writeOpening } from "../contract.ts";
import { b64, hash, record, sealed, tokenOver, value } from "./support.ts";

const OPENING = sealed(3);
const DIFFERS = [{ fault: "timestamp_differs" }];
const UNREADABLE = [{ fault: "timestamp_unreadable" }];

const line = (n: number, change: Partial<Opening["work"][number]>): Opening => ({
  ...OPENING,
  work: OPENING.work.map((one, i) => (i === n ? { ...one, ...change } : one)) as unknown as Opening["work"],
});
const stamped = (token: Uint8Array | string, states: string = OPENING.timestamp.states): Opening => ({
  ...OPENING,
  timestamp: {
    ...OPENING.timestamp,
    states: states as Instant,
    token: typeof token === "string" ? token : b64(token),
  },
});

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:wznj1g — Every number recomputes without Civicsmith
test("an opening under a real authority's token agrees in everything, read from its text alone", () => {
  assert.deepEqual(checkOpening(value(readOpening(writeOpening(OPENING)))), []);
});

test("a line altered in any field is named by its number, and the others stand", () => {
  const [, second] = OPENING.work;
  assert.ok(second);
  const [low, next, ...rest] = second.place.beside;
  const swapped = [next, low, ...rest] as Sha256Hex[];
  for (const change of [
    { record: record(9) },
    { as: "itself" as const },
    { salt: hash("another salt") },
    { place: { ...second.place, at: second.place.at ^ 1 } },
    { place: { ...second.place, at: second.place.at ^ (1 << 23) } },
    { place: { ...second.place, beside: swapped } },
  ]) {
    assert.deepEqual(checkOpening(line(1, change)), [{ fault: "work_not_in_seal", line: 1 }], JSON.stringify(change));
  }
});

test("a project's week altered in any field is not in the week's tree", () => {
  const { project } = OPENING;
  for (const change of [
    { project: "PROJ-2026-ffffffffffffffff" as Id<string> },
    { salt: hash("another salt") },
    { place: { ...project.place, at: project.place.at ^ 1 } },
  ]) {
    const opening = { ...OPENING, project: { ...project, ...change } };
    assert.deepEqual(checkOpening(opening), [{ fault: "project_not_in_week" }], JSON.stringify(change));
  }
});

test("everything that does not agree is returned, not the first thing alone", () => {
  assert.deepEqual(checkOpening({ ...OPENING, project: { ...OPENING.project, root: hash("another root") } }), [
    { fault: "work_not_in_seal", line: 0 },
    { fault: "work_not_in_seal", line: 1 },
    { fault: "work_not_in_seal", line: 2 },
    { fault: "project_not_in_week" },
  ]);
  assert.deepEqual(checkOpening({ ...OPENING, root: hash("another root") }), [
    { fault: "project_not_in_week" },
    ...DIFFERS,
  ]);
});

// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
test("another team's name or another week is not what was timestamped", () => {
  assert.deepEqual(checkOpening({ ...OPENING, team: "other-team" as TeamSlug }), DIFFERS);
  assert.deepEqual(checkOpening({ ...OPENING, week: value(readWeek("2026-W50")) }), DIFFERS);
});

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a token is taken for what its own imprint and instant say", () => {
  const statement = hash(weekStatement(OPENING.team, OPENING.week, OPENING.root));
  const noon = "2026-12-22T12:00:00Z";
  assert.deepEqual(checkOpening(stamped(tokenOver(statement, "20261222120000Z"), noon)), []);
  assert.deepEqual(checkOpening(stamped(tokenOver(statement, "20261222120000.1239Z"), "2026-12-22T12:00:00.123Z")), []);
  // Longer tokens have their length written in other forms.
  for (const more of [100, 200, 40_000, 65_000]) {
    assert.deepEqual(checkOpening(stamped(tokenOver(statement, "20261222120000Z", more), noon)), [], String(more));
  }

  assert.deepEqual(checkOpening(stamped(tokenOver(statement, "20261222120001Z"), noon)), DIFFERS);
  assert.deepEqual(checkOpening(stamped(OPENING.timestamp.token, noon)), DIFFERS);
  assert.deepEqual(checkOpening(stamped(tokenOver(hash("another text"), "20261222120000Z"), noon)), DIFFERS);
  assert.deepEqual(checkOpening(stamped(tokenOver("ab".repeat(64), "20261222120000Z"), noon)), DIFFERS, "SHA-512");
  // The digest elsewhere in the token binds nothing.
  const planted = tokenOver(hash("another text"), "20261222120000Z", 32);
  planted.set(Buffer.from(statement, "hex"), planted.length - 32);
  assert.deepEqual(checkOpening(stamped(planted, noon)), DIFFERS);
});

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
test("a week stamped before it had ended is a fault, whatever the token is, and one stamped as it ended is not", () => {
  const statement = hash(weekStatement(OPENING.team, OPENING.week, OPENING.root));
  const EARLY = { fault: "timestamp_before_week_ended" };
  for (const [time, states, faults] of [
    ["20200101000000Z", "2020-01-01T00:00:00Z", [EARLY]],
    ["20261216000000Z", "2026-12-16T00:00:00Z", [EARLY]],
    ["20261220235959.999Z", "2026-12-20T23:59:59.999Z", [EARLY]],
    ["20261221000000Z", "2026-12-21T00:00:00Z", []],
    ["20261221000000Z", "2026-12-21T00:00:00.000Z", []],
    ["20261222120000Z", "2026-12-16T00:00:00Z", [...DIFFERS, EARLY]],
  ] as const) {
    assert.deepEqual(checkOpening(stamped(tokenOver(statement, time), states)), faults, states);
  }
  assert.deepEqual(checkOpening(stamped(new Uint8Array(0), "2026-12-16T00:00:00Z")), [...UNREADABLE, EARLY]);
});

test("bytes that are no token, or a whole response in its place, are unreadable, and nothing throws", () => {
  const token = Buffer.from(OPENING.timestamp.token, "base64");
  const statement = hash(weekStatement(OPENING.team, OPENING.week, OPENING.root));
  const response = Buffer.concat([
    Buffer.from([0x30, 0x82, (token.length + 5) >> 8, (token.length + 5) & 255, 0x30, 3, 2, 1, 0]),
    token,
  ]);
  for (const [why, bytes] of [
    ["none", new Uint8Array(0)],
    ["not DER", Buffer.from("a timestamp")],
    ["cut short", token.subarray(0, -1)],
    ["followed by more", Buffer.concat([token, Buffer.from([0])])],
    ["a whole response", response],
    ["no instant that exists", tokenOver(statement, "20261322120000Z")],
  ] as const) {
    assert.deepEqual(checkOpening(stamped(bytes)), UNREADABLE, why);
  }
});

// canon:m3dhgw — A notice states its honest limit: a signature proves who said it, not that it is true
test("a case, an edition, a part or an authority's name put in place of another is no fault, for no digest binds it", () => {
  const moved: Opening = {
    ...OPENING,
    case: "CASE-2020-0009-another-case" as Id<"CASE">,
    edition: 7,
    part: 2,
    parts: 3,
    timestamp: { ...OPENING.timestamp, service: "http://elsewhere.example" },
  };
  assert.deepEqual(checkOpening(moved), []);
});
