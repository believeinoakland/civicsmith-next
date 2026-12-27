// A contract's period: its start, end and longest extension, each citing a clause of its held terms or not stated,
// withheld from a caller who may not see that clause, and the same bounds in the common validity form, read through
// `found/civil-time`'s `validAt` alone.
import assert from "node:assert/strict";
import { type Validity, validAt } from "@civicsmith/found-civil-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractsOfKind, holdClause, holdTerms, periodOf, readContract, setPeriod } from "../../contract.ts";
import { act, captured, contract, day, entity, page, refusedWith, value, whole, world } from "./support.ts";

const CITATION = "Port Ellery Contract No. 2025-031";
const KEY = "/eli/xx-port-ellery/port-ellery/contract/2025-031";

/** A clause's reference in the test contract's instrument. */
const ref = (version: number, path: string) => ({ instrument: KEY, version, path });

/** A contract with version 1 of its terms over two pages of a document, clause 1 on the first and clause 2 on the
 *  second; with `hidden`, clause 3 on a page of a document only Ann may see. */
async function withTerms(w: Awaited<ReturnType<typeof world>>, hidden: string | null = null) {
  const made = await contract(w);
  const doc = captured(w);
  value(
    await act(w, holdTerms, {
      contract: made,
      citation: CITATION,
      text: [page(doc, 0), page(doc, 1), ...(hidden === null ? [] : [whole(hidden)])],
      amendedBy: null,
      follows: null,
    }),
  );
  const clauses: [string, unknown][] = [
    ["1", page(doc, 0)],
    ["2", page(doc, 1)],
  ];
  if (hidden !== null) clauses.push(["3", page(hidden, 0)]);
  for (const [path, passage] of clauses)
    value(await act(w, holdClause, { contract: made, version: 1, path, passage, requires: [] }));
  return { made, doc };
}

const at = (version: number, path: string) => ({ version, path });

