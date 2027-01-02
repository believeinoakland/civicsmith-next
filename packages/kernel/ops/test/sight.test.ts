// The projects that a sight's caller only reads: what admission takes and refuses of them, what opens by them, and a
// narrower sight of the same caller; and whose AI a run's is.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  admitCaller,
  createOps,
  joinedOf,
  type ResolvedCaller,
  type RunId,
  registerClassResolver,
  registerSightProducer,
  type Sight,
  sightWithin,
} from "../contract.ts";
import { actor, id, type ProducerCode, type ResolverCode, resolve, testClock, value } from "./support.ts";

const [MINE, OPEN, OTHER, KEPT] = [
  id("PRJ-2026-0001"),
  id("PRJ-2026-0002"),
  id("PRJ-2026-0003"),
  id("PRJ-2026-0004"),
] as const;
const PLAIN = { skeleton: [], administers: false } as const;

const admitted = async (sight: Sight) => {
  const ops = createOps<ResolverCode, ProducerCode>(testClock());
  value(registerClassResolver(ops, resolve));
  value(registerSightProducer(ops, () => ({ ok: true, value: sight })));
  return value(await admitCaller(ops, "session-ann")).sight;
};

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
test("a sight carries the projects that its caller only reads, frozen and beside what is kept away, and none where it is given none", async () => {
  const readsOnly = [OPEN];
  const sight = await admitted({ projects: [MINE, OPEN], ...PLAIN, keptAway: [KEPT], readsOnly });
  assert.deepEqual(sight, { projects: [MINE, OPEN], ...PLAIN, keptAway: [KEPT], readsOnly: [OPEN] });
  assert.ok(Object.isFrozen(sight.readsOnly));
  assert.ok(!Object.isFrozen(readsOnly), "a copy, and not the producer's own list");
  assert.deepEqual(await admitted({ projects: [MINE], ...PLAIN, readsOnly: [] }), { projects: [MINE], ...PLAIN });
  assert.deepEqual(await admitted({ projects: "all", ...PLAIN, readsOnly: [] }), { projects: "all", ...PLAIN });
});

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
test("a sight that only reads a project which it doesn't see, or one of every project, is a defect and throws", async () => {
  for (const sight of [
    { projects: [MINE], ...PLAIN, readsOnly: [OPEN] },
    { projects: [MINE], skeleton: [OPEN], administers: false, readsOnly: [OPEN] },
    { projects: "all", ...PLAIN, readsOnly: [OPEN] },
  ] as const)
    await assert.rejects(admitted(sight), TypeError, JSON.stringify(sight));
});

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("the projects joined are those seen without those only read, and the very list where none is only read", () => {
  const projects = [MINE, OPEN, OTHER];
  assert.deepEqual(joinedOf({ projects, ...PLAIN, readsOnly: [OPEN] }), [MINE, OTHER]);
  assert.deepEqual(joinedOf({ projects, ...PLAIN, readsOnly: projects }), []);
  assert.equal(joinedOf({ projects, ...PLAIN }), projects);
  assert.equal(joinedOf({ projects, ...PLAIN, readsOnly: [] }), projects);
  assert.equal(joinedOf({ projects: "all", ...PLAIN }), "all");
});

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
test("a sight within some projects holds no more than it held, and says still what is only read and what is kept away", () => {
  const sight: Sight = {
    projects: [MINE, OPEN],
    skeleton: [OTHER],
    administers: true,
    keptAway: [KEPT],
    readsOnly: [OPEN],
  };
  assert.deepEqual(sightWithin(sight, [OPEN, OTHER, KEPT]), {
    projects: [OPEN],
    ...PLAIN,
    keptAway: [KEPT],
    readsOnly: [OPEN],
  });
  assert.deepEqual(sightWithin(sight, [MINE]), { projects: [MINE], ...PLAIN, keptAway: [KEPT] });
  assert.deepEqual(sightWithin({ projects: [MINE, OPEN], ...PLAIN }, []), { projects: [], ...PLAIN });
  assert.deepEqual(sightWithin({ projects: "all", ...PLAIN }, [OTHER, MINE]), { projects: [OTHER, MINE], ...PLAIN });
});

// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
test("a run's context says whose AI its is where the resolver does, and nothing of it where it doesn't", async () => {
  const run = { id: "r-1" as RunId, context: { kind: "project", item: MINE } } as const;
  const runOf = async (given: ResolvedCaller["run"]) => {
    const ops = createOps<ResolverCode, ProducerCode>(testClock());
    const caller = { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null } as const;
    value(registerClassResolver(ops, async () => ({ ok: true, value: { ...caller, ...(given && { run: given }) } })));
    value(registerSightProducer(ops, () => ({ ok: true, value: { projects: [MINE], ...PLAIN } })));
    return value(await admitCaller(ops, "ai-ann")).run;
  };
  assert.deepEqual(await runOf({ ...run, of: "project" }), { ...run, of: "project" });
  assert.deepEqual(await runOf(run), run);
});
