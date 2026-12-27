// Starting judgments: its package and table, its kinds and its two sets registered with the core, the names of its
// relationship kinds, and its start's refusal.
import assert from "node:assert/strict";
import { binds } from "@civicsmith/substrate-norm-binding";
import { declareNorm, registerLayer } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CITED_TEXT_MAX,
  DESCRIPTION_MAX,
  ENDING_TREATMENTS,
  JUDGMENT_FORMS,
  JUDGMENT_KINDS,
  JUDGMENTS_PACKAGE,
  judgmentKinds,
  LINK_KINDS,
  NUMBER_MAX,
  REPORTERS_MAX,
  startJudgments,
  TREATMENTS,
} from "../../contract.ts";
import { act, captured, declaration, detail, entity, pkg, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  "judgments declares the meaning scope, its tables, no id kind, and its dependencies": async () => {
    assert.equal(JUDGMENTS_PACKAGE.name, "@civicsmith/substrate-judgments");
    assert.equal(JUDGMENTS_PACKAGE.scope, "meaning");
    assert.deepEqual(
      JUDGMENTS_PACKAGE.tables.map((one) => one.name),
      ["proceeding_facet", "deletions_read", "gone_document", "gave_way", "removed_note"],
    );
    assert.equal(JUDGMENTS_PACKAGE.idKinds.length, 0);
    for (const name of ["substrate-norms", "substrate-organisations", "substrate-time", "substrate-entities"])
      assert.ok(JUDGMENTS_PACKAGE.dependsOn.includes(pkg(name)), name);
  },

  "the lists and limits are as the contract states, in its order": async () => {
    assert.deepEqual(JUDGMENT_KINDS, ["court", "agency"]);
    assert.deepEqual(JUDGMENT_FORMS, ["decision", "order", "ruling"]);
    assert.deepEqual(LINK_KINDS, ["interprets", "applies", "holds_invalid", "requires"]);
    assert.deepEqual(TREATMENTS, [
      "reversed",
      "vacated",
      "depublished",
      "overruled",
      "affirmed",
      "rehearing_granted",
      "modified",
      "stayed",
      "annulled",
      "set_aside",
    ]);
    assert.deepEqual(ENDING_TREATMENTS, ["reversed", "vacated", "depublished", "overruled", "annulled", "set_aside"]);
    assert.deepEqual([REPORTERS_MAX, NUMBER_MAX, DESCRIPTION_MAX, CITED_TEXT_MAX], [20, 100, 300, 100_000]);
  },

  // canon:4z0mxm — Judgment, a decision or order of a court, or of a regulator or agency in a proceeding, held as a norm
  "a court's and an agency's judgment are held as norms, undetermined for a body nothing puts them in force for":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Port Ellery Selectboard");
      const court = value(await act(w, declareNorm, declaration(captured(w)))).written;
      assert.equal(court.kind, "court");
      const answer = value(binds(w.bindings, w.ctx.ann, { norm: court.id, body: board, date: "2026-01-01" }));
      assert.deepEqual([answer.answer, answer.restsOn], ["undetermined", [{ kindDefault: "undetermined" }]]);
      const doc = captured(w);
      const agency = value(
        await act(
          w,
          declareNorm,
          declaration(doc, {
            kind: "agency",
            citation: "MHC Decision 21-07",
            detail: detail({
              madeIn: { statedBy: { document: doc, extent: { kind: "pdf-page", ref: "page 1", page: 0 } } },
            }),
          }),
        ),
      ).written;
      assert.equal(agency.kind, "agency");
      refusedWith(
        await act(w, declareNorm, declaration(captured(w), { restrictedTo: ["PRJ-2026-0001"] })),
        "restriction_refused",
        "a judgment is never restricted",
      );
    },

  "judgmentKinds answers each link's and each treatment's name, `court_` and the word": async (s) => {
    const w = await world(s);
    const kinds = judgmentKinds(w.judgments);
    assert.deepEqual(
      Object.entries(kinds.links),
      LINK_KINDS.map((one) => [one, `court_${one}`]),
    );
    assert.deepEqual(
      Object.entries(kinds.treatments),
      TREATMENTS.map((one) => [one, `court_${one}`]),
    );
  },

  "a start after another layer claimed a kind is refused registration_refused, carrying the core's code": async (s) => {
    let refused: ReturnType<typeof startJudgments> | undefined;
    await world(s, {
      instead: (start) => {
        value(
          registerLayer(start.norms, {
            layer: pkg("substrate-other"),
            kinds: [
              { kind: "court", unbound: "undetermined", imposes: false, restrictable: false, textKeptInTeam: null },
            ],
            roles: [],
            own: [],
            detail: {},
          }),
        );
        refused = startJudgments(start);
      },
    });
    assert.deepEqual(refused, { ok: false, code: "registration_refused", kernelCode: "claimed" });
  },

  "a second start is refused registration_refused, the layer already registered": async (s) => {
    const w = await world(s);
    assert.deepEqual(startJudgments(w.start), { ok: false, code: "registration_refused", kernelCode: "kinds_closed" });
  },
});
