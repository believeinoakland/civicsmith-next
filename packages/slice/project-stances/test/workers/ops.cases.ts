import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, id, MINE, member, project, TIPS, type Who } from "@civicsmith/world";
import * as contract from "../../contract.ts";
import { gate, PROJECT_STANCES_PACKAGE, readStance } from "../../contract.ts";
import { last, question } from "./support.ts";
import { aboveOf, stancesOf, world } from "./world.ts";

type AnOp = typeof readStance;
const isOp = (item: unknown): item is AnOp =>
  typeof item === "object" &&
  item !== null &&
  (item as { readonly description?: { readonly owner?: string; readonly nature?: string } }).description?.owner ===
    PROJECT_STANCES_PACKAGE.name &&
  "nature" in (item as AnOp).description;
const NOWHERE = id("PROJ-2026-zzzzzzzzzzzzzzzz");
const NOT_FOR_YOU = ["project_absent", "not_a_participant", "not_joined"];

export const Cases = casesObject({
  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
  // canon:y7gep2 — Authority over a project belongs to its owners
  "every op answers whoever calls as the gate says, and an absent project as a hidden one": async (state, env) => {
    const w = world(state, env, {
      members: { ann: member({ administers: true }), bo: member(), cy: member(), dee: member(), eve: member() },
      projects: {
        [TIPS]: project(["ann"], ["bo", "eve"], { invited: new Set(["cy"]) }),
        [MINE]: project(["ann"], [], { hidden: true, ownMatter: true }),
      },
    });
    const { question: its } = await question(w);
    await w.done("ann", contract.drawOn, { project: TIPS, question: its });
    await w.done("ann", contract.drawOn, { project: MINE, question: its });
    const was = await last(w, its);
    // Eve left, and answers as anybody else does.
    w.here.projects.get(TIPS)?.joined.delete("eve");
    const reason = "We read it again.";
    const note = { words: reason, drafted: null };
    const page = { after: null, limit: 5 };
    const bar = { capture: "A", connection: null };
    const statement = { set: "none", statement: "s1" };
    const falsifier = { falsifier: { none: true }, falsifierDrafted: null };
    const stated = { version: "first", ...falsifier, againstOffice: { against: false }, comment: null };
    const args: Readonly<Record<string, object>> = {
      declareBar: { bar, reason, was: "none" },
      projectBar: page,
      drawOn: { question: its },
      setStance: { question: its, to: "deferred", reason, was: "none" },
      standOn: { question: its, version: null, reason, was: "none" },
      conclude: { question: its, ...stated, limited: false, seen: null, was: "none" },
      withdrawConclusion: { question: its, reason, was: "none" },
      lookedAgain: { question: its, note, seen: "look", was: "none" },
      applyInProject: { question: its, leg: null, statement, effect: null, was: "none" },
      stances: { states: null, ...page },
      readStance: { question: its, ...page },
      whereEvidenceStands: page,
    };
    const ops = Object.entries(contract).filter((entry): entry is [string, AnOp] => isOp(entry[1]));
    assert.deepEqual(ops.map(([name]) => name).toSorted(), Object.keys(args).toSorted());

    aboveOf(w).opened.set(MINE, "team");
    const callers: readonly (readonly [Who, typeof TIPS])[] = [
      ...(["ann", "bo", "cy", "dee", "eve", aiIn(TIPS)] as const).map((who) => [who, TIPS] as const),
      ...(["dee", aiIn(TIPS)] as const).map((who) => [who, MINE] as const),
      ["ann", NOWHERE],
    ];
    for (const [who, named] of callers) {
      const judged = gate(stancesOf(w), await w.as(who), named);
      for (const [name, op] of ops) {
        const got = await w.ask(who, op, { project: named, ...args[name] } as never);
        const isAct = op.description.nature === "authored";
        const said = `${name} by ${JSON.stringify(who)} of ${named}`;
        if (isAct && typeof who !== "string") assert.ok(!got.ok, said);
        else if (!judged.ok) assert.deepEqual(got, judged, said);
        else if (!isAct) assert.ok(got.ok, said);
        else if (!judged.value.acts.may) assert.deepEqual(got, { ok: false, code: judged.value.acts.why }, said);
        else if (name === "declareBar" && !judged.value.acts.owns)
          assert.deepEqual(got, { ok: false, code: "not_an_owner" }, said);
        else assert.ok(got.ok || (got.code === "moved" && !NOT_FOR_YOU.includes(got.code)), said);
      }
    }
    // Nobody but who may act wrote anything, and a hidden project is told of in no field.
    assert.equal(await last(w, its), was);
    aboveOf(w).opened.clear();
    for (const [name, op] of ops)
      assert.deepEqual(
        await w.ask("dee", op, { project: MINE, ...args[name] } as never),
        await w.ask("dee", op, { project: NOWHERE, ...args[name] } as never),
      );
    // Without the capability to contribute, whoever has joined reads and does nothing.
    w.here.members.set("bo", member({ contributes: false }));
    for (const [name, op] of ops) {
      const got = await w.ask("bo", op, { project: TIPS, ...args[name] } as never);
      const code = got.ok ? "accepted" : got.code;
      const expected =
        op.description.nature !== "authored" ? "accepted" : name === "declareBar" ? "not_an_owner" : null;
      assert.equal(code, expected ?? "capability_missing", name);
    }
  },
});
