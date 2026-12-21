// A contract's terms: each held text a version of its instrument, each clause a portion, and a clause read by its
// reference.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ClauseRef, clauseAt, contractsOfKind, holdClause, holdTerms, readContract } from "../../contract.ts";
import {
  act,
  captured,
  contract,
  entity,
  jurisdiction,
  page,
  portEllery,
  refusedWith,
  region,
  value,
  whole,
  world,
} from "./support.ts";

const CITATION = "Port Ellery Contract No. 2025-031";
const KEY = "/eli/xx-port-ellery/port-ellery/contract/2025-031";

export const Cases = casesObject({
  // canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
  // canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
  "the first text held is version 1 of an instrument whose key is composed from the profiles and the citation": async (
    s,
  ) => {
    const w = await world(s);
    const made = await contract(w);
    const doc = captured(w);
    const answer = value(
      await act(w, holdTerms, {
        contract: made,
        citation: CITATION,
        text: [page(doc, 0), page(doc, 1)],
        amendedBy: null,
        follows: null,
      }),
    );
    assert.deepEqual(answer.written, { instrument: KEY, version: 1 });
    const read = value(await act(w, readContract, { contract: made }));
    assert.deepEqual(read.terms, {
      instrument: KEY,
      versions: [
        {
          version: 1,
          text: [page(doc, 0), page(doc, 1)],
          amendedBy: null,
          by: "ann",
          at: "2026-12-21T09:30:00.250Z",
          clauses: [],
        },
      ],
    });
  },

  // canon:76z2ny — An amendment to a contract's text is a new version of its instrument
  "an amendment is the next version of the same instrument, amended by a document and following the latest": async (
    s,
  ) => {
    const w = await world(s);
    const made = await contract(w);
    const [first, amendment] = [captured(w), captured(w)];
    value(
      await act(w, holdTerms, {
        contract: made,
        citation: CITATION,
        text: [whole(first)],
        amendedBy: null,
        follows: null,
      }),
    );
    w.clock.advance(60_000);
    const answer = value(
      await act(w, holdTerms, {
        contract: made,
        citation: "Port Ellery Contract No. 2026-001",
        text: [whole(amendment)],
        amendedBy: amendment,
        follows: 1,
      }),
    );
    assert.deepEqual(answer.written, { instrument: KEY, version: 2 }, "the key is the first version's");
    const versions = value(await act(w, readContract, { contract: made })).terms?.versions ?? [];
    assert.deepEqual(
      versions.map((v) => [v.version, v.amendedBy, v.at]),
      [
        [1, null, "2026-12-21T09:30:00.250Z"],
        [2, amendment, "2026-12-21T09:31:00.250Z"],
      ],
    );
  },

  "a version written against one no longer the latest is stale, and one following a version not held is unknown":
    async (s) => {
      const w = await world(s);
      const made = await contract(w);
      const doc = captured(w);
      const terms = (follows: number | null, amendedBy: string | null = doc) => ({
        contract: made,
        citation: CITATION,
        text: [whole(doc)],
        amendedBy,
        follows,
      });
      refusedWith(await act(w, holdTerms, terms(1, null)), "version_unknown");
      value(await act(w, holdTerms, terms(null, null)));
      refusedWith(await act(w, holdTerms, terms(null)), "version_stale");
      value(await act(w, holdTerms, terms(1)));
      refusedWith(await act(w, holdTerms, terms(1)), "version_stale");
      refusedWith(await act(w, holdTerms, terms(3)), "version_unknown");
      assert.equal(value(await act(w, readContract, { contract: made })).terms?.versions.length, 2);
    },

  "terms are refused malformed arguments, a contract with no record, and an entity that is no contract": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    const doc = captured(w);
    const base = { contract: made, citation: CITATION, text: [whole(doc)], amendedBy: null, follows: null };
    for (const bad of [
      { ...base, text: [] },
      { ...base, text: [{ document: doc }] },
      { ...base, text: [{ document: doc, extent: { kind: "web-region", ref: "x" } }] },
      { ...base, text: [{ document: doc, extent: { kind: "document", ref: " " } }] },
      { ...base, amendedBy: doc },
      { ...base, follows: 0 },
      { ...base, follows: 1.5 },
      { ...base, citation: null },
    ])
      refusedWith(await act(w, holdTerms, bad), "arguments_malformed", JSON.stringify(bad));
    value(await act(w, holdTerms, base));
    refusedWith(
      await act(w, holdTerms, { ...base, follows: 1 }),
      "arguments_malformed",
      "a later version is an amendment",
    );
    refusedWith(await act(w, holdTerms, { ...base, contract: await entity(w) }), "record_absent");
    refusedWith(await act(w, holdTerms, { ...base, contract: await entity(w, "fund", "F") }), "not_a_contract");
  },

  // canon:r3z84g — A contract's text is captured content, and its passages may be cited as legs
  "the text and the amending document must be captured documents the caller may see": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    const [doc, hidden] = [captured(w), captured(w, true)];
    const base = { contract: made, citation: CITATION, text: [whole(doc)], amendedBy: null, follows: null };
    refusedWith(await act(w, holdTerms, { ...base, text: [whole("DOC-2026-9999")] }), "passage_unknown");
    refusedWith(await act(w, holdTerms, { ...base, text: [whole(hidden)] }, w.ctx.bo), "passage_unknown");
    value(await act(w, holdTerms, base));
    refusedWith(
      await act(w, holdTerms, { ...base, amendedBy: hidden, follows: 1 }, w.ctx.bo),
      "passage_unknown",
      "an amending document Bo may not see",
    );
    value(await act(w, holdTerms, { ...base, text: [whole(hidden)], amendedBy: hidden, follows: 1 }));
  },

  "a citation no source of the profiles matches, or that states no number, leaves the key unresolved": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    const doc = captured(w);
    const base = { contract: made, text: [whole(doc)], amendedBy: null, follows: null };
    refusedWith(
      await act(w, holdTerms, { ...base, citation: "an agreement with the ferry company" }),
      "instrument_key_unresolved",
    );
    refusedWith(await act(w, holdTerms, { ...base, citation: "Contract No. 2025-031" }), "instrument_key_unresolved");
    assert.equal(value(await act(w, readContract, { contract: made })).terms, null, "nothing was written");
  },

  // canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
  "a citation of a body the profiles mark as publishing no contract numbers reads unpublished at source": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    const doc = captured(w);
    refusedWith(
      await act(w, holdTerms, {
        contract: made,
        citation: "the Ellery Water Board agreement for the Harbour Road main",
        text: [whole(doc)],
        amendedBy: null,
        follows: null,
      }),
      "unpublished_at_source",
    );
  },

  // canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
  "only a marked body's source with no number stated reads unpublished at source; any other reason stays unresolved":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const water = "the Ellery Water Board agreement for the Harbour Road main";
      const hold = async (citation: string) =>
        act(w, holdTerms, {
          contract: await contract(w),
          citation,
          text: [whole(doc)],
          amendedBy: null,
          follows: null,
        });
      /** The test profile, its Water Board source changed as given. */
      const withWater = (change: (source: Record<string, JsonValue>) => void) => {
        const profile = portEllery();
        const sources = profile.standard_sources as Record<string, JsonValue>[];
        const source = sources.find((one) => one.key === "water-board");
        if (source === undefined) assert.fail("the test profile has the Water Board source");
        change(source);
        w.current.jurisdiction = jurisdiction(profile);
      };
      refusedWith(await hold(water), "unpublished_at_source");
      withWater((source) => {
        delete source.publication;
      });
      refusedWith(await hold(water), "instrument_key_unresolved", "a source the profiles do not mark");
      withWater((source) => {
        source.publication = { published: true, basis: "TEST" };
      });
      refusedWith(await hold(water), "instrument_key_unresolved", "a source marked as publishing numbers");
      withWater((source) => {
        delete source.key;
      });
      refusedWith(await hold(water), "instrument_key_unresolved", "a marked source with no issuer segment");
    },

  // canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
  "the source is the first whose citation pattern matches, as found/passages composes a key": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const citation = "Ellery Water Board, Port Ellery Contract No. 2025-031";
    const hold = async () =>
      act(w, holdTerms, { contract: await contract(w), citation, text: [whole(doc)], amendedBy: null, follows: null });
    /** The test profile, its Water Board source matching any citation naming the board, placed first or last. */
    const order = (first: boolean) => {
      const profile = portEllery();
      const sources = profile.standard_sources as Record<string, JsonValue>[];
      const water = sources.pop();
      if (water === undefined) assert.fail("the test profile has the Water Board source");
      water.cite = { re: "\\bEllery\\s+Water\\s+Board\\b", flags: "i" };
      if (first) sources.unshift(water);
      else sources.push(water);
      w.current.jurisdiction = jurisdiction(profile);
    };
    order(false);
    assert.deepEqual(value(await hold()).written, { instrument: KEY, version: 1 });
    order(true);
    refusedWith(await hold(), "unpublished_at_source", "the board's source is the one the citation names first");
  },

  // canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
  "an instrument is the terms of one contract only": async (s) => {
    const w = await world(s);
    const [one, two] = [await contract(w), await contract(w)];
    const doc = captured(w);
    const terms = (made: string) => ({
      contract: made,
      citation: CITATION,
      text: [whole(doc)],
      amendedBy: null,
      follows: null,
    });
    value(await act(w, holdTerms, terms(one)));
    refusedWith(await act(w, holdTerms, terms(two)), "instrument_held");
  },

  // canon:awrcsv — A contract's clause is shaped like a norm's provision, and is never a norm
  // canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
  "a clause is a portion of a version, cited by the instrument's key, the version and its path, and read by that reference":
    async (s) => {
      const w = await world(s);
      const made = await contract(w);
      const doc = captured(w);
      value(
        await act(w, holdTerms, {
          contract: made,
          citation: CITATION,
          text: [page(doc, 3)],
          amendedBy: null,
          follows: null,
        }),
      );
      const answer = value(
        await act(w, holdClause, {
          contract: made,
          version: 1,
          path: " 4.2(a) ",
          passage: page(doc, 3),
          requires: [{ quoted: region(doc, 3) }],
        }),
      );
      const ref: ClauseRef = answer.written;
      assert.deepEqual(ref, { instrument: KEY, version: 1, path: "4.2(a)" });
      const clause = { path: "4.2(a)", passage: page(doc, 3), requires: [{ quoted: region(doc, 3) }] };
      assert.deepEqual(value(clauseAt(w.contracts, w.ctx.ann, ref)), { contract: made, clause });
      assert.deepEqual(value(await act(w, readContract, { contract: made })).terms?.versions[0]?.clauses, [clause]);
      refusedWith(clauseAt(w.contracts, w.ctx.ann, { ...ref, path: "4.3" as ClauseRef["path"] }), "clause_unknown");
      refusedWith(clauseAt(w.contracts, w.ctx.ann, { ...ref, version: 2 as ClauseRef["version"] }), "clause_unknown");
      refusedWith(
        clauseAt(w.contracts, w.ctx.ann, {
          ...ref,
          instrument: "/eli/xx-port-ellery/port-ellery/contract/1" as ClauseRef["instrument"],
        }),
        "clause_unknown",
      );
    },

  // canon:fgppdq — A portion's passage must be part of the norm's held text
  "a clause's passage and each requirement must lie in its version's text, its path once": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    const [doc, other] = [captured(w), captured(w)];
    value(
      await act(w, holdTerms, {
        contract: made,
        citation: CITATION,
        text: [page(doc, 3)],
        amendedBy: null,
        follows: null,
      }),
    );
    const clause = (path: string, passage: unknown, requires: unknown[] = []) => ({
      contract: made,
      version: 1,
      path,
      passage,
      requires,
    });
    refusedWith(await act(w, holdClause, clause("1", page(doc, 4))), "clause_not_in_text", "another page");
    refusedWith(await act(w, holdClause, clause("1", page(other, 3))), "clause_not_in_text", "another document");
    refusedWith(await act(w, holdClause, clause("1", whole(doc))), "clause_not_in_text", "wider than the text");
    refusedWith(
      await act(w, holdClause, clause("1", page(doc, 3), [{ quoted: page(doc, 5) }])),
      "clause_not_in_text",
      "a requirement",
    );
    value(await act(w, holdClause, clause("1", page(doc, 3))));
    refusedWith(await act(w, holdClause, clause(" 1", region(doc, 3))), "clause_held");
    refusedWith(await act(w, holdClause, { ...clause("2", page(doc, 3)), version: 2 }), "version_unknown");
    refusedWith(await act(w, holdClause, { ...clause("2", page(doc, 3)), version: 0 }), "version_unknown");
    refusedWith(await act(w, holdClause, clause(" ", page(doc, 3))), "arguments_malformed");
    refusedWith(await act(w, holdClause, clause("x".repeat(201), page(doc, 3))), "arguments_malformed");
    refusedWith(await act(w, holdClause, clause("2", { document: doc })), "arguments_malformed");
    refusedWith(
      await act(w, holdClause, clause("2", page(doc, 3), [page(doc, 3)])),
      "arguments_malformed",
      "a requirement is a quoted passage, `{ quoted }`, as found/passages' portion holds it",
    );
    refusedWith(
      await act(w, holdClause, clause("2", page(doc, 3), [{ quoted: page(doc, 3), note: "x" }])),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, holdClause, { ...clause("2", page(doc, 3)), contract: await contract(w) }),
      "version_unknown",
      "no terms held",
    );
    refusedWith(await act(w, holdClause, { ...clause("2", page(doc, 3)), contract: await entity(w) }), "record_absent");
    refusedWith(
      await act(w, holdClause, { ...clause("2", page(doc, 3)), contract: "ENT-2026-9999" }),
      "not_a_contract",
    );
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "text, clauses and requirements in a document the caller may not see are left out of what it reads": async (s) => {
    const w = await world(s);
    const made = await contract(w);
    const [doc, hidden] = [captured(w), captured(w, true)];
    value(
      await act(w, holdTerms, {
        contract: made,
        citation: CITATION,
        text: [whole(doc), whole(hidden)],
        amendedBy: null,
        follows: null,
      }),
    );
    value(
      await act(w, holdClause, {
        contract: made,
        version: 1,
        path: "1",
        passage: page(doc, 0),
        requires: [{ quoted: page(hidden, 0) }],
      }),
    );
    const first = value(
      await act(w, holdClause, { contract: made, version: 1, path: "1a", passage: page(doc, 1), requires: [] }),
    ).written;
    const ref = value(
      await act(w, holdClause, { contract: made, version: 1, path: "2", passage: page(hidden, 1), requires: [] }),
    ).written;
    const asBo = value(await act(w, readContract, { contract: made }, w.ctx.bo)).terms?.versions[0];
    assert.deepEqual(asBo?.text, [whole(doc)]);
    assert.deepEqual(asBo?.clauses, [
      { path: "1", passage: page(doc, 0), requires: [] },
      { path: "1a", passage: page(doc, 1), requires: [] },
    ]);
    assert.equal(value(await act(w, readContract, { contract: made })).terms?.versions[0]?.clauses.length, 3);
    refusedWith(clauseAt(w.contracts, w.ctx.bo, ref), "clause_unknown");
    assert.equal(value(clauseAt(w.contracts, w.ctx.ann, ref)).clause.path, "2");
    const one = { ...first, path: "1" as ClauseRef["path"] };
    assert.deepEqual(value(clauseAt(w.contracts, w.ctx.bo, one)).clause.requires, [], "a requirement Bo may not see");
    assert.deepEqual(value(clauseAt(w.contracts, w.ctx.ann, one)).clause.requires, [{ quoted: page(hidden, 0) }]);
    const listed = value(await act(w, contractsOfKind, { kind: null, after: null, limit: 10 }, w.ctx.bo)).items;
    assert.deepEqual(
      listed.find((record) => record.contract === made)?.terms?.versions[0],
      asBo,
      "a page of records leaves out the same",
    );
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a clause is held only over passages the caller may see, and a caller learns nothing of a clause it may not see":
    async (s) => {
      const w = await world(s);
      const made = await contract(w);
      const [doc, hidden] = [captured(w), captured(w, true)];
      value(
        await act(w, holdTerms, {
          contract: made,
          citation: CITATION,
          text: [whole(doc), whole(hidden)],
          amendedBy: null,
          follows: null,
        }),
      );
      const clause = (path: string, passage: unknown, requires: unknown[] = []) => ({
        contract: made,
        version: 1,
        path,
        passage,
        requires,
      });
      value(await act(w, holdClause, clause("9", page(hidden, 0))));
      refusedWith(await act(w, holdClause, clause("10", page(hidden, 2)), w.ctx.bo), "passage_unknown");
      refusedWith(
        await act(w, holdClause, clause("10", page(doc, 2), [{ quoted: page(hidden, 2) }]), w.ctx.bo),
        "passage_unknown",
        "a requirement Bo may not see",
      );
      refusedWith(
        await act(w, holdClause, clause("9", page(hidden, 1)), w.ctx.bo),
        "passage_unknown",
        "sight is judged before the path held",
      );
      refusedWith(await act(w, holdClause, clause("10", page("DOC-2026-9999", 0))), "passage_unknown");
      assert.equal(value(await act(w, readContract, { contract: made })).terms?.versions[0]?.clauses.length, 1);
    },
});
