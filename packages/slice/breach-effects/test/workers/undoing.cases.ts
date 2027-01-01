// Where the office's own document shows an act undone, and where it gives its day, as a case asks for them.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { paragraph } from "@civicsmith/world/slice-content";
import { canceled, judged } from "@civicsmith/world-determinations/cases";
import { linkCure, undoingOf } from "../../contract.ts";
import { begun, day, event } from "./support.ts";
import { breachEffectsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "of an act undone the document's passages and its day are told, and none of a later act or of a document that is gone":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, office } = await begun(w);
      const breach = await judged(w, of, "noncompliant");
      const { document, piece } = await canceled(w, { on: "2026-08-04", by: office });
      const link = (by: { readonly undone: typeof piece } | { readonly by: string }) =>
        w.done("ann", linkCure, { breach, norm: its.norm, portion: null, cure: by, why: null });
      const { cure } = await link({ undone: piece });
      const told = () => undoingOf(breachEffectsOf(w), cure.cure);
      const { shownIn, ...shown } = told() ?? assert.fail("the undoing isn't told");
      assert.deepEqual(shown, {
        shows: piece,
        dated: { document, extent: paragraph(0) },
        on: "2026-08-04",
      });
      assert.ok(
        (await w.done("ann", readEvent, { event: shownIn })).participants.some(({ entity }) => entity === office),
      );
      const other = await judged(w, { ...of, event: await event(w, day("2026-07-03")) }, "noncompliant");
      const by = await judged(w, { ...of, event: await event(w, day("2026-09-10")) }, "compliant");
      const later = await w.done("ann", linkCure, {
        ...{ breach: other, norm: its.norm, portion: null, cure: { by }, why: null },
      });
      assert.equal(undoingOf(breachEffectsOf(w), later.cure.cure), null);
      assert.equal(undoingOf(breachEffectsOf(w), other as never), null);
      await w.done("ann", expungeDocument, {
        ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
      });
      await w.settle();
      await w.pass(24 * 60 * 60 * 1000);
      assert.equal(told(), null);
    },
});
