import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CountsRecord,
  countKinds,
  differentEngines,
  type OfferedToolId,
  scannerLimits,
  type Target,
  type ToolEntry,
  type ToolKind,
  type Verdict,
} from "../../contract.ts";
import { LISTED, MACRO_DOCUMENT, type ToolWorld, toolWorld } from "./makers.ts";
import { bytesOf, EICAR, emptied, holds, json, NOW, passing, sha256, stored } from "./world.ts";

const PLAIN = bytesOf("a plain file");
const RECORD: CountsRecord = {
  period: { from: "2026-10-07T10:00:00Z", to: "2026-10-07T11:00:00Z" },
  counts: { files_scanned: 12, files_found: 1, signin: 3 },
};
const at = (ms: number): string => new Date(ms).toISOString();

async function offered(w: ToolWorld): Promise<readonly ToolEntry[]> {
  const catalog = await w.scanner.tools();
  assert.ok(catalog.ok);
  return catalog.offered;
}
const toolsOf = async (w: ToolWorld, kind: ToolKind): Promise<OfferedToolId[]> =>
  (await offered(w)).filter((t) => t.kinds.includes(kind)).map((t) => t.tool);

async function verdictsBy(w: ToolWorld, tool: OfferedToolId, target: Target): Promise<readonly Verdict[]> {
  const answer = await w.scanner.scanWith({ target, tool: w.calls[tool] });
  assert.ok(answer.ok, `${tool}: ${JSON.stringify(answer)}`);
  return answer.verdicts;
}
const saidOf = (v: Verdict | undefined): unknown =>
  v?.result === "not-scanned" ? [v.reason, v.status] : v?.result === "unknown" ? v.cause : v?.result;

const carriesFile = (bytes: Uint8Array): boolean =>
  holds(bytes, EICAR) || holds(bytes, PLAIN) || holds(bytes, "vbaProject.bin");
const sentFile = (w: ToolWorld): boolean =>
  w.seen.some((r) => carriesFile(r.bytes)) || w.opened.some((s) => carriesFile(s.written()));

/** Every kind of call each tool is offered for, once. */
async function everyCall(w: ToolWorld): Promise<void> {
  const target = await stored(w.deps.store as R2Bucket, EICAR);
  const document = await stored(w.deps.store as R2Bucket, MACRO_DOCUMENT);
  const { scanner } = w;
  for (const { tool: name, kinds } of await offered(w)) {
    const tool = w.calls[name];
    if (kinds.includes("scan")) await scanner.scanWith({ target, tool });
    if (kinds.includes("sandbox")) {
      const sent = await scanner.submitToSandbox({ target, tool });
      if (sent.ok) await scanner.sandboxResult({ tool, reference: sent.reference, submittedAt: at(w.clock.at) });
    }
    if (kinds.includes("rebuild")) await scanner.rebuild({ target: document, tool });
    if (kinds.includes("web-reputation")) {
      await scanner.refreshList(tool);
      await scanner.checkAddress({ address: LISTED, tool });
    }
    if (kinds.includes("log")) await scanner.forwardCounts({ record: RECORD, tool });
    await scanner.testTool(tool);
  }
}

