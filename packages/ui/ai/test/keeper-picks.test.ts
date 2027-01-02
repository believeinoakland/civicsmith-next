// What a member changed of an answer, as their device keeps it: over two tabs, while it can't be kept, and where nothing stands.
import assert from "node:assert/strict";
import test from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ScreenDesk } from "@civicsmith/ui-shell";
import { type MemberPick, picked, unpicked } from "../src/adjusted.ts";
import { filledIn, HELD_NOTHING, type Held, Keeper, type Kept, type Progress, type Told } from "../src/keeper.ts";
import { AT, answered, asked, run } from "./given.ts";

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

/** One browser's device, and the tabs that share it. */
function browser(stands: readonly Kept[]) {
  const device = new Map(stands.map((one): [string, unknown] => [one.mark, one]));
  const is = { writable: true, now: Date.parse(AT) };
  const answers: Readonly<Record<string, unknown>> = {
    runs: { items: [shown], next: null },
    read_run: shown,
    run_progress: progress,
  };
  const tab = () => {
    const has: { held: Held; quote: Told["quote"]; turn: () => void } = {
      ...{ held: HELD_NOTHING, quote: null, turn: () => {} },
    };
    const desk = {
      window: {
        setTimeout: (does: () => void) => {
          has.turn = does;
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
          const stood = device.get(key) ?? null;
          const one = made(stood);
          if (one !== stood) device.set(key, one);
          return one;
        },
        drop: async (key: string) => device.delete(key),
        heard: () => () => {},
      },
      now: () => is.now,
    } as unknown as ScreenDesk<Told>;
    const keeper = new Keeper(desk);
    /** Lets it take one turn. */
    const turn = async () => {
      has.turn();
      for (let left = 5; left > 0; left -= 1) await new Promise((resolve) => setImmediate(resolve));
    };
    return { has, keeper, turn };
  };
  return { device, is, tab, picksOf: (mark: string) => (device.get(mark) as Kept | undefined)?.picks };
}

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("of two tabs the later pick of a line holds, it can be taken back, and the answer stays as it came", async () => {
  const { device, tab, picksOf } = browser([KEPT]);
  const [one, other] = [tab(), tab()];
  await one.keeper.pick("m1", (picks) => picked(picks, LEFT));
  assert.deepEqual(picksOf("m1"), [LEFT]);
  await other.keeper.pick("m1", (picks) => picked(picks, PUT));
  assert.deepEqual(picksOf("m1"), [PUT]);
  assert.deepEqual(other.has.held.kept?.[0]?.picks, [PUT]);
  await one.keeper.pick("m1", (picks) => unpicked(picks, PUT));
  assert.deepEqual(device.get("m1"), { ...KEPT, picks: [] });
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("what is filled in of an answer leaves its picks alone, and brings those that were made before it was kept", () => {
  assert.deepEqual(filledIn({ ...KEPT, picks: [LEFT] }, KEPT).picks, [LEFT]);
  assert.deepEqual(filledIn({ ...KEPT, picks: [] }, { ...KEPT, picks: [LEFT] }).picks, []);
  assert.deepEqual(filledIn(KEPT, { ...KEPT, picks: [LEFT] }).picks, [LEFT]);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("picks of an answer that the device couldn't keep stand with it once it is kept after all", async () => {
  const { is, tab, picksOf } = browser([]);
  const { has, keeper, turn } = tab();
  is.writable = false;
  await turn();
  assert.equal(has.held.followed["RUN-1"]?.notKept, "failed");
  await keeper.pick("m1", (picks) => picked(picks, LEFT));
  assert.deepEqual([has.held.picks, has.held.notPicked], [{ m1: [LEFT] }, null]);
  is.writable = true;
  is.now += 60_000;
  await turn();
  assert.deepEqual(picksOf("m1"), [LEFT]);
  assert.deepEqual([has.held.picks, has.held.followed], [{}, {}]);
  keeper.end();
});

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("where nothing stands for an answer nothing is written, and that is told until the next pick", async () => {
  const { device, is, tab } = browser([]);
  const { has, keeper } = tab();
  await keeper.pick("m1", (picks) => picked(picks, LEFT));
  assert.deepEqual([device.size, has.held.notPicked], [0, "m1"]);
  device.set("m1", KEPT);
  is.writable = false;
  await keeper.pick("m1", (picks) => picked(picks, LEFT));
  assert.deepEqual([device.get("m1"), has.held.notPicked], [KEPT, "m1"]);
  is.writable = true;
  await keeper.pick("m1", (picks) => picked(picks, LEFT));
  assert.equal(has.held.notPicked, null);
});

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
test("a pick puts away an estimate that waits, since that one goes by the answer as it was, and none of work that stands", async () => {
  const { has, keeper } = browser([KEPT]).tab();
  const what = asked("INQ-1") as unknown as Parameters<Keeper["quote"]>[0];
  await keeper.quote(what, 0);
  assert.deepEqual([has.quote?.run], [null]);
  await keeper.pick("m1", (picks) => picked(picks, LEFT));
  assert.deepEqual([has.quote], [null]);
  await keeper.quote(what, 0, "RUN-1");
  await keeper.pick("m1", (picks) => unpicked(picks, LEFT));
  assert.equal(has.quote?.run, "RUN-1");
});
