// The two tables at the head of the contract's landing, walked row by row in their order: what is held of a document,
// and how a page of it stands. What each step says to the index, the listener and whoever lands is in the other cases.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  forgetText,
  heldForReading,
  landPicture,
  mayLand,
  openLandings,
  pagesStand,
  type ReadingId,
  textRebuild,
  voidText,
} from "../../contract.ts";
import { ENCRYPTED, FILE, one, runs, seen } from "./one.ts";
import { OCR, type PageMade, PICTURE_CHAIN, reading } from "./pieces.ts";
import { codeOf, value } from "./world.ts";

const PLACE = [10, 10, 90, 90] as const;
const ASKED = { by: "ann", at: "2026-12-22T09:00:00.000Z", reason: "the chart" } as never;

export const Cases = casesObject({
  "every step of a document's text": async (state, env) => {
    const { w, document, ctx, begin, land, whole, end, giveUp } = await one(state, env);
    const picture = (held: ReadingId) =>
      w.inTx((tx) =>
        landPicture(w.landing, tx, ctx, document, {
          picture: { kind: "image", ref: "", page: 0, rect: PLACE },
          reading: held,
          asked: ASKED,
          read: {
            ok: true,
            text: "a chart",
            lines: [],
            chain: PICTURE_CHAIN,
            producer: OCR,
            partlyLegible: false,
          },
          digestChecked: true,
        }),
      );
    /** What is held: `nothing` and `refused` are told apart by what a picture asked for is refused with, and a text
     *  still landing from one read by whether its pages stand to be judged. */
    const stands = () => {
      const { current } = w.searched(document);
      if (heldForReading(w.landing, document, []) !== null)
        return [[...pagesStand(w.landing, document)].length > 0 ? "read" : "landing", current, ...seen(w, document)];
      return [codeOf(picture("" as ReadingId)) === "text_not_read" ? "refused" : "nothing"];
    };
    const first = (words: string): Record<number, PageMade> => ({ 0: { words: [words], pictures: [PLACE] } });
    const clear = () =>
      value(
        w.inTx((tx) => {
          voidText(w.landing, tx, document);
          return { ok: true, value: true };
        }),
      );

    const refused = value(begin("first"));
    // Begun, it stands as nothing: a picture asked for is refused as one of a document being read.
    assert.equal(heldForReading(w.landing, document, []), null);
    const nothing = reading(0).finished({ stated: ENCRYPTED, chain: null, facts: null });
    value(end(refused, nothing, reading(1).piece({}).profile));
    assert.deepEqual(stands(), ["refused"]);
    const a = value(begin("first"));
    assert.deepEqual(stands(), ["nothing"]);
    const batched = reading(2).piece({ 0: { words: runs(0, 257) } });
    value(land(a, batched));
    assert.deepEqual(stands(), ["landing", a, ...runs(0, 256)]);
    value(land(a, batched));
    assert.deepEqual(stands(), ["landing", a, ...runs(0, 257)]);
    const b = value(begin("first", a));
    assert.deepEqual(stands(), ["landing", a, ...runs(0, 257)]);
    whole(b, reading(2).piece({ 0: { words: ["b"] } }));
    assert.deepEqual(stands(), ["landing", b, "b"]);
    const c = value(begin("first", b));
    value(giveUp(c));
    assert.deepEqual(stands(), ["read", b, "b"]);
    clear();
    assert.deepEqual(stands(), ["nothing"]);
    const d = value(begin("first"));
    whole(d, reading(2).piece({ 0: { words: ["d"] } }));
    value(end(d, nothing));
    assert.deepEqual(stands(), ["refused"]);

    const e = value(begin("first"));
    const ladder = reading(1);
    whole(e, ladder.piece(first("e")));
    value(end(e, ladder.finished()));
    assert.deepEqual(stands(), ["read", e, "e"]);
    const lost = value(begin("whole"));
    whole(lost, reading(1).piece(first("lost")));
    assert.deepEqual(stands(), ["read", e, "e"]);
    const f = value(begin("whole", lost));
    const taking = reading(1);
    whole(f, taking.piece(first("f")));
    value(end(f, taking.finished()));
    assert.deepEqual(stands(), ["read", f, "f"]);
    const g = value(begin("whole"));
    whole(g, reading(1).piece(first("g")));
    value(giveUp(g));
    assert.deepEqual(stands(), ["read", f, "f"]);

    const h = value(begin("pages"));
    whole(h, reading(1, first("f")).piece(first("h")));
    assert.deepEqual(stands(), ["read", h, "h"]);
    value(giveUp(h));
    assert.deepEqual(stands(), ["read", h, "h"]);
    const i = value(begin("pages"));
    whole(i, reading(1, first("h")).piece({ 0: { unread: "worker-failed" } }));
    value(giveUp(i));
    assert.deepEqual(stands(), ["read", h, "h"]);
    value(picture(h));
    assert.deepEqual(stands(), ["read", h, "h", "a chart"]);

    await w.alter(FILE, document);
    await w.mend(FILE, document);
    assert.equal(heldForReading(w.landing, document, []), null);
    const j = value(begin("first"));
    const last = reading(1);
    whole(j, last.piece(first("j")));
    value(end(j, last.finished()));

    // A copy put back holds none of what waits beside, and the pages read again as they had come.
    const beside = value(begin("whole"));
    assert.equal(textRebuild(w.text).rebuild(null), null);
    assert.equal(codeOf(mayLand(w.landing, ctx, document, beside)), "landing_over");
    assert.deepEqual([...openLandings(w.landing)], []);
    const k = value(begin("pages"));
    whole(k, reading(1, first("j")).piece(first("k")));
    textRebuild(w.text).rebuild(null);
    assert.deepEqual([...openLandings(w.landing)], [{ document, reading: k }]);
    assert.deepEqual(stands(), ["read", k, "k"]);
    assert.deepEqual(value(giveUp(k)), { took: true, pages: [0], reading: k });

    value(
      await w.holding(document, (hold) =>
        w.inTx((tx) =>
          forgetText(w.text, tx, document, { ground: "court_order", order: "24-117" }, "ann" as never, hold),
        ),
      ),
    );
    assert.deepEqual([stands(), w.searched(document).words], [["nothing"], []]);
    // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
    const tables = w.tombstones().map(({ key, table }) => [table, key]);
    assert.ok(tables.length > 5);
    assert.deepEqual(
      tables.filter(([, key]) => JSON.stringify(key) !== JSON.stringify({ document })),
      [],
    );
  },

  "every step of a page": async (state, env) => {
    const { w, document, begin, land, whole, end, giveUp, pages } = await one(state, env);
    /** Each page of the text read: what words of it are held, how what it lacks may be read, and why it is unread. */
    const stand = () =>
      [...pagesStand(w.landing, document)].map(({ page, words, lacks, why }) => [page, words, lacks, why]);

    const a = value(begin("first"));
    const ladder = reading(5);
    whole(a, ladder.piece({ 0: { words: ["zero"] }, 1: { unread: "worker-failed" } }));
    // A page not come to is told of nowhere while the reading goes on.
    assert.deepEqual(pages(), [
      [0, 1, null],
      [1, 0, "worker-failed"],
    ]);
    const long = ladder.piece({ 2: { words: runs(2, 257), by: OCR } });
    value(land(a, long));
    assert.deepEqual(pages()[2], [2, 512, "reader-ended"]);
    value(land(a, long));
    assert.deepEqual(pages()[2], [2, 514, null]);
    value(land(a, ladder.piece({ 3: { words: runs(3, 257), by: OCR } })));
    value(giveUp(a));
    assert.deepEqual(stand(), [
      [0, "all", null, null],
      [1, "none", "picture", "worker-failed"],
      [2, "all", null, null],
      [3, "half", "picture", "reader-ended"],
      [4, "none", "whole", "reader-ended"],
    ]);

    // In place: one is given its first words, another others, and a third none.
    const b = value(begin("pages"));
    const some = reading(5, { 0: { words: ["zero"] }, 2: { words: runs(2, 257), by: OCR } });
    const again = some.piece({
      1: { words: runs(1, 257), by: OCR },
      2: { unread: "worker-failed" },
    });
    value(land(b, again));
    assert.deepEqual(stand()[1], [1, "half", "picture", "reader-ended"]);
    value(land(b, again));
    whole(b, some.piece({ 1: { words: ["one"], by: OCR } }));
    value(end(b, some.finished()));
    assert.deepEqual(stand().slice(1, 4), [
      [1, "all", null, null],
      [2, "all", null, null],
      [3, "half", "picture", "reader-ended"],
    ]);
    assert.deepEqual(pages()[1], [1, 1, null]);

    // A whole reading beside gives no word of the page half landed, which keeps those it had.
    const c = value(begin("whole"));
    const over = reading(5);
    whole(
      c,
      over.piece({
        0: { words: ["zero"] },
        1: { words: ["one"] },
        2: { words: ["two"] },
        3: { unread: "worker-failed" },
        4: { words: ["four"] },
      }),
    );
    assert.equal(value(end(c, over.finished())).took, true);
    assert.deepEqual(stand(), [
      [0, "all", null, null],
      [1, "all", null, null],
      [2, "all", null, null],
      [3, "half", "picture", "reader-ended"],
      [4, "all", null, null],
    ]);
    assert.deepEqual(pages()[3], [3, 512, "reader-ended"]);
  },
});
