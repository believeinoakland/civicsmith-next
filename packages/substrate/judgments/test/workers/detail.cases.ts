// A judgment's own detail as judgments judges it for the core: its form, the proceeding it was made in, its reporter
// citations and the agreement an order approves; a provision's force; and a relation's detail. An op's refusal carries
// no detail, so each of judgments' detail codes is asserted on the validator the core is given, with the op's
// `detail_refused` beside it.
import assert from "node:assert/strict";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { readNorm } from "@civicsmith/substrate-norm-binding";
import {
  type DeclarationJudged,
  declareNorm,
  type NamedDetail,
  normOf,
  recordForce,
} from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { judgmentDetail } from "../../contract.ts";
import { validators } from "../../src/detail.ts";
import { JudgmentsState } from "../../src/state.ts";
import {
  act,
  captured,
  declaration,
  detail,
  entity,
  event,
  law,
  norm,
  page,
  portion,
  proceeding,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** The validators judgments gave the core. */
const given = (w: World) => validators(JudgmentsState.of(w.judgments));

/** What the core shows the validator of a court's declaration held as three pages of the document, each overridable. */
const judged = (document: string, over: Partial<DeclarationJudged> = {}): DeclarationJudged => ({
  kind: "court",
  citation: "Harbour Trust v. Port Ellery",
  held: "text",
  text: [page(document, 0), page(document, 1), page(document, 2)],
  citedBy: null,
  issuer: { name: "Marlow County Court" },
  detail: detail() as unknown as JsonValue,
  ...over,
});

/** The code the norm validator answers, or `ok`. */
function normCode(w: World, ctx: CallContext, judgedAs: DeclarationJudged): string {
  const out = given(w).norm?.(ctx, judgedAs);
  if (out === undefined) assert.fail("judgments gives a norm validator");
  return out.ok ? "ok" : out.code;
}

/** A reporter citation of 5 Cal. 4th 100, stated by the passage given. */
const cal = (statedBy: CitedPassage | null, over: Record<string, unknown> = {}) => ({
  volume: 5,
  reporter: "Cal.",
  edition: "Cal. 4th",
  page: 100,
  statedBy,
  ...over,
});

export const Cases = casesObject({
  // canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
  "a judgment's detail is held as judged, and judgmentDetail answers it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const contract = await entity(w, "contract", "Harbour dredging settlement");
    const held = await norm(
      w,
      {
        detail: detail({
          form: "order",
          madeIn: { statedBy: page(doc, 0) },
          reporters: [cal(page(doc, 1)), cal(null, { volume: 7, reporter: "F.", edition: "F.2d", page: 9 })],
          approves: contract,
        }),
      },
      doc,
    );
    const read = value(judgmentDetail(w.judgments, w.ctx.bo, held.id));
    assert.deepEqual(read, {
      form: "order",
      madeIn: { statedBy: page(doc, 0) },
      reporters: [cal(page(doc, 1)), cal(null, { volume: 7, reporter: "F.", edition: "F.2d", page: 9 })],
      approves: contract,
    });
    refusedWith(judgmentDetail(w.judgments, w.ctx.ann, "STD-2026-9999" as never), "norm_unknown");
    const ordinance = await law(w);
    refusedWith(judgmentDetail(w.judgments, w.ctx.ann, ordinance.id), "not_a_judgment");
  },

  // canon:ztny68 — A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum
  // canon:dq009p — An agency's rules of general application are law or standards, not judgments
  "an agency's judgment names the proceeding it was made in, whose forum is its issuer": async (s) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w, "body");
    const doc = captured(w);
    const agency = { kind: "agency" as const, issuer: { entity: forum } };
    assert.equal(
      normCode(w, w.ctx.ann, judged(doc, { ...agency, detail: detail({ madeIn: { proceeding: held } }) })),
      "ok",
    );
    assert.equal(
      normCode(w, w.ctx.ann, judged(doc, { kind: "agency", detail: detail({ madeIn: { statedBy: page(doc, 0) } }) })),
      "ok",
      "a passage of its own text names it until one is registered",
    );
    assert.equal(normCode(w, w.ctx.ann, judged(doc, { kind: "agency" })), "proceeding_unstated");
    assert.equal(normCode(w, w.ctx.ann, judged(doc)), "ok", "a court's may name none");
    const other = await entity(w, "body", "Port Ellery Selectboard");
    assert.equal(
      normCode(
        w,
        w.ctx.ann,
        judged(doc, { ...agency, issuer: { entity: other }, detail: detail({ madeIn: { proceeding: held } }) }),
      ),
      "issuer_not_forum",
    );
    const bare = await entity(w, "proceeding", "An unregistered matter");
    for (const named of [bare, other, "ENT-2026-9999", 7])
      assert.equal(
        normCode(w, w.ctx.ann, judged(doc, { detail: detail({ madeIn: { proceeding: named } }) })),
        "proceeding_unknown",
        String(named),
      );
    const made = value(
      await act(
        w,
        declareNorm,
        declaration(doc, {
          kind: "agency",
          issuer: { entity: forum },
          citation: "MHC Decision 21-07",
          detail: detail({ madeIn: { proceeding: held } }),
        }),
      ),
    ).written;
    assert.deepEqual(value(judgmentDetail(w.judgments, w.ctx.ann, made.id)).madeIn, { proceeding: held });
    refusedWith(
      await act(w, declareNorm, declaration(captured(w), { kind: "agency", citation: "MHC Decision 21-08" })),
      "detail_refused",
    );
  },

  "each refusal of a judgment's detail is the validator's code, answered detail_refused": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const elsewhere = captured(w);
    const body = await entity(w, "body", "Port Ellery Selectboard");
    const contract = await entity(w, "contract", "Harbour dredging settlement");
    const twenty = Array.from({ length: 21 }, (_, n) => cal(null, { page: 100 + n }));
    const cases: readonly [string, unknown][] = [
      ["detail_malformed", null],
      ["detail_malformed", { form: "decision" }],
      ["detail_malformed", detail({ extra: 1 })],
      ["detail_malformed", detail({ madeIn: { somewhere: 1 } })],
      ["form_unknown", detail({ form: "report" })],
      ["form_unknown", detail({ form: "opinion" })],
      ["passage_not_in_text", detail({ madeIn: { statedBy: page(elsewhere, 0) } })],
      ["passage_not_in_text", detail({ madeIn: { statedBy: page(doc, 9) } })],
      ["passage_not_in_text", detail({ reporters: [cal(page(elsewhere, 0))] })],
      ["passage_not_in_text", detail({ madeIn: { statedBy: "page one" } })],
      ["reporter_malformed", detail({ reporters: {} })],
      ["reporter_malformed", detail({ reporters: [cal(null, { reporter: "Zzz." })] })],
      ["reporter_malformed", detail({ reporters: [cal(null, { edition: "F.2d" })] })],
      ["reporter_malformed", detail({ reporters: [cal(null, { volume: 0 })] })],
      ["reporter_malformed", detail({ reporters: [cal(null, { page: 1.5 })] })],
      ["reporter_malformed", detail({ reporters: [{ volume: 5, reporter: "Cal.", page: 100, statedBy: null }] })],
      ["reporter_malformed", detail({ reporters: [cal(null), cal(null)] })],
      ["reporter_malformed", detail({ reporters: twenty })],
      ["approves_refused", detail({ approves: body })],
      ["approves_refused", detail({ approves: "ENT-2026-9999" })],
      ["approves_refused", detail({ form: "ruling", approves: contract })],
    ];
    for (const [code, given] of cases) {
      assert.equal(normCode(w, w.ctx.ann, judged(doc, { detail: given as JsonValue })), code, JSON.stringify(given));
      refusedWith(await act(w, declareNorm, declaration(doc, { detail: given })), "detail_refused", code);
    }
    assert.equal(
      normCode(
        w,
        w.ctx.ann,
        judged(doc, {
          detail: detail({
            reporters: Array.from({ length: 20 }, (_, n) => cal(null, { page: 100 + n })),
          }) as unknown as JsonValue,
        }),
      ),
      "ok",
      "twenty are held",
    );
    assert.equal(
      normCode(
        w,
        w.ctx.ann,
        judged(doc, {
          held: "cited",
          text: [],
          detail: detail({ reporters: [cal(page(doc, 0))] }) as unknown as JsonValue,
        }),
      ),
      "passage_not_in_text",
      "a judgment whose text is not held has no passage to state it",
    );
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the passages a judgment's detail rests on are named to the core, which keeps them to the norm's sight": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const out = given(w).norm?.(
      w.ctx.ann,
      judged(doc, {
        detail: detail({
          madeIn: { statedBy: page(doc, 0) },
          reporters: [cal(page(doc, 1)), cal(null, { page: 101 })],
        }) as unknown as JsonValue,
      }),
    );
    if (out === undefined || !out.ok) assert.fail("the detail is accepted");
    const named = out.value as unknown as { readonly names: readonly { readonly at: readonly unknown[] }[] };
    assert.deepEqual(
      named.names.map((one) => one.at),
      [["madeIn"], ["reporters", 0, "statedBy"]],
    );
    const held = await norm(w, { detail: detail({ reporters: [cal(page(doc, 1))] }) }, doc);
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, held.id)).detail, detail({ reporters: [cal(page(doc, 1))] }));
  },

  // canon:1tzka4 — A determination may be made against a regulator's or agency's decision held as a judgment
  "a judgment's provision holds requires, recommends or allows, with no detail": async (s) => {
    const w = await world(s);
    const held = await norm(w);
    const text = held.held.state === "text" ? held.held.text : [];
    for (const [n, force] of ["requires", "recommends", "allows"].entries()) {
      await portion(w, held, `${n + 1}`);
      await wrote(w, recordForce, {
        norm: held.id,
        path: `${n + 1}`,
        force,
        cites: text[0],
        detail: null,
        reason: "Paragraph so reads.",
      });
    }
    const forces = value(await act(w, readNorm, { norm: held.id })).forces;
    assert.deepEqual(
      forces.map((one) => one.force),
      ["requires", "recommends", "allows"],
    );
    await portion(w, held, "4");
    for (const [force, detailGiven, code] of [
      ["mandatory", null, "force_not_judgments"],
      ["discretionary", null, "force_not_judgments"],
      ["requires", { holder: "x" }, "detail_not_taken"],
    ] as const) {
      const out = given(w).force?.(w.ctx.ann, {
        kind: "court",
        force,
        provision: text[0] as CitedPassage,
        detail: detailGiven as JsonValue,
      });
      assert.deepEqual(out?.ok ? "ok" : out?.code, code, force);
      refusedWith(
        await act(w, recordForce, {
          norm: held.id,
          path: "4",
          force,
          cites: text[0],
          detail: detailGiven,
          reason: "So.",
        }),
        "detail_refused",
        code,
      );
    }
  },

  // canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
  "a relation's detail: a stay's end on a stay, nothing on any other treatment or on a link": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = await event(w);
    const relation = (kind: string, detailGiven: unknown, fromDetail: unknown = null) => {
      const out = given(w).relation?.(w.ctx.ann, {
        kind: kind as RelationshipKindName,
        // The later judgment's held text, as the core shows it: the document's first page.
        from: { kind: "court", detail: fromDetail as JsonValue, text: [page(doc, 0)] },
        to: { kind: "court", detail: null, text: null },
        detail: detailGiven as JsonValue,
      });
      if (out === undefined) assert.fail("judgments gives a relation validator");
      return out.ok ? out.value : out.code;
    };
    assert.deepEqual(relation("court_stayed", { stated: false }), { stated: false });
    // A stay's event, and its date with the passage stating it, are named to the core, which withholds them by sight.
    const named = (out: unknown) => {
      const one = out as NamedDetail;
      return { detail: one.detail, names: one.names };
    };
    assert.deepEqual(named(relation("court_stayed", { event: held.id })), {
      detail: { event: held.id },
      names: [{ at: ["event"], rests: [], events: [held.id] }],
    });
    assert.deepEqual(named(relation("court_stayed", { date: "2026-05-01", cites: page(doc, 0) })), {
      detail: { date: "2026-05-01", cites: page(doc, 0) },
      names: [
        { at: ["date"], rests: [page(doc, 0)] },
        { at: ["cites"], rests: [page(doc, 0)] },
      ],
    });
    // A dated end's passage outside the later judgment's text is refused, proposed or recorded alike.
    assert.equal(relation("court_stayed", { date: "2026-05-01", cites: page(doc, 1) }), "passage_not_in_text");
    for (const bad of [
      null,
      { stated: true },
      { event: "EVT-2026-9999" },
      { date: "2026-02-30", cites: page(doc, 0) },
      { date: "2026-05-01" },
    ])
      assert.equal(relation("court_stayed", bad), "until_malformed", JSON.stringify(bad));
    assert.equal(relation("court_reversed", null), null);
    assert.equal(relation("court_reversed", { stated: false }), "until_malformed");
    assert.equal(relation("court_interprets", null), null);
    assert.equal(relation("court_interprets", { stated: false }), "detail_not_taken");
    // A link requiring a policy runs only from an order; the other links from any form.
    assert.equal(relation("court_requires", null, detail({ form: "order" })), null);
    for (const form of ["decision", "ruling"]) {
      assert.equal(relation("court_requires", null, detail({ form })), "requires_not_order", form);
      assert.equal(relation("court_applies", null, detail({ form })), null, form);
    }
    assert.equal(relation("court_requires", { stated: false }, detail({ form: "order" })), "detail_not_taken");
  },
});
