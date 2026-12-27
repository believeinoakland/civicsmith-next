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
/** Lets the keeper take one turn, and returns what it holds, and what it told the program, in order. */
async function turned({ answers, device, room = true, focused = true, reached = true }: World) {
  const told: string[] = [];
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
    ask: async (ask: { readonly request: { readonly op: string } }) => {
      const answer = answers[ask.request.op];
      return answer === undefined ? { is: "unreached" } : read(answer);
    },
    tell: async ({ name }: { readonly name: string }) => {
      told.push(name);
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
  await new Promise((resolve) => setImmediate(resolve));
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
    ["no_room", "shared"],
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
