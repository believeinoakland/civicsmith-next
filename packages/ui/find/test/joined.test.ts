// Declared steps on Explore connections, each joined to the passages attached to it. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn, type Reading, type ScreenView, type View } from "@civicsmith/ui-shell";
import { explore } from "../src/explore.ts";
import { joinedWalk, keyOf, type Stated, weigh, wordOf } from "../src/explore-joined.ts";
import type { Hop, Path, StepStated, Walked } from "../src/explore-kinds.ts";
import type { Memory, Named, Reads } from "../src/explore-seen.ts";
import { OPS } from "../src/ops.ts";
import { placeOf } from "../src/parts.ts";

/** An id, a name or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const AT = "2026-10-04T16:12:00.000Z";
const WAITING = { is: "waiting" } as const;
const UNREAD = { is: "refused", refusal: { code: "failed" }, op: null } as const;
const read = <T>(value: T): Reading<T> => ({ is: "read", value });

const graded = (letter: "B" | "C" | "D"): Hop["presented"] => ({
  presented: "graded",
  grade: { scale: "connection", letter },
  ends: null,
});
const hop = (id: string, leaves: string, reaches: string, over: Partial<Hop> = {}): Hop => ({
  id: as(id),
  owner: as("@civicsmith/substrate-organisations"),
  kind: as("line_part_of"),
  leaves: as(leaves),
  reaches: as(reaches),
  forward: true,
  cites: [as("INFO-9")],
  presented: graded("B"),
  undetermined: false,
  derivation: null,
  ...over,
});
/** A step that a member declared, and a source of one, each as a walk gives it. */
const declared = (id: string, leaves = "ENT-1", reaches = "ENT-2"): Hop =>
  hop(id, leaves, reaches, {
    owner: as("@civicsmith/substrate-entities"),
    kind: as("member_of"),
    cites: [],
    presented: { presented: "declared", letter: "D" },
  });
const sourced = (n: number, leaves = "ENT-1", reaches = "ENT-2"): Hop =>
  hop(`tie-${n}`, leaves, reaches, {
    owner: as("@civicsmith/substrate-ties"),
    kind: as("step_source"),
    cites: [as(`INFO-${n}`)],
    presented: graded("C"),
    undetermined: true,
  });

/** A passage of `INFO-n` that a member attached, as it is told. */
const source = (n: number, member = "ann"): StepStated["sources"][number] => ({
  id: as(`tie-${n}`),
  kind: "step_source",
  nature: "referential",
  from: as("ENT-1"),
  to: as("ENT-2"),
  assertedBy: { by: "member", member: as(member) },
  grade: { scale: "connection", letter: "C" },
  through: null,
  ends: null,
  references: { from: null, to: null },
  basis: null,
  cites: [{ document: as(`INFO-${n}`), extent: { kind: "pdf-page", ref: "page 3", page: 2 } }],
  inferred: false,
  derivation: null,
  judgment: null,
  at: as(AT),
});
const stated = (relation: string, kind: StepStated["kind"], ...sources: StepStated["sources"]): StepStated => ({
  relation: as(relation),
  kind,
  sources,
  more: false,
});

/** What a walk between the two ends found, each chain by its hops, with what came of asking for the sources. */
const walked = (chains: readonly (readonly Hop[])[], told: Reading<Stated>): Named<Walked> => ({
  given: {
    paths: chains.map(weigh),
    reached: true,
    level: null,
    hubs: [],
    truncated: null,
    atDepth: [],
    visited: 3,
    at: as(AT),
    depth: 8,
    removed: [],
  },
  each: [told],
});
const told = (...steps: readonly StepStated[]): Reading<Stated> => read({ steps });

