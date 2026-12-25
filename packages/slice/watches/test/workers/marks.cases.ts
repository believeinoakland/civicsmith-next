import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  clearSecondLook,
  expungeSecondLookNotes,
  flagSecondLook,
  type MarkedItem,
  marksReader,
  markWatched,
  notesExpungedUnderHold,
  registerMarkable,
  type SecondLook,
  secondLooks,
  WATCHES_PACKAGE,
  watchesRebuild,
  watchMarks,
} from "../../contract.ts";
import { follow } from "./linked.ts";
import { aiIn, at, bringLimited, capture, entity, HOUR, member, TIPS, type Who, type World, world } from "./world.ts";

const NOTE = "Is the date of this right?";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;

const documentOf = async (w: World, name = "agenda"): Promise<MarkedItem> => ({
  kind: "document",
  id: await capture(w, `https://board.example.gov/${name}`, `The ${name}.\n`),
});
const limitedTo = async (w: World, project: Id<string>): Promise<MarkedItem> => ({
  kind: "document",
  id: await bringLimited(w, project, "Given to the project.\n"),
});
const marked = async (w: World, who: Who) =>
  (await w.done(who, watchMarks, { after: null, limit: 50 })).items.map(({ item }) => item.id);
const looks = async (
  w: World,
  who: Who,
  item: MarkedItem | null = null,
  open = false,
): Promise<readonly SecondLook[]> => (await w.done(who, secondLooks, { item, open, after: null, limit: 50 })).items;

