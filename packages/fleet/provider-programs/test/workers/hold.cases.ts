import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { answerOf, type HoldRequest, handle } from "../../src/handler.ts";
import { Hold, type HoldDeps, type Machine } from "../../src/hold.ts";
import { programLimits, rowOf } from "../../src/programs.ts";
import { HOST, isFields, PATHS } from "../../src/wire.ts";
import worker, { type Env, Gate, SignIn } from "../../src/worker.ts";

const COPILOT = rowOf("copilot")?.version ?? "";
const MEMBER = "member-1";
const SEAL_KEY = "a key of the worker's own, 32 or more";

type Asked = Readonly<Record<string, unknown>>;

/** A container with a program host in it that answers as it is told, and takes down what it was asked. */
function standInMachine() {
  let runs = false;
  let broke: (e: Error) => void = () => {};
  const asked: { path: string; body: Asked }[] = [];
  const starts: Parameters<Machine["start"]>[0][] = [];
  const at = {
    asked,
    starts,
    intercepted: [] as string[],
    images: {
      copilot: "image-of-copilot",
      mmx: "image-of-mmx",
      "claude-code": "image-of-claude",
      ollama: "image-of-ollama",
    } as Record<string, string>,
    version: COPILOT as string | null,
    program: "copilot",
    /** The version the next container started has, where it is another. */
    next: null as string | null,
    refusesToStart: false,
    /** What the host answers a request to answer with, when it is no answer. */
    askStatus: 200,
    answers: {
      [HOST.open]: { ok: true, page: "https://provider.test/device", codeToType: "ABCD-1234" },
      [HOST.finish]: { ok: true, sealed: "v1.first" },
      [HOST.signOut]: { ok: true },
      [HOST.stop]: { ok: true, sealed: null },
    } as Record<string, unknown>,
    /** What a path waits for before it is answered. */
    holds: {} as Record<string, Promise<void>>,
    /** The lines of an answer; a function is waited for between two of them. */
    lines: [] as (object | (() => Promise<void>))[],
    break() {
      runs = false;
      broke(new Error("the container ended"));
    },
    machine: {
      get running() {
        return runs;
      },
      get images() {
        return at.images;
      },
      start(options) {
        if (at.refusesToStart) throw new Error("no container");
        starts.push(options);
        runs = true;
        at.version = at.next ?? at.version;
      },
      monitor: () =>
        new Promise<void>((_, reject) => {
          broke = reject;
        }),
      async destroy() {
        runs = false;
        broke(new Error("destroyed"));
      },
      async interceptOutboundHttps(host) {
        at.intercepted.push(host);
      },
      async setInactivityTimeout() {},
      getTcpPort: () =>
        ({
          async fetch(url: string, init?: RequestInit) {
            if (!runs) throw new Error("not running");
            const path = new URL(url).pathname;
            if (path === HOST.health) await at.holds[path];
            if (path === HOST.health) return Response.json({ ok: true, program: at.program, version: at.version });
            const body = JSON.parse(String(init?.body)) as Asked;
            asked.push({ path, body });
            await at.holds[path];
            if (path !== HOST.ask) return Response.json(at.answers[path]);
            if (at.askStatus !== 200) return Response.json({ ok: false }, { status: at.askStatus });
            const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
            const to = writable.getWriter();
            void (async () => {
              for (const line of at.lines) {
                if (typeof line === "function") await line();
                else await to.write(new TextEncoder().encode(`${JSON.stringify(line)}\n`));
              }
              await to.close();
            })().catch(() => {});
            return new Response(readable);
          },
        }) as unknown as Fetcher,
    } as Machine,
  };
  return at;
}

