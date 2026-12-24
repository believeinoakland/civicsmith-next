// A held case goes void as soon as anything it covered changes, never comes back, and is never told as held where
// signing it would be refused.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { declareBar, projectBar } from "@civicsmith/slice-projects";
import { declareTie } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CasesEnv, id, TIPS, value, type World, world } from "./support.ts";

type Held = Awaited<ReturnType<World["held"]>>;
/** What a change does to a held case: the causes it is void by, and that signing then refuses it. */
async function changed(
  state: DurableObjectState,
  env: CasesEnv,
  change: (w: World, held: Held) => unknown,
): Promise<{ readonly w: World; readonly held: Held; readonly why: readonly string[] | null }> {
  const w = await world(state, env);
  const held = await w.held();
  const { preparation } = held.prepared;
  const ann = await w.as("ann");
  const signing = value(C.preparedFor(w.preparing, ann, TIPS, preparation));
  value(await C.recheck(w.preparing, ann, signing));
  await change(w, held);
  const why = w.voidedBy(preparation);
  const again = await C.recheck(w.preparing, await w.as("ann"), signing);
  assert.equal(again.ok, false, "signing refuses what is held no more");
  assert.equal(C.lastLook(w.preparing, await w.as("ann"), signing).ok, false);
  return { w, held, why };
}
const voidBy =
  (cause: C.VoidCause, change: Parameters<typeof changed>[2]) => async (state: DurableObjectState, env: CasesEnv) =>
    assert.ok((await changed(state, env, change)).why?.includes(cause), cause);

