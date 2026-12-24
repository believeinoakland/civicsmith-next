import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answerPrograms,
  type ContainerDoor,
  type KeepingCode,
  type Machine,
  programDoor,
  programRun,
  type Refused,
  type SignInId,
  type SignInKeeping,
} from "../../contract.ts";
import { answerOf, type HoldRequest } from "../../src/handler.ts";
import { Hold, type HoldDeps } from "../../src/hold.ts";
import { programLimits, rowOf } from "../../src/programs.ts";
import { HOST, HOST_KEY_HEADER, isFields, PATHS } from "../../src/wire.ts";

const COPILOT = rowOf("copilot")?.version ?? "";
const MEMBER = "member-1";
const SIGN_IN = "sign-in-1" as SignInId;
const GIVE = { action: "https://k.test/give-code", ticket: "t", ticketField: "ticket", givenField: "given" };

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
      [HOST.openKey]: { ok: true },
      [HOST.finish]: { ok: true },
      [HOST.signOut]: { ok: true },
      [HOST.stop]: { ok: true },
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
      async interceptOutboundHttps(host: string) {
        at.intercepted.push(host);
      },
      async interceptOutboundHttp(host: string) {
        at.intercepted.push(host);
      },
      async setInactivityTimeout() {},
      getTcpPort: () =>
        ({
          async fetch(url: string, init?: RequestInit) {
            if (!runs) throw new Error("not running");
            const path = new URL(url).pathname;
            const key = new Headers(init?.headers).get(HOST_KEY_HEADER);
            if (key === null || key !== starts.at(-1)?.env?.HOST_KEY) return new Response("{}", { status: 403 });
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
        }) as ReturnType<Machine["getTcpPort"]>,
    } as Machine,
  };
  return at;
}

/** A keyholder that keeps nothing, and takes down what it was asked. */
interface StandInKeyholder {
  begun: Parameters<SignInKeeping["begin"]>[0][];
  ended: string[];
  codeGiven: boolean;
  filesKept: boolean;
  /** What it answers in place of anything else. */
  down: Refused<KeepingCode> | null;
  signIns: SignInKeeping;
}
function standInKeyholder(): StandInKeyholder {
  const at: StandInKeyholder = {
    begun: [],
    ended: [],
    codeGiven: false,
    filesKept: false,
    down: null,
    signIns: {
      async begin(request) {
        if (at.down !== null) return at.down;
        at.begun.push(request);
        return { ok: true, give: request.code ? GIVE : null };
      },
      async state() {
        if (at.down !== null) return at.down;
        return { ok: true, code: at.codeGiven, files: at.filesKept };
      },
      async end(signIn) {
        if (at.down !== null) return at.down;
        at.ended.push(signIn);
        return { ok: true };
      },
    },
  };
  return at;
}
const DOWN = { ok: false, code: "container-unavailable" } as const;

