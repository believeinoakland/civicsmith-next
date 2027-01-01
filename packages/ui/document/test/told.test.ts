// What the document's pages and a contradiction's tell of a place in a file of one table, and of a question reopened.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type ScreenView } from "@civicsmith/ui-shell";
import { contradiction, type Memory, type Reads } from "../src/contradiction.ts";
import { placeOf } from "../src/parts.ts";
import { AT, yes } from "./drawing.ts";

// canon:a91wgz — Document
test("cells of a CSV file are told by themselves, and those of a workbook by their sheet too", () => {
  const range = { kind: "sheet-range", ref: "csv!A1:C3", sheet: "csv", range: "A1:C3" };
  const cell = { kind: "sheet-cell", ref: "csv!B2", sheet: "csv", cell: "B2" };
  assert.deepEqual(
    [range, cell, { ...range, ref: "Budget!A1:C3", sheet: "Budget" }].map((place) => keysIn(placeOf(place))),
    [["screen.document.cells"], ["screen.document.cell"], []],
  );
});

const side = (id: string) => ({
  side: { passage: { document: id, address: "A1" } },
  words: "From November.",
  wordsAbsent: null,
  readInPart: false,
  document: { id, title: id },
  date: null,
  kind: null,
  standing: null,
  by: null,
});
const CANDIDATE = {
  candidate: "CTD-1",
  joined: null,
  raised: { by: "machine", label: "world", at: AT, reason: "The dates differ.", quoted: null },
  saidToConflict: null,
  a: side("INFO-1"),
  b: side("INFO-2"),
  held: { a: true, b: true },
  weight: "duty",
  state: "taken_up",
  difference: null,
  resolved: null,
  takenUp: { question: "INQ-1", by: "ana", at: AT },
  dismissed: null,
  recommended: [],
  setAside: [],
  facts: [],
  waitsFor: [],
  removed: [],
  asking: [],
  firstActOpens: false,
  standings: [],
};

// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
test("what was done on a contradiction tells that its question was reopened, by whom and why, in its place by time", () => {
  const act = (did: string, at: string, reason: string | null) => ({ did, by: "ben", at, reason });
  const told = (items: readonly object[], next: string | null) => {
    const view = contradiction.draw({
      address: { subject: "CTD-1", within: null, secret: null },
      beside: null,
      me: {
        member: "ana",
        active: true,
        administrator: false,
        founder: false,
        capabilities: ["contribute"],
        expertise: [],
        cover: null,
      },
      readings: new Proxy(
        {
          candidate: yes(CANDIDATE),
          history: yes({
            items: [
              { act: "late", did: "taken_up", by: "ana", at: "2026-10-09T10:00:00.000Z", words: null },
              { act: "early", did: "raised", by: "ana", at: AT, words: null },
            ],
            next: null,
          }),
          onQuestion: yes({ given: CANDIDATE, each: [yes({ items, next })] }),
        } as Record<string, unknown>,
        { get: (given, name: string) => given[name] ?? { is: "waiting" } },
      ),
      memory: contradiction.memory,
      remember: () => {},
      offers: () => true,
      go: () => {},
      print: () => {},
      liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
      choose: () => {},
      device: { own: false, left: null },
      team: null,
    } as unknown as ScreenView<Reads, Memory>);
    return { text: JSON.stringify(view), keys: keysIn(view) as readonly string[] };
  };
  const { text, keys } = told(
    [act("reopened", "2026-10-07T10:00:00.000Z", "The minutes say otherwise."), act("set_aside", AT, "Not ours.")],
    null,
  );
  const at = [`"late"`, `"question-0"`, `"early"`].map((key) => text.indexOf(key));
  assert.ok(
    at.every((one, n) => one > (at[n - 1] ?? 0)),
    at.join(),
  );
  assert.ok(text.includes("The minutes say otherwise.") && !text.includes("Not ours."));
  const untold = "screen.contradiction.question-acts-untold";
  assert.ok(keys.includes("screen.contradiction.question-reopened") && !keys.includes(untold));
  assert.ok(told([], "n").keys.includes(untold));
});
