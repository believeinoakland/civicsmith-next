import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { MirrorState } from "../../contract.ts";
import type { ContainerFetch } from "../../src/deps.ts";
import {
  bytesOf,
  DATABASES,
  EICAR,
  emptied,
  failing,
  HOUR,
  json,
  MINUTE,
  mirrored,
  NOW,
  passing,
  scanningImage,
  stored,
  updaterImage,
  VERSIONS,
  type World,
  watched,
  world,
} from "./world.ts";

const instant = (at: number): string => new Date(at).toISOString();
const stateOf = async (w: World): Promise<MirrorState> => {
  const v = await w.scanner.version();
  assert.ok(v.ok);
  return v.signatures;
};
const NEXT_DAILY = { ...DATABASES, "daily.cvd": "signed|27789|07 Oct 2026 04:21 -0400" };
const setFiles = async (store: R2Bucket): Promise<string[]> =>
  (await store.list({ prefix: "clamav/sets/" })).objects.map((o) => o.key.split("/").pop() ?? "").sort();
const refusing: ContainerFetch = async (_path, init) =>
  init?.method === "POST"
    ? json({ ok: false, code: "mirror-refused", said: "exit 58 | 403 Forbidden" })
    : json({ ok: true });

export const Cases = casesObject({
  // canon:yb6yrq — The built-in scanner, the renderer and the catalog
  "with nothing mirrored, the schedule fetches every database whole and the set is in use once checked": async (
    _s,
    env,
  ) => {
    const updater = updaterImage(DATABASES);
    const w = await mirrored(env.BUCKET, { updater: updater.fetch });
    assert.deepEqual(updater.whole.sort(), Object.keys(DATABASES));
    assert.deepEqual((await stateOf(w)).versions, VERSIONS);
    assert.deepEqual(await setFiles(env.BUCKET), Object.keys(DATABASES));
  },

  // canon:yb6yrq — The built-in scanner, the renderer and the catalog
  "a day later only what changed is fetched and stored, and the file it replaces is removed": async (_s, env) => {
    await mirrored(env.BUCKET);
    const updater = updaterImage(NEXT_DAILY);
    const w = world(env.BUCKET, { updater: updater.fetch });
    w.clock.at = NOW + 24 * HOUR;
    await w.tick();
    assert.deepEqual([updater.whole, updater.patched, updater.brought], [[], ["daily.cvd"], ["daily.cvd"]]);
    const state = await stateOf(w);
    assert.deepEqual([state.versions?.daily, state.versions?.main], [27789, 62]);
    assert.deepEqual(await setFiles(env.BUCKET), Object.keys(DATABASES));
    const answer = await w.scanner.scan([await stored(env.BUCKET, EICAR)]);
    assert.equal(answer.ok && answer.verdicts[0]?.result, "found", "the set of old and new files is whole");
  },

  "a day on which nothing changed confirms the set in use": async (_s, env) => {
    await mirrored(env.BUCKET);
    const updater = updaterImage(DATABASES);
    const w = world(env.BUCKET, { updater: updater.fetch });
    w.clock.at = NOW + 24 * HOUR;
    await w.tick();
    assert.deepEqual([updater.whole, updater.patched, updater.brought], [[], [], []]);
    const state = await stateOf(w);
    assert.deepEqual([state.versions, state.mirroredAt, state.lastError], [VERSIONS, instant(NOW + 24 * HOUR), null]);
  },

  "an updater that does not take the set in use fetches every database whole": async (_s, env) => {
    await mirrored(env.BUCKET);
    const updater = updaterImage(DATABASES);
    const w = world(env.BUCKET, {
      updater: async (path, init) => (init?.method === "PUT" ? json({ ok: false }, 500) : updater.fetch(path, init)),
    });
    w.clock.at = NOW + 24 * HOUR;
    await w.tick();
    assert.deepEqual(updater.whole.sort(), Object.keys(DATABASES));
    assert.equal((await stateOf(w)).lastError, null);
  },

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  "a run that fails says why and leaves the last good set in use": async (_s, env) => {
    await mirrored(env.BUCKET);
    const forged = { ...DATABASES, "daily.cvd": "forged|27789|07 Oct 2026 04:21 -0400" };
    const undated = Object.fromEntries(Object.keys(DATABASES).map((n) => [n, "signed|1|"]));
    const image = scanningImage();
    const down: ContainerFetch = () => Promise.reject(new Error("down"));
    const verifierDown: ContainerFetch = (path, init) =>
      path.startsWith("/verify/") ? down(path) : image.fetch(path, init);
    const next = updaterImage(NEXT_DAILY);
    const losing: ContainerFetch = async (path, init) =>
      path.endsWith("/daily.cvd") && init === undefined ? json({ ok: false }, 404) : next.fetch(path, init);
    // The file store takes no signature file, though it lets one be deleted.
    const refusesFiles = watched(env.BUCKET, {
      async put(key: string, value: string, options?: R2PutOptions) {
        if (key.startsWith("clamav/sets/")) throw new Error("internal error");
        return env.BUCKET.put(key, value, options);
      },
    } as Partial<R2Bucket>).store;
    const failures: [Parameters<typeof world>[1], object][] = [
      [{ updater: refusing }, { code: "mirror-refused", said: "exit 58 | 403 Forbidden" }],
      [{ updater: down }, { code: "updater-unavailable" }],
      [{ updater: losing }, { code: "updater-unavailable", file: "daily.cvd" }],
      [{ updater: updaterImage(forged).fetch }, { code: "signature-invalid", file: "daily.cvd" }],
      [{ updater: updaterImage(undated).fetch }, { code: "build-time-missing" }],
      [
        { updater: updaterImage(NEXT_DAILY).fetch, scanner: verifierDown },
        { code: "verifier-unavailable", file: "daily.cvd" },
      ],
      [{ updater: updaterImage(NEXT_DAILY).fetch, store: refusesFiles }, { code: "run-failed" }],
    ];
    let at = NOW;
    for (const [over, error] of failures) {
      const w = world(env.BUCKET, over);
      at += 24 * HOUR;
      w.clock.at = at;
      await w.tick();
      const state = await stateOf(w);
      assert.deepEqual(
        [state.lastError, state.versions, state.mirroredAt, state.lastAttempt],
        [error, VERSIONS, instant(NOW), instant(at)],
      );
      assert.deepEqual(await setFiles(env.BUCKET), Object.keys(DATABASES), "nothing of the failed run is kept");
    }
  },

  "a mirror asked for answers before its run ends, and the outcome is in the version": async (_s, env) => {
    await emptied(env.BUCKET);
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const updater = updaterImage(DATABASES);
    const w = world(env.BUCKET, {
      updater: async (path, init) => {
        await gate;
        return updater.fetch(path, init);
      },
    });
    assert.deepEqual(await w.scanner.startMirror(), { ok: true });
    const during = await stateOf(w);
    assert.deepEqual([during.versions, during.requestedAt, during.lastAttempt], [null, instant(NOW), instant(NOW)]);
    assert.ok(during.running !== null);
    release();
    await Promise.all(w.later);
    const after = await stateOf(w);
    assert.deepEqual([after.versions, after.requestedAt, after.running], [VERSIONS, null, null]);
    assert.deepEqual(await world(null).scanner.startMirror(), { ok: false, code: "store-not-bound" });
  },

  "a run cut short after its answer leaves its stage behind, and the schedule finishes it": async (_s, env) => {
    await emptied(env.BUCKET);
    const never = new Promise<Response>(() => {});
    const cut = world(env.BUCKET, {
      updater: (_path, init) => (init?.method === "POST" ? never : Promise.resolve(json({ ok: true }))),
    });
    await cut.scanner.startMirror();
    let stage: string | undefined;
    while (stage !== "download") stage = (await stateOf(cut)).running?.stage;
    const w = world(env.BUCKET);
    w.clock.at = NOW + MINUTE;
    await w.tick();
    assert.equal((await stateOf(w)).running?.stage, "download", "the run asked for is given its moment first");
    w.clock.at = NOW + 10 * MINUTE;
    await w.tick();
    const state = await stateOf(w);
    assert.deepEqual([state.versions, state.requestedAt, state.running], [VERSIONS, null, null]);
  },

  "the schedule leaves a run that is alive alone, a request it has taken over among them": async (_s, env) => {
    await emptied(env.BUCKET);
    const never = new Promise<Response>(() => {});
    const hang: ContainerFetch = (_path, init) =>
      init?.method === "POST" ? never : Promise.resolve(json({ ok: true }));
    const asked = world(env.BUCKET, { updater: hang });
    await asked.scanner.startMirror();
    const taking = world(env.BUCKET, { updater: hang });
    taking.clock.at = NOW + 10 * MINUTE;
    void taking.tick();
    while ((await stateOf(asked)).lastAttempt !== instant(NOW + 10 * MINUTE));
    while ((await stateOf(asked)).running?.stage !== "download");
    const updater = updaterImage(DATABASES);
    const w = world(env.BUCKET, { updater: updater.fetch });
    w.clock.at = NOW + 20 * MINUTE;
    await w.tick();
    assert.deepEqual(updater.whole, [], "a second run is not begun beside the first");
    w.clock.at = NOW + 31 * MINUTE;
    await w.tick();
    assert.deepEqual((await stateOf(w)).versions, VERSIONS, "one whose stage is long past is taken up");
  },

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  "of two runs that began from one set, the later to end changes nothing, and the set in use is whole": async (
    _s,
    env,
  ) => {
    for (const first of ["changed", "unchanged"]) {
      await mirrored(env.BUCKET);
      let release: () => void = () => {};
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      let waiting = false;
      const [early, late] = first === "changed" ? [NEXT_DAILY, DATABASES] : [DATABASES, NEXT_DAILY];
      const slow = updaterImage(late);
      const second = world(env.BUCKET, {
        updater: async (path, init) => {
          if (init?.method === "DELETE") {
            waiting = true;
            await gate;
          }
          return slow.fetch(path, init);
        },
      });
      // Each is a run of its own: the clock of the later one says the other's stage is long past.
      second.clock.at = NOW + 24 * HOUR;
      const slowRun = second.tick();
      while (!waiting) await new Promise((resolve) => setTimeout(resolve, 1));
      const w = world(env.BUCKET, { updater: updaterImage(early).fetch });
      w.clock.at = NOW + 25 * HOUR;
      await w.tick();
      release();
      await slowRun;
      const state = await stateOf(w);
      assert.deepEqual([state.versions?.daily, state.lastError], [first === "changed" ? 27789 : 27788, null], first);
      assert.deepEqual(await setFiles(env.BUCKET), Object.keys(DATABASES), first);
      const answer = await w.scanner.scan([await stored(env.BUCKET, EICAR)]);
      assert.equal(answer.ok && answer.verdicts[0]?.result, "found", first);
    }
  },

  "a mirror asked for while a run is at work is answered by that run": async (_s, env) => {
    await emptied(env.BUCKET);
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const updater = updaterImage(DATABASES);
    const w = world(env.BUCKET, {
      updater: async (path, init) => {
        await gate;
        return updater.fetch(path, init);
      },
    });
    const run = w.tick();
    while ((await stateOf(w)).running === null);
    assert.deepEqual(await w.scanner.startMirror(), { ok: true });
    assert.deepEqual(await w.scanner.startMirror(), { ok: true });
    assert.equal((await stateOf(w)).requestedAt, instant(NOW));
    release();
    await run;
    await Promise.all(w.later);
    const state = await stateOf(w);
    assert.deepEqual([state.versions, state.requestedAt, updater.whole.length], [VERSIONS, null, 3]);
  },

  "the files a run cut short had stored are removed by the next that ends well": async (_s, env) => {
    await emptied(env.BUCKET);
    const image = scanningImage();
    let verifying = false;
    const cut = world(env.BUCKET, {
      scanner: (path, init) => {
        if (!path.startsWith("/verify")) return image.fetch(path, init);
        verifying = true;
        return new Promise<Response>(() => {});
      },
    });
    void cut.tick();
    while (!verifying) await new Promise((resolve) => setTimeout(resolve, 1));
    assert.equal((await setFiles(env.BUCKET)).length, 3);
    const w = world(env.BUCKET);
    w.clock.at = NOW + 25 * MINUTE;
    await w.tick();
    assert.deepEqual((await stateOf(w)).versions, VERSIONS);
    assert.deepEqual(await setFiles(env.BUCKET), Object.keys(DATABASES));
  },

  "an updater that never answers is given up on, and a file store that fails leaves the run to the schedule": async (
    _s,
    env,
  ) => {
    await emptied(env.BUCKET);
    let hanging = false;
    const w = world(env.BUCKET, {
      updater: async (_path, init) => {
        if (init?.method !== "POST") return json({ ok: true });
        hanging = true;
        return new Promise<Response>(() => {});
      },
    });
    const run = w.tick();
    await passing(w, 19 * MINUTE, () => hanging);
    await run;
    assert.deepEqual((await stateOf(w)).lastError, { code: "updater-unavailable" });
    await world(failing(env.BUCKET, /^clamav\//)).tick();
    const next = world(env.BUCKET);
    next.clock.at = NOW + 24 * HOUR;
    await next.tick();
    assert.deepEqual((await stateOf(next)).versions, VERSIONS);
  },

  "the schedule mirrors once a day, and does nothing where no file store is bound": async (_s, env) => {
    await mirrored(env.BUCKET);
    const updater = updaterImage(NEXT_DAILY);
    const w = world(env.BUCKET, { updater: updater.fetch });
    w.clock.at = NOW + 22 * HOUR;
    await w.tick();
    assert.deepEqual(updater.patched, []);
    w.clock.at = NOW + 23 * HOUR;
    await w.tick();
    assert.deepEqual(updater.patched, ["daily.cvd"]);
    await world(null).tick();
  },

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  "a refused mirror is never a scan's result: the file is not scanned, for want of signatures": async (_s, env) => {
    const w = world(await emptied(env.BUCKET), { updater: refusing });
    await w.tick();
    const answer = await w.scanner.scan([await stored(env.BUCKET, bytesOf("a note"))]);
    assert.ok(answer.ok);
    const [v] = answer.verdicts;
    assert.deepEqual(v?.result === "not-scanned" && v.reason, "signatures-absent");
  },
});
