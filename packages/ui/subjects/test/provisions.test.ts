// The provisions of a rule on its page: entering one; which provision of a rule does something to another, and what of the
// other it is done to; and what overrides a provision.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type ScreenView, type View } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { standard } from "../src/standard.ts";
import { BEGUN, type Memory, type Reads } from "../src/standard-page.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const NAMES = {
  entity: () => ({ label: "the city", kind: "office" }),
  document: () => ({ name: "Ordinance 13700", address: null }),
  event: () => null,
};
const at = (page: number, document = "INFO-1") => ({
  document,
  extent: { kind: "pdf-page", page, ref: `page ${page + 1}` },
});
const rule = (id: string, kind: string, more: object = {}) => ({
  ...{ id, kind, citation: id, issuer: { name: "the city council" }, detail: null },
  ...{ held: { state: "text", text: [at(0), at(1)] }, instrument: { key: id } },
  copy: { declared: "official", saysOfItself: [], currentThrough: null },
  period: { start: { stated: false, removed: [] }, end: { stated: false, removed: [] } },
  ...{ removed: [], supersedes: null, corrects: null, supersededBy: null, reason: "held", notPublic: null },
  ...{ passages: [], placeUndetermined: [], ...more },
});
const portion = (path: string, passage: object) => ({
  ...{ id: `NRF-${path}`, path, passage, requires: [], placeUndetermined: [], by: null, at: null },
});
const WHOM = {
  ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
  ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [], outsideRemoved: [] },
};
const [OWN, OTHER] = [at(1), at(7, "INFO-2")];

/** The page of a rule of a kind that lists provision 9, every other rule chosen listing provision 5(a). */
const pageOf = (kind: string, memory: object = {}, given: object = {}, others: readonly object[] | null = null) => {
  const parts = yes({ given: { portions: others ?? [portion("5(a)", OTHER)] }, names: NAMES });
  const detail = kind === "standard" ? { detail: { designation: "D1", edition: "2020", access: "free" } } : {};
  const readings = {
    read: yes({
      given: {
        ...{ norm: rule("STD-1", kind, detail), portions: [portion("9", OWN)], forces: [], overrides: [] },
        ...{ whom: WHOM, knownThrough: [], ...given },
      },
      names: NAMES,
    }),
    referential: yes({ given: { items: [], next: null }, more: {} }),
    ends: yes({ given: { items: [], more: false, next: null }, names: NAMES }),
    ...{ "parts-adopt": parts, "parts-impose": parts, "parts-relate": parts, "parts-override": parts },
  };
  return standard.draw({
    address: { subject: "STD-1", within: null, secret: null },
    ...{ beside: null, me: { member: "ana" }, readings, memory: { ...BEGUN, ...memory } },
    ...{ remember: () => undefined, offers: () => true, go: () => undefined },
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse("2026-12-24T12:00:00.000Z"),
  } as unknown as ScreenView<Reads, Memory>);
};
type Args = (given: object) => Record<string, unknown>;
/** What the one act of an op in the page is given, once the member chose and typed as told by the fields' names. */
function argsOf(view: View, op: { readonly name: string }, chosen: Record<string, string>, typed = "2024-07-01") {
  const found: Args[] = [];
  const look = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    const one = value as { readonly is?: string; readonly op?: string; readonly options?: { readonly args: Args } };
    if (one.is === "act") {
      if (one.op === op.name && one.options !== undefined) found.push(one.options.args);
    } else Object.values(value).forEach(look);
  };
  look(view);
  const [args, ...more] = found;
  assert.ok(args !== undefined && more.length === 0, op.name);
  return args({
    typed: () => typed,
    chosen: (name: string) => Object.entries(chosen).find(([part]) => name.includes(part))?.[1] ?? null,
    reason: "why",
  });
}
const says = (view: View, ...parts: readonly string[]): readonly string[] => {
  const keys: readonly string[] = keysIn(view);
  return parts.filter((part) => keys.includes(`screen.standard.${part}`));
};
const missing = (part: string) => ({ missing: `screen.standard.${part}` });

const LAW = { words: "", chosen: { id: "STD-2", citation: "Harbor Act", kind: "statute", keepsText: false } };
const FOUND = at(3);
const SOURCE = { words: "", chosen: { passage: FOUND, document: { name: "Minutes", address: null }, excerpt: null } };
const BODY = { words: "", chosen: { id: "ENT-2", label: "the city", kind: "office" } };
/** Every other rule, body and passage chosen, and these provisions. */
const filled = (part: object, more: object = {}) => ({
  ...{ part: { ...BEGUN.part, ...part }, adoptedBy: "rule" },
  whom: { ...BEGUN.whom, impose: BODY },
  law: { ...BEGUN.law, adopt: LAW, impose: LAW, relate: LAW, override: LAW },
  source: { ...BEGUN.source, adopt: SOURCE, impose: SOURCE, relate: SOURCE, portion: SOURCE },
  ...more,
});

