// The scanner as administrators see it and what they ask of it, how signatures are kept while there are none, and what
// goes on while no outside tool is registered.
import assert from "node:assert/strict";
import type { ScannerVersion } from "@civicsmith/fleet-file-scanner";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askDeeperCheck, askSafeCopy, fetchSignatures, scannerState, startFileSafety } from "../../contract.ts";
import {
  at,
  DUES,
  foundAs,
  HOUR,
  MINUTE,
  PAGE,
  refusedWith,
  START,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

/** What the scanner says of itself, but for what a case changes of its signatures. */
const versionWith = async (w: World, signatures: Partial<ScannerVersion["signatures"]>): Promise<ScannerVersion> => {
  const version = await w.scanner.scanner.version();
  if (!version.ok) assert.fail(version.code);
  return { ...version, signatures: { ...version.signatures, ...signatures } };
};

export const Cases = casesObject({
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  "what the scanner is and asking it for signatures are an administrator's, in their own session": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const adm = await w.as("adm");
    const tries = [
      (who: "ann" | typeof adm) => w.ask(who, scannerState, {}),
      (who: "ann" | typeof adm) => w.ask(who, fetchSignatures, {}),
    ];
    for (const act of tries) refusedWith(await act("ann"), "not_an_administrator");
    w.here.gone.add("adm");
    for (const act of tries) refusedWith(await act(adm), "not_a_session");
  },

  // canon:m3nb22 — A count is a disclosure
  "the scanner's figures count only the files the administrator may see": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "*", foundAs("Win.Test"));
    await w.scanned("ann", "open");
    await w.scanned("ann", "kept", { limitedTo: [TIPS, DUES] });
    const waits = await w.bring("ann", "waits");
    await w.bring("ann", "waits unseen", { limitedTo: [TIPS] });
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

  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  "while no outside tool is registered nothing is sent, every ask is refused, and the grade counts no list": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { noDoor: true });
    const document = await w.fetched("ann", PAGE, "the minutes");
    await w.settle();
    const { deeperTools, copyTools, threat } = await w.shown("ann", document);
    const none = { tools: null, why: "no_tool_on", askInstead: null };
    assert.deepEqual([deeperTools, copyTools, threat], [none, none, { threat: "low" }]);
    const asked = { document, file: null, tools: [] };
    refusedWith(await w.ask("ann", askDeeperCheck, asked), "no_tool_on");
    refusedWith(await w.ask("ann", askSafeCopy, asked), "no_tool_on");
    await w.pass(WEEK + HOUR);
    assert.deepEqual([...new Set(w.scanner.calls.map(({ method }) => method))], ["scan"]);
  },
});
