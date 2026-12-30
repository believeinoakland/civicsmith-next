// A law's incorporation of a standard's edition: recorded through the core as a member's act, refused on each ground,
// read back with its edition, and read by the core's binding answer.
import assert from "node:assert/strict";
import { binds } from "@civicsmith/substrate-norm-binding";
import { relationsOf } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { incorporate, incorporatesKind } from "../../contract.ts";
import {
  act,
  captured,
  citedOver,
  entity,
  norm,
  on,
  page,
  portion,
  refusedOver,
  refusedWith,
  standard,
  UNCHECKED,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:7b2ck1 — Incorporation, of a standard
  // canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
  "a law incorporates a standard's edition, read back in the referential set with its edition": async (s) => {
    const w = await world(s);
    const lawDoc = captured(w);
    const law = await norm(w, {}, lawDoc);
    const code = await standard(w, { edition: "2020 edition" });
    const made = await wrote(w, incorporate, {
      takes: { whole: true },
      law: { norm: law.id, path: null },
      standard: code.id,
      edition: "  2020 edition ",
      cites: page(lawDoc, 0),
      reason: "Section 3 adopts the code by reference.",
    });
    assert.equal(made.kind, incorporatesKind(w.standards));
    assert.equal(made.set, "referential");
    assert.deepEqual(
      [made.from, made.to],
      [
        { norm: law.id, path: null },
        { norm: code.id, path: null },
      ],
    );
    assert.deepEqual(made.detail, { edition: "2020 edition", whole: true });
    const read = value(
      await act(w, relationsOf, {
        norm: code.id,
        set: "referential",
        side: "to",
        withdrawn: false,
        after: null,
        limit: 10,
      }),
    );
    assert.deepEqual(
      read.items.map((one) => [one.id, one.detail]),
      [[made.id, { edition: "2020 edition", whole: true }]],
    );
    await portion(w, law, "§ 3");
    const byPortion = await wrote(w, incorporate, {
      takes: { whole: true },
      law: { norm: law.id, path: "§ 3" },
      standard: code.id,
      edition: "2020 edition",
      cites: page(lawDoc, 0),
      reason: "Section 3 adopts the code by reference.",
    });
    assert.deepEqual(byPortion.from, { norm: law.id, path: "§ 3" });
  },

  "an incorporation is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const lawDoc = captured(w);
    const law = await norm(w, {}, lawDoc);
    const code = await standard(w);
    const other = await standard(w, { edition: "2023" }, { citation: "MHS 101-2023" });
    const base = {
      takes: { whole: true },
      law: { norm: law.id, path: null },
      standard: code.id,
      edition: "2020",
      cites: page(lawDoc, 0),
      reason: "Section 3 adopts the code.",
    };
    const cases: [Record<string, unknown>, string][] = [
      [{ law: law.id }, "arguments_malformed"],
      [{ law: { norm: law.id } }, "arguments_malformed"],
      [{ law: { norm: law.id, path: "" } }, "arguments_malformed"],
      [{ cites: "page 1" }, "arguments_malformed"],
      [{ edition: 2020 }, "arguments_malformed"],
      [{ reason: " " }, "text_malformed"],
      [{ law: { norm: "STD-2026-9999", path: null } }, "norm_unknown"],
      [{ standard: "STD-2026-9999" }, "norm_unknown"],
      [{ law: { norm: law.id, path: "§ 9" } }, "portion_unknown"],
      [{ law: { norm: other.id, path: null } }, "relation_ends_refused"],
      [{ standard: law.id }, "relation_ends_refused"],
      [{ cites: page(captured(w), 0) }, "relation_uncited"],
      [{ edition: "" }, "detail_refused"],
      [{ edition: "  " }, "detail_refused"],
      [{ edition: "2023" }, "detail_refused"],
      [{ edition: "x".repeat(51) }, "detail_refused"],
    ];
    for (const [over, code0] of cases)
      refusedWith(await act(w, incorporate, { ...base, ...over }), code0, JSON.stringify(over));
    refusedWith(await act(w, incorporate, base, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, incorporate, base, w.ctx.assistant), "assistant_fenced");
    const none = value(
      await act(w, relationsOf, {
        norm: code.id,
        set: "referential",
        side: "both",
        withdrawn: true,
        after: null,
        limit: 10,
      }),
    );
    assert.deepEqual(none.items, []);
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refused incorporation says what is wrong with its edition": async (s) => {
    const w = await world(s);
    const lawDoc = captured(w);
    const law = await norm(w, {}, lawDoc);
    const code = await standard(w);
    const args = {
      takes: { whole: true },
      law: { norm: law.id, path: null },
      standard: code.id,
      edition: "2023",
      cites: page(lawDoc, 0),
      reason: "Section 3 adopts the code.",
    };
    assert.deepEqual(await act(w, incorporate, args), {
      ok: false,
      code: "detail_refused",
      facts: [{ name: "reason", code: "edition_mismatched", owner: "@civicsmith/substrate-standards" }],
    });
  },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "a standard a binding law incorporates binds the body; with nothing recorded that is undetermined": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const lawDoc = captured(w);
    const law = await norm(
      w,
      {
        issuer: { entity: board },
        period: { start: on("2020-01-01", page(lawDoc, 0)), end: on("2030-12-31", page(lawDoc, 0)) },
      },
      lawDoc,
    );
    const codeDoc = captured(w);
    const code = await standard(
      w,
      {},
      { period: { start: on("2010-01-01", page(codeDoc, 0)), end: on("2030-12-31", page(codeDoc, 0)) } },
      codeDoc,
    );
    const ask = { path: null, norm: code.id, body: board, date: "2025-01-01" };
    // canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
    assert.deepEqual(value(binds(w.bindings, w.ctx.ann, ask)), {
      answer: "undetermined",
      why: "not_recorded",
      restsOn: [{ kindDefault: "undetermined" }],
      removed: [],
    });
    const made = await wrote(w, incorporate, {
      takes: { whole: true },
      law: { norm: law.id, path: null },
      standard: code.id,
      edition: "2020",
      cites: whole(lawDoc),
      reason: "Section 3 adopts the code by reference.",
    });
    assert.deepEqual(value(binds(w.bindings, w.ctx.ann, ask)), {
      answer: "binds",
      restsOn: [{ incorporatedBy: { relation: made.id, norm: law.id, restsOn: [{ issued: true }] } }],
      removed: [],
    });
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "an incorporation is refused where its document is not in use or does not hold the passage, and says a place not told":
    async (s) => {
      const w = await world(s);
      const lawDoc = captured(w);
      const law = await norm(w, {}, lawDoc);
      const code = await standard(w, { edition: "2020 edition" });
      const { refused, written } = await citedOver(w, () =>
        act(w, incorporate, {
          takes: { whole: true },
          law: { norm: law.id, path: null },
          standard: code.id,
          edition: "2020 edition",
          cites: page(lawDoc, 0),
          reason: "Section 3 adopts the code by reference.",
        }),
      );
      assert.deepEqual(refused, refusedOver(lawDoc));
      assert.deepEqual(written.written.placeUndetermined, [{ ...page(lawDoc, 0), ...UNCHECKED }]);
    },
});
