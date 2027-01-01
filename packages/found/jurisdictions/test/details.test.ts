// What of somebody is found in a text that leaves the team, and whose e-mail address is passed over.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  combine,
  contactFinder,
  contactsInName,
  detailFinder,
  get,
  outgoingContactFinder,
  profileId,
} from "../contract.ts";

const id = profileId("test-port-ellery");
const profile = id === null ? null : get(id);
assert.ok(profile);
const made = combine([profile]);
assert.ok(made.ok);
const { view } = made;
const finder = detailFinder(view);
const foundIn = (text: string) => finder(text).map(({ is, from, to }) => [is, text.slice(from, to)]);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("an e-mail address is found beside a street and a telephone number, each as it is written", () => {
  assert.deepEqual(foundIn("Jane, 412 Elm Street, jane.doe+pier@mail.example, or call 510-555-0134."), [
    ["street_address", "412 Elm Street"],
    ["email", "jane.doe+pier@mail.example"],
    ["phone", "510-555-0134"],
  ]);
  assert.deepEqual(foundIn("Write to 5105550134@mail.example."), [["email", "5105550134@mail.example"]]);
  assert.deepEqual(foundIn("510-555-0134\u2013harbour.ward@port-ellery.example"), [["phone", "510-555-0134"]]);
  // A blank of no width is the only thing between the two.
  assert.deepEqual(foundIn("510-555-0134\u200bharbour.ward@port-ellery.example"), [["phone", "510-555-0134"]]);
  assert.deepEqual(foundIn("harbour.ward@port-ellery.example\u200bThe board met."), []);
  assert.deepEqual(foundIn("jane@mail.example\u200bThe board met."), [["email", "jane@mail.example"]]);
  assert.deepEqual(foundIn("mailto:jane@mail.example?subject=pier"), [["email", "jane@mail.example"]]);
  for (const none of ["the 5 members @ noon", "logo@2x.png", "https://social.example/@jane.doe", "tool@1.2.3", "a@b"])
    assert.deepEqual(foundIn(none), [], none);
  for (const none of ["@jane@social.example", "https://files.example/tool@18.min.js", "tool@18.2.0-beta.js"])
    assert.deepEqual(foundIn(none), [], none);
  // Whoever takes words from a source goes by the other finder, which doesn't know them.
  assert.deepEqual(contactFinder(view).in("jane@mail.example"), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("one in another script, or broken over a line, is found whole, and nothing of what follows it", () => {
  for (const one of ["JANE@Mail.Example", "josé@bücher.example", "јана@пошта.рф", "jane\uff20mail.example"])
    assert.deepEqual(foundIn(`Ask (${one}).`), [["email", one]], one);
  for (const one of ["jane@\nmail.example", "jane@mail.\n  example", "jane@mail\n.example", "jane@ma\u00adil.example"])
    assert.deepEqual(foundIn(`Ask ${one}, she said.`), [["email", one]], one);
  for (const one of [
    "jane@free-\nspeech.example",
    "jane@free\u2011speech.example",
    "jane@ma\u200eil.example",
    "jane@free\u2013speech.example",
  ])
    assert.deepEqual(foundIn(`Ask ${one}, she said.`), [["email", one]], one);
  for (const one of ["jane.doe\n@mail.example", "jane@mai\r\nl.example", "j%61ne\uff20mail%EF%BC%8Eexample"])
    assert.deepEqual(foundIn(`Ask ${one}, she said.`), [["email", one]], one);
  assert.deepEqual(foundIn("Ask jane@mail.example.\nThe board met."), [["email", "jane@mail.example"]]);
  assert.deepEqual(foundIn("Ask harbour.ward@port-ellery.\nexample."), []);
  assert.deepEqual(foundIn("Jane Doe\n@jane.example"), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a street and a telephone number are found over signs that show nothing, a line's end and those of a web address", () => {
  for (const one of ["412 El\u00adm Street", "412\u200bElm Street", "412%20Elm%20Street", "412 Elm  \r\n  Street"])
    assert.deepEqual(foundIn(`From ${one}, she said.`), [["street_address", one]], one);
  for (const one of ["510-\u202c555-0134", "510-555-01\u00ad34", "510-\r\n555-0134", "510%2D555%2D0134"])
    assert.deepEqual(foundIn(`Call ${one}, she said.`), [["phone", one]], one);
  assert.deepEqual(foundIn("From 412%C2%BD Elm Street, she said."), [["street_address", "412%C2%BD Elm Street"]]);
  // By chance what stands before the number reads as the bytes of a letter.
  assert.deepEqual(foundIn("From 100%412 Elm Street, she said."), [["street_address", "412 Elm Street"]]);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a document that leaves is looked through over signs that show nothing, and what is taken in as before", () => {
  const outgoing = outgoingContactFinder(view);
  assert.equal(outgoing.readsStreets, true);
  for (const one of ["412 Elm Street", "412 El\u00adm Street", "412\u200bElm Street", "510-\u202c555-0134"]) {
    const text = `Ask ${one}, she said.`;
    assert.deepEqual(
      outgoing.in(text).map(({ from, to }) => text.slice(from, to)),
      [one],
      one,
    );
  }
  // More found there would be left out of the record for good.
  assert.deepEqual(contactFinder(view).in("Ask 412 El\u00adm Street, she said."), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("one at the domain of an office or organization that the view names is its own, and one beside that isn't", () => {
  for (const own of ["harbour.ward@port-ellery.example", "J.Doe@PORT-ELLERY.example", "jdoe@clerk.port-ellery.example"])
    assert.deepEqual(foundIn(`Write to ${own}.`), [], own);
  assert.deepEqual(foundIn("harbour.ward@port-ellery.exampleまで、harbour.ward@port\u2011ellery.example"), []);
  for (const other of ["jdoe@notport-ellery.example", "jdoe@port-ellery.example.net"])
    assert.deepEqual(foundIn(`Write to ${other}.`), [["email", other]], other);
});

test("one that the view gives counts, and nobody else's at the same provider", () => {
  const one = { kind: "legalaid", name: "Aid", contacts: [{ how: "email", value: "Aid@mail.example" }], source: null };
  const find = detailFinder({ ...view, pointers: [one] } as never);
  assert.deepEqual(
    find("aid@mail.example or jane@mail.example").map(({ from }) => from),
    [20],
  );
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("one is found in a file's name and in an address of the web, and its file's ending is no part of it", () => {
  const inNames = detailFinder(view, "name");
  const isIn = (name: string) => contactsInName(view, name, inNames).map(({ is }) => is);
  for (const name of [
    "Letter from jane@mail.example.pdf",
    "Letter_jane@mail.example.pdf",
    "https://files.example/inbox?from=jane%40mail.example",
    "https://files.example/inbox?q=from%3Djane%2540mail.example",
    "https://files.example/inbox?from=ren%C3%A9%40mail.example",
    "https://files.example/inbox?from=jane%40b%C3%BCcher.example",
    "https://files.example/inbox?from=jane%40mail%2Eexample.pdf",
    "https://files.example/inbox?from=jane%40%D0%BF%D0%BE%D1%87%D1%82%D0%B0.%D1%80%D1%84",
  ])
    assert.deepEqual(isIn(name), ["email"], name);
  for (const own of ["harbour.ward@port-ellery.example.pdf", "harbour.ward@port-ellery.example-signed.docx.pdf"])
    assert.deepEqual(isIn(`Letter to ${own}`), [], own);
  assert.deepEqual(isIn("https://social.example/share?with=%40jane%40other.example"), []);
  assert.deepEqual(isIn("412-Elm-Street.pdf"), ["street_address"]);
});
