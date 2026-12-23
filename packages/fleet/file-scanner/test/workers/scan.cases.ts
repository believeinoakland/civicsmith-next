import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { scannerLimits, type Target, type Verdict } from "../../contract.ts";
import { everyMakerStated } from "./makers.ts";
import {
  bytesOf,
  EICAR,
  emptied,
  failing,
  HOUR,
  json,
  mirrored,
  NOW,
  passing,
  scanningImage,
  sha256,
  stored,
  VERSIONS,
  watched,
  world,
} from "./world.ts";

const verdictsOf = async (asked: Promise<{ readonly ok: boolean }>): Promise<readonly Verdict[]> => {
  const answer = (await asked) as { ok: true; verdicts: readonly Verdict[] };
  assert.equal(answer.ok, true, JSON.stringify(answer));
  return answer.verdicts;
};
const saidOf = (v: Verdict | undefined): unknown => (v?.result === "not-scanned" ? v.reason : v?.result);

/** The store, saying the objects of the named targets are of other sizes than they are. */
const claiming = (store: R2Bucket, sizes: ReadonlyMap<string, number>): R2Bucket =>
  watched(store, {
    async head(key: string) {
      const held = await store.head(key);
      const size = sizes.get(key);
      return held && size !== undefined ? ({ size } as R2Object) : held;
    },
  }).store;
const claimed = (target: Target, bytes: number): Target => ({
  digest: target.digest,
  objects: target.objects.map((o) => ({ ...o, bytes })),
});

