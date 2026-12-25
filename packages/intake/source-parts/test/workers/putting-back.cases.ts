// The parts of a copy that is put back: closed, opened by their members alone, and then replaced by chance.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { at, type Begun, COPY, make, passphrase, START, type Taken, take, world } from "./world.ts";

/** Gives a copy's pages to be kept, as a restoration does. */
function give(parts: Begun["parts"], { made, pages }: Taken): void {
  for (const [part, held] of pages.entries())
    for (const [page, sealed] of held.entries()) C.keepPartPage(parts, COPY, made, { part, page }, sealed);
}
const named = (state: DurableObjectState, table: string) =>
  state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%${table}`).one().name;
const kept = (state: DurableObjectState) =>
  state.storage.sql
    .exec(
      `SELECT part, page, lock, state, hex(sealed) AS sealed FROM "${named(state, "part_page")}" ORDER BY part, page`,
    )
    .toArray();

export const Cases = casesObject({
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a part is closed until its own member opens it, whole or not at all, and chance stands in its place then": async (
    state,
    env,
  ) => {
    const begun = world(state, env);
    const { w, parts, first, second, asked, around } = begun;
    const every = {
      key: "k7",
      words: "of a later release",
      n: 7,
      big: 2n ** 60n,
      bytes: Uint8Array.of(0, 255),
      none: null,
      // Longer than a page, so that a part is read page by page.
      long: "a".repeat(1_100_000),
    };
    second.rows.push({ key: "k7", row: every, to: ["bo"] });
    const [ann, bo, cy] = [await passphrase(), await passphrase(), await passphrase()];
    await make(begun, async () => {
      for (const [who, { lock }] of Object.entries({ ann, bo, cy }))
        await w.done(who, C.lockMyPart, { copy: COPY, lock });
      // Cy leaves the team before the parts are made, and has none.
      w.here.members.set("cy", { ...(w.here.members.get("cy") as never as object), active: false } as never);
    });
    const taken = take(parts);
    assert.equal(taken.made.locks.length, 3);
    assert.equal(taken.made.locks.includes(cy.lock), false);
    C.endParts(parts, COPY);

    const open = (who: string, opener: string) => w.refused(who, C.openMyPart, { copy: COPY, opener });
    const standing = async (who: string) => (await w.done(who, C.sourcePartStanding, {})).copies;
    // Closed: only with every page, each in its place, and only once the copy is put back.
    assert.throws(() => C.copyPutBack(parts, COPY, "complete", at(START)));
    give(parts, taken);
    give(parts, taken);
    const [page = new Uint8Array()] = taken.pages[1] ?? [];
    assert.throws(() => C.keepPartPage(parts, COPY, taken.made, { part: 0, page: 0 }, page));
    assert.equal(await open("bo", bo.opener), "part_not_opened");
    assert.deepEqual(await standing("bo"), []);
    C.copyPutBack(parts, COPY, "complete", at(START));
    C.copyPutBack(parts, COPY, "reduced", at(START + 1));
    const putBack = at(w.clock.now());
    const closed = { copy: COPY, kind: "complete", taken: at(START), putBack, kept: true, opened: null };
    assert.deepEqual(await standing("bo"), [closed]);
    // Nobody can say that dee, who sees nothing here, has no part.
    C.askForParts(parts, "COPY-2" as never, at(w.clock.now() + 1000));
    assert.equal((await w.done("dee", C.partsAsked, {})).length, 1);
    C.endParts(parts, "COPY-2" as never);

    const before = kept(state);
    assert.equal(await open("bo", (await passphrase()).opener), "part_not_opened");
    assert.equal(await open("bo", "a passphrase"), "part_not_opened");
    assert.equal(await open("ann", bo.opener), "part_not_opened", "another member's part is theirs");
    assert.equal(await w.refused("bo", C.openMyPart, { copy: "COPY-3", opener: bo.opener }), "part_not_opened");
    // Being opened: an owner that is stopped leaves it closed, and it is opened again from the start.
    second.isBroken = true;
    await assert.rejects(w.ask("bo", C.openMyPart, { copy: COPY, opener: bo.opener }));
    assert.deepEqual(await standing("bo"), [closed]);
    // What came back before it was stopped is work for its owner's consumer, which nothing else wakes.
    await w.pass(1);
    assert.equal(first.followed, 2);
    first.followed = 0;
    second.isBroken = false;
    // A row that none here can read keeps the part closed, whole, until this Civicsmith was updated; the rest is back.
    const partly = await w.done("bo", C.openMyPart, { copy: COPY, opener: bo.opener });
    assert.deepEqual(partly, { copy: COPY, opened: null, unread: 1 });
    await w.pass(1);
    assert.equal(first.followed, 2);
    assert.deepEqual([[...first.back.keys()], [...second.back.keys()]], [["k1", "k2"], []]);
    assert.deepEqual(await standing("bo"), [{ ...closed, unread: 1 }]);
    assert.deepEqual(await standing("ann"), [closed], "what is unread of another's part is told to nobody else");
    assert.deepEqual(kept(state), before);
    second.isUpdated = true;
    w.clock.advance(5000);
    asked.length = 0;
    // Two calls at once: the other opens the part while this one has read a page of it.
    let other: unknown;
    around.opening = async () => {
      around.opening = async () => undefined;
      other = await w.done("bo", C.openMyPart, { copy: COPY, opener: bo.opener });
    };
    const answer = await w.done("bo", C.openMyPart, { copy: COPY, opener: bo.opener });
    const opened = at(w.clock.now());
    assert.deepEqual(other, answer);
    assert.deepEqual(answer, { copy: COPY, opened, unread: 0 });
    assert.deepEqual(asked, [first.owner, second.owner]);
    assert.deepEqual([...first.back.keys()], ["k1", "k2"]);
    assert.deepEqual(second.back.get("k7"), every);
    // Open: chance takes its pages' place, each as long as before, under another lock.
    await w.settle();
    const after = kept(state);
    const mine = taken.made.locks.indexOf(bo.lock);
    assert.deepEqual(
      after.filter(({ part }) => part !== mine),
      before.filter(({ part }) => part !== mine),
    );
    for (const [i, row] of after.entries()) {
      const was = before[i] ?? {};
      assert.deepEqual([row.state, String(row.sealed).length], ["closed", String(was.sealed).length]);
      assert.equal(row.part === mine, row.lock !== was.lock && row.sealed !== was.sealed);
    }
    w.clock.advance(5000);
    assert.deepEqual(await w.done("bo", C.openMyPart, { copy: COPY, opener: bo.opener }), answer);
    assert.deepEqual(await standing("bo"), [{ ...closed, opened }]);
    assert.deepEqual(await standing("ann"), [closed], "what others opened is told to nobody");
    give(parts, taken);
    assert.deepEqual(kept(state), after, "nothing of a part that was opened comes back");
    assert.equal(await open("ann", ann.opener), "accepted");
    assert.equal(first.back.size, 3);

    // As a further copy brings it: that this one was put back goes along, and neither its parts nor who opened one.
    for (const table of ["part_page", "opened"]) state.storage.sql.exec(`DELETE FROM "${named(state, table)}"`);
    assert.deepEqual(await standing("bo"), [{ ...closed, kept: false }]);
    C.askForParts(parts, "COPY-4" as never, at(w.clock.now() + 1000));
    assert.deepEqual(await w.done("dee", C.partsAsked, {}), [], "no part is here that could be dee's");
    assert.equal((await w.done("ann", C.partsAsked, {})).length, 1);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "a part of a later form is told to its own member as unread, and stays closed": async (state, env) => {
    const begun = world(state, env);
    const { w, parts, first, around } = begun;
    const [ann, bo] = [await passphrase(), await passphrase()];
    // Each part's first line says a form that no release here knows; the rest is as it was.
    around.sealing = (held) => {
      const start = new TextEncoder().encode('{"form":1,');
      if (start.every((byte, i) => held[i] === byte)) held[start.length - 2] = "2".charCodeAt(0);
    };
    await make(begun, async () => {
      for (const [who, { lock }] of Object.entries({ ann, bo })) await w.done(who, C.lockMyPart, { copy: COPY, lock });
    });
    const taken = take(parts);
    C.endParts(parts, COPY);
    give(parts, taken);
    C.copyPutBack(parts, COPY, "complete", at(START));
    const before = kept(state);
    assert.equal(await w.refused("ann", C.openMyPart, { copy: COPY, opener: bo.opener }), "part_not_opened");
    const answer = await w.done("bo", C.openMyPart, { copy: COPY, opener: bo.opener });
    assert.deepEqual(answer, { copy: COPY, opened: null, unread: 2 });
    await w.settle();
    assert.equal(first.back.size, 0);
    assert.deepEqual(kept(state), before);
    const [standing] = (await w.done("bo", C.sourcePartStanding, {})).copies;
    assert.deepEqual([standing?.opened, standing?.unread], [null, 2]);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  "a reduced copy has no part, and the latest copy put back is told first": async (state, env) => {
    const { w, parts } = world(state, env);
    C.copyPutBack(parts, COPY, "reduced", at(START));
    C.copyPutBack(parts, "COPY-2" as never, "reduced", at(START));
    const { copies } = await w.done("dee", C.sourcePartStanding, {});
    assert.deepEqual(
      copies.map(({ copy, kind }) => [copy, kind]),
      [
        ["COPY-2", "reduced"],
        [COPY, "reduced"],
      ],
    );
    const { opener } = await passphrase();
    assert.equal(await w.refused("dee", C.openMyPart, { copy: COPY, opener }), "part_not_opened");
    C.askForParts(parts, "COPY-3" as never, at(START + 1000));
    assert.deepEqual(await w.done("dee", C.partsAsked, {}), []);
  },
});
