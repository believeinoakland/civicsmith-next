// What file safety declares of its tables, its ops and its figures, held to what its contract says may leave, what a
// purge clears and who may call; and what an engine's name for a finding is read as.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.FILE_SAFETY_PACKAGE;
const where = (holds: (table: (typeof tables)[number]) => boolean) =>
  tables
    .filter(holds)
    .map((table) => String(table.name))
    .sort();
const ops = Object.values(contract).flatMap((item) =>
  typeof item === "object" && item !== null && "description" in item && "classes" in (item.description as object)
    ? [describeOp(item as unknown as Op<unknown, never, never, "look">)]
    : [],
);

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("notes, holds and whether bytes were altered are exported, and nothing else is", () => {
  assert.deepEqual(
    where(({ exportClass }) => exportClass !== "never"),
    ["bytes", "hold", "note"],
  );
  assert.deepEqual(Object.keys(contract.FILE_SAFETY_READINGS.tables).sort(), ["bytes", "hold", "note"]);
});

// canon:0c6kn6 — Purge
test("every table with a row of a document names it, so that a purge of one takes them", () => {
  assert.deepEqual(
    where(({ bundleColumn }) => bundleColumn === null),
    ["count", "derived_file", "left_copy", "mark", "spent", "tool"],
  );
});

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:a7gg5j — A hold is released by two different members, each with a reason
test("the assistant only reads what is said of a file, and no other machine calls anything", () => {
  assert.equal(ops.length, 19);
  const open = (to: string) =>
    ops.filter(({ classes }) => classes.includes(to as never)).map(({ name }) => String(name));
  assert.deepEqual(open("assistant").sort(), ["file_safety_of", "verdict_notes"]);
  assert.deepEqual([...open("scheduler"), ...open("operator"), ...open("stranger")], []);
});

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("releasing a hold and taking that back are reasoned, and what goes to an outside tool is said not to come back", () => {
  const rungOf = (name: string) => ops.find((op) => String(op.name) === name)?.weight;
  assert.equal(rungOf("release_hold")?.rung, "reasoned");
  assert.equal(rungOf("take_back_release")?.rung, "reasoned");
  for (const name of ["ask_safe_view", "ask_waiting_view"]) {
    const weight = rungOf(name);
    assert.equal(weight?.rung === null && weight.ground, "machinery");
  }
  assert.deepEqual(
    ops
      .filter(({ weight }) => weight?.effectOutside)
      .map(({ name }) => String(name))
      .sort(),
    ["ask_deeper_check", "ask_safe_copy", "test_security_tool"],
  );
});

test("every cause a file is held for is listed once, altered bytes first", () => {
  assert.deepEqual(contract.HELD_WHYS.slice(0, 3), ["file_altered", "scan_hold", "encrypted"]);
  assert.equal(new Set(contract.HELD_WHYS).size, 12);
  // canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
  assert.equal(contract.VIEW_LIMITS.pages, 500);
});

test("an engine's name for a finding is read by its own naming, and a name that says nothing is no guess", () => {
  const cases = [
    ["Win.Test.EICAR_HDB-1", "test_file", "Win", "EICAR_HDB-1"],
    ["Xls.Downloader.Agent-917", "downloader", "Xls", "Agent-917"],
    ["Heuristics.Phishing.Email.SpoofedDomain", "heuristic", "Phishing", "Email.SpoofedDomain"],
    ["PUA.Win.Adware.Toolbar", "potentially_unwanted", "Win", "Adware.Toolbar"],
    ["Trojan:Win32/Emotet.A!ml", "trojan", "Win32", "Emotet.A!ml"],
    ["W97M/Downloader.ABC", "downloader", "W97M", "ABC"],
    ["JS/Agent.X", null, "JS", "Agent.X"],
    ["Ransomware.Locky", "ransomware", null, "Locky"],
    ["Win.Worm", "worm", "Win", null],
    ["Mystery", null, null, "Mystery"],
    ["", null, null, null],
  ] as const;
  for (const [name, kind, platform, label] of cases)
    assert.deepEqual(contract.explainFinding(name), { kind, platform, label }, name);
  assert.deepEqual(contract.explainFinding(7 as never), { kind: null, platform: null, label: null });
});
