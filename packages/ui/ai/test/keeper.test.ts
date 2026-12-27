// How the assistant's panel follows a member's work and keeps their conversation on their device, with a program and a
// device that are given. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { ScreenDesk } from "@civicsmith/ui-shell";
import { type Held, KEPT_DAYS, Keeper, type Kept, type Told } from "../src/keeper.ts";
import { OPS } from "../src/ops.ts";
import { AT, answered, run } from "./given.ts";

const DAY = 86_400_000;
const NOW = Date.parse(AT);
const ENDED = { state: "ended", at: AT, end: { why: "finished" } };
const read = (value: unknown) => ({ is: "read", value });

type World = {
  readonly answers: Readonly<Record<string, unknown>>;
  /** What the device keeps, by its key; `null` for one that is shared. */
  readonly device: Map<string, unknown> | null;
  readonly room?: boolean;
  readonly focused?: boolean;
  /** Whether what is told reaches the program. */
  readonly reached?: boolean;
};
/** An answer that may depend on what was asked and on what was told so far. */
type Program = (asked: { readonly [name: string]: unknown }, told: readonly string[]) => unknown;
/** Lets the keeper take one turn, and returns what it holds, and what it told the program, in order. */
async function turned({ answers, device, room = true, focused = true, reached = true }: World) {
  const told: string[] = [];
  const marks: string[] = [];
  let held: Held | null = null;
  let turn: () => void = () => {};
  const desk = {
    window: {
      setTimeout: (run: () => void) => {
        turn = run;
        return 1;
      },
      clearTimeout: () => {},
      document: { hasFocus: () => focused },
    },
    remember: (some: Partial<Told>) => {
      held = some.held ?? held;
    },
    // An ask holds the op it is of; a test reads it as the shell does.
    ask: async ({ request }: { readonly request: { readonly op: string; readonly args: Parameters<Program>[0] } }) => {
      const given = answers[request.op];
      const answer = typeof given === "function" ? (given as Program)(request.args, marks) : given;
      return answer === undefined ? { is: "unreached" } : read(answer);
    },
    tell: async ({ name }: { readonly name: string }, { mark }: { readonly mark?: string }) => {
      told.push(name);
      if (mark !== undefined) marks.push(mark);
      return reached ? read({}) : { is: "unreached" };
    },
    isBefore: () => true,
    kept:
      device === null
        ? null
        : {
            all: async () => [...device.values()],
            keep: async (key: string, value: unknown) => {
              if (room) device.set(key, value);
              return room;
            },
            drop: async (key: string) => device.delete(key),
          },
    now: () => NOW,
  } as unknown as ScreenDesk<Told>;
  const keeper = new Keeper(desk);
  turn();
  for (let left = 5; left > 0; left -= 1) await new Promise((resolve) => setImmediate(resolve));
  keeper.end();
  return { told, held: held as Held | null };
}

const finished = {
  runs: { items: [run("INQ-1", ENDED)], next: null },
  read_run: run("INQ-1", ENDED),
  run_progress: { state: ENDED, understood: null, result: answered(), mark: "m1", news: null, searches: [] },
};

