// The sets members hold to act on: what is in one, how long it is held, and what changed under it.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { expungeObservation, recordObservation } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Drift,
  holdSelection,
  mySelections,
  type ReadAsk,
  readSelection,
  releaseSelection,
  selectionHeld,
  setMoved,
} from "../../contract.ts";
import { asked, hitsOf, idsOf, searched } from "./asks.ts";
import { pdf, SCAN } from "./made.ts";
import { type CallerName, DUES, everyRow, fakeOcr, value, type World, world } from "./support.ts";

const byAll = (query: string, more: Partial<ReadAsk> = {}): ReadAsk => ({ ...asked(query), join: "all", ...more });
const things = (...ids: readonly string[]) =>
  ({ ask: { of: "things", things: ids.map((one) => ({ id: one })) } }) as const;
const everything = (ask: ReadAsk, lane: string) => ({ ask: { of: "search", ask, lane } }) as const;
const read = (w: World, selection: string, after: string | null = null, limit = 50, who: CallerName = "ann") =>
  w.done(who, readSelection, { selection, after, limit });
const countsOf = ({ changed, gone, untold }: Drift) => [changed, gone, untold];

export const Cases = casesObject({
  // canon:22rztf — A selection is a lease whose term is published when it is made
  // canon:7k1ch7 — An expired selection and one that never existed answer identically
  // canon:wfdzn6 — A selection is held by the system, not by the client
  "a selection is held for five minutes from its last reading, by its holder alone, and ends without a trace": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [a, b] = [await w.note({ title: "a" }), await w.note({ title: "b", project: DUES })];
    const made = await w.done("ann", holdSelection, things(a, b, a, "NOTE-none"));
    assert.deepEqual([made.picked, made.now, made.leftOut, made.undetermined], [2, 2, 1, 0]);
    assert.equal(Date.parse(made.until) - Date.parse(made.made), 300_000);
    assert.deepEqual([made.search, made.drift.came], [null, { came: "no_search" }]);
    const { selection } = made;
    w.clock.advance(200_000);
    const later = await read(w, selection);
    assert.deepEqual(
      later.things,
      [a, b].map((one) => ({ held: { id: one }, since: "same" })),
    );
    assert.equal(Date.parse(later.selection.until), w.clock.now() + 300_000);
    w.clock.advance(200_000);
    // Looking at what one holds, or acting on it, holds it no longer.
    const listed = await w.done("ann", mySelections, {});
    assert.deepEqual(
      listed.map((one) => [one.selection, one.until, one.picked]),
      [[selection, later.selection.until, 2]],
    );
    assert.equal(value(selectionHeld(w.finding, await w.as("ann"), selection)).things.length, 2);
    assert.deepEqual(await w.done("bo", mySelections, {}), []);
    for (const who of ["bo", "cy"] as const)
      assert.equal(await w.refused(who, readSelection, { selection, after: null, limit: 5 }), "selection_unknown");
    assert.deepEqual(selectionHeld(w.finding, await w.as("bo"), selection), { ok: false, code: "selection_unknown" });
    assert.equal(
      await w.refused("ann", readSelection, { selection: "SEL-none", after: null, limit: 5 }),
      "selection_unknown",
    );
    assert.equal(await w.refused("ann", readSelection, { selection, after: "x", limit: 5 }), "position_malformed");

    assert.ok(everyRow(w).includes(selection));
    w.clock.advance(100_000);
    assert.equal(await w.refused("ann", readSelection, { selection, after: null, limit: 5 }), "selection_unknown");
    assert.deepEqual(await w.done("ann", mySelections, {}), []);
    await w.settle();
    assert.equal(everyRow(w).includes(selection), false, "the consumer lets it go");
    assert.equal(w.alarm() === null || Date.parse(w.alarm() ?? "") > w.clock.now(), true);
  },

  // canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what changed under a selection is told thing by thing, what is gone by one word, and nothing joins it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const kept = await w.note({ title: "Skiff one" });
    const changed = await w.note({ title: "Skiff two" });
    const removed = await w.note({ title: "Skiff three" });
    const closed = await w.note({ title: "Skiff four" });
    const hold = () => w.done("bo", holdSelection, everything(byAll("skiff"), "team"));
    const made = await hold();
    assert.deepEqual(
      [made.picked, made.search?.lane, made.drift.came],
      [4, "team", { came: "counted", n: 0, bounded: false }],
    );
    await w.settle();
    assert.deepEqual(countsOf((await read(w, made.selection, null, 50, "bo")).selection.drift), [0, 0, 0]);
    await w.note({ title: "Skiff two again", revises: changed });
    await w.remove(removed);
    await w.limitNote(closed, [DUES]);
    await w.note({ title: "Skiff five" });
    await w.note({ title: "Skiff hidden", project: DUES });
    for (const settled of [false, true]) {
      if (settled) await w.settle();
      const { selection, things: held } = await read(w, made.selection, null, 50, "bo");
      assert.deepEqual([selection.picked, selection.now, countsOf(selection.drift)], [4, 2, [1, 2, 0]]);
      assert.deepEqual(selection.drift.came, { came: "counted", n: 1, bounded: false });
      assert.deepEqual(
        [...held].sort((a, b) => ("id" in a.held && "id" in b.held ? a.held.id.localeCompare(b.held.id) : 0)),
        [
          { held: { id: kept }, since: "same" },
          { held: { id: changed }, since: "changed" },
        ].sort((a, b) => a.held.id.localeCompare(b.held.id)),
      );
      assert.equal(setMoved(selection.drift), "moved");
    }
    const drift: Drift = { changed: 0, gone: 0, untold: 0, came: { came: "no_search" } };
    assert.equal(setMoved(drift), "same");
    assert.equal(setMoved({ ...drift, untold: 1 }), "untold");
    assert.equal(setMoved({ ...drift, came: { came: "counted", n: 0, bounded: true } }), "untold");
    assert.equal(setMoved({ ...drift, came: { came: "counted", n: 1, bounded: true } }), "moved");
    assert.equal(setMoved({ ...drift, came: { came: "untold", why: "focus_unreadable" } }), "untold");
    assert.equal(setMoved({ ...drift, gone: 1, untold: 3 }), "moved");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a passage nobody read is never said to be the same, and one that was read and holds no text is": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const document = await w.read(pdf([{ text: ["The punt sank."] }, {}, SCAN]), { name: "log.pdf" });
    const things = [1, 2].map((page) => ({ document, place: { kind: "pdf-page", ref: `page ${page + 1}`, page } }));
    const { selection } = await w.done("ann", holdSelection, { ask: { of: "things", things } });
    const since = async () => (await read(w, selection)).things.map((one) => one.since);
    assert.deepEqual(await since(), ["same", "untold"]);
    ocr.say("page 2", ["Nobody saw."]);
    await w.again(document, [2]);
    assert.deepEqual(await since(), ["same", "untold"]);
  },

  // canon:7q5g6w — Selection, of results
  "passages, records and subjects are held too, and a passage has changed only where its words have": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The punt sank.\n\nNobody saw.\n");
    const [hit] = hitsOf(await searched(w, "punt"), "passages");
    assert.ok(hit !== undefined);
    const named = {
      ask: { of: "things", things: [{ document, place: hit.place as JsonValue }, { id: document }] },
    } as const;
    const made = await w.done("ann", holdSelection, named);
    const passages = await w.done("ann", holdSelection, everything(byAll("punt"), "passages"));
    await w.again(document);
    for (const { selection } of [made, passages]) {
      const now = await read(w, selection);
      assert.deepEqual([now.things[0]?.since, now.selection.drift.gone], ["same", 0], "read again, word for word");
    }
    assert.deepEqual((await read(w, passages.selection)).selection.drift.came, {
      came: "counted",
      n: 0,
      bounded: false,
    });
    w.tolls.records = [
      { record: "TOLL-1", amount: 9, text: "punt" },
      { record: "TOLL-2", amount: null, text: "punt" },
    ];
    const tolls = await w.done("ann", holdSelection, everything(byAll("tolls.amount:>5"), "tolls"));
    assert.deepEqual([tolls.picked, tolls.undetermined], [1, 1], "what is undetermined is counted and not held");
    // A record of a dimension this copy keeps no row kind for is not seen by its id.
    assert.equal((await read(w, tolls.selection)).selection.drift.gone, 1);
    assert.deepEqual(everyRow(w).includes("sank"), true, "the index holds the words");
    const rows = JSON.parse(everyRow(w)) as [string, unknown[]][];
    const picked = rows.find(([name]) => name.endsWith("picked"))?.[1];
    assert.equal(JSON.stringify(picked).includes("punt"), false, "and a selection none of them");
  },

  // canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
  "each refusal of a selection is given by its code, and none is then held": async (state, env) => {
    const w = await world(state, env);
    const refused = (args: object, who: CallerName = "ann") => w.refused(who, holdSelection, args as never);
    await w.note({ title: "Only" });
    assert.equal(await refused(things("NOTE-none")), "selection_empty");
    assert.equal(await refused(everything(byAll("nowhere"), "team")), "selection_empty");
    assert.equal(await refused(everything(byAll("only"), "nowhere")), "lane_unknown");
    assert.equal(await refused(everything(byAll("name:only"), "subjects")), "lane_not_searched");
    w.tolls.refuses = "closed";
    assert.equal(await refused(everything(byAll("only"), "tolls")), "lane_not_searched");
    w.tolls.refuses = null;
    assert.equal(
      await refused(things(...Array.from({ length: 10_001 }, (_, n) => `NOTE-${n}`))),
      "selection_too_large",
    );
    const named = { ask: { of: "things", things: [{ document: "INFO-1", place: { kind: "nowhere" } }] } };
    assert.equal(await refused(named), "arguments_malformed");
    assert.equal(await refused(everything(byAll("a OR tolls.amount:>1"), "team")), "join_unsupported");
    // A record past its owner's bound in a field's order is on no page, so that everything would not be.
    w.tolls.records = Array.from({ length: 30 }, (_, n) => ({ record: `TOLL-${n}`, amount: n, text: "only" }));
    w.tolls.most = 10;
    assert.equal(await refused(everything(byAll("only sort:tolls.amount"), "tolls")), "search_cut");
    assert.equal(await w.refused("ann", releaseSelection, { selection: "SEL-1" }), "selection_unknown");
    assert.deepEqual(await w.done("ann", mySelections, {}), []);
    for (const op of ["hold_selection", "read_selection", "release_selection"])
      assert.equal(await w.atDoor("run", op, {}), "assistant_fenced");
    assert.equal(await w.atDoor("run", "my_selections", {}), "class_refused");
    // A member's own acts are of their signed-in session.
    const asBare = [
      w.refused("bare", holdSelection, things("a")),
      w.refused("bare", readSelection, { selection: "a", after: null, limit: 1 }),
      w.refused("bare", mySelections, {}),
      w.refused("bare", releaseSelection, { selection: null }),
    ];
    assert.deepEqual(await Promise.all(asBare), new Array(4).fill("not_a_session"));
  },

  // canon:5qq0p7 — Selecting everything in a result is a different request from fetching a page of it
  "ten thousand things are held and one more is not, the thirty-third selection lets go of the one read longest ago":
    async (state, env) => {
      const w = await world(state, env);
      w.tolls.most = 20_000;
      w.tolls.records = Array.from({ length: 10_000 }, (_, n) => ({ record: `TOLL-${n}`, text: "barge" }));
      const all = await w.done("ann", holdSelection, everything(byAll("barge"), "tolls"));
      assert.equal(all.picked, 10_000);
      w.tolls.records = [...w.tolls.records, { record: "TOLL-more", text: "barge" }];
      assert.equal(await w.refused("ann", holdSelection, everything(byAll("barge"), "tolls")), "selection_too_large");

      const note = await w.note({ title: "One" });
      const held: string[] = [all.selection];
      for (let n = 0; n < 31; n += 1) {
        w.clock.advance(1_000);
        held.push((await w.done("ann", holdSelection, things(note))).selection);
      }
      await read(w, all.selection, null, 1);
      w.clock.advance(1_000);
      await w.done("ann", holdSelection, things(note));
      const kept = (await w.done("ann", mySelections, {})).map(({ selection }) => selection as string);
      assert.equal(kept.length, 32);
      assert.deepEqual([kept.includes(held[0] ?? ""), kept.includes(held[1] ?? "")], [true, false]);
      assert.deepEqual(await w.done("ann", releaseSelection, { selection: held[2] ?? "" }), { released: 1 });
      assert.deepEqual(await w.done("ann", releaseSelection, { selection: null }), { released: 31 });
      assert.deepEqual(await w.done("ann", mySelections, {}), []);
    },

  "a selection's things are read a page at a time": async (state, env) => {
    const w = await world(state, env);
    const notes: string[] = [];
    for (let n = 0; n < 5; n += 1) notes.push(await w.note({ title: `n${n}` }));
    const { selection } = await w.done("ann", holdSelection, things(...notes));
    const seen: string[] = [];
    let after: string | null = null;
    do {
      const page: Awaited<ReturnType<typeof read>> = await read(w, selection, after, 2);
      assert.equal(page.limit, 2);
      seen.push(...page.things.flatMap(({ held }) => ("id" in held ? [held.id] : [])));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(seen, notes);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an item expunged is in no answer from then on, and is gone from the tables at the consumer's next run": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { observation } = await w.done("ann", recordObservation, {
      words: "A sloop burned.",
      observedAt: "2026-12-20",
      where: null,
      basis: "I stood there",
      relays: null,
      draft: null,
      project: null,
    } as never);
    const note = await w.note({ title: "Sloop" });
    await w.settle();
    const bySearch = await w.done("bo", holdSelection, everything(byAll("sloop"), "team"));
    assert.equal(bySearch.picked, 2);
    const ground = { ground: "unlawful_to_hold" };
    await w.done("ann", expungeObservation, { observation, ground, reason: "it may not be held" } as never);
    assert.deepEqual(idsOf(await searched(w, "sloop"), "team"), [note]);
    await w.settle();
    assert.deepEqual(idsOf(await searched(w, "sloop"), "team"), [note]);
    assert.equal(everyRow(w).includes("burned"), false);
    assert.equal(everyRow(w).includes(observation), false);
    const again = { selection: bySearch.selection, after: null, limit: 5 };
    assert.equal(await w.refused("bo", readSelection, again), "selection_unknown");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an expunging takes all the index holds of a document, and every selection that has it or was made of a search":
    async (state, env) => {
      const w = await world(state, env);
      const text = "The vanished yawl.\n";
      const document = await w.read(text, { name: "yawl.txt" });
      const other = await w.read("The ketch.\n", { name: "ketch.txt" });
      const note = await w.note({ title: "Yawl note", cites: [other] });
      const withIt = await w.done("bo", holdSelection, things(document, note));
      const bySearch = await w.done("bo", holdSelection, everything(byAll("ketch"), "passages"));
      const apart = await w.done("bo", holdSelection, things(note));
      assert.deepEqual(idsOf(await searched(w, "vanished"), "passages"), [document]);
      assert.ok(everyRow(w).includes("anished"));
      await w.expunge(document);
      assert.equal(everyRow(w).includes(document), false);
      // The engine keeps the beginning a word shares with the one before it apart, so the rest of it is looked for.
      for (const word of ["anished", "yawl.txt"]) assert.equal(everyRow(w).includes(word), false, word);
      assert.equal(
        await w.refused("bo", readSelection, { selection: withIt.selection, after: null, limit: 5 }),
        "selection_unknown",
      );
      assert.equal(
        await w.refused("bo", readSelection, { selection: bySearch.selection, after: null, limit: 5 }),
        "selection_unknown",
      );
      assert.equal((await read(w, apart.selection, null, 5, "bo")).things.length, 1);
      const after = await searched(w, "vanished OR yawl");
      assert.deepEqual([idsOf(after, "passages"), idsOf(after, "documents"), idsOf(after, "team")], [[], [], [note]]);
      await w.settle();
      assert.equal(everyRow(w).includes(document), false, "nor does the index take it in again");
      assert.deepEqual(idsOf(await searched(w, "ketch"), "passages"), [other]);
    },
});
