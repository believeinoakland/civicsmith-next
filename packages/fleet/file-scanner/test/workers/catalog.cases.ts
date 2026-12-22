import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { CountsRecord, OfferedToolId, ToolCall, ToolCatalog, ToolStatement } from "../../contract.ts";
import { STATEMENT, type ToolWorld, toolWorld } from "./makers.ts";
import { EICAR, emptied, stored } from "./world.ts";

const RECORD: CountsRecord = {
  period: { from: "2026-10-07T10:00:00Z", to: "2026-10-07T11:00:00Z" },
  counts: { files_scanned: 1 },
};

async function catalogOf(w: ToolWorld): Promise<ToolCatalog> {
  const catalog = await w.scanner.tools();
  assert.ok(catalog.ok);
  return catalog;
}

export const Cases = casesObject({
  // canon:yb6yrq — The built-in scanner, the renderer and the catalog
  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  // canon:vzbf9v — A tool that shares samples is refused, and one whose handling is not stated is held back
  "the catalog offers tools of the five kinds, none of which shares samples, and says why it refuses or holds others":
    async (_s, env) => {
      const w = await toolWorld(env.BUCKET);
      const { offered, refused, held } = await catalogOf(w);
      const kinds = new Set(offered.flatMap((t) => t.kinds));
      assert.deepEqual(kinds, new Set(["scan", "rebuild", "sandbox", "web-reputation", "log"]));
      for (const { tool, handling, generic, sources } of offered) {
        assert.ok(handling.sharing === "none" || handling.sharing === "maker-research", tool);
        assert.deepEqual(handling.neverSends, ["file-name", "member-identity", "ip-address"], tool);
        assert.equal(handling.sends.length, 1, tool);
        assert.equal(sources.length > 0, !generic, `${tool} says where its maker states this`);
      }
      const all = [...offered, ...refused, ...held].map((t) => t.tool);
      assert.equal(new Set(all).size, all.length);
      assert.deepEqual(new Set(held.map((t) => t.missing)), new Set(["handling-not-stated"]));
    },

  // canon:nnpd3w — Web reputation is looked up without the address leaving the team
  "a tool that is told an address is Cloudflare's, in the team's own account": async (_s, env) => {
    const { offered } = await catalogOf(await toolWorld(env.BUCKET));
    const reputation = offered.filter((t) => t.kinds.includes("web-reputation"));
    assert.deepEqual(
      reputation.map((t) => [t.tool, t.handling.sends, t.handling.recipient]),
      [
        ["cloudflare-intel", ["address"], { code: "company-own-account", company: "Cloudflare, Inc." }],
        ["google-web-risk", ["hash-prefix"], { code: "company", company: "Google LLC" }],
      ],
    );
  },

  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  "each scanner says whether it runs on the organization's own servers": async (_s, env) => {
    const { offered } = await catalogOf(await toolWorld(env.BUCKET));
    const own = offered.filter((t) => t.kinds.includes("scan") && t.handling.ownServers).map((t) => t.tool);
    assert.deepEqual(own, ["metadefender-core", "defender-storage"]);
  },

  "a tool refused, held back or unknown is not called for anything, and a refused one says why": async (_s, env) => {
    const w = await toolWorld(env.BUCKET);
    const { refused, held } = await catalogOf(w);
    const target = await stored(env.BUCKET, EICAR);
    const every = async (tool: ToolCall, refusal: object): Promise<void> => {
      const { scanner } = w;
      const submittedAt = "2026-10-07T10:00:00Z";
      for (const answer of [
        await scanner.scanWith({ target, tool }),
        await scanner.submitToSandbox({ target, tool }),
        await scanner.sandboxResult({ tool, reference: "r", submittedAt }),
        await scanner.rebuild({ target, tool }),
        await scanner.checkAddress({ address: "https://example.org/", tool }),
        await scanner.refreshList(tool),
        await scanner.forwardCounts({ record: RECORD, tool }),
        await scanner.testTool(tool),
      ]) {
        assert.deepEqual(answer, refusal, tool.tool);
      }
    };
    for (const { tool, reason } of refused) {
      await every({ tool, id: "x" }, { ok: false, code: "tool-refused", reason });
    }
    for (const { tool } of held) await every({ tool, id: "x" }, { ok: false, code: "tool-held" });
    await every({ tool: "constructor", id: "x" }, { ok: false, code: "tool-unknown" });
    assert.equal(w.seen.length, 0);
  },

  "a call its tool cannot be asked with is refused by code, before anything is read or sent": async (_s, env) => {
    const w = await toolWorld(await emptied(env.BUCKET));
    const target = await stored(env.BUCKET, EICAR);
    const scan = (tool: OfferedToolId, more: Partial<ToolCall>) =>
      w.scanner.scanWith({ target, tool: { ...w.calls[tool], ...more } });
    const no = (code: string, field?: string) => ({ ok: false, code, ...(field === undefined ? {} : { field }) });
    const azure = w.calls["defender-storage"].settings;
    const icap = w.calls.icap.settings;
    const cases: [Awaited<ReturnType<typeof scan>>, object][] = [
      [await w.scanner.scanWith({ target, tool: w.calls.elastic }), no("kind-not-offered")],
      [await scan("scanii", { id: "../elsewhere" }), no("tool-id-malformed")],
      [await scan("scanii", { id: ".." }), no("tool-id-malformed")],
      [await scan("scanii", { region: "eu9" }), no("region-unknown")],
      [await scan("scanii", { region: "constructor" }), no("region-unknown")],
      [await scan("metadefender-core", { host: "" }), no("host-missing")],
      [await scan("metadefender-core", { host: "core.example.org/path" }), no("host-malformed")],
      [await scan("metadefender-core", { host: "http://core.example.org" }), no("host-malformed")],
      [await scan("metadefender-core", { host: "core.example.org:70000" }), no("host-malformed")],
      [await scan("metadefender-core", { host: "user:pw@core.example.org" }), no("host-has-credential")],
      [await scan("icap", { host: "icap.example.org:25" }), no("port-refused")],
      [await scan("defender-storage", { settings: { ...azure, container: "" } }), no("setting-missing", "container")],
      [
        await scan("defender-storage", { settings: { ...azure, storage_account: "a.example.org/" } }),
        no("setting-malformed", "storage_account"),
      ],
      [await scan("icap", { settings: { ...icap, engines: "clamav" } }), no("setting-malformed", "engines")],
      [await scan("icap", { settings: { ...icap, handling: "none" } }), no("setting-malformed", "handling")],
      [
        await scan("scanii", { credentials: { api_key: "SECRET-scanii-api_key" } }),
        no("credential-missing", "api_secret"),
      ],
      // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
      [await scan("sophos-intelix", { handlingConfirmed: false }), no("handling-not-confirmed")],
      [await scan("scanii", { monthlyLeft: 0 }), no("monthly-limit-reached")],
    ];
    for (const [answer, refusal] of cases) assert.deepEqual(answer, refusal);
    assert.equal(w.seen.length + w.opened.length, 0);
    assert.equal((await scan("scanii", { monthlyLeft: 1 })).ok, true);
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  // canon:vzbf9v — A tool that shares samples is refused, and one whose handling is not stated is held back
  "a generic tool is called only under its administrator's whole statement, and never when that shares samples": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(env.BUCKET);
    const { icap } = w.calls;
    const under = (statement: object, more: Partial<ToolCall> = {}) =>
      w.scanner.testTool({ ...icap, settings: { ...icap.settings, handling: statement }, ...more });
    for (const field of Object.keys(STATEMENT) as (keyof ToolStatement)[]) {
      const { [field]: _left, ...rest } = STATEMENT;
      assert.deepEqual(await under(rest), { ok: false, code: "handling-not-stated", field }, field);
    }
    for (const sharing of ["third-parties", "public"]) {
      assert.deepEqual(await under({ ...STATEMENT, sharing }), { ok: false, code: "shares-samples" });
    }
    const keeps = { ...STATEMENT, sharing: "maker-research" };
    assert.deepEqual(await under(keeps), { ok: false, code: "handling-not-confirmed" });
    assert.equal((await under(keeps, { handlingConfirmed: true })).ok, true);
    assert.equal(w.opened.length, 1);
  },

  "a setting the tool's entry does not name is never sent, and one that names another host reaches none": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(env.BUCKET);
    const hook = w.calls["https-webhook"];
    const settings = { ...hook.settings, note: "UNNAMED", host: "elsewhere.example", region: "UNNAMED" };
    const sent = await w.scanner.forwardCounts({ record: RECORD, tool: { ...hook, settings } });
    assert.equal(sent.ok, true);
    for (const r of w.seen) assert.ok(!`${r.url.href}${JSON.stringify(r.headers)}${r.text}`.match(/UNNAMED|elsewhere/));
    const { sentinel } = w.calls;
    const away = { ...sentinel, settings: { ...sentinel.settings, endpoint: "elsewhere.example" } };
    assert.deepEqual(await w.scanner.forwardCounts({ record: RECORD, tool: away }), {
      ok: false,
      code: "host-not-allowed",
    });
    assert.ok(!w.seen.some((r) => r.url.hostname === "elsewhere.example"));
  },
});
