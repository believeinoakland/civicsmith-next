import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { fileScanner } from "../../contract.ts";
import type { ContainerFetch } from "../../src/deps.ts";
import worker, { type Env, FileScanner, SafeViewRenderer } from "../../src/worker.ts";
import { DATABASES, EICAR, emptied, scanningImage, stored, updaterImage } from "./world.ts";

/** A container class as the platform binds it: its instances by name, each answered by `answers`. */
function classOf(answers: Record<string, ContainerFetch>, asked: [name: string, updater: string | null][] = []) {
  const get = (name: string) => ({
    fetch(request: Request) {
      asked.push([name, request.headers.get("x-signature-updater")]);
      const { pathname, search } = new URL(request.url);
      const body = request.body as ReadableStream<Uint8Array> | null;
      return answers[name]?.(pathname + search, { method: request.method, ...(body === null ? {} : { body }) });
    },
  });
  return { idFromName: (name: string) => name, get } as unknown as DurableObjectNamespace;
}

const invocation = () => {
  const work: Promise<unknown>[] = [];
  return { work, ctx: { waitUntil: (p: Promise<unknown>) => work.push(p) } as unknown as ExecutionContext };
};
const over = (env: Env, ctx: ExecutionContext) =>
  fileScanner({ fetch: async (request) => worker.fetch(request as Parameters<typeof worker.fetch>[0], env, ctx) });

export const Cases = casesObject({
  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  "through its binding the Worker mirrors on its schedule and scans, each container instance for its own work": async (
    _s,
    env,
  ) => {
    const asked: [string, string | null][] = [];
    const deployed: Env = {
      CAPTURES: await emptied(env.FILES),
      SCANNER: classOf({ scanner: scanningImage().fetch, "signature-updater": updaterImage(freshly()).fetch }, asked),
      VERSION: "0.1.0",
    };
    const { ctx, work } = invocation();
    worker.scheduled({} as ScheduledController, deployed, ctx);
    await Promise.all(work);
    const scanner = over(deployed, ctx);
    const answer = await scanner.scan([await stored(env.FILES, EICAR)]);
    assert.ok(answer.ok);
    assert.equal(answer.verdicts[0]?.result, "found");
    const version = await scanner.version();
    assert.ok(version.ok);
    assert.equal(version.build, "0.1.0");
    // canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
    for (const [name, updater] of asked) assert.equal(updater, name === "signature-updater" ? "1" : null, name);
    assert.deepEqual(new Set(asked.map(([name]) => name)), new Set(["scanner", "signature-updater"]));
  },

  "installed with nothing bound, the Worker still answers, by code": async () => {
    const { ctx } = invocation();
    const scanner = over({ VERSION: "" }, ctx);
    const version = await scanner.version();
    assert.ok(version.ok);
    assert.equal(version.build, null);
    assert.deepEqual(await scanner.scan([{ digest: "1".repeat(64), objects: [] }]), {
      ok: false,
      code: "store-not-bound",
    });
  },

  "any other path or method is no part of the scanner": async () => {
    const { ctx } = invocation();
    for (const [method, path] of [
      ["GET", "/"],
      ["GET", "/scan"],
      ["POST", "/version"],
      ["PUT", "/safe-view"],
      ["POST", "/__proto__"],
    ] as const) {
      const request = new Request(`https://file-scanner${path}`, { method });
      const response = await worker.fetch(request as Parameters<typeof worker.fetch>[0], { VERSION: "0.1.0" }, ctx);
      const unknown = { ok: false, code: "route-unknown", build: "0.1.0" };
      assert.deepEqual([response.status, await response.json()], [404, unknown], path);
    }
  },

  // canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
  "a container is started with internet access only for a request to the updater": async (state) => {
    const container = { running: false, getTcpPort: () => ({}), monitor: () => new Promise(() => {}) };
    // The test runtime starts no containers, so the object is given one that only says it is there.
    Object.defineProperty(state, "container", { value: container });
    const started: (boolean | undefined)[] = [];
    const watch = <T extends FileScanner | SafeViewRenderer>(object: T): T => {
      object.containerFetch = async () => {
        started.push(object.enableInternet);
        return new Response();
      };
      return object;
    };
    const ask = (headers: Record<string, string> = {}) => new Request("http://container/sigs", { headers });
    const scanner = watch(new FileScanner(state as never, {}));
    const renderer = watch(new SafeViewRenderer(state as never, {}));
    await scanner.fetch(ask());
    await renderer.fetch(ask({ "x-signature-updater": "1" }));
    await scanner.fetch(ask({ "x-signature-updater": "1" }));
    await scanner.fetch(ask());
    assert.deepEqual(started, [false, false, true, false]);
  },
});

/** The databases, published an hour before now, since the Worker reads the real clock. */
function freshly(): Record<string, string> {
  const published = new Date(Date.now() - 3_600_000).toUTCString();
  return { ...DATABASES, "daily.cvd": `signed|27788|${published}` };
}
