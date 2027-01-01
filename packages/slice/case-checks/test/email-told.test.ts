// An e-mail address in a case: in its own words, in the name of a file and in an address of the web.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, profileId } from "@civicsmith/found-jurisdictions";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { cutByForm } from "../src/copied.ts";
import { contactsTold, nameFree } from "../src/person-facts.ts";
import type { State } from "../src/state.ts";

const id = profileId("test-port-ellery");
const profile = id === null ? null : get(id);
assert.ok(profile);
const made = combine([profile]);
assert.ok(made.ok);
const { view } = made;
const HERS = "jane.doe@mail.example";
const OFFICES = "harbour.ward@port-ellery.example";
const NOTHING = { chain: [], materials: [], calculations: [], determinations: [], outcomes: [], statements: {} };

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("somebody's e-mail address holds a case back until it is listed as an office's, and a known office's own doesn't", () => {
  const told = (text: string, offices: readonly string[] = []) =>
    contactsTold(view, { ...NOTHING, account: [{ text }] } as unknown as CaseDocument, offices).map(({ name }) => name);
  assert.deepEqual(told(`She wrote from ${HERS}.`), [HERS]);
  assert.deepEqual(told(`She wrote from ${HERS}.`, [HERS]), []);
  assert.deepEqual(told(`She wrote to ${OFFICES}.`), []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a file's name and an address of the web that hold one are not given, and one in words that may repeat a document is cut", () => {
  for (const name of [`Letter from ${HERS}.pdf`, "https://files.example/inbox?from=jane.doe%40mail.example"])
    assert.equal(nameFree(view, name, []), null, name);
  assert.equal(nameFree(view, `Letter to ${OFFICES}.pdf`, []), `Letter to ${OFFICES}.pdf`);
  const cut = cutByForm({ given: { jurisdiction: () => ({ view }) } } as unknown as State);
  assert.equal(
    cut(`From ${HERS}, 510-555-0142, to ${OFFICES}.`),
    `From [email address left out], [telephone number left out], to ${OFFICES}.`,
  );
});
