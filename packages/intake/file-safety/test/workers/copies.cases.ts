// Safe copies: asking for one, making it, scanning it before it is handed over and again each week, and why there may
// be none; and what derived files leave behind when their document goes.
import assert from "node:assert/strict";
import { expungeDocument, limitToProjects } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askSafeCopy,
  askSafeView,
  removeSecurityTool,
  type SafeCopy,
  safeCopyBytes,
  safeCopyOf,
  verdictNotes,
} from "../../contract.ts";
import { pdf } from "./made.ts";
import {
  at,
  bytesOf,
  type CallerName,
  CLEAN,
  collected,
  everyRow,
  foundAs,
  HOUR,
  MINUTE,
  rebuilt,
  refusedWith,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const COPY = "rebuilt without its macros";
const ask = (w: World, who: CallerName, document: Id<string>, ...tools: readonly { readonly tool: string }[]) =>
  w.ask(who, askSafeCopy, { document, file: null, tools: tools.map(({ tool }) => tool) });
const copyOf = async (w: World, document: Id<string>): Promise<SafeCopy> =>
  (await w.done("ann", safeCopyOf, { document, file: null })) ?? assert.fail("no copy was asked for");
const open = async (w: World, who: CallerName, document: Id<string>) =>
  safeCopyBytes(w.safety, await w.as(who), { document, file: null });

export const Cases = casesObject({
  // canon:a6888d — When the original of a file opens
  // canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
  "a copy is rebuilt by the tool shown, scanned as its own file, and handed over with what was taken out": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    const document = await w.scanned("ann", "a stranger's file");
    assert.equal(await w.done("ann", safeCopyOf, { document, file: null }), null);
    refusedWith(await open(w, "ann", document), "not_made");
    const asked = value(await ask(w, "bo", document, tool));
    assert.deepEqual(asked, { of: sha256("a stranger's file"), copy: "waiting", since: at(w.clock.now()) });
    await w.settle();
    const made = await copyOf(w, document);
    assert.deepEqual(made, {
      of: sha256("a stranger's file"),
      copy: "made",
      tool: "opswat-deep-cdr",
      digest: sha256(COPY),
      size: COPY.length,
      mediaType: "application/pdf",
      removed: ["JavaScript"],
      removedInAll: 1,
      made: at(w.clock.now()),
    });
    const handed = value(await open(w, "cy", document));
    assert.deepEqual([handed.digest, handed.size, handed.mediaType], [sha256(COPY), COPY.length, "application/pdf"]);
    assert.deepEqual(await collected(handed.bytes), bytesOf(COPY));
    assert.deepEqual(
      value(await ask(w, "ann", document)),
      made,
      "one that is made is answered, whatever tools are given",
    );
    const [note] = (await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 9 })).items;
    assert.deepEqual([note?.looked, note?.tool, note?.result], ["copy", "clamav", "clean"]);
    assert.ok(!everyRow(w).includes('"bo"'));
  },

  // canon:a6888d — When the original of a file opens
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  "a file under a scan hold may have a copy, and one with no verdict may not": async (state, env) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    w.scanner.say("clamav", "bad", foundAs("Win.Macro"));
    const bad = await w.scanned("ann", "bad");
    value(await ask(w, "ann", bad, tool));
    await w.settle();
    value(await open(w, "ann", bad));
    w.scanner.say("clamav", "locked", { result: "encrypted", type: "zip" });
    for (const document of [await w.scanned("ann", "locked"), await w.bring("ann", "just come")]) {
      refusedWith(await ask(w, "ann", document, tool), "no_verdict");
      refusedWith(await open(w, "ann", document), "no_verdict");
    }
  },

  // canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
  "a copy not found clean at first is kept back, one found bad later too, and it may be made anew": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    w.scanner.say("clamav", COPY, foundAs("Win.Still"));
    const document = await w.scanned("ann", "a file");
    value(await ask(w, "ann", document, tool));
    await w.settle();
    const kept = await copyOf(w, document);
    assert.deepEqual(kept.copy === "kept_back" && [kept.note.looked, kept.note.result], ["copy", "found"]);
    refusedWith(await open(w, "ann", document), "not_made");
    assert.equal(await w.why(document), null, "what is found in a copy is not in the file");
    w.scanner.say("clamav", COPY, CLEAN);
    assert.equal(value(await ask(w, "ann", document, tool)).copy, "waiting");
    await w.settle();
    value(await open(w, "ann", document));
    w.scanner.say("clamav", COPY, foundAs("Win.New"));
    await w.pass(WEEK + HOUR);
    assert.equal((await copyOf(w, document)).copy, "kept_back");
    refusedWith(await open(w, "ann", document), "not_made");
    await w.pass(HOUR);
    assert.equal(await w.holdsDerived(sha256(COPY)), false, "the bytes of one kept back go");
  },

  // canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
  "a copy with no clean scan of the week is scanned before it opens, and stays shut where that cannot be": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    const document = await w.scanned("ann", "a file");
    value(await ask(w, "ann", document, tool));
    await w.settle();
    w.clock.advance(WEEK + MINUTE);
    w.scanner.answers.scan = { ok: false, code: "worker-unreachable", status: null };
    refusedWith(await open(w, "ann", document), "scan_not_fresh");
    w.scanner.answers.scan = () => new Promise(() => undefined);
    refusedWith(await open(w, "ann", document), "scan_pending");
    const again = await world(state, env, { startedAt: w.clock.now() });
    value(await open(again, "ann", document));
    const targets = again.scanner
      .called("scan")
      .map(({ given }) => (given[0] as readonly { digest: string }[])[0]?.digest);
    assert.deepEqual(targets, [sha256(COPY)]);
  },

  "why a copy could not be made is said, and one that may go well later is tried again by itself": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    const cases = [
      ["rebuild-unsupported", "kind_not_rebuilt"],
      ["too-large", "too_large"],
      ["host-not-allowed", "host-not-allowed"],
    ] as const;
    for (const [code, why] of cases) {
      w.scanner.answers.rebuild = { ok: false, code };
      const document = await w.scanned("ann", `file ${code}`);
      value(await ask(w, "ann", document, tool));
      await w.settle();
      const copy = await copyOf(w, document);
      assert.deepEqual(copy.copy === "not_made" && copy.why, why);
      assert.equal(value(await ask(w, "ann", document, tool)).copy, "waiting", "asked again, it is tried again");
      await w.settle();
    }
    w.scanner.answers.rebuild = { ok: false, code: "worker-unreachable", status: null };
    const document = await w.scanned("ann", "a later one");
    value(await ask(w, "ann", document, tool));
    await w.settle();
    assert.equal((await copyOf(w, document)).copy, "waiting");
    w.scanner.answers.rebuild = () => rebuilt(new Uint8Array(51 * 1_048_576));
    await w.pass(HOUR);
    const large = await copyOf(w, document);
    assert.deepEqual(large.copy === "not_made" && large.why, "too_large");
    w.scanner.answers.rebuild = () => rebuilt(COPY);
    const off = await w.scanned("ann", "a last one");
    value(await ask(w, "ann", off, tool));
    await w.done("adm", removeSecurityTool, { tool: tool.tool });
    await w.settle();
    const none = await copyOf(w, off);
    assert.deepEqual(none.copy === "not_made" && none.why, "no_longer_on");
  },

  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "a copy of limited material is its receiver's to ask for, and none is made of material limited since": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    const kept = await w.scanned("ann", "in confidence", { limitedTo: [TIPS] });
    const { copyTools } = await w.shown("bo", kept);
    assert.deepEqual(copyTools, { tools: null, why: "not_the_receiver", askInstead: "ann" });
    refusedWith(await ask(w, "bo", kept, tool), "not_the_receiver");
    value(await ask(w, "ann", kept, tool));
    await w.settle();
    assert.equal(value(await ask(w, "bo", kept)).copy, "made");
    value(await open(w, "bo", kept));
    refusedWith(await open(w, "cy", kept), "document_unknown");

    const document = await w.scanned("ann", "open at first");
    value(await ask(w, "cy", document, tool));
    await w.done("ann", limitToProjects, { documents: [document], projects: [TIPS], reason: "I was asked to" });
    await w.settle();
    const since = await copyOf(w, document);
    assert.deepEqual(since.copy === "not_made" && since.why, "limited_since");
    assert.deepEqual(w.scanner.sentTo("open at first"), []);
  },

  "a copy is refused for want of a tool, a session, a document or a file": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "a file");
    refusedWith(await ask(w, "ann", document), "no_tool_on");
    const tool = await w.tool("opswat-deep-cdr", { monthlyBudget: 1 });
    refusedWith(await ask(w, "ann", document), "tools_changed");
    refusedWith(await ask(w, "ann", "none" as Id<string>, tool), "document_unknown");
    const x = { document, file: "x" };
    refusedWith(await w.ask("ann", askSafeCopy, { ...x, tools: [] }), "file_unknown");
    refusedWith(await w.ask("ann", safeCopyOf, x), "file_unknown");
    refusedWith(await w.ask("ann", safeCopyOf, { document: "none", file: null }), "document_unknown");
    const ann = await w.as("ann");
    refusedWith(await safeCopyBytes(w.safety, ann, x), "file_unknown");
    refusedWith(await safeCopyBytes(w.safety, ann, null as never), "arguments_malformed");
    for (const who of ["run", "away"] as const) refusedWith(await open(w, who, document), "not_a_session");
    value(await ask(w, "ann", document, tool));
    await w.settle();
    const other = await w.scanned("ann", "another file");
    refusedWith(await ask(w, "ann", other, tool), "budget_spent");
    w.here.gone.add("ann");
    refusedWith(await w.ask(ann, askSafeCopy, { document, file: null, tools: [] }), "not_a_session");
    refusedWith(await w.ask(ann, safeCopyOf, { document, file: null }), "not_a_session");
  },

  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  "a rebuilder of the organization's own that works on every file makes each its copy": async (state, env) => {
    const w = await world(state, env);
    const { CATALOG } = await import("./scanner.ts");
    const own = CATALOG.offered.find(({ tool }) => tool === "metadefender-core")?.handling;
    w.scanner.answers.tools = {
      ...CATALOG,
      offered: CATALOG.offered.map((one) => (one.tool === "opswat-deep-cdr" && own ? { ...one, handling: own } : one)),
    };
    await w.tool("opswat-deep-cdr", { everyFile: true });
    const document = await w.scanned("ann", "a file");
    assert.equal((await copyOf(w, document)).copy, "made");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what is held of an expunged document goes with it, its view and copy too, and another of the same bytes keeps its own":
    async (state, env) => {
      const w = await world(state, env);
      const tool = await w.tool("opswat-deep-cdr");
      const body = pdf();
      const kept = await w.scanned("ann", body, { limitedTo: [TIPS] });
      const open_ = await w.scanned("cy", body);
      for (const document of [kept, open_]) {
        value(await ask(w, "ann", document, tool));
        await w.done("ann", askSafeView, { document, file: null });
      }
      await w.settle();
      const view = await w.done("ann", askSafeView, { document: open_, file: null });
      const drawn = view.view === "pages" ? view.digest : assert.fail(view.view);
      const gone = (document: Id<string>) =>
        w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "it must go" });
      await gone(kept);
      assert.ok(!everyRow(w).includes(kept));
      await w.pass(2 * HOUR);
      assert.deepEqual([await w.holdsDerived(drawn), await w.holdsDerived(sha256(COPY))], [true, true]);
      value(await open(w, "cy", open_));
      await gone(open_);
      assert.ok(!everyRow(w).includes(open_));
      await w.pass(2 * HOUR);
      assert.deepEqual([await w.holdsDerived(drawn), await w.holdsDerived(sha256(COPY))], [false, false]);
    },

  // canon:0c6kn6 — Purge
  "a purge of a document takes what is held of it, and its derived files go at the next runs": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", pdf());
    await w.done("ann", askSafeView, { document, file: null });
    await w.settle();
    const view = await w.done("ann", askSafeView, { document, file: null });
    const drawn = view.view === "pages" ? view.digest : assert.fail(view.view);
    value(await w.purge({ form: "bundle", bundle: document }));
    assert.ok(!everyRow(w).includes(document));
    await w.pass(2 * HOUR);
    assert.equal(await w.holdsDerived(drawn), false);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file that its rebuilder was given as other bytes goes out of use": async (state, env) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    const document = await w.scanned("ann", "a file");
    value(await ask(w, "ann", document, tool));
    w.scanner.answers.rebuild = { ok: false, code: "digest-mismatch" };
    await w.settle();
    const copy = await copyOf(w, document);
    assert.deepEqual(copy.copy === "not_made" && copy.why, "file_unreadable");
    assert.equal(await w.why(document), "file_altered");
    refusedWith(await ask(w, "ann", document, tool), "no_verdict");
  },

  // canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
  "a copy not scanned again for the same reason adds no note": async (state, env) => {
    const w = await world(state, env);
    const tool = await w.tool("opswat-deep-cdr");
    const document = await w.scanned("ann", "a file");
    value(await ask(w, "ann", document, tool));
    await w.settle();
    w.scanner.answers.scan = { ok: false, code: "scanner-absent" };
    await w.pass(2 * WEEK);
    const { items } = await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 50 });
    assert.deepEqual(
      items.filter(({ looked }) => looked === "copy").map(({ result }) => result),
      ["not_scanned", "clean"],
    );
  },
});