const bar = async (w: World, capture: "B" | "C") => {
  const { last } = await w.done("ann", projectBar, { project: TIPS, after: null, limit: 1 });
  await w.done("ann", declareBar, {
    project: TIPS,
    bar: { capture, connection: null } as never,
    reason: "Others must be able to check it.",
    was: last,
  });
};
const LETTER = { is: "act", what: "Asked the port for its ledger", when: null } as const;

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a finding withdrawn from under it voids a held case": async (state, env) => {
    const { why, held, w } = await changed(state, env, async (w, { asked }) => {
      await w.cite(asked, await w.fetched("https://city.example.org/other", "Another page."));
      await w.version(asked, "second", { claim: "It was paid late." });
      await w.conclude(asked, "second", {}, "ann");
    });
    assert.ok(why?.includes("finding_moved"));
    const state_ = w.stands(held.prepared.preparation);
    assert.deepEqual(state_?.is === "void" ? state_.findings : null, [held.asked]);
  },
  "a bar declared voids it": voidBy("bar_changed", (w) => bar(w, "C")),
  "a declared bias put in force voids it": voidBy("lens_changed", (w) => w.scrutiny(TIPS)),
  "a document removed for good voids it, and takes its text": async (state, env) => {
    const { w, held, why } = await changed(state, env, (w, { document }) => w.expungeDocument(document));
    assert.ok(why?.includes("material_removed"));
    await w.settle();
    assert.deepEqual(
      w.keeps("What a clerk wrote of").filter((name) => name.includes("case_preparation")),
      [],
    );
    assert.equal(w.stands(held.prepared.preparation)?.is, "void");
  },
  "an owner who is one no more voids it": async (state, env) => {
    const { why } = await changed(state, env, (w) => {
      w.here.left.add("ann");
    });
    assert.ok(why?.includes("preparer_changed"));
  },
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a project that comes to be a counsel matter voids it": voidBy("counsel_matter", (w) => w.here.counsel.add(TIPS)),
  "a stake declared voids it": voidBy("stake_changed", (w) => {
    w.here.stakes[TIPS] = { stake: "Two of us work at the port.", since: null };
  }),
  "a letter the team sent voids it": voidBy("actions_changed", (w) => {
    w.here.acts = { acts: [LETTER], risk: "undetermined" };
  }),
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  "a determination made voids it": voidBy("determination_changed", (w) => {
    w.here.determinedMoves += 1;
  }),
  "a level of credit chosen anew voids it": voidBy("credit_changed", (w, { draft }) =>
    w.done("ann", C.chooseCredit, {
      on: { project: TIPS, draft, for: "publishing" },
      credit: { level: "team" },
      reason: "The team stands by it.",
    }),
  ),

  // canon:8ghvb1 — Undetermined is a first-class answer
  "what can't be read is never told as held, and gives no cause": async (state, env) => {
    const w = await world(state, env);
    const { asked, prepared } = await w.held();
    w.here.unread = true;
    assert.deepEqual(w.stands(prepared.preparation), { is: "undetermined" });
    assert.deepEqual(C.heldFindings(w.preparing, await w.as("ann"), TIPS, asked), { held: [], untold: true });
    const refused = C.preparedFor(w.preparing, await w.as("ann"), TIPS, prepared.preparation);
    assert.equal(refused.ok ? null : refused.code, "not_held");
    // The consumer records nothing of it, and it is held again once it can be read.
    await w.settle();
    w.here.unread = false;
    assert.deepEqual(w.stands(prepared.preparation), { is: "held" });
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "void is for good: a change put back gives no check back": async (state, env) => {
    const w = await world(state, env);
    const { prepared } = await w.held();
    w.here.acts = { acts: [LETTER], risk: "undetermined" };
    await w.settle();
    w.here.acts = { acts: [], risk: "undetermined" };
    assert.deepEqual(w.voidedBy(prepared.preparation), ["actions_changed"]);
    const { moved, next } = C.heldMovedAfter(w.preparing, TIPS, null, 10);
    assert.deepEqual(
      moved.map(({ state: one }) => one.is),
      ["void"],
    );
    assert.deepEqual(C.heldMovedAfter(w.preparing, TIPS, next, 10).moved, []);
    // Its owners are told, until its edition is prepared again.
    assert.deepEqual(await w.told("ann"), ["case_check_void: actions_changed"]);
    assert.deepEqual(await w.told("bo"), []);
    await w.prepare(prepared.draft);
    assert.deepEqual(await w.told("ann"), []);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a bar declared and withdrawn between two looks voids it all the same": async (state, env) => {
    const w = await world(state, env);
    const { prepared } = await w.held();
    await bar(w, "C");
    const { last } = await w.done("ann", projectBar, { project: TIPS, after: null, limit: 1 });
    await w.done("ann", declareBar, { project: TIPS, bar: null, reason: "It was too soon.", was: last });
    assert.deepEqual(w.voidedBy(prepared.preparation), ["bar_changed"]);
  },

  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  "a tie declared since to whom the case concerns is found as it is signed": async (state, env) => {
    const w = await world(state, env);
    const port = await w.entity("body", "Port of Ellery");
    const { asked } = await w.evidenced("Was the harbor lease paid?");
    await w.about(asked, port);
    await w.version(asked, "second");
    await w.conclude(asked, "second", {}, "ann");
    const draft = await w.drafted(asked);
    await w.ready(draft);
    assert.deepEqual(
      (await w.check(draft)).concerns.map(({ name, declared }) => [name, declared]),
      [["Port of Ellery", false]],
    );
    const { preparation } = await w.prepare(draft);
    const signing = value(C.preparedFor(w.preparing, await w.as("ann"), TIPS, preparation));
    await w.done("ann", declareTie, {
      entity: port,
      kind: "holds",
      capacity: "employee",
      note: "I worked there in 2019.",
      attribution: "team",
    });
    const again = await C.recheck(w.preparing, await w.as("ann"), signing);
    assert.deepEqual(again.ok ? null : again.faults?.map(({ check }) => check), ["tie_undisclosed"]);
    assert.ok((await w.check(draft)).concerns.every(({ declared }) => declared));
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what rests on a document is told before it is limited to other projects": async (state, env) => {
    const w = await world(state, env);
    const { document, prepared } = await w.held();
    const resting = C.preparationsResting(w.preparing);
    assert.deepEqual(resting([id(document)], [], []), [prepared.preparation as Id<string>]);
    assert.deepEqual(resting([id(document)], [TIPS], []), []);
  },
});
