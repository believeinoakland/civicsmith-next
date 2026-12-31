// The clause a member names as they adopt an obligation, held against the text it is adopted from.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptObligationsProposal,
  declareObligation,
  proposeToObligations,
  readObligation,
  registerTextReader,
} from "../../contract.ts";
import { act, captured, entity, fields, looked, norm, page, portion, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
  // canon:8ghvb1 — Undetermined is a first-class answer
  "words that the rule's text doesn't have are held as the member's, and told so; the text asked is the one the source names":
    async (s) => {
      const asked: string[][] = [];
      const w = await world(s, {
        before: (obligations) =>
          void value(
            registerTextReader(obligations, async (_ctx, passages, words) => {
              asked.push(passages.map(({ document }) => document));
              return words === "unread" ? null : words.startsWith("Clause 5.");
            }),
          ),
      });
      const master = await entity(w);
      const bylaw = await norm(w);
      const text = bylaw.held.state === "text" ? bylaw.held.text.map(({ document }) => document) : [];
      const adopted = async (clause: string, over: Record<string, unknown> = {}) => {
        const { obligation } = await wrote(w, declareObligation, { fields: fields(master, bylaw, over), clause });
        const { adoption } = await looked(w, readObligation, { obligation, at: "2026-03-01" });
        return [adoption.by, adoption.clause, adoption.inText];
      };
      const invented = "The Harbour Master may close any pier for ever.";
      assert.deepEqual(await adopted(invented), ["ann", invented, false]);
      assert.deepEqual(await adopted("Clause 5. A lease."), ["ann", "Clause 5. A lease.", true]);
      assert.deepEqual(await adopted("unread"), ["ann", "unread", null]);
      assert.deepEqual(asked, [text, text, text]);

      await portion(w, bylaw, "5");
      assert.equal((await adopted(invented, { source: { kind: "norm", norm: bylaw.id, path: "5" } }))[2], false);
      const report = captured(w);
      const source = { kind: "recommendation", cites: page(report), by: null };
      assert.equal((await adopted("Clause 5.", { source }))[2], true);
      assert.deepEqual(asked.slice(3), [text, [report]]);
      const waits = {
        source: { kind: "dependency", why: "The survey comes first." },
        due: { basis: "dependency", lead: { amount: 3, count: "business" }, why: "It is read at the vote." },
      };
      assert.equal((await adopted("Clause 5.", waits))[2], null);
      assert.equal(asked.length, 5, "there is no text to ask");

      const from = page(captured(w));
      const sent = { fields: fields(master, bylaw), clause: invented, from, why: "The bylaw says so." };
      const { proposal } = value(
        await act(w, proposeToObligations, { request: null, proposal: sent }, w.ctx.assistant),
      );
      const taken = { proposal, taken: { uptake: "as_proposed" } };
      const { obligation } = value(await act(w, acceptObligationsProposal, taken)).written;
      const { adoption } = await looked(w, readObligation, { obligation, at: "2026-03-01" });
      assert.equal(adoption.inText, false, "an AI's invented words are the bylaw's no more than a member's");
    },
});
