// A provision of a rule that was entered wrongly and withdrawn: nothing is stated of an act by its words any more, and how it
// stood isn't known, whatever overrides it.
import assert from "node:assert/strict";
import { holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { aboveOf } from "@civicsmith/world-stances";
import { normsRead, readNormAnswers, stoodFor } from "../../contract.ts";
import { adopts, BYLAW, begun, certified, day, declared, laid, laying, type Of, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

const REASON = "That is the passage of the next section.";
const first = (document: string) => ({ document, extent: paragraph(0) });

export const Cases = casesObject({
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an outcome by a provision that is withdrawn goes at once and stays in its history, and is there again once the same words are":
    async (state, env) => {
      const w = world(state, env);
      const rule = { text: BYLAW, citation: "P.E.B.L. §" };
      const { of: whole, text, contract: paper } = await begun(w, undefined, undefined, null, rule);
      const provision = { norm: whole.norm, path: "21", passage: first(text), requires: [] };
      const { id: fact } = await w.done("ann", holdPortion, provision);
      const of = { ...whole, portion: "21" as string | null } as Of;
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const { noVote, noOrder } = await certified(w);
      await laid(w, of, "approved_first", noVote);
      const { norm } = await laid(w, of, "named_in_order", noOrder);
      assert.deepEqual([norm.reads, norm.inForce?.answer], ["not_followed", "in_force"]);

      await w.done("ann", withdrawFact, { fact, reason: REASON });
      await w.settle();
      // As a determination reads it: whoever names the provision anew is told that the rule has none.
      const [still] = normsRead(answersOf(w), await w.as("ann"), [of]);
      const gone = still?.ok === true ? still.value : assert.fail("it is held here");
      assert.equal(await w.refused("ann", readNormAnswers, of), "portion_unknown");
      assert.deepEqual([gone.reads, gone.shows], [null, { none: "words_unread" }]);
      assert.equal(gone.had[0]?.outcome, "not_followed");
      assert.deepEqual(gone.inForce?.reason, { provisionWithdrawn: "21" });
      await w.done("ann", holdPortion, provision);
      const again = await read(w, of);
      assert.deepEqual([again.reads, again.inForce?.answer], ["not_followed", "in_force"]);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a provision that is overridden isn't said to have stood once it is withdrawn, nor to be displaced for certain by one that is":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document: text } = await bring(w, `Harbour rules 8. ${BYLAW}`);
      const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules 8");
      const { document } = await bring(w, "Order on harbour rules 8: it goes before those rules.");
      const order = await declared(w, document, "2020-01-01", undefined, "Order on harbour rules 8");
      await adopts(w, order, act.office);
      const hold = async (of: string, path: string, its: string) =>
        (await w.done("ann", holdPortion, { norm: of, path, passage: first(its), requires: [] })).id;
      const seven = await hold(norm, "7", text);
      await hold(norm, "8", text);
      const by = await hold(order, "1", document);
      for (const path of ["7", "8"])
        await w.done("ann", recordOverride, {
          ...{ by: { norm: order, path: "1" }, target: { norm, path }, until: { revision: true } },
          ...{ cites: first(document), reason: "It says so." },
        });
      const reads = (portion: string) =>
        stoodFor(answersOf(w), { ...act, norm, portion } as Parameters<typeof stoodFor>[1], null, null)?.inForce;
      const open = (why: string) => ({ reads: "not_known", why });
      assert.deepEqual([reads("7"), reads("8")], [{ reads: "yes" }, { reads: "yes" }]);
      await w.done("ann", withdrawFact, { fact: seven, reason: REASON });
      assert.deepEqual([reads("7"), reads("8")], [open("provisionWithdrawn"), { reads: "yes" }]);
      await w.done("ann", withdrawFact, { fact: by, reason: REASON });
      assert.deepEqual(reads("8"), open("overriddenBy"));
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one of a rule whose end nothing states isn't said to have stood by an override either; and where its own paper doesn't count, that it was withdrawn isn't told":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document } = await bring(w, "Order on harbour rules 9: it goes before those rules.");
      const order = await declared(w, document, "2020-01-01", undefined, "Order on harbour rules 9");
      await adopts(w, order, act.office);
      const hold = async (norm: string, path: string, its: string) =>
        (await w.done("ann", holdPortion, { norm, path, passage: first(its), requires: [] })).id;
      await hold(order, "1", document);
      const inForce = (norm: string, portion: string) =>
        stoodFor(answersOf(w), { ...act, norm, portion } as Parameters<typeof stoodFor>[1], null, null)?.inForce;

      const { document: text } = await bring(w, `Harbour rules 9. ${BYLAW}`);
      const end = { stated: false };
      const open = await declared(w, text, "2019-05-01", undefined, "Harbour rules 9", undefined, { end });
      const seven = await hold(open, "7", text);
      await w.done("ann", recordOverride, {
        ...{ by: { norm: order, path: "1" }, target: { norm: open, path: "7" }, until: { revision: true } },
        ...{ cites: first(document), reason: "It says so." },
      });
      assert.deepEqual(inForce(open, "7"), { reads: "yes" });
      await w.done("ann", withdrawFact, { fact: seven, reason: REASON });
      assert.deepEqual(inForce(open, "7"), { reads: "not_known", why: "provisionWithdrawn" });

      // The rule's own text is another project's, and what gives its days is everybody's.
      const { document: theirs } = await bring(w, `Harbour rules 11. ${BYLAW}`, { limitedTo: [DUES] });
      const bound = (date: string) => ({ stated: true, date: day(date), cites: first(document) });
      const days = { start: bound("2019-05-01"), end: bound("2027-12-31"), restrictedTo: [DUES] };
      const hidden = await declared(w, theirs, "2019-05-01", undefined, "Harbour rules 11", undefined, days);
      const nine = await hold(hidden, "9", theirs);
      await w.done("ann", withdrawFact, { fact: nine, reason: REASON });
      assert.deepEqual(inForce(hidden, "9"), { reads: "not_known", why: "not_recorded" });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a provision read here was withdrawn is told to nobody who may not see all that it names": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of: act, text, contract: paper } = await begun(w);
    const { document: annex } = await bring(w, "A list of the contracts that an order may name.");
    const also = { also: first(annex) };
    const norm = await declared(w, text, "2019-05-01", undefined, "P.E.B.L. §", undefined, also);
    const provision = { norm, path: "21", passage: first(text), requires: [first(annex)] };
    const { id: fact } = await w.done("ann", holdPortion, provision);
    const of = { ...act, norm, portion: "21" as string | null } as Of;
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    aboveOf(w).opened.set(TIPS, "team");
    await limit(w, annex, [TIPS]);
    const reads = async (who: string) => {
      const [one] = normsRead(answersOf(w), await w.as(who), [of]);
      return one?.ok === true ? "read" : one?.code;
    };
    const both = async () => [await reads("bo"), await reads("dee")];
    assert.deepEqual(await both(), ["read", "portion_unknown"]);
    await w.done("ann", withdrawFact, { fact, reason: REASON });
    assert.deepEqual(await both(), ["read", "portion_unknown"]);
  },
});
