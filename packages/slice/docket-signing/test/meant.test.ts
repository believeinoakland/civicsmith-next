// Which of a finding's conflicts a disclosure of its edition may be of, where the sides are passages in the same words.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Conflict, certainlyMeant, meaningOf, placesOf, type Stated, sideKey, sidesHeld } from "../src/meant.ts";

type Edition = Parameters<typeof sidesHeld>[0];
const SAYS = "The Board shall vote.";
const OTHER = "No vote is needed.";
const passage = (n: number) => ({ passage: { document: `DOC-${n}`, address: `address-${n}` } }) as never;
const legs = [1, 2].map((n) => {
  const [document, address] = [`DOC-${n}`, `address-${n}`];
  return { target: { kind: "content", document, address }, passages: [{ address, quoted: SAYS }] };
});
const finding = { key: "lease", inquiry: "INQ-1", version: "first", claim: "It was not put to a vote.", legs };
const materials = [1, 2, 9].map((n) => ({
  document: `DOC-${n}`,
  sha256: `file-${n}`,
  sealed: false,
  travels: { as: "whole" },
}));
const edition = { project: "PROJ-1", chain: [finding], materials } as unknown as Edition;

const known = (n: number, words: string) => ({ key: sideKey(passage(n)), in: placesOf(passage(n), []), words });
/** The conflict of a leg's passage with one that says otherwise. */
const conflict = (n: number, other = 9): Conflict => ({
  candidate: `of ${n} with ${other}`,
  isRead: true,
  ways: [{ held: known(n, SAYS), other: known(other, OTHER) }],
});
const cited = (at: unknown) =>
  ({
    sides: [
      { at, says: SAYS },
      { at: { to: "material", material: "file-9" }, says: OTHER },
    ],
  }) as unknown as Stated;
const leg = (n: number) => cited({ to: "leg", finding: "lease", leg: n });
const file = (n: number) => cited({ to: "material", material: `file-${n}` });
/** What the disclosures may be of, and what is certainly disclosed. */
function read(stated: readonly Stated[], conflicts: readonly Conflict[]) {
  const held = sidesHeld(edition, finding as never);
  const may = stated.map((one) => meaningOf(edition, held, one, conflicts).may);
  return { may, certain: [...certainlyMeant(may)] };
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
test("of conflicts of two passages in the same words, a disclosure is of the one whose place it cites", () => {
  const [one, two] = [conflict(1), conflict(2)];
  for (const at of [leg(0), file(1)])
    assert.deepEqual(read([at], [one, two]), { may: [[one.candidate]], certain: [one.candidate] });
  assert.deepEqual(read([file(2)], [one]), { may: [[]], certain: [] }, "it is of one that isn't known here");
  assert.deepEqual(read([leg(0), leg(0)], [one, two]).certain, [], "and stated twice it is never of the other");
  assert.deepEqual(read([leg(0)], [conflict(1, 8)]).may, [[]], "nor is it where the other side is in another document");
});

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
test("a disclosure is of a conflict whose passage went with a letter's file, by the name that stands for it since", () => {
  const now = { document: "DOC-1", address: "stands for address-1" } as never;
  const side = { passage: now } as never;
  const gone = { key: sideKey(side), in: placesOf(side, []), words: null };
  const claimed = { claim: { question: "INQ-1", version: "first" } } as never;
  const own = { key: sideKey(claimed), in: [], words: finding.claim };
  const conflicts: readonly Conflict[] = [{ candidate: "it", isRead: true, ways: [{ held: own, other: gone }] }];
  const stated = {
    sides: [
      { at: { to: "finding", finding: "lease" }, says: finding.claim },
      { at: { to: "leg", finding: "lease", leg: 0 }, says: SAYS },
    ],
  } as unknown as Stated;
  const names = (one: { readonly document: string }) => (one.document === "DOC-1" ? [one, now] : [one]) as never;
  const held = sidesHeld(edition, finding as never, names);
  assert.deepEqual(certainlyMeant([meaningOf(edition, held, stated, conflicts, names).may]), new Set(["it"]));
});
