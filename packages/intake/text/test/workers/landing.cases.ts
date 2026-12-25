// How a text lands: a first reading, one begun again beside it, and a whole one beside a text held, down to which of
// them is then read. What a document holds is seen as whoever lands sees it, by the index and by the listener.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginBody,
  bodyText,
  heldForReading,
  landingReady,
  landPiece,
  mayLand,
  type ReadingId,
  registerReadingListener,
  registerTextIndex,
  textsHeld,
} from "../../contract.ts";
import { cells, landed, madeOf, unit, unread } from "./office.ts";
import { CUT, ENCRYPTED, FILE, one, readOf, runs, seen } from "./one.ts";
import { OCR, PROFILE, paragraphs, reading } from "./pieces.ts";
import { codeOf, MINUTE, value, world } from "./world.ts";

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

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a page read again to its own number alone has not come as far as the words an engine read there": async (
    state,
    env,
  ) => {
    const { w, document, begin, whole, end } = await one(state, env);
    const lost = value(begin("first"));
    whole(lost, reading(2).piece({ 0: { words: ["7\nthe fee is forty"], by: OCR } }));
    const again = value(begin("first", lost));
    const ladder = reading(2);
    whole(again, ladder.piece({ 0: { words: ["7"], unread: "worker-failed" }, 1: { words: ["one"] } }));
    assert.equal(w.searched(document).current, lost);
    assert.deepEqual(value(end(again, ladder.finished())), { took: true, pages: null, reading: lost });
    assert.deepEqual(seen(w, document), ["7\nthe fee is forty"]);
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

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a reading of a document without pages is given up beside what is told, which it leaves as it was": async (
    state,
    env,
  ) => {
    const { w, document, ctx, begin, whole, giveUp } = await one(state, env);
    const lost = value(begin("first"));
    whole(lost, paragraphs(0, ["a", "b"], 0, 500));
    const again = value(begin("first", lost));
    whole(again, paragraphs(0, ["a"], 0, 100));
    w.clock.advance(MINUTE);
    assert.deepEqual(value(giveUp(again)), { took: true, pages: null, reading: lost });
    // What had landed ended now, whenever its last batch did.
    const [held] = textsHeld(w.text, ctx, [document]);
    assert.equal(typeof held === "object" ? held?.reading.at : null, w.now());
    const beside = value(begin("whole"));
    whole(beside, paragraphs(0, ["a"], 0, 100));
    assert.deepEqual(value(giveUp(beside)), { took: false, pages: [], reading: lost });
    assert.deepEqual(seen(w, document), ["a", "b"]);
  },

  "what is given beforehand of a text has the pages its end tells of": async (state, env) => {
    const { w, document, begin, whole } = await one(state, env);
    const id = value(begin("first"));
    const ladder = reading(2);
    const { piece, ...given } = ladder.piece({ 0: { words: ["zero"] }, 1: { words: ["one"] } });
    const first = piece.first && { ...piece.first, pageCount: null };
    whole(id, { ...given, piece: { ...piece, first } });
    assert.equal(value(bodyText(w.landing, document, id, ladder.finished()))?.pages, 2);
  },

  "what is told of a text is given back as it landed, however long": async (state, env) => {
    const { w, document, ctx, begin, whole } = await one(state, env);
    let landingNow: ReadingId | null = null;
    // Of two texts that differ by one character, one has a pair of surrogates where the value is cut.
    const types = ["", "x"].map((before) => before + "\u{1F600}".repeat(260_000));
    for (const type of types) {
      const id: ReadingId = value(begin("first", landingNow));
      landingNow = id;
      const given = reading(1).piece({ 0: { words: ["zero"] } });
      whole(id, { ...given, profile: { ...PROFILE, kind: { ...PROFILE.kind, type } } });
      const [held] = textsHeld(w.text, ctx, [document]);
      assert.ok(typeof held === "object" && held?.reading.profile.kind.type === type);
    }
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

    // An engine that looked at the page and found nothing there takes none of its words.
    const looked = value(begin("whole"));
    const three = reading(2);
    whole(looked, three.piece({ 0: { words: ["zero"] }, 1: { unread: "nothing-read", by: OCR } }));
    assert.deepEqual(value(end(looked, three.finished())), stays);
    // A page whose own number is all there is of it in both loses nothing by that.
    const scan = { words: ["7"], unread: "not-reached" } as const;
    const numbered = value(begin("whole"));
    const four = reading(3);
    whole(numbered, four.piece({ 0: { words: ["zero"] }, 1: { words: ["one"] }, 2: scan }));
    value(end(numbered, four.finished()));
    const nothing = value(begin("whole"));
    const five = reading(3);
    whole(
      nothing,
      five.piece({ 0: { words: ["zero"] }, 1: { words: ["one"] }, 2: { ...scan, unread: "not-legible" } }),
    );
    assert.equal(value(end(nothing, five.finished())).took, true);
  },

  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a whole reading of a workbook that lost a sheet, or its structure, costs the words held there": async (
    state,
    env,
  ) => {
    const r = await one(state, env);
    const { w, document, begin, whole, end } = r;
    const [fees, notes] = [cells("A1:B2"), cells("A1:A1", "Notes")];
    const all = [unit(0, fees, "copies"), unit(1, notes, "a note")];
    const lost = [unread({ at: cells("A1:Z99") })];
    const again = (given: Parameters<typeof madeOf>[1], refused: object | null = null) => {
      const id = value(begin("whole"));
      const { piece, finished } = madeOf("xlsx", given);
      const structure = (refused ?? piece.piece.structure) as never;
      whole(id, { ...piece, piece: { ...piece.piece, structure } });
      return value(end(id, finished)).took;
    };
    landed(r, "xlsx", { units: all });
    assert.equal(again({ units: [unit(1, notes, "a note")], lists: { unread: lost } }), false);
    // Its reader refused to go on, so nobody knows what else is missing.
    assert.equal(again({ units: all }, { ok: false, code: "damaged" }), false);
    // A part unread in both costs nothing while its words are in both, and does where they aren't.
    const inBoth = unread({ at: cells("A1:Z99", "Other") });
    assert.equal(again({ units: [...all, unit(2, cells("A1:A1", "Other"), "o")], lists: { unread: [inBoth] } }), true);
    assert.equal(again({ units: all, lists: { unread: [inBoth] } }), false);
    assert.equal(again({ units: [...all, unit(2, cells("A1:A1", "Other"), "o")], lists: { unread: [inBoth] } }), true);
    assert.deepEqual(seen(w, document), ["copies", "a note", "o"]);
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

  "a text of altered bytes is named to the index no more where the next reading is refused at once": async (
    state,
    env,
  ) => {
    const { w, document, begin, end } = await readOf(state, env, ["zero"]);
    await w.alter(FILE, document);
    await w.mend(FILE, document);
    const refused = value(begin("first"));
    value(end(refused, reading(0).finished({ stated: ENCRYPTED, chain: null, facts: null }), PROFILE));
    assert.equal(w.searched(document).current, null);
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
