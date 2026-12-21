// Rank among kinds of law: each law's level as the active profiles state it, side by side, never which governs.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ranks } from "../../contract.ts";
import { act, jurisdiction, norm, portEllery, refusedWith, value, world } from "./support.ts";

type Entry = { source: string; kind: string; level?: string; sector?: string; basis?: unknown };

/** The test profile with its bylaws' source changed as given. */
function ellery(change: (entry: Entry) => void, id?: string) {
  const profile = portEllery() as unknown as { id: string; standard_sources: Entry[] };
  for (const entry of profile.standard_sources) if (entry.source === "Port Ellery Bylaws") change(entry);
  if (id !== undefined) profile.id = id;
  return profile as never;
}

export const Cases = casesObject({
  // canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
  // canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
  "each law's level as its matched source states it, with the basis, side by side and in the order asked": async (
    s,
  ) => {
    const w = await world(s);
    const bylaw = await norm(w);
    const statute = await norm(w, { kind: "statute", citation: "Marlow Gen. Stat. 4-1" });
    const read = value(await act(w, ranks, { norms: [statute.id, bylaw.id] }));
    assert.deepEqual(read, [
      { norm: statute.id, undetermined: "no_source_matches" },
      { norm: bylaw.id, level: "city", basis: "TEST" },
    ]);
    assert.ok(
      read.every((one) => !("governs" in one)),
      "it never says which governs",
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
      { norm: bylaw.id, level: "county", basis: "TEST" },
      "read afresh from the profiles active now",
    );
  },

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

  "a law declared with no profile active has no rank": async (s) => {
    const w = await world(s);
    w.setJurisdiction(jurisdiction());
    const a = await norm(w);
    const b = await norm(w, { citation: "P.E.B.L. § 13" });
    assert.deepEqual(value(await act(w, ranks, { norms: [a.id, b.id] })), [
      { norm: a.id, undetermined: "no_profile_active" },
      { norm: b.id, undetermined: "no_profile_active" },
    ]);
  },

  "fewer than two laws, an unknown norm and a norm not a law are refused": async (s) => {
    const w = await world(s);
    const bylaw = await norm(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    refusedWith(await act(w, ranks, { norms: [bylaw.id] }), "arguments_malformed");
    refusedWith(await act(w, ranks, { norms: [bylaw.id, 7] }), "arguments_malformed");
    refusedWith(await act(w, ranks, { norms: [bylaw.id, "STD-2026-9999"] }), "norm_unknown");
    refusedWith(await act(w, ranks, { norms: [bylaw.id, policy.id] }), "not_a_law");
  },
});
