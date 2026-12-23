// Where an address is, and which stretches of a text are a telephone number or a street address.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type AddressGiven, contactFinder, localityReader } from "../contract.ts";
import { combine, get, validate } from "./support.ts";

const TEST: any = "test-port-ellery";
const viewOf = (...profiles: any[]) => {
  const r: any = combine(profiles);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  return r.view;
};
const PORT = localityReader(viewOf(TEST));
const street = (street: string, town = "Port Ellery"): AddressGiven => ({ street, town, postalCode: null });
const near = (read: any) => read.name ?? read.undetermined;
const areas = (a: AddressGiven, reader = PORT) => {
  const { neighborhood, district } = reader(a);
  return [near(neighborhood), near(district)];
};

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
test("an address gives its town, postal code, neighborhood and district, each area with its basis, and nothing of the street", () => {
  const read = PORT({ whole: "12 Quay St. Apt 4, Pt Ellery, QX 04999-1234" });
  assert.deepEqual(read, {
    town: "Port Ellery",
    postalCode: "04999",
    neighborhood: { name: "Ropewalk", basis: ["TEST", "TEST"] },
    district: { name: "District 2", basis: ["TEST", "TEST"] },
  });
  assert.ok(!/quay|12\b|apt|1234/i.test(JSON.stringify(read)));
});