// canon:7z23py — Transcripts are internal notes, never in the record
test("the team's copy is told that an answer was taken only once the member's own device keeps it", async () => {
  const device = new Map();
  assert.deepEqual((await turned({ answers: finished, device })).told, [OPS.answerTaken.name]);
  assert.deepEqual([...device.keys()], ["m1"]);
  const full = await turned({ answers: finished, device: new Map(), room: false });
  const shared = await turned({ answers: finished, device: null });
  assert.deepEqual([full.told, shared.told], [[], []]);
  assert.deepEqual(
    [full, shared].map(({ held }) => held?.followed["RUN-1"]?.notKept),
    ["failed", "shared"],
  );
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("a conversation goes from the device after its days or once its project publishes, and never under a hold", async () => {
  const one = (project: string | null, days: number): Kept => {
    const over = project === null ? { kind: "record" } : { kind: "project", item: project };
    const shown = { ...run("INQ-1", ENDED), over };
    return { form: 1, mark: `${project}-${days}`, shown, at: NOW - days * DAY } as unknown as Kept;
  };
  const all = [one(null, KEPT_DAYS), one("PROJ-1", KEPT_DAYS), one("PROJ-1", 2), one(null, 2)];
  const left = async (answers: object) => {
    const device = new Map(all.map((each): [string, unknown] => [each.mark, each]));
    await turned({ answers: { runs: { items: [], next: null }, ...answers }, device });
    return [...device.keys()];
  };
  const none = { items: [], unseen: [] };
  const publishedYesterday = { cases: [{ publishedAt: new Date(NOW - DAY).toISOString() }] };
  assert.deepEqual(await left({ list_cases: { cases: [] }, litigation_holds: none }), ["PROJ-1-2", "null-2"]);
  assert.deepEqual(await left({ list_cases: publishedYesterday, litigation_holds: none }), ["null-2"]);
  const held = [`PROJ-1-${KEPT_DAYS}`, "PROJ-1-2", "null-2"];
  assert.deepEqual(await left({ list_cases: publishedYesterday, litigation_holds: { ...none, items: [{}] } }), held);
  // Whether a hold covers it can't be told.
  assert.deepEqual(await left({ list_cases: publishedYesterday }), held);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("an answer the program couldn't be told of is kept once, and asked for again only at the next turn", async () => {
  const state = { state: "between_readings", since: AT };
  const shown = run("INQ-1", state);
  const answers = {
    runs: { items: [shown], next: null },
    read_run: shown,
    run_progress: { ...finished.run_progress, state, news: "n1" },
  };
  const { told, held } = await turned({ answers, device: new Map(), reached: false, focused: false });
  assert.deepEqual([told.length, held?.kept?.length], [1, 1]);
});

// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
test("the page says that its member is there only while it is the one in front of them", async () => {
  const state = { state: "working", step: "look", pass: 1 };
  const answers = {
    runs: { items: [run("INQ-1", state)], next: null },
    read_run: run("INQ-1", state),
    run_progress: { state, understood: null, result: null, mark: null, news: null, searches: [] },
  };
  assert.deepEqual((await turned({ answers, device: null })).told, [OPS.attendRun.name]);
  assert.deepEqual((await turned({ answers, device: null, focused: false })).told, []);
});

// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
test("a move to another account is read while the work goes on, though how far it is doesn't tell it", async () => {
  const working = { state: "working", step: "look", pass: 1 };
  const before = run("INQ-1", working);
  const moves = [{ at: AT, from: "AIACCT-1", to: "AIACCT-2", why: "limit" }];
  const { held } = await turned({
    answers: { runs: { items: [before], next: null }, read_run: { ...before, own: { ...before.own, moves } } },
    device: null,
  });
  assert.deepEqual(held?.followed["RUN-1"]?.shown.own?.moves, moves);
});

/** The readings of a standing question, the oldest first, as the program gives them: each once the one before is taken. */
const readings =
  (state: object, came: readonly (object | null)[]): Program =>
  (_asked, taken) => {
    const [mark, result] = Object.entries(came).find(([one]) => !taken.includes(one)) ?? [null, null];
    return { ...finished.run_progress, state, mark, result, news: mark === null ? null : `n${mark}` };
  };
const forgotten = (shown: ReturnType<typeof run>, own: object) => ({
  ...shown,
  own: { ...shown.own, asked: null, ...own },
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("every answer that waits is taken in turn, one that came to nothing and those of a closed standing question too", async () => {
  const between = { state: "between_readings", since: AT };
  const closed = { state: "ended", at: AT, end: { why: "stopped" } };
  for (const [state, shown] of [
    [between, run("INQ-1", between)],
    [closed, forgotten(run("INQ-1", closed), { forgottenAt: AT })],
    // Under a litigation hold when it goes isn't told, so it is asked about once.
    [closed, { ...forgotten(run("INQ-1", closed), {}), over: { kind: "project", item: "PROJ-1" } }],
  ] as const) {
    const answers = {
      runs: { items: [shown], next: null },
      read_run: shown,
      run_progress: readings(state, [null, answered(), answered()]),
    };
    const { told, held } = await turned({ answers, device: new Map(), focused: false });
    assert.deepEqual(told, Array(3).fill(OPS.answerTaken.name));
    assert.deepEqual(
      held?.kept?.map(({ mark, came }) => [mark, came.result === null]),
      [
        ["0", true],
        ["1", false],
        ["2", false],
      ],
    );
    assert.equal(held?.followed["RUN-1"]?.notKept, null);
  }
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("work that is over is asked about once at most, and not where the device has its answer from another tab", async () => {
  const shown = { ...forgotten(run("INQ-1", ENDED), {}), over: { kind: "project", item: "PROJ-1" } };
  const asks = async (device: Map<string, unknown>, one: object) => {
    let count = 0;
    const run_progress: Program = () => {
      count += 1;
      return { ...finished.run_progress, mark: null, result: null };
    };
    await turned({ answers: { runs: { items: [one], next: null }, read_run: one, run_progress }, device });
    return count;
  };
  const kept = { form: 1, mark: "m1", shown, asked: null, came: { result: answered(), news: null }, at: NOW };
  assert.equal(await asks(new Map(), shown), 1);
  assert.equal(await asks(new Map([["m1", kept]]), shown), 0);
  // Over a question no hold keeps it back, so the work itself tells that nothing waits.
  assert.equal(await asks(new Map(), forgotten(run("INQ-1", ENDED), {})), 0);
});

// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
test("work that goes on is found however much newer work there is", async () => {
  const waiting = { state: "waiting", since: AT, wait: { for: "paused" } };
  const old = { ...run("INQ-1", waiting), run: "RUN-0" };
  const runs: Program = ({ open }) => ({ items: open === true ? [old] : [], next: null });
  const { held } = await turned({ answers: { runs, read_run: old }, device: null });
  assert.deepEqual(Object.keys(held?.followed ?? {}), ["RUN-0"]);
});
