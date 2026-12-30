// The code each of standards' validators refuses with, which the core carries as `detail_refused`'s detail: pure
// judgments, run in plain Node. The workerd cases show the same refusals through the core's acts.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { AdoptionJudged, DeclarationJudged } from "@civicsmith/substrate-norms";
import {
  AMENDMENTS_MAX,
  judgeAdoption,
  judgeForce,
  judgeIncorporation,
  judgeStandard,
  keptInTeam,
} from "../src/detail.ts";
import type { StandardsState } from "../src/state.ts";

const ctx = {} as CallContext;
const page = (document: string, n: number) =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;
const TEXT = [
  { document: "DOC-2026-0001", extent: { kind: "document", ref: "the whole document" } },
] as unknown as CitedPassage[];
const ON = page("DOC-2026-0001", 0);
const OFF = page("DOC-2026-0002", 0);
const FIGURE = { value: "48", sign: "+", precision: "exact" };

const declared = (detail: unknown, text: readonly CitedPassage[] = TEXT): DeclarationJudged =>
  ({
    kind: "standard",
    citation: "MHS 101",
    held: text.length === 0 ? "cited" : "text",
    text,
    citedBy: null,
    issuer: { name: "MHSI" },
    detail,
  }) as DeclarationJudged;

const good = { designation: "MHS 101", edition: "2020", editionDate: null, access: "free", target: null };
const target = {
  metric: { words: "response time", cites: ON },
  threshold: { comparator: "at_most", figure: FIGURE, cites: ON },
  period: { words: "each year", cites: ON },
  definition: { stated: false },
};
const codeOf = (outcome: { ok: boolean; code?: string }) => (outcome.ok ? "held" : outcome.code);

// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
test("a standard's detail is refused with the code naming its fault", () => {
  const cases: [unknown, string][] = [
    [good, "held"],
    [{ ...good, target }, "held"],
    [{ ...good, editionDate: { date: "2020-01-01", cites: ON } }, "held"],
    ["MHS 101", "detail_malformed"],
    [{ ...good, family: "MHS" }, "detail_malformed"],
    [null, "designation_malformed"],
    [{ ...good, designation: " " }, "designation_malformed"],
    [{ ...good, designation: "x".repeat(201) }, "designation_malformed"],
    [{ ...good, edition: undefined }, "edition_missing"],
    [{ ...good, edition: "" }, "edition_missing"],
    [{ ...good, edition: "x".repeat(51) }, "edition_missing"],
    [{ ...good, editionDate: { date: "2020-02-30", cites: ON } }, "edition_date_malformed"],
    [{ ...good, editionDate: { date: "2020-01-01", cites: OFF } }, "edition_date_malformed"],
    [{ ...good, editionDate: { date: "2020-01-01" } }, "edition_date_malformed"],
    [{ ...good, access: "members_only" }, "access_unknown"],
    [{ ...good, target: { ...target, definition: { cites: OFF } } }, "target_malformed"],
    [{ ...good, target: { ...target, threshold: { ...target.threshold, comparator: "within" } } }, "target_malformed"],
    [
      { ...good, target: { ...target, threshold: { ...target.threshold, figure: { value: "x" } } } },
      "target_malformed",
    ],
  ];
  for (const [detail, code] of cases)
    assert.equal(codeOf(judgeStandard(ctx, declared(detail))), code, JSON.stringify(detail));
  assert.equal(
    codeOf(judgeStandard(ctx, declared({ ...good, target }, []))),
    "target_malformed",
    "no text, no passage",
  );
});

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
test("a standard's text is kept inside the team when its access is reading room or paywalled, and nobody knows where it isn't recorded", () => {
  assert.deepEqual(
    ["free", "reading_room", "paywalled", null].map((access) => keptInTeam({ ...good, access })),
    [false, true, true, null],
  );
  assert.equal(keptInTeam(null), false);
});

// canon:9qgwr6 — A clause's force is requires, recommends or allows, read from the text and cited
test("a clause's force is requires, recommends or allows, and carries no detail", () => {
  const judged = (force: string, detail: unknown = null) =>
    codeOf(judgeForce(ctx, { kind: "standard", force: force as never, provision: ON, detail: detail as never }));
  assert.deepEqual(
    ["requires", "recommends", "allows", "mandatory", "discretionary"].map((force) => judged(force)),
    ["held", "held", "held", "force_not_a_clause_force", "force_not_a_clause_force"],
  );
  assert.equal(judged("requires", { holder: "x" }), "detail_malformed");
});

// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
test("an incorporation names the standard's own edition, or is refused", () => {
  const judged = (detail: unknown) =>
    judgeIncorporation(ctx, { to: { detail: good as never }, detail: detail as never });
  assert.deepEqual(judged({ edition: " 2020 ", whole: false }), { ok: true, value: { edition: "2020", whole: false } });
  const cases: [unknown, string][] = [
    [null, "incorporation_without_edition"],
    [{}, "incorporation_without_edition"],
    [{ edition: "  " }, "incorporation_without_edition"],
    [{ edition: 2020 }, "incorporation_without_edition"],
    [{ edition: "2018" }, "edition_mismatched"],
    [{ edition: "2020", whole: true, effective: "x" }, "detail_malformed"],
    [{ edition: "2020" }, "detail_malformed"],
    [{ edition: "2020", whole: "yes" }, "detail_malformed"],
  ];
  for (const [detail, code] of cases) assert.equal(codeOf(judged(detail)), code, JSON.stringify(detail));
});

// canon:4w31cw — An adoption records who adopted which edition, by what act, from when, with which local amendments, and in which mode
// canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
test("an adoption is refused with the code naming its fault", () => {
  const state = {} as StandardsState;
  const byNorm: AdoptionJudged["act"] = { norm: "STD-2026-b2c3d4e5f6a7b8c9" as never, kind: "ordinance" };
  const byEvent = (eventKind: string, concerns: string[]): AdoptionJudged["act"] =>
    ({ event: "EVT-2026-0001", eventKind, concerns }) as never;
  const judged = (detail: unknown, act: AdoptionJudged["act"] = byNorm) =>
    codeOf(
      judgeAdoption(state, ctx, { adopted: { kind: "standard", detail: good as never }, act, detail: detail as never }),
    );
  const fine = { edition: "2020", localAmendments: [], mode: "by_reference" };
  const cases: [unknown, AdoptionJudged["act"], string][] = [
    [fine, byNorm, "held"],
    [fine, byEvent("signing", ["body"]), "held"],
    [fine, byEvent("signing", ["contract"]), "signing_not_adoption"],
    [{ ...fine, edition: "2018" }, byNorm, "edition_mismatched"],
    [{ ...fine, edition: "" }, byNorm, "edition_missing"],
    [null, byNorm, "edition_missing"],
    [[fine], byNorm, "detail_malformed"],
    [{ ...fine, family: "x" }, byNorm, "detail_malformed"],
    [{ ...fine, localAmendments: "§ 3" }, byNorm, "detail_malformed"],
    [{ ...fine, mode: "by_osmosis" }, byNorm, "mode_unknown"],
    [{ ...fine, localAmendments: ["§ 3"] }, byEvent("vote", []), "amendment_not_in_act"],
    [{ ...fine, localAmendments: [""] }, byNorm, "amendment_not_in_act"],
    [{ ...fine, localAmendments: Array.from({ length: AMENDMENTS_MAX + 1 }, () => "§ 3") }, byNorm, "detail_malformed"],
  ];
  for (const [detail, act, code] of cases)
    assert.equal(judged(detail, act), code, `${JSON.stringify(detail)} ${JSON.stringify(act)}`);
});
