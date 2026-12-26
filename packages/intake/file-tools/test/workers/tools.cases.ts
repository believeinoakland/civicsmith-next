// The team's tools: the catalog, adding, testing and removing one, every state one goes through, what the door to them
// lets out, what is kept current for them, and what administrators are told.
import assert from "node:assert/strict";
import type { CountsRecord, ToolCall } from "@civicsmith/fleet-file-scanner";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ReadItem } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addSecurityTool,
  FILE_TOOLS_PACKAGE,
  MONTHLY_BUDGET,
  removeSecurityTool,
  securityTools,
  startFileTools,
  testSecurityTool,
  toolCatalog,
} from "../../contract.ts";
import {
  at,
  CATALOG,
  CLEAN,
  DUES,
  foundAs,
  HOUR,
  MINUTE,
  refusedWith,
  TIPS,
  value,
  type Who,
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
const of = async (w: World, who: Who, name: string): Promise<readonly ReadItem[]> =>
  (await w.items(who, FILE_TOOLS_PACKAGE)).filter(({ kind }) => String(kind.name) === name);
const acts = (item: ReadItem | undefined) => item?.options.map(({ op }) => String(op.name));
const expunge = (w: World, document: Id<string>) =>
  w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "it must go" });
const deeperCheckOf = async (w: World, document: Id<string>) =>
  (await w.shown("ann", document)).deeperCheck ?? assert.fail("no check is held");

/** Work that waits until a case ends it. */
function heldOpen(): { readonly ended: Promise<void>; end(): void } {
  let end: () => void = () => undefined;
  const ended = new Promise<void>((resolve) => {
    end = resolve;
  });
  return { ended, end: () => end() };
}

