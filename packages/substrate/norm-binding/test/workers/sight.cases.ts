// An adoption resting on an event the viewer may not see, on a document expunged since, or on a file that gave way since,
// answered as if it were not held.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  bindingsChangedAfter,
  bindingsExpungedUnderHold,
  binds,
  proposeToNorms,
  readProposal,
  recordAdoption,
  recordImposition,
  setAsideNormsProposal,
  whomItBinds,
  withdrawBinding,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  expunged,
  fireOnce,
  givesWay,
  hiddenEvent,
  norm,
  on,
  page,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** Whether a fact's id is held to the call, by `kernel/record`. */
const factHeld = (w: World, id: string, ctx = w.ctx.ann) => heldAndVisible(w.start.record, ctx, id as Id<string>).ok;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an adoption resting on an event the viewer may not see is not held to them, read or withdrawn by them": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const actDoc = captured(w);
    const secret = await hiddenEvent(w, "2026-03-01");
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
    const resolution = await norm(w, { issuer: { entity: board }, citation: "Harbour notice 2" }, actDoc);
    const adoption = await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: resolution.id },
      cites: whole(actDoc),
      from: { event: secret.id },
      detail: null,
      reason: "Adopted at the closed session.",
    });
    assert.ok(factHeld(w, adoption.id));
    assert.ok(!factHeld(w, adoption.id, w.ctx.bo));
    const boBinds = value(
      binds(w.bindings, w.ctx.bo, { path: null, norm: code.id, body: board as never, date: "2026-06-01" }),
    );
    assert.ok(!JSON.stringify(boBinds).includes(adoption.id));
    refusedWith(await act(w, withdrawBinding, { fact: adoption.id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was read from an expunged document of whom a norm binds goes once no hold keeps it, and each that stood is told once as withdrawn":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const [doc, other] = [captured(w), captured(w)];
      w.passages.of = (document) => (document === doc ? null : true);
      const period = { start: on("2010-01-01", whole(other)), end: on("2030-12-31", whole(other)) };
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {}, period }, other);
      const law = await norm(w, {
        period,
        kind: "statute",
        issuer: { entity: board },
        held: { state: "text", text: [whole(doc)] },
      });
      const from = { date: "2025-03-04" };
      const adopting = { norm: code.id, body: null, act: { norm: law.id }, from, detail: { edition: "1987 edition" } };
      const adopted = async () =>
        wrote(w, recordAdoption, { takes: { whole: true }, ...adopting, cites: page(doc, 6), reason: "It passed." });
      const [adoption, wrong] = [await adopted(), await adopted()];
      await wrote(w, withdrawBinding, { fact: wrong.id, reason: "Read twice." });
      const imposing = { norm: code.id, body: board, by: { norm: law.id, path: null } };
      const imposition = await wrote(w, recordImposition, {
        takes: { whole: true },
        ...imposing,
        cites: page(doc, 7),
        reason: "It says so.",
      });
      const proposed = async (cites: object, why: string) => {
        const proposal = { imposition: { ...imposing, cites, why } };
        return value(await act(w, proposeToNorms, { request: null, proposal }, w.ctx.assistant)).proposal;
      };
      const open = await proposed(page(doc, 8), "Clause 88 says so.");
      const taken = await proposed(page(doc, 8), "Clause 88 says so.");
      value(await act(w, setAsideNormsProposal, { proposal: taken, reason: "It binds the harbor alone." }));
      const accepting = {
        proposal: taken,
        taken: { uptake: "as_proposed" },
        declaration: { takes: { whole: true } },
        reason: "It is so.",
      };
      const { made } = value(await act(w, acceptNormsProposal, accepting)).written;

      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_norm_binding"))
          .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const words = ["page 7", "page 8", "page 9", "2025-03-04", "1987 edition", "Clause 88", "harbor alone"];
      const reads = async () => ({
        binds: value(binds(w.bindings, w.ctx.ann, { path: null, norm: code.id, body: board, date: "2026-06-01" }))
          .answer,
        whom: value(await act(w, whomItBinds, { norm: code.id })),
        proposals: [
          (await act(w, readProposal, { proposal: open })).ok,
          (await act(w, readProposal, { proposal: taken })).ok,
        ],
      });
      assert.equal((await reads()).binds, "binds");
      const { next } = bindingsChangedAfter(w.bindings, null, 500);
      await expunged(w, doc, { ground: "confidential" });
      const before = await reads();
      assert.deepEqual([before.binds, before.whom.adoptions, before.proposals], ["undetermined", [], [false, false]]);

      const told = () =>
        bindingsChangedAfter(w.bindings, next, 500).changes.map(({ fact, did, body }) => [fact, did, body]);
      const once = [adoption.id, imposition.id, made].map((fact) => [fact, "withdrawn", board]);
      w.holds.stands = true;
      await fireOnce(w);
      assert.deepEqual(told(), once, "told at once, whatever a hold keeps");
      for (const text of words) assert.notDeepEqual(kept(text), [], text);
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      for (const text of words) assert.deepEqual(kept(text), [], text);
      assert.deepEqual([await reads(), told()], [before, once]);
      assert.notDeepEqual(kept("It passed."), [], "a member's own reason stays");
      assert.deepEqual(bindingsExpungedUnderHold(w.bindings, null, 10).expunged, []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was read in a file that gave way of whom a norm binds counts no more at once, is told once and goes once no hold keeps it, and what is read in the copy stays until the document is deleted":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const [letter, other, confidence, unlawful] = [captured(w), captured(w), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      await expunged(w, unlawful, { ground: "unlawful_to_hold" });
      w.passages.of = (document) => (document === letter ? null : true);
      const period = { start: on("2010-01-01", whole(other)), end: on("2030-12-31", whole(other)) };
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {}, period }, other);
      /** Reads in the letter's present file a law and that it adopted the standard, on a day of its own, and proposes
       *  more of what stands there. */
      const read = async (day: string) => {
        const law = await norm(w, { kind: "statute", citation: `Port Act ${day}`, issuer: { entity: board } }, letter);
        const from = { date: day };
        const adopting = { norm: code.id, body: null, act: { norm: law.id }, from, detail: null };
        const adoption = await wrote(w, recordAdoption, {
          takes: { whole: true },
          ...adopting,
          cites: page(letter, 6),
          reason: "It passed.",
        });
        const imposing = { norm: code.id, body: board, by: { norm: law.id, path: null }, cites: page(letter, 7) };
        const proposal = { imposition: { ...imposing, why: `Clause ${day}` } };
        const proposed = value(await act(w, proposeToNorms, { request: null, proposal }, w.ctx.assistant)).proposal;
        w.clock.advance(1000);
        return { adoption, proposed };
      };
      const counts = async ({ adoption, proposed }: Awaited<ReturnType<typeof read>>) => [
        value(await act(w, whomItBinds, { norm: code.id })).adoptions.some(({ id }) => id === adoption.id),
        factHeld(w, adoption.id),
        (await act(w, readProposal, { proposal: proposed })).ok,
      ];
      const answer = () =>
        value(binds(w.bindings, w.ctx.ann, { path: null, norm: code.id, body: board, date: "2026-06-01" })).answer;
      const [shown, hidden] = [
        [true, true, true],
        [false, false, false],
      ];
      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_norm_binding"))
          .some((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const { next } = bindingsChangedAfter(w.bindings, null, 500);
      const told = () => bindingsChangedAfter(w.bindings, next, 500).changes.map(({ fact, did }) => [fact, did]);
      /** The letters named to a call as those that something read in them went from: from the answer about the body, and
       *  from the norm's adoptions. */
      const noted = async (ctx = w.ctx.ann) =>
        [
          value(binds(w.bindings, ctx, { path: null, norm: code.id, body: board, date: "2026-06-01" })).removed,
          value(await act(w, whomItBinds, { norm: code.id }, ctx)).adoptionsRemoved,
        ].map((notes) => notes.map(({ document }) => document));

      const first = await read("2025-03-01");
      assert.deepEqual([answer(), await counts(first), await noted()], ["binds", shown, [[], []]]);
      // It gives way while a member takes a proposal up, so that what they took is no more what stands there.
      w.meanwhile.run = () => givesWay(w, letter, confidence);
      const accepting = {
        proposal: first.proposed,
        taken: { uptake: "as_proposed" },
        declaration: { takes: { whole: true } },
      };
      const taking = await act(w, acceptNormsProposal, { ...accepting, reason: "It is so." });
      refusedWith(taking, "proposal_unknown");
      assert.deepEqual([answer(), await counts(first)], ["undetermined", hidden]);
      const recorded = [first.adoption.id, "recorded"];
      const withdrawn = [first.adoption.id, "withdrawn"];
      assert.deepEqual(told(), [recorded]);

      // A hold keeps what was read, which counts for nobody all the while.
      w.holds.stands = true;
      await fireOnce(w);
      assert.deepEqual([answer(), await counts(first), told()], ["undetermined", hidden, [recorded, withdrawn]]);
      // Who couldn't see what was removed is told of the norm, and not that the letter named the body.
      const both = [[letter], [letter]];
      assert.deepEqual([await noted(), await noted(w.ctx.bo)], [both, [[], [letter]]]);
      assert.ok(kept("2025-03-01"));

      // Read again in the copy, which gives way in its turn while the first still waits.
      const second = await read("2025-03-02");
      assert.deepEqual([answer(), await counts(second), await counts(first)], ["binds", shown, hidden]);
      assert.deepEqual(
        await noted(),
        [[], [letter]],
        "what was adopted since answers for the body, and lists stay noted",
      );
      w.holds.stands = false;
      await givesWay(w, letter, confidence);
      w.holds.stands = true;
      await fireOnce(w);
      const third = await read("2025-03-03");
      const toldBySecond = [
        ...[recorded, withdrawn],
        ...["recorded", "withdrawn"].map((did) => [second.adoption.id, did]),
        [third.adoption.id, "recorded"],
      ];
      assert.deepEqual(told(), toldBySecond, "each once");

      // Once the hold has ended, what was read in the files that are gone goes, and the rest stays.
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      assert.deepEqual(["2025-03-01", "2025-03-02", "2025-03-03"].map(kept), [false, false, true]);
      assert.deepEqual([answer(), await counts(second), await counts(third)], ["binds", hidden, shown]);
      assert.deepEqual(await noted(), [[], [letter]]);
      const undetermined = [{ ...page(letter, 6), ...UNCHECKED }];
      const [standing] = value(await act(w, whomItBinds, { norm: code.id })).adoptions;
      assert.deepEqual([standing?.id, standing?.placeUndetermined], [third.adoption.id, undetermined]);
      assert.deepEqual(bindingsExpungedUnderHold(w.bindings, null, 10).expunged, []);

      // An act that no hold stops takes it though one stands, and the package that keeps the holds is told.
      w.holds.stands = true;
      await givesWay(w, letter, unlawful);
      await fireOnce(w);
      assert.deepEqual([answer(), await counts(third), kept("2025-03-03")], ["undetermined", hidden, false]);
      assert.deepEqual(await noted(), both, "told alike once it is removed");
      assert.deepEqual(
        bindingsExpungedUnderHold(w.bindings, null, 10).expunged.map(({ over, ground, hold }) => [over, ground, hold]),
        [null, null, null, letter].map((over) => [over, "unlawful_to_hold", "in_place"]),
      );

      // Of a letter that is deleted, nothing counts from then on, before anything here has heard of it.
      const last = await read("2025-03-04");
      assert.deepEqual([answer(), await counts(last)], ["binds", shown]);
      await expunged(w, letter, { ground: "unlawful_to_hold" });
      assert.deepEqual([answer(), await counts(last), kept("2025-03-04")], ["undetermined", hidden, true]);
      assert.deepEqual([await noted(), await noted(w.ctx.bo)], [both, both], "as a document that is gone");
      await fireOnce(w);
      assert.deepEqual(await noted(), both, "told alike once it is removed");
      assert.deepEqual(
        [kept("2025-03-04"), kept("page 7"), told().at(-1)],
        [false, false, [last.adoption.id, "withdrawn"]],
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "whether a norm binds a body says what went of whether the norm, one that leads to it and the law that imposes it were in force, to whoever sees the letter":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const [letter, other, confidence] = [captured(w), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const from = { start: on("2010-01-01", whole(other)) };
      const ended = { ...from, end: on("2025-06-30", whole(letter)) };
      const stays = { ...from, end: on("2030-12-31", whole(other)) };
      const own = await norm(w, { citation: "Rule 1", issuer: { entity: board }, period: ended }, other);
      const [imposed, law] = [
        await norm(w, { citation: "Rule 2", period: stays }, other),
        await norm(w, { kind: "statute", citation: "Port Act s. 2", period: ended }, other),
      ];
      const by = { norm: law.id, path: null };
      const imposition = {
        takes: { whole: true },
        norm: imposed.id,
        body: board,
        by,
        cites: page(other, 7),
        reason: "It says so.",
      };
      await wrote(w, recordImposition, imposition);
      const removed = (ctx = w.ctx.ann) =>
        [own, imposed].map(({ id }) =>
          value(binds(w.bindings, ctx, { path: null, norm: id, body: board, date: "2026-06-01" })).removed.map(
            (one) => one.document,
          ),
        );
      assert.deepEqual(removed(), [[], []]);
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      const both = [[letter], [letter]];
      assert.deepEqual([removed(), removed(w.ctx.bo)], [both, both], "it is of a law, and names nobody");
    },
});
