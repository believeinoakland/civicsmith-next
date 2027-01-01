// What a copy of a draft gives of a rule, while nobody has looked through a document that it was worked out from.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, profileId } from "@civicsmith/found-jurisdictions";
import { coveredByForm } from "../src/copied.ts";
import { determinationCut } from "../src/cut-rules.ts";
import { namesAny } from "../src/stated.ts";

const [MINUTES, CONTRACT] = ["the minutes", "the contract"];
const HIDDEN = "510-555-0142";
const read = (document: string, words: string) => ({ passage: { document, extent: {} }, words, text: "own" });
/** By whom it was handed over, in a member's words. */
const HANDED = { handed: { from: `The clerk, ${HIDDEN}`, on: "2026-03-11", agreed: true } };
/** A rule of which each place of words names a telephone number, all but the last read in the minutes. */
const RULE = {
  ...{ norm: "LAW-1", title: "A rule", citedAs: "R 1", portion: null, heldIn: [], rows: [] },
  words: `The rule gives ${HIDDEN}.`,
  ...{ inForce: {}, binding: {}, list: {}, questions: [], stands: {}, reaches: [] },
  answers: [
    {
      question: "price",
      laid: [
        {
          ...{ laid: "laid-1", day: null, votes: null, elsewhere: [], through: "whole" },
          of: { document: MINUTES, as: "minutes", marks: [], copy: "B", had: HANDED, dated: null },
          shows: read(MINUTES, `Call ${HIDDEN}.`),
          sums: { each: [{ read: read(MINUTES, "$5"), said: `The fee of ${HIDDEN}` }], through: "whole" },
        },
      ],
      ...{ looks: [], keeper: [] },
    },
  ],
  leftOut: [{ question: "price", document: CONTRACT, why: "another_act", says: `It is of ${HIDDEN}.` }],
  by: { corrected: [], level: "city", act: null, place: {}, actShownBy: [], dated: [] },
  worked: {
    reads: [
      {
        ...{ shown: [], handed: [{ calls: "the minutes", from: `The clerk, ${HIDDEN}`, on: "2026-03-11" }] },
        gave: [{ by: "laid-1", why: "words_unknown", sentences: [`Call ${HIDDEN}.`] }],
      },
    ],
  },
  says: `The minutes say: "Call ${HIDDEN}."`,
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a number read where nobody looked is in no passage, no word on a sum and nothing Civicsmith says, and others stay", () => {
  const isUnlooked = (one: string) => one === MINUTES;
  const cutting = {
    isUnlooked,
    names: (value: unknown) => namesAny(value, isUnlooked),
    shows: (by: object) => "material" in by && by.material === MINUTES,
    none: () => "[left out]",
    cut: (text: string) => text.replaceAll(HIDDEN, "[left out]"),
  };
  const cause = { says: `They had ${HIDDEN} wrong.`, shownBy: [{ to: "material", material: MINUTES }] };
  const given = { determination: "DETR-1", act: {}, rests: [], norms: [], rules: [RULE], cause, effect: null };
  const made = determinationCut(cutting as never, given as never, false);
  const kept = JSON.stringify(made).match(/[^"]*510-555-0142[^"]*/g);
  // The rule's words are held in no document here, and what is said of the contract was looked through.
  assert.deepEqual(kept, [`The rule gives ${HIDDEN}.`, `It is of ${HIDDEN}.`]);
  assert.equal(JSON.stringify(made).split("[left out]").length - 1, 8);
  // What the act is called, whom it was with and who acted may have been read there too.
  const thing = { name: HIDDEN, numbers: [{ scheme: "city/contract/form", value: HIDDEN }] };
  const named = { kind: "award", office: thing, concerned: [thing], parties: [thing], rows: thing.numbers };
  const act = { what: `An award to ${HIDDEN}`, named, office: "Port Board", when: null, actedBy: [HIDDEN] };
  const row = { requires: "Notice", did: { says: act.what, shownBy: [] } };
  const rules = [{ ...RULE, leftOut: [], words: null, rows: [row] }];
  const cutToo = determinationCut(cutting as never, { ...given, act, rules } as never, true);
  assert.doesNotMatch(JSON.stringify(cutToo), /510-555-0142/);
  assert.equal(cutToo.act.office, "Port Board");
  assert.deepEqual([cutToo.act.named.office.name, cutToo.act.named.settles], ["Port Board", false]);
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("an act is told by its office alone where a number of it was read in a document that nobody looked through", () => {
  const told = { what: "An award", named: {}, office: "Port Board", when: null, actedBy: [] };
  const one = { determination: "DETR-1", act: told, rests: [], norms: [], rules: [], cause: "not_established" };
  const toldWith = (from: readonly string[]) => {
    const making = {
      reach: { materials: [{ material: "INFO-1" }] },
      events: [],
      stated: () => ({ stated: MINUTES, travels: { as: "unchecked" } }),
      actsFrom: new Map([["DETR-1", new Set(from)]]),
      state: { given: { jurisdiction: () => ({ view: {} }) }, determinations: { restsOn: () => [[]] } },
    };
    const facts = { chain: [], calculations: [], determinations: [one], outcomes: [] };
    return coveredByForm(making as never, { facts, undrawn: [] } as never).facts.determinations?.[0]?.act.what;
  };
  assert.deepEqual([toldWith(["INFO-2"]), toldWith(["INFO-1"]) === "An award"], ["An award", false]);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a cause is cut where nothing tells whether what shows it was looked through: the chain is unread, or the case doesn't carry it", () => {
  const id = profileId("test-port-ellery");
  const profile = id === null ? null : get(id);
  assert.ok(profile);
  const place = combine([profile]);
  assert.ok(place.ok);
  const making = {
    reach: { materials: [{ material: "INFO-1" }] },
    events: [],
    stated: () => ({ stated: MINUTES, travels: { as: "unchecked" } }),
    actsFrom: new Map(),
    state: { given: { jurisdiction: () => place } },
  };
  const cause = { says: `They had ${HIDDEN} wrong.`, shownBy: [{ to: "finding", finding: "F-1" }] };
  const one = { determination: "DETR-1", act: {}, rests: [], norms: [], rules: [], cause, effect: null };
  const saidWith = (chain: object[] | null, its = one, within: object = making) => {
    const facts = { chain, calculations: [], determinations: [its], outcomes: [] };
    return JSON.stringify(coveredByForm(within as never, { facts, undrawn: [] } as never)).includes(HIDDEN);
  };
  const read = [{ key: "F-1", claim: "", legs: [{ leg: 1 }] }];
  assert.deepEqual([saidWith(null), saidWith(read)], [false, true]);
  // Whom a connection or a duty names was read there.
  const named = { from: HIDDEN, to: HIDDEN, relationship: HIDDEN, asserted: { by: HIDDEN, says: HIDDEN } };
  const owed = { duty: HIDDEN, owedBy: HIDDEN, owedTo: HIDDEN, due: { value: HIDDEN } };
  const legsHeldIn = (document: string) => [
    { connection: { ...named, heldIn: [document] } },
    { occurrence: { ...owed, heldIn: [document] } },
  ];
  const silent = { ...one, cause: "not_established" } as never;
  const saysOf = (document: string) => saidWith([{ key: "F-1", claim: "", legs: legsHeldIn(document) }], silent);
  assert.deepEqual([saysOf(MINUTES), saysOf(CONTRACT)], [false, true]);
  // What the case doesn't carry nobody is asked to look through, though all that it does carry was.
  const uncarried = { ...one, cause: { ...cause, shownBy: [{ notCarried: true }] } };
  assert.equal(saidWith(read, uncarried as never, { ...making, reach: { materials: [] } }), false);
});