export const Cases = casesObject({
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "every act on the tools is an administrator's, in their own session, and the door is filled once": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const adding = await w.adding("scanii", REGION);
    const tries = [
      (who: string) => w.ask(who, toolCatalog, {}),
      (who: string) => w.ask(who, securityTools, {}),
      (who: string) => w.ask(who, addSecurityTool, adding),
      (who: string) => w.ask(who, testSecurityTool, { tool: "x" }),
      (who: string) => w.ask(who, removeSecurityTool, { tool: "x" }),
    ];
    for (const act of tries) refusedWith(await act("ann"), "not_an_administrator");
    const adm = w.here.members.get("adm") ?? assert.fail("nobody administers");
    adm.active = false;
    for (const act of tries) refusedWith(await act("adm"), "not_a_session");
    refusedWith(startFileTools(w.start), "registration_refused", {
      package: "@civicsmith/intake-file-safety",
      packageCode: "outside_tools_registered",
    });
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
    assert.deepEqual(w.keeps(FILE_TOOLS_PACKAGE, "the api_key"), []);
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
        await not(
          `handling_missing_${code}`,
          "icap",
          generic(Object.fromEntries(Object.entries(STATED).filter(([name]) => name !== part))),
        );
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
    const { use } = await w.shown("ann", document);
    assert.equal(use.use === "held" && use.why, "scan_hold");
  },

  // canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  "a tool goes through its states as they are told of, and is sent files in one alone, while its budget lasts": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const added = value(await add(w, "metadefender-core", { ...HOST, everyFile: true, monthlyBudget: 3 }));
    const { tool } = added;
    const test = async () => (await w.done("adm", testSecurityTool, { tool })).state;
    let files = 0;
    /** Whether a file brought in now is sent to the tool, and how the tool stands then. */
    const next = async () => {
      files += 1;
      await w.scanned("ann", `file ${files}`);
      const [now] = await w.done("adm", securityTools, {});
      return [w.scanner.sentTo(`file ${files}`).length > 0, now?.state, now?.budgetSpent];
    };
    const offering = (offered: typeof CATALOG.offered): void => {
      w.scanner.answers.tools = { ...CATALOG, offered };
    };
    const changed = CATALOG.offered.map((one) => ({
      ...one,
      handling: { ...one.handling, fileRetention: "not-stated" as const },
    }));
    assert.deepEqual(await next(), [false, "untested", false]);
    assert.equal(await test(), "on");
    assert.deepEqual(await next(), [true, "on", false]);

    w.scanner.answers.scanWith = { ok: false, code: "private-mode-not-honored" };
    assert.deepEqual(await next(), [true, "switched_off", false]);
    delete w.scanner.answers.scanWith;
    assert.deepEqual(await next(), [false, "switched_off", false]);
    w.scanner.answers.testTool = { ok: true, passed: false, outcome: "test-file-missed" };
    assert.equal(await test(), "test_failed");
    assert.deepEqual(await next(), [false, "test_failed", false]);
    delete w.scanner.answers.testTool;
    assert.equal(await test(), "on");

    assert.deepEqual(await next(), [true, "on", true], "the third call was the last of the month");
    assert.deepEqual(await next(), [false, "on", true]);
    await w.pass(10 * 24 * HOUR);
    assert.deepEqual(await next(), [true, "on", false], "a new month has a budget of its own");

    offering(changed);
    assert.deepEqual(await next(), [false, "handling_changed", false]);
    const tests = w.scanner.called("testTool").length;
    assert.equal(await test(), "handling_changed");
    offering(CATALOG.offered);
    assert.deepEqual(await next(), [false, "handling_changed", false], "the statement it had before ends nothing");
    offering([]);
    assert.equal(await test(), "not_offered");
    assert.deepEqual(await next(), [false, "not_offered", false]);
    assert.equal(w.scanner.called("testTool").length, tests, "neither is tested");
    offering(CATALOG.offered);
    assert.equal(await test(), "on", "offered again it is untested, and then passes");
    offering([]);
    await test();
    offering(changed);
    assert.equal(await test(), "handling_changed", "offered again under another statement");

    // Added again under the statement as it is now, it is used.
    await w.done("adm", removeSecurityTool, { tool });
    assert.equal((await w.tool("metadefender-core", HOST)).state, "on");
  },

  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "a tool turned off, spent or barred while a file is on its way to it is sent nothing": async (state, env) => {
    const w = await world(state, env);
    /** Has a check asked for by cy, and something done during the last wait before its file would go. */
    const during = async (
      body: string,
      tool: { readonly tool: string },
      act: (document: Id<string>) => Promise<unknown>,
      catalog: Awaited<ReturnType<World["scanner"]["scanner"]["tools"]>> = CATALOG,
    ) => {
      const document = await w.scanned("ann", body);
      await w.check("cy", document, tool);
      const { ended, end } = heldOpen();
      w.scanner.answers.tools = async () => {
        await ended;
        return catalog;
      };
      await w.settle();
      delete w.scanner.answers.tools;
      await act(document);
      assert.deepEqual(w.scanner.sentTo(body), []);
      end();
      await new Promise((resolve) => setTimeout(resolve, 0));
      await w.settle();
      assert.deepEqual(w.scanner.sentTo(body), []);
      return document;
    };
    const passed = async (document: Id<string>) => (await deeperCheckOf(w, document)).passedOver;

    const company = await w.tool("scanii", { ...REGION, monthlyBudget: 2 });
    const limited = await during("limited", company, (document) => w.limit(document));
    assert.deepEqual(await passed(limited), [{ tool: "scanii", why: "limited_since" }]);
    // Whoever may have it sent asks anew, and it goes.
    await w.check("ann", limited, company);
    await w.settle();
    assert.deepEqual(w.scanner.sentTo("limited"), ["scanii"]);

    await during("expunged", company, (document) => expunge(w, document));

    const spent = await during("spent", company, async () => {
      await w.check("ann", await w.scanned("ann", "another"), company);
      await w.settle();
      assert.deepEqual(w.scanner.sentTo("another"), ["scanii"]);
    });
    assert.deepEqual(await passed(spent), [{ tool: "scanii", why: "budget_spent" }]);
    await w.done("adm", removeSecurityTool, { tool: company.tool });

    const removed = await w.tool("scanii", REGION);
    const off = await during("removed", removed, () => w.done("adm", removeSecurityTool, { tool: removed.tool }));
    assert.deepEqual(await passed(off), [{ tool: "scanii", why: "no_longer_on" }]);
    // The same where the scanner then does not say what it offers.
    const again = await w.tool("scanii", REGION);
    const remove = () => w.done("adm", removeSecurityTool, { tool: again.tool });
    const gone = await during("removed, unanswered", again, remove, { ok: false, code: "scanner-absent" });
    assert.deepEqual(await passed(gone), [{ tool: "scanii", why: "no_longer_on" }]);

    // What a sandbox was sent already is asked for, though its budget is spent and the document limited since.
    const box = await w.tool("joe-sandbox", { monthlyBudget: 1 });
    const sent = await w.scanned("ann", "sent before");
    await w.check("cy", sent, box);
    await w.settle();
    await w.limit(sent);
    await w.pass(2 * MINUTE);
    const { ended } = await deeperCheckOf(w, sent);
    assert.deepEqual([w.scanner.sentTo("sent before"), ended?.result], [["joe-sandbox"], "clean"]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a tool's use counts only the files the administrator may see, and an expunged one's goes with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.tool("metadefender-core", { ...HOST, everyFile: true, monthlyBudget: 2 });
    const open = await w.scanned("ann", "open");
    await w.scanned("ann", "kept", { limitedTo: [TIPS, DUES] });
    const shown = async () => {
      const [tool] = await w.done("adm", securityTools, {});
      return [tool?.usedThisMonth, tool?.budgetSpent];
    };
    assert.deepEqual(await shown(), [1, true]);
    await expunge(w, open);
    assert.deepEqual(w.keeps(FILE_TOOLS_PACKAGE, open), []);
    assert.deepEqual(await shown(), [0, true]);
  },

  // canon:nnpd3w — Web reputation is looked up without the address leaving the team
  "a reputation tool's list is fetched as it is turned on and every six hours, and one with none is left alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.fetched("ann", "https://records.example.gov/minutes", "the minutes");
    assert.equal(w.scanner.called("checkAddress").length, 0);
    await w.tool("cloudflare-intel");
    await w.settle();
    assert.equal(w.scanner.called("refreshList").length, 1);
    assert.equal(w.scanner.called("checkAddress").length, 1, "an address held already is looked up");
    await w.pass(13 * HOUR);
    assert.equal(w.scanner.called("refreshList").length, 3);
    w.scanner.answers.refreshList = { ok: false, code: "no-local-list" };
    await w.pass(48 * HOUR);
    assert.equal(w.scanner.called("refreshList").length, 4);
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a reputation tool's list whose fetch is cut short is fetched again within minutes": async (state, env) => {
    const w = await world(state, env);
    const { ended, end } = heldOpen();
    w.scanner.answers.refreshList = async () => {
      await ended;
      throw new Error("cut short");
    };
    await w.tool("cloudflare-intel");
    await w.settle();
    delete w.scanner.answers.refreshList;
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await w.pass(10 * MINUTE);
    assert.equal(w.scanner.called("refreshList").length, 2);
  },

  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "what a reputation tool said before it went off counts no more once it is on again": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", "https://records.example.gov/minutes", "the minutes");
    const threat = async () => (await w.shown("ann", document)).threat;
    const { tool } = await w.tool("cloudflare-intel");
    await w.settle();
    assert.equal((await threat()).threat, "low");
    // Tested while it is on, what it said stands.
    await w.done("adm", testSecurityTool, { tool });
    assert.equal((await threat()).threat, "low");
    w.scanner.answers.testTool = { ok: true, passed: false, outcome: "service-refused", status: 401 };
    await w.done("adm", testSecurityTool, { tool });
    delete w.scanner.answers.testTool;
    await w.done("adm", testSecurityTool, { tool });
    const waiting = await threat();
    assert.deepEqual(waiting.threat === "high" && waiting.reasons, ["address_waiting"]);
    await w.settle();
    assert.equal((await threat()).threat, "low");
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
      const { tool } = await w.tool("splunk-hec");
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
      // Tested while it is on, it is still owed the hours it was not sent.
      await w.done("adm", testSecurityTool, { tool });
      await w.pass(2 * HOUR);
      const sent = records().slice(failed);
      assert.deepEqual(
        sent.map(({ period }) => period.from.slice(11, 16)),
        ["10:00", "11:00", "12:00"],
      );
      // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
      assert.ok(!JSON.stringify(records()).includes("secret"));
    },

  "a tool's test that leaves a copy behind is a failed one": async (state, env) => {
    const w = await world(state, env);
    w.scanner.answers.testTool = { ok: true, passed: false, outcome: "copy-not-deleted" };
    assert.equal((await w.tool("scanii", REGION)).state, "test_failed");
  },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  "administrators are told of a tool in trouble while it lasts, once for each time, and of nothing it was sent": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("metadefender-core", { ...HOST, everyFile: true, monthlyBudget: 2 });
    const trouble = (who: Who = "adm") => of(w, who, "security_tool_in_trouble");
    assert.deepEqual(await trouble(), []);
    w.scanner.answers.scanWith = { ok: false, code: "private-mode-not-honored" };
    const document = await w.scanned("ann", "a file", { name: "secret name" });
    const [off] = await trouble();
    assert.deepEqual([off?.summary.code, acts(off)], ["switched_off", ["test_security_tool", "remove_security_tool"]]);
    assert.ok(!JSON.stringify(off).includes(document) && !JSON.stringify(off).includes("secret"));
    assert.deepEqual(await trouble("ann"), []);
    await w.done("adm", testSecurityTool, { tool: tool.tool });
    assert.deepEqual(await trouble(), []);
    await w.scanned("ann", "another file");
    // Its budget was two calls, both made: it is off, and that is what is told.
    assert.deepEqual(
      (await trouble()).map(({ summary }) => summary.code),
      ["switched_off"],
    );
    assert.notEqual((await trouble())[0]?.id, off?.id, "off a second time is another item");
    delete w.scanner.answers.scanWith;
    await w.done("adm", testSecurityTool, { tool: tool.tool });
    const [spent] = await trouble();
    assert.deepEqual([spent?.summary.code, acts(spent)], ["budget_spent", ["remove_security_tool"]]);
    w.clock.advance(10 * 24 * HOUR);
    assert.deepEqual(await trouble(), [], "a new month has a budget of its own");
    w.scanner.answers.tools = { ...CATALOG, offered: [] };
    await w.scanned("ann", "a third file");
    assert.deepEqual(
      (await trouble()).map(({ summary }) => summary.code),
      ["not_offered"],
    );
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  "a copy the scanner could not delete is a to-do for administrators, by its random name alone": async (state, env) => {
    const w = await world(state, env);
    const core = await w.tool("metadefender-core", HOST);
    w.scanner.answers.scanWith = ({ target }) => ({
      ok: true,
      verdicts: [{ ...w.scanner.verdict("metadefender-core", target.digest, CLEAN), copyLeft: "blob-7f3a" }],
    });
    const document = await w.scanned("ann", "a file");
    await w.check("ann", document, core);
    await w.settle();
    const [item] = await of(w, "adm", "copy_left_behind");
    assert.deepEqual(
      [item?.subject.id, item?.door, item?.addressed],
      ["blob-7f3a", "general_resolve", [{ to: "administrators" }]],
    );
    assert.ok(!JSON.stringify(item).includes(document));
    assert.deepEqual(await of(w, "ann", "copy_left_behind"), []);
  },
});
