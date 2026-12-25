// What is read again of a text that is held: some of its pages where they stand, and the pictures beside it; and what
// goes with a text that is cleared or forgotten. The index and the listener are told of each in the same commit.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginBody,
  forgetText,
  mayLand,
  pagesStand,
  registerRegisterFiles,
  tellIndex,
  textsHeld,
  voidText,
} from "../../contract.ts";
import { CUT, FILE, one, readOf, runs, seen } from "./one.ts";
import { asked, NONE, OTHER, officeFile, PLACE, painted, pictures, type Read, read } from "./pictures.ts";
import { chainOf, OCR, type PageMade, PICTURE_CHAIN, reading } from "./pieces.ts";
import { codeOf, value } from "./world.ts";

const chains = (pages: Record<number, PageMade>) =>
  chainOf(new Map(Object.entries(pages).map(([page, made]) => [Number(page), made])));
const cleared = ({ w, document }: Read) =>
  value(
    w.inTx((tx) => {
      voidText(w.landing, tx, document);
      return { ok: true, value: true };
    }),
  );
const told = async ({ w, document }: Read) => {
  const ctx = await w.as("scheduler");
  value(
    w.inTx((tx) => {
      tellIndex(w.landing, tx, ctx, document);
      return { ok: true, value: true };
    }),
  );
  return w.searched(document).current;
};

