// How the assistant's panel follows a member's work and keeps their conversation on their device, with a program and a
// device that are given. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type ScreenDesk } from "@civicsmith/ui-shell";
import { filledIn, HELD_NOTHING, type Held, KEPT_DAYS, Keeper, type Kept, type Told } from "../src/keeper.ts";
import { OPS } from "../src/ops.ts";
import { panel } from "../src/panel.ts";
import { AT, answered, asked, run } from "./given.ts";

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
            keep: async (key: string, made: (stood: unknown) => unknown) => {
              if (!room) return null;
              device.set(key, made(device.get(key) ?? null));
              return device.get(key);
            },
            drop: async (key: string) => device.delete(key),
            heard: () => () => {},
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

const forgotten = (shown: ReturnType<typeof run>, own: object) => ({
  ...shown,
  own: { ...shown.own, asked: null, ...own },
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

// ---- the table ----

type Reads = { readonly mark: string; readonly words: string | null; readonly news: string | null };
/** A piece of work as the program holds it: its answers that no device has taken, the oldest first. */
type Work = { state: { readonly state: string }; over: object; asked: object | null; waits: Reads[]; opened: string };
const QUESTION = { kind: "question", item: "INQ-1" };
/** What the panel says of an answer that is or isn't there, by the last part of each key. */
const SAYS = [
  "answer-none",
  "answer-gone",
  "answer-untold",
  "answer-unread",
  "answer-device-unread",
  "asked-gone",
  "kept-until",
  "not-kept-failed",
  "not-kept-shared",
] as const;

/** A program, one device and the tabs of its browser, which stand until the test ends them. */
function world() {
  const works = new Map<string, Work>();
  const device = new Map<string, unknown>();
  const is = { reached: true, readable: true, writable: true };
  const clock = { now: NOW };
  const told: string[] = [];
  const hearing = new Map<object, () => void>();
  const shownOf = (id: string, { state, over, asked: what, waits, opened }: Work) => {
    const one = run("INQ-1", state);
    const isHeldBack = (over as { readonly kind: string }).kind === "project";
    const forgottenAt = state.state === "ended" && waits.length > 0 && !isHeldBack ? AT : null;
    return { ...one, run: id, over, opened, own: { ...one.own, asked: what, forgottenAt } };
  };
  const answers: Readonly<
    Record<string, (args: { readonly run: string; readonly open?: boolean; readonly limit?: number }) => unknown>
  > = {
    // The newest last.
    runs: ({ open, limit = works.size }) => ({
      items: [...works]
        .filter(([, { state }]) => !open || state.state !== "ended")
        .slice(-limit)
        .map((one) => shownOf(...one)),
      next: null,
    }),
    read_run: ({ run: id }) => shownOf(id, works.get(id) as Work),
    run_progress: ({ run: id }) => {
      const { state, waits } = works.get(id) as Work;
      const [first] = waits;
      const words = first?.words ?? null;
      const result =
        words === null ? null : answered({ sentences: [{ words, says: "quote", rests: [] }], determinations: [] });
      const counts = { looks: 1, pages: 1, proposals: 0, searches: [], understood: null };
      return { state, ...counts, result, mark: first?.mark ?? null, news: first?.news ?? null };
    },
  };
  const settle = async (): Promise<void> => {
    for (let left = 25; left > 0; left -= 1) await new Promise((resolve) => setImmediate(resolve));
  };
  const tab = (isShared = false) => {
    let turn: () => void = () => {};
    let held: Held = HELD_NOTHING;
    /** What this tab asks by an op, once it has asked how far the work is, waits for so long as a test says. */
    const slow: { op: string | null; hasBegun: boolean; go: (() => void) | null } = {
      op: null,
      hasBegun: false,
      go: null,
    };
    /** Whether this tab, apart from the others, can read the device. */
    const sight = { readable: true };
    const me = {};
    const tells = (): void => {
      for (const [who, hears] of hearing) if (who !== me) hears();
    };
    const desk = {
      window: {
        setTimeout: (does: () => void) => {
          turn = does;
          return 1;
        },
        clearTimeout: () => {},
        document: { hasFocus: () => false },
      },
      remember: (some: Partial<Told>) => {
        held = some.held ?? held;
      },
      ask: async ({ request }: { readonly request: { readonly op: string; readonly args: { run: string } } }) => {
        if (slow.op !== null && request.op === "run_progress") slow.hasBegun = true;
        if (request.op === slow.op && slow.hasBegun) await new Promise<void>((resolve) => (slow.go = resolve));
        return is.reached ? read(structuredClone(answers[request.op]?.(request.args))) : { is: "unreached" };
      },
      tell: async (_: unknown, { run: id, mark }: { readonly run: string; readonly mark: string }) => {
        if (!is.reached) return { is: "unreached" };
        // The program's copy goes here, so the device must have it by now.
        assert.ok(device.has(mark), "taken before it was kept");
        told.push(mark);
        const work = works.get(id) as Work;
        work.waits = work.waits.filter((one) => one.mark !== mark);
        if (work.state.state === "ended" && work.waits.length === 0) work.asked = null;
        return read({});
      },
      isBefore: () => true,
      kept: isShared
        ? null
        : {
            all: async () => (is.readable && sight.readable ? structuredClone([...device.values()]) : null),
            keep: async (key: string, made: (stood: unknown) => unknown) => {
              if (!is.writable) return null;
              const stood = structuredClone(device.get(key) ?? null);
              const stands = made(stood);
              if (stands !== stood) device.set(key, structuredClone(stands));
              if (stands !== stood) tells();
              return stands;
            },
            drop: async (key: string) => {
              const isDone = device.delete(key);
              tells();
              return isDone;
            },
            heard: (does: () => void) => {
              hearing.set(me, does);
              return () => void hearing.delete(me);
            },
          },
      now: () => clock.now,
    } as unknown as ScreenDesk<Told>;
    const keeper = new Keeper(desk);
    return {
      keeper,
      slow,
      sight,
      turn: async () => {
        turn();
        await settle();
      },
      /** What its panel shows: the answers' words, in the order they stand in, and what it says of them. */
      sees: () => {
        const view = panel.draw({
          address: { subject: "INQ-1", within: null, secret: null },
          beside: null,
          me: { member: "ana", administrator: false },
          readings: new Proxy({} as object, {
            get: (_, name) =>
              name === "runs"
                ? read({ given: is.reached ? answers.runs?.({ run: "" }) : { items: [], next: null }, each: [] })
                : { is: "waiting" },
          }),
          memory: { ...panel.memory, keeper, held },
          remember: () => {},
          offers: () => true,
          go: () => {},
          liking: { language: "en" },
          now: () => clock.now,
        } as unknown as Parameters<typeof panel.draw>[0]);
        const keys: readonly string[] = keysIn(view);
        const words = [...JSON.stringify(view).matchAll(/Said \w+/g)].map(([one]) => one);
        return [...words, ...SAYS.filter((key) => keys.includes(`screen.assistant.${key}`))];
      },
    };
  };
  const beginning = (id: string, state: object, waits: readonly Reads[] = [], over: object = QUESTION): Work => {
    const work: Work = {
      state: state as Work["state"],
      over,
      asked: asked("INQ-1").asked,
      waits: [...waits],
      opened: AT,
    };
    works.set(id, work);
    return work;
  };
  return { is, clock, device, told, tab, settle, begins: beginning, works };
}
const one = (mark: string, words: string | null = `Said ${mark}`, news: string | null = null): Reads => ({
  mark,
  words,
  news,
});
const WORKING = { state: "working", step: "look", pass: 1 };
const BETWEEN = { state: "between_readings", since: AT };
const STOPPED = { state: "ended", at: AT, end: { why: "stopped" } };
const MINUTE = 60_000;

// canon:7z23py — Transcripts are internal notes, never in the record
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("an answer goes through every state of the table, with one tab and with two, and none is lost or said to be what it isn't", async () => {
  // Working, then an answer, kept and taken; and one that came to nothing.
  const plain = world();
  const tab = plain.tab();
  const work = plain.begins("RUN-1", WORKING);
  await tab.turn();
  assert.deepEqual(tab.sees(), []);
  Object.assign(work, { state: ENDED, waits: [one("m1")] });
  await tab.turn();
  assert.deepEqual([tab.sees(), plain.told], [["Said m1", "kept-until"], ["m1"]]);
  plain.begins("RUN-2", STOPPED, [one("m2", null)]);
  plain.clock.now += MINUTE;
  await tab.turn();
  assert.deepEqual(
    [tab.sees(), plain.told],
    [
      ["Said m1", "answer-none", "kept-until"],
      ["m1", "m2"],
    ],
  );
  // A tab opened later has it all from the device; and so has one while the program isn't reached.
  plain.is.reached = false;
  const later = plain.tab();
  await later.turn();
  assert.deepEqual(later.sees(), ["Said m1", "answer-none", "kept-until"]);

  // The device can't keep it, then can; can't be read back, then can; and is shared.
  for (const fault of ["writable", "readable"] as const) {
    const faulty = world();
    faulty.is[fault] = false;
    faulty.begins("RUN-1", ENDED, [one("m1")]);
    const only = faulty.tab();
    await only.turn();
    const why = fault === "writable" ? ["not-kept-failed"] : [];
    assert.deepEqual([only.sees(), faulty.told], [["Said m1", ...why], []], fault);
    faulty.is[fault] = true;
    faulty.clock.now += MINUTE;
    await only.turn();
    assert.deepEqual([only.sees(), faulty.told], [["Said m1", "kept-until"], ["m1"]], fault);
  }
  const shared = world();
  shared.begins("RUN-1", ENDED, [one("m1")]);
  const theirs = shared.tab(true);
  await theirs.turn();
  assert.deepEqual([theirs.sees(), shared.told, shared.device.size], [["Said m1", "not-kept-shared"], [], 0]);
  // There a reading that came to nothing says so too, though its question goes on.
  const none = world();
  none.begins("RUN-1", BETWEEN, [one("m1", null, "n1")]);
  const apart = none.tab(true);
  await apart.turn();
  assert.deepEqual(apart.sees(), ["answer-none", "not-kept-shared"]);

  // A device that couldn't be read at first, and then takes one more, shows the older ones too.
  const unread = world();
  unread.begins("RUN-1", ENDED, [one("m1")]);
  await unread.tab().turn();
  unread.is.readable = false;
  const blind = unread.tab();
  await blind.turn();
  assert.deepEqual(blind.sees(), ["answer-device-unread"]);
  unread.is.readable = true;
  unread.begins("RUN-2", ENDED, [one("m2")]);
  await blind.keeper.follow("RUN-2");
  assert.deepEqual(blind.sees(), ["Said m1", "Said m2", "kept-until"]);

  // Another tab takes the answer while this one can't read the device: what it read before doesn't show that it is gone.
  const lost = world();
  const mine = lost.begins("RUN-1", WORKING);
  const [taking, unseeing] = [lost.tab(), lost.tab()];
  await unseeing.turn();
  unseeing.sight.readable = false;
  Object.assign(mine, { state: ENDED, waits: [one("m1")] });
  await taking.turn();
  lost.clock.now += MINUTE;
  await unseeing.turn();
  assert.deepEqual(unseeing.sees(), ["answer-device-unread"]);
  // It is read again at the next turn, however soon that is.
  unseeing.sight.readable = true;
  await unseeing.turn();
  assert.deepEqual(unseeing.sees(), ["Said m1", "kept-until"]);

  // A standing question between its readings: each is taken in turn, one that came to nothing too.
  const standing = world();
  const reading = standing.begins("RUN-1", BETWEEN, [one("m1", "Said m1", "n1"), one("m2", null, "n2")]);
  const first = standing.tab();
  await first.turn();
  assert.deepEqual(
    [first.sees(), standing.told],
    [
      ["Said m1", "answer-none", "kept-until"],
      ["m1", "m2"],
    ],
  );

  // It goes on in two tabs: what one takes shows in the other, and what was asked stays with it.
  const second = standing.tab();
  await second.turn();
  reading.waits = [one("m3", "Said m3", "n3")];
  standing.clock.now += MINUTE;
  // The second has read the mark, and asks what was asked once the first has taken the answer and the program deleted it.
  second.slow.op = "read_run";
  const slowly = second.turn();
  await standing.settle();
  await first.turn();
  assert.deepEqual(standing.told, ["m1", "m2", "m3"]);
  const all = ["Said m1", "Said m3", "answer-none", "kept-until"];
  assert.deepEqual(
    [first.sees(), second.sees()].map((sees) => sees.toSorted()),
    [all, all],
  );
  reading.asked = null;
  second.slow.op = null;
  assert.ok(second.slow.go);
  second.slow.go();
  await slowly;
  for (const kept of standing.device.values()) assert.notEqual((kept as Kept).asked, null);

  // Closed: what still waits is taken; and where nothing does, what is kept is all that is said here.
  Object.assign(reading, { state: STOPPED, waits: [one("m4", "Said m4", "n4")] });
  standing.clock.now += MINUTE;
  await Promise.all([first.turn(), second.turn()]);
  assert.deepEqual([...new Set(standing.told)], ["m1", "m2", "m3", "m4"]);
  const closed = ["Said m1", "Said m3", "Said m4", "answer-none", "kept-until"];
  assert.deepEqual(
    [first.sees(), second.sees()].map((sees) => sees.toSorted()),
    [closed, closed],
  );

  // Over, and another device took it: that it gave none is said of no work whose record doesn't show so.
  const elsewhere = world();
  const over = elsewhere.begins("RUN-1", STOPPED);
  over.asked = null;
  const here = elsewhere.tab();
  // Before the device was read for the first time nothing is said of it.
  assert.deepEqual(here.sees(), []);
  await here.turn();
  assert.deepEqual(here.sees(), ["answer-untold", "asked-gone"]);
  over.state = ENDED;
  assert.deepEqual(here.sees(), ["answer-gone", "asked-gone"]);

  // Under a litigation hold the work doesn't tell whether an answer waits: it is asked about, and taken.
  const heldBack = world();
  const covered = heldBack.begins("RUN-1", STOPPED, [one("m1", "Said m1", "n1"), one("m2", "Said m2", "n2")]);
  Object.assign(covered, { over: { kind: "project", item: "PROJ-1" }, asked: null });
  await heldBack.tab().turn();
  assert.deepEqual(heldBack.told, ["m1", "m2"]);
  // Work older than all that is looked through is looked at once the panel lists it.
  const older = world();
  older.begins("RUN-0", ENDED, [one("m1")]);
  for (let nth = 1; nth <= 50; nth += 1) older.begins(`RUN-${nth}`, ENDED).asked = null;
  const lists = older.tab();
  await lists.turn();
  assert.deepEqual(older.told, []);
  lists.sees();
  older.clock.now += MINUTE;
  await lists.turn();
  assert.deepEqual(older.told, ["m1"]);

  // Its days are over: it goes from every tab.
  plain.is.reached = true;
  plain.clock.now += (KEPT_DAYS + 1) * DAY;
  await later.turn();
  assert.deepEqual([plain.device.size, tab.sees()], [0, ["answer-gone", "answer-untold", "asked-gone"]]);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("an answer the program couldn't be told of is shown once, from the device, and told again at a later turn", async () => {
  const at = world();
  at.begins("RUN-1", BETWEEN, [one("m1", "Said m1", "n1")]);
  const tab = at.tab();
  const { set } = at.device;
  // The program is lost at the moment the device has it.
  at.device.set = (key, value) => {
    at.is.reached = false;
    return set.call(at.device, key, value);
  };
  await tab.turn();
  assert.deepEqual([tab.sees(), at.told], [["Said m1", "kept-until"], []]);
  at.is.reached = true;
  at.clock.now += MINUTE;
  await tab.turn();
  assert.deepEqual([tab.sees(), at.told], [["Said m1", "kept-until"], ["m1"]]);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("what stands on the device is filled in and never made poorer", () => {
  const came = { understood: "This", result: answered(), searches: [], news: null };
  const whole = {
    form: 1,
    mark: "m1",
    shown: run("INQ-1", ENDED),
    asked: { is: "check" },
    came,
    at: 1,
  } as unknown as Kept;
  const poor = { ...whole, shown: run("INQ-1", WORKING), asked: null, came: { ...came, result: null }, at: 2 } as Kept;
  assert.equal(filledIn(whole, poor), whole);
  assert.deepEqual(filledIn(poor, whole), { ...whole, at: 2 });
  assert.equal(filledIn(null, poor), poor);
});
