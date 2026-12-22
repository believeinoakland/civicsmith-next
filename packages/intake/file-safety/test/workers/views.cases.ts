// Safe views: what each kind of file shows, one made and read back, why there is none, and a file that waits in the
// inbox.
import assert from "node:assert/strict";
import type { SafeViewRefused } from "@civicsmith/fleet-file-scanner";
import { type Id, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askSafeView,
  askWaitingView,
  forgetWaiting,
  type ItemUnknown,
  type NothingWaits,
  registerWaitingFiles,
  type SafeView,
  safeView,
  safeViewBytes,
  VIEW_LIMITS,
  verdictNotes,
  waitingView,
  waitingViewBytes,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import { docx, pdf, png, workbook } from "./made.ts";
import {
  bytesOf,
  type CallerName,
  collected,
  DAY,
  everyRow,
  foundAs,
  HOUR,
  id,
  MINUTE,
  pdfView,
  really,
  refusedWith,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const look = (w: World, document: Id<string>, from: { sheet: string; row: number } | null = null): Promise<SafeView> =>
  w.done("ann", safeView, { document, file: null, from });
const ask = (w: World, document: Id<string>): Promise<SafeView> => w.done("ann", askSafeView, { document, file: null });
const bytesFor = async (w: World, who: CallerName, document: Id<string>) =>
  safeViewBytes(w.safety, await w.as(who), { document, file: null });

export const Cases = casesObject({
  // canon:mmht2j — Safe view
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  // canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
  "a document's pages are drawn once somebody asks, before its verdict too, and handed over as they were made": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.answers.scan = { ok: false, code: "scanner-absent" };
    const body = new Uint8Array(9 * 1_048_576).fill(65);
    w.scanner.answers.safeView = () => pdfView(body, { pages: 500, sourcePages: 742, truncated: true }, 7);
    const document = await w.scanned("ann", pdf());
    const before = await look(w, document);
    assert.equal(before.view, "not_begun");
    assert.equal(before.use.use === "held" && before.use.why, "scanner_absent");
    refusedWith(await bytesFor(w, "ann", document), "not_made");
    assert.deepEqual(await ask(w, document), { ...before, view: "waiting", failed: null });
    await w.settle();
    for (let i = 0; i < 200 && (await look(w, document)).view === "waiting"; i += 1) await really(20);
    const shown = await look(w, document);
    assert.deepEqual(shown, {
      of: sha256(pdf()),
      use: before.use,
      view: "pages",
      digest: sha256(body),
      pages: 500,
      sourcePages: 742,
      sourcePagesExact: true,
      more: true,
    });
    const handed = value(await bytesFor(w, "bo", document));
    assert.deepEqual([handed.size, handed.digest, handed.mediaType], [body.length, sha256(body), "application/pdf"]);
    assert.equal(sha256(await collected(handed.bytes)), sha256(body));
    assert.deepEqual(await ask(w, document), shown, "one that is made is not made again");
    await w.settle();
    assert.equal(w.scanner.called("safeView").length, 1);
    const [asked] = w.scanner.called("safeView");
    assert.equal((asked?.given[0] as { readonly route: string }).route, "pdf");
  },

  // canon:2ssvay — A held file still has its safe view
  // canon:mmht2j — Safe view
  "a file under a scan hold is shown, and a picture is drawn again from its pixels with nothing else of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const body = await png(6, 4);
    w.scanner.say("clamav", body, foundAs("Win.Test"));
    const document = await w.scanned("ann", body);
    await ask(w, document);
    await w.settle();
    const shown = await look(w, document);
    assert.equal(shown.use.use === "held" && shown.use.why, "scan_hold");
    assert.deepEqual(shown.view === "picture" && [shown.width, shown.height], [6, 4]);
    const handed = value(await bytesFor(w, "ann", document));
    const drawn = await collected(handed.bytes);
    assert.equal(handed.mediaType, "image/png");
    assert.ok(new TextDecoder("latin1").decode(body).includes("a secret comment"));
    assert.ok(!new TextDecoder("latin1").decode(drawn).includes("a secret comment"));
    assert.equal(w.scanner.called("safeView").length, 0, "the scanner draws no picture");
  },

  // canon:mmht2j — Safe view
  "a text, a page's source and a table's cells are shown as they are, and need no making": async (state, env) => {
    const w = await world(state, env);
    const text = await w.scanned("ann", "line one\r\nline <b>two</b> ünï");
    const { use, of, ...shown } = await ask(w, text);
    assert.deepEqual(shown, { view: "text", text: "line one\r\nline <b>two</b> ünï", more: false });
    const page = "<!doctype html><html><body onload='x()'>The minutes</body></html>";
    const source = await look(w, await w.scanned("ann", page));
    assert.equal(source.view === "text" && source.text, page);
    const table = await look(w, await w.scanned("ann", "name,amount\nroads,12\n,7\n", { mediaType: "text/csv" }));
    assert.deepEqual(table.view === "cells" && table.sheets, [
      {
        name: "csv",
        cells: [
          { row: 1, column: 1, text: "name" },
          { row: 1, column: 2, text: "amount" },
          { row: 2, column: 1, text: "roads" },
          { row: 2, column: 2, text: "12" },
          { row: 3, column: 2, text: "7" },
        ],
        nextRow: null,
        unread: false,
      },
    ]);
    refusedWith(await bytesFor(w, "ann", text), "not_made");
    assert.equal(w.scanner.called("safeView").length, 0);
  },

  "a long text stops at the limit, on a whole character, and says there is more": async (state, env) => {
    const w = await world(state, env);
    const exact = "é".repeat(VIEW_LIMITS.textCharacters);
    const whole = await look(w, await w.scanned("ann", exact));
    assert.deepEqual(whole.view === "text" && [whole.text.length, whole.more], [VIEW_LIMITS.textCharacters, false]);
    const longer = await look(w, await w.scanned("ann", `a${"漢".repeat(2 * VIEW_LIMITS.textCharacters)}`));
    if (longer.view !== "text") assert.fail(longer.view);
    assert.deepEqual([longer.text.length, longer.more], [VIEW_LIMITS.textCharacters, true]);
    assert.ok(!longer.text.includes("\ufffd"));
  },

  "a workbook shows its first sheets' rows within the limit, and is read on from a row of a sheet": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rows = Array.from({ length: 3000 }, (_, at) => [`r${at + 1}`, "x"]);
    const body = workbook([
      { name: "Budget", rows },
      { name: "Notes", rows: [["a note"]] },
    ]);
    const document = await w.scanned("ann", body);
    const first = await look(w, document);
    if (first.view !== "cells") assert.fail(first.view);
    assert.equal(first.sheetsInAll, 2);
    assert.deepEqual(
      first.sheets.map(({ name, cells, nextRow }) => [name, cells.length, nextRow]),
      [
        ["Budget", VIEW_LIMITS.cells, 2501],
        ["Notes", 0, 1],
      ],
    );
    const rest = await look(w, document, { sheet: "Budget", row: 2501 });
    if (rest.view !== "cells") assert.fail(rest.view);
    assert.deepEqual([rest.sheets.length, rest.sheets[0]?.cells[0]?.text, rest.sheets[0]?.nextRow], [1, "r2501", null]);
    refusedWith(
      await w.ask("ann", safeView, { document, file: null, from: { sheet: "None", row: 1 } }),
      "arguments_malformed",
    );
    const many = workbook(Array.from({ length: 25 }, (_, at) => ({ name: `S${at}`, rows: [["x"]] })));
    const wide = await look(w, await w.scanned("ann", many));
    assert.deepEqual(wide.view === "cells" && [wide.sheets.length, wide.sheetsInAll], [VIEW_LIMITS.sheets, 25]);
  },

  "a row wider than a view is cut, and says that it was not read whole": async (state, env) => {
    const w = await world(state, env);
    const line = Array.from({ length: 12_000 }, (_, at) => String(at)).join(",");
    const shown = await look(w, await w.scanned("ann", `${line}\n1,2\n`, { mediaType: "text/csv" }));
    if (shown.view !== "cells") assert.fail(shown.view);
    const [sheet] = shown.sheets;
    assert.deepEqual([sheet?.cells.length, sheet?.unread, sheet?.nextRow], [VIEW_LIMITS.cells, true, 2]);
  },

  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  "a file with no view says why, and only one given up on is tried again when asked": async (state, env) => {
    const w = await world(state, env);
    const none = async (body: string | Uint8Array) => {
      const shown = await look(w, await w.scanned("ann", body));
      return shown.view === "none" && shown.why;
    };
    assert.equal(await none(zip({ name: "a.txt", body: "x" })), "kind_not_shown");
    assert.equal(await none(new Uint8Array([1, 0, 2, 255, 3])), "kind_not_shown");
    const refusals: readonly (readonly [SafeViewRefused, object])[] = [
      [{ ok: false, code: "scanner-absent" }, { why: "scanner_absent" }],
      [{ ok: false, code: "encrypted", again: false }, { why: "encrypted" }],
      [{ ok: false, code: "too-large" }, { why: "too_large" }],
      [{ ok: false, code: "render-failed", cause: "view-over-limit", again: false }, { why: "too_large" }],
      [
        { ok: false, code: "not-renderable", cause: "no-pages", again: false },
        { why: "not_drawable", cause: "no-pages" },
      ],
      [
        { ok: false, code: "render-failed", cause: "drawing-failed", again: false },
        { why: "not_drawn", cause: "drawing-failed" },
      ],
    ];
    for (const [at, [refusal, says]] of refusals.entries()) {
      w.scanner.answers.safeView = refusal;
      const document = await w.scanned("ann", docx([], [{ name: `n${at}.xml`, body: "<a/>" }]));
      await ask(w, document);
      await w.settle();
      const { use, of, ...shown } = await look(w, document);
      assert.deepEqual(shown, { view: "none", ...says }, refusal.code);
      const again = await ask(w, document);
      const triesAgain = refusal.code === "scanner-absent" || ("why" in says && says.why === "not_drawn");
      assert.equal(again.view, triesAgain ? "waiting" : "none", refusal.code);
      delete w.scanner.answers.safeView;
      await w.settle();
    }
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file found to be other bytes as it is drawn goes out of use": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", pdf());
    assert.equal(await w.why(document), null);
    w.scanner.answers.safeView = { ok: false, code: "digest-mismatch" };
    await ask(w, document);
    await w.settle();
    const shown = await look(w, document);
    assert.deepEqual(shown.view === "none" && shown.why, "file_altered");
    assert.equal(await w.why(document), "file_altered");
    assert.deepEqual(await w.flagged(), [`source_status ${document}`]);
  },

  "a drawing that may go well later is tried again further and further apart, then given up, saying why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.scanner.answers.safeView = { ok: false, code: "time-limit", again: true };
    const document = await w.scanned("ann", pdf());
    await ask(w, document);
    await w.settle();
    const waiting = await look(w, document);
    assert.deepEqual(waiting.view === "waiting" && waiting.failed, "time-limit");
    await w.pass(4 * MINUTE);
    assert.equal(w.scanner.called("safeView").length, 1);
    await w.pass(3 * HOUR);
    assert.equal(w.scanner.called("safeView").length, 5);
    const given = await look(w, document);
    assert.deepEqual(given.view === "none" && given.why === "not_drawn" && given.cause, "time-limit");
    delete w.scanner.answers.safeView;
    assert.equal((await ask(w, document)).view, "waiting");
    await w.settle();
    assert.equal((await look(w, document)).view, "pages");
  },

  "a view whose bytes are not those the scanner stated is not taken": async (state, env) => {
    const w = await world(state, env);
    w.scanner.answers.safeView = () => pdfView("some bytes", { digest: sha256("others") });
    const document = await w.scanned("ann", pdf());
    await ask(w, document);
    await w.settle();
    const shown = await look(w, document);
    assert.deepEqual(shown.view === "waiting" && shown.failed, "drawing-failed");
    assert.equal(await w.holdsDerived(sha256("others")), false);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
  "a view is for a member's own session that sees the document, and nothing can read it as a file": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", pdf(), { limitedTo: [TIPS] });
    await ask(w, document);
    await w.settle();
    const shown = await look(w, document);
    const digest = shown.view === "pages" ? shown.digest : assert.fail(shown.view);
    const asked = { document, file: null };
    refusedWith(await w.ask("run", safeView, { ...asked, from: null }), "class_refused");
    refusedWith(await w.ask("cy", safeView, { ...asked, from: null }), "document_unknown");
    refusedWith(await w.ask("cy", askSafeView, asked), "document_unknown");
    refusedWith(await w.ask("ann", askSafeView, { document, file: sha256("x") }), "file_unknown");
    refusedWith(await w.ask("ann", safeView, { document, file: digest, from: null }), "file_unknown");
    refusedWith(await bytesFor(w, "cy", document), "document_unknown");
    for (const who of ["run", "away", "scheduler"] as const)
      refusedWith(await bytesFor(w, who, document), "not_a_session");
    const ann = await w.as("ann");
    refusedWith(await safeViewBytes(w.safety, ann, { document, file: digest }), "file_unknown");
    refusedWith(await safeViewBytes(w.safety, ann, { document } as never), "arguments_malformed");
    refusedWith(await w.read(ann, digest, 1000), "capture_unknown");
    w.here.gone.add("ann");
    refusedWith(await w.ask(ann, safeView, { ...asked, from: null }), "not_a_session");
    refusedWith(await w.ask(ann, askSafeView, asked), "not_a_session");
  },

  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  // canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
  "a file waiting in the inbox is shown by the team's own scanner alone, and its view goes when it waits no longer":
    async (state, env) => {
      const w = await world(state, env);
      const tool = await w.tool("metadefender-core", { host: "scan.city.example", everyFile: true });
      assert.equal(tool.state, "on");
      const body = pdf();
      // The same bytes are held already, so the bucket has them; nothing tells the inbox so.
      const document = await w.scanned("cy", body);
      await w.done("cy", askSafeView, { document, file: null });
      await w.settle();
      const sent = w.scanner.sentTo(body).length;
      const item = id("KNOCK-1");
      const waits: { now: Outcome<object, ItemUnknown | NothingWaits> } = {
        now: { ok: true, value: { capture: sha256(body), bytes: body.length, name: "a.pdf", mediaType: null } },
      };
      const args = { item, from: null };
      refusedWith(await w.ask("ann", waitingView, args), "item_unknown");
      value(
        registerWaitingFiles(w.safety, ((ctx: CallContext, one: string) =>
          one === item && ctx.caller !== "bo" ? waits.now : { ok: false, code: "item_unknown" }) as never),
      );
      refusedWith(
        registerWaitingFiles(w.safety, () => ({ ok: false, code: "item_unknown" })),
        "waiting_files_registered",
      );
      assert.deepEqual(await w.done("ann", waitingView, args), { item, of: sha256(body), view: "not_begun" });
      refusedWith(await w.ask("bo", waitingView, args), "item_unknown");
      refusedWith(await w.ask("bo", askWaitingView, { item }), "item_unknown");
      refusedWith(await w.ask("run", waitingView, args), "class_refused");
      assert.equal((await w.done("ann", askWaitingView, { item })).view, "waiting");
      const drawn = w.scanner.called("safeView").length;
      await w.settle();
      assert.equal(w.scanner.called("safeView").length, drawn + 1, "drawn anew, though a document of it was");
      assert.equal(w.scanner.sentTo(body).length, sent);
      const view = await w.done("ann", waitingView, args);
      assert.equal(view.view, "pages");
      const ann = await w.as("ann");
      assert.equal(value(await waitingViewBytes(w.safety, ann, item)).mediaType, "application/pdf");
      refusedWith(await waitingViewBytes(w.safety, await w.as("bo"), item), "item_unknown");
      refusedWith(await waitingViewBytes(w.safety, await w.as("run"), item), "not_a_session");
      for (const member of ["ann", "bo"]) assert.ok(!everyRow(w).includes(`"${member}"`));

      waits.now = { ok: false, code: "item_standing" };
      refusedWith(await w.ask("ann", waitingView, args), "item_standing");
      refusedWith(await w.ask("ann", askWaitingView, { item }), "item_standing");
      refusedWith(await waitingViewBytes(w.safety, ann, item), "item_standing");
      w.inTx((tx) => forgetWaiting(w.safety, tx, item));
      assert.ok(!everyRow(w).includes(item));
      w.here.gone.add("ann");
      refusedWith(await w.ask(ann, waitingView, args), "not_a_session");
      refusedWith(await w.ask(ann, askWaitingView, { item }), "not_a_session");
    },

  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  "the storage failing is said, and nothing is taken for an empty file": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    const { raw } = w.start;
    Object.assign(w.start, { raw: { ...raw, read: async () => ({ ok: false, code: "files_unavailable" }) } });
    refusedWith(await w.ask("ann", safeView, { document, file: null, from: null }), "files_unavailable");
    refusedWith(await w.ask("ann", askSafeView, { document, file: null }), "files_unavailable");
    const late = await w.scanned("ann", "a later file");
    const notes = await w.done("ann", verdictNotes, { document: late, file: null, after: null, limit: 9 });
    assert.ok(notes.items.every(({ looked }) => looked !== "structure"));
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  // canon:mmht2j — Safe view
  "a view made here shows no other bytes than the file's own, and one that did not is made once they are again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [picture, other] = [await png(6, 4), await png(8, 2)];
    const texts = { "the minutes": "other words", "a,b\n1,2\n": "a,b\n1,3\n" };
    const { raw } = w.start;
    const instead = (bytes: Uint8Array | string) =>
      Object.assign(w.start, {
        raw: {
          ...raw,
          read: async (_: string, from: number, length: number) => ({
            ok: true,
            value: (typeof bytes === "string" ? bytesOf(bytes) : bytes).slice(from, from + length),
          }),
        },
      });
    const drawn = await w.scanned("ann", picture);
    await ask(w, drawn);
    instead(other);
    await w.settle();
    const none = await look(w, drawn);
    assert.deepEqual([none.view === "none" && none.why, await w.why(drawn)], ["file_altered", "file_altered"]);
    assert.deepEqual(await w.flagged(), [`source_status ${drawn}`]);
    for (const [body, words] of Object.entries(texts)) {
      Object.assign(w.start, { raw });
      const mediaType = body.includes(",") ? "text/csv" : null;
      const document = await w.scanned("ann", body, { mediaType });
      instead(words);
      const shown = await look(w, document);
      assert.deepEqual(shown.view === "none" && shown.why, "file_altered");
      assert.equal(shown.use.use === "held" && shown.use.why, "file_altered");
      Object.assign(w.start, { raw });
      assert.equal((await look(w, document)).view, "none", "until its bytes are found to be its own");
    }
    await w.pass(DAY);
    assert.equal(await w.why(drawn), null);
    assert.equal((await look(w, drawn)).view, "not_begun");
    assert.equal((await ask(w, drawn)).view, "waiting");
    await w.settle();
    assert.equal((await look(w, drawn)).view, "picture");
  },

  // canon:2ssvay — A held file still has its safe view
  "a view made while the bytes were the file's own is still shown once they are others": async (state, env) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", pdf());
    await ask(w, document);
    await w.settle();
    w.scanner.say("clamav", pdf(), { result: "not-scanned", reason: "digest-mismatch" });
    await w.pass(WEEK);
    assert.equal(await w.why(document), "file_altered");
    assert.equal((await look(w, document)).view, "pages");
  },
});
