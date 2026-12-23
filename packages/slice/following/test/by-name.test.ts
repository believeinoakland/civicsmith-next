// Which addresses ask by a person's name, for the names the registry holds.
import assert from "node:assert/strict";
import { test } from "node:test";
import { asksByName, asksOf, wordsOf } from "../src/by-name.ts";

const asks = (address: string, name: string, besideIdentifier = false): boolean =>
  asksByName(asksOf(address), wordsOf(name), besideIdentifier);
const at = (rest: string): string => `https://city.example.org/${rest}`;

// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:008bcy — There is never an unattended crawl of, or search for, a person
test("a name is found in one value or several, in any order, however it is written", () => {
  const name = "Rosa Díaz-Lee";
  for (const rest of [
    "search?q=Rosa+Diaz+Lee",
    "search?last=D%C3%ADaz%20Lee&first=ROSA",
    "people/rosa-diaz-lee",
    "rows?$where=name%3D%27Lee%2C%20Rosa%20Diaz%27",
  ])
    assert.equal(asks(at(rest), name), true, rest);
  for (const rest of ["search?q=Rosa+Diaz", "permits?street=Lee", "rosa/list"])
    assert.equal(asks(at(rest), name), false, rest);
});

test("a name of one word is found where it is a whole value or part of the path", () => {
  assert.equal(asks(at("search?q=Cher"), "Cher"), true);
  assert.equal(asks(at("cher/filings"), "Cher"), true);
  assert.equal(asks(at("search?q=cher+street"), "Cher"), false);
});

test("beside an identifier a name may stand, but as no whole value of the query", () => {
  assert.equal(asks(at("filer/1234-jane-doe"), "Jane Doe", true), false);
  assert.equal(asks(at("filer?id=1234&name=Jane+Doe"), "Jane Doe", true), true);
});

test("a name of no words is found nowhere", () => {
  assert.equal(asks(at("search?q="), "—"), false);
});
