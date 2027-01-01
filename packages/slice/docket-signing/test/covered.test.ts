// Which of a finding's conflicts a disclosure of its edition is of, where something is covered in a side's document, so
// that the edition states that side by other words than the record's, or says why it gives none.
import assert from "node:assert/strict";
import { test } from "node:test";
import { COVERED_MARK } from "@civicsmith/slice-case-facts";
import {
  type Conflict,
  certainlyMeant,
  type Known,
  meaningOf,
  placesOf,
  type Stated,
  sideKey,
  sidesHeld,
} from "../src/meant.ts";

type Edition = Parameters<typeof sidesHeld>[0];
type Side = Parameters<typeof sideKey>[0];
type Carried = Extract<Stated["sides"][number], { readonly says: string }>;
type Travels = Edition["materials"][number]["travels"];

const DOCUMENT = "DOC-1";
const SAYS = "The tenant, of 12 Elm Street, paid nothing.";
const COVERED = `The tenant, of ${COVERED_MARK}, paid nothing.`;
/** As `slice/case-checks` says it of an amount and a rule. */
const UNGIVEN = "What it says isn't given here, since something is covered in its document.";
const CLAIM = "The rent was paid.";

const copy = "c".repeat(64);
const COPY = { as: "covered_copy", copy, covered: ["home_address"], leftOut: [] } as unknown as Travels;
const WHOLE = { as: "whole", container: null } as unknown as Travels;
const LIST = { as: "private_list" } as unknown as Travels;

/** An edition whose one finding cites a passage of a document, which travels so; the leg quotes what is carried of it. */
function editionOf(travels: Travels, quoted: string): Edition {
  const target = { kind: "content", document: DOCUMENT, address: "address-1" };
  const legs = [{ target, passages: [{ address: "address-1", quoted }] }];
  const finding = { key: "lease", inquiry: "INQ-1", version: "first", claim: CLAIM, legs };
  const materials = [{ document: DOCUMENT, sha256: "file-1", sealed: true, travels }];
  return { project: "PROJ-1", chain: [finding], materials } as unknown as Edition;
}
const passage = (address: string) => ({ passage: { document: DOCUMENT, address } }) as unknown as Side;
const amount = (fact: string) => ({ amount: fact }) as unknown as Side;
const rule = { rule: { norm: "STD-1", portion: "4" } } as unknown as Side;
const known = (side: Side, words: string): Known => ({ key: sideKey(side), in: placesOf(side, [DOCUMENT]), words });
const claim: Known = {
  key: sideKey({ claim: { question: "INQ-1", version: "first" } } as unknown as Side),
  in: [],
  words: CLAIM,
};
/** A conflict of the finding's claim with a side of the document. */
const against = (candidate: string, other: Known): Conflict => ({
  candidate,
  isRead: true,
  ways: [{ held: claim, other }],
});
/** What the edition states of one: the claim, and the other side by the leg or the document. */
const stated = (says: string, at: Carried["at"] = { to: "material", material: "file-1" as never }) =>
  stating({ at, says });
/** The same where it gives no words of that side, and says so. */
const ungiven = (says: string, at: Carried["at"] = { to: "material", material: "file-1" as never }) =>
  stating({ at, says, noWords: true });
const stating = (other: Carried) =>
  ({ sides: [{ at: { to: "finding", finding: "lease" }, says: CLAIM }, other] }) as unknown as Stated;
const LEG = { to: "leg", finding: "lease", leg: 0 } as const;

function read(edition: Edition, disclosures: readonly Stated[], conflicts: readonly Conflict[]) {
  const [finding = assert.fail("no finding")] = edition.chain;
  const held = sidesHeld(edition, finding);
  const all = disclosures.map((one) => meaningOf(edition, held, one, conflicts));
  return { certain: [...certainlyMeant(all.map(({ may }) => may))], whole: all.flatMap(({ whole }) => whole) };
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
test("a disclosure is of the conflict whose passage, amount or rule it couldn't give as the record has it", () => {
  const edition = editionOf(COPY, COVERED);
  const ofPassage = against("passage", known(passage("address-1"), SAYS));
  for (const at of [LEG, undefined])
    assert.deepEqual(read(edition, [stated(COVERED, at)], [ofPassage]), { certain: ["passage"], whole: [] });
  for (const side of [known(amount("MNY-1"), "$90,000"), known(rule, "Rent is paid in advance.")])
    assert.deepEqual(read(edition, [ungiven(UNGIVEN)], [against("it", side)]), { certain: ["it"], whole: [] });
});

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
test("the same is so of a side that the finding holds itself, by the amount read from its passage", () => {
  const edition = editionOf(COPY, COVERED);
  const held = known(amount("MNY-1"), "$90,000");
  const conflict: Conflict = { candidate: "it", isRead: true, ways: [{ held, other: claim }] };
  const disclosed = {
    sides: [
      { at: LEG, says: UNGIVEN, noWords: true },
      { at: { to: "finding", finding: "lease" }, says: CLAIM },
    ],
  } as unknown as Stated;
  assert.deepEqual(read(edition, [disclosed], [conflict]).certain, ["it"]);
});

// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("of a list that isn't given no side has its words in the edition, a passage neither", () => {
  const listed = "What it says isn't given here, since nothing is quoted from its document.";
  const conflict = against("it", known(passage("address-1"), SAYS));
  assert.deepEqual(read(editionOf(LIST, ""), [ungiven(listed)], [conflict]).certain, ["it"]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("words are held to where the edition could give them, and where they are another side's own", () => {
  const ofAmount = against("amount", known(amount("MNY-1"), "$90,000"));
  assert.deepEqual(read(editionOf(WHOLE, SAYS), [stated(UNGIVEN)], [ofAmount]).certain, []);
  const edition = editionOf(COPY, COVERED);
  const other = "He paid in May.";
  const ofOther = against("other", known(passage("address-2"), other));
  // The passage's words stand in the copy as they are, so that the amount found since isn't what was disclosed.
  assert.deepEqual(read(edition, [stated(other)], [ofAmount, ofOther]), { certain: ["other"], whole: ["other"] });
  assert.deepEqual(read(edition, [stated(other)], [against("it", known(passage("address-1"), SAYS))]).certain, []);
  const two = ["MNY-1", "MNY-2"].map((fact) => against(fact, known(amount(fact), `of ${fact}`)));
  assert.deepEqual(read(edition, [ungiven(UNGIVEN)], two).certain, [], "of one of two it isn't known which");
});

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
test("a side that had no words when the edition was signed is the same side once the record has them", () => {
  const unread = "Nobody has read what stands there.";
  const edition = editionOf(WHOLE, "");
  const conflict = against("it", known(passage("address-1"), SAYS));
  for (const at of [LEG, undefined])
    assert.deepEqual(read(edition, [ungiven(unread, at)], [conflict]), { certain: ["it"], whole: [] });
  // Without the mark the sentence is taken for the side's words; and with it the side is still known by where it stands.
  assert.deepEqual(read(edition, [stated(unread)], [conflict]).certain, []);
  const elsewhere = {
    ...known(passage("address-1"), SAYS),
    key: "",
    in: placesOf({ passage: { document: "DOC-2", address: "address-1" } } as unknown as Side, []),
  };
  assert.deepEqual(read(edition, [ungiven(unread)], [against("it", elsewhere)]).certain, []);
});
