// A paper that an office handed to one member: who is told that it waits for a second one to agree, and until when.
import assert from "node:assert/strict";
import { agreeHanded, sayHanded, takeBackHanded } from "@civicsmith/slice-norm-answers";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { beginDetermination, DETERMINATIONS_PACKAGE } from "../../contract.ts";
import { bylaw } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "each other member of the project is told that a handed-over paper waits for them, until one of them agrees or it is taken back":
    async (state, env) => {
      const w = world(state, env);
      const { act, asked, contracted, lays } = await bylaw(w);
      const { determination } = await w.done("ann", beginDetermination, { project: TIPS, ...asked } as never);
      await contracted();
      const { document } = await bring(w, "10 March 2026.\n\nI certify:\n\nNo vote was taken.");
      await lays("approved_first", document, 2, { as: "clerks_certificate", mark: 1, dated: 0 });
      const waits = async (who: Who) =>
        (await w.items(who, DETERMINATIONS_PACKAGE)).filter(({ kind }) => kind.name === "handed_agreement_wanted");
      assert.deepEqual(await waits("bo"), [], "nobody has said yet who handed it over");
      const says = async () => {
        await w.done("ann", sayHanded, { ...act, document, from: "the Town Clerk's office", on: "2026-03-11" });
        const [item] = await waits("bo");
        return String(item?.id).replace(/^[^:]*:/, "");
      };
      const word = await says();
      const [item, ...more] = await waits("bo");
      assert.ok(item !== undefined && more.length === 0);
      assert.deepEqual(
        [item.subject.id, item.case, item.summary, item.addressed],
        [
          determination,
          { kind: "project", id: TIPS },
          { code: "handed_unagreed", values: { by: "ann" } },
          [{ to: "member", member: "bo" }],
        ],
      );
      assert.ok(item.basis.rests.some(({ kind, id }) => kind === "document" && id === document));
      assert.deepEqual([await waits("ann"), await waits("cy")], [[], []], "neither who said it, nor one outside");

      await w.done("ann", takeBackHanded, { ...act, document, word });
      assert.deepEqual(await waits("bo"), []);
      const again = await says();
      assert.notEqual(again, word);
      await w.done("bo", agreeHanded, { ...act, document, word: again });
      assert.deepEqual(await waits("bo"), []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who may not see the paper is told nothing of it": async (state, env) => {
    const w = world(state, env);
    const { act, asked, contracted, lays } = await bylaw(w);
    await w.done("ann", beginDetermination, { project: TIPS, ...asked } as never);
    await contracted();
    const { document } = await bring(w, "10 March 2026.\n\nI certify:\n\nNo vote was taken.");
    await lays("approved_first", document, 2, { as: "clerks_certificate", mark: 1, dated: 0 });
    await w.done("ann", sayHanded, { ...act, document, from: "the Town Clerk's office", on: "2026-03-11" });
    assert.equal((await w.items("bo", DETERMINATIONS_PACKAGE)).length, 1);
    await limit(w, document, [DUES]);
    assert.deepEqual(await w.items("bo", DETERMINATIONS_PACKAGE), []);
  },
});
