// What instance declares, read through its contract: the tables it keeps and who each of its ops admits.
import assert from "node:assert/strict";
import test from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import {
  chooseProfiles,
  courtNotice,
  deadlineRules,
  heldPlaces,
  INSTANCE_PACKAGE,
  INSTANCE_READINGS,
  instanceReport,
  nameWantedPlace,
  placesToTurnTo,
  proceedingKinds,
  producingTeam,
  profiles,
  recordsHelp,
  recordTeam,
  responseStatuses,
  setCourtNotice,
  setTeamDefaultBar,
  setTeamDescription,
  setTeamFiscalYear,
  setTeamLanguages,
  setTeamZone,
  teamDefaultBar,
  teamDescription,
  teamFiscalYear,
  teamLanguages,
  teamZone,
  toldOfCourt,
  wantedPlace,
} from "../contract.ts";

const EVERY_CLASS = ["assistant", "interface", "operator", "scheduler", "stranger"];
const sorted = (classes: readonly string[]) => [...classes].sort();

test("instance lives in the head, mints no id and depends on no package", () => {
  assert.equal(INSTANCE_PACKAGE.name, "@civicsmith/kernel-instance");
  assert.equal(INSTANCE_PACKAGE.scope, "head");
  assert.deepEqual(INSTANCE_PACKAGE.idKinds, []);
  assert.deepEqual(INSTANCE_PACKAGE.dependsOn, []);
});

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:a19qth — Purge clears declared tables only, and names the store it clears
test("every table keeps each earlier value and is never cleared by purge", () => {
  assert.ok(INSTANCE_PACKAGE.tables.length > 0);
  for (const table of INSTANCE_PACKAGE.tables) {
    assert.equal(table.mode, "append-only", table.name);
    assert.equal(table.purge, "exempt", table.name);
  }
});

// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
test("the producing team, the team's zone, its fiscal year, its languages and who it says it is are looks every class may ask", () => {
  for (const description of [
    describeOp(producingTeam),
    describeOp(teamZone),
    describeOp(teamFiscalYear),
    describeOp(teamLanguages),
    describeOp(teamDescription),
  ]) {
    assert.equal(description.nature, "look", description.name);
    assert.deepEqual(sorted(description.classes), EVERY_CLASS, description.name);
  }
});

test("the profiles, the default bar and the report are looks every class but the stranger's may ask", () => {
  for (const description of [describeOp(profiles), describeOp(teamDefaultBar), describeOp(instanceReport)]) {
    assert.equal(description.nature, "look", description.name);
    assert.deepEqual(
      sorted(description.classes),
      EVERY_CLASS.filter((c) => c !== "stranger"),
      description.name,
    );
  }
});

test("the places held, the one wanted, whom to turn to and what a court can reach are looks of a member's session alone", () => {
  for (const description of [
    describeOp(heldPlaces),
    describeOp(wantedPlace),
    describeOp(placesToTurnTo),
    describeOp(deadlineRules),
    describeOp(proceedingKinds),
    describeOp(responseStatuses),
    describeOp(recordsHelp),
    describeOp(courtNotice),
  ]) {
    assert.equal(description.nature, "look", description.name);
    assert.deepEqual(description.classes, ["interface"], description.name);
  }
});

// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
test("recording the team, choosing profiles, and every setting, a place named and a telling recorded are authored acts of a signed-in session alone", () => {
  for (const description of [
    describeOp(recordTeam),
    describeOp(chooseProfiles),
    describeOp(setTeamZone),
    describeOp(setTeamFiscalYear),
    describeOp(setTeamDescription),
    describeOp(setTeamDefaultBar),
    describeOp(setTeamLanguages),
    describeOp(setCourtNotice),
    describeOp(nameWantedPlace),
    describeOp(toldOfCourt),
  ]) {
    assert.equal(description.nature, "authored", description.name);
    assert.deepEqual(description.classes, ["interface"], description.name);
    assert.equal(description.target, null, description.name);
  }
});

// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("recording the team is published as never undone", () => {
  assert.equal(describeOp(recordTeam).weight?.neverUndone, true);
});

// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
test("recording the team, internal and with no way back, is published at the terminal rung", () => {
  assert.equal(describeOp(recordTeam).weight?.rung, "terminal");
});

// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
test("a setting that is set again by the same act and takes no reason is published as reversible; the default bar, which takes one, as reasoned", () => {
  for (const description of [
    describeOp(chooseProfiles),
    describeOp(setTeamZone),
    describeOp(setTeamFiscalYear),
    describeOp(setTeamDescription),
  ])
    assert.equal(description.weight?.rung, "reversible", description.name);
  assert.equal(describeOp(setTeamDefaultBar).weight?.rung, "reasoned");
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = INSTANCE_PACKAGE.tables
    .filter((table) => table.exportClass !== "never")
    .map((table) => table.name);
  assert.equal(INSTANCE_READINGS.owner, INSTANCE_PACKAGE.name);
  assert.deepEqual(Object.keys(INSTANCE_READINGS.tables).sort(), [...travelling].map(String).sort());
});