/** A sign-in's object on this case's own storage, with a clock and a container to hand. */
function set(state: DurableObjectState, change: Partial<HoldDeps> = {}) {
  const box = standInMachine();
  // Ahead of the runtime's own clock, so that no alarm set by it is due.
  const clock = { now: Date.parse("2050-01-01T00:00:00Z") };
  // A short wait is a pause between two looks. A long one is a limit, and runs out only when the case says so.
  const limits = new Set<() => void>();
  const deps: HoldDeps = {
    storage: state.storage,
    machine: box.machine,
    gate: () => ({}) as Fetcher,
    sealKey: SEAL_KEY,
    installed: (program) => (program === "claude-code" ? null : (rowOf(program)?.version ?? null)),
    now: () => clock.now,
    wait: (ms, over) =>
      new Promise((resolve) => {
        if (ms < 1000) return void setTimeout(resolve, 1);
        limits.add(resolve);
        over?.addEventListener("abort", () => limits.delete(resolve));
      }),
    random: (n) => crypto.getRandomValues(new Uint8Array(n)),
    later: (work) => void work.catch(() => {}),
    ...change,
  };
  const runOut = (): void => {
    for (const limit of limits) limit();
  };
  return { box, clock, deps, limits, runOut, hold: new Hold("sign-in-1", deps) };
}

/** The same, signed in. */
async function signedIn(state: DurableObjectState) {
  const at = set(state);
  // Waiting is for the container's first word alone in these cases; a step is never let run out.
  const opened = await at.hold.open("copilot", MEMBER);
  assert.ok(opened.ok);
  const ref = { member: MEMBER, holder: opened.holder };
  assert.deepEqual(await at.hold.finish(ref, null), { ok: true });
  return { ...at, ref, opened };
}

/** Waits for what the runtime gives no other sign of. */
async function until(is: () => unknown): Promise<void> {
  while (!(await is())) await new Promise((resolve) => setTimeout(resolve, 1));
}

/** Waits until no answer is under way. */
const idle = (hold: Hold, ref: Parameters<Hold["standing"]>[0]): Promise<void> =>
  until(async () => {
    const standing = await hold.standing(ref);
    return !standing.ok || !standing.answering;
  });

/** Something to wait for, and what ends the wait. */
function latch() {
  let go: () => void = () => {};
  const held = new Promise<void>((resolve) => {
    go = resolve;
  });
  return { held, go };
}

const ASK = { instructions: "", prompt: "Greet me.", model: null };
const DONE = { kind: "done", whole: true, use: null };

const linesOf = async (body: ReadableStream<Uint8Array>): Promise<unknown[]> =>
  (await new Response(body).text())
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));

const stored = async (state: DurableObjectState): Promise<string> =>
  JSON.stringify([...(await state.storage.list()).entries()]);