type Readings = ScreenView<Reads, Memory>["readings"];
const NOTHING_YET: Readings = {
  start: WAITING,
  around: WAITING,
  between: WAITING,
  shorter: WAITING,
  stated: WAITING,
  sums: WAITING,
  looked: WAITING,
  checked: WAITING,
  cited: WAITING,
};
/** Explore connections from `ENT-1`, as Ana sees it. */
function drawn(readings: Partial<Readings>, memory: Partial<Memory> = {}) {
  const view = explore.draw({
    address: { subject: "ENT-1", within: null, secret: null },
    beside: null,
    me: {
      member: as("ana"),
      active: true,
      administrator: false,
      founder: false,
      capabilities: [],
      expertise: [],
      cover: null,
    },
    readings: { ...NOTHING_YET, ...readings },
    memory: { ...explore.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => Date.parse(AT),
  });
  const keys: readonly string[] = keysIn(view);
  return {
    view,
    says: (key: string) => keys.includes(key),
    times: (key: string) => keys.filter((k) => k === key).length,
  };
}
const TO = { id: "ENT-2", name: "Dray and Sons", place: null };
const chainsTo = (walk: Named<Walked>, memory: Partial<Memory> = {}) =>
  drawn({ between: read(walk) }, { to: TO, ...memory });

/** What the acts of an op in a view are given. */
type Args = (given: { readonly reason: string }) => unknown;
function argsOf(view: unknown, op: string): readonly Args[] {
  if (typeof view !== "object" || view === null) return [];
  const at = view as { readonly is?: string; readonly op?: string; readonly options?: { readonly args: Args } };
  if (at.is === "act") return at.op === op && at.options !== undefined ? [at.options.args] : [];
  return Object.values(view).flatMap((one) => argsOf(one, op));
}
const sentBy = (view: View, op: { readonly name: string }) =>
  argsOf(view, op.name).map((args) => args({ reason: "Misread." }));

const weighed = ({ grade, lead, undetermined, ...path }: Path) => [
  keyOf(path),
  grade === null ? null : grade.letter,
  lead,
  undetermined,
];
const MEMBER_OF = codeWord("entities", "member_of");

// canon:77x9wk — The member attaches a source to a declared step to make it evidence
test("a declared step and the passage attached to it are one chain, graded C and told as a member's reading", () => {
  const walk = walked([[sourced(1)], [declared("REL-1")]], told(stated("REL-1", "member_of", source(1))));
  assert.deepEqual(joinedWalk(walk).paths.map(weighed), [["REL-1", "C", false, false]]);
  const { says, times } = chainsTo(walk);
  // The one chain stands as the most direct, and among every one.
  assert.equal(times("screen.explore.steps"), 2);
  assert.ok(says(MEMBER_OF) && says("screen.explore.stated"));
  assert.ok(!says("screen.explore.lead") && !says("screen.explore.declared") && !says("screen.explore.day-untold"));
});

// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
test("each passage attached is told with its member, who alone is offered to take it back", () => {
  const told2 = told(stated("REL-1", "member_of", source(1, "ann"), source(2, "ana")));
  const walk = walked([[sourced(1)], [sourced(2)], [declared("REL-1")]], told2);
  const { paths } = joinedWalk(walk);
  const [path] = paths;
  assert.ok(path !== undefined && paths.length === 1);
  const { view, times } = chainsTo(walk, { opened: { at: "found REL-1", path } });
  assert.equal(times("screen.explore.stated-by"), 2);
  assert.deepEqual(sentBy(view, OPS.withdrawStepSource), [{ connection: "tie-2", reason: "Misread." }]);
});

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
test("a step is joined wherever it stands, also where the walk holds its source alone", () => {
  const middle = [hop("line-5", "ENT-1", "ENT-5"), sourced(9, "ENT-5", "ENT-6"), hop("line-6", "ENT-6", "ENT-2")];
  const lead = [declared("REL-1", "ENT-1", "ENT-3"), declared("REL-2", "ENT-3", "ENT-2")];
  const walk = walked(
    [lead, middle],
    told(stated("REL-1", "member_of", source(1)), stated("REL-9", "proxy_for", source(9))),
  );
  const { paths } = joinedWalk(walk);
  assert.deepEqual(paths.map(weighed), [
    ["REL-1 REL-2", "D", true, false],
    ["line-5 REL-9 line-6", "C", false, false],
  ]);
  const step = paths[1]?.hops[1];
  assert.equal(step && wordOf(step), codeWord("entities", "proxy_for"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a source of what no longer stands says so, and a step whose sources couldn't be read is called no lead", () => {
  const alone = chainsTo(walked([[sourced(1)]], told(stated("REL-1", null, source(1)))));
  assert.ok(alone.says("screen.explore.stated-alone"));
  assert.ok(!alone.says("screen.explore.stated") && !alone.says("screen.explore.attach"));
  const unread = chainsTo(walked([[declared("REL-1")]], UNREAD));
  assert.ok(unread.says("screen.explore.stated-unread") && unread.says("screen.explore.attach"));
  assert.ok(!unread.says("screen.explore.lead") && !unread.says("screen.explore.declared"));
  const none = chainsTo(walked([[declared("REL-1")]], told()));
  assert.ok(none.says("screen.explore.declared") && none.says("screen.explore.lead"));
  assert.ok(!none.says("screen.explore.stated-unread"));
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("a step becomes evidence where its source was not among the kinds followed, and can be given another", () => {
  const weak = hop("line-1", "ENT-1", "ENT-2", { presented: graded("D") });
  const walk = walked([[weak], [declared("REL-1")]], told(stated("REL-1", "member_of", source(1))));
  assert.deepEqual(joinedWalk(walk).paths.map(keyOf), ["REL-1", "line-1"]);
  const place = { kind: "pdf-page", ref: "page 1", page: 0 };
  const { view } = chainsTo(walk, { sourcing: "found REL-1", passage: { id: "INFO-7", name: "Minutes", place } });
  assert.deepEqual(sentBy(view, OPS.attachStepSource), [
    { relation: "REL-1", entity: "ENT-1", passage: { document: "INFO-7", extent: place } },
  ]);
});

test("the chain a member built is joined as its own sources are read", () => {
  const memory = { trail: ["ENT-1", "ENT-2"], steps: { "ENT-2": [declared("REL-1")] } };
  const built = drawn({ stated: told(stated("REL-1", "member_of", source(1))) }, memory);
  assert.ok(built.says("screen.explore.stated") && !built.says("screen.explore.lead"));
  const bare = drawn({ stated: told() }, memory);
  assert.ok(bare.says("screen.explore.declared") && bare.says("screen.explore.lead"));
  // Built of a step that the walk gave by its source alone: what was declared stays once that source is taken back.
  const walk = walked([[sourced(1)]], told(stated("REL-1", "member_of", source(1))));
  const steps = { "ENT-2": joinedWalk(walk).paths[0]?.hops ?? [] };
  const after = drawn({ stated: told() }, { trail: ["ENT-1", "ENT-2"], steps });
  assert.ok(after.says(MEMBER_OF) && after.says("screen.explore.declared") && after.says("screen.explore.lead"));
  const gone = drawn({ stated: told(stated("REL-1", null, source(1))) }, { trail: ["ENT-1", "ENT-2"], steps });
  assert.ok(gone.says("screen.explore.stated-alone") && !gone.says("screen.explore.attach"));
});

test("cells of a file with no sheets are said without the readers' own name for its table", () => {
  const cells = (sheet: string) => placeOf({ kind: "sheet-range", ref: `${sheet}!A1:C3`, sheet, range: "A1:C3" });
  assert.deepEqual(keysIn(cells("csv")), ["screen.document.cells"]);
  assert.ok(JSON.stringify(cells("Budget")).includes("Budget!A1:C3"));
});
