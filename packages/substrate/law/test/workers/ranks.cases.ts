// Rank among kinds of law: each law's level and rank as the active profiles state them, side by side, never which
// governs.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ranks } from "../../contract.ts";
import { act, jurisdiction, norm, portEllery, refusedWith, value, world } from "./support.ts";

type Entry = { source: string; kind: string; level?: string; sector?: string; basis?: unknown };
type RankEntry = { kind: string; level: string; rank: number; basis: unknown };

/** The test profile with its bylaws' source changed as given, and its law ranks as given. */
function ellery(change: (entry: Entry) => void, id?: string, ranks?: (held: RankEntry[]) => RankEntry[]) {
  const profile = portEllery() as unknown as { id: string; standard_sources: Entry[]; law_ranks: RankEntry[] };
  for (const entry of profile.standard_sources) if (entry.source === "Port Ellery Bylaws") change(entry);
  if (id !== undefined) profile.id = id;
  if (ranks !== undefined) profile.law_ranks = ranks(profile.law_ranks);
  return profile as never;
}

export const Cases = casesObject({
  // canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
  // canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
  "each law's level and the rank the profiles give its kind there, with the rank's basis, in the order asked": async (
    s,
  ) => {
    const w = await world(s);
    const bylaw = await norm(w);
    const statute = await norm(w, { kind: "statute", citation: "Marlow Gen. Stat. 4-1" });
    const read = value(await act(w, ranks, { norms: [statute.id, bylaw.id] }));
    assert.deepEqual(read, [
      { norm: statute.id, undetermined: "no_source_matches" },
      { norm: bylaw.id, level: "city", rank: 2, basis: "TEST" },
    ]);
    w.setJurisdiction(
      jurisdiction(
        ellery(
          () => undefined,
          undefined,
          (held) => held.map((one) => (one.kind === "ordinance" ? { ...one, rank: 4, basis: "TEST" } : one)),
        ),
      ),
    );
    assert.deepEqual(
      value(await act(w, ranks, { norms: [statute.id, bylaw.id] }))[1],
      { norm: bylaw.id, level: "city", rank: 4, basis: "TEST" },
      "the rank is the law ranks' fact, read afresh",
    );
  },

  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "a level the profiles do not state is undetermined, and a level is read afresh from the profiles": async (s) => {
    const w = await world(s);
    const bylaw = await norm(w);
    const other = await norm(w, { citation: "P.E.B.L. § 13" });
    // A source of a kind that is not levelled may state none; a law matching it is kept as declared.
    w.setJurisdiction(
      jurisdiction(
        ellery((entry) => {
          entry.kind = "policy";
          delete entry.level;
          entry.sector = "government";
        }),
      ),
    );
    assert.deepEqual(value(await act(w, ranks, { norms: [bylaw.id, other.id] })), [
      { norm: bylaw.id, undetermined: "level_unstated" },
      { norm: other.id, undetermined: "level_unstated" },
    ]);
    w.setJurisdiction(jurisdiction(ellery((entry) => void (entry.level = "county"))));
    assert.deepEqual(
      value(await act(w, ranks, { norms: [bylaw.id, other.id] }))[0],
      { norm: bylaw.id, undetermined: "rank_unstated" },
      "no rank stated for its kind at the level read afresh",
    );
    w.setJurisdiction(
      jurisdiction(
        ellery(
          (entry) => void (entry.level = "county"),
          undefined,
          (held) => [...held, { kind: "ordinance", level: "county", rank: 3, basis: "TEST" }],
        ),
      ),
    );
    assert.deepEqual(
      value(await act(w, ranks, { norms: [bylaw.id, other.id] }))[0],
      { norm: bylaw.id, level: "county", rank: 3, basis: "TEST" },
      "read afresh from the profiles active now",
    );
  },

  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  "profiles that disagree on the level withhold it": async (s) => {
    const w = await world(s);
    w.setJurisdiction(
      jurisdiction(
        portEllery(),
        ellery((entry) => void (entry.level = "county"), "test-port-ellery-b"),
      ),
    );
    const bylaw = await norm(w);
    const other = await norm(w, { citation: "P.E.B.L. § 13" });
    assert.deepEqual(value(await act(w, ranks, { norms: [bylaw.id, other.id] }))[0], {
      norm: bylaw.id,
      undetermined: "profiles_withheld",
    });
  },

  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  "profiles that disagree on the rank withhold it": async (s) => {
    const w = await world(s);
    w.setJurisdiction(
      jurisdiction(
        portEllery(),
        ellery(
          () => undefined,
          "test-port-ellery-b",
          (held) => held.map((one) => (one.kind === "ordinance" ? { ...one, rank: 5 } : one)),
        ),
      ),
    );
    const bylaw = await norm(w);
    const other = await norm(w, { citation: "P.E.B.L. § 13" });
    assert.deepEqual(value(await act(w, ranks, { norms: [bylaw.id, other.id] }))[0], {
      norm: bylaw.id,
      undetermined: "profiles_withheld",
    });
  },

  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  // canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
  "with no profile active there is no rank, whatever was active when the law was declared": async (s) => {
    const w = await world(s);
    const matched = await norm(w);
    w.setJurisdiction(jurisdiction());
    const a = await norm(w, { citation: "P.E.B.L. § 13" });
    assert.deepEqual(value(await act(w, ranks, { norms: [matched.id, a.id] })), [
      { norm: matched.id, undetermined: "no_profile_active" },
      { norm: a.id, undetermined: "no_profile_active" },
    ]);
    w.setJurisdiction(jurisdiction(portEllery()));
    assert.deepEqual(
      value(await act(w, ranks, { norms: [matched.id, a.id] }))[1],
      { norm: a.id, level: "city", rank: 2, basis: "TEST" },
      "a law declared with no profile active is ranked once one is",
    );
  },

  "fewer than two or more than 200 laws, an unknown norm and a norm not a law are refused": async (s) => {
    const w = await world(s);
    const bylaw = await norm(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    refusedWith(await act(w, ranks, { norms: [bylaw.id] }), "arguments_malformed");
    refusedWith(await act(w, ranks, { norms: [bylaw.id, 7] }), "arguments_malformed");
    refusedWith(await act(w, ranks, { norms: [bylaw.id, "STD-2026-9999"] }), "norm_unknown");
    refusedWith(await act(w, ranks, { norms: [bylaw.id, policy.id] }), "not_a_law");
    refusedWith(await act(w, ranks, { norms: Array.from({ length: 201 }, () => bylaw.id) }), "arguments_malformed");
    refusedWith(
      await act(w, ranks, { norms: [bylaw.id, bylaw.id], constructor: 1 }),
      "arguments_malformed",
      "a key an object inherits is not an argument",
    );
  },
});
