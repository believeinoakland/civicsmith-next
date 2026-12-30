// Where an address is, and which stretches of a text are a telephone number or a street address.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADDRESS_LEFT_OUT,
  type AddressGiven,
  contactCutter,
  contactFinder,
  hasLeftOut,
  localityReader,
  numberSigns,
  PHONE_LEFT_OUT,
  telephoneHeadings,
} from "../contract.ts";
import { combine, get, validate } from "./support.ts";

const TEST: any = "test-port-ellery";
const viewOf = (...profiles: any[]) => {
  const r: any = combine(profiles);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  return r.view;
};
const PORT = localityReader(viewOf(TEST));
const street = (street: string | null, town: string | null = "Port Ellery", region: string | null = null) =>
  ({ street, town, region, postalCode: null }) satisfies AddressGiven;
const near = (read: any) => read.name ?? read.undetermined;
const areas = (a: AddressGiven, reader = PORT) => {
  const { neighborhood, district } = reader(a);
  return [near(neighborhood), near(district)];
};

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("an address gives its town, postal code, neighborhood and district, each area with its basis, and nothing of the street", () => {
  const read = PORT({ whole: "12 Quay St. Apt 4, Pt Ellery, QX 04999-1234" });
  assert.deepEqual(read, {
    town: "Port Ellery",
    postalCode: "04999",
    neighborhood: {
      name: "Ropewalk",
      map: { title: "Wards of Port Ellery", publisher: "Port Ellery Historical Society" },
      basis: ["TEST", "TEST"],
    },
    district: {
      name: "District 2",
      map: { title: "District Map", publisher: "Town of Port Ellery" },
      basis: ["TEST", "TEST"],
    },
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
  ])
    assert.deepEqual(areas({ whole }), west, whole);
  assert.deepEqual(areas(street("7 E. Mill Ave")), ["Lantern Hill", "District 1"]);
  assert.deepEqual(areas(street("14A Quay St")), ["Lantern Hill", "District 1"]);
  assert.deepEqual(areas(street("14-A Quay St")), ["Lantern Hill", "District 1"]);
  assert.deepEqual(areas(street("12-14 Quay St")), ["areas_disagree", "District 2"], "both of its numbers");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an area that cannot be told is undetermined, and says why", () => {
  const both = (code: string) => [code, code];
  assert.deepEqual(
    areas({ street: "12 Quay St", town: null, region: null, postalCode: "04999" }),
    both("town_unknown"),
  );
  assert.deepEqual(areas({ whole: "Port Ellery, QX" }), both("no_street"));
  assert.deepEqual(areas(street("PO Box 12")), both("no_street"));
  assert.deepEqual(areas(street("12 Quay St", "Fresno")), both("not_held"));
  for (const no of ["13", "14B", "12C", "12-18", "12 1/2", "12½"])
    assert.deepEqual(areas(street(`${no} Quay St`)), both("address_not_found"), no);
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
  assert.equal(PORT({ street: null, town: "5 Oak Lane", region: null, postalCode: "x" }).town, null);
  const oakland = localityReader(viewOf("oakland-alameda"));
  assert.deepEqual(oakland({ whole: "5 Oak Lane, Berkeley, CA 94601-2345" }), {
    town: "Berkeley",
    postalCode: "94601",
    neighborhood: { undetermined: "not_held" },
    district: { undetermined: "not_held" },
  });
  const formless = get(TEST);
  delete formless.address_form;
  const none = localityReader(viewOf(formless))({ whole: "5 Oak Lane, San Marlow, 04001" });
  assert.deepEqual([none.town, none.postalCode], [null, null]);
});

