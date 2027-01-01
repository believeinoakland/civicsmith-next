// What of somebody is found in a text that leaves the team, and whose e-mail address is passed over.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, contactFinder, contactsInName, detailFinder, get, profileId } from "../contract.ts";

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
  assert.deepEqual(foundIn("mailto:jane@mail.example?subject=pier"), [["email", "jane@mail.example"]]);
  for (const none of ["the 5 members @ noon", "logo@2x.png", "https://social.example/@jane.doe", "tool@1.2.3", "a@b"])
    assert.deepEqual(foundIn(none), [], none);
  // Whoever takes words from a source goes by the other finder, which doesn't know them.
  assert.deepEqual(contactFinder(view).in("jane@mail.example"), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("one at the domain of an office or organization that the view names is its own, and one beside that isn't", () => {
  for (const own of ["harbour.ward@port-ellery.example", "J.Doe@PORT-ELLERY.example", "jdoe@clerk.port-ellery.example"])
    assert.deepEqual(foundIn(`Write to ${own}.`), [], own);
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
  ])
    assert.deepEqual(isIn(name), ["email"], name);
  assert.deepEqual(isIn("Letter to harbour.ward@port-ellery.example.pdf"), []);
  assert.deepEqual(isIn("412-Elm-Street.pdf"), ["street_address"]);
});
