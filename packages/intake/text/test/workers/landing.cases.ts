// How a text lands: a first reading, one begun again beside it, and a whole one beside a text held, down to which of
// them is then read. What a document holds is seen as whoever lands sees it, by the index and by the listener.
import assert from "node:assert/strict";
import type { StatedWhy } from "@civicsmith/found-reading";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BodyBegun,
  beginBody,
  bodyText,
  endBody,
  giveUpBody,
  heldForReading,
  landingReady,
  landPiece,
  mayLand,
  type PieceGiven,
  type ReadingId,
  registerReadingListener,
  registerTextIndex,
} from "../../contract.ts";
import { OCR, PROFILE, paragraphs, reading } from "./pieces.ts";
import { type CasesEnv, codeOf, MINUTE, value, type World, world } from "./world.ts";

const FILE = "the minutes of March";
const ENCRYPTED: StatedWhy = { why: "encrypted" };
const CUT = { why: "reader-failed", code: "worker-unreachable" } as const;

/** One document in use, and the calls by which it is read, each in a transaction of its own as the scheduler makes it. */
async function one(state: DurableObjectState, env: CasesEnv) {
  const w = await world(state, env);
  const document = await w.brought(FILE);
  const ctx = await w.as("scheduler");
  const begin = (reads: BodyBegun["reads"], again: ReadingId | null = null) =>
    w.inTx((tx) =>
      beginBody(w.landing, tx, ctx, document, { reads, capture: w.digestOf(FILE), build: "b1", asked: null, again }),
    );
  const land = (id: ReadingId, given: PieceGiven) => w.inTx((tx) => landPiece(w.landing, tx, ctx, document, id, given));
  const whole = (id: ReadingId, given: PieceGiven) => {
    for (let i = 0; i < 20; i += 1) if (value(land(id, given)).whole) return;
    assert.fail("the piece never landed whole");
  };
  const end = (id: ReadingId, finished: Parameters<typeof endBody>[5], profile = null as typeof PROFILE | null) =>
    w.inTx((tx) => endBody(w.landing, tx, ctx, document, id, finished, profile));
  const giveUp = (id: ReadingId, profile = null as typeof PROFILE | null) =>
    w.inTx((tx) => giveUpBody(w.landing, tx, document, id, CUT, profile));
  /** The text that would be read once a reading ended so. */
  const wouldRead = (id: ReadingId, finished: Parameters<typeof bodyText>[3]) => {
    const text = value(bodyText(w.landing, document, id, finished));
    return text === null
      ? null
      : { words: [...text.units].map((unit) => unit.text), whole: text.whole, takes: text.takes };
  };
  /** The pages of the text held, each with how many words stand on it, and why it is unread. */
  const pages = () =>
    (heldForReading(w.landing, document, [])?.pages ?? []).map(({ page, words, unread }) => [page, words, unread]);
  return { w, document, ctx, begin, land, whole, end, giveUp, wouldRead, pages, FILE };
}
/** The one read from its first piece to its end, with a word on each page. */
async function readOf(state: DurableObjectState, env: CasesEnv, words: readonly string[]) {
  const r = await one(state, env);
  const id = value(r.begin("first"));
  const ladder = reading(words.length);
  r.whole(id, ladder.piece(Object.fromEntries(words.map((word, page) => [page, { words: [word] }]))));
  value(r.end(id, ladder.finished()));
  r.w.changes.length = 0;
  return { ...r, first: id };
}
const runs = (page: number, count: number) => Array.from({ length: count }, (_, i) => `p${page}r${i} `);
const seen = (w: World, document: Id<string>) => w.searched(document).words;

