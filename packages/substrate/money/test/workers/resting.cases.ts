// Limiting a document afterward: what of money's rests on it outside the projects it is to be limited to, and how a fact
// would then stand.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { type EventId, holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AdoptedBinding,
  actInSet,
  createSet,
  factsConcerning,
  factsOutside,
  factsResting,
  type MoneySetId,
  sayWhetherSame,
  setFundType,
  stateStanding,
  withdrawFact,
} from "../../contract.ts";
import {
  copies,
  document,
  entity,
  event,
  fact,
  hex,
  inquiry,
  onPage,
  PROJECT_A,
  PROJECT_B,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const limited = (doc: string) => ({
  documents: [doc as Id<string>],
  within: [PROJECT_A],
  projects: [PROJECT_A, PROJECT_B],
});

/** What money says rests on the document from outside project A, in the order of the ids. */
function resting(w: World, doc: string): readonly string[] | null {
  const { documents, within, projects } = limited(doc);
  const told = factsResting(w.money, () => w.ctx.scheduler)(documents, within, projects);
  return told === null ? null : [...new Set<string>(told)].sort();
}

/** An event held from a date the document states. */
async function eventIn(w: World, doc: string): Promise<EventId> {
  const [dated] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: inquiry(w, true, [doc]),
    facts: [{ passage: onPage(doc), kind: "meeting", value: "2026-03-01", method: "a member's reading", grade: "B" }],
  });
  const held = await wrote(w, holdEvent, {
    kind: "payment",
    status: "scheduled",
    attestation: { datedFact: dated?.id, passage: null },
    where: null,
    concerns: [],
    within: null,
  });
  return held.id;
}

/** A trail with one act on the fact given. */
async function trail(w: World, of: string, act: "include" | "exclude" = "include"): Promise<MoneySetId> {
  const reason = "To follow it.";
  const { set } = await wrote(w, createSet, { purpose: "trail", label: "Paving", concerns: null, focus: null, reason });
  await wrote(w, actInSet, { set, fact: of, act, reason });
  return set;
}

