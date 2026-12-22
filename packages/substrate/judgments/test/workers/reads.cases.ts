// Judgments' reads: a judgment with its detail, proceeding, links and treatments; and the page of judgments of a kind,
// proceeding or issuer.
import assert from "node:assert/strict";
import type { Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type JudgmentRead,
  judgmentsIn,
  linkJudgment,
  proceedingOf,
  readJudgment,
  recordTreatment,
} from "../../contract.ts";
import {
  act,
  captured,
  decision,
  detail,
  law,
  looked,
  norm,
  page,
  proceeding,
  refusedWith,
  value,
  world,
  wrote,
} from "./support.ts";

const REASON = "The opinion says so.";
const second = (n: Norm) => (n.held.state === "text" ? n.held.text[1] : undefined);

type Listed = {
  readonly items: readonly {
    readonly norm: string;
    readonly kind: string;
    readonly form: string;
    readonly citation: string;
    readonly proceeding: string | null;
  }[];
  readonly next: string | null;
};

export const Cases = casesObject({
  // canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
  // canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
  "a judgment as read: its norm, detail, proceeding, links, and the treatments given to it and by it": async (s) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w);
    const middle = await decision(w, "2012-01-01", {
      issuer: { entity: forum },
      detail: detail({ madeIn: { proceeding: held } }),
    });
    const lower = await decision(w, "2010-01-01");
    const upper = await decision(w, "2014-01-01");
    const statute = await law(w, "12", "statute");
    const link = await wrote(w, linkJudgment, {
      link: "applies",
      from: { norm: middle.id, path: null },
      to: { norm: statute.id, path: "12" },
      cites: second(middle),
      reason: REASON,
    });
    const treats = await wrote(w, recordTreatment, {
      treatment: "affirmed",
      decision: { norm: lower.id, path: null },
      by: middle.id,
      cites: second(middle),
      until: null,
      reason: REASON,
    });
    const treatedBy = await wrote(w, recordTreatment, {
      treatment: "reversed",
      decision: { norm: middle.id, path: null },
      by: upper.id,
      cites: second(upper),
      until: null,
      reason: REASON,
    });
    const read = await looked<unknown, JudgmentRead, string>(w, readJudgment, { norm: middle.id }, w.ctx.bo);
    assert.deepEqual(read.norm.id, middle.id);
    assert.deepEqual(read.detail, detail({ madeIn: { proceeding: held } }));
    assert.deepEqual(read.proceeding, value(proceedingOf(w.judgments, w.ctx.bo, held)));
    assert.deepEqual(
      [read.links.map((one) => one.id), read.treats.map((one) => one.id), read.treatedBy.map((one) => one.id)],
      [[link.id], [treats.id], [treatedBy.id]],
    );
    const plain = await looked<unknown, JudgmentRead, string>(w, readJudgment, { norm: lower.id });
    assert.deepEqual([plain.proceeding, plain.links, plain.treats.length, plain.treatedBy.length], [null, [], 0, 1]);
    refusedWith(await act(w, readJudgment, { norm: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, readJudgment, { norm: statute.id }), "not_a_judgment");
    refusedWith(await act(w, readJudgment, {}), "arguments_malformed");
  },

  "judgmentsIn answers a page of judgments in the order they were declared, by kind, proceeding and issuer": async (
    s,
  ) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w);
    const a = await norm(w, { issuer: { entity: forum }, detail: detail({ madeIn: { proceeding: held } }) });
    await law(w);
    const doc = captured(w);
    const b = await norm(
      w,
      {
        kind: "agency",
        citation: "MHC Decision 21-07",
        detail: detail({ form: "ruling", madeIn: { statedBy: page(doc, 0) } }),
      },
      doc,
    );
    const c = await norm(w, { detail: detail({ form: "order", madeIn: { proceeding: held } }) });
    const list = (args: Record<string, unknown>) =>
      looked<unknown, Listed, string>(w, judgmentsIn, {
        kind: null,
        proceeding: null,
        issuer: null,
        after: null,
        limit: 200,
        ...args,
      });
    const all = await list({});
    assert.deepEqual(all.items, [
      { norm: a.id, kind: "court", form: "decision", citation: a.citation, proceeding: held },
      { norm: b.id, kind: "agency", form: "ruling", citation: "MHC Decision 21-07", proceeding: null },
      { norm: c.id, kind: "court", form: "order", citation: c.citation, proceeding: held },
    ]);
    assert.equal(all.next, null);
    assert.deepEqual(
      (await list({ kind: "agency" })).items.map((one) => one.norm),
      [b.id],
    );
    assert.deepEqual(
      (await list({ proceeding: held })).items.map((one) => one.norm),
      [a.id, c.id],
    );
    assert.deepEqual(
      (await list({ issuer: forum })).items.map((one) => one.norm),
      [a.id],
    );
    const first = await list({ limit: 2 });
    assert.deepEqual([first.items.map((one) => one.norm), first.next], [[a.id, b.id], b.id]);
    const rest = await list({ limit: 2, after: first.next });
    assert.deepEqual([rest.items.map((one) => one.norm), rest.next], [[c.id], null]);
    refusedWith(
      await act(w, judgmentsIn, { kind: "statute", proceeding: null, issuer: null, after: null, limit: 5 }),
      "kind_not_judgments",
    );
    refusedWith(
      await act(w, judgmentsIn, { kind: null, proceeding: null, issuer: null, after: "x", limit: 5 }),
      "position_malformed",
    );
    for (const limit of [0, 201])
      refusedWith(
        await act(w, judgmentsIn, { kind: null, proceeding: null, issuer: null, after: null, limit }),
        "arguments_malformed",
      );
  },
});
