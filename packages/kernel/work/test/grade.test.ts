// The grade a connection the machine proposes carries.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type LinkEstablished, type MachineConnectionGrade, machineConnectionGrade } from "../contract.ts";

// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
test("a connection carries the grade its link earns: A by the source's link, B by an identifier, C flagged by a name or date, a hunch when ungrounded", () => {
  const graded: [LinkEstablished, MachineConnectionGrade][] = [
    ["source_link", { grade: "A" }],
    ["shared_identifier", { grade: "B" }],
    ["shared_name_or_date", { grade: "C", confirm: true }],
    ["ungrounded", { grade: null, hunch: true }],
  ];
  for (const [established, grade] of graded) assert.deepEqual(machineConnectionGrade(established, false), grade);
});

// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
test("a reading is never A: one the source links is B, and the rest grade as a connection does", () => {
  assert.deepEqual(machineConnectionGrade("source_link", true), { grade: "B" });
  assert.deepEqual(machineConnectionGrade("shared_identifier", true), { grade: "B" });
  assert.deepEqual(machineConnectionGrade("shared_name_or_date", true), { grade: "C", confirm: true });
  assert.deepEqual(machineConnectionGrade("ungrounded", true), { grade: null, hunch: true });
});
