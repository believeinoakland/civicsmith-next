import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { aiTester, type TestAsked } from "../contract.ts";
import { answerFor, handle } from "../src/handler.ts";
import { Holder } from "../src/holder.ts";
import { type Image, startImage } from "./image.ts";
import { FORM, keyholderOf } from "./keyholder.ts";
import { provider } from "./provider.ts";
import { asked, small } from "./world.ts";

/** The contract's client over the Worker's code, with the image's program as the container. */
function testerOver(image: Image) {
  // The image's calls go straight to the stand-in AI, as if the key had been added on their way.
  const keys = keyholderOf(async () => new Response());
  const kept = new Map<string, unknown>();
  let runs = true;
  const holder = new Holder({
    storage: {
      get: async (key: string) => kept.get(key),
      put: async (all: Record<string, unknown>) =>
        void Object.entries(all).forEach(([key, value]) => kept.set(key, value)),
      delete: async (keys: string[]) => keys.filter((key) => kept.delete(key)).length,
    } as never,
    machine: {
      running: () => runs,
      allow: async () => {},
      ask: (path, init) => fetch(`${image.address}${path}`, init),
      destroy: async () => {
        runs = false;
        image.program.kill("SIGKILL");
      },
    },
    keys: keys.tester,
    now: () => Date.now(),
    limit: (ms) => AbortSignal.timeout(ms),
    tendIn: async () => {},
  });
  const settings = {
    test: () => ({ fetch: (request: Request) => answerFor(holder, request) }),
    hasKeyholder: true,
    service: undefined,
    resultsKey: undefined,
    build: undefined,
  };
  return aiTester({ fetch: (url, init) => handle(settings, new Request(url, init)) }, keys.main);
}

async function finished(tester: ReturnType<typeof testerOver>) {
  for (;;) {
    const state = await tester.read("AITEST-1");
    if (state?.state !== "running") return state;
    await pause(20);
  }
}
const given: TestAsked = { ...asked("openai-responses"), own: small() };

test("the image is sent every file its Dockerfile copies", () => {
  const read = (name: string) => readFileSync(new URL(`../container/${name}`, import.meta.url), "utf8").split("\n");
  const copied = read("Dockerfile").flatMap((line) => (line.startsWith("COPY ") ? line.split(" ").slice(1, -1) : []));
  const sent = read("Dockerfile.dockerignore").flatMap((line) => (line.startsWith("!") ? [line.slice(1)] : []));
  assert.deepEqual(sent, copied);
});

// canon:sppjdb — The nine fleet members: what each does, what it reads, and how it runs
test("the image runs a test from its start to what it found, and its log holds nothing of it", async (t) => {
  const ai = provider("openai-responses");
  const image = await startImage(ai, 1000);
  t.after(() => image.stop());
  const refused = await fetch(`${image.address}/start`, { method: "POST", body: "{}" });
  assert.equal(refused.status, 400);
  const tester = testerOver(image);
  assert.deepEqual(await tester.start(given), { ok: true, value: FORM });
  const ended = once(image.program, "exit");
  const state = await finished(tester);
  assert.ok(state?.state === "found", JSON.stringify(state));
  assert.deepEqual([state.found.holds?.image, state.found.measure.parts.case_account?.unfinished], ["image-7", 0]);
  await ended;
  assert.match(image.log(), /^\{"code":"listening","port":\d+\}\n$/);
});

test("the image waits for an answer's head longer than Node's own fetch does", async (t) => {
  const ai = provider("openai-chat", async (_, call) => {
    if (call === 1) await pause(2500);
    return { text: "{}" };
  });
  const image = await startImage(ai, 1000, 500);
  t.after(() => image.stop());
  const tester = testerOver(image);
  await tester.start({ ...given, ai: asked("openai-chat").ai });
  const state = await finished(tester);
  assert.ok(state?.state === "found", JSON.stringify(state));
  // A call given up would be counted at the most it can cost, and made again.
  assert.deepEqual([state.found.spent.calls, state.found.spent.callsWithoutMoney], [ai.heard.length, 0]);
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("told that it will be stopped, the image ends its test in the time it has, and one with no test ends at once", async (t) => {
  const ai = provider("openai-responses", (_, call) => (call < 3 ? { text: "{}" } : new Promise<never>(() => {})));
  const image = await startImage(ai, 50);
  t.after(() => image.stop());
  const tester = testerOver(image);
  await tester.start({ ...given, parts: ["case_account", "extract"] });
  while (ai.heard.length < 5) await pause(10);
  image.program.kill("SIGTERM");
  const state = await finished(tester);
  assert.ok(state?.state === "failed", JSON.stringify(state));
  assert.equal(state.because, "interrupted");

  // One whose test is over waits to be asked what it found, and is ended by who asked.
  const quick = await startImage(provider("openai-responses"), 60_000);
  t.after(() => quick.stop());
  const other = testerOver(quick);
  await other.start(given);
  while ((await fetch(`${quick.address}/read`)).headers.get("x-state") === "running") await pause(10);
  quick.program.kill("SIGTERM");
  await pause(100);
  assert.equal((await finished(other))?.state, "found");

  const idle = await startImage(ai, 60_000);
  t.after(() => idle.stop());
  idle.program.kill("SIGTERM");
  assert.deepEqual(await once(idle.program, "exit"), [0, null]);
});
