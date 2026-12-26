// Which of the timestamps held of a document a case may show, and how a case states an instant.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type CaseDay, dayOf } from "@civicsmith/slice-case-facts";
import { type Stamp, stampShown, statedOn } from "../src/standing.ts";

const at = (words: string) => words as Instant;
const stamp = (token: string, asked: string, more: Partial<Stamp> = {}): Stamp => ({
  token,
  authority: "tsa",
  at: asked,
  asked,
  as: "at_capture",
  dayEnded: false,
  forGiven: false,
  ...more,
});
const receipt = stamp("receipt", "2026-03-02T10:15:00.000Z", { forGiven: true });
const dayEnd = stamp("day end", "2026-03-03T03:00:00.000Z", { as: "day_end", dayEnded: true });

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("material from an unnamed source shows the timestamp asked after its day had ended, and never the one at receipt", () => {
  assert.equal(stampShown([receipt, dayEnd], "day_end")?.token, "day end");
  // A first request that failed and was answered the next day is still the one of the receipt.
  assert.equal(
    stampShown([{ ...receipt, at: "2026-03-03T09:00:00.000Z", asked: "2026-03-03T09:00:00.000Z" }], "day_end"),
    null,
  );
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("a case whose source is named shows the first timestamp", () => {
  assert.equal(stampShown([dayEnd, receipt], "any")?.token, "receipt");
  assert.equal(stampShown([dayEnd], "any")?.token, "day end");
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("a document that also came with nobody giving it shows only a timestamp that doesn't tell that somebody did", () => {
  const since = { since: "2026-03-05T00:00:00.000Z" };
  const later = stamp("later", "2026-03-06T12:00:00.000Z", { as: "later" });
  assert.equal(stampShown([receipt, dayEnd, later], since)?.token, "later");
  assert.equal(stampShown([receipt, dayEnd, { ...later, forGiven: true }], since), null);
  assert.equal(stampShown([{ ...later, asked: "2026-03-04T12:00:00.000Z" }], since), null);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("an instant on a day an unnamed source's material came in is stated by its day, by UTC, and any other whole", () => {
  const days: readonly CaseDay[] = [dayOf(at("2026-03-02T23:59:59.000Z"))];
  assert.equal(statedOn(days, at("2026-03-02T00:00:00.000Z"), dayOf), "2026-03-02");
  assert.equal(statedOn(days, at("2026-03-03T00:00:00.000Z"), dayOf), "2026-03-03T00:00:00.000Z");
});
