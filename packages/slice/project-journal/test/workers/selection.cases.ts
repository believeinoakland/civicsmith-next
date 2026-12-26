import assert from "node:assert/strict";
import { holdSelection } from "@civicsmith/slice-find";
import { setStance, stances } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, MINE, TIPS } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";
import { change, chosen, drawn, expunged, FIRST, paper } from "./support.ts";
import { joiningOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
  "a change adds and takes out, and is undone as far as nobody changed the same thing since": async (state, env) => {
    const w = world(state, env);
    const [a, b] = [await paper(w, "one"), await paper(w, "two")];
    const first = await change(w, [a, b], [], "Both bear on the tips.");
    assert.deepEqual((await chosen(w, "bo")).ids, [a, b]);
    // What is there already is passed over, and an act that would change nothing writes nothing.
    assert.equal(await change(w, [a]), null);
    const second = await change(w, [], [a], null, "bo");
    const undone = await w.done("ann", C.undoSelection, { project: TIPS, change: first?.act ?? "" });
    assert.deepEqual(undone.change.removed, [{ record: b }]);
    assert.equal(undone.change.undid, first?.act);
    assert.equal(
      await w.refused("ann", C.undoSelection, { project: TIPS, change: first?.act ?? "" }),
      "nothing_to_undo",
    );
    await w.done("ann", C.undoSelection, { project: TIPS, change: second?.act ?? "" });
    assert.deepEqual((await chosen(w, "bo")).ids, [a]);
    const history = await w.done("bo", C.selectionHistory, { project: TIPS, after: null, limit: 3 });
    assert.deepEqual(
      history.items.map(({ by, undid }) => [by, undid]),
      [
        ["ann", second?.act],
        ["ann", first?.act],
        ["bo", null],
      ],
    );
    const rest = await w.done("bo", C.selectionHistory, { project: TIPS, after: history.next, limit: 3 });
    assert.deepEqual(
      rest.items.map(({ act, why }) => [act, why?.words]),
      [[first?.act, "Both bear on the tips."]],
    );
    assert.equal(rest.next, null);
    assert.equal(await w.refused("bo", C.selection, { project: TIPS, after: "no", limit: 3 }), "position_malformed");
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "what a member may not see is left out and said to be, and is changed by no act of theirs": async (state, env) => {
    const w = world(state, env);
    const [a, h] = [await paper(w, "one"), await paper(w, "kept to us", MINE)];
    const first = await change(w, [a, h], [], "Both.");
    await change(w, [await paper(w, "kept too", MINE)], [], "The source says so.");
    assert.deepEqual(await chosen(w, "bo"), { ids: [a], withheld: true });
    assert.equal((await chosen(w, "ann")).withheld, false);
    const history = await w.done("bo", C.selectionHistory, { project: TIPS, ...FIRST });
    assert.equal(history.withheld, true);
    assert.deepEqual(
      history.items.map(({ added }) => added),
      [[{ record: a }]],
    );
    // One that is there and withheld answers as one that never was.
    const never = "INFO-2026-0000000000000000";
    for (const one of [h, never])
      for (const [add, remove] of [
        [[{ record: one }], []],
        [[], [{ record: one }]],
      ] as const)
        assert.deepEqual(await w.ask("bo", C.changeSelection, { project: TIPS, add, remove, why: null }), {
          ok: false,
          code: "thing_unknown",
          items: [one],
        });
    // Somebody who sees less writes over it all the same, and undoes only what they see.
    await w.done("bo", C.undoSelection, { project: TIPS, change: first?.act ?? "" });
    assert.deepEqual(await chosen(w, "bo"), { ids: [], withheld: true });
    assert.equal((await chosen(w, "ann")).ids.includes(h as never), true);
    assert.equal(
      await w.refused("bo", C.undoSelection, { project: TIPS, change: first?.act ?? "" }),
      "nothing_to_undo",
    );
  },

  "a list names nothing twice and holds no more than its bound": async (state, env) => {
    const w = world(state, env);
    const a = await paper(w, "one");
    const ask = (add: readonly string[]) =>
      w.ask("ann", C.changeSelection, { project: TIPS, add: add.map((record) => ({ record })), remove: [], why: null });
    assert.deepEqual(await ask([a, a]), { ok: false, code: "too_many", items: [a] });
    const bound = C.SELECTION_MAX.atOnce;
    assert.deepEqual(await ask(Array.from({ length: bound + 1 }, (_, i) => `${a}${i}`)), {
      ok: false,
      code: "too_many",
      facts: [{ name: "bound", value: bound }],
    });
  },

  // canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
  "a set held by find is selected as it was seen, and not once it moved unless the member says so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [a, b] = [await paper(w, "one\n\nmore of it"), await opened(w, "Is it so?")];
    const things = [{ id: a }, { id: b }, { document: a, place: paragraph(1) as never }];
    const held = async () => (await w.done("ann", holdSelection, { ask: { of: "things", things } })).selection;
    const set = async (selection: string, thoughMoved: boolean) =>
      w.ask("ann", C.changeSelection, {
        project: TIPS,
        add: { held: selection, thoughMoved },
        remove: [],
        why: null,
      });
    const [first, later] = [await held(), await held()];
    assert.equal((await set(first, false)).ok, true);
    const { ids } = await chosen(w, "bo");
    assert.deepEqual(ids.slice(0, 2), [a, b]);
    const piece = ids[2] as unknown as { readonly document: string; readonly address: string };
    assert.equal(piece.document, a);
    // The same passage named by its address is the same thing.
    const again = { project: TIPS, add: [{ piece }], remove: [], why: null };
    assert.equal((await w.done("ann", C.changeSelection, again)).change, null);
    await change(w, [], [a, b]);
    await cited(w, b, { document: a, place: null });
    assert.deepEqual(await set(later, false), { ok: false, code: "set_moved" });
    assert.equal((await set(later, true)).ok, true);
    assert.deepEqual((await chosen(w, "bo")).ids.slice(0, 2), [a, b]);
    assert.equal(((await set("SEL-none", true)) as { code?: string }).code, "selection_unknown");
    const other = { piece: { document: a, address: "sha256:none" } };
    assert.equal(
      await w.refused("ann", C.changeSelection, { project: TIPS, add: [other], remove: [], why: null }),
      "thing_unknown",
    );
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "what was selected and is gone is said to be, and flagged until somebody who sees all that moved looks": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [a, h] = [await paper(w, "one"), await paper(w, "kept to us", MINE)];
    await change(w, [a, h]);
    const flags = async (who: string) => C.journalFlags(joiningOf(w), await w.as(who), TIPS, null, 50);
    assert.deepEqual((await flags("ann")).flags, []);
    await expunged(w, h);
    assert.deepEqual(await flags("bo"), { flags: [], next: null, withheld: true, sourceWithheld: false });
    await expunged(w, a);
    const [flag] = (await flags("ann")).flags;
    assert.equal(flag?.on, "selection");
    assert.deepEqual(flag?.moved.map(({ source }) => source).sort(), [a, h].sort());
    assert.equal((await flags("bo")).flags[0]?.withheld, true);
    const { items } = await w.done("ann", C.selection, { project: TIPS, ...FIRST });
    assert.deepEqual(
      items.map(({ gone }) => gone),
      [true, true],
    );
    const look = async (who: string, seen: string) => {
      const done = C.lookAtJournalFlag(
        joiningOf(w),
        await w.as(who),
        TIPS,
        "selection",
        { words: "Neither is needed.", drafted: null },
        seen,
      );
      return done.ok ? "cleared" : done.code;
    };
    assert.equal(await look("bo", flag?.stamp ?? ""), "cause_withheld");
    assert.equal(await look("ann", "2026-12-01T00:00:00.000Z"), "moved");
    assert.equal(await look("ann", flag?.stamp ?? ""), "cleared");
    assert.equal(await look("ann", flag?.stamp ?? ""), "not_flagged_here");
    assert.deepEqual((await flags("bo")).flags, []);
    // What is gone is still taken out.
    await change(w, [], [a]);
    assert.deepEqual((await chosen(w, "ann")).ids, [h]);
  },

  // canon:a1sssq — An invited member sees the skeleton; a joined one works
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  "somebody invited sees the questions and documents of the shared record, and nothing left out is said": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const [a, h] = [await paper(w, "one"), await paper(w, "kept to us", MINE)];
    await change(w, [h, a, question, await opened(w, "Is it so?")]);
    const skeleton = (who: string, more: object = FIRST) =>
      w.ask(who, C.projectSkeleton, { project: TIPS, ...FIRST, ...more });
    assert.deepEqual(await skeleton("dee"), { ok: false, code: "not_a_participant" });
    w.here.projects.get(TIPS)?.invited.add("dee");
    const first = await w.done("dee", C.projectSkeleton, { project: TIPS, after: null, limit: 1 });
    assert.deepEqual(first.items, [{ question, words: "Who took the tips?" }]);
    const rest = await w.done("dee", C.projectSkeleton, { project: TIPS, after: first.next, limit: 5 });
    assert.deepEqual(rest, { items: [{ document: a }], next: null });
    // A question left between two pages moves no other out of the next.
    const others = [await drawn(w, "Who else?"), await drawn(w, "Since when?")];
    const [stance] = (await w.done("ann", stances, { project: TIPS, states: null, ...FIRST })).items.filter(
      (one) => one.question === question,
    );
    const left = { project: TIPS, question, to: "left", reason: "Not ours.", was: stance?.act ?? "" } as const;
    await w.done("ann", setStance, left);
    const next = await w.done("dee", C.projectSkeleton, { project: TIPS, after: first.next, limit: 2 });
    assert.deepEqual(
      next.items.map((one) => ("question" in one ? one.question : null)),
      others,
    );
    assert.equal(await w.refused("dee", C.selection, { project: TIPS, ...FIRST }), "not_joined");
    assert.equal(
      await w.refused("cy", C.projectSkeleton, { project: id("PROJ-2026-none"), ...FIRST }),
      "project_absent",
    );
    assert.equal(await w.refused("cy", C.projectSkeleton, { project: MINE, ...FIRST }), "project_absent");
  },
});
