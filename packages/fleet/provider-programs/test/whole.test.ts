import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type AnswerEvent,
  answerPrograms,
  type ContainerDoor,
  type Machine,
  type ProgramId,
  type ProgramRun,
  type ProgramsBinding,
  programCatalog,
  programRun,
  providerPrograms,
  type RunStorage,
  readSignInRef,
  type SignInKeeping,
} from "../contract.ts";
import { HOST_KEY_HEADER } from "../src/wire.ts";
import { rig } from "./rig.ts";

const COPILOT = programCatalog.find((p) => p.program === "copilot")?.program as ProgramId;

/** The client, what the keyholder runs and the program host of an image, joined as the keyholder joins them, but for the
 *  platform. */
test("a member signs in, is answered after the container slept, and leaves nothing behind", async () => {
  const at = await rig("copilot");
  const runs = new Map<string, ProgramRun>();
  const stores = new Map<string, Map<string, unknown>>();
  let running = false;
  let starts = 0;
  let key: string | undefined;
  const machine = {
    get running() {
      return running;
    },
    images: { copilot: "image" },
    start({ env }: { readonly env: Readonly<Record<string, string>> }) {
      key = env.HOST_KEY;
      running = true;
      starts++;
    },
    monitor: () => new Promise<void>(() => {}),
    async destroy() {
      running = false;
    },
    async interceptOutboundHttp() {},
    async interceptOutboundHttps() {},
    async setInactivityTimeout() {},
    getTcpPort: () => ({
      fetch(url: string, init?: RequestInit) {
        // The rig's host was started once, with a key of its own.
        assert.equal(new Headers(init?.headers).get(HOST_KEY_HEADER), key);
        return fetch(at.url + new URL(url).pathname, { ...init, headers: at.headers });
      },
    }),
  } as unknown as Machine;
  const random = (n: number): Uint8Array => crypto.getRandomValues(new Uint8Array(n));
  const ended: string[] = [];
  // The files go between the program host and the door of the rig, whatever the object knows.
  const keeping: SignInKeeping = {
    async begin(request) {
      at.door.begin(request);
      return { ok: true, give: null };
    },
    state: async () => ({ ok: true, code: false, files: at.door.times > 0 }),
    async end(signIn) {
      ended.push(signIn);
      return { ok: true };
    },
  };
  const programs = JSON.stringify({ copilot: programCatalog.find((p) => p.program === COPILOT)?.version });
  const runOf = (signIn: string): ProgramRun => {
    const store = stores.get(signIn) ?? new Map<string, unknown>();
    stores.set(signIn, store);
    const storage = {
      get: async (key: string) => store.get(key),
      async put(key: string | object, value?: unknown) {
        for (const [k, v] of typeof key === "string" ? [[key, value] as const] : Object.entries(key)) store.set(k, v);
      },
      delete: async (key: string) => store.delete(key),
      setAlarm: async () => {},
      deleteAlarm: async () => {},
      deleteAll: async () => store.clear(),
    } as unknown as RunStorage;
    const run =
      runs.get(signIn) ??
      programRun({
        storage,
        machine,
        door: () => ({}) as ContainerDoor,
        keeping,
        programs,
        now: () => Date.now(),
        wait: (ms, over) =>
          new Promise((resolve) => {
            const timer = setTimeout(resolve, ms);
            over?.addEventListener("abort", () => clearTimeout(timer));
          }),
        random,
        later: () => {},
      });
    runs.set(signIn, run);
    return run;
  };
  const binding: ProgramsBinding = {
    fetch: (url, init) =>
      answerPrograms(
        {
          build: "b",
          whole: async () => true,
          programs,
          random,
          reach: (signIn, request) => runOf(signIn).fetch(request),
        },
        new Request(url, init),
      ),
  };
  try {
    const client = providerPrograms(binding);
    const opened = await client.openSignIn({ program: COPILOT, member: "member-1" });
    assert.ok(opened.ok);
    const kept = { signIn: opened.signIn, member: "member-1", holder: opened.holder };
    const ref = readSignInRef(kept) ?? assert.fail("a sign-in opened has its form");
    await at.approve();
    let finished = await client.finishSignIn(ref);
    while (!finished.ok && finished.code === "sign-in-waiting") {
      finished = await client.finishSignIn(ref);
    }
    assert.deepEqual(finished, { ok: true });
    await runs.get(opened.signIn)?.alarm();
    assert.equal(running, false);

    const answer = await client.ask({
      ...ref,
      ask: { instructions: "Be kind.", prompt: "RENEW. Greet me.", model: null },
    });
    assert.ok(answer.ok);
    const events: AnswerEvent[] = [];
    for await (const event of answer.events) events.push(event);
    assert.deepEqual(events, [
      { kind: "text", text: "Hello" },
      { kind: "text", text: " there" },
      { kind: "done", whole: null, use: { input: 11, cached: 2, output: 5 } },
    ]);
    assert.equal(starts, 2);
    const store = JSON.stringify([...(stores.get(opened.signIn)?.entries() ?? [])]);
    assert.ok(!/token-|member-1|Greet me|Hello/.test(store) && !store.includes(opened.holder));

    const again = await client.ask({ ...ref, ask: { instructions: "", prompt: "Greet me.", model: null } });
    assert.ok(again.ok);
    for await (const _ of again.events);
    assert.deepEqual(
      (await at.calls()).map((c) => c.token),
      ["token-0", "token-1"],
    );

    assert.deepEqual(await client.signOut(ref), { ok: true, programSignedOut: false });
    assert.equal(stores.get(opened.signIn)?.size, 0);
    assert.deepEqual(ended, [opened.signIn]);
    assert.deepEqual(await client.standing(ref), { ok: false, code: "sign-in-unknown" });
  } finally {
    await at.close();
  }
});
