// Whether the passage cited for a target's limit has that figure: asked once as the norm is declared, kept with it, and
// told to whoever reads the target.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BesideNorms,
  declareNorm,
  type NormId,
  normOf,
  type ProposalId,
  registerBesideNorms,
  registerLimitReader,
  type Target,
  takeUpInNorms,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  expunged,
  inUse,
  PROJECT_A,
  page,
  readOf,
  refusedWith,
  released,
  revised,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const FIGURE: Target["threshold"]["figure"] = { value: "8", sign: "+", precision: "exact", unit: "minutes" };

/** A policy's detail with a target, its limit read on a page of the document given; `target` names the part as one. */
function aimed(document: string, target = true) {
  const cites = page(document, 0);
  const aim: Target = {
    metric: { words: "Time to a fire", cites },
    threshold: { comparator: "at_most", figure: FIGURE, cites },
    period: { words: "each year", cites },
    definition: { stated: false },
  };
  return { parts: [{ at: ["target"], rests: [cites], ...(target && { target }) }], target: aim };
}
const over = (detail: unknown) => ({ kind: "policy", citation: "HSO 4/21", detail });

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a target's limit is asked of once, and told as found, as missing or as not known; nothing is told of a norm without one":
    async (s) => {
      const w = await world(s);
      const asked: unknown[] = [];
      const answers = [true, false, null];
      const reader = async (_ctx: unknown, { document }: { document: unknown }, figure: unknown) => {
        asked.push([document, figure]);
        return answers[asked.length - 1] ?? null;
      };
      value(registerLimitReader(w.norms, reader));
      const docs = answers.map(() => captured(w));
      for (const [n, doc] of docs.entries()) {
        const made = await wrote(w, declareNorm, declaration(whole(doc), over(aimed(doc))));
        assert.equal(made.targetInText, answers[n]);
        assert.equal((await readOf(w, made.id, w.ctx.bo)).norm.targetInText, answers[n]);
      }
      assert.deepEqual(
        asked,
        docs.map((doc) => [doc, FIGURE]),
      );
      const doc = captured(w);
      // A part that names no target is as one declared before this was asked.
      for (const detail of [null, aimed(doc, false)]) {
        const made = await wrote(w, declareNorm, declaration(whole(doc), over(detail)));
        assert.equal("targetInText" in made, false);
      }
      inUse(w, doc, false);
      const refused = await act(w, declareNorm, declaration(whole(doc), over(aimed(doc))));
      refusedWith(refused, "document_not_in_use");
      assert.equal(asked.length, docs.length, "nobody is asked of what is refused, or has no limit");
      refusedWith(registerLimitReader(w.norms, reader), "slot_closed");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a limit nobody reads isn't known, and a target that is none is the layer's defect": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    assert.equal((await wrote(w, declareNorm, declaration(whole(doc), over(aimed(doc))))).targetInText, null);
    const { parts, target } = aimed(doc);
    const two = { parts: [...parts, { at: ["other"], rests: [], target: true }], target, other: target };
    const none = { parts: [{ at: ["list"], rests: [], target: true }], list: [1] };
    for (const detail of [two, none])
      await assert.rejects(async () => act(w, declareNorm, declaration(whole(doc), over(detail))), TypeError);
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  "a limit whose passage was revised while it was read is asked of again, and a proposal taken up is asked of too":
    async (s) => {
      const w = await world(s);
      const beside: BesideNorms = { bodiesOf: () => [], recordedOf: () => [], proposalSeen: () => true };
      const hold = value(registerBesideNorms(w.norms, beside));
      let asked = 0;
      const doc = captured(w);
      const reader = async () => {
        asked += 1;
        if (asked === 1) revised(w, doc);
        return asked > 1;
      };
      value(registerLimitReader(w.norms, reader));
      assert.equal((await wrote(w, declareNorm, declaration(whole(doc), over(aimed(doc))))).targetInText, true);
      assert.equal(asked, 2);
      const { made } = value(
        await takeUpInNorms<"decided">(hold, w.ctx.ann, {
          proposal: `proposal-${"0".repeat(32)}` as ProposalId,
          makes: { norm: declaration(whole(doc), over(aimed(doc))) },
          open: () => null,
          mark: () => ({ ok: true, value: true }),
        }),
      );
      assert.equal(value(normOf(w.norms, w.ctx.ann, made as NormId)).targetInText, true);
      assert.equal(asked, 3);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was found of a limit is told to nobody who can't see the target, and goes with the paper": async (s) => {
    const w = await world(s);
    value(registerLimitReader(w.norms, async () => false));
    const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
    const made = await released(w, whole(open), { detail: aimed(hidden) });
    const told = async (ctx = w.ctx.ann) => {
      const { norm } = await readOf(w, made.id, ctx);
      const { target } = norm.detail as { readonly target: unknown };
      return [target !== null, "targetInText" in norm ? norm.targetInText : "absent"];
    };
    assert.deepEqual(
      [await told(), await told(w.ctx.bo)],
      [
        [true, false],
        [false, "absent"],
      ],
    );
    const [names] = [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%detail_names'")];
    const kept = () => [...s.storage.sql.exec(`SELECT names FROM "${names?.name}" WHERE subject = ?`, made.id)];
    assert.ok(JSON.stringify(kept()).includes("inText"));
    await expunged(w, hidden, { ground: "unlawful_to_hold" });
    assert.deepEqual(await told(), [false, "absent"]);
    await w.fireOnce();
    assert.deepEqual(await told(), [false, "absent"]);
    assert.equal(JSON.stringify(kept()).includes("inText"), false);
  },
});
