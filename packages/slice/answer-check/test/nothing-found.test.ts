// What may be said of a look that found nothing: one closed form, of the body it was for, and nothing near it.

import assert from "node:assert/strict";
import test from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { checkAnswer, checkProposed, type ReadInRun } from "../contract.ts";
import { against, answered, DRAY, document, look, looked, NO_DRAY, says, why, words } from "./support.ts";

const READ = [DRAY, NO_DRAY];
const EMPTY = looked("content", false);
const ON_DRAY = "Nothing was found on Dray and Sons.";
const FINCH = answered({ id: "ENT-finch", kind: "organization", label: "Finch Holdings", aliases: ["Finch"] });
/** A question about the body, with a passage that is not about it. */
const QUESTION = answered(
  {
    ...{ question: "INQ-1", words: "Was Dray and Sons paid?", about: [{ entity: "ENT-dray" }] },
    legs: [{ document: "DOC-4", quote: "The pier is closed." }],
  },
  "DOC-4",
);
const isShown = (text: string, read: readonly ReadInRun[] = READ, rest = EMPTY): boolean =>
  why(says("not_held", text, rest), read) === null;

// canon:ej0xnp — The assistant answers only from what the team holds
test("that nothing was found on a body is said where the look for it was empty, in a few plain ways", () => {
  const said = [
    ON_DRAY,
    "Nothing was found on Dray.",
    "No contract with Dray and Sons was found in the documents.",
    "No payment to Dray and Sons was found.",
    "Nothing was found on Dray and Sons in the documents.",
    "The documents were searched, and nothing was found on Dray.",
    "So far nothing about Dray and Sons was found in the files.",
  ];
  assert.deepEqual(
    said.filter((text) => !isShown(text, [...READ, FINCH, QUESTION])),
    [],
  );
});

test("nothing near it is said by that look", () => {
  const said = [
    // Of another, or of nobody named.
    ...["Nothing was found on Finch Holdings.", "Nothing was found on Finch.", "Nothing was found on the lease."],
    ...["No contract was found.", "Nothing was found.", "Nothing was found on the owner of Dray and Sons."],
    ...["Nothing was found on anyone but Dray and Sons.", "Nothing was found on Dray and Sons or Finch."],
    ...["Nothing was found on Dray's lease.", "Nothing was found on Dray holdings."],
    // At a place where nobody looked, or by a word for more than a look is.
    ...["No contract with Dray and Sons was found online.", "No contract with Dray and Sons was found in the records."],
    ...["No contract with Dray and Sons was found on the city's website.", "No record of Dray and Sons was found."],
    ...["No contract with Dray and Sons is held.", "The team has no contract with Dray and Sons."],
    ...["The documents contain no mention of Dray and Sons.", "Dray and Sons does not exist."],
    "All the documents were searched, and nothing was found on Dray and Sons.",
    // With something told beside.
    ...["No signed contract with Dray and Sons was found.", "No contract with Dray and Sons for 2024 was found."],
    ...["No other contract with Dray and Sons was found.", "The contract with Dray and Sons was not found."],
    ...["None of the contracts with Dray and Sons was found.", "Dray and Sons was not found."],
    "Nothing was found on Dray and Sons, and the mayor pocketed the money.",
  ];
  assert.deepEqual(
    said.filter((text) => isShown(text, [...READ, FINCH])),
    [],
  );
});

test("nor is it said where the run read of the body all the same, or its name may be another's", () => {
  const was = { id: "ENT-dray", label: "Dray and Sons", aliases: ["Dray"], relations: [{ is: "was", name: "Finch" }] };
  const smiths = ["ENT-1", "ENT-2"].map((id) => answered({ id, label: "Smith", aliases: [] }));
  const office = answered({ id: "ENT-it", label: "Information Technology", aliases: ["IT"] });
  const hit = { key: "k", document: "DOC-2", excerpt: { text: "was paid to Dray and Sons" } };
  const paid = { id: "FACT-9", payee: "ENT-dray", passages: [{ document: "DOC-3", quote: "paid the vendor" }] };
  const row = { tableRow: { table: "a".repeat(64), row: "3" } };
  const fromTable = { id: "MNY-1", payee: { entity: "ENT-dray" }, source: row };
  const line = { line: "LIN-1", of: "ENT-dray", passages: [{ document: "DOC-3", quote: "runs the office" }] };
  const sheet = { cells: [{ row: 1, column: 1, text: "Dray and Sons" }], nextRow: null };
  const worlds: Record<string, readonly [string, readonly ReadInRun[]]> = {
    "a later look found it": [ON_DRAY, [...READ, look("content", true, "ENT-dray")]],
    "found by another look": [ON_DRAY, [...READ, look("meaning", true, "ENT-dray")]],
    "a document read names it": [ON_DRAY, [...READ, document("DOC-1", "The Council paid Dray for the pier.")]],
    "an excerpt names it": [ON_DRAY, [...READ, answered({ hits: [hit] }, "DOC-2")]],
    "a payment has it": ["No payment by Dray and Sons was found.", [...READ, answered(paid, "DOC-3")]],
    "a payment of a table has it": ["No payment to Dray and Sons was found.", [...READ, answered(fromTable, "DOC-3")]],
    "a line under an id of its own has it": [ON_DRAY, [...READ, answered(line, "DOC-3")]],
    "a sheet's cell names it": [ON_DRAY, [...READ, answered(sheet, "DOC-3")]],
    "its entry names another": ["Nothing was found on Finch.", [answered(was), NO_DRAY]],
    "two have the name": ["Nothing was found on Smith.", [...smiths, look("content", false, "ENT-1")]],
    "a word like its name": ["Nothing was found on it.", [office, look("content", false, "ENT-it")]],
    "no entry was read": [ON_DRAY, [NO_DRAY]],
    "the look was for nobody": [ON_DRAY, [DRAY, look("content", false)]],
  };
  for (const [name, [text, read]] of Object.entries(worlds)) assert.equal(isShown(text, read), false, name);
  const byMeaning = [DRAY, look("meaning", false, "ENT-dray")];
  assert.equal(isShown(ON_DRAY, byMeaning, looked("meaning", false)), false);
  // A name that was read is no other's, whatever a source says of that one.
  const permit = document("DOC-5", "No permit was issued to Acme Paving.", "Finch Holdings asked for a permit.");
  const mixed = "No permit was issued to Finch Holdings, and nothing was found on Dray and Sons.";
  const rests = [words("DOC-5", "No permit was issued to Acme Paving."), EMPTY];
  assert.notEqual(why(says("not_held", mixed, ...rests), [...READ, permit]), null);
  // What a source says of the lease would be read as said of the body.
  const lease = document("DOC-6", "It was approved on March 3, 2019.");
  const joined = "Nothing was found on Dray and Sons, and it was approved on March 3, 2019.";
  const both = [words("DOC-6", "It was approved on March 3, 2019."), EMPTY];
  assert.notEqual(why(says("not_held", joined, ...both), [...READ, lease]), null);
});

test("no look bears it out in words for a field, or in what is proposed", () => {
  const given = { framings: [{ words: ON_DRAY, rests: [EMPTY] }], suggests: [] };
  const checked = checkAnswer("draft", given as unknown as JsonValue, against(READ));
  assert.ok(checked.ok && checked.value.result.is === "draft");
  assert.deepEqual(checked.value.result.framings, []);
  assert.notDeepEqual(checkProposed([ON_DRAY], against(READ)), []);
});