test("an address is read however it is written: parts apart, lines, capitals, short words, a unit, no comma, a name before it", () => {
  const west = ["Ropewalk", "District 2"];
  for (const whole of [
    "12 QUAY STREET, PORT ELLERY, QX 04999",
    "12 Quay St #4\nPort Ellery QX",
    "12 Quay Street, Unit B, Port Ellery, QX, USA",
    "12 Quay St Port Ellery QX 04999",
    "Pat Lee, 12 Quay Street, Port Ellery",
    "12-14 Quay Street, Port Ellery",
  ])
    assert.deepEqual(areas({ whole }), west, whole);
  assert.deepEqual(areas(street("7 E. Mill Ave")), ["Lantern Hill", "District 1"]);
  assert.deepEqual(areas(street("14A Quay St")), ["Lantern Hill", "District 1"]);
  assert.deepEqual(areas(street("14B Quay St")), ["Lantern Hill", "District 2"]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an area that cannot be told is undetermined, and says why", () => {
  const both = (code: string) => [code, code];
  assert.deepEqual(areas({ street: "12 Quay St", town: null, postalCode: "04999" }), both("town_unknown"));
  assert.deepEqual(areas({ whole: "Port Ellery, QX" }), both("no_street"));
  assert.deepEqual(areas(street("PO Box 12")), both("no_street"));
  assert.deepEqual(areas(street("12 Quay St", "Fresno")), both("not_held"));
  assert.deepEqual(areas(street("13 Quay St")), both("address_not_found"));
  assert.deepEqual(areas(street("12 Quay St West")), both("address_not_found"), "another street, not a unit");
  assert.deepEqual(areas(street("20 Quay St"))[0], "outside_areas", "in the park, which is a hole in the area");
  assert.deepEqual(areas(street("9 East Mill Ave")), both("outside_areas"));
  assert.deepEqual(areas(street("11 East Mill Ave")), ["areas_disagree", "District 2"]);
  const bare = get(TEST);
  delete bare.localities[0].districts;
  assert.deepEqual(areas(street("12 Quay St"), localityReader(viewOf(bare))), ["Ropewalk", "not_held"]);
  delete bare.localities[0].points;
  assert.deepEqual(areas(street("12 Quay St"), localityReader(viewOf(bare))), both("not_held"));
});

test("a town the view does not hold is given as written, and never a street written where a town goes", () => {
  const town = (whole: string, reader = PORT) => reader({ whole }).town;
  assert.equal(town("5 Oak Lane, San  Marlow, QX 04001"), "San Marlow");
  assert.equal(town("5, Oak Lane"), null);
  assert.equal(town("5 Oak Lane"), null);
  assert.equal(town("5 Oak Lane, Apt 4"), null);
  assert.equal(PORT({ street: null, town: "5 Oak Lane", postalCode: "x" }).town, null);
  const oakland = localityReader(viewOf("oakland-alameda"));
  assert.deepEqual(oakland({ whole: "5 Oak Lane, Oakland, CA 94601-2345" }), {
    town: "Oakland",
    postalCode: "94601",
    neighborhood: { undetermined: "not_held" },
    district: { undetermined: "not_held" },
  });
  const formless = get(TEST);
  delete formless.address_form;
  const none = localityReader(viewOf(formless))({ whole: "5 Oak Lane, San Marlow, 04001" });
  assert.deepEqual([none.town, none.postalCode], [null, null]);
});

test("a malformed form, town, area or point is refused where it stands, and a town given twice", () => {
  const faultsOf = (change: (p: any) => void) => {
    const p = get(TEST);
    change(p);
    const r: any = validate(p);
    return r.errors.map((e: any) => `${e.path} ${e.code}`);
  };
  const town = "localities[0]";
  for (const [change, path] of [
    [(p: any) => (p.address_form.postal_code = { re: "\\d{5}" }), "address_form.postal_code"],
    [(p: any) => (p.address_form.region = { re: "(" }), "address_form.region"],
    [(p: any) => (p.address_form.same_words = "st"), "address_form.same_words"],
    [(p: any) => p.address_form.same_words.push(["st", "saint"]), "address_form.same_words[3]"],
    [(p: any) => (p.localities[0].town = " "), `${town}.town`],
    [(p: any) => p.localities.push({ town: "port ellery", basis: "TEST" }), "localities[1].town"],
    [(p: any) => (p.localities[0].also = "x"), `${town}.also`],
    [(p: any) => (p.localities[0].neighborhoods.areas = []), `${town}.neighborhoods.areas`],
    [(p: any) => (p.localities[0].neighborhoods.areas[1].name = "Ropewalk"), `${town}.neighborhoods.areas[1]`],
    [(p: any) => (p.localities[0].districts.areas[0].rings = ["1 2, 3 4"]), `${town}.districts.areas[0].rings`],
    [(p: any) => (p.localities[0].districts.areas[0].rings = ["1 2, 3 4, 5 91"]), `${town}.districts.areas[0].rings`],
    [(p: any) => (p.localities[0].points.streets = null), `${town}.points.streets`],
    [(p: any) => (p.localities[0].points.streets[1].name = "Quay Street"), `${town}.points.streets[1]`],
    [(p: any) => (p.localities[0].points.streets[0].at = "12 -70.1"), `${town}.points.streets[0].at`],
  ] as const)
    assert.deepEqual(
      faultsOf((p) => void change(p)),
      [`${path} locality_invalid`],
    );
  assert.deepEqual(
    faultsOf((p) => delete p.localities[0].points.basis),
    [`${town}.points.basis basis_missing`],
  );
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("profiles that differ on a town or on how addresses are written leave it out, and say so", () => {
  const other = get(TEST);
  other.id = "test-other";
  other.localities[0].points.streets[0].at = "12 -70.005 43.005";
  other.address_form.region = { re: "ZZ" };
  const r: any = combine([TEST, other]);
  const at = r.conflicts.filter((c: any) => c.code === "localities" || c.code === "address_form").map((c: any) => c.at);
  assert.deepEqual(at.sort(), ["address_form", "localities[port ellery]"]);
  assert.deepEqual([r.view.localities, r.view.address_form], [[], undefined]);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
test("telephone numbers and street addresses are found in a text as they are written, and other numbers are not", () => {
  const finder = contactFinder(viewOf(TEST));
  assert.equal(finder.readsStreets, true);
  const found = (text: string) => finder.in(text).map(({ is, from, to }) => [is, text.slice(from, to)]);
  for (const phone of [
    "555-0100",
    "(510) 555-0100",
    "(510)5550100",
    "510.555.0100",
    "510 555 0100",
    "510/555-0100",
    "1-510-555-0100",
    "5105550100",
    "15105550100",
    "+44 20 7946 0018",
    "555-0100 ext. 12",
  ])
    assert.deepEqual(found(`Pat Lee, ${phone}`), [["phone", phone]], phone);
  for (const address of [
    "12 Quay Street",
    "12A Old Quay St., Apt 4",
    "12 QUAY ST #4",
    "1411 E 31st St",
    "12 quay street",
    "12-14 Quay Street",
  ])
    assert.deepEqual(found(`Pat Lee, ${address}`), [["street_address", address]], address);
  assert.deepEqual(found("Call 555-0100 or write to 12 Quay Street, Port Ellery 04999"), [
    ["phone", "555-0100"],
    ["street_address", "12 Quay Street"],
  ]);
  for (const other of [
    "born 1970-05-01",
    "Port Ellery, QX 04999-1234",
    "$1,234,567.89",
    "Ordinance No. 13579 C.M.S.",
    "plee@port-ellery.example",
    "the 5 members of the court",
    "Ropewalk",
  ])
    assert.deepEqual(found(other), [], other);
  const { language: _, language_words: __, ...wordless } = get(TEST);
  assert.equal(contactFinder(viewOf(wordless)).readsStreets, false);
});
