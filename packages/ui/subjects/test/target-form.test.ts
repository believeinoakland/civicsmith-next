// A target entered with its rule, and told on the rule's page: what is sent for it, that none is lost in silence where the
// entry replaced has one, and that a member is asked to read a limit only where it can't be told. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { OPS } from "../src/ops.ts";
import { standard } from "../src/standard.ts";
import type { Memory } from "../src/standard-page.ts";
import { shown } from "./shown.ts";

const yes = (value: unknown) => ({ is: "read", value });
const at = (page: number, document = "INFO-1") => ({
  document,
  extent: { kind: "pdf-page", page, ref: `page ${page + 1}` },
});
const found = (passage: object) => ({
  words: "",
  chosen: { passage, document: { name: "Pledge", address: null }, excerpt: null },
});
const NAMES = { entity: () => null, document: () => ({ name: "Pledge", address: null }), event: () => null };
const TARGET = {
  metric: { words: "requests answered", cites: at(0) },
  threshold: {
    comparator: "at_least",
    figure: { value: "90", sign: "+", precision: "exact", unit: "percent" },
    cites: at(1),
  },
  period: { words: "each year", cites: at(0) },
  definition: { stated: false },
};
const TYPED: Readonly<Record<string, string>> = {
  ...{ citation: "Pledge 4", issuer: "the council", designation: "P-4", edition: "2026" },
  ...{ metric: "requests answered", period: "each year", limit: "90", unit: "percent" },
};
const GIVEN = {
  typed: (name: string) => TYPED[name.split("-")[1] ?? ""] ?? "",
  chosen: (name: string) => (name.includes("copy") ? "official" : name.includes("access") ? "free" : null),
  reason: "why",
};

/** What the form of a rule sends, with what is chosen in it. */
function sends(kind: string, over: object = {}, sources: object = {}, replaced: object | null = null) {
  const { of } = shown(
    standard,
    null,
    {
      list: yes({ given: { items: [], next: null }, names: NAMES }),
      proposals: yes({ given: { items: [], next: null }, more: {} }),
      projects: yes([]),
    },
    {
      ...{ kind, held: "text", aims: "yes", limitIs: "at_least", defined: "no", ...over },
      law: { ...standard.memory.law, supersedes: { words: "", chosen: replaced } },
      source: {
        ...standard.memory.source,
        ...{ declare: found(at(0)), metric: found(at(0)), limit: found(at(1)), ...sources },
      },
    } as Partial<Memory>,
  );
  const [entering] = of(OPS.declareNorm);
  return entering?.args(GIVEN) as { readonly missing?: string; readonly detail?: { readonly target: unknown } };
}

// canon:mfmh17 — Declaring a norm, and entering one cited or not found
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
test("a rule is entered with its target, and one that replaces an entry with a target isn't sent until it is said whether it has one", () => {
  assert.deepEqual(sends("policy").detail, { family: null, forceSource: null, owner: null, target: TARGET });
  assert.deepEqual(sends("standard").detail?.target, TARGET);
  assert.equal(sends("policy", { aims: "no" }).detail, null);
  assert.equal(sends("policy", { aims: "" }).detail, null);
  const replaced = { id: "STD-2", citation: "Pledge 3", kind: "policy", keepsText: false, target: TARGET };
  assert.equal(sends("policy", { aims: "" }, {}, replaced).missing, "screen.standard.target-needed");
  assert.equal(sends("policy", { aims: "no" }, {}, replaced).detail, null);
  assert.equal(sends("policy", { defined: "" }).missing, "screen.standard.target-part-needed");
  assert.equal(
    sends("policy", {}, { limit: found(at(1, "INFO-2")) }).missing,
    "screen.standard.target-elsewhere",
    "the rule's text was chosen anew since",
  );
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a rule's page asks a member to read its limit only where that can't be told and nobody has, and tells who did", () => {
  const draws = (targetInText: boolean | null, limitReads: readonly object[] = []) => {
    const norm = {
      ...{ id: "STD-1", kind: "policy", citation: "Pledge 4", issuer: { name: "the council" }, targetInText },
      ...{ held: { state: "text", text: [at(0)] }, instrument: { key: "4" }, passages: [], placeUndetermined: [] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: { stated: false, removed: [] }, end: { stated: false, removed: [] } },
      ...{ removed: [], supersedes: null, corrects: null, supersededBy: null, reason: "held", notPublic: null },
      detail: { family: null, forceSource: null, owner: null, target: TARGET },
    };
    const whom = {
      ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
      ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [] },
      ...{ reliancesRemoved: [], outsideRemoved: [] },
    };
    const given = { norm, portions: [], forces: [], overrides: [], whom, knownThrough: [], limitReads };
    const { of, says } = shown(standard, "STD-1", { read: yes({ given, names: NAMES }) });
    const keys = ["limit-untold", "limit-entered", "limit-read-by", "limit-read-back"] as const;
    return [of(OPS.confirmLimit).length, ...keys.map((key) => says(`screen.standard.${key}`))];
  };
  const read = { id: "NRF-1", norm: "STD-1", by: "ana", at: "2026-12-20T10:00:00.000Z", reason: "I see it." };
  const back = { by: "bo", at: "2026-12-21T10:00:00.000Z", reason: "I don't." };
  assert.deepEqual(draws(true), [0, 0, 0, 0, 0]);
  assert.deepEqual(draws(false), [0, 0, 1, 0, 0]);
  assert.deepEqual(draws(null), [1, 1, 0, 0, 0]);
  assert.deepEqual(draws(null, [{ ...read, withdrawn: null }]), [0, 1, 0, 1, 0]);
  assert.deepEqual(draws(null, [{ ...read, withdrawn: back }]), [1, 1, 0, 1, 1]);
});