export const Cases = casesObject({
  // canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
  // canon:322252 — Each later merge composes from the per-page statement the earlier merge made
  "pages read again in place have the chain of their words from the first of them on, and every other page its own":
    async (state, env) => {
      const r = await readOf(state, env, ["zero", { unread: "not-reached" }, { words: ["old two"], by: OCR }, "three"]);
      const { w, document, first, begin, land, whole, end, wouldRead } = r;
      const old = { words: ["old two"], by: OCR };
      const zero = { words: ["zero"] };
      const three = { words: ["three"] };
      const id = value(begin("pages", null, asked("the scan")));
      const ladder = reading(4, { 0: zero, 3: three });
      const long = { words: runs(1, 257), by: OCR };
      const piece = ladder.piece({ 1: long });
      assert.equal(w.searched(document).current, first);
      value(land(id, piece));
      const before = { reading: first, chain: chains({ 0: zero, 2: old, 3: three }) };
      const now = { reading: id, chain: chains({ 0: zero, 1: long, 2: old, 3: three }) };
      const change = { document, capture: w.digestOf(FILE), pictures: [] };
      assert.deepEqual(w.changes, [{ ...change, before, now, pages: [1] }]);
      assert.deepEqual([w.searched(document).current, seen(w, document).length], [id, 259]);
      value(land(id, piece));
      assert.equal(w.changes.length, 1);

      // Its state is lost: it goes on under its own id, and keeps what it landed.
      assert.equal(value(begin("pages", id)), id);
      const again = reading(4, { 0: zero, 1: long, 3: three });
      whole(id, again.piece({ 2: { words: ["new two"] } }));
      const after = { reading: id, chain: chains({ 0: zero, 1: long, 2: { words: ["new two"] }, 3: three }) };
      assert.deepEqual(w.changes[1], { ...change, before: now, now: after, pages: [2] });
      assert.equal(seen(w, document).includes("old two"), false);
      assert.deepEqual(
        w.indexed(document).map(({ machineRead }) => machineRead),
        [false, false, ...Array(257).fill(true), false],
      );
      const would = wouldRead(id, again.finished());
      assert.deepEqual([would?.words.length, would?.whole, would?.takes], [260, true, true]);
      assert.deepEqual(value(end(id, again.finished())), { took: true, pages: [1, 2], reading: id });
      assert.equal(w.changes.length, 2);
      assert.equal(codeOf(end(id, again.finished())), "landing_over");
    },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "pages read again without a word change nothing, and nobody is told": async (state, env) => {
    const { w, document, first, begin, whole, end, wouldRead } = await readOf(state, env, [
      { words: ["zero"], by: OCR },
      "one",
    ]);
    const id = value(begin("pages"));
    const ladder = reading(2, { 1: { words: ["one"] } });
    whole(id, ladder.piece({ 0: { unread: "worker-failed" } }));
    assert.deepEqual(wouldRead(id, ladder.finished()), { words: ["zero", "one"], whole: true, takes: false });
    assert.deepEqual(value(end(id, ladder.finished())), { took: false, pages: [], reading: first });
    assert.deepEqual([w.searched(document).current, seen(w, document), w.changes], [first, ["zero", "one"], []]);
  },

  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  "a picture's words stand after what shows it, until words are read there again": async (state, env) => {
    const r = await readOf(state, env, [{ words: ["zero"], pictures: [PLACE, OTHER, OTHER] }, "one"]);
    const { w, document, first, begin, giveUp } = r;
    const { land, ended, stand, inOrder } = pictures(r);
    // Two at one place are one picture that no engine is given, since nothing tells them apart.
    assert.deepEqual(stand(), [
      [false, true, true],
      [false, false, "picture_not_readable"],
    ]);
    const place = painted(0, PLACE);
    const under = value(begin("whole"));
    assert.equal(codeOf(land(first, place, "the chart", read("a chart"))), "reading_under_way");
    value(giveUp(under));
    assert.equal(codeOf(land(first, painted(1, PLACE), "the chart", NONE)), "picture_absent");
    assert.equal(codeOf(land(under, place, "the chart", NONE)), "landing_over");

    value(land(first, place, "the chart", read("a chart")));
    const [change] = w.changes;
    assert.deepEqual([change?.before, change?.pages], [change?.now, []]);
    assert.deepEqual(
      change?.pictures.map(({ before, now }) => [before, now]),
      [[null, PICTURE_CHAIN]],
    );
    // Told again by a call that died, it writes nothing.
    value(land(first, place, "the chart", read("a chart")));
    assert.equal(w.changes.length, 1);
    assert.deepEqual(
      inOrder().map(({ text, kind, machineRead }) => [text, kind, machineRead]),
      [
        ["zero", "body", false],
        ["a chart", "picture-words", true],
        ["one", "body", false],
      ],
    );

    ended("the chart");
    ended("the chart");
    assert.equal(codeOf(land(first, place, "the chart", read("late"))), "landing_over");
    value(land(first, place, "once more", NONE));
    assert.deepEqual([stand()[0], w.changes.length], [[true, false, true], 1]);
    value(land(first, place, "a third time", read("a better chart")));
    assert.deepEqual(w.changes[1]?.pictures[0]?.before, PICTURE_CHAIN);
    assert.deepEqual([...seen(w, document)].sort(), ["a better chart", "one", "zero"]);
  },

  "a whole reading keeps the words of each picture it still shows, and tells of those it doesn't": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, [{ words: ["zero"], pictures: [PLACE, OTHER] }]);
    const { w, document, first, begin, whole, end, wouldRead } = r;
    const { land, stand } = pictures(r);
    value(land(first, painted(0, PLACE), "both", read("a chart")));
    value(land(first, painted(0, OTHER), "both", read("a seal")));
    w.changes.length = 0;
    const id = value(begin("whole"));
    const ladder = reading(1);
    whole(id, ladder.piece({ 0: { words: ["new zero"], pictures: [PLACE] } }));
    assert.deepEqual(wouldRead(id, ladder.finished())?.words, ["new zero", "a chart"]);
    value(end(id, ladder.finished()));
    assert.deepEqual([...seen(w, document)].sort(), ["a chart", "new zero"]);
    assert.deepEqual(stand(), [[true, false, true]]);
    assert.deepEqual(
      w.changes.map(({ pictures }) => pictures.map(({ place, now }) => [(place as { rect?: unknown }).rect, now])),
      [[[OTHER, null]]],
    );
  },

  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  "a picture of an office file stands after its paragraph where the file has one, and at the end where it has several":
    async (state, env) => {
      const r = await one(state, env);
      const { w, document } = r;
      const { land, stand, inOrder } = pictures(r);
      const { landed, member, image, shown } = officeFile(r);
      const single = landed("first", [image("seal", "image/png")], [shown(1)]);
      value(land(single, member("seal"), "the seal", read("the seal")));
      const words = () => inOrder().map(({ text }) => text);
      assert.deepEqual(words(), ["a", "b", "the seal", "c"]);

      landed("whole", [image("seal", "image/png"), image("map", "image/x-emf")], [shown(0), shown(1)]);
      assert.deepEqual(words(), ["a", "b", "c", "the seal"]);
      assert.deepEqual(stand(), [
        [true, false, true],
        [false, false, "picture_not_readable"],
      ]);
      assert.equal(seen(w, document).length, 4);

      // canon:88715r — The index is maintained in the same write that changes what it indexes
      landed("whole", [image("seal", "image/png")], [shown(1)], 1);
      assert.deepEqual(
        w.indexed(document).flatMap(({ text, hidden }) => (hidden ? [text] : [])),
        ["b", "the seal"],
      );
    },

  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  "a page half landed keeps its words and their chain under a whole reading that gives none of it": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { w, document, begin, land, whole, end, giveUp, wouldRead } = r;
    const id = value(begin("first"));
    value(land(id, reading(2).piece({ 0: { words: ["zero"] }, 1: { words: runs(1, 300), by: OCR } })));
    value(giveUp(id));
    w.changes.length = 0;
    const over = value(begin("whole"));
    const ladder = reading(2);
    whole(over, ladder.piece({ 0: { words: ["new zero"] } }));
    const finished = ladder.finished({ cut: CUT });
    const would = wouldRead(over, finished);
    assert.deepEqual([would?.words.length, would?.whole, would?.takes], [256, false, true]);
    assert.deepEqual(value(end(over, finished)), { took: true, pages: [0], reading: over });
    assert.equal(seen(w, document).length, 256);
    assert.deepEqual(w.changes[0]?.now?.chain, chains({ 0: { words: ["0"] }, 1: { words: ["1"], by: OCR } }));
  },

  "a page half landed is owed as one, and one half landed again has other words": async (state, env) => {
    const r = await one(state, env);
    const { w, document, ctx, begin, land, whole, giveUp } = r;
    const id = value(begin("first"));
    const ladder = reading(4);
    const { piece, ...given } = ladder.piece({ 0: { unread: "not-reached" } });
    whole(id, { ...given, piece: { ...piece, counters: { written: 0, skipped: 0, owed: 1, failed: 0 } } });
    // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
    value(land(id, ladder.piece({ 1: { words: runs(1, 300), by: OCR, more: { noPdfWorker: true } } })));
    value(giveUp(id));
    const counts = () => {
      const [held] = textsHeld(w.text, ctx, [document]);
      return typeof held === "object" ? held?.reading.counts : null;
    };
    const why = () => [...pagesStand(w.landing, document)].map((page) => page.why);
    assert.deepEqual([counts()?.owed, why()], [2, ["not-reached", ...Array(3).fill("reader-ended")]]);

    // It also states a page unread that the text never came to, before it gives its first word, and one after.
    const next = value(begin("pages"));
    const some = reading(4, {});
    whole(next, some.piece({ 2: { unread: "not-legible" } }));
    assert.equal(why()[2], "reader-ended");
    whole(next, some.piece({ 1: { words: ["one"], by: OCR }, 3: { unread: "worker-failed" } }));
    assert.deepEqual(value(giveUp(next)), { took: true, pages: [1], reading: next });
    assert.deepEqual(why(), ["not-reached", null, "not-legible", "worker-failed"]);
    assert.deepEqual([counts()?.owed, counts()?.skipped], [2, 1]);

    const half = value(begin("pages"));
    value(land(half, reading(4, {}).piece({ 1: { words: runs(2, 300), by: OCR } })));
    value(giveUp(half));
    const other = value(begin("pages"));
    value(land(other, reading(4, {}).piece({ 1: { words: runs(3, 300), by: OCR } })));
    assert.deepEqual(value(giveUp(other)), { took: true, pages: [1], reading: other });
    assert.equal(counts()?.owed, 3);
  },

  "the words of pictures stay in the order that a page read again shows them in": async (state, env) => {
    const r = await readOf(state, env, [{ words: ["zero"], pictures: [PLACE, OTHER] }]);
    const { w, document, first, begin, whole, end } = r;
    const { land, inOrder } = pictures(r);
    value(land(first, painted(0, OTHER), "both", read("a seal")));
    const id = value(begin("pages"));
    const ladder = reading(1, {});
    whole(id, ladder.piece({ 0: { words: ["new zero"], pictures: [OTHER, PLACE], by: OCR } }));
    value(end(id, ladder.finished()));
    value(land(id, painted(0, PLACE), "both", read("a chart")));
    assert.deepEqual(
      inOrder().map(({ text }) => text),
      ["new zero", "a seal", "a chart"],
    );
    assert.deepEqual([...seen(w, document)].sort(), ["a chart", "a seal", "new zero"]);
  },

  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  "a search answers from no text of a document out of use, and what is cleared is told of at once": async (
    state,
    env,
  ) => {
    const r = await readOf(state, env, [{ words: ["zero"], pictures: [PLACE] }]);
    const { w, document, ctx, first } = r;
    value(pictures(r).land(first, painted(0, PLACE), "the chart", read("a chart")));
    w.changes.length = 0;
    assert.equal(await told(r), first);
    await w.alter(FILE, document);
    assert.equal(await told(r), null);
    // The scheduler clears it while it is out of use, since it may never be read again.
    cleared(r);
    assert.deepEqual(
      w.changes.map(({ before, now, pages, pictures }) => [before?.reading, now, pages, pictures.length]),
      [[first, null, null, 1]],
    );
    assert.deepEqual([...w.indexed(document)], []);
    cleared(r);
    assert.equal(w.changes.length, 1);
    await w.mend(FILE, document);
    assert.equal(await told(r), null);
    assert.equal(codeOf(mayLand(w.landing, ctx, document, first)), "landing_over");
  },

  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  "a document that proves to be a register's file is read no further and gives no text": async (state, env) => {
    const r = await readOf(state, env, ["zero"]);
    const { w, document, ctx, first, begin } = r;
    const under = value(begin("pages"));
    value(registerRegisterFiles(w.text, (one) => one === document));
    assert.equal(codeOf(registerRegisterFiles(w.text, () => false)), "register_files_registered");
    assert.equal(codeOf(mayLand(w.landing, ctx, document, under)), "landing_over");
    const begun = { reads: "first", capture: w.digestOf(FILE), build: null, asked: null, again: null } as const;
    assert.equal(codeOf(w.inTx((tx) => beginBody(w.landing, tx, ctx, document, begun))), "text_not_read");
    assert.equal(await told(r), null);
    cleared(r);
    assert.deepEqual([w.changes[0]?.before?.reading, w.changes[0]?.now], [first, null]);
    assert.deepEqual([...w.indexed(document)], []);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a document is not forgotten on a ground that names no order": async (state, env) => {
    const { w, document } = await readOf(state, env, ["zero"]);
    const forgot = await w.holding(document, (hold) =>
      w.inTx((tx) => forgetText(w.text, tx, document, { ground: "court_order", order: "" }, "ann" as never, hold)),
    );
    assert.equal(codeOf(forgot), "ground_incomplete");
    assert.deepEqual([seen(w, document), w.tombstones()], [["zero"], []]);
  },

  "a document read without a word leaves the index as it is forgotten": async (state, env) => {
    const { w, document, first } = await readOf(state, env, [{ unread: "not-reached" }]);
    assert.equal(w.searched(document).current, first);
    const ground = { ground: "court_order", order: "24-117" } as const;
    value(
      await w.holding(document, (hold) =>
        w.inTx((tx) => forgetText(w.text, tx, document, ground, "ann" as never, hold)),
      ),
    );
    assert.equal(w.searched(document).current, null);
  },
});