export const Cases = casesObject({
  "each outside scanner answers one verdict per engine, stated by a name of that engine's own": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    const bad = await stored(env.BUCKET, EICAR);
    const good = await stored(env.BUCKET, PLAIN);
    for (const tool of await toolsOf(w, "scan")) {
      const found = await verdictsBy(w, tool, bad);
      const clean = await verdictsBy(w, tool, good);
      assert.ok(
        found.some((v) => v.result === "found" && v.findings.length > 0),
        `${tool} finds the test file`,
      );
      assert.deepEqual(new Set(clean.map((v) => v.result)), new Set(["clean"]), tool);
      for (const v of [...found, ...clean]) {
        assert.equal(v.tool, tool);
        assert.ok(v.engineFamily.includes(v.engine), `${tool}: ${v.engine}`);
        assert.equal(v.signatures, null);
      }
      assert.ok(found.every((v) => v.digest === bad.digest));
    }
    const [clam, other, unlisted] = await verdictsBy(w, "metadefender-cloud", bad);
    assert.deepEqual(
      [clam?.engine, clam?.engineVersion, clam?.definitionsAt, clam?.reference],
      ["clamav", "1.4.3", "2026-10-06T00:00:00Z", "md"],
    );
    assert.deepEqual(
      [other?.engine, other?.engineVersion, unlisted?.engine],
      ["bitdefender", null, "metadefender-unlisted"],
    );
    // canon:a7gg5j — A hold is released by two different members, each with a reason
    const builtIn = { engineFamily: ["clamav"] };
    const [icap] = await verdictsBy(w, "icap", bad);
    assert.equal(differentEngines(builtIn, clam as Verdict), false, "ClamAV by another tool is ClamAV");
    assert.equal(differentEngines(builtIn, icap as Verdict), false, "and so is a server whose engines name it");
    assert.equal(differentEngines(builtIn, other as Verdict), true);
    const [scanii] = await verdictsBy(w, "scanii", bad);
    const [intelix] = await verdictsBy(w, "sophos-intelix", bad);
    assert.equal(differentEngines(scanii as Verdict, intelix as Verdict), false, "both run Sophos's engine");
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "an answer that does not say the file is clean is never read as clean": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    const target = await stored(env.BUCKET, PLAIN);
    const scan = async (tool: OfferedToolId, host: string, body: object | string) => {
      const real = w.mood.instead.get(host);
      assert.equal(real, undefined);
      w.mood.instead.set(host, (r) => {
        if (/oauth2|apikey/.test(r.url.pathname))
          return json({ access_token: "t", paid_mode: true, private_scanning: true });
        if (typeof body === "string") return new Response(body);
        return json(body);
      });
      const verdicts = await verdictsBy(w, tool, target);
      w.mood.instead.delete(host);
      return verdicts.map(saidOf);
    };
    const undecided = (said: string) => ({ code: "tool-undecided", said });
    const scanii = "api-eu1.scanii.com";
    assert.deepEqual(await scan("scanii", scanii, { id: "x" }), [["service-refused", 200]]);
    const names = ["content.image.nsfw.nudity", "content.en.language.nsfw.0", "content.partial.scan"];
    assert.deepEqual(await scan("scanii", scanii, { findings: names }), ["suspicious"]);
    assert.deepEqual(await scan("scanii", scanii, { findings: names.slice(0, 2) }), ["clean"]);
    assert.deepEqual(await scan("scanii", scanii, { error: "engine timeout", findings: [] }), [
      undecided("engine timeout"),
    ]);
    const engines = (...codes: unknown[]) => ({
      data_id: "md",
      scan_results: {
        progress_percentage: 100,
        scan_details: Object.fromEntries(codes.map((c, i) => [`e${i}`, { scan_result_i: c, threat_found: "" }])),
      },
    });
    assert.deepEqual(await scan("metadefender-cloud", "api.metadefender.com", engines(0, 1, 2, 3, undefined)), [
      "clean",
      "found",
      "suspicious",
      undecided("3"),
      undecided("no result"),
    ]);
    assert.deepEqual(await scan("metadefender-cloud", "api.metadefender.com", engines()), [
      { code: "no-engine-reported" },
    ]);
    const intelix = "de.api.labs.sophos.com";
    assert.deepEqual(await scan("sophos-intelix", intelix, { jobId: "j", jobStatus: "SUCCESS", report: {} }), [
      undecided("no score"),
    ]);
    assert.deepEqual(await scan("sophos-intelix", intelix, { jobId: "j", jobStatus: "FAILED" }), [
      undecided("job failed"),
    ]);
    assert.deepEqual(
      await scan("sophos-intelix", intelix, { jobId: "j", jobStatus: "SUCCESS", report: { score: 25 } }),
      ["suspicious"],
    );
    for (const [score, said] of [
      [19, "found"],
      [20, "suspicious"],
      [30, undecided("score 30")],
      [69, undecided("score 69")],
      [70, "clean"],
      [100, "clean"],
      [1000, undecided("score 1000")],
      [-1, undecided("score -1")],
    ] as const) {
      const answer = { jobId: "j", jobStatus: "SUCCESS", report: { score } };
      assert.deepEqual(await scan("sophos-intelix", intelix, answer), [said], String(score));
    }
    const tag = "<Tag><Key>Malware Scanning scan result</Key><Value>SAM259203: too large</Value></Tag>";
    assert.deepEqual(await scan("defender-storage", "orgscans.blob.core.windows.net", tag), [
      undecided("SAM259203: too large"),
    ]);
    for (const [tool, host, body] of [
      ["joe-sandbox", "jbxcloud.joesecurity.org", { data: { status: "finished" } }],
      ["vmray", "eu.cloud.vmray.com", { data: { submission_finished: true, sample_verdict: "not_available" } }],
      [
        "falcon-sandbox",
        "api.eu-1.crowdstrike.com",
        { resources: [{ state: "success", verdict: "no verdict" }], access_token: "t" },
      ],
      ["wildfire", "eu.wildfire.paloaltonetworks.com", { nothing: true }],
    ] as const) {
      w.mood.instead.set(host, () => json(body));
      const request = { tool: w.calls[tool], reference: "1:2", submittedAt: at(NOW) };
      const answer = await w.scanner.sandboxResult(request);
      assert.ok(answer.ok && answer.state === "done", `${tool}: ${JSON.stringify(answer)}`);
      assert.equal(answer.verdicts[0]?.result, "unknown", tool);
    }
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "a tool that answers before it took the whole file has not looked at it, whatever it says": async (_s, env) => {
    const target = await stored(env.BUCKET, bytesOf("abc ".repeat(300_000)));
    const early = (body: object) => toolWorld(env.BUCKET, { fetch: async () => json(body) });
    const clean = await early({ id: "x", findings: [] });
    assert.deepEqual((await verdictsBy(clean, "scanii", target)).map(saidOf), [["service-refused", 200]]);
    const found = await early({ id: "x", findings: ["content.malicious.x"] });
    assert.deepEqual((await verdictsBy(found, "scanii", target)).map(saidOf), ["found"]);
    const { calls, scanner } = await early({
      data: { submissions: [{ submission_id: 1 }], samples: [{ sample_id: 2 }] },
    });
    const refusal = { ok: false, code: "service-refused", status: 200 };
    assert.deepEqual(await scanner.submitToSandbox({ target, tool: calls.vmray }), refusal);
    assert.deepEqual(await scanner.rebuild({ target, tool: calls["glasswall-halo"] }), refusal);
  },

  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  "nothing but the file's bytes and the tool's own parameters is sent: no name, digest, key or credential in an address":
    async (_s, env) => {
      const w = await toolWorld(await emptied(env.BUCKET));
      await everyCall(w);
      const bad = await stored(env.BUCKET, EICAR);
      const document = await stored(env.BUCKET, MACRO_DOCUMENT);
      assert.ok(sentFile(w));
      for (const r of w.seen) {
        const all = `${r.url.href}\n${JSON.stringify(r.headers)}\n${r.text}`;
        for (const own of [bad.digest, document.digest, "files/", "file-scanner", "team-"]) {
          assert.ok(!all.includes(own), `${r.url.hostname} was sent ${own}`);
        }
        for (const [, name] of r.text.matchAll(/filename="([^"]*)"/g)) assert.equal(name, "sample");
        assert.ok(!r.url.href.includes("SECRET"), r.url.href);
      }
    },

  // canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
  "each call reaches only the hosts of the tool it names, and writes only the lists the scanner keeps": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const target = await stored(env.BUCKET, EICAR);
    for (const entry of await offered(w)) {
      const call = w.calls[entry.tool];
      const seen = w.seen.length;
      const opened = w.opened.length;
      await w.scanner.testTool(call);
      if (entry.kinds.includes("scan")) await w.scanner.scanWith({ target, tool: call });
      const hosts = [...w.seen.slice(seen).map((r) => r.url.hostname), ...w.opened.slice(opened).map((s) => s.host)];
      const allowed = [...entry.hosts, ...(entry.regions?.[call.region ?? ""] ?? []), call.host?.split(":")[0] ?? ""];
      assert.ok(hosts.length > 0, entry.tool);
      for (const h of hosts) {
        assert.ok(
          allowed.some((a) => a === h || (a.startsWith("*.") && h.endsWith(a.slice(1)))),
          `${entry.tool}: ${h}`,
        );
      }
    }
    assert.deepEqual(
      w.changed.filter((key) => !key.startsWith("reputation/")),
      [],
    );
  },

  "a credential is in no answer and nothing stored, whether the tool takes it or refuses it": async (_s, env) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const logged: string[] = [];
    const consoleOf = console as unknown as Record<string, (...a: unknown[]) => void>;
    const methods = ["log", "info", "warn", "error", "debug"] as const;
    const before = methods.map((m) => consoleOf[m]);
    for (const m of methods) consoleOf[m] = (...a) => logged.push(a.map(String).join(" "));
    try {
      for (const mode of ["private", "unconfirmed", "contradicted"] as const) {
        w.mood.mode = mode;
        await everyCall(w);
      }
      for (const [tool, call] of Object.entries(w.calls)) {
        const credentials = Object.fromEntries(
          Object.keys(call.credentials ?? {}).map((k) => [k, `SECRET-wrong-${k}`]),
        );
        const tested = await w.scanner.testTool({ ...call, credentials });
        if (Object.keys(credentials).length > 0) assert.equal(tested.ok && tested.passed, false, tool);
      }
      await w.scanner.version();
    } finally {
      for (const [i, m] of methods.entries()) consoleOf[m] = before[i] as (...a: unknown[]) => void;
    }
    for (const answer of w.answered) assert.ok(!answer.includes("SECRET"), answer.slice(0, 200));
    for (const { key } of (await env.BUCKET.list()).objects) {
      assert.ok(!(await (await env.BUCKET.get(key))?.text())?.includes("SECRET"), key);
    }
    assert.deepEqual(logged, []);
  },

  "a credential the tool repeats is taken out of what it said": async (_s, env) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const target = await stored(env.BUCKET, MACRO_DOCUMENT);
    const key = "SECRET-cloud-api_key";
    const said = `named ${key} here`;
    w.mood.instead.set("api.metadefender.com", (r) =>
      r.url.pathname.endsWith("/apikey/")
        ? json({ paid_mode: true, private_scanning: true })
        : json({
            data_id: `md-${key}`,
            scan_results: {
              progress_percentage: 100,
              scan_details: {
                one: { scan_result_i: 1, threat_found: said, eng_version: key, def_time: key },
                two: { scan_result_i: said },
              },
            },
          }),
    );
    const [one, two] = await verdictsBy(w, "metadefender-cloud", target);
    assert.deepEqual(one?.result === "found" && one.findings, ["named [withheld] here"]);
    assert.deepEqual(saidOf(two), { code: "tool-undecided", said: "named [withheld] here" });
    const halo = "SECRET-halo-api_token";
    w.mood.instead.set("halo.example.org", () => {
      const headers = { "content-type": `x/${halo}`, "x-sanitisation-items": JSON.stringify([btoa(halo)]) };
      return new Response("rebuilt", { headers });
    });
    const rebuilt = await w.scanner.rebuild({ target, tool: w.calls["glasswall-halo"] });
    assert.ok(rebuilt.ok);
    await rebuilt.bytes.cancel();
    assert.deepEqual(rebuilt.removed, ["[withheld]"]);
    w.mood.instead.set("jbxcloud.joesecurity.org", (r) =>
      json({ data: r.url.pathname.endsWith("/info") ? { type: "pro" } : { submission_id: "SECRET-joe-api_key" } }),
    );
    const sent = await w.scanner.submitToSandbox({ target, tool: w.calls["joe-sandbox"] });
    assert.deepEqual(sent, { ok: false, code: "service-refused", status: 200 });
    w.mood.instead.set("api.cloudflare.com", () =>
      json({ success: true, result: { risk_types: [{ name: "SECRET-cloudflare-api_token" }] } }),
    );
    const about = await w.scanner.checkAddress({ address: "https://example.org/", tool: w.calls["cloudflare-intel"] });
    assert.deepEqual(about.ok && about.risks, ["[withheld]"]);
    for (const answer of w.answered) assert.ok(!answer.includes("SECRET"), answer.slice(0, 200));
  },

  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  "a tool that requires a private mode is sent the file only in it, and gives no verdict when it leaves it": async (
    _s,
    env,
  ) => {
    const carried: Partial<Record<OfferedToolId, readonly string[]>> = {
      "metadefender-cloud": ["samplesharing", "privateprocessing"],
      "opswat-deep-cdr": ["samplesharing", "privateprocessing"],
      "joe-sandbox": ["accept-tac"],
      "falcon-sandbox": ["is_confidential"],
    };
    const w0 = await toolWorld(env.BUCKET);
    const needing = (await offered(w0)).filter((t) => t.privateMode !== null).map((t) => t.tool);
    assert.deepEqual(needing.sort(), Object.keys(carried).sort());
    const target = await stored(env.BUCKET, MACRO_DOCUMENT);
    const run = (w: ToolWorld, tool: OfferedToolId) => {
      const request = { target, tool: w.calls[tool] };
      if (tool === "metadefender-cloud") return w.scanner.scanWith(request);
      return tool === "opswat-deep-cdr" ? w.scanner.rebuild(request) : w.scanner.submitToSandbox(request);
    };
    for (const tool of needing) {
      const w = await toolWorld(env.BUCKET);
      assert.equal((await run(w, tool)).ok, true, tool);
      const sends = w.seen.filter((r) => carriesFile(r.bytes));
      assert.ok(sends.length > 0);
      for (const r of sends) {
        for (const name of carried[tool] ?? []) assert.ok(name in r.headers || r.text.includes(`name="${name}"`), tool);
      }
      const refused = await toolWorld(env.BUCKET);
      refused.mood.mode = "unconfirmed";
      const answer = await run(refused, tool);
      const code =
        "verdicts" in answer ? saidOf(answer.verdicts[0]) : "code" in answer ? [answer.code, undefined] : null;
      assert.deepEqual(code, ["private-mode-unconfirmed", undefined], tool);
      assert.equal(sentFile(refused), false, tool);
      const tested = await refused.scanner.testTool(refused.calls[tool]);
      assert.deepEqual(tested, { ok: true, passed: false, outcome: "private-mode-unconfirmed" });
      const left = await toolWorld(env.BUCKET);
      left.mood.mode = "contradicted";
      assert.deepEqual(await run(left, tool), { ok: false, code: "private-mode-not-honored" }, tool);
    }
    // An edition the maker does not state to be private is not taken for one.
    for (const [type, taken] of [
      ["Pro", true],
      ["enterprise", true],
      ["trial", false],
      ["not light", false],
    ] as const) {
      const w = await toolWorld(env.BUCKET);
      w.mood.instead.set("jbxcloud.joesecurity.org", (r) =>
        json({ data: r.url.pathname.endsWith("/account/info") ? { type } : { submission_id: "1" } }),
      );
      assert.equal((await run(w, "joe-sandbox")).ok, taken, type);
      assert.equal(sentFile(w), taken, type);
    }
    const down = await toolWorld(env.BUCKET);
    down.mood.instead.set("api.metadefender.com", () => json({}, 500));
    const [v] = await verdictsBy(down, "metadefender-cloud", target);
    assert.deepEqual(saidOf(v), ["private-mode-unconfirmed", undefined], "a check that fails confirms nothing");
    const core = w0.calls["opswat-deep-cdr"];
    const own = { ...core, region: "core", host: "core.example.org", credentials: { api_key: "SECRET-core-api_key" } };
    assert.equal((await w0.scanner.rebuild({ target, tool: own })).ok, true);
    assert.ok(!w0.seen.some((r) => r.url.pathname.endsWith("/apikey/")), "a server of one's own needs no such mode");
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "a file that cannot be scanned by the tool is one verdict that says why": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    const target = await stored(env.BUCKET, EICAR);
    const scan = async (t: Target, tool = w.calls.scanii) => {
      const answer = await w.scanner.scanWith({ target: t, tool });
      assert.ok(answer.ok, JSON.stringify(answer));
      assert.equal(answer.verdicts.length, 1);
      return saidOf(answer.verdicts[0]);
    };
    const over = (max: number) => ({ ...target, objects: target.objects.map((o) => ({ ...o, bytes: max + 1 })) });
    assert.deepEqual(await scan(over(140 << 20), w.calls["metadefender-cloud"]), ["too-large", undefined]);
    assert.deepEqual(await scan(over(scannerLimits.scanBytes)), ["too-large", undefined]);
    assert.deepEqual(await scan({ digest: "7", objects: [] }), ["bad-target", undefined]);
    const tampered = await stored(env.BUCKET, bytesOf("as captured"));
    await env.BUCKET.put(tampered.objects[0]?.key ?? "", "as tampered");
    assert.deepEqual(await scan(tampered), ["digest-mismatch", undefined]);
    assert.equal(w.seen.length, 0, "nothing was sent for any of them");
    const wrong = { ...w.calls.scanii, credentials: { api_key: "x", api_secret: "y" } };
    assert.deepEqual(await scan(target, wrong), ["service-refused", 401]);
    w.mood.instead.set(
      "api-eu1.scanii.com",
      () => new Response(null, { status: 302, headers: { location: "https://elsewhere.example/" } }),
    );
    assert.deepEqual(await scan(target), ["service-refused", 302]);
    w.mood.instead.set("api-eu1.scanii.com", () => {
      throw new Error("down");
    });
    assert.deepEqual(await scan(target), ["service-unreachable", undefined]);
    w.mood.instead.set("api.metadefender.com", (r) =>
      r.url.pathname.endsWith("/apikey/")
        ? json({ paid_mode: true, private_scanning: true })
        : json({ data_id: "md", scan_results: { progress_percentage: 40 } }),
    );
    assert.deepEqual(await scan(target, w.calls["metadefender-cloud"]), ["time-limit", undefined]);
    const unbound = await toolWorld(env.BUCKET, { store: null });
    assert.deepEqual(await unbound.scanner.scanWith({ target, tool: w.calls.scanii }), {
      ok: false,
      code: "store-not-bound",
    });
  },

  "a sandbox is handed the file, asked for its result, and given up on an hour after": async (_s, env) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const bad = await stored(env.BUCKET, EICAR);
    const good = await stored(env.BUCKET, PLAIN);
    for (const name of await toolsOf(w, "sandbox")) {
      const tool = { ...w.calls[name], monthlyLeft: 1 };
      w.mood.running = true;
      const sent = await w.scanner.submitToSandbox({ target: bad, tool });
      assert.ok(sent.ok, name);
      assert.ok(sent.pollAfterMs > 0);
      // The submission used the month's last: its result can still be read.
      const ask = (submittedAt: string) =>
        w.scanner.sandboxResult({ tool: { ...tool, monthlyLeft: 0 }, reference: sent.reference, submittedAt });
      const now = w.clock.at;
      const running = await ask(at(now - scannerLimits.sandboxMs));
      assert.deepEqual([running.ok, running.ok && running.state], [true, "running"], name);
      const late = await ask(at(now - scannerLimits.sandboxMs - 1));
      assert.ok(late.ok && late.state === "done");
      assert.deepEqual(saidOf(late.verdicts[0]), ["time-limit", undefined]);
      w.mood.running = false;
      const done = await ask(at(now));
      assert.ok(done.ok && done.state === "done");
      const [v] = done.verdicts;
      assert.ok(v?.result === "found" && v.findings.length > 0, name);
      assert.deepEqual([v.tool, v.reference, v.engineFamily.includes(v.engine)], [name, sent.reference, true]);
      const clean = await w.scanner.submitToSandbox({ target: good, tool });
      assert.ok(clean.ok);
      const other = await w.scanner.sandboxResult({ tool, reference: clean.reference, submittedAt: at(now) });
      assert.ok(other.ok && other.state === "done");
      // Intelix scores the plain file as its maker's warning, short of a finding.
      assert.equal(other.verdicts[0]?.result, name === "sophos-intelix" ? "suspicious" : "clean", name);
    }
    assert.deepEqual(w.changed, [], "nothing is kept between the calls");
    const tool = w.calls["joe-sandbox"];
    for (const [reference, submittedAt] of [
      ["", at(NOW)],
      ["joe-1", "yesterday"],
    ] as const) {
      const answer = await w.scanner.sandboxResult({ tool, reference, submittedAt });
      assert.deepEqual(answer, { ok: false, code: "bad-result-request" });
    }
    const missing = { digest: "1".repeat(64), objects: [{ key: "files/no", bytes: 1, digest: "1".repeat(64) }] };
    assert.deepEqual(await w.scanner.submitToSandbox({ target: missing, tool }), { ok: false, code: "file-not-found" });
  },

  "a rebuilt file comes back with its type and what was removed, and is kept nowhere": async (_s, env) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const target = await stored(env.BUCKET, MACRO_DOCUMENT);
    const text = await stored(env.BUCKET, PLAIN);
    for (const name of await toolsOf(w, "rebuild")) {
      const tool = w.calls[name];
      const rebuilt = await w.scanner.rebuild({ target, tool });
      assert.ok(rebuilt.ok, name);
      assert.match(await new Response(rebuilt.bytes).text(), /^rebuilt/);
      assert.deepEqual(
        [rebuilt.contentType, rebuilt.removed, rebuilt.removedCount],
        ["application/msword", ["Macro"], 1],
      );
      assert.deepEqual(
        await w.scanner.rebuild({ target: text, tool }),
        { ok: false, code: "rebuild-unsupported" },
        name,
      );
    }
    for (const result of ["Not allowed", "Not sanitized", "Unsuccessful"]) {
      w.mood.instead.set("api.metadefender.com", (r) =>
        r.url.pathname.endsWith("/apikey/")
          ? json({ paid_mode: true, private_scanning: true })
          : json({ data_id: "md", sanitized: { progress_percentage: 100, result } }),
      );
      const refusal = { ok: false, code: "service-refused", status: 422 };
      assert.deepEqual(await w.scanner.rebuild({ target, tool: w.calls["opswat-deep-cdr"] }), refusal, result);
    }
    // The names together are longer than any header may be.
    const names = Array.from({ length: 300 }, (_, i) => `文書 n° ${i} ${"文".repeat(300)}`);
    w.mood.instead.set("halo.example.org", () => {
      const headers = { "x-sanitisation-items": JSON.stringify(names.map(encodeURIComponent)) };
      return new Response("rebuilt", { headers });
    });
    const many = await w.scanner.rebuild({ target, tool: w.calls["glasswall-halo"] });
    assert.ok(many.ok);
    assert.equal(await new Response(many.bytes).text(), "rebuilt");
    assert.ok(w.answered.every((answer) => answer.slice(0, answer.indexOf("}")).length < 1000));
    assert.equal(many.removed[0], encodeURIComponent(names[0] ?? "").slice(0, 200));
    assert.deepEqual([many.removed.length, many.removed[0]?.length, many.removedCount], [200, 200, 300]);
    assert.deepEqual(w.changed, []);
  },

  // canon:nnpd3w — Web reputation is looked up without the address leaving the team
  // canon:b9ywkf — An address check never sends the full address to anyone new
  "an address is told to Cloudflare in the team's own account, and to no one else: a list is looked in at home": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const { "cloudflare-intel": cloudflare, "google-web-risk": google } = w.calls;
    assert.deepEqual(
      await w.scanner.checkAddress({ address: "https://malware.testcategory.com/x", tool: cloudflare }),
      {
        ok: true,
        listed: true,
        categories: ["Security threats"],
        risks: ["Malware"],
        privacy: "own-cloudflare-account",
      },
    );
    const fine = await w.scanner.checkAddress({ address: "https://example.org/page", tool: cloudflare });
    assert.ok(fine.ok && !fine.listed);
    const answers = (body: object) => {
      w.mood.instead.set("api.cloudflare.com", () => json(body));
      return w.scanner.checkAddress({ address: "https://example.org/page", tool: cloudflare });
    };
    // An answer that says nothing of the address is not that it has no risk.
    for (const body of [
      { success: false, errors: [{ code: 1000 }] },
      {},
      { success: true, result: null },
      { success: true, result: { risk_types: "Malware" } },
    ]) {
      const refusal = { ok: false, code: "service-refused", status: 200 };
      assert.deepEqual(await answers(body), refusal, JSON.stringify(body));
    }
    const unnamed = await answers({ success: true, result: { risk_types: [{ id: 117 }] } });
    assert.deepEqual(unnamed.ok && unnamed.risks, ["117"], "a risk with no name is still a risk");
    const look = (address: string) => w.scanner.checkAddress({ address, tool: google });
    assert.deepEqual(await look(LISTED), { ok: false, code: "list-absent" });
    assert.equal((await w.scanner.refreshList(google)).ok, true);
    w.seen.length = 0;
    const hit = { ok: true, listed: true, categories: [], risks: ["MALWARE"], privacy: "hash-prefix" };
    assert.deepEqual(await look(LISTED), hit);
    assert.deepEqual(
      w.seen.map((r) => r.url.pathname),
      ["/v1/hashes:search"],
    );
    for (const spelled of [
      "https://a.b.testsafebrowsing.appspot.com:8443/s/./x/..//malware%252ehtml?q=1#part",
      "http://TESTSAFEBROWSING.appspot.com/s/%6dalware.html",
    ]) {
      assert.deepEqual(await look(spelled), hit, spelled);
    }
    w.seen.length = 0;
    const miss = await look("https://example.org/clean");
    assert.ok(miss.ok && !miss.listed);
    assert.equal(w.seen.length, 0, "with no match at home nothing is sent");
    const decoy = await look("https://decoy.example/");
    assert.ok(decoy.ok && !decoy.listed, "a prefix that matches is no risk until the maker confirms the whole hash");
    for (const r of w.seen) assert.ok(!/decoy|appspot|malware/.test(decodeURIComponent(r.url.href) + r.text));
    w.clock.at = NOW + scannerLimits.listMaxAgeMs + 1;
    assert.deepEqual(await look(LISTED), { ok: false, code: "list-stale" });
  },

  "an address that is not a public web address is refused, and nothing is asked": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    for (const address of [
      "ftp://example.org/",
      "https://localhost/x",
      "https://files.internal/",
      "http://10.0.0.5/",
      "http://0x7f.1/",
      "http://192.168.1.1/",
      "http://[::1]/",
      "http://[fd00::1]/",
      "https://user:pw@example.org/",
      "not an address",
      "https://printer/",
      "http://nas.lan/",
      "http://intranet.corp/",
      "http://router.home/",
      "http://x.onion./",
      "http://198.18.0.1/",
      "http://198.19.255.255/",
      "http://192.0.0.8/",
      "http://192.0.2.1/",
      "http://172.31.0.1/",
      "http://240.0.0.1/",
      "http://[ff02::1]/",
      "http://[100::1]/",
      "http://[2001:db8::1]/",
      "http://[2002:a00:1::]/",
      "http://[::ffff:10.0.0.1]/",
    ]) {
      const answer = await w.scanner.checkAddress({ address, tool: w.calls["cloudflare-intel"] });
      assert.deepEqual(answer, { ok: false, code: "bad-address" }, address);
    }
    assert.equal(w.seen.length, 0);
    const near = ["http://198.20.0.1/", "http://172.32.0.1/", "http://[2606:4700::1111]/", "http://[2002:808:808::]/"];
    for (const address of near) {
      const answer = await w.scanner.checkAddress({ address, tool: w.calls["cloudflare-intel"] });
      assert.equal(answer.ok, true, address);
    }
  },

  "a tool reached over the public network is not called at an address that is not public": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    for (const host of [
      "127.0.0.1",
      "localhost",
      "169.254.169.254",
      "10.0.0.5:8443",
      "[::1]",
      "metadata.google.internal",
      "2130706433",
    ]) {
      const tool = { ...w.calls["https-webhook"], host };
      const answer = await w.scanner.forwardCounts({ record: RECORD, tool });
      assert.deepEqual(answer, { ok: false, code: "host-not-public" }, host);
    }
    assert.equal(w.seen.length, 0);
    const target = await stored(env.BUCKET, EICAR);
    const own = await toolWorld(env.BUCKET, { tunnel: { fetch: async () => json({}, 401) } });
    const tool = { ...own.calls["metadefender-core"], host: "10.0.0.5" };
    const answer = await own.scanner.scanWith({ target, tool });
    assert.equal(answer.ok, true, "a tool behind the private connection is");
  },

  "a call to a tool that stalls ends when its time does": async (_s, env) => {
    const target = await stored(env.BUCKET, PLAIN);
    let asked = 0;
    const stalled = (says = ""): Partial<ToolWorld["deps"]> => ({
      connect: () => {
        asked++;
        return {
          // Says what it says, and then takes nothing and never ends.
          readable: new ReadableStream<Uint8Array>({
            start: (c) => (says === "" ? undefined : c.enqueue(bytesOf(says))),
          }),
          writable: new WritableStream<Uint8Array>({ write: () => new Promise<void>(() => {}) }),
          close: () => new Promise<void>(() => {}),
        };
      },
      fetch: () => {
        asked++;
        return new Promise<Response>(() => {});
      },
    });
    const late = async <T>(over: Partial<ToolWorld["deps"]>, call: (w: ToolWorld) => Promise<T>): Promise<T> => {
      const w = await toolWorld(env.BUCKET, over);
      asked = 0;
      const answer = call(w);
      await passing(w, scannerLimits.toolCallMs, () => asked > 0);
      return answer;
    };
    const scan = (tool: OfferedToolId) => (w: ToolWorld) => verdictsBy(w, tool, target);
    const limit = ["time-limit", undefined];
    assert.deepEqual((await late(stalled(), scan("icap"))).map(saidOf), [limit]);
    assert.deepEqual((await late(stalled("ICAP/1.0 204 No Content\r\n\r\n"), scan("icap"))).map(saidOf), [limit]);
    assert.deepEqual((await late(stalled(), scan("scanii"))).map(saidOf), [limit]);
    const counts = (w: ToolWorld) => w.scanner.forwardCounts({ record: RECORD, tool: w.calls["syslog-tls"] });
    assert.deepEqual(await late(stalled(), counts), { ok: false, code: "time-limit" });
    // A finding needs no more of the server, which may stop reading once it has one.
    const found = await toolWorld(env.BUCKET, stalled("ICAP/1.0 200 OK\r\nX-Virus-ID: Bad\r\n\r\n"));
    assert.deepEqual((await verdictsBy(found, "icap", target)).map(saidOf), ["found"]);
  },

  "a list is replaced only by one that is whole and holds to its checksum": async (_s, env) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const tool = w.calls["google-web-risk"];
    const listKeys = async () => (await env.BUCKET.list({ prefix: "reputation/" })).objects.map((o) => o.key).sort();
    w.mood.list = "unreadable";
    assert.deepEqual(await w.scanner.refreshList(tool), { ok: false, code: "list-unreadable" });
    w.mood.list = "sound";
    const first = await w.scanner.refreshList(tool);
    assert.ok(first.ok);
    assert.equal(first.fetchedAt, at(w.clock.at));
    const kept = await listKeys();
    w.mood.list = "bad-checksum";
    assert.deepEqual(await w.scanner.refreshList(tool), { ok: false, code: "list-checksum-mismatch" });
    w.mood.instead.set("webrisk.googleapis.com", () => json({}, 429));
    assert.deepEqual(await w.scanner.refreshList(tool), { ok: false, code: "service-refused", status: 429 });
    w.mood.instead.clear();
    assert.deepEqual(await listKeys(), kept);
    const version = await w.scanner.version();
    assert.ok(version.ok);
    assert.deepEqual(version.lists, [
      {
        id: tool.id,
        version: first.version,
        fetchedAt: first.fetchedAt,
        lastError: { code: "service-refused", status: 429 },
      },
    ]);
    const look = await w.scanner.checkAddress({ address: LISTED, tool });
    assert.ok(look.ok && look.listed, "the last good list is still looked in");
    w.mood.list = "sound";
    assert.equal((await w.scanner.refreshList(tool)).ok, true, "an update that changes nothing is taken");
    assert.equal((await listKeys()).length, kept.length);
    const again = await w.scanner.checkAddress({ address: LISTED, tool });
    assert.ok(again.ok && again.listed);
    assert.deepEqual(await w.scanner.refreshList(w.calls["cloudflare-intel"]), { ok: false, code: "no-local-list" });
    const unbound = await toolWorld(env.BUCKET, { store: null });
    assert.deepEqual(await unbound.scanner.refreshList(tool), { ok: false, code: "store-not-bound" });
    const lookup = await unbound.scanner.checkAddress({ address: LISTED, tool });
    assert.deepEqual(lookup, { ok: false, code: "store-not-bound" });
  },

  // canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
  "each log tool is sent the counts in its own form, with nothing beside them": async (_s, env) => {
    const want = JSON.stringify(RECORD);
    const { to } = RECORD.period;
    const message = `<110>1 ${to} - civicsmith - security-counts - ${want}`;
    const forms: Partial<Record<OfferedToolId, string>> = {
      "splunk-hec": `{"event":${want}}`,
      sentinel: `[${want}]`,
      "google-secops": JSON.stringify({
        inline_source: { logs: [{ data: btoa(want), log_entry_time: to, collection_time: to }] },
      }),
      elastic: `{"index":{"_index":"civicsmith-security-counts"}}\n${want}\n`,
      "syslog-tls": `${message.length} ${message}`,
      "https-webhook": want,
    };
    const w0 = await toolWorld(env.BUCKET);
    assert.deepEqual((await toolsOf(w0, "log")).sort(), Object.keys(forms).sort());
    for (const tool of await toolsOf(w0, "log")) {
      const w = await toolWorld(env.BUCKET);
      const sent = await w.scanner.forwardCounts({ record: RECORD, tool: w.calls[tool] });
      assert.deepEqual(sent, { ok: true, sentAt: at(NOW) }, tool);
      const bodies = [
        ...w.seen.filter((r) => !/\/token$/.test(r.url.pathname)).map((r) => r.text),
        ...w.opened.map((s) => new TextDecoder().decode(s.written())),
      ];
      assert.deepEqual(bodies, [forms[tool]], tool);
      assert.ok(w.opened.every((s) => s.tls && s.port === 6514));
      if (tool === "splunk-hec") assert.equal(w.seen[0]?.url.port, "8088");
    }
  },

  // canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
  "a record with anything but counts in it is refused by the field, and nothing is sent": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    const { period } = RECORD;
    const cases: [unknown, string][] = [
      [null, "record"],
      [{ ...RECORD, member: "m1" }, "member"],
      [{ ...RECORD, counts: { files_scanned: "12" } }, "counts.files_scanned"],
      [{ ...RECORD, counts: { files_scanned: -1 } }, "counts.files_scanned"],
      [{ ...RECORD, counts: { files_scanned: 1.5 } }, "counts.files_scanned"],
      [{ ...RECORD, counts: { file_name: 1 } }, "counts.file_name"],
      [{ ...RECORD, period: { from: period.to, to: period.from } }, "period.to"],
      [{ ...RECORD, period: { ...period, address: "x" } }, "period.address"],
      [{ ...RECORD, period: { from: "yesterday", to: period.to } }, "period.from"],
      [{ period }, "counts"],
    ];
    for (const [record, field] of cases) {
      const answer = await w.scanner.forwardCounts({ record: record as CountsRecord, tool: w.calls["splunk-hec"] });
      assert.deepEqual(answer, { ok: false, code: "counts-invalid", field });
    }
    assert.equal(w.seen.length, 0);
    const none = { period, counts: {} };
    assert.equal((await w.scanner.forwardCounts({ record: none, tool: w.calls["splunk-hec"] })).ok, true);
    assert.equal(new Set(countKinds).size, countKinds.length);
  },

  // canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
  "every tool offered passes its own test, which reads no stored file, and says what failed when it does not": async (
    _s,
    env,
  ) => {
    const outcomes = {
      eicar: "test-file-found",
      "macro-document": "macro-removed",
      "test-address": "test-address-listed",
      "zero-counts": "counts-accepted",
    };
    const w = await toolWorld(await emptied(env.BUCKET));
    for (const { tool, test } of await offered(w)) {
      const tested = await w.scanner.testTool(w.calls[tool]);
      assert.deepEqual(tested, { ok: true, passed: true, outcome: outcomes[test] }, tool);
    }
    const failing = async (tool: OfferedToolId, host: string, answer: () => Response) => {
      w.mood.instead.set(host, answer);
      const tested = await w.scanner.testTool(w.calls[tool]);
      w.mood.instead.delete(host);
      const { ok, passed, ...rest } = tested as { ok: boolean; passed: boolean };
      assert.deepEqual([ok, passed], [true, false]);
      return rest;
    };
    const scanii = "api-eu1.scanii.com";
    assert.deepEqual(await failing("scanii", scanii, () => json({}, 401)), { outcome: "service-refused", status: 401 });
    assert.deepEqual(await failing("scanii", scanii, () => json({ findings: [] })), { outcome: "test-file-missed" });
    const halo = "halo.example.org";
    assert.deepEqual(await failing("glasswall-halo", halo, () => new Response("x")), { outcome: "nothing-removed" });
    assert.deepEqual(await failing("glasswall-halo", halo, () => new Response("")), { outcome: "no-file-returned" });
    assert.deepEqual(await failing("glasswall-halo", halo, () => json({}, 415)), { outcome: "rebuild-unsupported" });
    const nothing = () => json({ success: true, result: [] });
    assert.deepEqual(await failing("cloudflare-intel", "api.cloudflare.com", nothing), {
      outcome: "test-address-missed",
    });
    const azure = "orgscans.blob.core.windows.net";
    const tag = "<Tag><Key>Malware Scanning scan result</Key><Value>Malicious</Value></Tag>";
    const keeping = (r: { method: string }) => new Response(tag, { status: r.method === "DELETE" ? 403 : 200 });
    w.mood.instead.set(azure, keeping);
    assert.deepEqual(await w.scanner.testTool(w.calls["defender-storage"]), {
      ok: true,
      passed: false,
      outcome: "copy-not-deleted",
    });
    w.mood.list = "bad-checksum";
    assert.deepEqual(await w.scanner.testTool(w.calls["google-web-risk"]), {
      ok: true,
      passed: false,
      outcome: "list-checksum-mismatch",
    });
    w.mood.running = true;
    assert.deepEqual(await w.scanner.testTool(w.calls.vmray), {
      ok: true,
      passed: false,
      outcome: "sandbox-still-running",
    });
    const unbound = await toolWorld(env.BUCKET, { store: null });
    assert.deepEqual(await unbound.scanner.testTool(unbound.calls["google-web-risk"]), {
      ok: true,
      passed: false,
      outcome: "store-not-bound",
    });
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  "an ICAP server is sent the file in chunks, over TLS when asked, and read by its status and headers": async (
    _s,
    env,
  ) => {
    const target = await stored(env.BUCKET, EICAR);
    const undecided = (said: string) => ({ code: "tool-undecided", said });
    const blocked = "ICAP/1.0 200 OK\r\nEncapsulated: res-hdr=0, res-body=20\r\n\r\nHTTP/1.1 403 Forbidden\r\n\r\n";
    const cases: [string, unknown, string[]?][] = [
      ["ICAP/1.0 204 No Content\r\n\r\n", "clean"],
      ["ICAP/1.0 200 OK\r\nEncapsulated: null-body=0\r\n\r\n", "clean"],
      [blocked.replace("403 Forbidden", "200 OK"), undecided("ICAP 200, HTTP 200")],
      [blocked, undecided("ICAP 200, HTTP 403")],
      ["ICAP/1.0 200 OK\r\nX-Infection-Found: Type=0; Resolution=2; Threat=Win.Test;\r\n\r\n", "found", ["Win.Test"]],
      ["ICAP/1.0 200 OK\r\nX-Virus-ID: Eicar-Signature\r\n\r\n", "found", ["Eicar-Signature"]],
      ["ICAP/1.0 500 Server Error\r\n\r\n", undecided("ICAP 500")],
      ["", ["service-unreachable", undefined]],
      // Cut short, an answer has not said what it had to say.
      ["ICAP/1.0 204", ["service-unreachable", undefined]],
      ["ICAP/1.0 200 OK\r\nX-Infecti", ["service-unreachable", undefined]],
      ["ICAP/1.0 200 OK\r\nEncapsulated: res-hdr=0, res-bo", ["service-unreachable", undefined]],
      ["ICAP/1.0 200 OK\r\nEncapsulated: res-hdr=0, res-body=20\r\n\r\nHTTP/1.1 4", ["service-unreachable", undefined]],
    ];
    for (const [answer, said, findings] of cases) {
      const w = await toolWorld(env.BUCKET, {}, answer);
      const [v] = await verdictsBy(w, "icap", target);
      assert.deepEqual(saidOf(v), said, answer);
      if (findings) assert.deepEqual(v?.result === "found" && v.findings, findings);
      const [socket] = w.opened;
      assert.deepEqual([socket?.host, socket?.port, socket?.tls], ["icap.example.org", 1344, false]);
      const sent = Buffer.from(socket?.written() ?? []).toString("latin1");
      assert.match(sent, /^RESPMOD icap:\/\/icap\.example\.org:1344\/avscan ICAP\/1\.0\r\n/);
      const eicar = Buffer.from(EICAR).toString("latin1");
      assert.ok(sent.endsWith(`\r\n\r\n${EICAR.length.toString(16)}\r\n${eicar}\r\n0\r\n\r\n`));
    }
    const w = await toolWorld(env.BUCKET);
    const { settings, ...icap } = w.calls.icap;
    await w.scanner.scanWith({ target, tool: { ...icap, settings: { ...settings, tls: "yes", service: "scan" } } });
    await w.scanner.scanWith({ target, tool: { ...icap, host: "icap.example.org:9000", settings: { ...settings } } });
    assert.deepEqual(
      w.opened.map((s) => [s.port, s.tls]),
      [
        [11_344, true],
        [9000, false],
      ],
    );
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  "a file scanned in the organization's own Azure storage is written under a random name and deleted after": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(env.BUCKET);
    const target = await stored(env.BUCKET, EICAR);
    await verdictsBy(w, "defender-storage", target);
    const blob = w.seen.filter((r) => r.url.hostname.startsWith("orgscans"));
    assert.deepEqual(
      blob.map((r) => [r.method, r.url.search]),
      [
        ["PUT", ""],
        ["GET", "?comp=tags"],
        ["DELETE", ""],
      ],
    );
    assert.match(blob[0]?.url.pathname ?? "", /^\/scans\/[0-9a-f-]{36}$/);
    assert.equal(new Set(blob.map((r) => r.url.pathname)).size, 1);
    assert.equal(sha256(blob[0]?.bytes ?? new Uint8Array()), target.digest);
    w.seen.length = 0;
    w.mood.instead.set("orgscans.blob.core.windows.net", (r) => new Response(r.method === "GET" ? "<Tags/>" : null));
    const [v] = await verdictsBy(w, "defender-storage", target);
    assert.deepEqual(saidOf(v), ["time-limit", undefined]);
    assert.equal(w.seen.at(-1)?.method, "DELETE", "the copy is not left behind when the time runs out");
    assert.equal(v?.copyLeft, undefined);
    let deletes = 0;
    const tag = "<Tag><Key>Malware Scanning scan result</Key><Value>Malicious</Value></Tag>";
    const deleting = (allowedAt: number) => {
      deletes = 0;
      w.seen.length = 0;
      w.mood.instead.set("orgscans.blob.core.windows.net", (r) => {
        const kept = r.method === "DELETE" && ++deletes < allowedAt;
        return new Response(tag, { status: kept ? 503 : 200 });
      });
      return verdictsBy(w, "defender-storage", target);
    };
    const [second] = await deleting(2);
    assert.deepEqual([saidOf(second), second?.copyLeft, deletes], ["found", undefined, 2], "a delete is tried again");
    const [never] = await deleting(Number.POSITIVE_INFINITY);
    const copy = w.seen
      .find((r) => r.method === "PUT")
      ?.url.pathname.split("/")
      .pop();
    assert.deepEqual([saidOf(never), never?.copyLeft], ["found", copy], "and a copy that stays is named");
  },

  "a tool on the organization's own network is reached only through the private connection": async (_s, env) => {
    const target = await stored(env.BUCKET, EICAR);
    const w0 = await toolWorld(env.BUCKET);
    const tunnel = w0.deps.tunnel;
    const w = await toolWorld(env.BUCKET, { tunnel, fetch: () => Promise.reject(new Error("the public network")) });
    const [v] = await verdictsBy(w, "metadefender-core", target);
    assert.equal(v?.result, "found");
    const none = await toolWorld(env.BUCKET, { tunnel: null });
    const answer = await none.scanner.scanWith({ target, tool: none.calls["metadefender-core"] });
    assert.deepEqual(answer, { ok: false, code: "tunnel-not-bound" });
  },
});
