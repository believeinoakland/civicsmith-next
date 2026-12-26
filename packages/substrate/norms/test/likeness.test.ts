// How much of one text lies in another, told by the few runs that are kept of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { chosenOf, isLike, readBack, runsIn, sampleIn, sampleOf, sealOf, written } from "../src/likeness.ts";

/** Letters as good as drawn at random, the same at each run. */
const letters = (seed: string, length: number): string => {
  let said = "";
  for (let at = 0; said.length < length; at++)
    said += sha256(`${seed} ${at}`).replace(/\d/g, (one) => String.fromCharCode(103 + Number(one)));
  return said.slice(0, length);
};

// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
test("a file that has half of a sold text is known, or one of which that text is half, and what is declared free there isn't counted", () => {
  for (let at = 0; at < 40; at++) {
    const seal = sealOf(sha256(`secret ${at}`));
    const sold = letters(`sold ${at}`, 1000);
    const kept = readBack(written(sampleIn(chosenOf([sold], seal), [sold], seal)));
    const isKnown = (file: string, free = "") => {
      const sample = sampleOf([file], seal);
      const numbers = new Set([...kept.runs, ...sample.runs]);
      return isLike(kept, sample, runsIn([file], seal, kept.runs), runsIn([free], seal, numbers));
    };
    const other = letters(`other ${at}`, 3000);
    assert.ok(isKnown(other + sold.slice(250, 750) + other), "half of it in much else");
    assert.ok(isKnown(other.slice(0, 300) + sold.slice(100, 400)), "a part of it that is half of the file");
    assert.ok(!isKnown(other + sold.slice(0, 100)), "a passage");
    // Of the text 600 letters stand in a law too, which the file declares free.
    assert.ok(isKnown(sold + other, sold.slice(0, 600)), "all of it, beside what is free");
    assert.ok(!isKnown(sold.slice(0, 600) + other, sold.slice(0, 600)), "what is free alone");
  }
});
