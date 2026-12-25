// A copy's parts: asked for, chosen for, made, given out, and let go of; and what each member is told meanwhile.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { at, COPY, HOUR, id, make, passphrase, START, take, UNTIL, value, world } from "./world.ts";

const told = async (w: ReturnType<typeof world>["w"], who: string) =>
  (await w.items(who, C.SOURCE_PARTS_PACKAGE)).map(({ summary }) => summary.code);

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:m3nb22 — A count is a disclosure
  "the parts of a copy go from asked for, through made and made anew, to done with, and by no other way": async (
    state,
    env,
  ) => {
    const { w, parts, first, around } = world(state, env);
    const [ann, other] = [await passphrase(), await passphrase()];
    const lock = (who: string, given: string, copy: string = COPY) =>
      w.refused(who, C.lockMyPart, { copy, lock: given });
    assert.throws(() => C.askForParts(parts, COPY, at(START)));
    assert.equal(await lock("ann", ann.lock), "copy_not_asked");

    // Asked for.
    C.askForParts(parts, COPY, UNTIL);
    C.askForParts(parts, COPY, at(START + 9 * HOUR));
    assert.deepEqual(await w.done("ann", C.partsAsked, {}), [{ copy: COPY, until: UNTIL, chosen: null }]);
    assert.deepEqual(await w.done("dee", C.partsAsked, {}), [], "who sees nothing of a source is told of no copy");
    assert.equal(await lock("dee", other.lock), "copy_not_asked");
    assert.equal(await lock("ann", other.lock, "COPY-2"), "copy_not_asked");
    assert.equal(await lock("ann", "a passphrase"), "part_lock_malformed");
    assert.equal(await w.refused({ unsigned: "ann" }, C.partsAsked, {}), "not_a_session");
    assert.equal((await w.done("ann", C.lockMyPart, { copy: COPY, lock: other.lock })).chosen, at(START));
    w.clock.advance(1000);
    assert.equal((await w.done("ann", C.lockMyPart, { copy: COPY, lock: ann.lock })).chosen, at(START + 1000));
    assert.equal(C.partsMade(parts, COPY), null);
    w.clock.advance(HOUR);
    assert.equal(await lock("ann", other.lock), "choosing_ended");

    // Made: one part for each member active now, all of one length, and the same bytes each time.
    await w.settle();
    assert.deepEqual(await w.done("ann", C.partsAsked, {}), []);
    const { made, pages } = take(parts);
    assert.equal(made.making, 1);
    assert.equal(pages.length, 4);
    for (const part of pages) {
      assert.equal(
        part.reduce((sum, page) => sum + page.length, 0),
        C.PART_BYTES,
      );
    }
    assert.equal(new Set(made.locks).size, 4);
    assert.ok(made.locks.includes(ann.lock) && !made.locks.includes(other.lock), "the last choice counts");
    assert.deepEqual(take(parts).pages, pages);
    for (const [making, part, page] of [
      [2, 0, 0],
      [1, 4, 0],
      [1, 0, made.pages],
    ] as const) {
      const answer = C.partPage(parts, COPY, making, part, page);
      assert.equal(answer.ok || answer.code, "part_page_unknown");
    }

    // Made anew by an expunging once every page was given out.
    first.expunged += 1;
    assert.equal(C.partsMade(parts, COPY), null);
    await w.settle();
    const again = C.partsMade(parts, COPY) ?? assert.fail("the parts are made anew");
    assert.equal(again.making, 2);
    // While a page is left that never was, nothing tells of an expunging; with the last one it is as by chance.
    value(C.partPage(parts, COPY, 2, 0, 0));
    first.expunged += 1;
    assert.deepEqual(C.partsMade(parts, COPY), again);
    await w.settle();
    assert.equal(take(parts).made.making, 2);
    assert.equal(C.partsMade(parts, COPY), null);
    const gone = C.partPage(parts, COPY, 2, 0, 0);
    assert.equal(gone.ok || gone.code, "part_page_unknown");
    // Made anew by chance, with nothing expunged.
    await w.settle();
    around.coin = 1;
    assert.equal(take(parts).made.making, 3);
    assert.equal(C.partsMade(parts, COPY), null);
    await w.settle();
    around.coin = 0;
    assert.equal(take(parts).made.making, 4);
    around.coin = 1;
    assert.equal(take(parts).made.making, 4, "chance is asked once for each making");

    // Done with.
    C.endParts(parts, COPY);
    C.endParts(parts, COPY);
    await w.settle();
    assert.equal(C.partsMade(parts, COPY), null);
    assert.equal(await lock("ann", ann.lock), "copy_not_asked");
    assert.deepEqual(w.keeps(C.SOURCE_PARTS_PACKAGE, ann.lock), []);
    C.askForParts(parts, COPY, at(START + 9 * HOUR));
    assert.deepEqual(await w.done("ann", C.partsAsked, {}), [], "a copy that is done with isn't asked for again");
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:m3nb22 — A count is a disclosure
  "each member alone is told to choose, and that something they may see is in nobody's part, never by what tells nothing":
    async (state, env) => {
      const begun = world(state, env);
      const { w, first, second } = begun;
      // Dee sees marks alone, that something was expunged. Cy is told something of a row that bo isn't.
      second.rows.push({ key: "m1", row: { mark: "m1", none: null }, to: ["ann", "bo", "cy", "dee"] });
      const [key, row] = ["k4", { key: "k4", words: "Of all three." }];
      second.rows.push({ key, row, to: ["ann", "bo"] }, { key, row: { ...row, evidence: "Cy's own." }, to: ["cy"] });
      const [bo, cy] = [await passphrase(), await passphrase()];
      await make(begun, async () => {
        const [todo] = await w.items("ann", C.SOURCE_PARTS_PACKAGE);
        assert.deepEqual([todo?.summary.code, todo?.deadline], ["choose_passphrase", { at: UNTIL }]);
        assert.deepEqual(todo?.addressed, [{ to: "member", member: "ann" }]);
        assert.deepEqual(await told(w, "dee"), []);
        await w.done("bo", C.lockMyPart, { copy: COPY, lock: bo.lock });
        assert.deepEqual(await told(w, "bo"), []);
      });
      // What bo locked is k1, k2 and most of k4.
      assert.deepEqual(await told(w, "ann"), ["stayed_out_of_copy"]);
      assert.deepEqual(await told(w, "bo"), []);
      assert.deepEqual(await told(w, "cy"), ["stayed_out_of_copy"]);
      assert.deepEqual(await told(w, "dee"), []);

      // Where cy's own is no more, all that cy may see is in bo's part.
      second.rows.pop();
      second.rows.push({ key, row, to: ["cy"] });
      first.expunged += 1;
      take(begun.parts);
      await w.settle();
      assert.deepEqual(await told(w, "cy"), []);
      assert.deepEqual(await told(w, "ann"), ["stayed_out_of_copy"]);
      assert.equal(cy.lock.length, bo.lock.length);
    },

  // canon:m3nb22 — A count is a disclosure
  "every part grows alike with what is held, whoever may see it and though nobody chose": async (state, env) => {
    const begun = world(state, env);
    begun.first.rows.push({ key: "k9", row: { key: "k9", words: "w".repeat(C.PART_BYTES) }, to: ["ann"] });
    await make(begun, async () => undefined);
    const { made, pages } = take(begun.parts);
    const lengths = pages.map((part) => part.reduce((sum, page) => sum + page.length, 0));
    assert.deepEqual(lengths, Array(4).fill(4 * C.PART_BYTES));
    assert.equal(new Set(made.locks).size, 4);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a making that is stopped, or during which something is expunged, begins again, and nothing of it is given out":
    async (state, env) => {
      const { w, parts, around } = world(state, env);
      C.askForParts(parts, COPY, UNTIL);
      let sealed = 0;
      around.sealing = () => {
        sealed += 1;
        if (sealed === 6) throw new Error("the object was stopped");
      };
      await assert.rejects(w.pass(HOUR), /a consumer threw/);
      assert.equal(C.partsMade(parts, COPY), null);

      // The same object, started again.
      const next = world(state, env);
      next.w.here.members.delete("dee");
      let begun = 0;
      next.around.sealing = () => {
        begun += 1;
        if (begun === 6) next.first.expunged += 1;
        if (begun === 6 + 3 * 4) next.first.rows.push({ key: "k5", row: { key: "k5" }, to: ["ann"] });
      };
      await next.w.pass(HOUR);
      await next.w.settle();
      assert.equal(begun, 2 * 3 * 4, "the parts were made twice, whole");
      assert.equal(take(next.parts).made.making, 1);
      // A copy let go of while its parts are made leaves nothing.
      const other = id("COPY-2");
      C.askForParts(next.parts, other, at(START + 2 * HOUR));
      next.around.sealing = () => C.endParts(next.parts, other);
      await next.w.pass(HOUR);
      await next.w.settle();
      assert.equal(C.partsMade(next.parts, other), null);
      assert.equal(value(C.partPage(next.parts, COPY, 1, 0, 0)).length > 0, true);
    },
});