/** A sign-in's object on this case's own storage, with a clock and a container to hand. */
function set(state: DurableObjectState, change: Partial<HoldDeps> = {}) {
  const box = standInMachine();
  const keyholder = standInKeyholder();
  // Ahead of the runtime's own clock, so that no alarm set by it is due.
  const clock = { now: Date.parse("2050-01-01T00:00:00Z") };
  // A short wait is a pause between two looks. A long one is a limit, and runs out only when the case says so.
  const limits = new Set<() => void>();
  const deps: HoldDeps = {
    storage: state.storage,
    machine: box.machine,
    door: () => ({}) as ContainerDoor,
    keeping: keyholder.signIns,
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
  return { box, keyholder, clock, deps, limits, runOut, hold: new Hold(deps) };
}

/** The same, signed in. */
async function signedIn(state: DurableObjectState) {
  const at = set(state);
  // Waiting is for the container's first word alone in these cases; a step is never let run out.
  const opened = await at.hold.open(SIGN_IN, "copilot", MEMBER);
  assert.ok(opened.ok);
  const ref = { member: MEMBER, holder: opened.holder };
  assert.deepEqual(await at.hold.finish(ref), { ok: true });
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
  "opens a sign-in in a container with no way out but the keyholder's door, and keeps neither the member nor the holder":
    async (state) => {
      const { box, keyholder, hold, clock } = set(state);
      const opened = await hold.open(SIGN_IN, "copilot", MEMBER);
      assert.ok(opened.ok);
      assert.equal(opened.give, null);
      const [begun] = keyholder.begun;
      assert.deepEqual(
        [begun?.signIn, begun?.program, begun?.holder, begun?.code],
        [SIGN_IN, "copilot", opened.holder, false],
      );
      assert.notEqual(begun?.member, MEMBER);
      assert.equal(opened.page, "https://provider.test/device");
      assert.equal(opened.codeToType, "ABCD-1234");
      assert.equal(Date.parse(opened.lapses), clock.now + programLimits.signInMs);
      assert.deepEqual(box.intercepted, [programDoor.host, "*"]);
      assert.equal(box.starts[0]?.enableInternet, false);
      assert.equal(box.starts[0]?.image, "image-of-copilot");
      const { KEYHOLDER_DOOR, HOST_KEY, ...others } = box.starts[0]?.env ?? {};
      assert.equal(KEYHOLDER_DOOR, JSON.stringify(programDoor));
      assert.match(HOST_KEY ?? "", /^[\w-]{43}$/);
      assert.deepEqual(others, {});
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
      const opened = await at.hold.open(SIGN_IN, program, MEMBER);
      assert.equal(at.box.machine.running, false);
      assert.equal(await stored(state), "[]");
      return opened.ok ? "opened" : opened.code;
    };
    assert.equal(await code("nobody's", () => {}), "program-unknown");
    assert.equal(await code("claude-code", () => {}), "program-not-installed");
    assert.equal(await code("grok-build", () => {}), "program-not-installed");
    assert.equal(await code("copilot", () => {}, { door: () => null }), "keyholder-missing");
    const notInstalled = { ok: false, code: "keyholder-missing" } as const;
    assert.equal(await code("copilot", ({ keyholder }) => (keyholder.down = notInstalled)), "keyholder-missing");
    assert.equal(await code("copilot", ({ keyholder }) => (keyholder.down = DOWN)), "container-unavailable");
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
      assert.deepEqual(await hold.finish(other), unknown);
      assert.deepEqual(await hold.update(other, COPILOT), unknown);
      assert.deepEqual(await hold.signOut(other), unknown);
    }
    await state.storage.deleteAll();
    assert.deepEqual(await hold.standing(ref), unknown);
  },

  "waits for the member, needs the code where the page gives one, and finishes once": async (state) => {
    const { box, hold } = set(state);
    const opened = await hold.open(SIGN_IN, "copilot", MEMBER);
    assert.ok(opened.ok);
    const ref = { member: MEMBER, holder: opened.holder };
    assert.deepEqual(await hold.ask(ref, ASK), { ok: false, code: "sign-in-open" });
    assert.deepEqual(await hold.update(ref, COPILOT), { ok: false, code: "sign-in-open" });
    box.answers[HOST.finish] = { ok: false, code: "sign-in-waiting" };
    assert.deepEqual(await hold.finish(ref), { ok: false, code: "sign-in-waiting" });
    box.answers[HOST.finish] = { ok: true };
    assert.deepEqual(await hold.finish(ref), { ok: true });
    assert.deepEqual(await hold.finish(ref), { ok: false, code: "sign-in-finished" });
  },

  "asks for the code of a page that gives one": async (state) => {
    const { box, keyholder, hold } = set(state, { installed: () => "2.1.355" });
    box.version = "2.1.355";
    box.program = "claude-code";
    const opened = await hold.open(SIGN_IN, "claude-code", MEMBER);
    assert.ok(opened.ok);
    const ref = { member: MEMBER, holder: opened.holder };
    assert.deepEqual(opened.give, GIVE);
    assert.deepEqual(await hold.finish(ref), { ok: false, code: "code-needed" });
    keyholder.down = DOWN;
    assert.deepEqual(await hold.finish(ref), { ok: false, code: "container-unavailable" });
    keyholder.down = null;
    keyholder.codeGiven = true;
    box.answers[HOST.finish] = { ok: false, code: "sign-in-waiting" };
    assert.deepEqual(await hold.finish(ref), { ok: false, code: "sign-in-waiting" });
    // The program took it: the keyholder has it no more.
    keyholder.codeGiven = false;
    box.answers[HOST.finish] = { ok: true };
    assert.deepEqual(await hold.finish(ref), { ok: true });
    assert.deepEqual(box.asked.at(-1)?.body, {
      signIn: SIGN_IN,
      member: keyholder.begun[0]?.member,
      holder: opened.holder,
    });
  },

  "gives the form for an address too, where the page sends the member's browser on to one": async (state) => {
    const { box, hold } = set(state, { installed: () => "0.3.0-rc.4" });
    box.images = { "deepseek-harness": "image" };
    box.version = "0.3.0-rc.4";
    box.program = "deepseek-harness";
    const opened = await hold.open(SIGN_IN, "deepseek-harness", MEMBER);
    assert.ok(opened.ok);
    assert.deepEqual(opened.give, GIVE);
    const finished = await hold.finish({ member: MEMBER, holder: opened.holder });
    assert.deepEqual(finished, { ok: false, code: "code-needed" });
  },

  // canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
  "takes a key by the form in place of a sign-in, and has no program sign out of it": async (state) => {
    const { box, keyholder, clock, hold } = set(state, { installed: () => "26.12.2" });
    box.images = { junie: "image" };
    box.version = "26.12.2";
    box.program = "junie";
    const opened = await hold.openKey(SIGN_IN, "junie", MEMBER);
    assert.ok(opened.ok);
    assert.deepEqual(opened.give, GIVE);
    assert.equal(Date.parse(opened.lapses), clock.now + programLimits.signInMs);
    assert.equal(keyholder.begun[0]?.code, true);
    const ref = { member: MEMBER, holder: opened.holder };
    assert.deepEqual(await hold.finish(ref), { ok: false, code: "code-needed" });
    keyholder.codeGiven = true;
    assert.deepEqual(await hold.finish(ref), { ok: true });
    box.lines = [DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    assert.deepEqual((await linesOf(answer.body)).at(-1), DONE);
    assert.deepEqual(await hold.signOut(ref), { ok: true, programSignedOut: false });
    assert.deepEqual(
      box.asked.map(({ path }) => path),
      [HOST.openKey, HOST.finish, HOST.ask],
    );
    assert.deepEqual(keyholder.ended, [SIGN_IN]);
    assert.equal(await stored(state), "[]");
  },

  "a program is opened only in a way it connects by": async (state) => {
    const { box, keyholder, hold } = set(state);
    const other = { ok: false, code: "way-not-offered" };
    assert.deepEqual(await hold.open(SIGN_IN, "junie", MEMBER), other);
    assert.deepEqual(await hold.openKey(SIGN_IN, "copilot", MEMBER), other);
    assert.deepEqual(await hold.openKey(SIGN_IN, "nobody's", MEMBER), { ok: false, code: "program-unknown" });
    assert.deepEqual([box.starts, keyholder.begun], [[], []]);
  },

  "a sign-in refused, lapsed or cut off is gone": async (state) => {
    const gone = async (change: (at: ReturnType<typeof set>) => void): Promise<string> => {
      const at = set(state);
      const opened = await at.hold.open(SIGN_IN, "copilot", MEMBER);
      assert.ok(opened.ok);
      change(at);
      const finished = await at.hold.finish({ member: MEMBER, holder: opened.holder });
      assert.equal(await stored(state), "[]");
      assert.equal(at.box.machine.running, false);
      assert.deepEqual(at.keyholder.ended, [SIGN_IN]);
      return finished.ok ? "signed in" : finished.code;
    };
    assert.equal(
      await gone(({ box }) => (box.answers[HOST.finish] = { ok: false, code: "sign-in-refused" })),
      "sign-in-refused",
    );
    assert.equal(await gone(({ clock }) => (clock.now += programLimits.signInMs)), "sign-in-lapsed");
    assert.equal(await gone(({ box }) => box.break()), "sign-in-lapsed");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a sign-in that ended well and was not heard of here stands, by the files the keyholder has": async (state) => {
    const begin = async () => {
      await state.storage.deleteAll();
      const at = set(state);
      const opened = await at.hold.open(SIGN_IN, "copilot", MEMBER);
      assert.ok(opened.ok);
      return { ...at, ref: { member: MEMBER, holder: opened.holder } };
    };
    type Begun = Awaited<ReturnType<typeof begin>>;
    const cases: Readonly<Record<string, (at: Begun) => void>> = {
      "the host gave its end to nobody": ({ box }) => {
        box.answers[HOST.finish] = { ok: false, code: "sign-in-lapsed" };
      },
      "its container ended": ({ box }) => box.break(),
      "its time is over": ({ clock }) => {
        clock.now += programLimits.signInMs;
      },
    };
    for (const [name, change] of Object.entries(cases)) {
      const at = await begin();
      change(at);
      // While the keyholder does not say, nothing is destroyed.
      at.keyholder.down = DOWN;
      assert.deepEqual(await at.hold.finish(at.ref), { ok: false, code: "container-unavailable" }, name);
      if (name === "its time is over") {
        await at.hold.tick();
        assert.equal(at.box.machine.running, false);
        assert.equal(await state.storage.getAlarm(), at.clock.now + 60_000);
      }
      at.keyholder.down = null;
      at.keyholder.filesKept = true;
      assert.deepEqual(await new Hold(at.deps).finish(at.ref), { ok: true }, name);
      assert.deepEqual(at.keyholder.ended, [], name);
    }

    // The step ran out here while the host was still at it.
    const slow = await begin();
    const { held, go } = latch();
    slow.box.holds = { [HOST.finish]: held };
    const finishing = slow.hold.finish(slow.ref);
    await until(() => slow.limits.size === 1);
    slow.runOut();
    assert.deepEqual(await finishing, { ok: false, code: "container-unavailable" });
    go();
    slow.box.answers[HOST.finish] = { ok: false, code: "sign-in-lapsed" };
    slow.keyholder.filesKept = true;
    assert.deepEqual(await slow.hold.finish(slow.ref), { ok: true });

    // Nobody asked again before its time was over.
    const left = await begin();
    left.keyholder.filesKept = true;
    left.clock.now += programLimits.signInMs;
    await left.hold.tick();
    assert.deepEqual(left.keyholder.ended, []);
    const standing = await left.hold.standing(left.ref);
    assert.equal(standing.ok && standing.state, "signed-in");
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "passes an answer on, and gives its container only what names the sign-in to the keyholder": async (state) => {
    const { box, keyholder, hold, ref } = await signedIn(state);
    box.lines = [{ kind: "text", text: "Hello" }, DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    assert.deepEqual(await linesOf(answer.body), [
      { ok: true, stream: "ndjson", version: COPILOT },
      { kind: "text", text: "Hello" },
      DONE,
    ]);
    assert.deepEqual(box.asked.at(-1)?.body, {
      signIn: SIGN_IN,
      member: keyholder.begun[0]?.member,
      holder: ref.holder,
      ask: ASK,
      answerMs: programLimits.answerMs,
      silenceMs: programLimits.silenceMs,
    });
    assert.ok(!(await stored(state)).includes(ref.holder));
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

  "a caller who reads nothing does not hold up the sign-in": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    box.lines = [{ kind: "text", text: "Hello" }, DONE];
    const unread = await hold.ask(ref, ASK);
    assert.ok(unread.ok);
    await idle(hold, ref);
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

  "a line that is not one of the host's ends the answer": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    for (const line of [{ kind: "text" }, { kind: "of another build" }, ["text"]]) {
      box.lines = [line, DONE];
      const answer = await hold.ask(ref, ASK);
      assert.ok(answer.ok);
      assert.deepEqual((await linesOf(answer.body)).slice(1), [{ kind: "failed", code: "cut-off", use: null }]);
      await idle(hold, ref);
    }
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

    await state.storage.deleteAll();
    const other = set(state);
    const opened = await other.hold.open(SIGN_IN, "copilot", MEMBER);
    assert.ok(opened.ok);
    const its = { member: MEMBER, holder: opened.holder };
    const { held, go } = latch();
    other.box.holds = { [HOST.finish]: held };
    other.box.answers[HOST.finish] = { ok: "yes" };
    const finishing = other.hold.finish(its);
    await until(() => other.limits.size === 1);
    assert.deepEqual(await other.hold.finish(its), { ok: false, code: "busy" });
    go();
    assert.deepEqual(await finishing, { ok: false, code: "container-unavailable" });
  },

  "an object begun again finds its container, and ends what it does not know to be under way": async (state) => {
    const { box, ref, deps } = await signedIn(state);
    const again = new Hold(deps);
    const standing = await again.standing(ref);
    assert.ok(standing.ok);
    assert.equal(standing.running, COPILOT);
    box.lines = [DONE];
    const answer = await again.ask(ref, ASK);
    assert.ok(answer.ok);
    await linesOf(answer.body);
    assert.equal(box.starts.length, 1);
    assert.deepEqual(
      box.asked.slice(-2).map(({ path }) => path),
      [HOST.stop, HOST.ask],
    );
    // Nobody asked again, and the container is ended.
    await new Hold(deps).tick();
    assert.equal(box.machine.running, false);
    assert.equal(box.asked.at(-1)?.path, HOST.stop);
  },

  "after a deployment, a container of the version before is replaced at the next call": async (state) => {
    for (const call of ["ask", "signOut"] as const) {
      const { box, ref, deps } = await signedIn(state);
      box.next = "2.0.0";
      const next = new Hold({ ...deps, installed: () => "2.0.0" });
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

  "a caller who leaves ends the program's work": async (state) => {
    const { box, hold, ref } = await signedIn(state);
    let stopped: () => void = () => {};
    const stop = new Promise<void>((resolve) => {
      stopped = resolve;
    });
    Object.defineProperty(box.answers, HOST.stop, {
      get() {
        stopped();
        return { ok: true };
      },
    });
    box.lines = [{ kind: "text", text: "Hello" }, () => stop, DONE];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    const reader = answer.body.getReader();
    await reader.read();
    await reader.cancel();
    await stop;
    await idle(hold, ref);
    assert.equal(box.machine.running, true);
  },

  "refuses a prompt over the program's most, and a call with no model where one is needed, or one where none is taken":
    async (state) => {
      const { hold, ref } = await signedIn(state);
      const prompt = "é".repeat((rowOf("copilot")?.promptBytes ?? 0) / 2);
      assert.deepEqual(await hold.ask(ref, { ...ASK, prompt: `${prompt}.` }), { ok: false, code: "prompt-too-long" });
      await state.storage.deleteAll();
      const unnamed = set(state, { installed: () => "4.2.0" });
      unnamed.box.program = "zcode";
      unnamed.box.version = "4.2.0";
      unnamed.box.images = { zcode: "image-of-zcode" };
      const begun = await unnamed.hold.open(SIGN_IN, "zcode", MEMBER);
      assert.ok(begun.ok);
      const theirs = { member: MEMBER, holder: begun.holder };
      assert.deepEqual(await unnamed.hold.finish(theirs), { ok: true });
      assert.deepEqual(await unnamed.hold.ask(theirs, { ...ASK, model: "a-model" }), {
        ok: false,
        code: "model-not-taken",
      });
      await state.storage.deleteAll();
      const other = set(state);
      other.box.program = "ollama";
      other.box.version = rowOf("ollama")?.version ?? null;
      const opened = await other.hold.open(SIGN_IN, "ollama", MEMBER);
      assert.ok(opened.ok);
      const its = { member: MEMBER, holder: opened.holder };
      await other.hold.finish(its);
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
    // The next build of the keyholder, with another image, finds the old container still up.
    const next = new Hold({ ...deps, installed: () => "2.0.0" });
    box.next = "2.0.0";
    box.images = { copilot: "image-of-the-next" };
    assert.deepEqual(await next.update(ref, "2.0.0"), { ok: true, version: "2.0.0" });
    assert.equal(box.starts.at(-1)?.image, "image-of-the-next");
    box.lines = [DONE];
    const answer = await next.ask(ref, ASK);
    assert.ok(answer.ok);
    await linesOf(answer.body);
    assert.equal(box.asked.at(-1)?.body.holder, ref.holder);
  },

  // canon:9wkf8f — The member can disconnect at any time
  "signs out while the program answers, and leaves nothing": async (state) => {
    const { box, keyholder, hold, ref } = await signedIn(state);
    let stopped: () => void = () => {};
    const stop = new Promise<void>((resolve) => {
      stopped = resolve;
    });
    Object.defineProperty(box.answers, HOST.stop, {
      get() {
        stopped();
        return { ok: true };
      },
    });
    box.lines = [{ kind: "text", text: "Hello" }, () => stop, { kind: "failed", code: "cut-off", use: null }];
    const answer = await hold.ask(ref, ASK);
    assert.ok(answer.ok);
    const [, out] = await Promise.all([linesOf(answer.body), hold.signOut(ref)]);
    assert.deepEqual(out, { ok: true, programSignedOut: true });
    assert.deepEqual(keyholder.ended, [SIGN_IN]);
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

  "an answer that goes on after the sign-in is destroyed leaves nothing": async (state) => {
    const { box, hold, ref, limits, runOut } = await signedIn(state);
    const { held, go } = latch();
    // The host does not end the answer when it is told to.
    box.holds = { [HOST.stop]: new Promise(() => {}) };
    box.lines = [{ kind: "text", text: "Hello" }, () => held, DONE];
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

  "destroys the sign-in though the program cannot sign out, or its door is gone": async (state) => {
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
    const doorless = new Hold({ ...deps, door: () => null });
    assert.deepEqual(await doorless.ask(ref, ASK), { ok: false, code: "keyholder-missing" });
    assert.deepEqual(await doorless.signOut(ref), { ok: true, programSignedOut: false });
    assert.equal(await stored(state), "[]");
  },

  // canon:szpcqh — A member is never deleted
  "a sign-in whose holder is gone is ended by its name and its member's, an answer under way with it": async (
    state,
  ) => {
    const { box, keyholder, hold, ref } = await signedIn(state);
    assert.deepEqual(await hold.forget("member-2"), { ok: false, code: "sign-in-unknown" });
    const asked = box.asked.length;
    assert.deepEqual(await hold.forget(ref.member), { ok: true });
    // The program is never shown the sign-in, which nothing here could open.
    assert.equal(box.asked.length, asked);
    assert.deepEqual([box.machine.running, keyholder.ended], [false, [SIGN_IN]]);
    assert.equal(await stored(state), "[]");
    assert.deepEqual(await hold.forget(ref.member), { ok: false, code: "sign-in-unknown" });

    const other = await signedIn(state);
    const { held, go } = latch();
    other.box.holds = { [HOST.ask]: held };
    const answer = other.hold.ask(other.ref, ASK);
    await until(() => other.box.asked.at(-1)?.path === HOST.ask);
    assert.deepEqual(await other.hold.forget(other.ref.member), { ok: true });
    go();
    const given = await answer;
    if (given.ok) await linesOf(given.body);
    assert.deepEqual([other.box.machine.running, await stored(state)], [false, "[]"]);
  },

  // canon:9wkf8f — The member can disconnect at any time
  "asks a keyholder that did not answer again until what it keeps of an ended sign-in is erased": async (state) => {
    const { box, keyholder, hold, ref, deps, clock } = await signedIn(state);
    keyholder.down = DOWN;
    assert.deepEqual(await hold.signOut(ref), { ok: true, programSignedOut: true });
    assert.equal(box.machine.running, false);
    assert.deepEqual(await hold.standing(ref), { ok: false, code: "sign-in-unknown" });
    assert.ok(!(await stored(state)).includes("holder"));
    assert.equal(await state.storage.getAlarm(), clock.now + 60_000);
    const again = new Hold(deps);
    clock.now += 60_000;
    await again.tick();
    assert.equal(await state.storage.getAlarm(), clock.now + 60 * 60_000);
    keyholder.down = null;
    await again.tick();
    assert.deepEqual(keyholder.ended, [SIGN_IN]);
    assert.equal(await stored(state), "[]");
    assert.equal(await state.storage.getAlarm(), null);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an alarm that fires while a sign-in is erased leaves another, should the object stop before that is done": async (
    state,
  ) => {
    const at = await signedIn(state);
    const { held, go } = latch();
    let asked = false;
    const { signIns } = at.keyholder;
    const slow: SignInKeeping = {
      ...signIns,
      async end(signIn) {
        asked = true;
        await held;
        return signIns.end(signIn);
      },
    };
    const hold = new Hold({ ...at.deps, keeping: slow });
    const leaving = hold.signOut(at.ref);
    await until(() => asked);
    // The runtime takes an alarm away as it fires.
    await state.storage.deleteAlarm();
    await hold.tick();
    assert.equal(await state.storage.getAlarm(), at.clock.now + 60_000);
    go();
    assert.deepEqual(await leaving, { ok: true, programSignedOut: true });
    assert.equal(await state.storage.getAlarm(), null);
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
    const opened = await hold.open(SIGN_IN, "copilot", MEMBER);
    assert.ok(opened.ok);
    clock.now += programLimits.signInMs - 1;
    await hold.tick();
    assert.equal(box.machine.running, true);
    clock.now += 1;
    await hold.tick();
    assert.equal(box.machine.running, false);
    assert.equal(await stored(state), "[]");
  },

  "what is asked is checked before it reaches an object": async () => {
    const reached: HoldRequest[] = [];
    const deps = {
      build: "b1",
      whole: async () => true,
      programs: JSON.stringify({ copilot: COPILOT }),
      random: (n: number) => new Uint8Array(n),
      async reach(_signIn: string, request: Request) {
        reached.push(await request.json());
        return Response.json({ ok: true, holder: "h" });
      },
    };
    const send = async (
      path: string,
      body: unknown,
      method = "POST",
      at: Parameters<typeof answerPrograms>[0] = deps,
    ) => {
      const response = await answerPrograms(
        at,
        new Request(`https://w${path}`, method === "GET" ? {} : { method, body: JSON.stringify(body) }),
      );
      return (await response.json()) as Asked;
    };
    assert.deepEqual(await send(PATHS.version, null, "GET"), {
      ok: true,
      worker: "provider-programs",
      build: "b1",
      installed: [{ program: "copilot", version: COPILOT }],
      keyholder: true,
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
      [PATHS.standing, { ...ref, member: "m".repeat(programLimits.nameChars + 1) }],
      [PATHS.finish, { signIn, member: MEMBER }],
      [PATHS.ask, { ...ref, ask: { ...ask, prompt: "" } }],
      [PATHS.ask, { ...ref, ask: { ...ask, model: "--an-option" } }],
      [PATHS.update, ref],
      [PATHS.signOut, []],
      [PATHS.forget, { signIn }],
    ] as const) {
      assert.deepEqual(
        await send(path, body),
        { ok: false, code: "request-malformed" },
        `${path} ${JSON.stringify(body)}`,
      );
    }
    assert.deepEqual(await send(PATHS.standing, { ...ref, signIn: "../x" }), { ok: false, code: "sign-in-unknown" });
    // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
    assert.deepEqual(await send(PATHS.finish, { ...ref, code: "a-code" }), { ok: false, code: "code-by-form" });
    const bare = { ...deps, whole: async () => false, reach: null };
    for (const [path, body] of [
      [PATHS.open, { program: "copilot", member: MEMBER }],
      [PATHS.standing, ref],
    ] as const)
      assert.deepEqual(await send(path, body, "POST", bare), { ok: false, code: "keyholder-missing" });
    assert.deepEqual(reached, []);
    assert.deepEqual(await send(PATHS.open, { program: "copilot", member: MEMBER }), { ok: true, holder: "h", signIn });
    assert.deepEqual(reached, [{ act: "open", signIn, program: "copilot", member: MEMBER }]);
    await send(PATHS.openKey, { program: "junie", member: MEMBER });
    assert.deepEqual(reached.at(-1), { act: "open-key", signIn, program: "junie", member: MEMBER });
    await send(PATHS.finish, ref);
    assert.deepEqual(reached.at(-1), { act: "finish", member: MEMBER, holder: "h" });
    await send(PATHS.ask, { ...ref, ask });
    assert.deepEqual(reached.at(-1), { act: "ask", member: MEMBER, holder: "h", ask });
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "an object that was given no container refuses with a code, and still ends and forgets a sign-in": async (state) => {
    const missing = { ok: false, code: "keyholder-missing" } as const;
    const { ref, keyholder, deps } = await signedIn(state);
    const bare = new Hold({ ...deps, machine: undefined });
    assert.deepEqual(await bare.open(SIGN_IN, "copilot", MEMBER), missing);
    assert.deepEqual(await bare.finish(ref), missing);
    assert.deepEqual(await bare.ask(ref, ASK), missing);
    assert.deepEqual(await bare.update(ref, COPILOT), missing);
    const standing = await bare.standing(ref);
    assert.ok(standing.ok && standing.running === null);
    await bare.tick();
    assert.deepEqual(await bare.signOut(ref), { ok: true, programSignedOut: false });
    assert.deepEqual(keyholder.ended, [SIGN_IN]);
    assert.equal(await stored(state), "[]");
  },

  "a program runs only at the version its row states, or at the one stated where it states none": async () => {
    const version = async (programs: string | undefined, whole: boolean): Promise<unknown> => {
      const deps = {
        build: null,
        whole: async () => whole,
        programs,
        random: (n: number) => new Uint8Array(n),
        reach: null,
      };
      const said: unknown = await (await answerPrograms(deps, new Request(`https://w${PATHS.version}`))).json();
      assert.ok(isFields(said) && said.keyholder === whole && said.build === null);
      return said.installed;
    };
    const programs = `{"copilot":"${COPILOT}","mmx":"0.0.1","muse":"0.3.0","other":"1"}`;
    const two = [
      { program: "copilot", version: COPILOT },
      { program: "muse", version: "0.3.0" },
    ];
    assert.deepEqual(await version(programs, true), two);
    assert.deepEqual(await version(programs, false), two);
    // An installation that names no program offers none.
    assert.deepEqual(await version(undefined, true), []);
    assert.deepEqual(await version("not json", true), []);
  },

  "the object of a sign-in answers what the door sends it, and wakes for its alarm": async (state) => {
    const { box, keyholder, deps } = set(state);
    const run = () => programRun({ ...deps, programs: JSON.stringify({ copilot: COPILOT }) });
    let its = run();
    const door = async (path: string, body: object): Promise<Asked> => {
      const reach = (_signIn: string, request: Request) => its.fetch(request);
      const to = { build: null, whole: async () => true, programs: undefined, random: deps.random, reach };
      const asked = new Request(`https://w${path}`, { method: "POST", body: JSON.stringify(body) });
      return (await answerPrograms(to, asked)).json();
    };
    const opened = await door(PATHS.open, { program: "copilot", member: MEMBER });
    assert.equal(opened.ok, true);
    assert.equal(keyholder.begun[0]?.signIn, opened.signIn);
    const ref = { signIn: opened.signIn, member: MEMBER, holder: opened.holder };
    // Another instance of the object finds the container up, with the sign-in in it, and has it stay.
    const stays: number[] = [];
    box.machine.setInactivityTimeout = async (ms) => void stays.push(ms);
    its = run();
    assert.deepEqual(stays, [programLimits.idleMs]);
    assert.deepEqual(await door(PATHS.finish, ref), { ok: true });
    await its.alarm();
    assert.equal(box.machine.running, false);
    run();
    assert.equal(stays.length, 1);
    assert.deepEqual(await door(PATHS.standing, ref), {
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
