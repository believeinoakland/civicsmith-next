// Whether a file may be used: from its arrival to its scan, what keeps it out, what withdraws it, and what is told then.
import assert from "node:assert/strict";
import { partsOf } from "@civicsmith/intake-gathering";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { provideOp } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  objectForUse,
  openOriginal,
  readForUse,
  releaseHold,
  scannerState,
  standingHolds,
  startFileSafety,
  takeBackRelease,
  useChangesAfter,
  useOf,
  useReader,
  verdictNotes,
} from "../../contract.ts";
import {
  at,
  CATALOG,
  CLEAN,
  DAY,
  everyRow,
  foundAs,
  HOUR,
  heldOpen,
  id,
  MINUTE,
  PAGE,
  refusedWith,
  START,
  TIPS,
  value,
  WEEK,
  warnedOf,
  world,
} from "./support.ts";

const OPENING = { offset: 0, length: 100 };

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  "a file is out of use from its arrival, saying since when, and in use once it is scanned clean": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "the minutes");
    w.clock.advance(MINUTE);
    assert.deepEqual(await w.use("ann", document), {
      use: "held",
      why: "awaiting_scan",
      since: at(START),
      limit: null,
      next: ["wait"],
    });
    const ann = await w.as("ann");
    refusedWith(await readForUse(w.safety, ann, document, null, OPENING), "file_not_in_use", { why: "awaiting_scan" });
    refusedWith(await objectForUse(w.safety, ann, document, null), "file_not_in_use", { why: "awaiting_scan" });
    const held = value(heldAndVisible(w.start.record, ann, document));
    assert.equal(held.held === "bundle" && held.heldFor, "awaiting_scan");

    await w.settle();
    const use = await w.use("ann", document);
    assert.deepEqual(use, { use: "released", since: at(w.clock.now()), by: "clear_verdict", releases: [] });
    const read = value(await readForUse(w.safety, ann, document, null, { offset: 4, length: 100 }));
    assert.deepEqual([new TextDecoder().decode(read.bytes), read.size], ["minutes", 11]);
    const object = value(await objectForUse(w.safety, ann, document, sha256("the minutes")));
    assert.deepEqual([object.bytes, object.digest], [11, sha256("the minutes")]);
    assert.equal(object.key, w.start.keyOf("captured", sha256("the minutes")));
    refusedWith(await readForUse(w.safety, ann, document, null, { offset: 50, length: 1 }), "range_malformed");
  },

  "a document nobody may see, a file it does not hold and a digest that is none are told apart only where they may be":
    async (state, env) => {
      const w = await world(state, env);
      const kept = await w.scanned("ann", "in confidence", { limitedTo: [TIPS] });
      const [ann, cy] = [await w.as("ann"), await w.as("cy")];
      const other = sha256("another file");
      for (const unseen of [kept, id("INFO-2026-abcdefgh12345678"), id("no id")])
        refusedWith(useOf(w.safety, cy, unseen, null), "document_unknown");
      refusedWith(useOf(w.safety, ann, kept, other), "file_unknown");
      refusedWith(await readForUse(w.safety, cy, kept, null, OPENING), "document_unknown");
      refusedWith(await readForUse(w.safety, ann, kept, other, OPENING), "file_unknown");
      refusedWith(await objectForUse(w.safety, cy, kept, null), "document_unknown");
      refusedWith(await objectForUse(w.safety, ann, kept, other), "file_unknown");
      const notes = { file: null, after: null, limit: 10 };
      refusedWith(await w.ask("cy", verdictNotes, { ...notes, document: kept }), "document_unknown");
      refusedWith(await w.ask("ann", verdictNotes, { ...notes, document: kept, file: other }), "file_unknown");
      refusedWith(await w.ask("ann", verdictNotes, { ...notes, document: kept, file: "x" }), "file_unknown");
      refusedWith(await w.ask("ann", verdictNotes, { ...notes, document: kept, after: "gone" }), "position_malformed");
    },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  "a call for a member who is away may ask whether a file is in use, and read one that is": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const away = await w.as("away");
    assert.equal(value(useOf(w.safety, away, document, null)).use, "released");
    assert.equal(value(await readForUse(w.safety, away, document, null, OPENING)).size, 11);
  },

  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "the reader the record asks holds for the first cause of any file asked about, and for no file at all": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const [good, bad] = [await w.scanned("ann", "good"), await w.scanned("ann", "bad")];
    const read = useReader(w.safety);
    assert.deepEqual(read(good, [sha256("good")]), { use: "released" });
    assert.deepEqual(read(bad, [sha256("bad")]), { use: "held", code: "scan_hold" });
    assert.deepEqual(read(good, []), { use: "held", code: "awaiting_scan" });
    assert.deepEqual(read(good, [sha256("good"), sha256("never held")]), { use: "held", code: "awaiting_scan" });
  },

  // canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
  // canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
  "each way a scan can end but clean keeps a file out, naming the cause, its limit and what to try": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const cases = [
      [
        { result: "not-scanned", reason: "signatures-absent" },
        "signatures_absent",
        null,
        ["wait", "tell_administrator"],
      ],
      [{ result: "not-scanned", reason: "signatures-stale" }, "signatures_stale", null, ["wait", "tell_administrator"]],
      [
        { result: "not-scanned", reason: "engine-unavailable" },
        "scanner_unreachable",
        null,
        ["wait", "tell_administrator"],
      ],
      [{ result: "not-scanned", reason: "file-unreadable" }, "file_unreadable", null, ["wait", "tell_administrator"]],
      [{ result: "unknown", cause: { code: "engine-error" } }, "scan_undecided", null, ["wait", "tell_administrator"]],
      [{ result: "encrypted", type: "zip" }, "encrypted", "zip", ["copy_without_password"]],
      [
        { result: "unknown", cause: { code: "limit-reached", limit: "MaxFiles" } },
        "unscannable",
        "MaxFiles",
        ["readable_copy", "tell_administrator"],
      ],
      [
        { result: "unknown", cause: { code: "unopenable", type: "rar" } },
        "unscannable",
        "rar",
        ["readable_copy", "tell_administrator"],
      ],
      [{ result: "not-scanned", reason: "too-large" }, "too_large", null, ["readable_copy", "tell_administrator"]],
    ] as const;
    const held: [string, (typeof cases)[number]][] = [];
    for (const [at, one] of cases.entries()) {
      w.scanner.say("clamav", `file ${at}`, one[0]);
      held.push([await w.bring("ann", `file ${at}`), one]);
    }
    await w.settle();
    for (const [document, [, why, limit, next]] of held) {
      const use = await w.use("ann", id(document));
      assert.deepEqual(use.use === "held" && [use.why, use.limit, use.next], [why, limit, next], why);
    }
    const state_ = await w.done("adm", scannerState, {});
    assert.deepEqual(state_.waiting, 0);
    assert.deepEqual(Object.fromEntries(state_.held.map(({ why, files }) => [why, files])).unscannable, 2);
  },

  // canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
  // canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
  "with no scanner, or one that does not answer, a file waits saying so, is noted once, and is scanned once it can be":
    async (state, env) => {
      const w = await world(state, env);
      w.scanner.answers.scan = { ok: false, code: "scanner-absent" };
      const document = await w.scanned("ann", "the minutes");
      assert.equal(await w.why(document), "scanner_absent");
      await w.pass(5 * HOUR);
      const notes = async () =>
        (await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 50 })).items
          .filter(({ looked }) => looked === "scan")
          .map(({ result, why }) => [result, why]);
      assert.deepEqual(await notes(), [["not_scanned", "scanner_absent"]]);
      w.scanner.answers.scan = { ok: false, code: "worker-unreachable", status: null };
      await w.pass(3 * HOUR);
      assert.equal(await w.why(document), "scanner_unreachable");
      // Tried again soon, then less and less often, never more than an hour apart.
      assert.ok(w.scanner.called("scan").length > 8);
      delete w.scanner.answers.scan;
      await w.pass(HOUR);
      assert.equal(await w.why(document), null);
      assert.deepEqual(await notes(), [
        ["clean", null],
        ["not_scanned", "scanner_unreachable"],
        ["not_scanned", "scanner_absent"],
      ]);
    },

  // canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
  // canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
  "a file is scanned again each week, and one in use stays so while a scan is late or cannot decide": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const since = (await w.use("ann", document)).since;
    w.scanner.say("clamav", "the minutes", { result: "unknown", cause: { code: "engine-error" } });
    await w.pass(WEEK - MINUTE);
    assert.equal(w.scanner.called("scan").length, 1);
    await w.pass(HOUR);
    assert.ok(w.scanner.called("scan").length > 1);
    const use = await w.use("ann", document);
    assert.deepEqual([use.use, use.since], ["released", since]);
    assert.deepEqual(
      useChangesAfter(w.safety, null, 10).changes.map(({ use }) => use),
      ["released"],
    );
  },

  // canon:rmtktn — The consequences of a change are written before the record of the change
  // canon:tnxf4b — The removal of cited material is never silent
  "a later finding takes a file out of use, flags what cites it, and is told to those who follow, in order": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const first = useChangesAfter(w.safety, null, 10);
    assert.deepEqual(first.changes, [
      { position: 1, document, file: sha256("the minutes"), own: true, at: at(START), use: "released" },
    ]);
    assert.deepEqual(await w.flagged(), []);
    w.scanner.say("clamav", "the minutes", foundAs("Win.Test"));
    await w.pass(WEEK);
    assert.equal(await w.why(document), "scan_hold");
    const next = useChangesAfter(w.safety, first.next, 10);
    assert.deepEqual(
      next.changes.map(({ use, ...one }) => [use, "why" in one && one.why]),
      [["withdrawn", "scan_hold"]],
    );
    assert.deepEqual(await w.flagged(), [`source_status ${document}`]);
    refusedWith(await readForUse(w.safety, await w.as("ann"), document, null, OPENING), "file_not_in_use");
    assert.deepEqual(useChangesAfter(w.safety, next.next, 10), { changes: [], next: next.next });
    assert.equal(useChangesAfter(w.safety, null, 1).changes.length, 1);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "bytes that are no longer those captured are withdrawn whatever was said of them, and return once they are again":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.scanned("ann", "the minutes");
      w.scanner.say("clamav", "the minutes", { result: "not-scanned", reason: "digest-mismatch" });
      await w.pass(WEEK);
      const use = await w.use("ann", document);
      assert.deepEqual(use.use === "held" && [use.why, use.next], [
        "file_altered",
        ["readable_copy", "tell_administrator"],
      ]);
      assert.deepEqual(await w.flagged(), [`source_status ${document}`]);
      w.scanner.say("clamav", "the minutes", CLEAN);
      await w.pass(DAY + HOUR);
      assert.equal(await w.why(document), null);
    },

  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  "encryption found by anyone outweighs any clean word, until its finder has looked inside": async (state, env) => {
    const w = await world(state, env);
    await w.tool("metadefender-core", { host: "scan.city.example", everyFile: true });
    w.scanner.say("metadefender-core", "locked", { result: "encrypted", type: "pdf" });
    const document = await w.scanned("ann", "locked");
    const use = await w.use("ann", document);
    assert.deepEqual(use.use === "held" && [use.why, use.limit], ["encrypted", "pdf"]);
    w.scanner.say("metadefender-core", "locked", CLEAN);
    await w.pass(WEEK);
    assert.equal(await w.why(document), null);
  },

  // canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
  "a file the built-in scanner could not look at whole is cleared by another scanner that did": async (state, env) => {
    const w = await world(state, env);
    await w.tool("metadefender-core", { host: "scan.city.example", everyFile: true });
    w.scanner.say("clamav", "huge", { result: "not-scanned", reason: "too-large" });
    const document = await w.scanned("ann", "huge");
    assert.equal(await w.why(document), null);
  },

  // canon:57ccjg — No member's act releases a file that no scanner can clear
  "a warning holds a file as a finding does, whatever else is clean": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "odd", warnedOf("Heuristics.Odd"));
    const document = await w.scanned("ann", "odd");
    assert.equal(await w.why(document), "scan_hold");
  },

  "a capture is read by its digest from the earliest document of it that is in use and seen": async (state, env) => {
    const w = await world(state, env);
    const [ann, cy] = [await w.as("ann"), await w.as("cy")];
    const digest = sha256("the figures");
    refusedWith(await w.read(ann, digest, 100), "capture_unknown");
    const kept = await w.bring("ann", "the figures", { limitedTo: [TIPS] });
    refusedWith(await w.read(ann, digest, 100), "document_not_in_use", { items: [kept], heldFor: "awaiting_scan" });
    refusedWith(await w.read(cy, digest, 100), "capture_unknown");
    await w.settle();
    const read = value(await w.read(ann, digest, 100));
    assert.deepEqual(
      [new TextDecoder().decode(read.bytes), read.document, read.grade],
      ["the figures", kept, { scale: "capture", letter: "B" }],
    );
    refusedWith(await w.read(ann, digest, 5), "capture_over", { size: 11 });
    assert.equal(value(await w.read(ann, digest, 0)).bytes.length, 0);
    const open = await w.scanned("cy", "the figures");
    assert.notEqual(open, kept);
    assert.equal(value(await w.read(cy, digest, 100)).document, open);
    assert.equal(value(await w.read(ann, digest, 100)).document, kept);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a scan that outlasts its wait holds up nothing, is not asked for twice, and lands when it ends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    let end: () => void = () => undefined;
    const waits = new Promise<void>((resolve) => {
      end = resolve;
    });
    w.scanner.answers.scan = async (targets) => {
      await waits;
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    const slow = await w.scanned("ann", "a slow file");
    assert.equal(await w.why(slow), "awaiting_scan");
    delete w.scanner.answers.scan;
    const quick = await w.scanned("ann", "a quick file");
    assert.equal(await w.why(quick), null);
    await w.pass(MINUTE);
    assert.equal(w.scanner.called("scan").length, 2);
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(await w.why(slow), null);
  },

  "a scan whose run was stopped is taken up again once its claim has expired": async (state, env) => {
    const w = await world(state, env);
    w.scanner.answers.scan = () => new Promise(() => undefined);
    const document = await w.scanned("ann", "the minutes");
    const again = await world(state, env, { startedAt: w.clock.now() });
    await again.settle();
    assert.equal(await again.why(document), "awaiting_scan");
    await again.pass(30 * MINUTE);
    assert.equal(await again.why(document), null);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "a file never scanned goes before one scanned again": async (state, env) => {
    const w = await world(state, env);
    await w.scanned("ann", "an old file");
    w.clock.advance(WEEK + HOUR);
    await w.bring("ann", "a new file");
    // Of a batch of one, so that the order shows.
    const order: string[] = [];
    w.scanner.answers.scan = (targets) => {
      order.push(...targets.map(({ digest }) => digest));
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    await w.settle();
    assert.deepEqual(order, [sha256("a new file"), sha256("an old file")]);
  },

  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "a weekly scan four weeks late has a share of a batch that new files would fill, though a scan of it failed since":
    async (state, env) => {
      const w = await world(state, env);
      await w.scanned("ann", "an old file");
      const many = 210;
      for (let n = 0; n < many; n += 1) await w.bring("ann", `new file ${n}`);
      const batches: string[][] = [];
      let isDown = true;
      w.scanner.answers.scan = (targets) => {
        batches.push(targets.map(({ digest }) => digest));
        if (isDown) return { ok: false, code: "worker-unreachable", status: null };
        return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
      };
      const old = sha256("an old file");
      // Three weeks late it waits behind them all.
      w.clock.advance(4 * WEEK);
      await w.settle();
      assert.ok(!batches[0]?.includes(old));
      assert.ok(batches[1]?.includes(old), "it was asked for, and the scanner did not answer");
      batches.length = 0;
      isDown = false;
      w.clock.advance(WEEK + HOUR);
      await w.settle();
      assert.equal(batches[0]?.length, 200);
      assert.ok(batches[0]?.includes(old));
    },

  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "a file whose first scan gave no answer has the same share, once its scan again is four weeks late": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "an old file", { result: "unknown", cause: { code: "engine-error" } });
    await w.scanned("ann", "an old file");
    for (let n = 0; n < 210; n += 1) await w.bring("ann", `new file ${n}`);
    const batches: string[][] = [];
    w.scanner.answers.scan = (targets) => {
      batches.push(targets.map(({ digest }) => digest));
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    w.clock.advance(5 * WEEK);
    await w.settle();
    assert.equal(batches[0]?.length, 200);
    assert.ok(batches[0]?.includes(sha256("an old file")));
  },

  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "the late scans take a quarter of a batch at most, by files and by bytes, and the new files have the rest": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const oldOnes = Array.from({ length: 60 }, (_, n) => `old file ${n}`);
    for (const old of oldOnes) await w.bring("ann", old);
    await w.settle();
    for (let n = 0; n < 210; n += 1) await w.bring("ann", `new file ${n}`);
    const batches: string[][] = [];
    w.scanner.answers.scan = (targets) => {
      batches.push(targets.map(({ digest }) => digest));
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    w.clock.advance(5 * WEEK + HOUR);
    await w.settle();
    const old = new Set<string>(oldOnes.map((one) => sha256(one)));
    assert.equal(batches[0]?.length, 200);
    assert.equal(batches[0]?.filter((digest) => old.has(digest)).length, 50);
  },

  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "late files that are large take no more than a quarter of what a batch holds": async (state, env) => {
    const w = await world(state, env);
    const large = [1, 2, 3].map((n) => new Uint8Array(6 * 1_048_576).fill(n));
    for (const bytes of large) await w.scanned("ann", bytes);
    for (let n = 0; n < 210; n += 1) await w.bring("ann", `new file ${n}`);
    const batches: string[][] = [];
    w.scanner.answers.scan = (targets) => {
      batches.push(targets.map(({ digest }) => digest));
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    w.clock.advance(5 * WEEK + HOUR);
    await w.settle();
    const old = new Set<string>(large.map((bytes) => sha256(bytes)));
    assert.equal(batches[0]?.length, 200);
    assert.equal(batches[0]?.filter((digest) => old.has(digest)).length, 2);
  },

  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  "a part of a page is judged by itself: held for its own finding, while the page it came with is in use": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const picture = "https://records.example.gov/logo.png";
    w.net.on(picture, { headers: { "content-type": "image/png" }, body: "not a real picture" });
    w.scanner.say("clamav", "not a real picture", foundAs("Win.Test"));
    const page = `<!doctype html><html><body><img src="${picture}">The minutes</body></html>`;
    const document = await w.fetched("ann", "https://records.example.gov/page", page, "text/html");
    await w.settle();
    assert.equal(await w.why(document), null);
    const part = await w.use("ann", document, sha256("not a real picture"));
    assert.equal(part.use === "held" && part.why, "scan_hold");
    const { items } = await w.done("ann", partsOf, { document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ heldFrom }) => heldFrom),
      ["scan_hold"],
    );
    assert.deepEqual(await w.flagged(), []);
    const { threat } = await w.shown("ann", document, sha256("not a real picture"));
    assert.ok(threat.threat === "high" && !threat.reasons.includes("not_fetched"), "it was fetched with its page");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:a7gg5j — A hold is released by two different members, each with a reason
  "a file withdrawn while the storage answers is handed to nobody": async (state, env) => {
    const w = await world(state, env);
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const document = await w.scanned("ann", "bad");
    const hold = (await w.shown("ann", document)).holds[0]?.hold ?? "";
    const release = async () => {
      for (const who of ["ann", "bo"] as const) await w.done(who, releaseHold, { hold, reason: "I looked" });
    };
    const { raw } = w.start;
    const back = async () => void (await w.done("ann", takeBackRelease, { hold, reason: "I was wrong" }));
    Object.assign(w.start, {
      raw: {
        size: async (...of: Parameters<typeof raw.size>) => back().then(() => raw.size(...of)),
        read: async (...of: Parameters<typeof raw.read>) => back().then(() => raw.read(...of)),
      },
    });
    const ann = await w.as("ann");
    const why = { why: "scan_hold" };
    await release();
    refusedWith(await readForUse(w.safety, ann, document, null, OPENING), "file_not_in_use", why);
    await release();
    refusedWith(await objectForUse(w.safety, ann, document, null), "file_not_in_use", why);
    await release();
    refusedWith(await w.read(ann, sha256("bad"), 100), "document_not_in_use", {
      items: [document],
      heldFor: "scan_hold",
    });
    await release();
    const both = ["own_device", "macros_off"] as const;
    refusedWith(await openOriginal(w.safety, ann, { document, file: null }, both), "file_not_in_use", why);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file the storage lost is said to be absent, and one of another size is altered": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const lost = await w.scanned("ann", "lost");
    const { raw } = w.start;
    const absent = async () => ({ ok: false, code: "file_absent" }) as const;
    Object.assign(w.start, { raw: { size: absent, read: absent } });
    refusedWith(await readForUse(w.safety, ann, lost, null, OPENING), "file_absent");
    refusedWith(await objectForUse(w.safety, ann, lost, null), "file_absent");
    const both = ["own_device", "macros_off"] as const;
    refusedWith(await openOriginal(w.safety, ann, { document: lost, file: null }, both), "file_absent");
    for (const [body, open] of [
      ["one", (document) => objectForUse(w.safety, ann, document, null)],
      ["two", (document) => openOriginal(w.safety, ann, { document, file: null }, both)],
    ] as readonly (readonly [string, (document: typeof lost) => Promise<object>])[]) {
      Object.assign(w.start, { raw });
      const document = await w.scanned("ann", body);
      Object.assign(w.start, { raw: { ...raw, size: async () => ({ ok: true, value: 99 }) } });
      refusedWith(await open(document), "file_not_in_use", { why: "file_altered" });
      assert.equal(await w.why(document), "file_altered");
    }
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file given as not sound stays out whatever a scan begun before then says, until it is given again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const { ended, end } = heldOpen();
    w.scanner.answers.scan = async (targets) => {
      await ended;
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    await w.pass(WEEK);
    // It is given again as one whose bytes prove to be others, or are put again.
    const give = (stands: "altered" | "held") => {
      const { sql } = state.storage;
      sql.exec("UPDATE corpus__intake_captured_files__last_position SET position = position + 1 WHERE feed = 'files'");
      sql.exec(
        "UPDATE corpus__intake_captured_files__given SET position = (SELECT position FROM corpus__intake_captured_files__last_position WHERE feed = 'files')",
      );
      sql.exec(
        "UPDATE corpus__intake_captured_files__file SET state = ?, sound_from = (SELECT position FROM corpus__intake_captured_files__given)",
        stands,
      );
    };
    give("altered");
    assert.equal(await w.why(document), "file_altered", "it is so before any run takes that up");
    await w.fire();
    w.clock.advance(MINUTE);
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(await w.why(document), "file_altered");
    delete w.scanner.answers.scan;
    await w.pass(2 * WEEK);
    assert.equal(await w.why(document), "file_altered");
    give("held");
    await w.fire();
    assert.equal(await w.why(document), null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "work that ends after its document was expunged writes nothing of it, and sends it nowhere": async (state, env) => {
    const w = await world(state, env);
    const own = CATALOG.offered.find(({ tool }) => tool === "metadefender-core")?.handling;
    w.scanner.answers.tools = {
      ...CATALOG,
      offered: CATALOG.offered.map((one) => (one.tool === "joe-sandbox" && own ? { ...one, handling: own } : one)),
    };
    await w.tool("cloudflare-intel");
    await w.tool("metadefender-core", { host: "scan.city.example", everyFile: true });
    await w.tool("joe-sandbox", { everyFile: true });
    const ends = async (
      method: "scan" | "scanWith" | "submitToSandbox" | "checkAddress",
      limitedTo: [string] | null,
    ) => {
      const { ended, end } = heldOpen();
      const usual = w.scanner.answers[method];
      const body = `held by ${method}`;
      w.scanner.say("clamav", body, foundAs("Win.Test"));
      const calls = w.scanner.called(method).length;
      Object.assign(w.scanner.answers, {
        [method]: async (...given: readonly unknown[]) => {
          await ended;
          if (method === "checkAddress")
            return { ok: true, listed: true, categories: [], risks: ["malware"], privacy: "hash-prefix" };
          if (method === "submitToSandbox") return { ok: true, reference: "ref 1", pollAfterMs: MINUTE };
          const targets = method === "scan" ? given[0] : [(given[0] as { readonly target: object }).target];
          return {
            ok: true,
            verdicts: (targets as readonly { readonly digest: string }[]).map(({ digest }) =>
              w.scanner.verdict("clamav", digest, foundAs("Win.Test")),
            ),
          };
        },
      });
      const document =
        method === "checkAddress"
          ? await w.fetched("ann", PAGE, body)
          : await w.bring("ann", body, { limitedTo: limitedTo as never });
      await w.settle();
      assert.equal(w.scanner.called(method).length, calls + 1, method);
      await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "it must go" });
      assert.ok(!everyRow(w).includes(document));
      const sent = w.scanner.sentTo(body).length;
      end();
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (usual === undefined) delete w.scanner.answers[method];
      await w.settle();
      assert.ok(!everyRow(w).includes(document), method);
      assert.equal(w.scanner.sentTo(body).length, sent, method);
    };
    await ends("scan", [TIPS]);
    await ends("scanWith", null);
    await ends("submitToSandbox", null);
    await ends("checkAddress", null);
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "what a scan that outlasted its wait leaves owing wakes the alarm as it ends": async (state, env) => {
    const w = await world(state, env);
    const { ended, end } = heldOpen();
    w.scanner.answers.scan = async (targets) => {
      await ended;
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    const document = await w.scanned("ann", "a slow file");
    assert.ok((w.alarm() ?? "") > at(w.clock.now() + MINUTE));
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(await w.why(document), null);
    assert.equal(w.alarm(), at(w.clock.now()));
  },

  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  "a file says since when it is held for a cause, however often a scan has said the same since": async (state, env) => {
    const w = await world(state, env);
    const undecided = { result: "unknown", cause: { code: "engine-error" } } as const;
    const cases = [
      ["odd", undecided],
      ["deep", { result: "unknown", cause: { code: "limit-reached", limit: "MaxFiles" } }],
      ["locked", { result: "encrypted", type: "zip" }],
    ] as const;
    const documents = await Promise.all(
      cases.map(async ([body, says]) => {
        w.scanner.say("clamav", body, says);
        return w.scanned("ann", body);
      }),
    );
    const since = () => Promise.all(documents.map(async (document) => (await w.use("ann", document)).since));
    const first = await since();
    await w.pass(WEEK + HOUR);
    assert.deepEqual(await since(), first);
    // Held for another cause, it is held for that one since then.
    w.scanner.say("clamav", "deep", undecided);
    await w.pass(WEEK);
    const [, later] = await since();
    assert.ok((later ?? "") > at(START + WEEK));
  },

  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  "a file whose structure could not be read yet is not scanned clean before it is": async (state, env) => {
    const w = await world(state, env);
    const { raw } = w.start;
    Object.assign(w.start, { raw: { ...raw, read: async () => ({ ok: false, code: "files_unavailable" }) } });
    const document = await w.scanned("ann", "the minutes");
    assert.equal(await w.why(document), "file_unreadable");
    assert.equal(w.scanner.called("scan").length, 0);
    const notes = await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 9 });
    assert.ok(notes.items.every(({ looked }) => looked !== "structure"));
    Object.assign(w.start, { raw });
    await w.pass(10 * MINUTE);
    assert.equal(await w.why(document), null);
  },

  "it is not started where an op of its is provided already": async (state, env) => {
    let code = "";
    const before: NonNullable<Parameters<typeof world>[2]>["before"] = (start) => {
      value(provideOp(start.ops, standingHolds, async () => ({ ok: false, code: "not_a_session" }), null, null));
      const started = startFileSafety(start);
      code = started.ok ? "started" : started.code;
    };
    await assert.rejects(world(state, env, { before }));
    assert.equal(code, "op_name_taken");
  },
});
