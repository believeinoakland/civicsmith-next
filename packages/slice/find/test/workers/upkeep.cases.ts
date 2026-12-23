// Keeping the index true: the consumer, the operator's check, making it again, a copy put back, and starting.
import assert from "node:assert/strict";
import { bindDimensionPackage, registerDimension } from "@civicsmith/kernel-dimension";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { parseStoreName, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  checkIndex,
  findRebuild,
  type IndexFault,
  registerFocus,
  registerMarks,
  registerTeamText,
  remakeIndex,
  startFind,
  type TeamText,
} from "../../contract.ts";
import { everyPage, idsOf, searched, sorted } from "./asks.ts";
import { DUES, everyRow, type Options, pkg, TIPS, tableOf, value, type World, world } from "./support.ts";

/** Every fault the check finds, page after page, with how many documents and items were checked. */
async function faultsOf(w: World, limit = 50): Promise<{ faults: [string, IndexFault][]; checked: number }> {
  const faults: [string, IndexFault][] = [];
  let checked = 0;
  let after: string | null = null;
  do {
    const page: { faults: readonly { id: string; fault: IndexFault }[]; checked: number; next: string | null } =
      await w.done("operator", checkIndex, { after, limit });
    faults.push(...page.faults.map(({ id, fault }): [string, IndexFault] => [id, fault]));
    checked += page.checked;
    after = page.next;
  } while (after !== null);
  return { faults: faults.sort(), checked };
}

