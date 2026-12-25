// The team's tools: the catalog, adding, testing and removing one, what becomes of one whose maker's statement changes,
// and what is kept current for them; and the scanner as administrators see it.
import assert from "node:assert/strict";
import type { CountsRecord, ScannerVersion, ToolCall } from "@civicsmith/fleet-file-scanner";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addSecurityTool,
  fetchSignatures,
  MONTHLY_BUDGET,
  removeSecurityTool,
  scannerState,
  securityTools,
  startFileSafety,
  testSecurityTool,
  toolCatalog,
} from "../../contract.ts";
import {
  at,
  CATALOG,
  DUES,
  everyRow,
  foundAs,
  HOUR,
  MINUTE,
  PAGE,
  refusedWith,
  START,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const HOST = { host: "scan.city.example" };
const REGION = { region: "eu1" };
const add = async (w: World, offered: string, given: Parameters<World["adding"]>[1] = {}) =>
  w.ask("adm", addSecurityTool, await w.adding(offered, given));
const STATED = {
  recipient: "our own server",
  region: "here",
  fileRetention: "none",
  resultRetention: "a week",
  ownServers: true,
  sharing: "none",
};
const generic = (handling: object) => ({ host: "icap.city.example", settings: { engines: ["x"], handling } as never });
/** What the scanner says of itself, but for what a case changes of its signatures. */
const versionWith = async (w: World, signatures: Partial<ScannerVersion["signatures"]>): Promise<ScannerVersion> => {
  const version = await w.scanner.scanner.version();
  if (!version.ok) assert.fail(version.code);
  return { ...version, signatures: { ...version.signatures, ...signatures } };
};

export const Cases = casesObject({
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "every act on the tools and the scanner is an administrator's, in their own session": async (state, env) => {
    const w = await world(state, env);
    const adding = await w.adding("scanii", REGION);
    const adm = await w.as("adm");
    const tries = [
      (who: "ann" | typeof adm) => w.ask(who, toolCatalog, {}),
      (who: "ann" | typeof adm) => w.ask(who, securityTools, {}),
      (who: "ann" | typeof adm) => w.ask(who, addSecurityTool, adding),
      (who: "ann" | typeof adm) => w.ask(who, testSecurityTool, { tool: "x" }),
      (who: "ann" | typeof adm) => w.ask(who, removeSecurityTool, { tool: "x" }),
      (who: "ann" | typeof adm) => w.ask(who, scannerState, {}),
      (who: "ann" | typeof adm) => w.ask(who, fetchSignatures, {}),
    ];
    for (const act of tries) refusedWith(await act("ann"), "not_an_administrator");
    w.here.gone.add("adm");
    for (const act of tries) refusedWith(await act(adm), "not_a_session");
  },

  // canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  "the catalog shows what is offered with its handling, what is refused and why, and what is held back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const catalog = await w.done("adm", toolCatalog, {});
    assert.equal(catalog.readOn, "2026-12-01");
    assert.deepEqual(catalog.refused, [{ tool: "jotti", why: "shares-samples" }]);
    assert.deepEqual(catalog.heldBack, ["votiro"]);
    const scanii = catalog.offered.find(({ offered }) => offered === "scanii");
    assert.deepEqual(scanii?.regions, ["us1", "eu1"]);
    assert.deepEqual(scanii?.handling, CATALOG.offered.find(({ tool }) => tool === "scanii")?.handling);
    assert.equal(new Set(catalog.offered.map(({ seen }) => seen)).size, catalog.offered.length);
    w.scanner.answers.tools = { ok: false, code: "scanner-absent" };
    refusedWith(await w.ask("adm", toolCatalog, {}), "scanner_absent");
    w.scanner.answers.tools = { ok: false, code: "answer-unreadable" };
    refusedWith(await w.ask("adm", toolCatalog, {}), "scanner_unreachable");
  },

  // canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
  // canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
  "a tool is added untested, its keys sealed and never shown, and is used once it passes its maker's test": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const added = value(await add(w, "scanii", REGION));
    assert.deepEqual(
      [added.state, added.tested, added.addedBy, added.region, added.monthlyBudget, added.usedThisMonth],
      ["untested", null, "adm", "eu1", 900, 0],
    );
    assert.equal(MONTHLY_BUDGET.usual, 900);
    const file = await w.scanned("ann", "a file");
    assert.equal((await w.shown("ann", file)).deeperTools.tools, null);
    const tested = await w.done("adm", testSecurityTool, { tool: added.tool });
    assert.deepEqual(
      [tested.state, tested.tested],
      ["on", { at: at(w.clock.now()), outcome: "test-file-found", status: null }],
    );
    const [call] = w.scanner.called("testTool");
    const sent = call?.given[0] as ToolCall;
    assert.deepEqual(
      [sent.tool, sent.id, sent.region, sent.credentials],
      ["scanii", added.tool, "eu1", { api_key: "the api_key" }],
    );
    assert.ok(!everyRow(w).includes("the api_key"));
    assert.ok(!JSON.stringify(await w.done("adm", securityTools, {})).includes("the api_key"));

    w.scanner.answers.testTool = { ok: true, passed: false, outcome: "service-refused", status: 401 };
    const failed = await w.done("adm", testSecurityTool, { tool: added.tool });
    assert.deepEqual(
      [failed.state, failed.tested?.outcome, failed.tested?.status],
      ["test_failed", "service-refused", 401],
    );
    assert.equal((await w.shown("ann", file)).deeperTools.tools, null);
    const outcomes = [
      [{ ok: false, code: "scanner-absent" }, "scanner_absent"],
      [{ ok: false, code: "worker-unreachable", status: null }, "scanner_unreachable"],
      [{ ok: false, code: "host-not-public" }, "host-not-allowed"],
      [{ ok: false, code: "credential-missing", field: "api_key" }, "service-refused"],
    ] as const;
    for (const [answer, outcome] of outcomes) {
      w.scanner.answers.testTool = answer;
      const { tested } = await w.done("adm", testSecurityTool, { tool: added.tool });
      assert.equal(tested?.outcome, outcome);
    }
  },

  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  "a tool is not added against the catalog, unseen, unconfirmed, or without what it is asked with, each by its code":
    async (state, env) => {
      const w = await world(state, env);
      const not = async (code: string, offered: string, given: Parameters<World["adding"]>[1] = {}) =>
        refusedWith(await add(w, offered, given), code);
      await not("tool_unlisted", "no-such-tool");
      await not("tool_refused", "jotti");
      await not("tool_held_back", "votiro");
      await not("handling_not_shown", "scanii", { ...REGION, seen: "x" });
      await not("keeping_not_confirmed", "sophos-intelix");
      await not("not_own_servers", "scanii", { ...REGION, everyFile: true });
      await not("region_unknown", "scanii");
      await not("region_unknown", "scanii", { region: "mars" });
      await not("region_unknown", "joe-sandbox", REGION);
      await not("host_missing", "metadefender-core");
      for (const host of ["me:pw@scan.example", "https://scan.example", "scan.example:0", "scan.example:25", "a b"])
        await not("host_refused", "metadefender-core", { host });
      for (const host of ["10.0.0.4", "127.0.0.1", "192.168.1.1:443", "169.254.169.254", "localhost", "scanner.local"])
        await not("host_refused", "icap", { ...generic(STATED), host });
      await not("host_refused", "joe-sandbox", HOST);
      for (const monthlyBudget of [0, -1, 1.5, 100_001])
        await not("budget_malformed", "scanii", { ...REGION, monthlyBudget });
      await not("setting_unknown", "scanii", { ...REGION, settings: { colour: "red" } });
      await not("setting_unknown", "scanii", { ...REGION, credentials: { api_key: "k", token: "t" } });
      await not("setting_missing_engines", "icap", { host: "icap.city.example", settings: { handling: STATED } });
      await not("setting_malformed_engines", "icap", {
        host: "icap.city.example",
        settings: { engines: [], handling: STATED },
      });
      await not("credential_missing_api_key", "scanii", { ...REGION, credentials: {} });
      await not("credential_missing_api_key", "scanii", { ...REGION, credentials: { api_key: " " } });
      for (const [part, code] of [
        ["recipient", "recipient"],
        ["region", "region"],
        ["fileRetention", "file_retention"],
        ["resultRetention", "result_retention"],
        ["ownServers", "own_servers"],
        ["sharing", "sharing"],
      ] as const)
        await not(`handling_missing_${code}`, "icap", generic({ ...STATED, [part]: undefined }));
      await not("shares_samples", "icap", generic({ ...STATED, sharing: "public" }));
      await not("keeping_not_confirmed", "icap", generic({ ...STATED, sharing: "maker-research" }));
      const sound = await w.adding("scanii", REGION);
      w.scanner.answers.tools = { ok: false, code: "scanner-absent" };
      refusedWith(await w.ask("adm", addSecurityTool, sound), "scanner_absent");
      w.scanner.answers.tools = { ok: false, code: "worker-unreachable", status: 500 };
      refusedWith(await w.ask("adm", addSecurityTool, sound), "scanner_unreachable");
      assert.deepEqual(await w.done("adm", securityTools, {}), []);
      // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
      delete w.scanner.answers.tools;
      const { sharing: _, ...unasked } = STATED;
      const log = value(await add(w, "https-webhook", { host: "log.city.example", settings: { handling: unasked } }));
      assert.deepEqual(
        [log.handling.sharing, log.handling.recipient],
        [{ value: "no-sample-sent" }, { said: "our own server" }],
      );
    },

  "no tool is added where no key is set to seal its secrets under": async (state, env) => {
    const w = await world(state, env, { unsealed: true });
    refusedWith(await add(w, "scanii", REGION), "secrets_unready");
    assert.deepEqual(await w.done("adm", securityTools, {}), []);
  },

  // canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
  "a tool removed is never called again, its keys are gone, and what it found stays": async (state, env) => {
    const w = await world(state, env);
    const tool = await w.tool("metadefender-core", { ...HOST, everyFile: true });
    w.scanner.say("metadefender-core", "bad", foundAs("Trojan"));
    const document = await w.scanned("ann", "bad");
    assert.deepEqual(await w.done("adm", removeSecurityTool, { tool: tool.tool }), { removed: tool.tool });
    refusedWith(await w.ask("adm", removeSecurityTool, { tool: tool.tool }), "tool_unknown");
    refusedWith(await w.ask("adm", testSecurityTool, { tool: tool.tool }), "tool_unknown");
    const { sealedSecrets } = await import("@civicsmith/kernel-credentials");
    assert.ok(sealedSecrets(w.start.secrets).every(({ destroyed }) => destroyed !== null));
    const sent = w.scanner.called("scanWith").length;
    await w.scanned("ann", "another");
    assert.equal(w.scanner.called("scanWith").length, sent);
    assert.equal(await w.why(document), "scan_hold");
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "a tool whose statement changed, or that is offered no more, is sent nothing from then on, untested": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const changed = await w.tool("metadefender-core", { ...HOST, everyFile: true });
    const gone = await w.tool("scanii", REGION);
    w.scanner.answers.tools = {
      ...CATALOG,
      offered: CATALOG.offered
        .filter(({ tool }) => tool !== "scanii")
        .map((one) =>
          one.tool === "metadefender-core"
            ? { ...one, handling: { ...one.handling, fileRetention: "not-stated" as const } }
            : one,
        ),
      held: [{ tool: "scanii", missing: "sharing-not-stated" }],
    };
    await w.scanned("ann", "a file");
    assert.deepEqual(w.scanner.sentTo("a file"), []);
    const states = async () => (await w.done("adm", securityTools, {})).map(({ state }) => state);
    assert.deepEqual(await states(), ["handling_changed", "not_offered"]);
    const tests = w.scanner.called("testTool").length;
    for (const { tool } of [changed, gone]) await w.done("adm", testSecurityTool, { tool });
    assert.deepEqual(await states(), ["handling_changed", "not_offered"]);
    assert.equal(w.scanner.called("testTool").length, tests);
    // Added again under the statement as it is now, it is used.
    await w.done("adm", removeSecurityTool, { tool: changed.tool });
    assert.equal((await w.tool("metadefender-core", HOST)).state, "on");
  },

  // canon:m3nb22 — A count is a disclosure
  "a tool's use and the scanner's figures count only the files the administrator may see": async (state, env) => {
    const w = await world(state, env);
    await w.tool("metadefender-core", { ...HOST, everyFile: true });
    w.scanner.say("clamav", "*", foundAs("Win.Test"));
    w.scanner.say("metadefender-core", "*", { result: "unknown", cause: { code: "engine-error" } });
    await w.scanned("ann", "open");
    await w.scanned("ann", "kept", { limitedTo: [TIPS, DUES] });
    const waits = await w.bring("ann", "waits");
    await w.bring("ann", "waits unseen", { limitedTo: [TIPS] });
    const [tool] = await w.done("adm", securityTools, {});
    assert.deepEqual([tool?.usedThisMonth, tool?.budgetSpent], [1, false]);
    w.clock.advance(25 * HOUR);
    const shown = await w.done("adm", scannerState, {});
    assert.deepEqual(
      [shown.waiting, shown.overdue, shown.waitingSince, shown.held],
      [1, 1, (await w.use("ann", waits)).since, [{ why: "scan_hold", files: 1 }]],
    );
    assert.equal(await w.why(waits), "awaiting_scan");
    assert.equal(shown.scanner.answers && shown.scanner.engine, "1.5.1");
    w.scanner.answers.version = { ok: false, code: "scanner-absent" };
    assert.deepEqual((await w.done("adm", scannerState, {})).scanner, { answers: false, why: "scanner_absent" });
    w.scanner.answers.version = { ok: false, code: "worker-unreachable", status: null };
    assert.deepEqual((await w.done("adm", scannerState, {})).scanner, { answers: false, why: "scanner_unreachable" });
  },

  // canon:yb6yrq — The built-in scanner, the renderer and the catalog
  "new signatures are asked for now, but not twice in a quarter of an hour or while a look is under way": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ask = () => w.ask("adm", fetchSignatures, {});
    assert.deepEqual(value(await ask()), { begun: true });
    w.scanner.answers.version = await versionWith(w, { lastAttempt: at(START - 14 * MINUTE) });
    refusedWith(await ask(), "signatures_recent");
    w.scanner.answers.version = await versionWith(w, { running: { stage: "download", since: at(START) } });
    refusedWith(await ask(), "signatures_under_way");
    w.scanner.answers.version = await versionWith(w, { requestedAt: at(START), running: null });
    refusedWith(await ask(), "signatures_under_way");
    w.scanner.answers.version = { ok: false, code: "store-unavailable" };
    refusedWith(await ask(), "files_unavailable");
    w.scanner.answers.version = { ok: false, code: "scanner-absent" };
    refusedWith(await ask(), "scanner_absent");
    delete w.scanner.answers.version;
    w.scanner.answers.startMirror = { ok: false, code: "store-not-bound" };
    refusedWith(await ask(), "files_unavailable");
    w.scanner.answers.startMirror = { ok: false, code: "route-unknown", build: null };
    refusedWith(await ask(), "scanner_unreachable");
  },

  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  "while the scanner has no signatures they are asked for every six hours, and no longer once it has": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.answers.scan = (targets) => ({
      ok: true,
      verdicts: targets.map(({ digest }) =>
        w.scanner.verdict("clamav", digest, {
          result: "not-scanned",
          reason: digest === sha256("a huge file") ? "too-large" : "signatures-absent",
        }),
      ),
    });
    w.scanner.answers.version = await versionWith(w, { versions: null, lastAttempt: null });
    await w.scanned("ann", "a file");
    assert.equal(w.scanner.called("startMirror").length, 1);
    await w.pass(5 * HOUR);
    assert.equal(w.scanner.called("startMirror").length, 1);
    await w.pass(2 * HOUR);
    assert.equal(w.scanner.called("startMirror").length, 2);
    // What is said of another file says nothing of the signatures.
    await w.scanned("ann", "a huge file");
    await w.pass(6 * HOUR);
    assert.equal(w.scanner.called("startMirror").length, 3);
    delete w.scanner.answers.scan;
    delete w.scanner.answers.version;
    await w.pass(24 * HOUR);
    assert.equal(w.scanner.called("startMirror").length, 3);
  },

  // canon:nnpd3w — Web reputation is looked up without the address leaving the team
  "a reputation tool's list is fetched as it is turned on and every six hours, and one with none is left alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.tool("cloudflare-intel");
    await w.settle();
    assert.equal(w.scanner.called("refreshList").length, 1);
    await w.pass(13 * HOUR);
    assert.equal(w.scanner.called("refreshList").length, 3);
    w.scanner.answers.refreshList = { ok: false, code: "no-local-list" };
    await w.pass(48 * HOUR);
    assert.equal(w.scanner.called("refreshList").length, 4);
  },

  // canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
  "a log tool is sent the figures of each whole hour once, one that can't be read left out, and later if it fails":
    async (state, env) => {
      const asked: string[] = [];
      const w = await world(state, env, {
        figures: async (from) => {
          asked.push(from);
          return { signin: 4, rate: 0 };
        },
      });
      await w.tool("splunk-hec");
      w.scanner.say("clamav", "bad", foundAs("Win.Test"));
      await w.scanned("ann", "bad", { name: "secret name" });
      const records = () =>
        w.scanner.called("forwardCounts").map(({ given }) => (given[0] as { readonly record: CountsRecord }).record);
      assert.equal(records().length, 0);
      await w.pass(31 * MINUTE);
      const [first] = records();
      assert.deepEqual(first?.period, { from: "2026-12-22T09:00:00.000Z", to: "2026-12-22T10:00:00.000Z" });
      assert.deepEqual(first?.counts, {
        files_scanned: 1,
        files_found: 1,
        holds_placed: 1,
        holds_released: 0,
        deeper_checks: 0,
        sandbox_submissions: 0,
        safe_views: 0,
        safe_copies: 0,
        reputation_listed: 0,
        signin: 4,
        rate: 0,
      });
      assert.equal(asked.length, 1);
      w.scanner.answers.forwardCounts = { ok: false, code: "service-unreachable" };
      await w.pass(HOUR + 20 * MINUTE);
      const failed = records().length;
      assert.ok(failed > 2, "it is tried again");
      delete w.scanner.answers.forwardCounts;
      await w.pass(2 * HOUR);
      const sent = records().slice(failed);
      assert.deepEqual(
        sent.map(({ period }) => period.from.slice(11, 16)),
        ["10:00", "11:00", "12:00"],
      );
      // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
      assert.ok(!JSON.stringify(records()).includes("secret"));
    },

  "with nothing to do file safety wants no wake, and it is started once over one capture": async (state, env) => {
    const w = await world(state, env);
    assert.equal(w.alarm(), null);
    refusedWith(startFileSafety(w.start), "registration_refused", {
      package: "@civicsmith/intake-captured-files",
      packageCode: "use_reader_registered",
    });
    await w.fetched("ann", PAGE, "the minutes");
    assert.notEqual(w.alarm(), null);
  },

  "a tool's test that leaves a copy behind is a failed one": async (state, env) => {
    const w = await world(state, env);
    w.scanner.answers.testTool = { ok: true, passed: false, outcome: "copy-not-deleted" };
    assert.equal((await w.tool("scanii", REGION)).state, "test_failed");
  },
});
