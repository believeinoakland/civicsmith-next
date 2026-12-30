// A person told of by title: what the document alone shows of them, and what only whoever knows their name can.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { wordOfOne } from "../contract.ts";
import {
  caseOf,
  contentLeg,
  document,
  facts,
  faultsOf,
  finding,
  LEASE,
  LEASE_ID,
  MINUTES,
  MINUTES_ID,
} from "./support.ts";

type Person = CaseDocument["people"][number];

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("a person has a name, a title or both, and none of them blank", () => {
  const faults = (over: Pick<Person, "name" | "title">) => {
    const one: Person = { basis: "consent", cites: [], ...over };
    return faultsOf(caseOf({ people: [one] }), "reference_unlisted");
  };
  const title = "the head of the building department";
  for (const sound of [{ name: "Bo Chen" }, { name: null, title }, { name: "Bo Chen", title }])
    assert.deepEqual(faults(sound), [], JSON.stringify(sound));
  for (const wrong of [
    { name: null },
    { name: null, title: " " },
    { name: " ", title },
    { name: "Bo Chen", title: "" },
  ])
    assert.deepEqual(faults(wrong), [{}], JSON.stringify(wrong));
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("two papers by one person told of by title are one source, which only whoever knows the name can tell", () => {
  const second: CaseLeg = contentLeg(LEASE, LEASE_ID, "Signed.", { facts: facts({ independentOf: [0] }) });
  const made = (author: string) =>
    caseOf({
      people: [{ name: null, title: "the clerk", basis: "consent", cites: [] }],
      materials: [
        document(MINUTES, MINUTES_ID, { author: { named: "Dana Ruiz" } }),
        document(LEASE, LEASE_ID, { author: { named: author } }),
      ],
      chain: [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, "Approved."), second] })],
    });
  const called = (written: string) => (["Dana Ruiz", "Ruiz, Dana"].includes(written) ? "Dana Ruiz" : null);
  for (const author of ["Dana Ruiz", "Ruiz, Dana"]) {
    assert.deepEqual(faultsOf(made(author), "independence_overstated"), [], author);
    assert.deepEqual(wordOfOne(made(author), called), [{ finding: "lease", leg: 1 }], author);
  }
  assert.deepEqual(wordOfOne(made("Bo Chen"), called), []);
  assert.deepEqual(
    wordOfOne(made("Dana Ruiz"), () => null),
    [],
  );
});
