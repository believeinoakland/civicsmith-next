import assert from "node:assert/strict";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { judgeBytes } from "@civicsmith/intake-file-safety";
import { linesOf, pagesOf, type TextHeld, textsHeld, unreadOf } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rereadCost } from "../../contract.ts";
import { pdfOf, SCAN } from "./files.ts";
import { ENDED, ocrStandIn, pdfStandIn, refusal } from "./workers.ts";
import { DAY, HOUR, MINUTE, type World, world } from "./world.ts";

const heldOf = (w: World, document: Id<string>) => textsHeld(w.text, w.whole, [document])[0] ?? null;
function readOf(w: World, document: Id<string>): TextHeld {
  const held = heldOf(w, document);
  return typeof held === "object" && held !== null ? held : assert.fail(`nothing is held: ${held}`);
}
/** The pages told as unread, each with why. */
async function unread(w: World, document: Id<string>) {
  const { items } = await w.done("ann", unreadOf, { document, after: null, limit: 200 });
  return items.map((item) =>
    item.of === "page" ? [item.page, item.why, item.refusal, item.owed] : assert.fail(JSON.stringify(item)),
  );
}
/** Why a request for what is unread is refused, `null` where it isn't. */
async function unreadCost(w: World, document: Id<string>) {
  const { each } = await w.done("ann", rereadCost, { documents: [{ document, what: { again: "unread" } }] });
  const [outcome] = each.map((one) => one.outcome);
  return outcome?.ok === false ? outcome.code : null;
}
/** Whether a PDF is about to be opened: what it is was told, and nothing of it is read. */
const isOpening = (w: World): boolean => {
  const { pdf, detected } = JSON.parse(String(w.rowsOf("saved").find(({ part }) => part === -1)?.held ?? "{}"));
  return pdf === "unopened" && detected !== null;
};
const UNDECODED = { lines: ["ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz"], isUndecoded: true };
const words = (n: number) => ({ lines: [`Page ${n} by itself.`] });

