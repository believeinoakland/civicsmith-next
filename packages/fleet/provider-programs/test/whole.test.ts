import assert from "node:assert/strict";
import { test } from "node:test";
import type { ProgramSignIns } from "@civicsmith/fleet-keyholder";
import {
  type AnswerEvent,
  type ProgramId,
  type ProgramsBinding,
  programCatalog,
  providerPrograms,
  readSignInRef,
} from "../contract.ts";
import { answerOf, handle } from "../src/handler.ts";
import { Hold, type HoldDeps, type Machine } from "../src/hold.ts";
import { HOST_KEY_HEADER } from "../src/wire.ts";
import { rig } from "./rig.ts";

const COPILOT = programCatalog.find((p) => p.program === "copilot")?.program as ProgramId;

/** The client, the worker and the program host of an image, joined as a deployment joins them, but for the platform. */
test("a member signs in, is answered after the container slept, and leaves nothing behind", async () => {
  const at = await rig("copilot");
  const holds = new Map<string, Hold>();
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
  // The files go between the program host and the door of the rig, whatever the worker knows.
  const keyholder: ProgramSignIns = {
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
  const installed = (program: string) => programCatalog.find((p) => p.program === program)?.version ?? null;
  const holdOf = (signIn: string): Hold => {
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
    } as unknown as HoldDeps["storage"];
    const hold =
      holds.get(signIn) ??
      new Hold({
        storage,
        machine,
        door: () => ({}) as ReturnType<HoldDeps["door"]>,
        keyholder,
        installed,
        now: () => Date.now(),
        wait: (ms, over) =>
          new Promise((resolve) => {
            const timer = setTimeout(resolve, ms);
            over?.addEventListener("abort", () => clearTimeout(timer));
          }),
        random,
        later: () => {},
      });
    holds.set(signIn, hold);
    return hold;
  };
  const binding: ProgramsBinding = {
    fetch: (url, init) =>
      handle(
        {
          build: "b",
          keyholder: true,
          installed,
          random,
          reach: (signIn, asked) => answerOf(holdOf(signIn), asked) as Promise<Response>,
        },
        new Request(url, init),
      ),
  };
  try {
    const programs = providerPrograms(binding);
    const opened = await programs.openSignIn({ program: COPILOT, member: "member-1" });
    assert.ok(opened.ok);
    const kept = { signIn: opened.signIn, member: "member-1", holder: opened.holder };
    const ref = readSignInRef(kept) ?? assert.fail("a sign-in opened has its form");
    await at.approve();
    let finished = await programs.finishSignIn(ref);
    while (!finished.ok && finished.code === "sign-in-waiting") {
      finished = await programs.finishSignIn(ref);
    }
    assert.deepEqual(finished, { ok: true });
    await holds.get(opened.signIn)?.tick();
    assert.equal(running, false);

    const answer = await programs.ask({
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

    const again = await programs.ask({ ...ref, ask: { instructions: "", prompt: "Greet me.", model: null } });
    assert.ok(again.ok);
    for await (const _ of again.events);
    assert.deepEqual(
      (await at.calls()).map((c) => c.token),
      ["token-0", "token-1"],
    );

    assert.deepEqual(await programs.signOut(ref), { ok: true, programSignedOut: false });
    assert.equal(stores.get(opened.signIn)?.size, 0);
    assert.deepEqual(ended, [opened.signIn]);
    assert.deepEqual(await programs.standing(ref), { ok: false, code: "sign-in-unknown" });
  } finally {
    await at.close();
  }
});
