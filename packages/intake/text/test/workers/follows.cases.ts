// What follows a reading: the units an index asks for again, the feed of readings, and what the log of looks is told.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  captureAsked,
  readingsAfter,
  registerRegisterFiles,
  type UnitIndexed,
  type UnitsPosition,
  unitsHeld,
  voidText,
} from "../../contract.ts";
import { ENCRYPTED, FILE, one, readOf, runs } from "./one.ts";
import { PLACE, painted, pictures, read } from "./pictures.ts";
import { PROFILE, reading } from "./pieces.ts";
import { codeOf, value } from "./world.ts";

export const Cases = casesObject({
  // canon:88715r — The index is maintained in the same write that changes what it indexes
  // canon:bjba2f — The index holds the text of the capture's current chain only
  "an index makes itself again from the units held, batch by batch, of one reading": async (state, env) => {
    const r = await readOf(state, env, [{ words: runs(0, 300), pictures: [PLACE] }, "one", { unread: "not-reached" }]);
    const { w, document, first, begin, land, whole, end } = r;
    const picture = pictures(r);
    value(picture.land(first, painted(0, PLACE), "once", read("a chart")));
    const batch = (after: UnitsPosition | null, limit = 1000) => unitsHeld(w.text, document, after, limit);
    const start = value(batch(null, 100));
    assert.deepEqual([start.reading, start.landing, start.held, start.units.length], [first, false, 302, 100]);
    const units: UnitIndexed[] = [...start.units];
    let { next } = start;
    while (next !== null) {
      const more = value(batch(next));
      units.push(...more.units);
      next = more.next;
    }
    // What was taken as it landed is what is held.
    const byNumber = (list: readonly UnitIndexed[]) => [...list].sort((a, b) => a.unit - b.unit);
    assert.deepEqual(byNumber(units), byNumber(w.indexed(document)));

    // The unit a position stands after may go before it is read on from.
    const { units: some, next: at } = value(batch(value(batch(null)).next, 45));
    assert.equal(some.at(-1)?.text, "a chart");
    value(picture.land(first, painted(0, PLACE), "twice", read("another chart")));
    assert.deepEqual(
      value(batch(at)).units.map(({ text }) => text),
      ["another chart", "one"],
    );
    assert.equal(value(batch(null, 0)).units.length, 1);

    const place = value(begin("pages"));
    assert.deepEqual([value(batch(null)).landing, codeOf(batch(at))], [true, "accepted"]);
    const ladder = reading(3, { 0: { words: runs(0, 300) }, 1: { words: ["one"] } });
    value(land(place, ladder.piece({ 2: { words: ["two"] } })));
    assert.equal(codeOf(batch(at)), "reading_replaced");
    value(end(place, ladder.finished()));
    assert.equal(value(batch(null)).landing, false);
    assert.throws(() => batch("7" as UnitsPosition));

    // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
    await w.alter(FILE, document);
    assert.equal(codeOf(batch(null)), "document_not_in_use");
    await w.mend(FILE, document);
    assert.equal(codeOf(batch(null)), "text_waiting");
    const anew = value(begin("first"));
    whole(anew, reading(2).piece({ 0: { words: ["anew"] } }));
    const landing = value(batch(null));
    assert.deepEqual([landing.reading, landing.landing, landing.held], [anew, true, 1]);
    assert.equal(codeOf(unitsHeld(w.text, "INFO-2026-0099" as Id<string>, null, 9)), "document_unknown");
    value(registerRegisterFiles(w.text, (file) => file === document));
    assert.equal(codeOf(batch(null)), "text_not_read");
  },

  "every reading that ended, every request for pictures and every text cleared is fed in order": async (state, env) => {
    const r = await one(state, env);
    const { w, document, begin, whole, end, giveUp } = r;
    const picture = pictures(r);
    assert.deepEqual(readingsAfter(w.text, null, 9), { readings: [], next: null });
    const refused = value(begin("first"));
    value(end(refused, reading(0).finished({ stated: ENCRYPTED, chain: null, facts: null }), PROFILE));
    const first = value(begin("first"));
    const ladder = reading(2);
    whole(first, ladder.piece({ 0: { words: ["zero"], pictures: [PLACE] }, 1: { unread: "not-reached" } }));
    value(end(first, ladder.finished()));
    value(picture.land(first, painted(0, PLACE), "ask", read("a chart")));
    picture.ended("ask");
    const attempt = value(begin("whole"));
    value(giveUp(attempt));
    const place = value(begin("pages"));
    const pages = reading(2, { 0: { words: ["zero"], pictures: [PLACE] } });
    whole(place, pages.piece({ 1: { words: ["one"] } }));
    value(end(place, pages.finished()));
    value(
      w.inTx((tx) => {
        voidText(w.landing, tx, document);
        return { ok: true, value: true };
      }),
    );
    const all = readingsAfter(w.text, null, 9);
    assert.deepEqual(
      all.readings.map((ended) => [ended.document, ended.before, ended.reading]),
      [
        [document, null, null],
        [document, null, first],
        [document, first, first],
        [document, first, place],
        [document, place, null],
      ],
    );
    const positions = all.readings.map(({ position }) => position);
    assert.deepEqual(
      [...positions].sort((a, b) => a - b),
      positions,
    );
    const some = readingsAfter(w.text, null, 2);
    assert.deepEqual([some.readings.length, some.next], [2, positions[1]]);
    assert.deepEqual(readingsAfter(w.text, some.next, 9).readings, all.readings.slice(2));
    // Where nothing follows, it is read on from where it was.
    assert.deepEqual(readingsAfter(w.text, all.next, 9), { readings: [], next: positions.at(-1) });
  },

  // canon:t3e882 — A subject with no recorded look has three possible causes, read in order
  "a capture is told by when the record first held it and whether it was ever read, as far as the call may see": async (
    state,
    env,
  ) => {
    const { w, document, begin, giveUp } = await one(state, env);
    const entered = w.now();
    w.clock.advance(DAY);
    const capture = w.digestOf(FILE);
    const other = w.digestOf("never brought in");
    const told = async (who: "ann" | "scheduler" = "ann") => captureAsked(w.text, await w.as(who), [other, capture]);
    const none = { subject: { kind: "capture", capture: other }, entered: null, trace: "none" };
    const [nothing, it] = await told();
    assert.deepEqual([nothing, it?.trace], [none, "none"]);
    assert.ok(it?.entered !== null && it !== undefined && Date.parse(String(it.entered)) <= Date.parse(entered));
    const begun = value(begin("first"));
    // Of one only begun nothing is read.
    assert.equal((await told())[1]?.trace, "none");
    value(giveUp(begun, PROFILE));
    // What a reading came to nothing of was tried all the same, and stays so once its text is cleared.
    for (const who of ["ann", "scheduler"] as const) assert.equal((await told(who))[1]?.trace, "held");
    value(
      w.inTx((tx) => {
        voidText(w.landing, tx, document);
        return { ok: true, value: true };
      }),
    );
    assert.equal((await told())[1]?.trace, "held");
  },
});
