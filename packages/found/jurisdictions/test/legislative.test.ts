// How the bodies of a legislative system are addressed: said by a profile, never worked out from a host.
import assert from "node:assert/strict";
import { test } from "node:test";
import { legislativeInterfaces, legislativeSystems } from "../contract.ts";
import { combine, get, validate } from "./support.ts";

const way = { interface: "legistar_web_api", client: "sample", basis: "TEST" };
const town = (id: string, legislative: object | null = way, extra: object = {}): any => ({
  id,
  name: id,
  covers: [id],
  test: true,
  systems: [
    {
      origin: "town.record",
      name: "record",
      hosts: [`${id}.example`],
      basis: "TEST",
      ...(legislative && { legislative }),
    },
  ],
  ...extra,
});
const viewOf = (...profiles: any[]) => {
  const r: any = combine(profiles);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  return r;
};

// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
// canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
test("a shipped profile says the client its bodies are asked for under, and the schemes that name bodies, people and seats", () => {
  const systems = legislativeSystems(viewOf("oakland-alameda").view);
  assert.deepEqual(systems, [
    {
      origin: "oakland.legistar",
      interface: "legistar_web_api",
      client: "oakland",
      schemes: [
        { scheme: "legistar_person_id", entityKinds: ["person"], space: "person", form: "legistar-person" },
        { scheme: "legistar_body_id", entityKinds: ["body"], space: "body", form: "legistar-body" },
        {
          scheme: "legistar_office_record_id",
          entityKinds: ["office"],
          space: "office",
          form: "legistar-office-record",
        },
      ],
    },
  ]);
  // Two places' systems stand side by side.
  assert.deepEqual(
    legislativeSystems(viewOf("oakland-alameda", "test-port-ellery").view).map((s) => [s.origin, s.client]),
    [
      ["oakland.legistar", "oakland"],
      ["ellery.minutes", "ellery"],
    ],
  );
});

// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
test("a system that says nothing is left out, one with no scheme has none, and nothing is read from a host's name", () => {
  const silent = town("one", null);
  silent.systems[0].hosts = ["one.legistar.com"];
  assert.deepEqual(legislativeSystems(viewOf(silent).view), []);
  assert.deepEqual(legislativeSystems(viewOf(town("two")).view), [
    { origin: "town.record", interface: "legistar_web_api", client: "sample", schemes: [] },
  ]);
  for (const v of [null, {}, { systems: "x" }, { systems: [null, { origin: 3 }] }])
    assert.deepEqual(legislativeSystems(v as any), []);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("profiles that disagree on how a system is asked are reported and neither is used; the system itself stands", () => {
  const same = viewOf(town("one"), town("two"));
  assert.deepEqual(same.conflicts, []);
  assert.equal(legislativeSystems(same.view).length, 1);
  const r = viewOf(town("one"), town("two", { ...way, client: "other" }));
  assert.deepEqual(r.conflicts, [
    {
      code: "systems",
      at: "systems[town.record].legislative",
      values: [
        { profile: "one", value: { interface: "legistar_web_api", client: "sample" }, basis: "TEST" },
        { profile: "two", value: { interface: "legistar_web_api", client: "other" }, basis: "TEST" },
      ],
    },
  ]);
  assert.deepEqual(legislativeSystems(r.view), []);
  assert.equal(r.view.systems.length, 2);
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("the validator refuses an unknown interface, a client that is no one part of an address, no basis, and two answers", () => {
  assert.ok(legislativeInterfaces.includes("legistar_web_api") && Object.isFrozen(legislativeInterfaces));
  const at = "systems[0].legislative";
  const faults = (legislative: any): [string, string][] =>
    validate(town("one", legislative)).errors.map((e: any) => [e.path, e.code]);
  assert.deepEqual(faults(way), []);
  assert.deepEqual(faults({ ...way, interface: "other" }), [[at, "value_invalid"]]);
  for (const client of ["", "a/b", "../x", "a?b", 3])
    assert.deepEqual(faults({ ...way, client }), [[at, "value_invalid"]], String(client));
  assert.deepEqual(faults("sample"), [[at, "value_invalid"]]);
  assert.deepEqual(faults({ interface: way.interface, client: "a" }), [[`${at}.basis`, "basis_missing"]]);
  assert.deepEqual(faults({ ...way, more: 1 }), [[`${at}.more`, "unknown_section"]]);
  const two = town("one");
  two.systems.push({ ...two.systems[0], hosts: ["b.example"], legislative: { ...way, client: "other" } });
  assert.deepEqual(
    validate(two).errors.map((e: any) => [e.path, e.code]),
    [["systems[1].legislative", "value_invalid"]],
  );
  assert.equal(validate(get("oakland-alameda" as any)).ok, true);
});
