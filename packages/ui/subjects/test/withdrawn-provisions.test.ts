// The provisions of a rule that were entered wrongly: each can be withdrawn on the rule's page, which then tells who did and
// why, and offers it again as it was and as nothing else.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type ScreenView, type View } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { standard } from "../src/standard.ts";
import { BEGUN, type Memory, type Reads } from "../src/standard-page.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const at = (page: number) => ({ document: "INFO-1", extent: { kind: "pdf-page", page, ref: `page ${page + 1}` } });
const NORM = {
  ...{ id: "STD-1", kind: "ordinance", citation: "By-law 4", issuer: { name: "the city council" }, detail: null },
  ...{ held: { state: "text", text: [at(0)] }, instrument: { key: "4" }, passages: [], placeUndetermined: [] },
  copy: { declared: "official", saysOfItself: [], currentThrough: null },
  period: { start: { stated: false, removed: [] }, end: { stated: false, removed: [] } },
  ...{ removed: [], supersedes: null, corrects: null, supersededBy: null, reason: "held", notPublic: null },
};
const WHOM = {
  ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
  ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [], outsideRemoved: [] },
};
const portion = (id: string, path: string, page: number) => ({
  ...{ id, path, passage: at(page), requires: [at(page)], placeUndetermined: [], by: "ana", at: null },
});
const WITHDRAWN = { by: "bo", at: "2026-12-20T10:00:00.000Z", reason: "That is the next section's." };

/** The page of a rule with the provisions that stand and those withdrawn, and a day asked of one, where a reason is told. */
function pageOf(portions: readonly object[], withdrawnPortions?: readonly object[], reason?: object): View {
  const given = { norm: NORM, portions, forces: [], overrides: [], whom: WHOM, knownThrough: [] };
  const names = {
    entity: () => null,
    document: () => ({ name: "By-law 4", address: null }),
    event: () => null,
  };
  const readings = {
    read: yes({ given: withdrawnPortions === undefined ? given : { ...given, withdrawnPortions }, names }),
    ...(reason !== undefined && {
      inForce: yes({ given: { answer: "undetermined", reason, version: null }, more: {} }),
    }),
  };
  const day = reason === undefined ? {} : { day: "2024-05-01", path: "5" };
  return standard.draw({
    address: { subject: "STD-1", within: null, secret: null },
    ...{ beside: null, me: { member: "ana" }, readings, memory: { ...BEGUN, ...day } },
    ...{ remember: () => undefined, offers: () => true, go: () => undefined },
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse("2026-12-24T12:00:00.000Z"),
  } as unknown as ScreenView<Reads, Memory>);
}
/** What each act of an op in the page that a key names is given, by its key. */
function actsOf(view: View, op: { readonly name: string }): ReadonlyMap<string, unknown> {
  const found = new Map<string, unknown>();
  const look = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    const one = value as {
      readonly is?: string;
      readonly op?: string;
      readonly options?: { readonly key?: string; readonly args: (given: object) => unknown };
    };
    if (one.is !== "act") return Object.values(value).forEach(look);
    if (one.op === op.name && one.options?.key !== undefined)
      found.set(one.options.key, one.options.args({ typed: () => "", chosen: () => null, reason: "why" }));
  };
  look(view);
  return found;
}
const SAYS = "screen.standard.portions-withdrawn-says";

// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
test("each provision that stands can be withdrawn, and one that was is told apart and can be entered again as it was, once", () => {
  const [five, six] = [portion("NRF-5", "5", 1), portion("NRF-6", "6", 2)];
  const before = pageOf([five, six]);
  assert.deepEqual(
    [...actsOf(before, OPS.withdrawNormFact)],
    [
      ["NRF-5", { fact: "NRF-5", reason: "why" }],
      ["NRF-6", { fact: "NRF-6", reason: "why" }],
    ],
  );
  assert.equal(keysIn(before).includes("screen.standard.portion-withdraw-says"), true);
  assert.equal(keysIn(before).includes(SAYS), false);

  const gone = [five, portion("NRF-7", "5", 1)].map((one) => ({ ...one, withdrawn: WITHDRAWN }));
  const after = pageOf([six], gone);
  assert.deepEqual([...actsOf(after, OPS.withdrawNormFact).keys()], ["NRF-6"]);
  const again = { norm: "STD-1", path: "5", passage: at(1), requires: [at(1)] };
  assert.deepEqual([...actsOf(after, OPS.holdPortion)], [["again-NRF-7", again]]);
  for (const key of [SAYS, "screen.standard.portion-withdrawn-by"] as const)
    assert.ok(keysIn(after).includes(key), key);

  const back = pageOf([portion("NRF-8", "5", 1), six], gone);
  assert.deepEqual([...actsOf(back, OPS.holdPortion)], []);
  assert.ok(keysIn(back).includes(SAYS));
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
test("of a day asked of a provision that was withdrawn since, the page says that it was", () => {
  const view = pageOf([], [{ ...portion("NRF-5", "5", 1), withdrawn: WITHDRAWN }], { provisionWithdrawn: "5" });
  assert.ok(keysIn(view).includes("screen.standard.provision-withdrawn"));
});
