// What a case says makes a rule bind the office, or keeps it from binding, by what the answers of each day rest on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { bindsBecause } from "../src/said.ts";

type Days = Parameters<typeof bindsBecause>[0];
const days = (...all: readonly (readonly object[])[]) =>
  all.map((restsOn) => ({ answer: "binds", restsOn, removed: [] })) as unknown as Days;
const above = (by: object) => ({ partOf: { body: "ENT-1", lines: ["L1"], by } });
const issued = above({ issued: true });
const adopted = above({ adoption: "NBF-1" });
const outside = (...lines: readonly string[]) => ({ outside: { fact: `NBF-${lines.length}`, lines } });

// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
test("a rule binds by the ground that makes it, of each day by its own, and never by one looked at before it", () => {
  const [ofIssuer, ofAdopter] = [
    "the office is part of a body that issued it",
    "the office is part of a body that adopted it",
  ];
  assert.equal(bindsBecause(days([issued]), "binds"), ofIssuer);
  assert.equal(bindsBecause(days([issued, adopted], [adopted]), "binds"), ofAdopter);
  assert.equal(bindsBecause(days([issued], [issued, adopted]), "binds"), `${ofIssuer}; ${ofAdopter}`);
  const relied = "the office relied on it to justify a decision of its own";
  assert.equal(bindsBecause(days([{ reliance: "NBF-9" }]), "binds"), relied);
  assert.equal(bindsBecause(days([outside(), { reliance: "NBF-9" }]), "binds"), relied);
});

test("a rule that the office is outside of says whose record shows it, of each day by its own", () => {
  const [own, further] = [
    "the office is recorded as outside it",
    "the office is part of another that is recorded as outside it",
  ];
  assert.equal(bindsBecause(days([outside("L1"), outside()]), "benchmark"), own);
  assert.equal(bindsBecause(days([outside()], [outside("L1")]), "benchmark"), `${own}; ${further}`);
  const declared = "the team holds the office to it as a benchmark alone";
  assert.equal(bindsBecause(days([{ benchmark: "NBF-9" }]), "benchmark"), declared);
});
