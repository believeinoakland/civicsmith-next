import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  deleteNote,
  type Note,
  noteBecame,
  notes,
  noteToShare,
  reviseNote,
  UNDERSTANDING_PACKAGE,
  writeNote,
} from "../../contract.ts";
import { row, rowsOf, understandingOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a note is its author's alone, and to anybody else as none at all": async (state, env) => {
    const w = world(state, env);
    const handle = understandingOf(w);
    // Whoever may not contribute keeps notes all the same.
    w.here.members.set("dee", { administers: false, contributes: false, active: true, cover: null });
    const { note } = await w.done("dee", writeNote, { text: "The clerk seemed afraid." });
    const own = async (who: string) => (await w.done(who, notes, { after: null, limit: 10 })).items;
    assert.deepEqual([await own("dee"), await own("ann")], [[note], []]);
    const missing = "0".repeat(note.note.length);
    const both = async (ask: (id: string) => Promise<unknown>) =>
      assert.deepEqual(await ask(note.note), await ask(missing));
    // Ann administers the team.
    await both((id) => w.ask("ann", reviseNote, { note: id, text: "Mine.", was: note.changedAt }));
    await both((id) => w.ask("ann", deleteNote, { note: id }));
    await both((id) => w.ask("ann", noteBecame, { note: id, made: row(w, "lease") }));
    const [ann, away, dee] = [await w.as("ann"), await w.as({ away: "dee" }), await w.as("dee")];
    await both(async (id) => noteToShare(handle, ann, id));
    await both(async (id) => noteToShare(handle, away, id));
    assert.deepEqual(noteToShare(handle, dee, note.note), { ok: true, value: { text: "The clerk seemed afraid." } });
    assert.equal(await w.refused({ unsigned: "dee" }, notes, { after: null, limit: 10 }), "not_a_session");
  },

  // canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
  // canon:343836 — A write over a stale base is never silently applied
  "a note is replaced in place and deleted for good, and nothing keeps what it said": async (state, env) => {
    const w = world(state, env);
    const kept = (text: string) => w.keeps(UNDERSTANDING_PACKAGE, text);
    const first = (await w.done("dee", writeNote, { text: "The clerk seemed afraid." })).note;
    // Two changes in one instant, by the clock, are still told apart.
    const second = (
      await w.done("dee", reviseNote, { note: first.note, text: "The clerk left.", was: first.changedAt })
    ).note;
    assert.equal(
      await w.refused("dee", reviseNote, { note: first.note, text: "She stayed.", was: first.changedAt }),
      "moved",
    );
    assert.deepEqual([second.text, second.at, kept("afraid")], ["The clerk left.", first.at, []]);

    // canon:m3nb22 — A count is a disclosure
    const hidden = await opened(w, "Who else left?", { project: MINE });
    const question = await opened(w, "Why did the clerk leave?");
    const lease = row(w, "lease");
    for (const made of [hidden, "ROW-2026-none"])
      assert.equal(await w.refused("dee", noteBecame, { note: first.note, made }), "made_unknown");
    await w.done("dee", noteBecame, { note: first.note, made: question });
    const { note } = await w.done("dee", noteBecame, { note: first.note, made: lease });
    assert.deepEqual(note.became.map(({ made }) => made).sort(), [question, lease].sort());
    rowsOf(w).delete(lease);
    const [left] = (await w.done("dee", notes, { after: null, limit: 10 })).items;
    assert.deepEqual(
      left?.became.map(({ made }) => made),
      [question],
    );

    // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
    assert.notEqual(await w.refused("dee", deleteNote, { note: first.note }, { password: null }), "accepted");
    await w.done("dee", deleteNote, { note: first.note });
    assert.deepEqual([kept(first.note), kept("The clerk left."), kept("dee")], [[], [], []]);
    assert.deepEqual((await w.done("dee", notes, { after: null, limit: 10 })).items, []);
  },

  "notes are answered newest first, a page at a time": async (state, env) => {
    const w = world(state, env);
    const written: Note[] = [];
    for (const text of ["One.", "Two.", "Three."]) {
      written.unshift((await w.done("dee", writeNote, { text })).note);
      w.clock.advance(1000);
    }
    await w.done("bo", writeNote, { text: "Another's." });
    const page = await w.done("dee", notes, { after: null, limit: 2 });
    assert.deepEqual(page.items, written.slice(0, 2));
    const last = await w.done("dee", notes, { after: page.next, limit: 2 });
    assert.deepEqual([last.items, last.next], [written.slice(2), null]);
    assert.equal(await w.refused("bo", notes, { after: page.next, limit: 2 }), "position_malformed");
  },
});