export const Cases = casesObject({
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  // canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "the PDF worker reads what could not be decoded and the OCR worker what is a picture, each asked for that alone":
    async (state, env) => {
      const [pdf, ocr] = [pdfStandIn(), ocrStandIn()];
      const w = await world(state, env, { ...pdf, ...ocr });
      const document = await w.bring(pdfOf([words(0), UNDECODED, SCAN, SCAN]));
      assert.deepEqual([readOf(w, document).stands, readOf(w, document).complete], ["read", "whole"]);
      assert.deepEqual(w.found(document), [
        "Page 0 by itself.",
        "Page 1 by the PDF worker.",
        "Page 2 by the OCR worker.",
        "Page 3 by the OCR worker.",
      ]);
      const digest = w.digests.get(document);
      assert.deepEqual(
        ocr.asked.map((one) => [one.page, one.picture, one.digest]),
        [
          [2, undefined, digest],
          [3, undefined, digest],
        ],
      );
      const { items: pages } = await w.done("ann", pagesOf, { document, after: null, limit: 10 });
      assert.deepEqual(
        pages.map(({ digestChecked, producers }) => [producers.map(({ program }) => program).join(), digestChecked]),
        [
          ["main", null],
          ["pdf-worker", null],
          ["ocr-worker", true],
          ["ocr-worker", true],
        ],
      );
      const { items: lines } = await w.done("ann", linesOf, {
        document,
        of: { page: 2 },
        after: null,
        limit: 10,
      });
      // The engine gave it on a picture of 1,700 by 2,200 that covers the page.
      const at = { kind: "pdf-page", page: 2, rect: [3.6, 781.2, 72, 788.4], space: "user" };
      assert.deepEqual(
        lines.map(({ source }) => source),
        [at],
      );
    },
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a PDF too large to hold is read without its pictures, and one still too large a page at a time": async (
    state,
    env,
  ) => {
    const ocr = ocrStandIn();
    const w = await world(state, env, ocr);
    const over = boundOf("pdf", "bytes") + 1;
    const pages = [words(0), SCAN, words(2)];
    const all = ["Page 0 by itself.", "Page 2 by itself.", "Page 1 by the OCR worker."];
    for (const more of [{ pictureBytes: over }, { idleBytes: over }]) {
      const document = await w.bring(pdfOf(pages, more));
      assert.deepEqual([...w.found(document)].sort(), [...all].sort());
      assert.equal(readOf(w, document).complete, "whole");
    }
  },
  "an encrypted PDF is the PDF worker's, however large, and is refused by name where it asks for a password": async (
    state,
    env,
  ) => {
    let isLocked = false;
    const w = await world(
      state,
      env,
      pdfStandIn(() => (isLocked ? refusal("password-required") : null)),
    );
    const [one, other] = [{ isEncrypted: true }, { isEncrypted: true, idleBytes: boundOf("pdf", "bytes") + 1 }];
    for (const more of [one, other]) {
      const document = await w.bring(pdfOf([words(0), words(1)], more));
      assert.deepEqual(w.found(document), ["Page 0 by the PDF worker.", "Page 1 by the PDF worker."]);
    }
    isLocked = true;
    const document = await w.bring(pdfOf([words(0)], one));
    // Nor does it lead to another reading, which would be refused for the same.
    const pageless = await w.bring(pdfOf([words(0)], { ...other, isUncounted: true }));
    for (const refused of [document, pageless]) {
      assert.deepEqual([readOf(w, refused).stands, readOf(w, refused).why], ["refused", { why: "encrypted" }]);
      assert.deepEqual((await w.standing(refused)).better, []);
      assert.equal(await unreadCost(w, refused), "nothing_unread");
    }
  },
  // canon:wcnrqy — The frontier is the list of the next repairs
  "an encrypted PDF read in part is said to be readable only where there is a PDF worker": async (state, env) => {
    const pdf = pdfStandIn((_, n) => {
      if (n === 2) throw new Error("the program is cut short");
      return null;
    });
    let w = await world(state, env, pdf);
    const document = await w.bring(pdfOf(Array(150).fill(words(0)), { isEncrypted: true }));
    w.spoil();
    w = await world(state, env, { afterwards: w });
    await w.pass(HOUR);
    assert.deepEqual([w.found(document).length, (await w.standing(document)).better], [100, []]);
    const whole = await w.bring(pdfOf([words(0)], { isEncrypted: true }));
    assert.deepEqual((await w.standing(whole)).better, []);
    w = await world(state, env, { ...pdfStandIn(), afterwards: w });
    assert.deepEqual((await w.standing(document)).better, ["pages_now_readable"]);
    assert.deepEqual((await w.standing(whole)).better, ["readers_newer"]);
    assert.equal(await unreadCost(w, whole), null);
  },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a PDF whose opening ends the program at every try is read a page at a time": async (state, env) => {
    const pages = pdfOf([words(0), words(1)], { idleBytes: 2 ** 21 });
    let w = await world(state, env);
    for (let n = 0; n < 3; n += 1) {
      const isCut = new Promise<void>((cut) => {
        w.meanwhile.reads = () => {
          if (!isOpening(w)) return;
          cut();
          return new Promise<void>(() => undefined);
        };
      });
      void (n === 0 ? w.bring(pages) : w.pass(HOUR));
      await isCut;
      w.clock.advance(20 * MINUTE);
      w = await world(state, env, { afterwards: w });
    }
    await w.pass(HOUR);
    const [document] = [...w.digests.keys()] as [Id<string>];
    assert.deepEqual(w.found(document), ["Page 0 by itself.", "Page 1 by itself."]);
  },
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a PDF that the storage does not give is stated within the hour, and not waited for again range by range": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.meanwhile.reads = (digest) => void (isOpening(w) && w.lost.add(digest));
    const document = await w.bring(pdfOf([words(0), words(1)], { idleBytes: 2 ** 21 }));
    await w.pass(HOUR);
    const { stands, why } = readOf(w, document);
    assert.deepEqual([stands, why], ["refused", { why: "reader-failed", code: "files_unavailable" }]);
  },
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a page that ends the PDF worker is settled alone, and costs no other its text": async (state, env) => {
    const pdf = pdfStandIn(({ from, count }) => (from <= 5 && 5 < from + count ? ENDED : null));
    const w = await world(state, env, pdf);
    const document = await w.bring(pdfOf(Array(8).fill(UNDECODED)));
    await w.pass(DAY);
    assert.equal(w.found(document).length, 7);
    const alone = pdf.asked.filter(({ count }) => count === 1).filter(({ from }) => from === 5);
    assert.equal(alone.length, 3);
    assert.deepEqual(await unread(w, document), [[5, "reader-ended", "worker-unreachable", false]]);
  },
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  "workers that answer nothing are waited for once each, not page by page, and what they were needed for stays owed":
    async (state, env) => {
      const [pdf, ocr] = [pdfStandIn(() => ENDED), ocrStandIn(() => ENDED)];
      pdf.isThere = false;
      ocr.isThere = false;
      const w = await world(state, env, { ...pdf, ...ocr });
      const document = await w.bring(pdfOf([UNDECODED, words(1), SCAN, SCAN, SCAN]));
      await w.pass(HOUR);
      assert.deepEqual([readOf(w, document).stands, readOf(w, document).complete], ["read", "partial"]);
      assert.deepEqual([pdf.asked.length, ocr.asked.map(({ page }) => page)], [3, [2, 2, 2, 3, 4]]);
      assert.deepEqual(w.found(document), ["Page 1 by itself."]);
      assert.deepEqual(await unread(w, document), [
        [0, "pdf-worker-failed", "worker-unreachable", true],
        [2, "worker-failed", "worker-unreachable", true],
        [3, "worker-failed", "worker-unreachable", true],
        [4, "worker-failed", "worker-unreachable", true],
      ]);
    },
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a worker's word that the bytes are others is judged: the document is read from its start once they are sound":
    async (state, env) => {
      const ocr = ocrStandIn(({ digest }, n) => {
        if (n > 1) return null;
        // The bytes in the storage change once what this program reads itself has landed.
        assert.equal(w.index.units.size, 101);
        w.altered.add(digest);
        return refusal("digest-mismatch");
      });
      const w = await world(state, env, ocr);
      const document = await w.bring(pdfOf([...Array.from({ length: 101 }, (_, n) => words(n)), SCAN]));
      assert.equal(w.altered.size, 1);
      assert.deepEqual([heldOf(w, document), w.index.units.size], ["held", 0]);
      await w.mend(document);
      await w.settle();
      assert.deepEqual([w.found(document).length, readOf(w, document).complete], [102, "whole"]);
    },
  "a worker that errs of the bytes is asked again, and while they are being judged no try is counted": async (
    state,
    env,
  ) => {
    let letGo: () => void = () => undefined;
    const ocr = ocrStandIn((_, n) => {
      if (n > 2) return null;
      if (n === 2) {
        // Another call reads the file by now, and is not done with it.
        w.meanwhile.reads = () =>
          new Promise<void>((resolve) => {
            letGo = resolve;
          });
        const [document] = [...w.digests.keys()] as [Id<string>];
        void judgeBytes(w.safety, w.whole, document, null, w.when());
      }
      return refusal("digest-mismatch");
    });
    const w = await world(state, env, ocr);
    const document = await w.bring(pdfOf([SCAN]));
    assert.deepEqual([w.rowsOf("work")[0]?.tries, w.rowsOf("work")[0]?.stalled], [1, "digest-mismatch"]);
    await w.pass(3 * MINUTE);
    for (let n = 0; n < 4; n += 1) {
      assert.deepEqual([w.rowsOf("work")[0]?.tries, w.rowsOf("work")[0]?.stalled], [1, "under_way"]);
      await w.pass(5 * MINUTE);
    }
    w.meanwhile.reads = () => undefined;
    letGo();
    await w.pass(HOUR);
    assert.deepEqual([ocr.asked.length, w.found(document)], [3, ["Page 0 by the OCR worker."]]);
  },
});