// canon:xhmky6 — Portion, of an instrument
// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a provision is entered by its number and its passage, looked for in the rule's own text, and whether that says what has to be done", () => {
  const view = pageOf("ordinance", filled({}));
  const entered = (requires: string | null, path = " 5(a) ") =>
    argsOf(view, OPS.holdPortion, requires === null ? {} : { requires }, path);
  assert.deepEqual(entered("yes"), { norm: "STD-1", path: "5(a)", passage: FOUND, requires: [FOUND] });
  assert.deepEqual(entered("no").requires, []);
  assert.deepEqual(entered(null), missing("portion-requires-needed"));
  assert.deepEqual(entered("yes", " "), missing("portion-path-needed"));
  const empty = pageOf("ordinance", {}, { portions: [] });
  assert.deepEqual(says(empty, "provisions-none", "portion-says"), ["provisions-none", "portion-says"]);
  const cited = pageOf(
    "ordinance",
    {},
    { portions: [], norm: rule("STD-1", "ordinance", { held: { state: "cited", citedBy: OWN } }) },
  );
  assert.deepEqual(says(cited, "provisions-none", "portion-says"), []);

  const asked = standard.asks(
    { subject: "STD-1", within: null, secret: null } as never,
    { ...BEGUN, within: ["INFO-1"], source: { ...BEGUN.source, portion: { words: "berth", chosen: null } } },
    { member: "ana" } as never,
    null as never,
    (() => 0) as never,
  );
  const looked = JSON.stringify(asked["source-portion"]);
  // Places in its text alone: the whole document is never offered for a part of it.
  for (const part of ['"within":{"in":"documents","documents":["INFO-1"]}', '"lanes":["passages"]'])
    assert.ok(looked.includes(part), part);
});

// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
// canon:8ghvb1 — Undetermined is a first-class answer
test("a law says which provision of it does something, and to what of the other: a part that can't be named is never recorded as the whole", () => {
  const relates = (part: object, role = "repeals") =>
    argsOf(pageOf("ordinance", filled(part)), OPS.relateLaw, { role });
  assert.deepEqual(relates({ own: "part 9", relate: "part 5(a)" }), {
    ...{ role: "repeals", from: { norm: "STD-1", path: "9" }, to: { norm: "STD-2", path: "5(a)" } },
    ...{ cites: OWN, effective: { date: "2024-07-01" }, reason: "why" },
  });
  const whole = relates({ own: "whole", relate: "whole" });
  assert.deepEqual(
    [whole.from, whole.to, whole.cites],
    [{ norm: "STD-1", path: null }, { norm: "STD-2", path: null }, FOUND],
  );
  assert.deepEqual(relates({ own: "untold", relate: "part 5(a)" }).from, { norm: "STD-1", path: null });
  assert.deepEqual(relates({ own: "part 9" }), missing("part-needed-to"));
  assert.deepEqual(relates({ own: "part 9", relate: "untold" }), missing("part-first"));
  assert.deepEqual(relates({ relate: "whole" }), missing("part-needed"));
  // One that the rule no longer lists is none.
  assert.deepEqual(relates({ own: "part 8", relate: "whole" }), missing("part-needed"));
  for (const role of ["renumbers", "recodifies"])
    assert.deepEqual(relates({ own: "untold", relate: "part 5(a)" }, role), missing("part-new-place"));
  const told = pageOf("ordinance", filled({ relate: "untold" }));
  assert.deepEqual(says(told, "part-enter-first", "part-its-passage"), ["part-enter-first"]);
  // The one chosen is shown with its passage, by which a member sees whether it is the one meant.
  const named = pageOf("ordinance", filled({ relate: "part 5(a)" }));
  assert.deepEqual(says(named, "part-enter-first", "part-its-passage"), ["part-its-passage"]);

  const carried = argsOf(pageOf("policy", filled({ own: "part 9", relate: "part 5(a)" })), OPS.recordImplements, {});
  assert.deepEqual(carried, {
    ...{
      policy: { norm: "STD-1", path: "9" },
      implemented: { norm: "STD-2", path: "5(a)" },
      cites: OWN,
      reason: "why",
    },
  });
});

// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
test("the section that adopts, imposes or takes in is recorded with its own passage; where none is told, the passage found is, and the page says so", () => {
  const picked = { adopt: "part 5(a)", impose: "part 5(a)", relate: "part 5(a)" };
  const untold = { adopt: "untold", impose: "untold", relate: "untold" };
  const chosen = { takes: "whole", mode: "voluntary" };
  const sent = (part: object, others: readonly object[] | null = null) => {
    const view = pageOf("standard", filled(part), {}, others);
    return [
      [OPS.recordAdoption, "act"] as const,
      [OPS.recordImposition, "by"] as const,
      [OPS.incorporate, "law"] as const,
    ].map(([op, end]) => {
      const args = argsOf(view, op, chosen);
      return "missing" in args ? args : [args[end], args.cites];
    });
  };
  const all = (one: unknown) => [one, one, one];
  assert.deepEqual(sent(picked), all([{ norm: "STD-2", path: "5(a)" }, OTHER]));
  assert.deepEqual(sent(untold), all([{ norm: "STD-2", path: null }, FOUND]));
  assert.deepEqual(sent({}), all(missing("part-needed")));
  assert.deepEqual(sent({}, []), all([{ norm: "STD-2", path: null }, FOUND]));
  assert.deepEqual(says(pageOf("standard", filled({}), {}, []), "part-none"), ["part-none"]);

  const imposed = (path: string | null) =>
    pageOf(
      "standard",
      {},
      {
        whom: {
          ...WHOM,
          impositions: [
            {
              ...{ id: "NBF-1", body: "ENT-2", by: { norm: "STD-2", path }, takes: { whole: true }, cites: OTHER },
              ...{
                author: "ana",
                at: "2026-10-05T10:00:00.000Z",
                reason: "seen",
                placeUndetermined: [],
                withdrawn: null,
              },
            },
          ],
        },
      },
    );
  assert.deepEqual(
    [imposed(null), imposed("5(a)")].map((view) => says(view, "part-unsaid")),
    [["part-unsaid"], []],
  );
});

// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
test("an override names both provisions and what ends it, and stands on the page of the policy that is overridden, where it can be withdrawn", () => {
  const records = (part: string, until: string, chosen: Record<string, string> = { target: "9" }) =>
    argsOf(
      pageOf("policy", filled({ override: part }, { until, whom: { ...BEGUN.whom, override: BODY } })),
      OPS.recordOverride,
      chosen,
    );
  assert.deepEqual(records("part 5(a)", "version"), {
    ...{ by: { norm: "STD-2", path: "5(a)" }, target: { norm: "STD-1", path: "9" } },
    ...{ until: { revision: true }, cites: OTHER, reason: "why" },
  });
  assert.deepEqual(records("part 5(a)", "event", { target: "9", "event-ENT-2": "EVT-1" }).until, { event: "EVT-1" });
  assert.deepEqual(records("part 5(a)", "event"), missing("until-event-needed"));
  assert.deepEqual(records("part 5(a)", ""), missing("until-needed"));
  assert.deepEqual(records("untold", "version"), missing("part-first"));
  const unlisted = pageOf("policy", filled({ override: "untold" }));
  assert.deepEqual(says(unlisted, "override-enter-first", "part-enter-first"), ["override-enter-first"]);
  assert.deepEqual(records("part 5(a)", "version", {}), missing("override-target-needed"));

  const held = {
    ...{ id: "NRF-7", by: { norm: "STD-2", path: "5(a)" }, target: { norm: "STD-1", path: "9" } },
    ...{ until: { revision: true }, cites: OTHER, author: "ana", at: "2026-10-05T10:00:00.000Z", reason: "seen" },
    ...{ placeUndetermined: [], withdrawn: null },
  };
  const view = pageOf("policy", {}, { overrides: [held] });
  assert.deepEqual(says(view, "overridden-by", "until-version-is", "overrides-none"), [
    "overridden-by",
    "until-version-is",
  ]);
  // Each provision can be withdrawn too, so the override's own is looked for where none is listed.
  const alone = pageOf("policy", {}, { overrides: [held], portions: [] });
  assert.deepEqual(argsOf(alone, OPS.withdrawNormFact, {}), { fact: "NRF-7", reason: "why" });
  assert.deepEqual(says(pageOf("ordinance"), "overrides", "record-override"), []);
  assert.deepEqual(says(pageOf("policy", {}, { portions: [] }), "override-no-part"), ["override-no-part"]);
});