export const Cases = casesObject({
  // canon:25nyjs — A watch mark is read back only to the member who set it
  "a mark is told to the member who set it, and to nobody else in any read": async (state, env) => {
    const w = world(state, env);
    const [first, second] = [await documentOf(w), await documentOf(w, "minutes")];
    const mark = (who: Who, item: MarkedItem, on = true) => w.done(who, markWatched, { item, on });
    w.here.members.set("bo", member({ contributes: false }));
    assert.deepEqual(await mark("bo", first), { item: first, on: true, stood: false });
    assert.equal((await mark("bo", first)).stood, true);
    await mark("bo", second);
    assert.deepEqual(await marked(w, "bo"), [second.id, first.id]);
    const page = await w.done("bo", watchMarks, { after: null, limit: 1 });
    const next = await w.done("bo", watchMarks, { after: page.next, limit: 1 });
    assert.deepEqual([next.items[0]?.item, next.next], [first, null]);

    // Ann administers.
    assert.deepEqual(await marked(w, "ann"), []);
    assert.equal(await w.refused("ann", watchMarks, { after: page.next, limit: 1 }), "position_malformed");
    assert.equal(await w.refused(aiIn(TIPS, "bo"), watchMarks, { after: null, limit: 1 }), "class_refused");
    assert.equal(await w.refused({ unsigned: "bo" }, markWatched, { item: first, on: false }), "not_a_session");
    const reader = marksReader(w.watches);
    const ids = [first.id, second.id] as Id<string>[];
    const watched = async (who: Who) => {
      const ctx = await w.as(who);
      return [reader.marked(ctx, "watched", null, 5)?.ids, reader.marksOf(ctx, ids)?.map((one) => one.watched)];
    };
    assert.deepEqual(await watched("bo"), [ids.toReversed(), [true, true]]);
    for (const who of ["ann", aiIn(TIPS, "bo"), { unsigned: "bo" }])
      assert.deepEqual(await watched(who), [[], [false, false]]);

    assert.deepEqual(await mark("bo", first, false), { item: first, on: false, stood: false });
    assert.equal((await mark("bo", first, false)).stood, true);
    assert.deepEqual(await marked(w, "bo"), [second.id]);
  },

  "what a call may not see, what isn't held and a kind nothing answers for are one unknown item": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const limited = await limitedTo(w, TIPS);
    const body = { kind: "entity", id: await entity(w, "body", "Selectboard") };
    const unseen: readonly MarkedItem[] = [
      limited,
      { kind: "document", id: "INFO-2026-0000000000000000" },
      { kind: "document", id: body.id },
      { kind: "follow", id: "FOLLOW-2026-0000000000000000" },
      { kind: "plan", id: "PLAN-2026-aaaaaaaaaaaaaaaa" },
    ];
    for (const item of unseen) {
      assert.equal(await w.refused("cy", markWatched, { item, on: true }), "item_unknown");
      assert.equal(await w.refused("cy", flagSecondLook, { item, note: NOTE }), "item_unknown");
      assert.equal(await w.refused("cy", clearSecondLook, { item }), "item_unknown");
      const asked = { item, open: false, after: null, limit: 5 };
      assert.equal(await w.refused("cy", secondLooks, asked), "item_unknown");
      assert.equal(await w.refused("cy", expungeSecondLookNotes, { item, ground: UNLAWFUL }), "item_unknown");
    }
    // A mark and a flag go out of every read with the sight of the item, and come back with it.
    await w.done("bo", markWatched, { item: limited, on: true });
    await w.done("bo", flagSecondLook, { item: limited, note: NOTE });
    const told = async (who: Who) => {
      const ctx = await w.as(who);
      const reader = marksReader(w.watches);
      const [marks] = reader.marksOf(ctx, [limited.id as Id<string>]) ?? [];
      const flagged = reader.marked(ctx, "flagged", null, 5)?.ids.length;
      return [(await looks(w, who)).length, flagged, marks?.watched, marks?.flagged?.note ?? null];
    };
    assert.deepEqual(await told("bo"), [1, 1, true, NOTE]);
    assert.deepEqual(await told(aiIn(TIPS, "bo")), [1, 1, false, NOTE]);
    assert.deepEqual(await told("cy"), [0, 0, false, null]);
    w.here.projects.get(TIPS)?.joined.delete("bo");
    assert.deepEqual([await told("bo"), await marked(w, "bo")], [[0, 0, false, null], []]);
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a flag on somebody whom only a hidden document names is told to nobody outside": async (state, env) => {
    const w = world(state, env);
    const { id: document } = await limitedTo(w, TIPS);
    const item = { kind: "entity", id: await entity(w, "person", "Jane Roe") };
    const passage = { document, extent: { kind: "document", ref: "document" } };
    await w.done("bo", resolve, { document, references: [{ passage, text: "Jane Roe", key: null, name: "Jane Roe" }] });
    await w.done("bo", flagSecondLook, { item, note: NOTE });
    assert.equal((await looks(w, "bo")).length, 1);
    assert.deepEqual(await looks(w, "cy"), []);
    assert.equal(await w.refused("cy", flagSecondLook, { item, note: NOTE }), "item_unknown");
  },

  // canon:yjtmcf — Watch mark
  "a kind that another package offers is marked and flagged as its owner answers, by one owner": async (state, env) => {
    const w = world(state, env);
    const item = { kind: "plan", id: "PLAN-2026-aaaaaaaaaaaaaaaa" };
    const reader = {
      titled: (_ctx: unknown, id: string) =>
        id === item.id ? ({ ok: true, value: "The plan" } as const) : ({ ok: false, code: "item_unknown" } as const),
      changes: () => [],
    };
    assert.equal(registerMarkable(w.watches, "plan", reader).ok, true);
    for (const kind of ["plan", "document"])
      assert.deepEqual(registerMarkable(w.watches, kind, reader), { ok: false, code: "markable_kind_taken" });
    await w.done("bo", markWatched, { item, on: true });
    await w.done("bo", flagSecondLook, { item, note: NOTE });
    assert.deepEqual([await marked(w, "bo"), (await looks(w, "cy", item)).length], [[item.id], 1]);
    assert.equal(await w.refused("bo", markWatched, { item: { ...item, id: "another" }, on: true }), "item_unknown");
  },

  // canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a flag and its note go through the states of their table, and no way else": async (state, env) => {
    const w = world(state, env);
    const item = await documentOf(w);
    const flag = (who: Who, note = NOTE) => w.done(who, flagSecondLook, { item, note });
    const expunge = { item, ground: UNLAWFUL };
    assert.equal(await w.refused("bo", clearSecondLook, { item }), "not_flagged");
    assert.equal(await w.refused("bo", expungeSecondLookNotes, expunge), "nothing_to_expunge");

    const raised = await flag("bo", `  ${NOTE} `);
    const open = { item, by: "bo", at: at(w.clock.now()), note: NOTE, expunged: null, cleared: null };
    assert.deepEqual(raised, { flag: open, stood: false });
    assert.deepEqual(await flag("cy", "Another note."), { flag: open, stood: true });
    w.clock.advance(HOUR);
    const cleared = { by: "cy", at: at(w.clock.now()) };
    assert.deepEqual(await w.done("cy", clearSecondLook, { item }), { ...open, cleared });
    assert.equal(await w.refused("bo", clearSecondLook, { item }), "not_flagged");

    // Flagged again, and then the note of both goes, of the one cleared and of the one open.
    const second = await flag("cy", "A second note.");
    assert.deepEqual([second.stood, (await looks(w, "ann")).length], [false, 2]);
    assert.deepEqual(await looks(w, aiIn(TIPS), item, true), [second.flag]);
    assert.deepEqual(await w.done("ann", expungeSecondLookNotes, expunge), { expunged: true });
    const expunged = { by: "ann", at: at(w.clock.now()), ground: "unlawful_to_hold" };
    const gone = { note: null, expunged };
    assert.deepEqual(await looks(w, "bo"), [
      { ...second.flag, ...gone },
      { ...open, cleared, ...gone },
    ]);
    const [marks] = marksReader(w.watches).marksOf(await w.as("bo"), [item.id as Id<string>]) ?? [];
    assert.deepEqual(marks?.flagged, { by: "cy", at: second.flag.at, ...gone });
    for (const words of [NOTE, "A second note."]) assert.deepEqual(w.keeps(WATCHES_PACKAGE, words), []);
    assert.equal(await w.refused("bo", expungeSecondLookNotes, expunge), "nothing_to_expunge");

    // Still open, it is cleared; and a note taken out before says nothing of a later one.
    await w.done("bo", clearSecondLook, { item });
    assert.equal((await flag("bo", "A third note.")).flag.expunged, null);
    await w.done("bo", expungeSecondLookNotes, { item, ground: CONFIDENTIAL });
    assert.deepEqual(
      (await looks(w, "bo")).map((one) => one.expunged?.ground),
      ["confidential", "unlawful_to_hold", "unlawful_to_hold"],
    );
  },

  "a flag is raised and cleared by who contributes, with a note of one line that isn't too long": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const item = await documentOf(w);
    for (const note of ["", " \n ", "One line.\nAnother.", "One line.\u2028Another."])
      assert.deepEqual(await w.ask("bo", flagSecondLook, { item, note }), { ok: false, code: "note_malformed" });
    const facts = [
      { name: "size", value: 501 },
      { name: "bound", value: 500 },
    ];
    const long = await w.ask("bo", flagSecondLook, { item, note: "é".repeat(501) });
    assert.deepEqual(long, { ok: false, code: "note_malformed", facts });
    await w.done("bo", flagSecondLook, { item, note: "\u{1f4c4}".repeat(500) });
    w.here.members.set("dee", member({ contributes: false }));
    assert.equal((await looks(w, "dee")).length, 1);
    assert.equal(await w.refused("dee", clearSecondLook, { item }), "capability_missing");
    assert.equal(await w.refused("dee", expungeSecondLookNotes, { item, ground: UNLAWFUL }), "capability_missing");
    assert.equal(await w.refused(aiIn(TIPS), flagSecondLook, { item, note: NOTE }), "assistant_fenced");
    assert.equal(
      await w.refused("bo", expungeSecondLookNotes, { item, ground: UNLAWFUL }, { password: "not theirs" }),
      "password_wrong",
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold on the item stops the confidential ground alone, any hold does of an entity, and the others are told of":
    async (state, env) => {
      const w = world(state, env);
      const [document, other] = [await documentOf(w), await documentOf(w, "minutes")];
      const person = { kind: "entity", id: await entity(w, "body", "Selectboard") };
      for (const item of [document, other, person]) await w.done("bo", flagSecondLook, { item, note: NOTE });
      const refused = (item: MarkedItem, ground: object = CONFIDENTIAL) =>
        w.refused("bo", expungeSecondLookNotes, { item, ground: ground as never });
      const told = (after = null as never) => notesExpungedUnderHold(w.watches, after, 10);
      w.here.hold = document.id;
      assert.deepEqual([await refused(document), await refused(person)], ["hold_in_place", "hold_in_place"]);
      assert.equal(await refused(other), "accepted");
      assert.deepEqual(told(), { expunged: [], next: null });
      assert.equal(await refused(document, { ground: "court_order", order: " " }), "ground_incomplete");
      assert.equal(
        await refused(document, { ground: "lawful_demand", demandKind: "a_kind_unlisted", demand: "No. 4" }),
        "demand_kind_unlisted",
      );
      assert.equal((await looks(w, "bo", document))[0]?.note, NOTE);
      assert.equal(await refused(document, UNLAWFUL), "accepted");
      w.here.hold = null;
      assert.equal(await refused(person), "hold_unknown");
      assert.equal(
        await refused(person, { ground: "lawful_demand", demandKind: "records_act_order", demand: "No. 4" }),
        "accepted",
      );

      const { expunged, next } = told();
      const [first, second] = expunged;
      const now = { by: "bo", at: at(w.clock.now()) };
      assert.deepEqual(expunged, [
        { position: first?.position, over: document.id, ground: "unlawful_to_hold", ...now, hold: "in_place" },
        { position: second?.position, over: null, ground: "lawful_demand", ...now, hold: "unknown" },
      ]);
      assert.ok(first !== undefined && second !== undefined && first.position < second.position);
      assert.deepEqual(notesExpungedUnderHold(w.watches, first.position, 10).expunged, [second]);
      assert.deepEqual(notesExpungedUnderHold(w.watches, next, 10), { expunged: [], next });

      // A copy put back has none of these rows, and its positions go on past the last one given.
      for (const table of w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%under_hold%'"))
        if (String(table.name).includes("watches")) w.state.storage.sql.exec(`DELETE FROM "${table.name}"`);
      assert.equal(watchesRebuild(w.watches).rebuild(null), null);
      w.clock.advance(HOUR);
      await w.done("bo", clearSecondLook, { item: document });
      await w.done("bo", flagSecondLook, { item: document, note: NOTE });
      assert.equal(await refused(document, UNLAWFUL), "accepted");
      assert.equal(notesExpungedUnderHold(w.watches, next, 10).expunged.length, 1);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "any hold in the team covers a follow of no project, and only its own hold covers one of a project's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const items = await Promise.all([follow(w), follow(w, "b", TIPS)]);
    const [open, ofProject] = items.map(({ id }): MarkedItem => ({ kind: "follow", id }));
    assert.ok(open !== undefined && ofProject !== undefined);
    for (const item of [open, ofProject]) await w.done("bo", flagSecondLook, { item, note: NOTE });
    w.here.hold = (await documentOf(w)).id;
    const refused = (item: MarkedItem, ground: typeof CONFIDENTIAL | typeof UNLAWFUL) =>
      w.refused("bo", expungeSecondLookNotes, { item, ground });
    assert.deepEqual(
      [await refused(open, CONFIDENTIAL), await refused(ofProject, CONFIDENTIAL), await refused(open, UNLAWFUL)],
      ["hold_in_place", "accepted", "accepted"],
    );
    assert.deepEqual(
      notesExpungedUnderHold(w.watches, null, 10).expunged.map(({ over, hold }) => [over, hold]),
      [[null, "in_place"]],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:25nyjs — A watch mark is read back only to the member who set it
  "a document expunged takes its flags with their notes, and its marks without a trace of who watched": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const item = await documentOf(w);
    await w.done("bo", markWatched, { item, on: true });
    await w.done("cy", flagSecondLook, { item, note: NOTE });
    await w.done("ann", expungeDocument, { document: item.id, ground: UNLAWFUL, reason: "It may not be held." });
    assert.deepEqual([await looks(w, "cy"), await marked(w, "bo")], [[], []]);
    for (const words of [NOTE, item.id]) assert.deepEqual(w.keeps(WATCHES_PACKAGE, words), []);
  },
});