// Public buildings of Oakland, each with the district the City itself gives for requests at that address.
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
test("an address of Oakland is told from its table: its neighborhood and district, whose map each is, and its sources", () => {
  const oakland = localityReader(viewOf("oakland-alameda"));
  const at = (whole: string) => areas({ whole: `${whole}, Oakland, CA` }, oakland);
  assert.deepEqual(oakland({ whole: "5366 College Ave, Oakland, CA 94618" }), {
    town: "Oakland",
    postalCode: "94618",
    neighborhood: {
      name: "Rockridge",
      map: { title: "neighborhoods, as last changed 26 July 2024", publisher: "City of Oakland, open data portal" },
      basis: ["2026-12-23 https://data.oaklandca.gov/d/sb4q-6bkc", "2026-12-23 https://data.oaklandca.gov/d/h6ar-qry5"],
    },
    district: {
      name: "District 1",
      map: {
        title: "Final Plan (F5), adopted by Resolution No. 22-004, 23 February 2022",
        publisher: "City of Oakland Redistricting Commission",
      },
      basis: [
        "2026-12-23 https://www.oaklandca.gov/Government/Boards-Commissions/Redistricting-Commission/Final-District-Map-Plan",
        "2026-12-23 https://data.oaklandca.gov/d/h6ar-qry5",
      ],
    },
  });
  for (const [whole, neighborhood, district] of [
    ["125 14TH STREET", "Civic Center", "District 2"],
    ["1801 Adeline St., Suite 2", "Ralph Bunche", "District 3"],
    ["1687 Mountain Bl", "Montclair", "District 4"],
    ["4805 Foothill Blvd", "Fremont", "District 5"],
    ["3301 East 12th Street", "Fruitvale Station", "District 5"],
    ["6833 International Blvd", "East 14th Street Business", "District 6"],
    ["9255 Edes Avenue", "Brookfield Village", "District 7"],
  ] as const)
    assert.deepEqual(at(whole), [neighborhood, district], whole);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a table's address too near a line, not in it, or in a town with none, is undetermined and says why", () => {
  const oakland = localityReader(viewOf("oakland-alameda"));
  const both = (code: string) => [code, code];
  assert.deepEqual(areas(street("1500 Lakeshore Ave", "Oakland"), oakland), ["near_line", "District 2"]);
  assert.deepEqual(areas(street("5366-9999 College Ave", "Oakland"), oakland), both("address_not_found"));
  assert.deepEqual(areas(street("125-5366 College Ave", "Oakland"), oakland), both("address_not_found"));
  assert.deepEqual(areas(street("5366 College Ave", "Piedmont"), oakland), both("not_held"));
  assert.deepEqual(areas(street("5366 College Ave", "Oakland", "TX"), oakland), both("not_held"));
  assert.deepEqual(areas(street("6430 Mystic St", "Oakland"), oakland), both("outside_areas"));
  assert.deepEqual(areas(street("5362-5366 College Ave", "Oakland"), oakland), ["Rockridge", "District 1"]);
  const bare = get("oakland-alameda");
  delete bare.localities.find((t: any) => t.town === "Oakland").districts;
  assert.deepEqual(areas(street("5366 College Ave", "Oakland"), localityReader(viewOf(bare))), [
    "Rockridge",
    "not_held",
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an address whose meter stands far from the next numbers of its street, in another area than theirs, is told neither", () => {
  const oakland = localityReader(viewOf("oakland-alameda"));
  for (const [one, neighborhood, district] of [
    // Alone among its hundred numbers, 13 km from the next.
    ["5220 7th St", "areas_disagree", "areas_disagree"],
    ["288 22nd St", "areas_disagree", "areas_disagree"],
    // A few hundred meters from the next: only what they do not share is left untold.
    ["6955 Foothill Bl", "areas_disagree", "District 6"],
    ["3607 Market St", "Longfellow", "areas_disagree"],
    ["1176 19th St", "areas_disagree", "District 3"],
    ["3054 Logan St", "areas_disagree", "District 5"],
  ] as const)
    assert.deepEqual(areas(street(one, "Oakland"), oakland), [neighborhood, district], one);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an address of Oakland with a postal code that no address there has is another Oakland's, or undetermined all the same", () => {
  const oakland = localityReader(viewOf("oakland-alameda"));
  const at = (postalCode: string | null) =>
    areas({ street: "5366 College Ave", town: "Oakland", region: null, postalCode }, oakland);
  for (const code of ["07436", "10001"]) assert.deepEqual(at(code), ["not_held", "not_held"], code);
  for (const code of [null, "94618", "94618-1234"])
    assert.deepEqual(at(code), ["Rockridge", "District 1"], String(code));
  assert.deepEqual(areas({ whole: "5366 College Ave, Oakland, CA 10001" }, oakland), ["not_held", "not_held"]);
});

test("a table is one town's and made from its own sources: a profile that gives it to another, or to other maps, is refused", () => {
  const refused = (change: (town: any) => void) => {
    const p = get("oakland-alameda");
    const at = p.localities.findIndex((t: any) => t.town === "Oakland");
    change(p.localities[at]);
    return validate(p).errors.map((e: any) => [e.path.replace(`localities[${at}].`, ""), e.code]);
  };
  assert.deepEqual(
    refused((t) => {
      t.town = "Reno";
    }),
    [["table", "locality_invalid"]],
  );
  for (const fact of ["neighborhoods", "districts", "points"])
    for (const said of ["title", "publisher"])
      assert.deepEqual(
        refused((t) => {
          t[fact][said] = "Another";
        }),
        [[`${fact}.${said}`, "locality_invalid"]],
      );
});

test("a street's last word that is a state's letters too is the street's, unless a street stands before it", () => {
  const oakland = localityReader(viewOf("oakland-alameda"));
  const read = (given: AddressGiven) => near(oakland(given).district);
  for (const one of ["12 Oak Ct", "12 Oak Ct Apt 4", "12 St Elmo CT", "12 Oak Wy"])
    assert.equal(read(street(one, "Oakland", "CA")), "address_not_found", one);
  assert.equal(read({ whole: "9 Elm St Oakland CT 06101" }), "not_held");
  assert.equal(read({ whole: "9 Elm St, Oakland, CT" }), "not_held");
  for (const [whole, town] of [
    ["44 Broadway Oakland CT 06101", "Oakland"],
    ["1221 Broadway Oakland CT", "Oakland"],
    ["7 Embarcadero Berkeley CT", "Berkeley"],
    ["44 Broadway Alameda WY", "Alameda"],
  ] as const) {
    const at = oakland({ whole });
    assert.deepEqual([at.town, near(at.district)], [town, "not_held"], whole);
  }
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("no unit, street, part of a building or other contact is kept as a town, whichever field it stands in", () => {
  const oakland = localityReader(viewOf("oakland-alameda"));
  for (const text of [
    "Apt B",
    "Rear Unit",
    "Upper",
    "Attn: Bob",
    "Attn Bob",
    "Broadway",
    "plee@x.example",
    "West",
    "P.O. Box Nine",
    "One Harbor Center",
    "TX",
  ]) {
    assert.equal(oakland({ street: "123 Main St", town: text, region: "CA", postalCode: null }).town, null, text);
    assert.equal(oakland({ whole: `123 Main St, ${text}` }).town, null, text);
    assert.equal(oakland({ whole: `123 Main St ${text} CA 94601` }).town, null, text);
  }
  assert.equal(oakland({ whole: "123 Main St, Harbor View" }).town, null, "nothing says that it is a town");
});

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
test("the town and the postal code are read wherever a source writes them", () => {
  const read = (address: AddressGiven, reader: typeof PORT) => {
    const { town, postalCode } = reader(address);
    return [town, postalCode];
  };
  const oakland = localityReader(viewOf("oakland-alameda"));
  for (const [whole, town, postalCode] of [
    ["123 Main St Oakland CA 94601", "Oakland", "94601"],
    ["123 Main St, Oakland, CA, 94601 (home)", "Oakland", "94601"],
    ["123 Main St, Oakland, CA 94601, attn Pat Lee", "Oakland", "94601"],
    ["6 Elm St, Oakland, Oregon", "Oakland", null],
    ["123 Main, Oakland, Alameda County, CA", "Oakland", null],
    ["9 Elm St Apt 4 San Marlow CA 94000", "San Marlow", "94000"],
    ["5 Broadway, New York, NY 10001", "New York", "10001"],
    ["5 Broadway, New York, New York", "New York", null],
    ["5 Pier Rd, Port Washington, NY", "Port Washington", null],
    ["5 Elm St, Albany, Albany County, NY 12201", "Albany", "12201"],
    ["12 Oakland Ave, Berkeley", "Berkeley", null],
    ["12 Oakland Ave", null, null],
    ["5 Oakland", null, null],
  ] as const)
    assert.deepEqual(read({ whole }, oakland), [town, postalCode], whole);
  for (const [given, town, postalCode] of [
    [street("12 Quay St", "Port Ellery, QX"), "Port Ellery", null],
    [street("12 Quay St", "Port Ellery QX 04999"), "Port Ellery", "04999"],
    [street("12 Quay St, Port Ellery, QX 04999", null), "Port Ellery", "04999"],
    [street("12 Quay St, Port Ellery, QX 04999", ""), "Port Ellery", "04999"],
  ] as const) {
    assert.deepEqual(read(given, PORT), [town, postalCode], JSON.stringify(given));
    assert.deepEqual(areas(given), ["Ropewalk", "District 2"], JSON.stringify(given));
  }
  assert.deepEqual(read(street(null, "New York"), PORT), ["New York", null]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a town of the same name in another state is given none of the view's areas", () => {
  for (const given of [
    street("12 Quay St", "Port Ellery", "TX"),
    street("12 Quay St", "Port Ellery", "Ontario"),
    street("12 Quay St", "Port Ellery, TX"),
    street("12 Quay St, Port Ellery, TX", null),
    { whole: "12 Quay St, Port Ellery, TX 75001" },
    { whole: "12 Quay St Port Ellery TX" },
    { whole: "12 Quay St, Port Ellery, Texas, USA" },
  ]) {
    assert.deepEqual(areas(given), ["not_held", "not_held"], JSON.stringify(given));
    assert.equal(PORT(given).town, "Port Ellery");
  }
  for (const own of ["QX", " q.x. ", "USA", ""])
    assert.deepEqual(areas(street("12 Quay St", "Port Ellery", own)), ["Ropewalk", "District 2"], own);
});

test("a text of more than a thousand characters is read as no address, so that no cell of a register takes long", () => {
  assert.equal(PORT({ whole: `${"a ".repeat(490)}Port Ellery` }).town, "Port Ellery");
  for (const long of [`${"a ".repeat(500)}Port Ellery`, `${"a,".repeat(500)}Port Ellery`]) {
    assert.equal(PORT({ whole: long }).town, null);
    assert.equal(PORT(street(long, long)).town, null);
  }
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
    [(p: any) => (p.address_form.other_region = "TX"), "address_form.other_region"],
    [(p: any) => (p.address_form.same_words = "st"), "address_form.same_words"],
    [(p: any) => p.address_form.same_words.push(["st", "saint"]), "address_form.same_words[3]"],
    [(p: any) => (p.localities[0].town = " "), `${town}.town`],
    [(p: any) => p.localities.push({ town: "port ellery", basis: "TEST" }), "localities[1].town"],
    [(p: any) => p.localities.push({ town: "Pt. Ellery", basis: "TEST" }), "localities[1].town"],
    [(p: any) => p.localities.push({ town: "Marlow", also: ["Port Ellery"], basis: "TEST" }), "localities[1].also"],
    [(p: any) => (p.localities[0].also = "x"), `${town}.also`],
    [(p: any) => (p.localities[0].neighborhoods.areas = []), `${town}.neighborhoods.areas`],
    [(p: any) => (p.localities[0].neighborhoods.areas[1].name = "Ropewalk"), `${town}.neighborhoods.areas[1]`],
    [(p: any) => (p.localities[0].districts.areas[0].rings = ["1 2, 3 4"]), `${town}.districts.areas[0].rings`],
    [(p: any) => (p.localities[0].districts.areas[0].rings = ["1 2, 3 4, 5 91"]), `${town}.districts.areas[0].rings`],
    [(p: any) => delete p.localities[0].neighborhoods.publisher, `${town}.neighborhoods.publisher`],
    [(p: any) => (p.localities[0].districts.title = " "), `${town}.districts.title`],
    [(p: any) => delete p.localities[0].points.license, `${town}.points.license`],
    [(p: any) => (p.localities[0].points.streets = null), `${town}.points.streets`],
    [(p: any) => (p.localities[0].points.streets[1].name = "Quay Street"), `${town}.points.streets[1]`],
    [(p: any) => (p.localities[0].points.streets[0].at = "12 -70.1"), `${town}.points.streets[0].at`],
  ] as const)
    assert.deepEqual(
      faultsOf((p) => void change(p)),
      [`${path} locality_invalid`],
    );
  const held = (p: any) => {
    const [t] = p.localities;
    const { town, neighborhoods, districts, points } = get("oakland-alameda").localities.find((x: any) => x.table);
    Object.assign(t, { table: "oakland", town, neighborhoods, districts, points });
    return t;
  };
  assert.deepEqual(faultsOf(held), [], "a town whose addresses stand in a table");
  assert.deepEqual(
    faultsOf((p) => (held(p).table = "nowhere")),
    [`${town}.table locality_invalid`],
  );
  assert.deepEqual(
    faultsOf((p) => delete held(p).points),
    [`${town}.table locality_invalid`],
  );
  assert.deepEqual(
    faultsOf((p) => (held(p).districts.areas = [])),
    [`${town}.districts.areas unknown_section`],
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

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a name that profiles give to different towns is told as neither, whichever names they are given by", () => {
  for (const change of [
    (p: any) => (p.localities = [{ town: "Marlow", also: ["Port Ellery"], basis: "TEST" }]),
    (p: any) => (p.localities[0].town = "Pt. Ellery"),
  ]) {
    const other = get(TEST);
    other.id = "test-other";
    change(other);
    const r: any = combine([TEST, other]);
    assert.deepEqual(
      r.conflicts.filter((c: any) => c.code === "localities").map((c: any) => c.values.length),
      [2],
    );
    assert.deepEqual(r.view.localities, []);
  }
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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
    "(510) 555–0100",
    "(510)-555-0100",
    "510 - 555 - 0101",
    "510‑555‑0101",
    "510-555-0107/0108",
  ])
    assert.deepEqual(found(`Pat Lee, ${phone}`), [["phone", phone]], phone);
  for (const address of [
    "12 Quay Street",
    "12A Old Quay St., Apt 4",
    "12 QUAY ST #4",
    "1411 E 31st St",
    "12 quay street",
    "12-14 Quay Street",
    "12 Skyline Circle",
    "150 Frank Ogawa Plz",
    "123-A Main St",
    "123 1/2 Main St",
    "123½ Main St",
    "123 Mâcon Street",
    "12 Quay St, 2nd Floor",
    "12 Quay St, Apt. B",
  ])
    assert.deepEqual(found(`Pat Lee, ${address}`), [["street_address", address]], address);
  assert.deepEqual(found("Call 555-0100 or write to 12 Quay Street, Port Ellery 04999"), [
    ["phone", "555-0100"],
    ["street_address", "12 Quay Street"],
  ]);
  assert.deepEqual(found("Tel.510.555.0109"), [["phone", "510.555.0109"]]);
  assert.deepEqual(found("No.-510-555-0110"), [["phone", "510-555-0110"]]);
  assert.deepEqual(found("she lives at 9 elm street with him"), [["street_address", "9 elm street"]]);
  assert.deepEqual(found("Unit 4 12 Quay Street"), [["street_address", "12 Quay Street"]]);
  // A number that a sign joins to a digit before it, which may be a house's.
  for (const [text, address] of [
    ["Lot 7;12 Quay Street", "12 Quay Street"],
    ["Unit 4:12 Quay Street", "12 Quay Street"],
    ["Lot 7/12 Quay Street", "12 Quay Street"],
    ["Item 3.1234 Oak Street", "1234 Oak Street"],
    ["Pat Lee, 1,234 Oak Street", "1,234 Oak Street"],
    ["Pat Lee, 1,234–1,240 Oak Street", "1,234–1,240 Oak Street"],
    ["at 10:30 Oak Street", "30 Oak Street"],
    ["$1,500 - 12 Oak Street", "12 Oak Street"],
  ] as const)
    assert.deepEqual(found(text), [["street_address", address]], text);
  for (const other of [
    // The names of organizations and the numbers of offices.
    "1221 Oak Street LLC",
    "3400 E 12th Street Associates LP",
    "1990 Oak Street Partners LP",
    "1221 OAK STREET, INC.",
    "Judge, Department 5 Superior Court",
    "Presiding Justice, Division 3 Appellate Court",
    "Clerk 2 Superior Court",
    "Commissioner, District 4 Park Place",
    "a 10 minute drive",
    "2 of the 5 courts of the square",
    "born 1970-05-01",
    "Port Ellery, QX 04999-1234",
    "$1,234,567.89",
    // Digits that a sign joins to others and are no house's, though a street follows.
    "at 10:05 Oak Street",
    "10:30 a.m. Oak Street",
    "10:30 AM City Hall Plaza",
    "12/26/2026 Oak Street",
    "$1,500 Oak Street",
    "$12.5 Oak Street",
    "$1,500-2,500 Oak Street",
    "$12.50-15.75 Oak Street",
    "Section 9.04 Park Place",
    "Ordinance No. 13579 C.M.S.",
    "plee@port-ellery.example",
    "the 5 members of the court",
    "Ropewalk",
    // Digits that are no telephone number: by their first ones, and by where they part and how many they are.
    "15100240481",
    "510-024-0481",
    "(510) 024-0481",
    "APN 024-0481-012",
    "024-0481-012-03",
    "024-0481-12",
    "APN 555.0100.12",
    "024-0481-012-00",
    "024-0481-012 1234 Broadway",
    // Digits that could begin a number, which the text says are a parcel's.
    "parcel no. 555-0100-123",
    "Assessor’s Parcel Number: 225-0110-045-01",
    "APN #555-0481-012 1234 Broadway",
    "APN 024-0481-012 Oak Street",
    "APN 225-0110-045 Oak Street",
    "APNs 024-0481-012, 225-0110-045; 225-0110-12, and 225-0110-046 & 225-0110-047",
    "0.5105550100",
  ])
    assert.deepEqual(found(other), [], other);
  // Seven digits after what can't be an area code, and before what is no part of them.
  assert.deepEqual(found("Suite 100 555-0100"), [["phone", "555-0100"]]);
  assert.deepEqual(found("Suite 100 555 0100"), [["phone", "555 0100"]]);
  assert.deepEqual(found("555 0100 123 copies"), [["phone", "555 0100"]]);
  assert.deepEqual(found("Call 555-0100. 12 did."), [["phone", "555-0100"]]);
  // Seven digits or ten with something joined that makes no parcel's number of them.
  for (const run of [
    "555-0100.12",
    "555-0100-12",
    "555-0100-123",
    "555.0100.123.01",
    "555-0100-0107",
    "024-0481.012",
    "024-0481-0107",
    "12-555-0100",
    "100-555-0100",
    "225-0110-045-0000",
    "024-0481-555-0100",
    "510-555-0100-0107",
    "(510) 555-0100.12",
    "5105550100-0107",
    "3.5105550100-0107",
    "12.15105550100",
  ])
    assert.deepEqual(found(`Pat Lee, ${run}`), [["phone", run]], run);
  // A parcel's word that isn't right before the digits, or whose list has ended, says nothing of them.
  for (const [text, phone] of [
    ["the owner of the parcel. 555-0100-12", "555-0100-12"],
    ["Parcel\n555-0100-12", "555-0100-12"],
    ["APN 225-0110-045, Pat Lee, 555-0100-12", "555-0100-12"],
    ["APN 225-0110-045,\n555-0100-12", "555-0100-12"],
    ["APN 225-0110-045, 555-0100", "555-0100"],
    ["APN 225-0110-510 555-0101", "555-0101"],
  ] as const)
    assert.deepEqual(found(text), [["phone", phone]], text);
  // Whole numbers that a dash or a point joins.
  for (const [joined, ...each] of [
    ["555-0100-555-0101", "555-0100", "555-0101"],
    ["555-0100.555-0101", "555-0100", "555-0101"],
    ["510-555-0100-555-0101-555-0102", "510-555-0100", "555-0101", "555-0102"],
    ["555-0100-510-555-0101", "555-0100", "510-555-0101"],
    // The last digits joined begin a number that a blank parts.
    ["555-0100-510 555-0101", "555-0100", "510 555-0101"],
  ] as const)
    assert.deepEqual(
      found(`Pat Lee, ${joined}`),
      each.map((one) => ["phone", one]),
      joined,
    );
  const { language: _, language_words: __, ...wordless } = get(TEST);
  const without = contactFinder(viewOf(wordless));
  assert.deepEqual(without.in("06 12 34 56 78, mobile 612 345 678"), [{ is: "phone", from: 0, to: 14 }]);
  assert.equal(without.readsStreets, false);
  // With no language nothing names a parcel's number.
  assert.deepEqual(without.in("APN 225-0110-045"), [{ is: "phone", from: 4, to: 16 }]);
  assert.deepEqual(without.in("APN 024-0481-012"), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a number of any country is found by a word beside it, or by its shape, and digits that are something else are not", () => {
  const { in: find } = contactFinder(viewOf(TEST));
  const found = (text: string) => find(text).map(({ from, to }) => text.slice(from, to));
  // By its shape alone.
  for (const phone of [
    "06 12 34 56 78",
    "06.12.34.56.78",
    "06-12-34-56-78",
    "06. 12. 34. 56. 78",
    "0612345678",
    "020 7946 0958",
    "(020) 7946 0958",
    "(0)20 7946 0958",
    "0171/1234567",
    "0171/1234567-12",
    "0171 12 34 56 78",
    "01632 960 123",
    "098765 43210",
    "021 345 678",
    "021 345 678 2026",
    "087 123 4567",
    "024-048-1012",
    "(012) 345-6789",
    "0 532 123 45 67",
    "0 (532) 123 45 67",
    "0033 6 12 34 56 78",
    "0033612345678",
    "0044 (0)20 7946 0958",
    "+44 (0)20 7946 0958",
    "020 7946 0958 ext. 12",
    "91 123 45 67",
    "612 34 56 78",
    "8 (912) 345-67-89",
    "55 1234 5678",
    "138 1234 5678",
    "(11) 91234-5678",
    "(11) 9 1234-5678",
    "(91) 98765 43210",
    "(84) 912-345-678",
    "011 44 20 7946 0958",
    "011 33 6 12 34 56 78",
    "044 55 1234 5678",
    "030 1234 567",
    "030 1234 56",
    "0 30 / 12 34 56 78",
    "(0 30) 12 34 56 78",
    "(0)6 12 34 56 78",
    "06·12·34·56·78",
  ])
    assert.deepEqual(found(`Pat Lee, ${phone}, Port Ellery`), [phone], phone);
  // By a word right before it, or in parentheses right after.
  for (const [text, ...phones] of [
    ["Tel. 612 345 678", "612 345 678"],
    ["phone (work): 12345", "12345"],
    ["Mobile number is 12 34 56 78", "12 34 56 78"],
    ["fax: 9123-4567", "9123-4567"],
    ["ph. (91) 123.45.67", "(91) 123.45.67"],
    ["WhatsApp 98765 43210", "98765 43210"],
    ["call her cell 612345678", "612345678"],
    ["reach Pat Lee any day at 5512 3456", "5512 3456"],
    ["Call Pat on 612 345 678. 12 did.", "612 345 678"],
    ["612 345 678 (mobile)", "612 345 678"],
    ["12 34 56 78 (cell, evenings)", "12 34 56 78"],
    ["Phones: 612 345 678, 612 345 679 or 612 345 680", "612 345 678", "612 345 679", "612 345 680"],
    ["tel 612 345 678 x12, 612 345 679", "612 345 678 x12", "612 345 679"],
    ["Phones: 7123 4567 / 7123 4568", "7123 4567", "7123 4568"],
    ["Phones: 7123 4567\n7123 4568", "7123 4567", "7123 4568"],
    ["Phones: 7123 4567 612 345 679", "7123 4567", "612 345 679"],
    ["Phones: 555-0100 / 555-0101", "555-0100", "555-0101"],
    ["tel 011 49 171 12345678", "011 49 171 12345678"],
    ["Tel. No.: 7123 4567", "7123 4567"],
    ["7123 4567 (tel.)", "7123 4567"],
    ["7123 4567 (his cell)", "7123 4567"],
    ["7123 4567 (WhatsApp only)", "7123 4567"],
    ["called Pat 612 345 678", "612 345 678"],
    ["contact no. 0612345678", "0612345678"],
    ["M: 612 345 678", "612 345 678"],
    // A letter of a contact line with no colon.
    ["Pat Lee M 612 345 678", "612 345 678"],
    ["T. 612 345 678 F 612 345 679", "612 345 678", "612 345 679"],
    ["Port Ellery, QX 04999 C 7123 4567", "7123 4567"],
    ["M 612345678 x12", "612345678 x12"],
    // A colon or brackets.
    ["home: 612 345 678, Mob: 612 345 679", "612 345 678", "612 345 679"],
    ["(m) 612 345 678, [mobile] 612 345 679", "612 345 678", "612 345 679"],
    ["612 345 678 (h), 612.345.679 (work) 7123 4567 [cell]", "612 345 678", "612.345.679", "7123 4567"],
    ["home: 612 345 678 (h)", "612 345 678"],
    // An abbreviation, before the digits or after them.
    ["mob. 612 345 678, cel 612 345 679", "612 345 678", "612 345 679"],
    ["cell 612 345 678, ph. 612 345 679", "612 345 678", "612 345 679"],
    ["Mob. No. 612345678", "612345678"],
    ["mob 5512 3456, cel: 55123456", "5512 3456", "55123456"],
    ["Tele. 612 345 678, phn - 612 345 679", "612 345 678", "612 345 679"],
    ["SMS 612 345 678 or txt 612 345 679", "612 345 678", "612 345 679"],
    ["612 345 678 mob, 612 345 679 ph.", "612 345 678", "612 345 679"],
    ["612 345 678 (her mob)", "612 345 678"],
    ["Hm: 612 345 678, wk: 612 345 679, (ofc) 612 345 670", "612 345 678", "612 345 679", "612 345 670"],
    ["Res: 612 345 678, HP: 9123 4567", "612 345 678", "9123 4567"],
    ["Contact: 612 345 678 / WA: 612 345 679", "612 345 678", "612 345 679"],
    ["O: 612 345 678, D: 612 345 679, Off: 612 345 670", "612 345 678", "612 345 679", "612 345 670"],
    ["Contact details: 612 345 678, Mob Num: 612 345 679", "612 345 678", "612 345 679"],
    ["Fx 612 345 678, TTY: 612 345 679", "612 345 678", "612 345 679"],
    ["her mob is 612 345 678", "612 345 678"],
    // An area's code of one digit is no phase.
    ["Ph: 4-1234567, ph. 3 3456789", "4-1234567", "3 3456789"],
    ["Ph: 2 2012-3456", "2 2012-3456"],
    // Any blank or dash between the groups, and a line that ends before the digits or within them.
    ["mob 612\u00a0345\u00a0678, Mob. 612–345–679", "612\u00a0345\u00a0678", "612–345–679"],
    ["Mob.\n612 345 678", "612 345 678"],
    ["Mob. 612 345\n678", "612 345\n678"],
    ["mob. 5512345, mob. 91234500, mob. 20123456", "5512345", "91234500", "20123456"],
    ["WA: 9123 4567", "9123 4567"],
    ["Mob. 98765-43210", "98765-43210"],
    // However round the digits are.
    ["mob. 5512000, mob. 5550 1200", "5512000", "5550 1200"],
    ["Mob. 1250000", "1250000"],
    ["Mob. 12500000", "12500000"],
    ["Mob. 20261226", "20261226"],
    ["Mob. 1 250 000", "1 250 000"],
    ["Mob. 1 1250000", "1 1250000"],
    ["Mob. 125000 125000", "125000 125000"],
    ["Mob. 5000 5000", "5000 5000"],
    ["Mob.\n100 200 300", "100 200 300"],
    ["Mob. 12500 13000", "12500 13000"],
    ["Mob. 15500 17250 14900", "15500 17250 14900"],
    ["Tele. 1215 1342 1422", "1215 1342 1422"],
    ["Mob. 1250413 1315002 1290117", "1250413", "1315002", "1290117"],
    ["Tele. 5410-100-200", "5410-100-200"],
    ["Tele.\n1254\n1387\n2210", "1254\n1387\n2210"],
    ["HP: 100 200 300", "100 200 300"],
    ["Cel. 20 21 22 23", "20 21 22 23"],
    ["45 50 55 60 ph", "45 50 55 60"],
    ["1250000 mob", "1250000"],
    ["SMS 5512000, Hm: 5512000, contact: 5550 1200", "5512000", "5512000", "5550 1200"],
    ["5512000 (Pat mob)", "5512000"],
    // One that names other things too.
    ["Tele. 5512000, Tele. 5550 1200, 1250000 (res)", "5512000", "5550 1200", "1250000"],
    ["Fx 12000 13000 14000, Res: 1 250 000", "12000 13000 14000", "1 250 000"],
    ["D: 5512345 R: 4412345", "5512345"],
    ["Olympia, WA: 125000 130000, WA: 7705310", "125000 130000", "7705310"],
    ["HP: 2023-0789", "2023-0789"],
    ["612 345 678 (o), (d) 612 345 679, 612 345 670 (WA)", "612 345 678", "612 345 679", "612 345 670"],
    ["612 345 678 (cells)", "612 345 678"],
    // The ends of a range are near each other.
    ["43210-98765 mobile", "43210-98765"],
    // Whole numbers side by side.
    ["mob. 612345678 / 632145679 / 678345670", "612345678", "632145679", "678345670"],
    ["Mob. 61234567 61234568 61234569", "61234567", "61234568", "61234569"],
    ["cel 5512345 / 5532167 / 5498761", "5512345", "5532167", "5498761"],
    ["98765-43210 mobile", "98765-43210"],
    ["cel. 11 91234-5678, cel. 91234-5679", "11 91234-5678", "91234-5679"],
    ["mob 447911 123456", "447911 123456"],
    // More words beside the abbreviation.
    ["612 345 678 (mob, evenings) 612 345 679 (Pat mob)", "612 345 678", "612 345 679"],
    ["612 345 678 (tele only)", "612 345 678"],
    ["612 345 678 mob. Call after 5.", "612 345 678"],
    ["612 345 678 mob / 612 345 679 mob (evenings)", "612 345 678", "612 345 679"],
    // "No." and "number", where nothing says what else the number is of.
    ["Pat Lee, no. 612 345 678", "612 345 678"],
    ["No. 0612345678", "0612345678"],
    ["Nos. 612 345 678, 612 345 679", "612 345 678", "612 345 679"],
    ["her number is 612 345 678", "612 345 678"],
    // A word right after the digits.
    ["612 345 678 mobile", "612 345 678"],
    ["612 345 678 telephone", "612 345 678"],
    ["612 345 678, cell, evenings", "612 345 678"],
    ["7123 4567 - fax", "7123 4567"],
    ["612 345 678 text only", "612 345 678"],
    ["04999-1234 phone 555-0100", "555-0100"],
    ["Suite 12 555-0100 cell", "555-0100"],
    // A postal code before a word that speaks for the digits after it.
    ["QX 94612-2034 Telephone No. (510) 555-0100", "(510) 555-0100"],
    ["QX 94612-2034 | Phone/Fax: 612 345 678", "612 345 678"],
    ["phones 7123 4567 612 345 679 7123 4568", "7123 4567 612", "345 679 7123 4568"],
    ["555 0103 510-555-0100 (cell)", "555 0103", "510-555-0100"],
    ["mobile 171-1234 5678", "171-1234 5678"],
    ["telephone 510-024-0481", "510-024-0481"],
    ["Tel: 91 123 45\n67", "91 123 45\n67"],
    ["Tel: 612345678\n2026", "612345678"],
    ["mobile 55 11 91234\n5678", "55 11 91234\n5678"],
    ["mobile 91 123 45 67 12/26/2026", "91 123 45 67"],
    ["case no. 5, mobile 0612 345 678", "0612 345 678"],
    // Every sign that Unicode has for one, and the comma that parts a number from the next cell.
    ...["\u2015", "\u2212", "\ufe63", "\uff0d", "\uff0e", "\u2044", "\u00a0", "\u200b", "\u30fb"].map(
      (sign) => [`Tel: 612${sign}345${sign}678`, `612${sign}345${sign}678`] as const,
    ),
    ["Tel: 612 345 678,214", "612 345 678"],
    // Hours have minutes by fives.
    ["Home: 2345-1234, office: 0900-1730", "2345-1234"],
    // The nearer word before the digits says what they are.
    ["APN, mobile 024-0481-012", "024-0481-012"],
    ["mobile, APN 225-0110-045"],
    ["APN 225-0110-045 (mobile)"],
    ["APN 012-345-678, 06 12 34 56 78", "06 12 34 56 78"],
  ] as const)
    assert.deepEqual(found(text), phones, text);
  // Two numbers side by side, and what stands beside one.
  for (const [text, ...phones] of [
    ["06 12 34 56 78 06 98 76 54 32", "06 12 34 56 78", "06 98 76 54 32"],
    ["0612345678/0698765432", "0612345678", "0698765432"],
    ["0612345678,0698765432", "0612345678", "0698765432"],
    ["030 12 34 56\n78, home", "030 12 34 56\n78"],
    ["01632 12345 67 people", "01632 12345 67"],
    ["087 123 4567 12 people", "087 123 4567 12"],
    ["please check 06 12 34 56 78", "06 12 34 56 78"],
    ["91 123 45 67,91 123 45 68", "91 123 45 67", "91 123 45 68"],
    ["Suite 12 06 12 34 56 78 22 people", "06 12 34 56 78"],
    ["Port Ellery, QX 04999 510 555 0100", "510 555 0100"],
    ["06 12 34 56 78 12 Quay Street", "06 12 34 56 78 12 Quay Street"],
  ] as const)
    assert.deepEqual(found(text), phones, text);
  assert.deepEqual(find("reach us at 12345 Oak Street"), [{ is: "street_address", from: 12, to: 28 }]);
  for (const other of [
    "call 12/26/2026",
    "text 2026-12-26",
    "call 10:30",
    "call 10,000 voters",
    "call 911",
    "hotel 612 345 678",
    "the phones of 12345 people",
    "01/05/2026 123456",
    "01/05/26 1234567",
    "05 06 2026 100 200",
    "09.30 10.15 11.00",
    "07-04 07-05 09-06",
    "10:05 2026 1234",
    "4,016 - 148 143",
    "05/01/2026-05/31/2026",
    "01.05.2026–01.12.2026",
    "06.12.26 07.12.26",
    "05/01-05/31/2026",
    "01/2026 - 03/2026",
    "call 2026-12-26/2026-12-28",
    "12/26/2026 (phone)",
    "APN 012-345-678, 012-345-679 and 012-345-680",
    "Parcel No. 0123456789",
    "0.0612345678",
    "$ 012 345 678",
    "$0612345678",
    "#0612345678",
    "Case No. 0612345678",
    "Serial No. 0612345678",
    "acct. no. 0612345678",
    "APN 024 0481 012",
    "Project No. 1005640-41",
    "No. 22-12345",
    "No. 20261234",
    "(No. 7496263G)",
    "Pat Lee no. 612 345 678",
    "P.C. 13301-13305",
    "G.C. 7920.545",
    "Penal C. 13301-13305",
    "p. 1203-1210",
    "C 22-01234",
    "C 1-1 1-2 1-9 1-14 2-1",
    "F 2025 2026",
    "Section C 1234567",
    "140 700 m 145 709 150 709",
    "head -c 1000000",
    "1 234 567 phones",
    "1 234 567 mobile users",
    "2025-2026 mobile",
    "permit 12345678 mobile",
    "612 345 678 home",
    "work 612 345 678",
    "m 612 345 678",
    "homework: 612 345 678",
    // An abbreviation that means another thing.
    "Ph. 3.12",
    "Ph. 2 2025-26",
    "Ph. 2 125000.00",
    "Ph.D. 1998-2004",
    "m: 12",
    "Mob. 125000.00",
    "Mob. 17.128.110",
    "Mob. 2025 2026 2027",
    "Mob. 94612-2034",
    "Mob. 54950-54963",
    "Mob. 22-01234",
    "612 345 678 mob violence",
    "612 345 678 Ph II",
    "Tele. 12500",
    "Res: 2023-0789",
    "2023-0789 (res)",
    "D:20190304",
    "5332100 Telephone services",
    "Res. 612 345 678",
    "Seattle, WA: 98101-2034",
    "notes.txt 1234567",
    "12500 (mob only)",
    "SMS12345678",
    "one-off: 612 345 678",
    // Other things' shapes beside a slighter sign.
    "QX 94612-2034 (phone)",
    "Pat Lee, Apt C 94612-2034",
    "Office: 94612-2034",
    "17.128.110 Mobile antennas",
    "5.04.010.1 Mobile vending",
    "17.128.110 Cellular antennas",
    "54950-54963 fax",
    "2025 2026 2027 mobile",
    "2024-25 2025-26 mobile",
    "Lee, Pat M. 125000.00 13000.00",
    "LEE PAT M 110234.56",
    "Pat H 94612 100.00",
    "F 12.5 13.5 14.5",
    "W 122.27082",
    "C 17.136.040",
    "C. 2025-26 2026-27",
    "M 0900-1700",
    "Work: 125000.00",
    "54953.8.3(C)",
    "(c) 2024-2026",
    "0 12/26/2026",
    "0 6 12 34 56 78",
    "Permit # 012345678",
    "account 0123456789",
    "EIN 04-2103580",
    "pH 6.55-8.55",
    "account number: 06 1234 5678",
    "receipt number 0090-5383035",
    "011 - 0836 - 017",
    "001-0001-001-00",
    "0001193125-26-000123",
    "0853110449d70418d5",
    "03234436-19BA-4746",
    "RG-06-12345-678",
    "0 200 100 500",
    // What another country's number may be, and a table's figures or a term's years as well.
    "612 345 678",
    "12 34 56 78",
    "2025 2026",
    "12 2025 2026",
    "(20) 172 172 122",
    "(12) 2025 2026",
    "91 123 45 67 89",
  ])
    assert.deepEqual(found(other), [], other);
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("a profile's words of any sound pattern find what they name: escapes, classes, brackets, and longer forms", () => {
  const words = ["lot(?:\\s+tract)?", "tract", "Soci\\u00e9t\\u00e9", "[\\]a(]rust"].map((re) => ({
    pattern: { re },
    basis: "TEST",
  }));
  const profile: any = structuredClone(get(TEST));
  profile.language_words = {
    ...profile.language_words,
    parcel_words: words,
    unit_words: words,
    organization_words: words,
    phone_words: words,
    street_words: ["Camino", "Camino\\s+Real", "Calle/Rúa"].map((re) => ({ pattern: { re }, basis: "TEST" })),
    conjunctions: ["pl\\u00fas", "as\\s+well"].map((re) => ({ pattern: { re }, value: "and", basis: "TEST" })),
  };
  assert.equal(validate(profile).ok, true);
  const { in: find } = contactFinder(viewOf(profile));
  for (const text of [
    "lot 225-0110-045 PLÚS 225-0110-046, as well 225-0110-047; société 225-0110-048",
    // A word that begins inside another hides no whole one after it.
    "pilot tract 225-0110-045",
    "pilot tract 5 Quay Street",
    "12 Quay Street SOCIÉTÉ",
    "12 Quay Street Lee Sons, ARUST",
  ])
    assert.deepEqual(find(text), [], text);
  assert.equal(find("12 Quay Street lee Société").length, 1);
  assert.deepEqual(find("Soci\u00e9t\u00e9: 612 345 678"), [{ is: "phone", from: 9, to: 20 }]);
  // A street word of several words, or with a sign in it.
  for (const address of ["12 Old Camino Real", "12 old camino real, Apt 4", "12 Old Calle/Rúa"])
    assert.deepEqual(
      find(`(Pat Lee, ${address})`),
      [{ is: "street_address", from: 10, to: 10 + address.length }],
      address,
    );
  const read = localityReader(viewOf(profile));
  assert.equal(read({ whole: "12 Old Camino Real San Marlow QX 04001" }).town, "San Marlow");
  assert.equal(read({ whole: "12 Quay St, Old Camino Real, QX" }).town, null);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a text is cut of every telephone number and street address, each leaving its mark, by which it is told", () => {
  const { readsStreets, cut } = contactCutter(viewOf(TEST));
  assert.equal(readsStreets, true);
  for (const [text, left] of [
    ["Pat Lee, (510) 555-0100", `Pat Lee, ${PHONE_LEFT_OUT}`],
    ["12 Quay Street, Port Ellery", `${ADDRESS_LEFT_OUT}, Port Ellery`],
    ["Call 555-0100 or 12 Quay Street", `Call ${PHONE_LEFT_OUT} or ${ADDRESS_LEFT_OUT}`],
    // Two that a dash joins, one of them run together.
    ["510-555-0100-5105550101", `${PHONE_LEFT_OUT}-${PHONE_LEFT_OUT}`],
  ] as const) {
    assert.equal(cut(text), left);
    assert.equal(hasLeftOut(left), true);
  }
  for (const text of ["Pat Lee", "Parcel 024-0481-012, 3 lots", ""]) {
    assert.equal(cut(text), text);
    assert.equal(hasLeftOut(text), false);
  }
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("of a line of headings the telephone's are told, and none in a name or a sentence; and what a figure's own words say", () => {
  const { inLine, isTotal, isAnothers } = telephoneHeadings(viewOf("oakland-alameda"));
  for (const [line, ...headings] of [
    ["Name Phone 1 Phone 2", "Phone", "Phone"],
    ["Speaker Phone Room", "Phone"],
    ["Name,Home,Ext", "Home"],
    ["Name Home Cell 2025", "Home", "Cell"],
    ["Home", "Home"],
    ["Contact number", "Contact", "Contact number"],
    ["Name Home Phone Email", "Home", "Phone"],
    ["Name | Phone | Email Address", "Phone"],
    ["Home Phone Number", "Phone", "Phone Number"],
    ["Phone No.", "Phone", "Phone No"],
    ["Name and Phone", "Phone"],
    ["Name of Commissioner Phone", "Phone"],
    ["Name Phone Term of Office", "Phone"],
    ["Department Telephone", "Telephone"],
    ["HOMEPHONE", "HOMEPHONE"],
    ["Oakland Mobile Crisis Team"],
    ["IT Phone System"],
    ["New City Phone Contract"],
    ["Comcast Business Phone"],
    ["Program Name Home Loans"],
    ["Vessel Phone Berth"],
    ["Contact Name"],
    ["Name Term of Office"],
    ["and phone number"],
    ["Mobile Home Rent Board"],
    ["Telephone or Zoom"],
    ["Home Loans Program"],
    ["Public Works Office"],
    ["Cell Phone Policy"],
    ["Name Home Address"],
    ["Permit No. Address Work Type Status"],
    ["Roll Call"],
    ["Call to Order"],
    ["Ask at the front desk by phone."],
  ] as const)
    assert.deepEqual(
      inLine(line),
      headings.map((one) => `\u2013 ${one}: `),
      line,
    );
  assert.deepEqual(["Grand total", "Ana Lee", "Per Olsen"].map(isTotal), [true, false, false]);
  for (const words of [
    "Permit ",
    "Account ",
    "Case No. ",
    "Case File ",
    "Parcel ",
    "Purchase order ",
    "Lee, contract ",
  ])
    assert.equal(isAnothers(words), true, words);
  for (const words of ["Ann Lee ", "Jimmy Page ", "Phone "]) assert.equal(isAnothers(words), false, words);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a cell that names a value's kind says that the next is a telephone's only where its heading names nothing of its own", () => {
  const { inRows } = telephoneHeadings(viewOf("oakland-alameda"));
  const placed = (row: string) => new Map(row.split("|").map((cell, at) => [at, cell]));
  const said = (headings: string, row: string) =>
    inRows(placed(headings))?.(placed(row), row.split("|").length - 1) ?? "";
  for (const [headings, row, word] of [
    ["Kind|Value", "Home phone|5550142", "phone"],
    ["Name|Contact type|Note|Details", "Ana Lee|Owner's cell||612 345 678 ext. 4", "cell"],
    ["Type|Number", "Work Phone 2|5550142", "Phone"],
    ["Phone 1 - Type|Phone 1 - Value", "Home|5550142", "Home"],
    ["Type|Number", "Phone (home)|5550142", "Phone"],
    ["Type|Number", "Contact phone|5550142", "phone"],
    // Where a heading says "contact", a telephone's word alone is enough.
    ["Contact method|Details", "Phone|5550142", "Phone"],
    ["Contact|Number", "Office phone|5550142", "phone"],
    ["Type|Contact", "Cell phone|5550142", "phone"],
    // Else a sum's shape stays, and a telephone's goes.
    ["Type|Value", "Telephone|612 345 678", "Telephone"],
    ["Type|Value", "Cell phone|6123456789", "phone"],
    ["Type|Value", "Public telephone|5550142 ext. 4", "telephone"],
  ] as const)
    assert.equal(said(headings, row), `\u2013 ${word}: `, row);
  for (const [headings, row] of [
    // The next one's heading names a thing, or may.
    ...["Amount", "Request", "Permit", "Value ($)", "Value 2025", "2025", ""].map((one) => [
      `Kind|${one}`,
      "Phone|5550142",
    ]),
    // So may the first one's: a budget's line, and the way that a request came in.
    ...["Item", "Source", "Work type", ""].map((one) => [`${one}|Value`, "Telephone|5550142"]),
    ["Type|Number", "Phone|5550142"],
    // A budget and a bill have these too.
    ...[
      "Phone",
      "Cell phone",
      "Phone/Fax",
      "Phone (cell)",
      "Office phone",
      "Business phone",
      "Public telephone",
    ].flatMap((one) => [
      ["Type|Number", `${one}|5550142`],
      ["Type|Value", `${one}|5550142`],
    ]),
    ["Type|Details", "Telephone|1234567 1234568"],
    ["Kind|Value|Value 2", "Home phone|5550142|5550143"],
    ...["Telephone expense", "Total phone", "Complaint by phone", "Mobile home", "Home", "Phones"].map((one) => [
      "Kind|Value",
      `${one}|5550142`,
    ]),
    ...[
      "45000",
      "1250000",
      "1234567-",
      "1250000.00",
      "1 250 000",
      "(1250000)",
      "1250000 calls",
      "20250101",
      "2024-2025",
      "24-005512",
    ].map((one) => ["Kind|Value", `Home phone|${one}`]),
    ["Contact type|Value", "Telephone|1250000"],
    // However long a cell is.
    ["Kind|Value", `Home phone|5550142${" ".repeat(500_000)}Z`],
  ] as const)
    assert.equal(said(headings as string, row as string), "", `${headings}: ${row?.slice(0, 60)}`);
});

test("a comma that parts a number from the next cell is told from an amount's", () => {
  for (const [text, read] of [
    ["Ana,612 345 678,214", "Ana,612 345 678;214"],
    ["Ana,214,612 345 678", "Ana,214;612 345 678"],
    ["5550142,214", "5550142;214"],
    ["1,200,300 45,000,000", "1,200,300 45,000,000"],
    ["1001 234,567", "1001 234,567"],
  ] as const)
    assert.equal(numberSigns(text), read);
});
