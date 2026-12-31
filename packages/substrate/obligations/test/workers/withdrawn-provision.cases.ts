// A duty that rests on a provision which was entered wrongly and withdrawn: its source is then undetermined, and that is told
// to nobody who may not see the provision's own paper.
import assert from "node:assert/strict";
import { holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { standsOn } from "../../contract.ts";
import { captured, day, declared, entity, expunged, fields, norm, page, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a duty under a provision that was withdrawn has a source that is undetermined, and rests on the paper of that provision still, until that is gone":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const [text, annex] = [captured(w), captured(w)];
      const stated = (date: string) => ({ stated: true, date: day(date), cites: page(text) });
      const law = await norm(w, {
        ...{ citation: "Harbour notice 40", held: { state: "text", text: [page(text), page(annex)] } },
        period: { start: stated("2020-01-01"), end: stated("2030-12-31") },
      });
      const provision = { norm: law.id, path: "2", passage: page(annex), requires: [] };
      const { id: fact } = await wrote(w, holdPortion, provision);
      const source = { kind: "norm", norm: law.id, path: "2" };
      const duty = await declared(w, fields(clerk, law, { source, due: { basis: "window", date: null } }));
      const days = { earliest: "2026-03-05", latest: "2026-03-05" };
      const told = () => {
        const { on, sourceInForce: read } = standsOn(w.obligations, w.ctx.ann, {
          ...{ obligation: duty, days, occurrence: null },
        });
        const answer = read !== null && "answer" in read ? read.answer : assert.fail("a norm is asked");
        return { answer: answer.answer, reason: answer.reason, isByAnnex: on.some((id) => id === annex) };
      };
      const { answer, isByAnnex } = told();
      assert.deepEqual([answer, isByAnnex], ["in_force", true]);
      await wrote(w, withdrawFact, { fact, reason: "That is the passage of the next section." });
      const open = { answer: "undetermined", reason: { provisionWithdrawn: "2" } };
      assert.deepEqual(told(), { ...open, isByAnnex: true });
      // What nobody can see any more would keep what rests on this from everybody.
      await expunged(w, annex, { ground: "confidential" });
      assert.deepEqual(told(), { ...open, isByAnnex: false });
    },
});
