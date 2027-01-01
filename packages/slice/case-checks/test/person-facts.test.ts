// Which texts of a case are looked through for a telephone number or a street address, and that no code is taken for one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, profileId } from "@civicsmith/found-jurisdictions";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { contactsTold } from "../src/person-facts.ts";
import { addressGiven } from "../src/quoted.ts";

const HOME = "1221 Oak Street";
const says = `She lives at ${HOME}.`;
/** A digest, an id and an amount, and the keys of two findings and of a duty as it fell due, in which ten digits run as a
 *  telephone number's do. */
const [DIGEST, ID, AMOUNT] = [`${"ab".repeat(27)}5105550142`, "INQ-2026-abc5105550142xyz", "2215550142"];
const KEYS = ["inq-2026-abc5105550142xyz", `q-${"ab".repeat(7)}5105550142`, `OCC-${"ab".repeat(11)}5105550142`];
const NOTHING = { chain: [], materials: [], calculations: [], determinations: [], outcomes: [], statements: {} };

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("an address is found in each place where a member wrote, and in no quotation, rule, digest or figure", () => {
  const id = profileId("test-port-ellery");
  const profile = id === null ? null : get(id);
  assert.ok(profile);
  const made = combine([profile]);
  assert.ok(made.ok);
  const told = (part: object, offices: readonly string[] = []) =>
    contactsTold(made.view, { ...NOTHING, account: [], ...part } as unknown as CaseDocument, offices).map(
      ({ name }) => name,
    );
  const rule = (of: object) => ({ determinations: [{ rules: [of] }] });
  const leg = (of: object) => ({ chain: [{ key: "f", legs: [of] }] });
  for (const its of [
    { title: says },
    { people: [{ name: "Dana Ruiz", basis: "act", beside: says }] },
    { people: [{ name: `Dana Ruiz of ${HOME}`, basis: "act" }] },
    { materials: [{ title: says, custody: [{ did: says }] }] },
    { materials: [{ author: { basis: says } }] },
    { personFacts: [{ fact: "Race", why: says }] },
    { calculations: [{ question: says }] },
    { calculations: [{ results: { output: { rows: [[HOME, "2"]] } } }] },
    { comments: [{ text: says }] },
    leg({ accepted: { accepted: { reason: says } } }),
    rule({ rows: [{ requires: "", did: { says } }] }),
    rule({ leftOut: [{ says }] }),
    rule({ answers: [{ laid: [{ sums: { each: [{ said: says }] } }] }] }),
  ]) {
    assert.deepEqual(told(its), [HOME], JSON.stringify(its));
    assert.deepEqual(told(its, [HOME]), []);
  }
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  assert.deepEqual(told({ materials: [{ title: says, attestations: [{ signed: { statement: says } }] }] }), [HOME]);
  for (const number of [
    "510 555 0142",
    "510.555.0142",
    "+1 510 555 0142",
    "(510) 555-0142",
    "+15105550142",
    "5105550142",
  ])
    for (const its of [
      { account: [{ text: `Call ${number} for her.` }] },
      { timeline: { theyDid: [{ what: number }] } },
      { calculations: [{ terms: { counts: number }, results: { output: { fields: [{ name: number }] } } }] },
    ]) {
      const found = told(its);
      assert.ok(found.length > 0 && found.every((one) => one === number), JSON.stringify([its, found]));
    }
  for (const its of [
    { findings: [{ sha256: DIGEST }], chain: [{ key: "f", inquiry: ID, legs: [] }] },
    { calculations: [{ resultKey: DIGEST, results: { output: { figure: { value: AMOUNT, asRead: AMOUNT } } } }] },
    ...KEYS.map((key) => ({ findings: [{ key }], ...leg({ target: { kind: "occurrence", occurrence: key } }) })),
    leg({ passages: [{ quoted: says }], standard: { title: says, text: says } }),
    rule({ says, words: says, questions: [{ asks: says, quotes: [says] }], rows: [{ requires: says }] }),
    rule({ worked: { reads: [{ gave: [{ sentences: [says] }] }] } }),
  ])
    assert.deepEqual(told(its), [], JSON.stringify(its));
});

// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("a private link to what a case shows in part is given only where the record or a member says that it is open", () => {
  const link = "https://www.dropbox.com/scl/roll.txt?rlkey=f7";
  const given = (publicBy: object | null, sealed = true) =>
    addressGiven({ sealed, covers: { publicBy } } as never, link) === link;
  const by = "ann";
  assert.deepEqual([given(null), given({ by, where: { office: "The clerk" } })], [false, false]);
  assert.equal(given({ by, where: { address: "https://city.example.org/roll" } }), false);
  assert.deepEqual(
    [given({ by, where: { address: link } }), given({ by: "record" }), given(null, false)],
    [true, true, true],
  );
});
