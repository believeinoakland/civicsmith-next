// Where the team's storage object is, and obtaining it, over a namespace that records what it is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LOCATION_HINTS, obtainStorageObject, parseStoreName, storagePlace } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const HINTS = ["wnam", "enam", "sam", "weur", "eeur", "apac", "apac-ne", "apac-se", "oc", "afr", "me"];
const bio = value(parseStoreName("bio"));
const scratch = value(parseStoreName("scratch"));

function recorder() {
  const calls: [string, unknown[]][] = [];
  const STORE = {
    idFromName: (...args: unknown[]) => {
      calls.push(["idFromName", args]);
      return { id: args[0] };
    },
    get: (...args: unknown[]) => {
      calls.push(["get", args]);
      return { stub: args[0] };
    },
  };
  return { STORE, calls };
}

// canon:0gq1va — The region picker offers two honestly worded choices: near me, and keep my data in this region
test("the location hints are exactly the platform's eleven, frozen", () => {
  assert.deepEqual([...LOCATION_HINTS], HINTS);
  assert.ok(Object.isFrozen(LOCATION_HINTS));
});

// canon:0gq1va — The region picker offers two honestly worded choices: near me, and keep my data in this region
test("the hint is a value that is exactly one of the eleven, else none", () => {
  for (const hint of HINTS) assert.equal(storagePlace({ STORE_LOCATION: hint }, bio).hint, hint);
  for (const bad of ["", " wnam", "wnam ", "WNAM", "Wnam", "bogus", "eu", 5, null, undefined, {}, ["wnam"]]) {
    assert.equal(storagePlace({ STORE_LOCATION: bad }, bio).hint, null, String(bad));
  }
  assert.equal(storagePlace({}, bio).hint, null);
  assert.equal(storagePlace(undefined, bio).hint, null);
  assert.equal(storagePlace("not bindings", bio).hint, null);
});

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
test("the generation is a whole number of 2 or more, written without sign, leading zero or fraction, else 1", () => {
  const generation = (written: unknown) =>
    storagePlace(written === undefined ? {} : { STORE_GENERATION: written }, bio).generation;
  const cases: [unknown, number][] = [
    [undefined, 1],
    ["1", 1],
    ["0", 1],
    ["-2", 1],
    ["2.5", 1],
    ["2.0", 1],
    [" 2", 1],
    ["2 ", 1],
    ["02", 1],
    ["", 1],
    ["abc", 1],
    [2, 1],
    [null, 1],
    ["2", 2],
    ["17", 17],
    ["10", 10],
  ];
  for (const [written, expected] of cases) assert.equal(generation(written), expected, JSON.stringify(written));
  assert.equal(generation("99999999999999999999"), 1, "beyond a safe integer is no generation");
  assert.equal(storagePlace(undefined, bio).generation, 1);
});

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
test("a generation names the object by the store's name with ~g and the generation; generation 1 by the name alone", () => {
  assert.deepEqual(storagePlace({}, bio), { hint: null, generation: 1, objectName: "bio" });
  assert.deepEqual(storagePlace({ STORE_GENERATION: "2", STORE_LOCATION: "weur" }, bio), {
    hint: "weur",
    generation: 2,
    objectName: "bio~g2",
  });
});

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
test("without a hint the object is obtained with no second argument; at generation 1 by the name unchanged", () => {
  const { STORE, calls } = recorder();
  value(obtainStorageObject({ STORE }, bio));
  value(obtainStorageObject({ STORE, STORE_GENERATION: "1" }, scratch));
  assert.deepEqual(calls, [
    ["idFromName", ["bio"]],
    ["get", [{ id: "bio" }]],
    ["idFromName", ["scratch"]],
    ["get", [{ id: "scratch" }]],
  ]);
  assert.equal(calls[1]?.[1].length, 1);
});

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
test("with a hint the object is obtained with it; a generation changes the object's name only", () => {
  const { STORE, calls } = recorder();
  const stub = value(obtainStorageObject({ STORE, STORE_LOCATION: "wnam" }, bio));
  value(obtainStorageObject({ STORE, STORE_LOCATION: "weur", STORE_GENERATION: "2" }, bio));
  value(obtainStorageObject({ STORE, STORE_GENERATION: "2" }, scratch));
  assert.deepEqual(stub, { stub: { id: "bio" } });
  assert.deepEqual(calls, [
    ["idFromName", ["bio"]],
    ["get", [{ id: "bio" }, { locationHint: "wnam" }]],
    ["idFromName", ["bio~g2"]],
    ["get", [{ id: "bio~g2" }, { locationHint: "weur" }]],
    ["idFromName", ["scratch~g2"]],
    ["get", [{ id: "scratch~g2" }]],
  ]);
  assert.equal(calls[5]?.[1].length, 1);
});

test("an invalid hint is passed as none, and the object obtained is the one its place names", () => {
  const { STORE, calls } = recorder();
  const bindings = { STORE, STORE_GENERATION: "3", STORE_LOCATION: "bogus" };
  value(obtainStorageObject(bindings, bio));
  assert.equal(storagePlace(bindings, bio).objectName, "bio~g3");
  assert.deepEqual(calls, [
    ["idFromName", ["bio~g3"]],
    ["get", [{ id: "bio~g3" }]],
  ]);
});

test("bindings with no usable namespace are refused, and nothing is obtained", () => {
  for (const bindings of [undefined, null, {}, { STORE: null }, { STORE: {} }, { STORE: { idFromName() {} } }, "x"]) {
    refusedWith(obtainStorageObject(bindings, bio), "binding_unusable", JSON.stringify(bindings));
  }
});
