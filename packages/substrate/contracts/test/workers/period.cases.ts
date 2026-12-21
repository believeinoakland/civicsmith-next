// A contract's period: its start, end and longest extension, each citing a passage of its held terms or not stated,
// and the same bounds in the common validity form, read through `found/civil-time`'s `validAt` alone.
import assert from "node:assert/strict";
import { type Validity, validAt } from "@civicsmith/found-civil-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holdTerms, readContract, setPeriod } from "../../contract.ts";
import { act, captured, contract, day, entity, page, refusedWith, value, whole, world } from "./support.ts";

const CITATION = "Port Ellery Contract No. 2025-031";

async function withTerms(w: Awaited<ReturnType<typeof world>>) {
  const made = await contract(w);
  const doc = captured(w);
  value(
    await act(w, holdTerms, {
      contract: made,
      citation: CITATION,
      text: [page(doc, 0), page(doc, 1)],
      amendedBy: null,
      follows: null,
    }),
  );
  return { made, doc };
}

export const Cases = casesObject({
  // canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
  // canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
  "the period's bounds cite their clauses, and its term and extension are the same bounds in the validity form": async (
    s,
  ) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    const start = day("2025-07-01", page(doc, 0));
    const end = day("2030-06-30", page(doc, 1));
    const extension = day("2035-06-30", page(doc, 1));
    const answer = value(await act(w, setPeriod, { contract: made, start, end, longestExtension: extension }));
    const spelled = (b: typeof start) => b.value;
    assert.deepEqual(answer.written, {
      start: { stated: true, ...start },
      end: { stated: true, ...end },
      longestExtension: { stated: true, ...extension },
      term: { valid: { from: spelled(start), to: spelled(end) }, basis: [page(doc, 0), page(doc, 1)] },
      extended: { valid: { from: spelled(start), to: spelled(extension) }, basis: [page(doc, 0), page(doc, 1)] },
    });
    assert.deepEqual(value(await act(w, readContract, { contract: made })).period, answer.written);
  },

  // canon:zxbwkb — Validity is read only through the engine's one "valid at" read
  "as of a date the term reads in or out through valid at, and a bound not stated never reads as always": async (s) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    const period = value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", page(doc, 0)),
        end: day("2030-06-30", page(doc, 1)),
        longestExtension: null,
      }),
    ).written;
    const term = period.term as unknown as Validity;
    assert.equal(validAt(term, "2027-01-01T12:00:00Z"), "in");
    assert.equal(validAt(term, "2031-01-01T12:00:00Z"), "out");
    assert.equal(validAt(term, "2024-01-01T12:00:00Z"), "out");
    const extended = period.extended as unknown as Validity;
    assert.deepEqual(period.longestExtension, { stated: false });
    assert.equal(extended.valid.to, null);
    const open = validAt(extended, "2040-01-01T12:00:00Z");
    assert.ok(typeof open === "object" && "undetermined" in open, "an extension not stated is not always");
  },

  "a bound may be left not stated, and setting the period again replaces it": async (s) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", page(doc, 0)),
        end: null,
        longestExtension: null,
      }),
    );
    const again = value(
      await act(w, setPeriod, { contract: made, start: null, end: null, longestExtension: null }),
    ).written;
    assert.deepEqual(again.start, { stated: false });
    assert.deepEqual(again.term, { valid: { from: null, to: null }, basis: [] });
    assert.deepEqual(value(await act(w, readContract, { contract: made })).period, again);
  },

  "a stated bound must cite a passage of a held version's text, in a document the caller may see": async (s) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    const other = captured(w);
    const hidden = captured(w, true);
    const period = (cites: unknown) => ({
      contract: made,
      start: day("2025-07-01", cites as never),
      end: null,
      longestExtension: null,
    });
    refusedWith(await act(w, setPeriod, period(page(doc, 2))), "clause_not_in_text");
    refusedWith(await act(w, setPeriod, period(whole(other))), "clause_not_in_text");
    refusedWith(await act(w, setPeriod, period(whole("DOC-2026-9999"))), "passage_unknown");
    refusedWith(await act(w, setPeriod, period(whole(hidden)), w.ctx.bo), "passage_unknown");
    const bare = await contract(w);
    refusedWith(
      await act(w, setPeriod, {
        contract: bare,
        start: day("2025-07-01", whole(doc)),
        end: null,
        longestExtension: null,
      }),
      "clause_not_in_text",
      "no terms are held",
    );
  },

  "an end before the start, or an extension before the end, inverts the period": async (s) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    const at = (value: string) => day(value, page(doc, 0));
    refusedWith(
      await act(w, setPeriod, {
        contract: made,
        start: at("2025-07-01"),
        end: at("2025-06-30"),
        longestExtension: null,
      }),
      "period_inverted",
    );
    refusedWith(
      await act(w, setPeriod, {
        contract: made,
        start: at("2025-07-01"),
        end: at("2030-06-30"),
        longestExtension: at("2029-01-01"),
      }),
      "period_inverted",
    );
    refusedWith(
      await act(w, setPeriod, {
        contract: made,
        start: at("2025-07-01"),
        end: null,
        longestExtension: at("2025-01-01"),
      }),
      "period_inverted",
    );
    value(
      await act(w, setPeriod, {
        contract: made,
        start: at("2025-07-01"),
        end: at("2025-07-01"),
        longestExtension: null,
      }),
    );
  },

  "a period is refused malformed bounds, a contract with no record, and an entity that is no contract": async (s) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    const base = { contract: made, start: null, end: null, longestExtension: null };
    for (const start of [
      { value: { value: "2025-02-30", precision: "day", zone: "America/Halifax" }, cites: page(doc, 0) },
      { value: { value: "2025-07-01", precision: "week", zone: "America/Halifax" }, cites: page(doc, 0) },
      { value: { value: "2025-07-01", precision: "day", zone: "Nowhere/Else" }, cites: page(doc, 0) },
      { value: { value: "2025-07-01", precision: "day", zone: "America/Halifax" } },
      { value: "2025-07-01", cites: page(doc, 0) },
      "2025-07-01",
    ])
      refusedWith(await act(w, setPeriod, { ...base, start }), "arguments_malformed", JSON.stringify(start));
    refusedWith(await act(w, setPeriod, { ...base, extra: 1 }), "arguments_malformed");
    refusedWith(await act(w, setPeriod, { ...base, contract: 7 }), "arguments_malformed");
    refusedWith(await act(w, setPeriod, { ...base, contract: await entity(w) }), "record_absent");
    refusedWith(await act(w, setPeriod, { ...base, contract: await entity(w, "office", "Clerk") }), "not_a_contract");
  },
});