export const Cases = casesObject({
  // canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
  "a first reading is told from its first batch on, each batch once, and is cited from its end": async (state, env) => {
    const { w, document, begin, land, end, wouldRead, pages } = await one(state, env);
    assert.equal(landingReady(w.landing), true);
    const id = value(begin("first"));
    assert.deepEqual([w.searched(document).current, pages()], [null, []]);
    const ladder = reading(3);
    // The second page takes more than one batch.
    const piece = ladder.piece({ 0: { words: ["zero"] }, 1: { words: runs(1, 300) }, 2: { words: ["two"] } });
    assert.deepEqual(value(land(id, piece)), { whole: false });
    assert.equal(w.searched(document).current, id);
    assert.equal(seen(w, document).length, 256);
    // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
    assert.deepEqual(pages(), [
      [0, 1, null],
      [1, 510, "reader-ended"],
    ]);
    assert.deepEqual(value(land(id, piece)), { whole: true });
    assert.deepEqual(pages(), [
      [0, 1, null],
      [1, 600, null],
      [2, 1, null],
    ]);
    // Given again after it landed whole, it writes nothing.
    const before = w.searched(document);
    assert.deepEqual(value(land(id, piece)), { whole: true });
    assert.deepEqual(w.searched(document), before);
    assert.throws(() => land(id, { ...piece, piece: { ...piece.piece, n: 5 } }));
    assert.deepEqual(w.changes, []);

    const finished = ladder.finished();
    assert.deepEqual(wouldRead(id, finished), { words: ["zero", ...runs(1, 300), "two"], whole: true, takes: true });
    assert.deepEqual(value(end(id, finished)), { took: true, pages: null, reading: id });
    assert.deepEqual(w.changes, [
      {
        document,
        capture: w.digestOf(FILE),
        before: null,
        now: { reading: id, chain: finished.chain },
        pages: null,
        pictures: [],
      },
    ]);
    const held = heldForReading(w.landing, document, []);
    assert.deepEqual([held?.chain, held?.provenance], [finished.chain, finished.provenance]);
    assert.equal(codeOf(end(id, finished)), "landing_over");
  },

  "a first reading given up is read as far as it came, a page half landed with it": async (state, env) => {
    const { w, document, begin, land, whole, giveUp, wouldRead, pages } = await one(state, env);
    const id = value(begin("first"));
    const ladder = reading(4);
    whole(id, ladder.piece({ 0: { words: ["zero"] } }));
    const engine = ladder.piece({ 1: { words: runs(1, 300), by: OCR }, 2: { words: ["two"], by: OCR } });
    value(land(id, engine));
    assert.equal(wouldRead(id, null)?.whole, false);
    assert.deepEqual(value(giveUp(id)), { took: true, pages: null, reading: id });
    assert.deepEqual(pages(), [
      [0, 1, null],
      [1, 512, "reader-ended"],
    ]);
    // The words that landed of a piece have the chain they were read by, though the piece never landed whole.
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    assert.deepEqual(w.changes[0]?.now?.chain, engine.piece.chain);
    assert.deepEqual(
      w.indexed(document).map(({ machineRead }) => machineRead),
      [false, ...Array(256).fill(true)],
    );
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a document refused whole has no text, before a piece landed or after, and is begun again": async (state, env) => {
    const { w, document, begin, whole, end, giveUp, wouldRead } = await one(state, env);
    const first = value(begin("first"));
    const nothing = reading(0).finished({ stated: ENCRYPTED, chain: null, facts: null });
    assert.equal(wouldRead(first, nothing), null);
    // Nobody says what its bytes were told to be.
    assert.throws(() => end(first, nothing));
    assert.deepEqual(value(end(first, nothing, PROFILE)), { took: false, pages: null, reading: null });
    assert.equal(codeOf(begin("whole")), "text_not_read");

    const second = value(begin("first"));
    assert.equal(codeOf(begin("whole")), "reading_under_way");
    whole(second, reading(2).piece({ 0: { words: ["zero"] } }));
    assert.deepEqual(value(end(second, nothing)), { took: false, pages: null, reading: null });
    assert.deepEqual(w.searched(document), { current: null, words: [], numbers: [] });

    const third = value(begin("first"));
    assert.deepEqual(value(giveUp(third, PROFILE)), { took: false, pages: null, reading: null });
    // Nothing was ever cited from it.
    assert.deepEqual(w.changes, []);
  },

  "a first reading begun again waits beside what had landed until it has come as far": async (state, env) => {
    const { w, document, begin, whole, end, wouldRead } = await one(state, env);
    const lost = value(begin("first"));
    whole(lost, reading(3).piece({ 0: { words: ["old zero"] }, 1: { words: ["old one"] } }));
    const again = value(begin("first", lost));
    assert.equal(codeOf(begin("first")), "reading_under_way");
    const ladder = reading(3);
    whole(again, ladder.piece({ 0: { words: ["new zero"] } }));
    // canon:bjba2f — The index holds the text of the capture's current chain only
    assert.equal(w.searched(document).current, lost);
    assert.equal(codeOf(mayLand(w.landing, await w.as("scheduler"), document, lost)), "landing_over");
    whole(again, ladder.piece({ 1: { words: ["new one"] } }));
    assert.equal(w.searched(document).current, again);
    assert.deepEqual(seen(w, document), ["new zero", "new one"]);
    whole(again, ladder.piece({ 2: { words: ["new two"] } }));
    assert.equal(wouldRead(again, ladder.finished())?.whole, true);
    assert.equal(value(end(again, ladder.finished())).reading, again);
  },

  "a first reading begun again that never comes as far leaves what had landed as the text read": async (state, env) => {
    const { w, document, begin, whole, end, giveUp, wouldRead, pages } = await one(state, env);
    const lost = value(begin("first"));
    whole(lost, reading(3).piece({ 0: { words: ["old zero"] }, 1: { words: ["old one"] } }));
    // Begun again twice: the text of the second goes, and nobody lands it.
    const second = value(begin("first", lost));
    whole(second, reading(3).piece({ 0: { words: ["second zero"] } }));
    const third = value(begin("first", second));
    const ladder = reading(3);
    whole(third, ladder.piece({ 0: { words: ["third zero"] }, 1: { unread: "worker-failed" }, 2: { words: ["2"] } }));
    assert.deepEqual(wouldRead(third, ladder.finished()), {
      words: ["old zero", "old one"],
      whole: false,
      takes: true,
    });
    assert.deepEqual(value(end(third, ladder.finished())), { took: true, pages: null, reading: lost });
    assert.deepEqual([w.searched(document).current, seen(w, document)], [lost, ["old zero", "old one"]]);
    assert.deepEqual(pages(), [
      [0, 2, null],
      [1, 2, null],
    ]);
    assert.deepEqual(
      w.changes.map(({ before, now }) => [before, now?.reading]),
      [[null, lost]],
    );
    assert.equal(codeOf(giveUp(third)), "landing_over");
  },

  "a document without pages is caught up with by its bytes": async (state, env) => {
    const { w, document, begin, whole, giveUp } = await one(state, env);
    const lost = value(begin("first"));
    whole(lost, paragraphs(0, ["a", "b"], 0, 400));
    const again = value(begin("first", lost));
    whole(again, paragraphs(0, ["a"], 0, 200));
    assert.equal(w.searched(document).current, lost);
    whole(again, paragraphs(1, ["b"], 1, 400));
    assert.equal(w.searched(document).current, again);
    assert.equal(value(giveUp(again)).reading, again);
  },

  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a whole reading waits beside the text held and takes its place in one step, what was kept under its own numbers":
    async (state, env) => {
      const { w, document, first, begin, whole, end, wouldRead } = await readOf(state, env, ["zero", "one", "two"]);
      const lost = value(begin("whole"));
      whole(lost, reading(3).piece({ 0: { words: ["lost"] } }));
      const again = value(begin("whole", lost));
      const ladder = reading(3);
      whole(again, ladder.piece({ 0: { words: ["zero"] }, 1: { words: ["one"], kept: true } }));
      assert.equal(seen(w, document).includes("lost"), false);
      whole(again, ladder.piece({ 2: { words: ["another two"] } }));
      assert.equal(w.searched(document).current, first);
      assert.deepEqual(wouldRead(again, ladder.finished()), {
        words: ["zero", "one", "another two"],
        whole: true,
        takes: true,
      });
      const { chain } = ladder.finished();
      assert.deepEqual(value(end(again, ladder.finished())), { took: true, pages: [2], reading: again });
      assert.deepEqual(w.searched(document), {
        current: again,
        words: ["one", "zero", "another two"],
        numbers: [2, 5, 6],
      });
      assert.deepEqual(
        w.changes.map(({ before, now, pages }) => [before?.reading, now, pages]),
        [[first, { reading: again, chain }, [2]]],
      );
    },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a whole reading that would cost the document words changes nothing": async (state, env) => {
    const { w, document, first, begin, whole, end, giveUp, wouldRead } = await readOf(state, env, ["zero", "one"]);
    const stays = { took: false, pages: [], reading: first };
    const failing = { words: ["zero", "one"], whole: true, takes: false };

    const failed = value(begin("whole"));
    const one = reading(2);
    whole(failed, one.piece({ 0: { words: ["0"] }, 1: { unread: "worker-failed" } }));
    assert.deepEqual(wouldRead(failed, one.finished()), failing);
    assert.deepEqual(value(end(failed, one.finished())), stays);

    const cut = value(begin("whole"));
    const two = reading(2);
    whole(cut, two.piece({ 0: { words: ["0"] } }));
    assert.deepEqual(wouldRead(cut, two.finished({ cut: CUT })), failing);
    assert.deepEqual(value(end(cut, two.finished({ cut: CUT }))), stays);

    const refused = value(begin("whole"));
    assert.deepEqual(value(end(refused, reading(2).finished({ stated: ENCRYPTED }), PROFILE)), stays);
    const left = value(begin("whole"));
    whole(left, reading(2).piece({ 0: { words: ["0"] }, 1: { words: ["1"] } }));
    assert.deepEqual(value(giveUp(left)), stays);
    assert.deepEqual([w.searched(document).current, seen(w, document), w.changes], [first, ["zero", "one"], []]);

    // An engine that looked at the page and found nothing there says what the page holds.
    const looked = value(begin("whole"));
    const three = reading(2);
    whole(looked, three.piece({ 0: { words: ["zero"] }, 1: { unread: "nothing-read", by: OCR } }));
    assert.deepEqual(value(end(looked, three.finished())), { took: true, pages: [1], reading: looked });
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "what was read of bytes since found altered is given no more, and the next first reading clears it": async (
    state,
    env,
  ) => {
    const { w, document, ctx, first, begin, whole, end } = await readOf(state, env, ["zero"]);
    const beside = value(begin("whole"));
    whole(beside, reading(1).piece({ 0: { words: ["beside"] } }));
    await w.alter(FILE, document);
    // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
    assert.equal(codeOf(mayLand(w.landing, ctx, document, beside)), "document_not_in_use");
    assert.equal(codeOf(begin("whole", beside)), "document_not_in_use");
    await w.mend(FILE, document);
    assert.equal(codeOf(mayLand(w.landing, ctx, document, beside)), "landing_over");
    assert.equal(heldForReading(w.landing, document, []), null);
    assert.equal(codeOf(begin("whole")), "text_waiting");

    const next = value(begin("first"));
    assert.equal(w.changes.length, 0);
    const ladder = reading(1);
    whole(next, ladder.piece({ 0: { words: ["sound"] } }));
    assert.deepEqual([w.searched(document).current, seen(w, document)], [next, ["sound"]]);
    value(end(next, ladder.finished()));
    assert.deepEqual(
      w.changes.map(({ before, now }) => [before?.reading, now?.reading]),
      [
        [first, undefined],
        [undefined, next],
      ],
    );
  },

  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "a throw of the listener undoes the end, which is then made again": async (state, env) => {
    const { w, document, first, begin, whole, end, pages } = await readOf(state, env, ["zero"]);
    const again = value(begin("whole"));
    const ladder = reading(1);
    whole(again, ladder.piece({ 0: { words: ["a new zero"] } }));
    w.here.listenerThrows = true;
    assert.throws(() => end(again, ladder.finished()));
    assert.deepEqual(pages(), [[0, 1, null]]);
    w.here.listenerThrows = false;
    assert.equal(value(end(again, ladder.finished())).reading, again);
    assert.deepEqual(pages(), [[0, 3, null]]);
    assert.equal(w.changes[0]?.before?.reading, first);
    assert.equal(w.searched(document).current, again);
  },

  "nothing lands where no index and no listener is registered, and what is begun waits": async (state, env) => {
    const w = await world(state, env, { bare: true });
    const document = await w.brought(FILE);
    const ctx = await w.as("scheduler");
    const begun = { reads: "first", capture: w.digestOf(FILE), build: null, asked: null, again: null } as const;
    const id = value(w.inTx((tx) => beginBody(w.landing, tx, ctx, document, begun)));
    const land = () =>
      w.inTx((tx) => landPiece(w.landing, tx, ctx, document, id, reading(1).piece({ 0: { words: ["zero"] } })));
    assert.equal(landingReady(w.landing), "text_index_absent");
    assert.throws(land);
    const index = { take: () => undefined, drop: () => undefined, current: () => undefined };
    value(registerTextIndex(w.text, index));
    assert.equal(codeOf(registerTextIndex(w.text, index)), "text_index_registered");
    assert.equal(landingReady(w.landing), "reading_listener_absent");
    assert.throws(land);
    value(registerReadingListener(w.text, () => undefined));
    assert.equal(codeOf(registerReadingListener(w.text, () => undefined)), "reading_listener_registered");
    w.clock.advance(MINUTE);
    assert.deepEqual(value(land()), { whole: true });
    // Nobody lands anything in a call made for a member who is away, nor of a document that isn't held.
    const away = await w.as("away");
    assert.throws(() => mayLand(w.landing, away, document, id));
    const absent = "INFO-aaaaaaaaaaaaaaaaaaaaaaaaaa" as Id<string>;
    assert.equal(codeOf(w.inTx((tx) => beginBody(w.landing, tx, ctx, absent, begun))), "document_unknown");
  },

  "a page that holds only its own number is told with it, for whoever reads its picture": async (state, env) => {
    const { w, document, begin, whole } = await one(state, env);
    const id = value(begin("first"));
    const { piece, ...given } = reading(2).piece({
      0: { words: ["12"], unread: "not-reached" },
      1: { words: ["words"] },
    });
    const picture = { page: 0, reason: "image-content-unread", font: null, codes: "", count: 1 } as const;
    const [numbered, ...others] = piece.pages;
    assert.ok(numbered);
    whole(id, { ...given, piece: { ...piece, pages: [{ ...numbered, marks: [picture] }, ...others] } });
    assert.deepEqual(heldForReading(w.landing, document, [0, 1])?.texts, [{ page: 0, text: "12" }]);
  },
});
