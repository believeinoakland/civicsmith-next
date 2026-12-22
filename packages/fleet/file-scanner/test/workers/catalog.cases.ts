import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type {
  CountsRecord,
  Handling,
  OfferedToolId,
  SharingStatement,
  ToolCall,
  ToolCatalog,
  ToolStatement,
} from "../../contract.ts";
import { catalogOf, entries, catalog as real } from "../../src/tools/catalog.ts";
import { STATEMENT, sharingAs, type ToolWorld, toolWorld } from "./makers.ts";
import { EICAR, emptied, stored } from "./world.ts";

const RECORD: CountsRecord = {
  period: { from: "2026-10-07T10:00:00Z", to: "2026-10-07T11:00:00Z" },
  counts: { files_scanned: 1 },
};

async function shown(w: ToolWorld): Promise<ToolCatalog> {
  const catalog = await w.scanner.tools();
  assert.ok(catalog.ok);
  return catalog;
}

export const Cases = casesObject({
  // canon:yb6yrq — The built-in scanner, the renderer and the catalog
  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "the catalog offers tools of the five kinds, none of which shares samples, and says why it refuses or holds others":
    async (_s, env) => {
      const w = await toolWorld(env.FILES);
      const { offered, refused, held } = await shown(w);
      const kinds = new Set(offered.flatMap((t) => t.kinds));
      assert.deepEqual(kinds, new Set(["scan", "rebuild", "sandbox", "web-reputation", "log"]));
      for (const { tool, handling, generic, sources } of offered) {
        assert.equal(handling.sharing.value === "not-stated", generic && !handling.sends.includes("counts"), tool);
        assert.deepEqual(handling.neverSends, ["file-name", "member-identity", "ip-address"], tool);
        assert.equal(handling.sends.length, 1, tool);
        assert.equal(sources.length > 0, !generic, `${tool} says where its maker states this`);
      }
      const all = [...offered, ...refused, ...held].map((t) => t.tool);
      assert.equal(new Set(all).size, all.length);
      assert.deepEqual(new Set(held.map((t) => t.missing)), new Set(["sharing-not-stated"]));
    },

  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  "a tool whose maker is silent on sample sharing is held whatever is accepted, and one whose maker states it is offered":
    async (_s, env) => {
      const target = await stored(env.FILES, EICAR);
      const among = (sharing: SharingStatement) =>
        toolWorld(env.FILES, {
          catalog: catalogOf(entries.map((e) => (e.tool === "metadefender-cloud" ? sharingAs(e, sharing) : e))),
        });
      const silent = await among({ value: "not-stated" });
      const tool = { ...silent.calls["metadefender-cloud"], handlingConfirmed: true };
      const { offered, held } = await shown(silent);
      assert.ok(!offered.some((t) => t.tool === tool.tool));
      assert.deepEqual(
        held.filter((t) => t.tool === tool.tool),
        [{ tool: "metadefender-cloud", missing: "sharing-not-stated" }],
      );
      const settings = { handling: STATEMENT };
      for (const asked of [tool, { ...tool, settings }]) {
        assert.deepEqual(await silent.scanner.scanWith({ target, tool: asked }), { ok: false, code: "tool-held" });
        assert.deepEqual(await silent.scanner.testTool(asked), { ok: false, code: "tool-held" });
      }
      assert.equal(silent.seen.length, 0);

      const said = { page: "https://maker.example/", readOn: "2026-10-07", words: "made up for the tests" };
      const stating = await among({ value: "none", said });
      const entry = (await shown(stating)).offered.find((t) => t.tool === tool.tool);
      assert.deepEqual(entry?.handling.sharing, { value: "none", said });
      // Its region is not stated either: that is shown, and holds nothing back.
      assert.equal(entry?.handling.region, "not-stated");
      assert.equal((await stating.scanner.scanWith({ target, tool })).ok, true);
    },

  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "every tool of the real catalog has its maker's words on sample sharing, is sent no sample, or is held": async () => {
    for (const { tool, generic, sources, handling } of entries) {
      const { sharing } = handling;
      assert.equal(sources.length > 0, !generic, tool);
      assert.equal(
        real.offered.some((t) => t.tool === tool),
        generic || sharing.value !== "not-stated",
        tool,
      );
      assert.equal(
        real.held.some((t) => t.tool === tool),
        !generic && sharing.value === "not-stated",
        tool,
      );
      if (sharing.value === "no-sample-sent") assert.deepEqual(handling.sends, ["counts"], tool);
      if (!("said" in sharing)) continue;
      assert.equal(new URL(sharing.said.page).protocol, "https:", tool);
      assert.match(sharing.said.readOn, /^\d{4}-\d\d-\d\d$/, tool);
      assert.ok(sharing.said.words.trim() !== "", tool);
    }
    type Rest = Omit<Handling, "sharing">;
    const rest = {} as Rest;
    // @ts-expect-error a handling statement that leaves out sample sharing does not compile
    const without: Handling = rest;
    // @ts-expect-error nor does a value that does not quote its maker
    const unquoted: SharingStatement = { value: "none" };
    // @ts-expect-error nor an entry for a tool that shares
    const shares: SharingStatement["value"] = "third-parties";
    assert.ok(without && unquoted && shares);
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "a maker's log tool, sent counts and never a sample, is offered and called, with what its maker leaves unstated shown":
    async (_s, env) => {
      const w = await toolWorld(env.FILES, { catalog: real });
      const logs = (await shown(w)).offered.filter((t) => t.kinds.includes("log") && !t.generic);
      assert.deepEqual(
        logs.map((t) => t.tool),
        ["splunk-hec", "sentinel", "google-secops", "elastic"],
      );
      for (const { tool, handling } of logs) {
        assert.deepEqual(handling.sharing, { value: "no-sample-sent" }, tool);
        assert.equal(handling.subProcessors, "not-stated", tool);
        assert.equal((await w.scanner.forwardCounts({ record: RECORD, tool: w.calls[tool] })).ok, true, tool);
      }
    },

  // canon:nnpd3w — Web reputation is looked up without the address leaving the team
  "a tool that is told an address is Cloudflare's, in the team's own account": async (_s, env) => {
    const { offered } = await shown(await toolWorld(env.FILES));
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
    const { offered } = await shown(await toolWorld(env.FILES));
    const own = offered.filter((t) => t.kinds.includes("scan") && t.handling.ownServers).map((t) => t.tool);
    assert.deepEqual(own, ["metadefender-core", "defender-storage"]);
  },

  "a tool refused, held back or unknown is not called for anything, and a refused one says why": async (_s, env) => {
    const w = await toolWorld(env.FILES);
    const { refused, held } = await shown(w);
    const target = await stored(env.FILES, EICAR);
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
    const w = await toolWorld(await emptied(env.FILES));
    const target = await stored(env.FILES, EICAR);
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
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "a generic tool is called only under its administrator's whole statement, and never when that shares samples": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(env.FILES);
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
    const silent = { ok: false, code: "handling-not-stated", field: "sharing" };
    assert.deepEqual(await under({ ...STATEMENT, sharing: "not-stated" }, { handlingConfirmed: true }), silent);
    const keeps = { ...STATEMENT, sharing: "maker-research" };
    assert.deepEqual(await under(keeps), { ok: false, code: "handling-not-confirmed" });
    assert.equal((await under(keeps, { handlingConfirmed: true })).ok, true);
    assert.equal(w.opened.length, 1);
  },

  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "a generic log tool is sent no sample, so what is done with samples is not asked and holds nothing back": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(env.FILES);
    const { sharing: _left, ...statement } = STATEMENT;
    for (const id of ["syslog-tls", "https-webhook"] as const) {
      const entry = (await shown(w)).offered.find((t) => t.tool === id);
      assert.deepEqual(entry?.handling.sharing, { value: "no-sample-sent" }, id);
      const under = (handling: object) =>
        w.scanner.forwardCounts({
          record: RECORD,
          tool: { ...w.calls[id], settings: { ...w.calls[id].settings, handling } },
        });
      for (const stated of [statement, { ...statement, sharing: "public" }, { ...statement, sharing: "unknown" }])
        assert.equal((await under(stated)).ok, true, id);
      // How it treats what it is sent is stated all the same.
      const { resultRetention: _unsaid, ...rest } = statement;
      assert.deepEqual(await under(rest), { ok: false, code: "handling-not-stated", field: "resultRetention" }, id);
    }
  },

  "a setting the tool's entry does not name is never sent, and one that names another host reaches none": async (
    _s,
    env,
  ) => {
    const w = await toolWorld(env.FILES);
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