/** A fact from a row of a table whose binding names the document given, or none. */
async function fromTable(w: World, letter: string, doc: string | null, more: Record<string, unknown> = {}) {
  const [table, binding] = [hex(letter), hex("0")];
  w.bindings.set(`${table}:${binding}`, {
    by: "ann",
    seenBy: "all",
    ...(doc === null ? {} : { passage: whole(doc) }),
  });
  return fact(w, "", { source: { tableRow: { table, row: "1", binding } }, method: "table_binding", ...more });
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:m6svhy — A money fact follows its source's visibility
  "a fact goes with the document of its passage or its table, and rests on it only by what cites the fact outside the projects":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [read, row] = [await fact(w, doc), await fromTable(w, "a", doc)];
      inquiry(w, true, [read, row]);
      assert.deepEqual(resting(w, doc), []);
      const citing = [inquiry(w, false, [read]), inquiry(w, false, [row])];
      assert.deepEqual(resting(w, doc), citing.sort());
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a set that takes a fact in or leaves it out, and a fact from elsewhere naming it or its event, said with it to be one figure or two, or read there as settled, are left behind":
    async (s) => {
      const w = await world(s);
      const [doc, elsewhere] = [document(w), document(w)];
      const goes = await fact(w, doc);
      const sets = [await trail(w, goes), await trail(w, goes, "exclude")];
      await fact(w, doc, { adjusts: goes });
      const adjusting = await fact(w, elsewhere, { adjusts: goes });
      const concerning = await fact(w, elsewhere, { concerns: [await eventIn(w, doc)] });
      const other = await fact(w, elsewhere);
      const beside = await fact(w, doc);
      await wrote(w, sayWhetherSame, { facts: [goes, beside, other], same: false, reason: "Two payments." });
      const standing = { standing: "final", words: "as audited", passage: onPage(doc, 2) };
      const settled = [await fact(w, elsewhere, { standing }), await fact(w, elsewhere)];
      await wrote(w, stateStanding, { fact: settled[1], standing });
      const row = await fromTable(w, "a", elsewhere);
      w.bindings.set(`${hex("a")}:${hex("0")}`, {
        by: "ann",
        seenBy: "all",
        passage: whole(elsewhere),
        standing: standing as AdoptedBinding["standing"] & object,
      });
      const left = [...sets, concerning, other, ...settled, row];
      assert.deepEqual(resting(w, doc), [...left, adjusting].sort());
      await wrote(w, withdrawFact, { fact: adjusting, reason: "Read wrongly." });
      assert.deepEqual(resting(w, doc), [...left].sort());
      // The table's standing is still the row's to whoever may not see what a member said of it, and else to nobody.
      const stands = () => factsOutside(w.money, () => w.ctx.scheduler, limited(doc))(row as Id<string>);
      const say = (by: string) =>
        wrote(w, stateStanding, { fact: row, standing: { ...standing, passage: onPage(by) } });
      await say(document(w, true));
      assert.deepEqual([resting(w, doc), stands()], [[...left].sort(), "loses"]);
      await say(elsewhere);
      assert.deepEqual([resting(w, doc), stands()], [left.filter((id) => id !== row).sort(), "apart"]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "where something rests on a fact whose table names no document, whether it rests on the document can't be told":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const goes = await fact(w, doc);
      // Rows of one table stand alike, so an adjustment within it leaves nothing in doubt.
      const row = await fromTable(w, "a", null);
      await fromTable(w, "a", null, { adjusts: row });
      assert.deepEqual(resting(w, doc), []);
      const adjusting = await fromTable(w, "b", null, { adjusts: goes });
      assert.equal(resting(w, doc), null);
      await wrote(w, withdrawFact, { fact: adjusting, reason: "Read wrongly." });
      assert.deepEqual(resting(w, doc), []);
      const adjusted = await fact(w, document(w), { adjusts: row });
      assert.equal(resting(w, doc), null);
      await wrote(w, withdrawFact, { fact: adjusted, reason: "Read wrongly." });
      inquiry(w, true, [row]);
      assert.deepEqual(resting(w, doc), []);
      inquiry(w, false, [row]);
      assert.equal(resting(w, doc), null);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a trail that acts on a fact whose table names no document leaves it untold": async (s) => {
    const w = await world(s);
    await trail(w, await fromTable(w, "a", null));
    assert.equal(resting(w, document(w)), null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what rests on a document is told however many facts a team's tables hold": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const goes = await fact(w, doc);
    const set = await trail(w, goes);
    // Their ids, listed, are more than one statement may be given.
    copies(s, await fromTable(w, "a", null), "MNY-", 100_000);
    assert.deepEqual(resting(w, doc), [set]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a fund's type that governs by a passage of the document rests on it, until another act replaces it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const fund = await entity(w, "fund", "Harbor fund");
    await wrote(w, setFundType, { fund, type: "governmental", basis: onPage(doc) });
    assert.deepEqual(resting(w, doc), [fund]);
    await wrote(w, setFundType, { fund, type: "governmental", basis: null });
    assert.deepEqual(resting(w, doc), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "how a fact stands is told by its source and by what it names": async (s) => {
    const w = await world(s);
    const [doc, elsewhere] = [document(w), document(w)];
    const goes = await fact(w, doc);
    const under = await fact(w, "", { source: { fact: goes } });
    const adjusting = await fact(w, elsewhere, { adjusts: goes });
    const concerning = await fact(w, elsewhere, { concerns: [await eventIn(w, doc)] });
    const standing = { standing: "final", words: "as audited", passage: onPage(doc, 2) };
    const settled = await fact(w, elsewhere, { standing });
    const apart = await fact(w, elsewhere);
    const hidden = await fact(w, document(w, true));
    const untold = await fromTable(w, "a", null);
    const onUntold = await fact(w, elsewhere, { adjusts: untold });
    const stands = factsOutside(w.money, () => w.ctx.scheduler, limited(doc));
    const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
    assert.deepEqual(of(goes, under, adjusting, concerning, settled), ["goes", "goes", "loses", "loses", "loses"]);
    assert.deepEqual(of(apart, hidden, untold, onUntold, "MNY-none"), ["apart", "hidden", null, null, "apart"]);
  },

  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "the standing facts that name any of the ids as what they concern are answered whatever document they are from":
    async (s) => {
      const w = await world(s);
      const [one, other, third] = [
        (await event(w, "payment", "2026-03-01")).id,
        (await event(w, "payment", "2026-03-02")).id,
        (await event(w, "payment", "2026-03-03")).id,
      ];
      const both = await fact(w, document(w, true), { concerns: [one, other] });
      const second = await fact(w, document(w), { concerns: [other] });
      await fact(w, document(w), { concerns: [third] });
      const withdrawn = await fact(w, document(w), { concerns: [one] });
      await wrote(w, withdrawFact, { fact: withdrawn, reason: "Read wrongly." });
      assert.deepEqual(factsConcerning(w.money, [one, other]), [both, second].sort());
    },
});
