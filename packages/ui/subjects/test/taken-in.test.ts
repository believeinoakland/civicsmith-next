// How much of a rule was adopted, imposed or taken in, as its page asks for it and shows it.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { standard } from "../src/standard.ts";
import { BEGUN, type Memory, type Reads } from "../src/standard-page.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const NAMES = {
  entity: () => ({ label: "the city", kind: "office" }),
  document: () => ({ name: "Ordinance 13700", address: null }),
  event: () => null,
};
const PASSAGE = { document: "INFO-1", extent: { kind: "pdf-page", page: 0, ref: "page 1" } };
const CODE = {
  ...{ id: "STD-1", kind: "standard", citation: "MHS 101", issuer: { name: "the institute" } },
  ...{ held: { state: "text", text: [PASSAGE] }, instrument: { key: "mhs/101" } },
  copy: { declared: "official", saysOfItself: [], currentThrough: null },
  period: { start: { stated: false, removed: [] }, end: { stated: false, removed: [] } },
  ...{ removed: [], supersedes: null, corrects: null, supersededBy: null, reason: "held", notPublic: null },
  detail: { designation: "MHS 101", edition: "2020", editionDate: null, access: "free", target: null },
  ...{ passages: [], placeUndetermined: [] },
};
const RECORDED = {
  ...{ cites: PASSAGE, by: "ana", at: "2026-10-05T10:00:00.000Z", reason: "seen" },
  ...{ placeUndetermined: [], withdrawn: null },
};
const WHOM = {
  ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
  ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [], outsideRemoved: [] },
};
const PORTION = { id: "NRF-3", path: "3", passage: PASSAGE, requires: [], placeUndetermined: [], by: null, at: null };

const drawn = (readings: object, memory: object = {}, subject: string | null = "STD-1") =>
  standard.draw({
    address: { subject, within: null, secret: null },
    ...{ beside: null, me: { member: "ana" }, readings, memory: { ...BEGUN, ...memory } },
    ...{ remember: () => undefined, offers: () => true, go: () => undefined },
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse("2026-12-24T12:00:00.000Z"),
  } as unknown as ScreenView<Reads, Memory>);
/** Another rule, whose page lists no provision. */
const UNLISTED = yes({ given: { portions: [] }, names: NAMES });
/** The page of the code, with chapter 3 held, whom it binds and what takes it in. */
const pageOf = (whom: object = {}, links: readonly object[] = [], memory: object = {}) =>
  drawn(
    {
      read: yes({
        given: {
          norm: CODE,
          portions: [PORTION],
          forces: [],
          overrides: [],
          whom: { ...WHOM, ...whom },
          knownThrough: [],
        },
        names: NAMES,
      }),
      referential: yes({ given: { items: links, next: null }, more: {} }),
      ...{ "parts-adopt": UNLISTED, "parts-impose": UNLISTED, "parts-relate": UNLISTED },
    },
    memory,
  );

type Args = (given: object) => unknown;
/** What the acts of an op in a view are given. */
function argsOf(view: unknown, op: string): readonly Args[] {
  if (typeof view !== "object" || view === null) return [];
  const at = view as { readonly is?: string; readonly op?: string; readonly options?: { readonly args: Args } };
  if (at.is === "act") return at.op === op && at.options !== undefined ? [at.options.args] : [];
  return Object.values(view).flatMap((one) => argsOf(one, op));
}
const only = (view: unknown, op: { readonly name: string }): Args => {
  const [args, ...more] = argsOf(view, op.name);
  assert.ok(args !== undefined && more.length === 0, op.name);
  return args;
};

const LAW = { words: "", chosen: { id: "STD-2", citation: "Harbor Act", kind: "statute", keepsText: false } };
const SOURCE = { words: "", chosen: { passage: PASSAGE, document: { name: "Minutes", address: null }, excerpt: null } };
const BODY = { words: "", chosen: { id: "ENT-2", label: "the city", kind: "office" } };
const FILLED = {
  adoptedBy: "rule",
  whom: { ...BEGUN.whom, impose: BODY },
  law: { ...BEGUN.law, adopt: LAW, impose: LAW, relate: LAW },
  source: { ...BEGUN.source, adopt: SOURCE, impose: SOURCE, relate: SOURCE },
};
const given = (takes: string | null) => ({
  typed: () => "2024-07-01",
  chosen: (name: string) => (name.includes("takes") ? takes : "by_reference"),
  reason: "why",
});

// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("how much was adopted, imposed or taken in is asked each time, and what is chosen is what is recorded", () => {
  const view = pageOf({}, [], FILLED);
  for (const op of [OPS.recordAdoption, OPS.recordImposition, OPS.incorporate]) {
    const args = only(view, op);
    assert.deepEqual(args(given(null)), { missing: "screen.standard.takes-needed" }, op.name);
    const takes = (chosen: string) => (args(given(chosen)) as { readonly takes: unknown }).takes;
    assert.deepEqual(takes("whole"), { whole: true });
    assert.deepEqual(takes("part 3"), { whole: false, path: "3" });
    assert.deepEqual(takes("untold"), { whole: false, path: null });
  }
  const keys = keysIn(view);
  for (const key of ["takes-adopted", "takes-law", "takes-whole", "takes-provision", "takes-untold"])
    assert.ok(keys.includes(`screen.standard.${key}` as never), key);
});

// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
test("how much of it each takes in is shown, and that somebody has to follow it is said of no more than that", () => {
  const link = (path: string | null, whole: boolean) => ({
    ...{ ...RECORDED, id: `NRF-${path}-${whole}`, kind: "law_incorporates", set: "referential", effective: null },
    ...{ from: { norm: "STD-2", path: null }, to: { norm: "STD-1", path }, detail: { edition: "2020", whole } },
    ...{ grade: { scale: "connection", letter: "B" }, proposal: null },
  });
  const told = (path: string | null, whole: boolean) => {
    const takes = whole ? { whole } : { whole, path };
    const imposition = {
      ...RECORDED,
      id: "NBF-2",
      body: "ENT-2",
      by: { norm: "STD-2", path: null },
      takes,
      author: "ana",
    };
    const says = ["takes-all", "takes-only", "takes-unknown"];
    const binds = ["taken-in-binds", "taken-in-binds-part", "taken-in-untold"];
    const shown = (view: unknown) => {
      const keys: readonly string[] = keysIn(view as never);
      return [...says, ...binds].filter((key) => keys.includes(`screen.standard.${key}`));
    };
    return [shown(pageOf({ impositions: [imposition] })), shown(pageOf({}, [link(path, whole)]))];
  };
  assert.deepEqual(told(null, true), [["takes-all"], ["takes-all", "taken-in-binds"]]);
  assert.deepEqual(told("3", false), [["takes-only"], ["takes-only", "taken-in-binds-part"]]);
  assert.deepEqual(told(null, false), [["takes-unknown"], ["takes-unknown", "taken-in-untold"]]);
});

// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
test("whoever takes up a proposed imposition says how much of the rule it makes binding", () => {
  const by = { norm: "STD-2", path: null };
  const proposal = { imposition: { norm: "STD-1", body: "ENT-2", by, cites: PASSAGE, why: "" } };
  const items = [{ id: "p1", proposal, by: "ana", machine: false, placeUndetermined: [] }];
  const none = { items: [], next: null, removed: [] };
  const readings = {
    list: yes({ given: none, names: NAMES }),
    projects: yes([]),
    proposals: yes({ given: { ...none, items }, more: { "STD-1": yes(CODE) } }),
  };
  assert.deepEqual(argsOf(drawn(readings, {}, null), OPS.acceptNormsProposal.name), []);
  const args = only(drawn(readings, { proposal: "p1" }, null), OPS.acceptNormsProposal);
  assert.deepEqual(args(given(null)), { missing: "screen.standard.takes-needed" });
  assert.deepEqual(args(given("whole")), {
    ...{ proposal: "p1", taken: { uptake: "as_proposed" }, declaration: { takes: { whole: true } }, reason: "why" },
  });
});
