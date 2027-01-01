// What of a home or a telephone stands in the name of a file, or in an address of the web, as people write them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, contactFinder, contactsInName, get, profileId } from "../contract.ts";

const id = profileId("test-port-ellery");
const profile = id === null ? null : get(id);
assert.ok(profile);
const made = combine([profile]);
assert.ok(made.ok);
const { in: look } = contactFinder(made.view);
const foundIn = (name: string) => contactsInName(made.view, name, look).map(({ is }) => is);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a street address or a telephone number is found in a name however its words are parted", () => {
  for (const name of [
    "Complaint 412 Elm Street.pdf",
    "Letter_to_J_Doe_1221-Oak-St-Apt-4.pdf",
    "Letter to J Doe 1221-Oak-St.pdf",
    "Statement 412 Elm Street-signed.pdf",
    "412 Elm Street.final.pdf",
    "412%20Elm%20Street.pdf",
    "Complaint412ElmStreet.pdf",
    "https://files.example/permits/412-Elm-Street.pdf?dl=1",
    "https://files.example/permits?address=412+Elm+Street&unit=3",
  ])
    assert.deepEqual(foundIn(name), ["street_address"], name);
  for (const name of ["510-555-0134 voicemail.m4a", "voicemail_510_555_0134.m4a"])
    assert.deepEqual(foundIn(name), ["phone"], name);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("one is found where no sign or capital parts its words, where another sign does, and where its street word ends the name", () => {
  for (const name of [
    "412elmstreet.pdf",
    "SMITH412ELMST.pdf",
    "412elm st.pdf",
    "412elmstreetport.pdf",
    "412aElmStreet.pdf",
    "evictionNotice7OakLane.pdf",
    "412O'FarrellStreet.pdf",
    "1221-14thave.pdf",
    "122114thAve.pdf",
    "J.Doe.412.Elm.Street",
    "412~Elm~Street.pdf",
    "412%2520Elm%2520Street.pdf",
    "https://files.example/permits?num=412&street=Elm+Street",
    "https://files.example/2026/05/412-elm-street",
  ])
    assert.deepEqual(foundIn(name), ["street_address"], name);
  for (const name of [
    "14thStreet.pdf",
    "4thAvenue.pdf",
    "2026report.pdf",
    "https://paper.example/2026/05/02/us/port-court.html",
    "https://www.example.gov/2026/05/street-paving",
  ])
    assert.deepEqual(foundIn(name), [], name);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a name's street that has no street word is found by a town's own list of addresses, and by no number before a word alone", () => {
  const oakland = profileId("oakland-alameda");
  const held = oakland === null ? null : get(oakland);
  assert.ok(held);
  const town = combine([held]);
  assert.ok(town.ok);
  const { view } = town;
  const { in: inName } = contactFinder(view, "name");
  const isFound = (name: string) => contactsInName(view, name, inName).length > 0;
  for (const name of [
    "Smith, J - 1423 Broadway.pdf",
    "1423-Broadway-Apt-4.pdf",
    "https://files.example/p/2657-las-aromas",
    "2657LasAromas.pdf",
  ])
    assert.equal(isFound(name), true, name);
  for (const name of ["Broadway corridor study 2026.pdf", "9999 Broadway.pdf", "412 Calle Elm.pdf", "412 Agendas.pdf"])
    assert.equal(isFound(name), false, name);
  // What looks through a text goes by a street word alone, and no other town's list tells of this one's.
  assert.deepEqual(contactFinder(view).in("1423 Broadway"), []);
  assert.deepEqual(contactFinder(made.view, "name").in("1423 Broadway"), []);
});

test("a number that is no house's and no telephone's leaves a name as it is", () => {
  for (const name of [
    "Resolution 88412.pdf",
    "Permit M-2024-0117.pdf",
    "Minutes of 2026-05-02.pdf",
    "IMG_20260502_101530.jpg",
    "https://www.example.gov/DocumentCenter/View/12345/Minutes-of-May",
    "100%.pdf",
  ])
    assert.deepEqual(foundIn(name), [], name);
});

test("what looks is given the name as it is written first, and its words where that holds nothing", () => {
  const given: string[] = [];
  const words = contactsInName(made.view, "1221-Oak-Street.pdf", (text) => {
    given.push(text);
    return text.includes("1221 Oak Street") ? [text] : [];
  });
  assert.deepEqual([given, words], [["1221-Oak-Street.pdf", "1221 Oak Street\npdf"], ["1221 Oak Street\npdf"]]);
});
