// An AI may give no reason for a judgment, and a member may not; and what it gives is told beside the pair and on the
// candidate only to whoever may see all that its run had read. Bo, once blind, may not.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asked, type CallerName, world } from "./support.ts";

const PERFECT = { work: "judgment", falseConflicts: { count: 0, of: 40 }, found: { count: 12, of: 20 } } as const;

export const Cases = casesObject({
  // canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a judgment may come from an AI with no reason, and the reason it gives is told by all that its run had read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    C.registerMeasured(w.acts, () => PERFECT);
    await w.apart();
    const pairFor = async (who: CallerName) => {
      const { pairs } = await w.done(who, C.pairsToCompare, { keys: null, about: null });
      const [pair] = pairs as readonly C.Pair[];
      return pair ?? assert.fail("no pair");
    };
    const pair = await pairFor("ann");
    const judging = (label: "record" | "precision", reason: string) => ({
      request: null,
      proposal: {
        pair: { key: pair.key, a: asked(pair.a), b: asked(pair.b) },
        label,
        quoted: { a: String(pair.a.words), b: String(pair.b.words) },
        reason,
      },
    });
    assert.equal(await w.refused("ann", C.proposeJudgment, judging("precision", "")), "text_malformed");
    await w.done("run", C.proposeJudgment, judging("precision", "Zanzibar rounds it."));
    w.here.blind.add("bo");
    const why = async (who: CallerName) => (await pairFor(who)).noConflict?.reason;
    assert.deepEqual([await why("ann"), await why("bo")], ["Zanzibar rounds it.", ""]);

    // A conflict that a member sees there stands beside it, judged by nobody's words but theirs.
    const own = await w.done("bo", C.proposeJudgment, judging("record", "Both speak of one payment."));
    const shown = await w.shown(own.candidate ?? assert.fail("not told"), "cy");
    assert.deepEqual([shown.raised.by, shown.raised.reason], ["member", "Both speak of one payment."]);
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a conflict that an AI judged with no reason reads alike to whoever may see all and to whoever may not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    C.registerMeasured(w.acts, () => PERFECT);
    await w.apart();
    const { pairs } = await w.done("ann", C.pairsToCompare, { keys: null, about: null });
    const [pair] = pairs as readonly C.Pair[];
    if (pair === undefined) assert.fail("no pair");
    const quoted = { a: String(pair.a.words), b: String(pair.b.words) };
    const named = { key: pair.key, a: asked(pair.a), b: asked(pair.b) };
    const proposal = { pair: named, label: "record", quoted, reason: "" } as const;
    const { candidate } = await w.done("run", C.proposeJudgment, { request: null, proposal });
    w.here.blind.add("bo");
    const [all, his] = [await w.shown(String(candidate), "ann"), await w.shown(String(candidate), "bo")];
    assert.deepEqual([all.raised.by, all.raised.reason], ["machine", ""]);
    assert.deepEqual(his.raised, all.raised);
  },
});
