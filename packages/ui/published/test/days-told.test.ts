// The days that the public page tells within a sentence, written out as it writes every other; and when a document that came
// without a title was taken in.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { together } from "@civicsmith/ui-shell";
import { materialTitle } from "../contract.ts";
import { undoingShown } from "../src/about.ts";
import { materialCalled } from "../src/cites.ts";
import { dayWithin } from "../src/parts.ts";
import { openShown } from "../src/rules.ts";
import { sentencesIn } from "./said.ts";

const written = (value: string): string => {
  const day = dayWithin(value);
  return typeof day === "string" ? day : say(day, null);
};

// canon:bas156 — Published case
test("a day within a sentence reads as one by itself does, a month too, and what is neither stands as it is", () => {
  const long = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
  for (let month = 1; month <= 12; month += 1) {
    const value = `2026-${String(month).padStart(2, "0")}-03`;
    assert.equal(written(value), long.format(new Date(`${value}T00:00:00Z`)));
  }
  assert.deepEqual(["2026-04", "2026", "2026-13-01", "spring"].map(written), [
    "April 2026",
    "2026",
    "2026-13-01",
    "spring",
  ]);
});

test("the day of an undoing and of words left open stand so in their sentences", () => {
  const words = { words: "canceled", text: "own" as const };
  const passage = { document: "a".repeat(64), extent: { kind: "document", ref: "whole document" } };
  const shows = { ...words, passage };
  const undone = together(...undoingShown({ materials: null }, { on: "2026-04-07", shows, dated: shows } as never));
  const open = openShown({ findings: [], chain: [], materials: [] }, {
    ...{ words: ["without delay"], says: [], unsettledOn: "2026-08-30" },
  } as never);
  for (const [view, day, held] of [
    [undone, "April 7, 2026", "2026-04-07"],
    [open, "August 30, 2026", "2026-08-30"],
  ] as const) {
    const all = sentencesIn(view);
    assert.ok(all.some((one) => one.includes(day)) && !all.some((one) => one.includes(held)), day);
  }
});

// canon:yt47r5 — A detail about a source is shown only by consent or if already public
test("a document without a title is called by when it was taken in: by itself by the moment, in a sentence by the day by UTC", () => {
  const origin = "https://port.example.gov/notice";
  // An evening in California, which by UTC is the next day.
  const at = "2026-12-15T01:30:00.000Z";
  const held = (when: string) =>
    ({
      ...{ title: null, origin },
      custody: [{ who: { named: "Civicsmith" }, did: "took it in", at: when }],
    }) as unknown as Parameters<typeof materialTitle>[0];
  const alone = (when: string): string => JSON.stringify(materialCalled(held(when)));
  const within = (when: string): string => {
    const title = materialTitle(held(when));
    return typeof title === "string" ? title : say(title, null);
  };
  assert.ok(alone(at).includes('"is":"moment"') && alone(at).includes(at) && !alone(at).includes('"is":"day"'));
  assert.ok(alone("2026-12-15").includes('"is":"day"') && !alone("2026-12-15").includes('"is":"moment"'));
  for (const when of [at, "2026-12-15"])
    assert.equal(within(when), `${origin}, as the team took it in on December 15, 2026 (UTC)`);
});
