// What guides' ops refuse as no arguments of theirs, whoever calls.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { dryRun, type Nature, type Op } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { ask, procedure, reading, refusedWith, route, type World, world } from "./support.ts";

async function malformed<A, T extends JsonValue, Codes extends string, N extends Nature>(
  w: World,
  op: Op<A, T, Codes, N>,
  bad: readonly unknown[],
  code = "arguments_malformed",
): Promise<void> {
  for (const args of [null, [], {}, "x"]) refusedWith(await ask(w, "ann", op, args as A), "arguments_malformed");
  for (const args of bad) {
    const label = JSON.stringify(args)?.slice(0, 200);
    refusedWith(await ask(w, "ann", op, args as A), code, label);
    if (!op.description.dryRun) continue;
    const foreseen = await dryRun(w.user, w.ctx.ann, op, args as A);
    assert.deepEqual(foreseen.ok ? foreseen.value : foreseen.code, [{ code }], label);
  }
}

const BODIES: readonly unknown[] = [
  null,
  "text",
  { ...reading(), purpose: "both" },
  { ...reading(), title: "Minutes" },
  { ...reading(), document: { by: "recognized", name: "x" } },
  { ...reading(), document: { by: "guessed", key: "policy" } },
  { ...reading(), items: null },
  { ...reading(), items: [null] },
  { ...reading(), items: [{ label: "a", lookFor: "b" }] },
  { ...reading(), items: [{ label: "a", lookFor: "b", where: 3 }] },
  { ...reading(), items: [{ label: "a", lookFor: "b", where: null, grade: "A" }] },
  { ...procedure(), action: null },
  { ...procedure(), items: [{ ...route(), after: "denied" }] },
  { ...procedure(), items: [{ ...route(), after: [1] }] },
  { ...procedure(), items: [{ ...route(), rank: 1 }] },
  { ...procedure(), items: [{ route: "a", expect: null, after: [] }] },
];
const LIMITS = [0, 201, 1.5, "1", null];

export const Cases = casesObject({
  "a guide's text that is not of its type is refused wherever one is given": async (state) => {
    const w = await world(state);
    await malformed(
      w,
      C.checkGuide,
      BODIES.map((body) => ({ body })),
    );
    await malformed(w, C.writeGuide, [
      ...BODIES.map((body) => ({ body, basedOn: null, draft: null })),
      { body: reading(), draft: null },
      { body: reading(), basedOn: 1, draft: null },
      { body: reading(), basedOn: { profile: "a", action: "b", digest: "c" }, draft: null },
      { body: reading(), basedOn: null, draft: null, title: "x" },
    ]);
    await malformed(w, C.proposeGuide, [
      ...BODIES.map((body) => ({ request: null, proposal: { body, basedOn: null } })),
      { proposal: { body: reading(), basedOn: null } },
      { request: "mine", proposal: { body: reading(), basedOn: null } },
      { request: null, proposal: { body: reading() } },
    ]);
  },

  "a mark of a machine's draft that is left out or is none is refused": async (state) => {
    const w = await world(state);
    const args = { body: reading(), basedOn: null };
    const bad = [args, { ...args, draft: "x" }, { ...args, draft: { draft: "x", edited: true } }];
    await malformed(w, C.writeGuide, bad, "draft_mark_malformed");
  },

  "an act's or a read's arguments that are not of their types are refused": async (state) => {
    const w = await world(state);
    const guide = "GUD-2026-0001";
    const proposal = `proposal-${"0".repeat(32)}`;
    await malformed(w, C.adoptGuide, [{ guide: 1 }, { guide, reason: "x" }]);
    await malformed(w, C.reviewGuide, [{ guide }, { guide, words: null }]);
    await malformed(w, C.withdrawGuide, [{ guide }, { guide, reason: null }]);
    await malformed(w, C.retireGuide, [{ guide }, { guide, reason: 7 }]);
    await malformed(w, C.shareGuide, [{ guide, for: "everyone", reason: "x" }]);
    await malformed(w, C.takeInGuide, [{ file: null }]);
    await malformed(w, C.acceptGuideProposal, [
      { proposal: "x", taken: { uptake: "as_proposed" } },
      { proposal, taken: { uptake: "edited" } },
    ]);
    await malformed(w, C.setAsideGuideProposal, [{ proposal }, { proposal, reason: " " }]);
    const ground = { ground: "confidential" };
    await malformed(w, C.expungeGuideWords, [
      { item: { guide } },
      { item: {}, ground },
      { item: { guide, review: 0 }, ground },
      { item: { guide, act: 1.5 }, ground },
      { item: { guide, act: 1, review: 1 }, ground },
      { item: { guide, proposal }, ground },
      { item: { guide }, ground: { ground: "embarrassing" } },
      { item: { guide }, ground: { ground: "confidential", order: "RG26-1" } },
      { item: { guide }, ground: { ground: "court_order" } },
      { item: { guide }, ground: { ground: "lawful_demand", demand: "letter 4" } },
    ]);
    await malformed(w, C.readGuide, [{ guide: null }]);
    const minutes = { by: "recognized", key: "meeting_minutes" };
    await malformed(w, C.guidesInForce, [
      { documents: [], own: true },
      { documents: new Array(21).fill(minutes), own: true },
      { documents: ["meeting_minutes"], own: true },
      { documents: [minutes] },
    ]);
    refusedWith(await ask(w, "ann", C.readGuide, { guide }), "guide_unknown");
    const asked = { documents: new Array(20).fill(minutes), own: true };
    assert.equal((await ask(w, "ann", C.guidesInForce, asked)).ok, true);
    await malformed(w, C.openGuideProposals, [
      ...LIMITS.map((limit) => ({ request: null, after: null, limit })),
      { request: null, after: "x", limit: 1 },
    ]);
    const all = { purpose: null, document: null, action: null, state: null, after: null };
    await malformed(w, C.listGuides, [
      ...LIMITS.map((limit) => ({ ...all, limit })),
      { ...all, limit: 1, state: "draft" },
      { ...all, limit: 1, purpose: "both" },
      { ...all, limit: 1, document: "policy" },
    ]);
    const pages = LIMITS.map((limit) => ({ guide, after: null, limit }));
    await malformed(w, C.guideReviews, pages);
    await malformed(w, C.guideHistory, pages);
    await malformed(
      w,
      C.procedureGuides,
      LIMITS.map((limit) => ({ action: "other", own: true, after: null, limit })),
    );
  },
});
