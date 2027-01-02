// What a press leaves as it was: its fold open and the keyboard at it, and in sight what guards another sentence; and that a member is
// told of a change that another tab's took the place of.
import assert from "node:assert/strict";
import test from "node:test";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { called, type ScreenDesk } from "@civicsmith/ui-shell";
import { type MemberPick, picked } from "../src/adjusted.ts";
import { HELD_NOTHING, type Held, Keeper, type Kept, type Progress, type Told } from "../src/keeper.ts";
import { pickingOf } from "../src/picks.ts";
import { papersShown, searchedShown } from "../src/searched.ts";
import { AT, answered, asked, run } from "./given.ts";

/** As `asRead` has them: the second is to be read with the first. */
const SENTENCES = ["The price is $90,000.", "Only if inspected.", "The price is $95,000.", "Bo signed."].map(
  (words, n): AnswerSentence => ({
    ...{ words, says: "quote" },
    rests: [{ on: "words", document: `INFO-${n}` as Id<string>, address: "page 1", quote: words }],
  }),
);
const SEARCHED: AnswerSearched = {
  ...{ answers: "some", notAnswered: ["who paid"], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 4, papers: 4 } },
  ...{ differ: [[0, 2]], differBy: [null], with: [{ at: 0, needs: [1] }] },
  parts: [
    { asked: "the price", lines: [0, 2], isWhole: true },
    { asked: "who signed", lines: [3], isWhole: true },
    { asked: "who paid", lines: [], isWhole: false },
  ],
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const HEADS: AnswerSearched = {
  ...{ ...SEARCHED, differ: [], differBy: [] },
  heads: [
    { number: "1204", at: [0] },
    { number: "1377", at: [2] },
  ],
};

type Pressed = { readonly means: unknown; readonly does: () => void };
type Way = { readonly way: readonly string[]; readonly button: Pressed };
/** The button of a key in what is drawn, with the way to it: each place on it, and the key of what has one. */
function wayTo(drawn: unknown, key: string): Way | null {
  if (drawn === null || typeof drawn !== "object") return null;
  if ("is" in drawn && drawn.is === "press" && "options" in drawn) {
    const button = drawn.options as Pressed & { readonly key: string };
    return button.key === key ? { way: [], button } : null;
  }
  for (const [place, one] of Object.entries(drawn)) {
    const found = wayTo(one, key);
    if (found !== null) return { ...found, way: ["key" in drawn ? `${place} of ${drawn.key}` : place, ...found.way] };
  }
  return null;
}
/** An answer as it is drawn by these picks. */
function drawnBy(searched: AnswerSearched, picks: readonly MemberPick[]) {
  let now = picks;
  const keeper = {
    pick: async (_: string, change: (stood: readonly MemberPick[]) => readonly MemberPick[]) => {
      now = change(picks);
    },
  };
  const settled = { key: "t", mark: "m1", picks, kept: 0, notKept: null };
  const picking = pickingOf(SENTENCES, { searched }, settled, keeper);
  assert.ok(picking !== null);
  const plain = SENTENCES.map(({ words }) => called(words));
  const changing = { picking, rests: SENTENCES.map(() => called("its paper")) };
  const drawn = [papersShown(plain, SENTENCES, searched, "t", changing), searchedShown(searched, () => [], picking)];
  const at = (key: string): Way => wayTo(drawn, key) ?? assert.fail(key);
  return {
    at,
    press: (key: string): readonly MemberPick[] => {
      at(key).button.does();
      return now;
    },
  };
}

// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
test("what takes the place of a button stands where that stood, so that its fold stays open and the keyboard at it", () => {
  const cases = [
    { searched: SEARCHED, pressed: "line-t-0" },
    { searched: SEARCHED, pressed: "line-t-3" },
    { searched: SEARCHED, pressed: "differ-t-0-2-same" },
    { searched: { ...SEARCHED, differBy: ["amount"] }, pressed: "differ-t-0-2-same" },
    { searched: SEARCHED, pressed: "part-t-2" },
    { searched: HEADS, pressed: "head-t-1204" },
  ] as const;
  for (const { searched, pressed } of cases) {
    const before = drawnBy(searched, []);
    assert.deepEqual(drawnBy(searched, before.press(pressed)).at(pressed).way, before.at(pressed).way, pressed);
  }
});

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("what guards a sentence that stands isn't folded away with another number's, and is told to go along behind it", () => {
  const shared = { ...HEADS, with: [0, 2].map((at) => ({ at, needs: [1] })) };
  const only = drawnBy(shared, drawnBy(shared, []).press("head-t-1377"));
  assert.ok(!only.at("line-t-1").way.some((place) => place.includes("fold-head-")));
  const guards: AnswerSearched = { ...SEARCHED, notes: [{ at: 2, why: "next_shown", next: 3 }] };
  const before = drawnBy(guards, []);
  assert.equal(before.at("line-t-3").button.means, "screen.assistant.leave-out-guard-means");
  const after = drawnBy(guards, before.press("line-t-2"));
  assert.equal(after.at("line-t-3").button.means, "screen.assistant.leave-out-means");
});