export const Cases = casesObject({
  // canon:sppjdb — The nine fleet members: what each does, what it reads, and how it runs
  "each file gets its verdict, in the order asked, with the engine and signatures that gave it": async (_s, env) => {
    const image = scanningImage();
    const w = await mirrored(env.FILES, { scanner: image.fetch });
    const targets = [
      await stored(env.FILES, EICAR),
      await stored(env.FILES, bytesOf("a harmless note")),
      await stored(env.FILES, bytesOf(`in two parts ${"x".repeat(90)}`), 40),
    ];
    const verdicts = await verdictsOf(w.scanner.scan(targets));
    assert.deepEqual(
      verdicts.map((v) => [v.digest, v.result]),
      [
        [targets[0]?.digest, "found"],
        [targets[1]?.digest, "clean"],
        [targets[2]?.digest, "clean"],
      ],
    );
    const { latencyMs, ...first } = verdicts[0] as Verdict;
    assert.ok(latencyMs >= 0);
    assert.deepEqual(first, {
      result: "found",
      findings: ["Eicar-Test-Signature"],
      digest: targets[0]?.digest,
      tool: "clamav",
      engine: "clamav",
      engineFamily: ["clamav"],
      engineVersion: "1.4.3",
      signatures: VERSIONS,
      definitionsAt: null,
      scannedAt: new Date(w.clock.at).toISOString(),
      reference: null,
    });
  },

  "the set is handed to the container once, and each run is told every limit the scanner states": async (_s, env) => {
    const image = scanningImage();
    const w = await mirrored(env.FILES, { scanner: image.fetch });
    const target = await stored(env.FILES, bytesOf("a note"));
    await w.scanner.scan([target]);
    await w.scanner.scan([target]);
    assert.equal(image.asked.filter((a) => a.startsWith("PUT /sigs/")).length, 3);
    const version = await w.scanner.version();
    assert.ok(version.ok);
    for (const run of image.runs) assert.deepEqual(JSON.parse(run.get("limits") ?? ""), version.limits.clamav);
    assert.equal(image.runs.length, 2);
  },

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  "with no signatures mirrored, nothing is scanned": async (_s, env) => {
    const w = world(await emptied(env.FILES));
    const [v] = await verdictsOf(w.scanner.scan([await stored(env.FILES, EICAR)]));
    assert.deepEqual([saidOf(v), v?.signatures], ["signatures-absent", null]);
  },

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  "signatures published 72 hours before the scan are used, and a moment older they are stale": async (_s, env) => {
    const w = await mirrored(env.FILES);
    const target = await stored(env.FILES, bytesOf("a note"));
    w.clock.at = Date.parse(VERSIONS.published) + 72 * HOUR;
    assert.equal(saidOf((await verdictsOf(w.scanner.scan([target])))[0]), "clean");
    w.clock.at = Date.parse(VERSIONS.published) + 72 * HOUR + 1;
    const [v] = await verdictsOf(w.scanner.scan([target]));
    assert.deepEqual([saidOf(v), v?.signatures], ["signatures-stale", VERSIONS]);
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "a file that cannot be read is not scanned, says why, and fails no other": async (_s, env) => {
    const w0 = await mirrored(env.FILES);
    const good = await stored(env.FILES, bytesOf("a good file"));
    const cut = await stored(env.FILES, bytesOf("this one was cut in two"), 9);
    const part = await stored(env.FILES, bytesOf("this one had its part changed"), 9);
    const broken = await stored(env.FILES, bytesOf("the store drops this one"));
    const [first, second] = part.objects;
    await env.FILES.put(first?.key ?? "", "this one!");
    const { store } = watched(env.FILES, {
      async get(key: string) {
        if (key === broken.objects[0]?.key) throw new Error("internal error");
        return env.FILES.get(key);
      },
    } as Partial<R2Bucket>);
    const w = world(store, { scanner: w0.deps.scanner });
    const asked: Target[] = [
      good,
      { digest: "7".repeat(64), objects: [{ key: "files/none", bytes: 1, digest: "7".repeat(64) }] },
      part,
      { ...cut, objects: [...cut.objects].reverse() },
      { ...good, objects: good.objects.map((o) => ({ ...o, bytes: o.bytes + 1 })) },
      broken,
      { digest: "not a digest", objects: good.objects },
      { ...good, objects: [] },
      good,
    ];
    assert.ok(second);
    assert.deepEqual((await verdictsOf(w.scanner.scan(asked))).map(saidOf), [
      "clean",
      "file-not-found",
      "digest-mismatch",
      "digest-mismatch",
      "digest-mismatch",
      "file-unreadable",
      "bad-target",
      "bad-target",
      "clean",
    ]);
  },

  "a file over the limit is not read, and files past what one run holds are left for another call": async (_s, env) => {
    const image = scanningImage();
    const { scanBytes } = scannerLimits;
    const w0 = await mirrored(env.FILES, { scanner: image.fetch });
    const files = await Promise.all(["one", "two", "three", "four"].map((t) => stored(env.FILES, bytesOf(t))));
    const sizes = [scanBytes / 2, scanBytes / 2, 1, scanBytes + 1];
    const targets = files.map((t, i) => claimed(t, sizes[i] as number));
    const heads = new Map(files.map((t, i) => [t.objects[0]?.key ?? "", sizes[i] as number]));
    const w = world(claiming(env.FILES, heads), { scanner: w0.deps.scanner });
    image.asked.length = 0;
    assert.deepEqual((await verdictsOf(w.scanner.scan(targets))).map(saidOf), [
      "clean",
      "clean",
      "batch-budget",
      "too-large",
    ]);
    assert.equal(image.asked.filter((a) => /^PUT \/job\/[^/]+\/\d+$/.test(a)).length, 2);
    assert.deepEqual((await verdictsOf(w.scanner.scan(targets.slice(2, 3)))).map(saidOf), ["clean"]);
  },

  "a call with no file, or more than a batch, is refused; so is one with no file store": async (_s, env) => {
    const w = world(env.FILES);
    const target: Target = { digest: "1".repeat(64), objects: [] };
    assert.deepEqual(await w.scanner.scan([]), { ok: false, code: "bad-batch" });
    const many = new Array<Target>(scannerLimits.scanBatch + 1).fill(target);
    assert.deepEqual(await w.scanner.scan(many), { ok: false, code: "bad-batch" });
    assert.deepEqual(await world(null).scanner.scan([target]), { ok: false, code: "store-not-bound" });
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "a container that is out of reach, or answers before it read the file, scans nothing": async (_s, env) => {
    const image = scanningImage();
    const target = async () => stored(env.FILES, bytesOf("a note ".repeat(40_000)));
    await mirrored(env.FILES);
    const down = world(env.FILES, { scanner: () => Promise.reject(new Error("down")) });
    assert.equal(saidOf((await verdictsOf(down.scanner.scan([await target()])))[0]), "engine-unavailable");
    const hasty = world(env.FILES, {
      scanner: (path, init) =>
        init?.method === "PUT" && path.startsWith("/job/")
          ? Promise.resolve(json({ ok: true }))
          : image.fetch(path, init),
    });
    assert.equal(saidOf((await verdictsOf(hasty.scanner.scan([await target()])))[0]), "engine-unavailable");
    const lost = world(env.FILES, {
      scanner: (path, init) => (path.includes("/scan?") ? Promise.reject(new Error("gone")) : image.fetch(path, init)),
    });
    assert.equal(saidOf((await verdictsOf(lost.scanner.scan([await target()])))[0]), "engine-unavailable");
  },

  "a container that never answers is given up on, and one that states no results has its copies removed": async (
    _s,
    env,
  ) => {
    const image = scanningImage();
    await mirrored(env.FILES);
    const target = await stored(env.FILES, bytesOf("a note"));
    for (const hangs of [/^\/sigs$/, /^\/job\/[^/]+\/0$/, /\/scan\?/]) {
      let hanging = false;
      const w = world(env.FILES, {
        scanner: (path, init) => {
          if (!hangs.test(path)) return image.fetch(path, init);
          hanging = true;
          return new Promise<Response>(() => {});
        },
      });
      const answer = w.scanner.scan([target, target]);
      await passing(w, HOUR, () => hanging);
      assert.deepEqual((await verdictsOf(answer)).map(saidOf), ["engine-unavailable", "engine-unavailable"]);
    }
    const empty = world(env.FILES, {
      scanner: async (path, init) => (path.includes("/scan?") ? json({ ok: true }) : image.fetch(path, init)),
    });
    assert.deepEqual((await verdictsOf(empty.scanner.scan([target]))).map(saidOf), ["engine-unavailable"]);
    assert.match(image.asked.at(-1) ?? "", /^DELETE \/job\/[^/]+$/);
  },

  "a file store that fails on the scanner's own objects is a refusal of the call": async (_s, env) => {
    await mirrored(env.FILES);
    const target = await stored(env.FILES, bytesOf("a note"));
    const unavailable = { ok: false, code: "store-unavailable" };
    const { scanner } = world(failing(env.FILES, /^clamav\//));
    assert.deepEqual(await scanner.version(), unavailable);
    assert.deepEqual(await scanner.startMirror(), unavailable);
    assert.deepEqual(await scanner.scan([target]), unavailable);
    const files = world(failing(env.FILES, /^clamav\/sets\//));
    assert.deepEqual(await files.scanner.scan([target]), unavailable);
    const lists = world(failing(env.FILES, /^reputation\//), { catalog: everyMakerStated }).scanner;
    assert.deepEqual(await lists.version(), unavailable);
    const tool = { tool: "google-web-risk", id: "t1", credentials: { api_key: "k" } };
    assert.deepEqual(await lists.checkAddress({ address: "https://example.org/", tool }), unavailable);
    assert.deepEqual(await lists.refreshList(tool), unavailable);
    const tested = await lists.testTool(tool);
    assert.deepEqual(tested, { ok: true, passed: false, outcome: "store-unavailable" });
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "what the container leaves unsaid, or says in no known form, is unknown and never clean": async (_s, env) => {
    const image = scanningImage();
    await mirrored(env.FILES);
    const targets = await Promise.all(["a", "b", "c", "d", "e", "f", "g"].map((t) => stored(env.FILES, bytesOf(t))));
    const w = world(env.FILES, {
      scanner: async (path, init) =>
        path.includes("/scan?")
          ? json({
              ok: true,
              engineVersion: null,
              results: {
                0: { result: "unknown", cause: { code: "limit-reached", limit: "MaxFiles" } },
                1: { result: "encrypted", type: "zip" },
                2: { result: "splendid" },
                4: { result: "unknown", cause: { code: "zzz" } },
                5: { result: "unknown", cause: { code: "unopenable" } },
                6: { result: "not-run" },
              },
            })
          : image.fetch(path, init),
    });
    const verdicts = await verdictsOf(w.scanner.scan(targets));
    const engineError = { result: "unknown", cause: { code: "engine-error" } };
    assert.deepEqual(
      verdicts.map(({ result, ...v }) => ({
        result,
        ...("cause" in v ? { cause: v.cause } : {}),
        ...("type" in v ? { type: v.type } : {}),
      })),
      [
        { result: "unknown", cause: { code: "limit-reached", limit: "MaxFiles" } },
        { result: "encrypted", type: "zip" },
        engineError,
        engineError,
        engineError,
        engineError,
        { result: "not-scanned" },
      ],
    );
    assert.equal(saidOf(verdicts[6]), "batch-budget", "a file the run did not come to is scanned in another call");
    assert.equal(verdicts[0]?.engineVersion, null);
  },

  // canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
  "mirroring and scanning write nothing outside the scanner's own folder": async (_s, env) => {
    const { store, changed } = watched(await emptied(env.FILES));
    const bytes = bytesOf("kept as it is");
    const target = await stored(env.FILES, bytes);
    const w = world(store);
    await w.tick();
    await w.scanner.scan([target]);
    assert.ok(changed.length > 0);
    assert.deepEqual(
      changed.filter((key) => !key.startsWith("clamav/")),
      [],
    );
    const held = await env.FILES.get(target.objects[0]?.key ?? "");
    assert.equal(sha256(new Uint8Array((await held?.arrayBuffer()) ?? new ArrayBuffer(0))), target.digest);
  },

  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "the version says which build answers, what its images carry, its signatures, its catalog and its limits": async (
    _s,
    env,
  ) => {
    const w = await mirrored(env.FILES);
    const v = await w.scanner.version();
    assert.ok(v.ok);
    assert.equal(v.build, "1.2.3");
    assert.match(v.clamav, /^1\.4\.3/);
    assert.match(v.libreoffice, /7\.4\.7/);
    assert.match(v.poppler, /^22\.12/);
    assert.deepEqual(v.signatures, {
      versions: VERSIONS,
      mirroredAt: new Date(NOW).toISOString(),
      lastAttempt: new Date(NOW).toISOString(),
      lastError: null,
      running: null,
      requestedAt: null,
    });
    assert.deepEqual(v.limits, JSON.parse(JSON.stringify(scannerLimits)));
    const tools = await w.scanner.tools();
    assert.ok(tools.ok);
    assert.deepEqual(
      v.offered,
      tools.offered.map((t) => t.tool),
    );
    const none = await world(null, { build: null }).scanner.version();
    assert.ok(none.ok);
    assert.deepEqual([none.build, none.signatures.versions, none.lists], [null, null, []]);
  },
});