export const Cases = casesObject({
  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "the operator's check finds what is missing, other than the record holds, or left over, and mends nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The jetty rotted.\n", { name: "jetty.txt" });
    const note = await w.note({ title: "Jetty" });
    const jot = await w.note({ title: "Jotted", project: DUES });
    const loose = await w.note({ title: "Loose", type: "loose_note" });
    const quiet = await w.note({ title: "Quiet", body: "keep out" });
    assert.deepEqual(
      (await faultsOf(w)).faults.sort(),
      [
        [jot, "missing"],
        [note, "missing"],
        [loose, "type_undeclared"],
      ].sort(),
    );
    await w.settle();
    for (const limit of [1, 50]) assert.deepEqual((await faultsOf(w, limit)).faults, [[loose, "type_undeclared"]]);
    assert.equal(quiet.startsWith("NOTE-"), true);
    const { sql } = w.state.storage;
    sql.exec(`UPDATE "${tableOf(w, "unit_words")}" SET words = 'altered'`);
    sql.exec(`UPDATE "${tableOf(w, "item")}" SET title = 'Altered' WHERE item = '${note}'`);
    sql.exec(`UPDATE "${tableOf(w, "item")}" SET item = 'JOT-2026-aaaaaaaaaaaaaaaa' WHERE item = '${jot}'`);
    const expected = [
      ["JOT-2026-aaaaaaaaaaaaaaaa", "orphan"],
      [jot, "missing"],
      [document, "differs"],
      [loose, "type_undeclared"],
      [note, "differs"],
    ].sort();
    assert.deepEqual((await faultsOf(w)).faults, expected);
    assert.deepEqual((await faultsOf(w)).faults, expected, "it mends nothing");

    // canon:4nrjbb — Every piece of data is marked authoritative or derived
    assert.deepEqual(await w.done("operator", remakeIndex, {}), { remaking: true });
    assert.deepEqual(await w.done("operator", remakeIndex, {}), { remaking: true });
    assert.deepEqual(
      idsOf(await searched(w, "name:altered"), "team"),
      [note],
      "found as it was until it is made again",
    );
    await w.settle();
    assert.deepEqual((await faultsOf(w)).faults, [[loose, "type_undeclared"]]);
    assert.deepEqual(idsOf(await searched(w, "jetty"), "team"), [note]);
    assert.deepEqual(idsOf(await searched(w, "rotted"), "passages"), [document]);
    assert.equal(await w.refused("operator", checkIndex, { after: "x", limit: 5 }), "position_malformed");
    for (const op of ["check_index", "remake_index"]) assert.equal(await w.atDoor("ann", op, {}), "class_refused");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "the index is made from nothing where its tables are empty, documents' text included, and searches go on": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The mole crumbled.\n", { name: "mole.txt" });
    const held = await w.read("The buoy drifted.\n", { name: "buoy.txt" });
    const note = await w.note({ title: "Mole", project: TIPS });
    await w.settle();
    const { sql } = w.state.storage;
    for (const name of ["document", "document_words", "unit", "unit_words", "item", "item_words", "place"])
      sql.exec(`DELETE FROM "${tableOf(w, name)}"`);
    const during = await searched(w, "mole OR crumbled");
    assert.deepEqual([idsOf(during, "documents"), idsOf(during, "team")], [[document], [note]]);
    await w.settle();
    const after = await searched(w, "crumbled OR drifted");
    assert.deepEqual([...idsOf(after, "passages")].sort(), sorted(document, held));
    assert.deepEqual((await faultsOf(w)).faults, []);
    // One lost while the document's row stands is said to be on its way, and is made again.
    sql.exec(`DELETE FROM "${tableOf(w, "unit")}"`);
    sql.exec(`DELETE FROM "${tableOf(w, "unit_words")}"`);
    const short = await searched(w, "drifted");
    assert.deepEqual(short.tally?.none, [{ why: "index_being_made", documents: 2 }]);
    await w.done("operator", remakeIndex, {});
    await w.settle();
    assert.deepEqual(idsOf(await searched(w, "drifted"), "passages"), [held]);
  },

  // canon:0c6kn6 — Purge
  "what is purged is in no answer, and in no table": async (state, env) => {
    const w = await world(state, env);
    const note = await w.note({ title: "Sampan", body: "sampan words" });
    const jot = await w.note({ title: "Sampan too", project: DUES });
    await w.settle();
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: note }));
    assert.deepEqual(idsOf(await searched(w, "sampan"), "team"), [jot]);
    await w.settle();
    assert.deepEqual(idsOf(await searched(w, "sampan"), "team"), [jot]);
    assert.equal(everyRow(w).includes(note), false);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back has its index made again from what was put back, and comes to the same however often it is asked":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("The barque sailed.\n", { name: "barque.txt" });
      await w.note({ title: "Barque", cites: [document] });
      await w.settle();
      const rebuild = findRebuild(w.finding);
      assert.deepEqual([...rebuild.tables].sort(), [
        "document",
        "document_words",
        "item",
        "item_words",
        "unit",
        "unit_words",
      ]);
      const { sql } = w.state.storage;
      for (const name of [...rebuild.tables, "place", "secret"]) sql.exec(`DELETE FROM "${tableOf(w, name)}"`);
      for (const _ of [1, 2]) {
        let after: string | null = null;
        do after = rebuild.rebuild(after);
        while (after !== null);
        assert.deepEqual((await faultsOf(w)).faults, []);
      }
      assert.deepEqual((await everyPage(w, "sailed", "passages", {}, 1)).ids, [document]);
    },

  // canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
  "a dimension whose lane would have another's name, or a word the language keeps, stops the start": async (
    state,
    env,
  ) => {
    const named = (dimensions: Parameters<NonNullable<Options["before"]>>[0], name: string) =>
      value(
        registerDimension(value(bindDimensionPackage(dimensions, { name: pkg(name) } as never)), {
          recordTypes: ["other" as ObjectTypeName],
          relationshipKinds: [],
          neighbours: null,
          find: {
            fields: [],
            find: () => ({ ok: true, value: { items: [], next: null, scanned: "whole" } }),
            count: () => ({ ok: true, value: { n: 0, undetermined: 0, bounded: false } }),
            recordedAt: null,
          },
        }),
      );
    await assert.rejects(
      world(state, env, { before: (dimensions) => named(dimensions, "slice-tolls") }),
      /lane_name_taken.*"name":"tolls"/,
    );
  },

  "find is started once, and each slot is filled once": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(startFind(w.start), {
      ok: false,
      code: "registration_refused",
      package: "@civicsmith/intake-acquisition",
      packageCode: "text_index_registered",
    });
    assert.deepEqual(
      registerFocus(w.finding, () => null),
      { ok: false, code: "focus_reader_registered" },
    );
    const marks = { marked: () => null, marksOf: () => null };
    assert.deepEqual(registerMarks(w.finding, marks), { ok: false, code: "marks_reader_registered" });
  },

  // canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
  "a type of the team's has a name and fields of its own, and is declared before the first search": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text = (type: string, fields: TeamText["fields"] = []): TeamText => ({
      type: type as ObjectTypeName,
      fields,
      awaitsReview: [],
      read: () => null,
    });
    const refusal = (given: TeamText) => {
      const outcome = registerTeamText(w.finding, given);
      return outcome.ok ? "registered" : [outcome.code, ...("field" in outcome ? [outcome.field] : [])];
    };
    const field = (name: string) => ({ name, holds: "text", sortable: false }) as const;
    assert.deepEqual(refusal(text("note")), ["team_text_taken"]);
    assert.deepEqual(refusal(text("toll")), ["team_text_taken"]);
    assert.deepEqual(refusal(text("information")), ["team_text_taken"]);
    for (const type of ["passage", "content", "tolls", "has", "documents"])
      assert.deepEqual(refusal(text(type)), ["team_type_reserved"], type);
    assert.deepEqual(refusal(text("memo", [field("a.b")])), ["team_field_malformed", "a.b"]);
    assert.deepEqual(refusal(text("memo", [field("a"), field("a")])), ["team_field_malformed", "a"]);
    assert.deepEqual(refusal(text("memo", [field("Big")])), ["team_field_malformed", "Big"]);
    assert.equal(refusal(text("memo", [field("has")])), "registered");
    await searched(w, "x");
    assert.throws(() => registerTeamText(w.finding, text("late")), /at startup/);
  },

  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "the operator's check finds words a search would not find by, and marks other than the text was given with": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The jetty rotted.\n", { name: "jetty.txt" });
    const note = await w.note({ title: "Jetty" });
    await w.settle();
    const { sql } = w.state.storage;
    const remade = async () => {
      await w.done("operator", remakeIndex, {});
      await w.settle();
      assert.deepEqual((await faultsOf(w)).faults, []);
    };
    for (const [change, id] of [
      [`DELETE FROM "${tableOf(w, "item_words")}"`, note],
      [`DELETE FROM "${tableOf(w, "document_words")}"`, document],
      [`UPDATE "${tableOf(w, "unit")}" SET kind = 'footnote'`, document],
      [`UPDATE "${tableOf(w, "unit")}" SET hidden = 1`, document],
      [`UPDATE "${tableOf(w, "unit")}" SET envelope = 1`, document],
      [`UPDATE "${tableOf(w, "unit")}" SET machine = 1`, document],
      [`UPDATE "${tableOf(w, "item")}" SET title_order = 'other'`, note],
    ] as const) {
      sql.exec(change);
      assert.deepEqual((await faultsOf(w)).faults, [[id, "differs"]], change);
      await remade();
    }
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "a type of a dimension that answers no search is declared all the same": async (state, env) => {
    const w = await world(state, env, {
      before: (dimensions) =>
        value(
          registerDimension(value(bindDimensionPackage(dimensions, { name: pkg("substrate-mute") } as never)), {
            recordTypes: ["loose_note" as ObjectTypeName],
            relationshipKinds: [],
            neighbours: null,
          }),
        ),
    });
    await w.note({ title: "Loose", type: "loose_note" });
    await w.settle();
    assert.deepEqual((await faultsOf(w)).faults, []);
  },
});