export const Cases = casesObject({
  // canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
  // canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
  "the period's bounds cite their clauses, and its term and extension are the same bounds in the validity form": async (
    s,
  ) => {
    const w = await world(s);
    const { made } = await withTerms(w);
    const start = day("2025-07-01", at(1, "1"));
    const end = day("2030-06-30", at(1, "2"));
    const extension = day("2035-06-30", at(1, " 2 "));
    const answer = value(await act(w, setPeriod, { contract: made, start, end, longestExtension: extension }));
    const spelled = (b: typeof start) => b.value;
    assert.deepEqual(answer.written, {
      start: { stated: true, value: spelled(start), cites: ref(1, "1") },
      end: { stated: true, value: spelled(end), cites: ref(1, "2") },
      longestExtension: { stated: true, value: spelled(extension), cites: ref(1, "2") },
      term: { valid: { from: spelled(start), to: spelled(end) }, basis: [ref(1, "1"), ref(1, "2")] },
      extended: { valid: { from: spelled(start), to: spelled(extension) }, basis: [ref(1, "1"), ref(1, "2")] },
    });
    assert.deepEqual(value(await act(w, readContract, { contract: made })).period, answer.written);
  },

  // canon:zxbwkb — Validity is read only through the engine's one "valid at" read
  "as of a date the term reads in or out through valid at, and a bound not stated never reads as always": async (s) => {
    const w = await world(s);
    const { made } = await withTerms(w);
    const period = value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", at(1, "1")),
        end: day("2030-06-30", at(1, "2")),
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
    const { made } = await withTerms(w);
    value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", at(1, "1")),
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

  // canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
  "a stated bound must cite a clause held in the contract's own terms whose passage the caller may see": async (s) => {
    const w = await world(s);
    const hidden = captured(w, true);
    const { made } = await withTerms(w, hidden);
    const period = (cites: unknown) => ({
      contract: made,
      start: day("2025-07-01", cites),
      end: null,
      longestExtension: null,
    });
    refusedWith(await act(w, setPeriod, period(at(1, "4"))), "clause_unknown", "no clause at that path");
    refusedWith(await act(w, setPeriod, period(at(2, "1"))), "clause_unknown", "no such version");
    refusedWith(await act(w, setPeriod, period(at(1, "3")), w.ctx.bo), "clause_unknown", "a clause Bo may not see");
    value(await act(w, setPeriod, period(at(1, "3"))));
    const bare = await contract(w);
    refusedWith(
      await act(w, setPeriod, { ...period(at(1, "1")), contract: bare }),
      "clause_unknown",
      "no terms are held",
    );
  },

  // canon:76z2ny — An amendment to a contract's text is a new version of its instrument
  "a bound names the version of the clause it cites, so after an amendment it says which version states it": async (
    s,
  ) => {
    const w = await world(s);
    const { made } = await withTerms(w);
    const amendment = captured(w);
    value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", at(1, "1")),
        end: day("2030-06-30", at(1, "2")),
        longestExtension: null,
      }),
    );
    value(
      await act(w, holdTerms, {
        contract: made,
        citation: CITATION,
        text: [whole(amendment)],
        amendedBy: amendment,
        follows: 1,
      }),
    );
    const kept = value(await act(w, readContract, { contract: made })).period.end;
    assert.deepEqual(kept, { stated: true, value: day("2030-06-30", null).value, cites: ref(1, "2") });
    value(
      await act(w, holdClause, { contract: made, version: 2, path: "2", passage: page(amendment, 0), requires: [] }),
    );
    const moved = value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", at(1, "1")),
        end: day("2032-06-30", at(2, "2")),
        longestExtension: null,
      }),
    ).written;
    assert.deepEqual(moved.end, { stated: true, value: day("2032-06-30", null).value, cites: ref(2, "2") });
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a bound citing a clause the caller may not see is withheld, value and clause, and its validity form takes it as not stated":
    async (s) => {
      const w = await world(s);
      const hidden = captured(w, true);
      const { made } = await withTerms(w, hidden);
      const start = day("2025-07-01", at(1, "1"));
      const full = value(
        await act(w, setPeriod, { contract: made, start, end: day("2030-06-30", at(1, "3")), longestExtension: null }),
      ).written;
      const read = async (ctx = w.ctx.ann) => value(await act(w, readContract, { contract: made }, ctx));
      assert.deepEqual((await read()).period, full, "Ann sees it all");
      assert.deepEqual((await read()).grade, { scale: "capture", letter: "C" });
      const asBo = (await read(w.ctx.bo)).period;
      assert.deepEqual(asBo, {
        start: { stated: true, value: start.value, cites: ref(1, "1") },
        end: { stated: "withheld", removed: [] },
        longestExtension: { stated: false },
        term: { valid: { from: start.value, to: null }, basis: [ref(1, "1")] },
        extended: { valid: { from: start.value, to: null }, basis: [ref(1, "1")] },
      });
      const after = validAt(asBo.term as unknown as Validity, "2031-01-01T12:00:00Z");
      assert.ok(typeof after === "object" && "undetermined" in after, "a withheld end is never read");
      const listed = value(await act(w, contractsOfKind, { kind: null, after: null, limit: 10 }, w.ctx.bo)).items;
      assert.deepEqual(listed.find((one) => one.contract === made)?.period, asBo, "a page of records withholds it too");
    },

  "an end before the start, or an extension before the end, inverts the period": async (s) => {
    const w = await world(s);
    const { made } = await withTerms(w);
    const on = (value: string) => day(value, at(1, "1"));
    refusedWith(
      await act(w, setPeriod, {
        contract: made,
        start: on("2025-07-01"),
        end: on("2025-06-30"),
        longestExtension: null,
      }),
      "period_inverted",
    );
    refusedWith(
      await act(w, setPeriod, {
        contract: made,
        start: on("2025-07-01"),
        end: on("2030-06-30"),
        longestExtension: on("2029-01-01"),
      }),
      "period_inverted",
    );
    refusedWith(
      await act(w, setPeriod, {
        contract: made,
        start: on("2025-07-01"),
        end: null,
        longestExtension: on("2025-01-01"),
      }),
      "period_inverted",
    );
    value(
      await act(w, setPeriod, {
        contract: made,
        start: on("2025-07-01"),
        end: on("2025-07-01"),
        longestExtension: null,
      }),
    );
  },

  "a period is refused malformed bounds, a contract with no record, and an entity that is no contract": async (s) => {
    const w = await world(s);
    const { made, doc } = await withTerms(w);
    const base = { contract: made, start: null, end: null, longestExtension: null };
    const halifax = { value: "2025-07-01", precision: "day", zone: "America/Halifax" };
    for (const start of [
      { value: { value: "2025-02-30", precision: "day", zone: "America/Halifax" }, cites: at(1, "1") },
      { value: { value: "2025-07-01", precision: "week", zone: "America/Halifax" }, cites: at(1, "1") },
      { value: { value: "2025-07-01", precision: "day", zone: "Nowhere/Else" }, cites: at(1, "1") },
      { value: halifax },
      { value: "2025-07-01", cites: at(1, "1") },
      { value: halifax, cites: page(doc, 0) },
      { value: halifax, cites: at(0, "1") },
      { value: halifax, cites: at(1.5, "1") },
      { value: halifax, cites: at(1, " ") },
      { value: halifax, cites: { ...at(1, "1"), instrument: KEY } },
      "2025-07-01",
    ])
      refusedWith(await act(w, setPeriod, { ...base, start }), "arguments_malformed", JSON.stringify(start));
    refusedWith(await act(w, setPeriod, { ...base, extra: 1 }), "arguments_malformed");
    refusedWith(await act(w, setPeriod, { ...base, contract: 7 }), "arguments_malformed");
    refusedWith(await act(w, setPeriod, { ...base, contract: await entity(w) }), "record_absent");
    refusedWith(await act(w, setPeriod, { ...base, contract: await entity(w, "office", "Clerk") }), "not_a_contract");
  },
  // canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
  "the period is read synchronously as readContract gives it, with each caller's sight, or refused": async (s) => {
    const w = await world(s);
    const hidden = captured(w, true);
    const { made } = await withTerms(w, hidden);
    const full = value(
      await act(w, setPeriod, {
        contract: made,
        start: day("2025-07-01", at(1, "1")),
        end: day("2030-06-30", at(1, "3")),
        longestExtension: null,
      }),
    ).written;
    assert.deepEqual(value(periodOf(w.contracts, w.ctx.ann, made)), full);
    for (const ctx of [w.ctx.bo, w.ctx.assistant])
      assert.deepEqual(
        value(periodOf(w.contracts, ctx, made)),
        value(await act(w, readContract, { contract: made }, ctx)).period,
      );
    assert.deepEqual(value(periodOf(w.contracts, w.ctx.bo, made)).end, { stated: "withheld", removed: [] });
    refusedWith(periodOf(w.contracts, w.ctx.ann, 7), "not_a_contract");
    refusedWith(periodOf(w.contracts, w.ctx.ann, await entity(w, "office", "Clerk")), "not_a_contract");
    refusedWith(periodOf(w.contracts, w.ctx.ann, await entity(w, "contract", "Unrecorded")), "record_absent");
  },
});
