// Registering the seam, and making a call's context from a presented credential.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  admitCaller,
  admitPackageCaller,
  bindOpsPackage,
  createOps,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
} from "../contract.ts";
import {
  actor,
  bind,
  id,
  type ProducerCode,
  pkg,
  produce,
  type ResolverCode,
  readyOps,
  refusedWith,
  resolve,
  testClock,
  value,
} from "./support.ts";

test("one resolver and one producer are registered; a second of either is refused", () => {
  const ops = createOps<ResolverCode, ProducerCode>(testClock());
  value(registerClassResolver(ops, resolve));
  refusedWith(registerClassResolver(ops, resolve), "resolver_registered");
  value(registerSightProducer(ops, produce));
  refusedWith(registerSightProducer(ops, produce), "producer_registered");
});

test("until both the resolver and the producer are registered every caller is refused, and neither is asked", async () => {
  const asked: string[] = [];
  const ops = createOps<ResolverCode, ProducerCode>(testClock());
  refusedWith(await admitCaller(ops, "session-ann"), "admission_unready");
  value(
    registerClassResolver(ops, async (presented) => {
      asked.push("resolver");
      return resolve(presented);
    }),
  );
  refusedWith(await admitCaller(ops, "session-ann"), "admission_unready");
  refusedWith(await admitCaller(ops, undefined), "admission_unready");
  assert.deepEqual(asked, []);
  const other = createOps<ResolverCode, ProducerCode>(testClock());
  value(registerSightProducer(other, produce));
  refusedWith(await admitCaller(other, "session-ann"), "admission_unready");
  value(registerSightProducer(ops, produce));
  value(await admitCaller(ops, "session-ann"));
  assert.deepEqual(asked, ["resolver"]);
});

// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
test("a context carries the caller the resolver names, its class and session, and the sight the producer gives", async () => {
  const { ops } = readyOps();
  const ctx = value(await admitCaller(ops, "session-ann"));
  assert.deepEqual(
    { caller: ctx.caller, class: ctx.class, session: ctx.session, sight: ctx.sight },
    {
      caller: "ann",
      class: "interface",
      session: "s-1",
      sight: { projects: [id("PRJ-2026-0001")], skeleton: [id("PRJ-2026-0002")], administers: false },
    },
  );
  assert.ok(Object.isFrozen(ctx) && Object.isFrozen(ctx.sight) && Object.isFrozen(ctx.sight.skeleton));
});

// canon:86wenk — An AI credential sees no more than the one it acts for
test("an assistant's context names its own credential as the caller and carries the sight of the one it acts for", async () => {
  const { ops } = readyOps();
  const ctx = value(await admitCaller(ops, "ai-ann"));
  assert.deepEqual([ctx.caller, ctx.class, ctx.session], [actor("ai-1"), "assistant", null]);
  assert.deepEqual(ctx.sight, value(await admitCaller(ops, "session-ann")).sight);
});

test("a caller who presents nothing is admitted as the resolver names it, a stranger", async () => {
  const { ops } = readyOps();
  const ctx = value(await admitCaller(ops, undefined));
  assert.deepEqual([ctx.class, ctx.session, ctx.sight.projects], ["stranger", null, []]);
});

test("the resolver's and the producer's refusals reach the composition root with their own codes", async () => {
  const { ops } = readyOps();
  refusedWith(await admitCaller(ops, "forged"), "credential_unknown");
  refusedWith(await admitCaller(ops, "inactive"), "member_inactive");
});

test("a package admits a caller from a credential it holds by the same resolver and producer, codes carried as foreign", async () => {
  const { ops } = readyOps();
  const scheduler = bind(ops, "scheduler");
  const ctx = value(await admitPackageCaller(scheduler, "scheduler-key"));
  assert.deepEqual([ctx.caller, ctx.class, ctx.sight.projects], ["scheduler", "scheduler", "all"]);
  const refused = await admitPackageCaller(scheduler, "forged");
  assert.deepEqual(refused, { ok: false, code: "credential_unknown" });
  assert.deepEqual(await admitPackageCaller(scheduler, "inactive"), { ok: false, code: "member_inactive" });
  const unready = createOps<ResolverCode, ProducerCode>(testClock());
  refusedWith(await admitPackageCaller(bind(unready, "scheduler"), "scheduler-key"), "admission_unready");
});

test("a package is bound once; a second binding of its name is refused", () => {
  const { ops } = readyOps();
  bind(ops, "notes");
  const again = bindOpsPackage(ops, {
    name: pkg("notes"),
    scope: "corpus",
    tables: [],
    idKinds: [],
    dependsOn: [],
  });
  refusedWith(again, "package_bound");
});

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:hjk254 — The assistant never reads material under a keep-away limit
test("a sight carries the projects kept from its caller, frozen, and none where it is given none", async () => {
  const [seen, kept] = [id("PRJ-2026-0001"), id("PRJ-2026-0002")];
  const under = async (keptAway: readonly (typeof seen)[]) => {
    const ops = createOps<ResolverCode, ProducerCode>(testClock());
    value(registerClassResolver(ops, resolve));
    const sight = { projects: [seen], skeleton: [], administers: false, keptAway };
    value(registerSightProducer(ops, () => ({ ok: true, value: sight })));
    return value(await admitCaller(ops, "session-ann")).sight;
  };
  const sight = await under([kept]);
  assert.deepEqual(sight, { projects: [seen], skeleton: [], administers: false, keptAway: [kept] });
  assert.ok(Object.isFrozen(sight.keptAway));
  assert.deepEqual(await under([]), { projects: [seen], skeleton: [], administers: false });
});

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
test("a sight whose skeleton or whose kept-away projects share one with what it sees, or that sees every project, is a defect and throws", async () => {
  for (const sight of [
    { projects: "all", skeleton: [id("PRJ-2026-0001")], administers: false },
    { projects: [id("PRJ-2026-0001"), id("PRJ-2026-0002")], skeleton: [id("PRJ-2026-0002")], administers: false },
    { projects: "all", skeleton: [], administers: false, keptAway: [id("PRJ-2026-0001")] },
    { projects: [id("PRJ-2026-0001")], skeleton: [], administers: false, keptAway: [id("PRJ-2026-0001")] },
  ] as const) {
    const ops = createOps<ResolverCode, ProducerCode>(testClock());
    value(registerClassResolver(ops, resolve));
    value(registerSightProducer(ops, () => ({ ok: true, value: sight })));
    await assert.rejects(admitCaller(ops, "session-ann"), TypeError, JSON.stringify(sight));
  }
});

// canon:xrdpye — A member's standing question that runs without a member's act only reads
test("a member said to be away and signed in at once, or away in a class that is no member's, is a defect and throws", async () => {
  for (const wrong of [
    { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId, away: true },
    { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null, away: true },
  ] as const) {
    const ops = createOps<ResolverCode, ProducerCode>(testClock());
    value(registerClassResolver(ops, async () => ({ ok: true, value: wrong })));
    value(registerSightProducer(ops, produce));
    await assert.rejects(admitCaller(ops, "any"), TypeError, wrong.class);
  }
});