const ENDED = { state: "ended", at: AT, end: { why: "finished" } };
const LINE = { places: [{ paper: "INFO-1", address: "p5" }], text: "It is closed when the work is complete." };
const LEFT: MemberPick = { does: "leave_out", line: LINE };
const PUT: MemberPick = { does: "put_in", line: LINE };
const shown = run("INQ-1", ENDED);
const progress = {
  ...{ state: ENDED, looks: 3, pages: 2, proposals: 0, understood: null, result: answered() },
  ...{ mark: "m1", news: null, searches: [] },
} as unknown as Progress;
const { understood, result, searches, news } = progress;
const KEPT: Kept = {
  ...{ form: 1, mark: "m1", shown, asked: shown.own?.asked ?? null },
  ...{ came: { understood, result, searches, news }, at: Date.parse(AT) },
};
/** A tab on a device that another tab writes on too. */
function tab() {
  const device = new Map<string, unknown>();
  const is = { writable: true, now: Date.parse(AT), turn: () => {}, heard: () => {} };
  const has: { held: Held; quote: Told["quote"] } = { held: HELD_NOTHING, quote: null };
  const answers: Readonly<Record<string, unknown>> = {
    runs: { items: [shown], next: null },
    read_run: shown,
    run_progress: progress,
  };
  const desk = {
    window: {
      setTimeout: (does: () => void) => {
        is.turn = does;
        return 1;
      },
      clearTimeout: () => {},
      document: { hasFocus: () => false },
    },
    remember: (some: Partial<Told>) => Object.assign(has, some),
    // An ask holds the op it is of; a test reads it as the shell does.
    ask: async ({ request: { op } }: { readonly request: { readonly op: string } }) =>
      answers[op] === undefined ? { is: "unreached" } : { is: "read", value: answers[op] },
    tell: async () => ({ is: "read", value: {} }),
    isBefore: () => true,
    kept: {
      all: async () => [...device.values()],
      keep: async (key: string, made: (stood: unknown) => JsonValue) => {
        if (!is.writable) return null;
        const one = made(device.get(key) ?? null);
        device.set(key, one);
        return one;
      },
      drop: async (key: string) => device.delete(key),
      heard: (does: () => void) => {
        is.heard = does;
        return () => {};
      },
    },
    now: () => is.now,
  } as unknown as ScreenDesk<Told>;
  const keeper = new Keeper(desk);
  /** Lets all that was begun by this come to its end. */
  const after = async (does: () => void) => {
    does();
    for (let left = 5; left > 0; left -= 1) await new Promise((resolve) => setImmediate(resolve));
  };
  return { device, is, has, keeper, after };
}

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("where another tab kept the answer first, with a change of its own, that stands and the one made here is told as not kept", async () => {
  const { device, is, has, keeper, after } = tab();
  is.writable = false;
  await after(() => is.turn());
  await keeper.pick("m1", (picks) => picked(picks, LEFT));
  device.set("m1", { ...KEPT, picks: [PUT] });
  is.writable = true;
  is.now += 60_000;
  await after(() => is.turn());
  assert.deepEqual((device.get("m1") as Kept).picks, [PUT]);
  assert.deepEqual([has.held.picks, has.held.notPicked], [{}, "m1"]);
  keeper.end();
});

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
test("a change made in another tab puts away an estimate that waits here", async () => {
  const { device, is, has, keeper, after } = tab();
  device.set("m1", KEPT);
  await after(() => is.heard());
  await keeper.quote(asked("INQ-1") as unknown as Parameters<Keeper["quote"]>[0], 0);
  await after(() => is.heard());
  assert.notEqual(has.quote, null);
  device.set("m1", { ...KEPT, picks: [LEFT] });
  await after(() => is.heard());
  assert.equal(has.quote, null);
  keeper.end();
});