export const Cases = casesObject({
  "opens a sign-in in a container with no way out but the gate, and keeps neither the member nor the holder": async (
    state,
  ) => {
    const { box, hold, clock } = set(state);
    const opened = await hold.open("copilot", MEMBER);
    assert.ok(opened.ok);
    assert.equal(opened.page, "https://provider.test/device");
    assert.equal(opened.codeToType, "ABCD-1234");
    assert.equal(Date.parse(opened.lapses), clock.now + programLimits.signInMs);
    assert.deepEqual(box.intercepted, ["*"]);
    assert.equal(box.starts[0]?.enableInternet, false);
    assert.equal(box.starts[0]?.image, "image-of-copilot");
    assert.equal(box.starts[0]?.env, undefined);
    const kept = await stored(state);
    assert.ok(!kept.includes(MEMBER) && !kept.includes(opened.holder));
  },

  "refuses to open what it cannot run": async (state) => {
    const code = async (
      program: string,
      change: (at: ReturnType<typeof set>) => void,
      deps: Partial<HoldDeps> = {},
    ) => {
      const at = set(state, deps);
      change(at);
      const opened = await at.hold.open(program, MEMBER);
      assert.equal(at.box.machine.running, false);
      assert.equal(await stored(state), "[]");
      return opened.ok ? "opened" : opened.code;
    };
    assert.equal(await code("nobody's", () => {}), "program-unknown");
    assert.equal(await code("claude-code", () => {}), "program-not-installed");
    assert.equal(await code("grok-build", () => {}), "program-not-installed");
    assert.equal(await code("copilot", () => {}, { sealKey: null }), "seal-key-missing");
    assert.equal(await code("copilot", ({ box }) => (box.version = "0.0.1")), "version-differs");
    assert.equal(await code("copilot", ({ box }) => (box.program = "mmx")), "version-differs");
    assert.equal(await code("copilot", ({ box }) => (box.refusesToStart = true)), "container-unavailable");
    assert.equal(
      await code("copilot", ({ box }) => (box.answers[HOST.open] = { ok: false, code: "no-sign-in-page" })),
      "no-sign-in-page",
    );
  },

  // canon:g9d4dd — A member's own subscription serves only that member
  "answers one thing to another member, another holder and a sign-in that is not there": async (state) => {
    const { hold, ref } = await signedIn(state);
    const unknown = { ok: false, code: "sign-in-unknown" };
    for (const other of [
      { ...ref, member: "member-2" },
      { ...ref, holder: `${ref.holder}x` },
    ]) {
      assert.deepEqual(await hold.standing(other), unknown);
      assert.deepEqual(await hold.ask(other, ASK), unknown);
      assert.deepEqual(await hold.finish(other, null), unknown);
      assert.deepEqual(await hold.update(other, COPILOT), unknown);
      assert.deepEqual(await hold.signOut(other), unknown);
    }
    await state.storage.deleteAll();
    assert.deepEqual(await hold.standing(ref), unknown);
  },

  "waits for the member, needs the code where the page gives one, and finishes once": async (state) => {
    const { box, hold } = set(state);
    const opened = await hold.open("copilot", MEMBER);
    assert.ok(opened.ok);
    const ref = { member: MEMBER, holder: opened.holder };
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "sign-in-open" });
    assert.deepEqual(await hold.update(ref, COPILOT), { ok: false, code: "sign-in-open" });
    box.answers[HOST.finish] = { ok: false, code: "sign-in-waiting" };
    assert.deepEqual(await hold.finish(ref, null), { ok: false, code: "sign-in-waiting" });
    box.answers[HOST.finish] = { ok: true, sealed: "v1.first" };
    assert.deepEqual(await hold.finish(ref, null), { ok: true });
    assert.deepEqual(await hold.finish(ref, null), { ok: false, code: "sign-in-finished" });
  },

  "asks for the code of a page that gives one": async (state) => {
    const { box, hold } = set(state, { installed: () => "2.1.355" });
    box.version = "2.1.355";
    box.program = "claude-code";
    const opened = await hold.open("claude-code", MEMBER);
    assert.ok(opened.ok);
    const ref = { member: MEMBER, holder: opened.holder };
    assert.deepEqual(await hold.finish(ref, null), { ok: false, code: "code-needed" });
    assert.deepEqual(await hold.finish(ref, "a-code"), { ok: true });
    assert.equal(box.asked.at(-1)?.body.code, "a-code");
  },

  "a sign-in refused, lapsed or cut off is gone": async (state) => {
    const gone = async (change: (at: ReturnType<typeof set>) => void): Promise<string> => {
      const at = set(state);
      const opened = await at.hold.open("copilot", MEMBER);
      assert.ok(opened.ok);
      change(at);
      const finished = await at.hold.finish({ member: MEMBER, holder: opened.holder }, null);
      assert.equal(await stored(state), "[]");
      assert.equal(at.box.machine.running, false);
      return finished.ok ? "signed in" : finished.code;
    };
    assert.equal(
      await gone(({ box }) => (box.answers[HOST.finish] = { ok: false, code: "sign-in-refused" })),
      "sign-in-refused",
    );
    assert.equal(await gone(({ clock }) => (clock.now += programLimits.signInMs)), "sign-in-lapsed");
    assert.equal(await gone(({ box }) => box.break()), "sign-in-lapsed");
  },

  "passes an answer on, and keeps the sealed state to itself": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    box.lines = [{ kind: "text", text: "Hello" }, { kind: "sealed", sealed: "v1.second" }, DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    assert.deepEqual(await linesOf(answer.body), [
      { ok: true, stream: "ndjson", version: COPILOT },
      { kind: "text", text: "Hello" },
      DONE,
    ]);
    assert.equal(box.asked.at(-1)?.body.sealed, "v1.first");
    await idle(hold, ref);
    const again = await hold.ask(ref, ASK);
    assert.ok(again.ok);
    await linesOf(again.body);
    assert.equal(box.asked.at(-1)?.body.sealed, "v1.second");
  },

  "seals under both halves: another holder, or another worker's key, makes another key": async (state) => {
    const { box, hold, ref, deps } = await signedIn(state);
    box.lines = [DONE];
    const keyOf = async (by: Hold, r = ref): Promise<unknown> => {
      const answer = await by.ask(r, ASK);
      assert.ok(answer.ok, JSON.stringify(answer));
      await linesOf(answer.body);
      await idle(by, r);
      return box.asked.filter(({ path }) => path === HOST.ask).at(-1)?.body.key;
    };
    const key = await keyOf(hold);
    assert.equal(box.asked[1]?.body.key, key);
    assert.notEqual(await keyOf(new Hold("sign-in-1", { ...deps, sealKey: `${SEAL_KEY}.` })), key);
    assert.notEqual(await keyOf(new Hold("sign-in-2", deps)), key);
    assert.ok(!(await stored(state)).includes(String(key)));
  },

  "answers one call at a time, and says an answer whose container ended was cut off": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    let go: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      go = resolve;
    });
    box.lines = [{ kind: "text", text: "Hello" }, () => gate];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "busy" });
    assert.deepEqual(await hold.update(ref, COPILOT), { ok: false, code: "busy" });
    const standing = await hold.standing(ref);
    assert.deepEqual(standing, { ok: true, program: "copilot", state: "signed-in", running: COPILOT, answering: true });
    go();
    assert.deepEqual((await linesOf(answer.body)).at(-1), { kind: "failed", code: "cut-off", use: null });
  },

  "a caller who reads nothing holds up neither the sign-in nor what it renewed": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    box.lines = [{ kind: "text", text: "Hello" }, { kind: "sealed", sealed: "v1.renewed" }, DONE];
    const unread = await hold.ask(ref, ASK);
    assert.ok(unread.ok);
    await idle(hold, ref);
    assert.ok((await stored(state)).includes("v1.renewed"));
    const { held, go } = latch();
    box.lines = [() => held, DONE];
    const next = await hold.ask(ref, ASK);
    assert.ok(next.ok);
    // The first caller leaves an answer that is over, which is not to end the second's.
    await unread.body.cancel();
    go();
    assert.deepEqual((await linesOf(next.body)).at(-1), DONE);
    assert.ok(box.asked.every(({ path }) => path !== HOST.stop));
  },

  "a caller who leaves more unread than is held for them ends the answer": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    box.lines = [...new Array(9).fill({ kind: "text", text: "x".repeat(1024 * 1024) }), DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    await idle(hold, ref);
    assert.ok(box.asked.some(({ path }) => path === HOST.stop));
    await assert.rejects(linesOf(answer.body));
  },

  "a line that is not one of the host's ends the answer, and is not kept": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    for (const line of [{ kind: "sealed" }, { kind: "sealed", sealed: 1 }, { kind: "of another build" }, ["text"]]) {
      box.lines = [line, DONE];
      const answer = await hold.ask(ref, ASK);
      assert.ok(answer.ok);
      assert.deepEqual((await linesOf(answer.body)).slice(1), [{ kind: "failed", code: "cut-off", use: null }]);
      await idle(hold, ref);
    }
    assert.ok((await stored(state)).includes("v1.first"));
  },

  "a container that is up and says nothing is given up at its time": async (state) => {
    const { box, hold, ref, limits, runOut } = await signedIn(state);
    const never = new Promise<void>(() => {});
    // In the middle of an answer.
    box.lines = [{ kind: "text", text: "Hello" }, () => never];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    const reader = answer.body.getReader();
    await reader.read();
    await reader.read();
    await until(() => limits.size === 1);
    runOut();
    const last = await reader.read();
    assert.deepEqual(JSON.parse(new TextDecoder().decode(last.value)), {
      kind: "failed",
      code: "time-limit",
      use: null,
    });
    await idle(hold, ref);
    assert.equal(box.machine.running, false);
    // Before an answer begins, and before the host says what it is.
    for (const path of [HOST.ask, HOST.health]) {
      await hold.tick();
      box.holds = { [path]: never };
      const asked = hold.ask(ref, ASK);
      await until(() => limits.size === 1 && box.machine.running);
      let over = false;
      void asked.then(() => {
        over = true;
      });
      await until(() => {
        runOut();
        return over;
      });
      assert.deepEqual(await asked, { ok: false, code: "container-unavailable" });
      assert.equal(box.machine.running, false);
      box.holds = {};
    }
    box.lines = [DONE];
    assert.equal((await hold.ask(ref, ASK)).ok, true);
  },

  "says why an answer or a sign-in's end could not be had, and leaves no container up for good": async (state) => {
    const { box, hold, ref, clock } = await signedIn(state);
    const asleep = async (): Promise<void> => {
      await hold.tick();
      await state.storage.deleteAlarm();
    };
    await asleep();
    box.askStatus = 500;
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "container-unavailable" });
    assert.equal(await state.storage.getAlarm(), clock.now + programLimits.idleMs);
    box.askStatus = 409;
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "busy" });
    box.askStatus = 200;
    await asleep();
    box.next = "0.0.1";
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "version-differs" });
    assert.equal(box.machine.running, false);
    box.next = COPILOT;
    box.refusesToStart = true;
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "container-unavailable" });
    box.refusesToStart = false;
    await state.storage.delete("state");
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "sign-in-unknown" });

    await state.storage.deleteAll();
    const other = set(state);
    const opened = await other.hold.open("copilot", MEMBER);
    assert.ok(opened.ok);
    const its = { member: MEMBER, holder: opened.holder };
    const { held, go } = latch();
    other.box.holds = { [HOST.finish]: held };
    other.box.answers[HOST.finish] = { ok: true };
    const finishing = other.hold.finish(its, null);
    await until(() => other.limits.size === 1);
    assert.deepEqual(await other.hold.finish(its, null), { ok: false, code: "busy" });
    go();
    assert.deepEqual(await finishing, { ok: false, code: "container-unavailable" });
  },

  "an object begun again finds its container, and what an answer renewed that it never heard": async (state) => {
    const { box, ref, deps } = await signedIn(state);
    box.answers[HOST.stop] = { ok: true, sealed: "v1.unheard" };
    const again = new Hold("sign-in-1", deps);
    const standing = await again.standing(ref);
    assert.ok(standing.ok);
    assert.equal(standing.running, COPILOT);
    box.lines = [DONE];
    const answer = await again.ask(ref, ASK);
    assert.ok(answer.ok);
    await linesOf(answer.body);
    assert.equal(box.starts.length, 1);
    assert.equal(box.asked.at(-1)?.body.sealed, "v1.unheard");
    // Nobody asked again, and the container is ended.
    box.answers[HOST.stop] = { ok: true, sealed: "v1.last" };
    await new Hold("sign-in-1", deps).tick();
    assert.equal(box.machine.running, false);
    assert.ok((await stored(state)).includes("v1.last"));
  },

  "after a deployment, a container of the version before is replaced at the next call": async (state) => {
    for (const call of ["ask", "signOut"] as const) {
      const { box, ref, deps } = await signedIn(state);
      box.next = "2.0.0";
      const next = new Hold("sign-in-1", { ...deps, installed: () => "2.0.0" });
      if (call === "ask") {
        box.lines = [DONE];
        const answer = await next.ask(ref, ASK);
        assert.ok(answer.ok, JSON.stringify(answer));
        assert.deepEqual((await linesOf(answer.body))[0], { ok: true, stream: "ndjson", version: "2.0.0" });
      } else assert.deepEqual(await next.signOut(ref), { ok: true, programSignedOut: true });
      assert.equal(box.starts.length, 2);
      await state.storage.deleteAll();
    }
  },

  "a caller who leaves ends the program's work, and what it renewed is still kept": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    let stopped: () => void = () => {};
    const stop = new Promise<void>((resolve) => {
      stopped = resolve;
    });
    Object.defineProperty(box.answers, HOST.stop, {
      get() {
        stopped();
        return { ok: true, sealed: null };
      },
    });
    box.lines = [{ kind: "text", text: "Hello" }, () => stop, { kind: "sealed", sealed: "v1.renewed" }, DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    const reader = answer.body.getReader();
    await reader.read();
    await reader.cancel();
    await stop;
    await idle(hold, ref);
    assert.ok((await stored(state)).includes("v1.renewed"));
  },

  "refuses a prompt over the program's most, and a call with no model where one is needed": async (state) => {
    const { hold, ref } = await signedIn(state);
    const prompt = "é".repeat((rowOf("copilot")?.promptBytes ?? 0) / 2);
    assert.deepEqual(await hold.ask(ref, { ...ASK, prompt: `${prompt}.` }), { ok: false, code: "prompt-too-long" });
    await state.storage.deleteAll();
    const other = set(state);
    other.box.program = "ollama";
    other.box.version = rowOf("ollama")?.version ?? null;
    const opened = await other.hold.open("ollama", MEMBER);
    assert.ok(opened.ok);
    const its = { member: MEMBER, holder: opened.holder };
    await other.hold.finish(its, null);
    assert.deepEqual(await other.hold.ask(its, ASK), { ok: false, code: "model-needed" });
  },

  "moves to the version installed and no other, and keeps the sign-in": async (state) => {
    const { box, hold, ref, deps } = await signedIn(state);
    assert.deepEqual(await hold.update(ref, "9.9.9"), {
      ok: false,
      code: "version-not-installed",
      installed: COPILOT,
    });
    assert.equal(box.starts.length, 1);
    assert.deepEqual(await hold.update(ref, COPILOT), { ok: true, version: COPILOT });
    assert.equal(box.starts.length, 1);
    // The next build of the worker, with another image, finds the old container still up.
    const next = new Hold("sign-in-1", { ...deps, installed: () => "2.0.0" });
    box.next = "2.0.0";
    box.images = { copilot: "image-of-the-next" };
    assert.deepEqual(await next.update(ref, "2.0.0"), { ok: true, version: "2.0.0" });
    assert.equal(box.starts.at(-1)?.image, "image-of-the-next");
    box.lines = [DONE];
    const answer = await next.ask(ref, ASK);
    assert.ok(answer.ok);
    await linesOf(answer.body);
    assert.equal(box.asked.at(-1)?.body.sealed, "v1.first");
  },

  // canon:9wkf8f — The member can disconnect at any time
  "signs out while the program answers, and leaves nothing": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    let stopped: () => void = () => {};
    const stop = new Promise<void>((resolve) => {
      stopped = resolve;
    });
    Object.defineProperty(box.answers, HOST.stop, {
      get() {
        stopped();
        return { ok: true, sealed: null };
      },
    });
    box.lines = [{ kind: "text", text: "Hello" }, () => stop, { kind: "failed", code: "cut-off", use: null }];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    const [, out] = await Promise.all([linesOf(answer.body), hold.signOut(ref)]);
    assert.deepEqual(out, { ok: true, programSignedOut: true });
    assert.equal(await stored(state), "[]");
    assert.equal(await state.storage.getAlarm(), null);
    assert.equal(box.machine.running, false);
    assert.deepEqual(await hold.standing(ref), { ok: false, code: "sign-in-unknown" });
  },

  "while the program signs out nothing else has its container": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    const { held, go } = latch();
    box.holds = { [HOST.signOut]: held };
    const leaving = hold.signOut(ref);
    const again = hold.signOut(ref);
    await until(() => box.asked.at(-1)?.path === HOST.signOut);
    await hold.tick();
    assert.equal(box.machine.running, true);
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "busy" });
    assert.deepEqual(await hold.update(ref, COPILOT), { ok: false, code: "busy" });
    go();
    assert.deepEqual(await leaving, { ok: true, programSignedOut: true });
    assert.deepEqual(await again, { ok: true, programSignedOut: true });
    assert.equal(await state.storage.getAlarm(), null);
  },

  "what a program renews after the sign-in is destroyed is not kept": async (state) => {
    const { box, hold, ref, limits, runOut } = await signedIn(state);
    const { held, go } = latch();
    // The host does not end the answer when it is told to.
    box.holds = { [HOST.stop]: new Promise(() => {}) };
    box.lines = [{ kind: "text", text: "Hello" }, () => held, { kind: "sealed", sealed: "v1.renewed" }, DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    const leaving = hold.signOut(ref);
    let gone = false;
    void leaving.then(() => {
      gone = true;
    });
    // The answer's own limit, the stop's and the sign-out's.
    await until(() => limits.size === 3);
    go();
    await until(async () => gone || (runOut(), false));
    assert.deepEqual(await leaving, { ok: true, programSignedOut: false });
    await linesOf(answer.body);
    await idle(hold, ref);
    assert.equal(await stored(state), "[]");
    assert.equal(await state.storage.getAlarm(), null);
  },

  "destroys the state though the program cannot sign out, or the worker's key is gone": async (state) => {
    for (const change of [
      ({ box }: { box: ReturnType<typeof standInMachine> }) => {
        box.answers[HOST.signOut] = { ok: false };
      },
      ({ box }: { box: ReturnType<typeof standInMachine> }) => {
        box.break();
        box.refusesToStart = true;
      },
    ]) {
      const at = await signedIn(state);
      change(at);
      assert.deepEqual(await at.hold.signOut(at.ref), { ok: true, programSignedOut: false });
      assert.equal(await stored(state), "[]");
    }
    const { deps, ref } = await signedIn(state);
    const keyless = new Hold("sign-in-1", { ...deps, sealKey: null });
    assert.deepEqual(await keyless.ask(ref, ASK), { ok: false, code: "seal-key-missing" });
    assert.deepEqual(await keyless.signOut(ref), { ok: true, programSignedOut: false });
    assert.equal(await stored(state), "[]");
  },

  "ends a container nobody uses and keeps the sign-in; the next answer starts another": async (state) => {
    const { box, hold, ref, clock } = await signedIn(state);
    assert.equal(await state.storage.getAlarm(), clock.now + programLimits.idleMs);
    clock.now += programLimits.idleMs;
    await hold.tick();
    assert.equal(box.machine.running, false);
    const standing = await hold.standing(ref);
    assert.ok(standing.ok && standing.running === null && standing.state === "signed-in");
    box.lines = [DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    await linesOf(answer.body);
    assert.equal(box.starts.length, 2);
  },

  "waits out a sign-in under way, then destroys one nobody finished": async (state) => {
    const { box, hold, clock } = set(state);
    const opened = await hold.open("copilot", MEMBER);
    assert.ok(opened.ok);
    clock.now += programLimits.signInMs - 1;
    await hold.tick();
    assert.equal(box.machine.running, true);
    clock.now += 1;
    await hold.tick();
    assert.equal(box.machine.running, false);
    assert.equal(await stored(state), "[]");
  },

  "the worker checks what it is asked before it reaches an object": async () => {
    const reached: HoldRequest[] = [];
    const deps = {
      build: "b1",
      sealKey: SEAL_KEY,
      installed: (program: string) => (program === "copilot" ? COPILOT : null),
      random: (n: number) => new Uint8Array(n),
      async reach(_signIn: string, asked: HoldRequest) {
        reached.push(asked);
        return Response.json({ ok: true, holder: "h" });
      },
    };
    const send = async (path: string, body: unknown, method = "POST") => {
      const response = await handle(
        deps,
        new Request(`https://w${path}`, method === "GET" ? {} : { method, body: JSON.stringify(body) }),
      );
      return (await response.json()) as Asked;
    };
    assert.deepEqual(await send(PATHS.version, null, "GET"), {
      ok: true,
      worker: "provider-programs",
      build: "b1",
      installed: [{ program: "copilot", version: COPILOT }],
      sealKey: true,
    });
    assert.deepEqual(await send("/nowhere", {}), { ok: false, code: "route-unknown", build: "b1" });
    const signIn = "A".repeat(22);
    const ref = { signIn, member: MEMBER, holder: "h" };
    const ask = { instructions: "", prompt: "p", model: null };
    for (const [path, body] of [
      [PATHS.open, { member: MEMBER }],
      [PATHS.open, { program: "copilot", member: "" }],
      [PATHS.standing, { member: MEMBER, signIn }],
      [PATHS.standing, { member: MEMBER, holder: "h" }],
      [PATHS.finish, { ...ref, code: "two\nlines" }],
      [PATHS.finish, { ...ref, code: "c".repeat(programLimits.codeChars + 1) }],
      [PATHS.standing, { ...ref, member: "m".repeat(programLimits.nameChars + 1) }],
      [PATHS.finish, ref],
      [PATHS.ask, { ...ref, ask: { ...ask, prompt: "" } }],
      [PATHS.ask, { ...ref, ask: { ...ask, model: "--an-option" } }],
      [PATHS.update, ref],
      [PATHS.signOut, []],
    ] as const) {
      assert.deepEqual(
        await send(path, body),
        { ok: false, code: "request-malformed" },
        `${path} ${JSON.stringify(body)}`,
      );
    }
    assert.deepEqual(await send(PATHS.standing, { ...ref, signIn: "../x" }), { ok: false, code: "sign-in-unknown" });
    assert.deepEqual(reached, []);
    assert.deepEqual(await send(PATHS.open, { program: "copilot", member: MEMBER }), { ok: true, holder: "h", signIn });
    await send(PATHS.ask, { ...ref, ask });
    assert.deepEqual(reached.at(-1), { act: "ask", member: MEMBER, holder: "h", ask });
  },

  "the worker runs a program only at the version its row states, or at the one stated where it states none": async (
    _state,
    env,
  ) => {
    const version = async (PROGRAMS: string): Promise<unknown> => {
      const its = { SIGN_INS: env.CASES, SEAL_KEY: "short", PROGRAMS } as unknown as Env;
      const response = await worker.fetch(new Request(`https://w${PATHS.version}`) as never, its);
      const said: unknown = await response.json();
      assert.ok(isFields(said) && said.sealKey === false && said.build === null);
      return said.installed;
    };
    assert.deepEqual(await version(`{"copilot":"${COPILOT}","mmx":"0.0.1","muse":"0.3.0","other":"1"}`), [
      { program: "copilot", version: COPILOT },
      { program: "muse", version: "0.3.0" },
    ]);
    assert.deepEqual(await version("not json"), []);
  },

  "the gate lets a program reach its provider and nothing else": async (_state, env) => {
    const ctx = { props: { program: "copilot" }, waitUntil() {}, passThroughOnException() {} };
    const gate = new Gate(ctx as unknown as ConstructorParameters<typeof Gate>[0], env as unknown as Env);
    for (const url of ["https://example.com/", "http://github.com/login/x", "https://api.github.com/gists"]) {
      assert.equal((await gate.fetch(new Request(url))).status, 403, url);
    }
    const real = globalThis.fetch;
    const sent: { request: Request; init: RequestInit | undefined }[] = [];
    globalThis.fetch = async (request, init) => {
      sent.push({ request: request as Request, init });
      return new Response(null, { status: 302, headers: { location: "https://elsewhere.test/" } });
    };
    try {
      const asked = new Request("https://github.com/login/device/code", { method: "POST", body: "a body" });
      const answered = await gate.fetch(asked);
      // As it came, and its redirect not followed: the program's next request is judged by itself.
      assert.equal(answered.status, 302);
      assert.equal(sent.length, 1);
      assert.equal(sent[0]?.request, asked);
      assert.equal(sent[0]?.init?.redirect, "manual");
    } finally {
      globalThis.fetch = real;
    }
  },

  "the object of a sign-in runs it with its own storage, container and gate, and wakes for its alarm": async (
    state,
  ) => {
    const { box } = set(state);
    const gates: string[] = [];
    // The runtime's own state, given what it has none of here.
    Object.defineProperties(state, {
      container: { value: box.machine },
      exports: {
        value: {
          Gate: ({ props }: { props: { program: string } }) => {
            gates.push(props.program);
            return {};
          },
        },
      },
    });
    const PROGRAMS = JSON.stringify({ copilot: COPILOT });
    const signIn = new SignIn(state, { SEAL_KEY, PROGRAMS } as unknown as Env);
    const ask = async (asked: HoldRequest): Promise<Asked> =>
      (await signIn.fetch(new Request("https://sign-in/", { method: "POST", body: JSON.stringify(asked) }))).json();
    const opened = await ask({ act: "open", program: "copilot", member: MEMBER });
    assert.equal(opened.ok, true);
    assert.deepEqual(gates, ["copilot"]);
    const ref = { member: MEMBER, holder: String(opened.holder) };
    assert.deepEqual(await ask({ act: "finish", ...ref, code: null }), { ok: true });
    await signIn.alarm();
    assert.equal(box.machine.running, false);
    assert.deepEqual(await ask({ act: "standing", ...ref }), {
      ok: true,
      program: "copilot",
      state: "signed-in",
      running: null,
      answering: false,
    });
  },

  "a refusal to answer is a line, as an answer is": async (state) => {
    const { hold } = await signedIn(state);
    const response = await answerOf(hold, { act: "ask", member: "another", holder: "h", ask: ASK });
    assert.deepEqual(await linesOf(response.body as ReadableStream<Uint8Array>), [
      { ok: false, code: "sign-in-unknown" },
    ]);
  },
});
