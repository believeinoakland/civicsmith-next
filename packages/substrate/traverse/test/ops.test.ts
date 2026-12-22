import assert from "node:assert/strict";
import { test } from "node:test";
import type { RelationshipKind } from "@civicsmith/kernel-dimension";
import { bindOpsPackage, createOps, describeOp } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import { explore, startTraverse, TRAVERSE_PACKAGE, verifyChain, walk } from "../contract.ts";
import { AT, derived, held, id, ids, type Owner, refusedWith, value, world } from "./support.ts";

const A = "ENT-2026-0001";
const B = "ENT-2026-0002";
const C = "ENT-2026-0003";

const graded = (name: string): RelationshipKind => ({ name, graded: true, hubBound: 1000 });
const LINES: Owner = {
  name: "lines",
  kinds: [graded("part_of")],
  holds: [held("h-ab", "part_of", A, B), held("h-bc", "part_of", B, C)],
};

test("traverse declares the meaning scope, no table and no id kind", () => {
  assert.equal(TRAVERSE_PACKAGE.name, "@civicsmith/substrate-traverse");
  assert.equal(TRAVERSE_PACKAGE.scope, "meaning");
  assert.deepEqual([TRAVERSE_PACKAGE.tables, TRAVERSE_PACKAGE.idKinds], [[], []]);
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:b5a5re — The read writes nothing, asserts nothing, ranks nothing, and logs no one's exploring
test("both ops are looks that members in their session and the assistant reach, with no target and no dry run", () => {
  for (const described of [describeOp(explore), describeOp(verifyChain)]) {
    assert.equal(described.owner, TRAVERSE_PACKAGE.name);
    assert.equal(described.nature, "look");
    assert.equal(described.weight, null);
    assert.deepEqual(described.classes, ["interface", "assistant"]);
    assert.deepEqual([described.target, described.dryRun], [null, false]);
  }
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("explore answers as walk does, its fields from outside; absent optional fields are read as null", async () => {
  const w = world([LINES]);
  const ctx = await w.context();
  const byOp = value(await w.act(ctx, explore, { from: A, to: C, kinds: ["part_of"], at: AT, depth: 4 }));
  const byWalk = value(walk(w.traverse, ctx, { from: id(A), to: id(C), kinds: null, at: AT, depth: 4 }));
  assert.deepEqual(byOp, byWalk);
  assert.deepEqual(byOp.paths.map(ids), ["h-ab>h-bc"]);
  const bare = value(await w.act(await w.context("assistant"), explore, { from: A, at: AT }));
  assert.deepEqual([bare.depth, bare.reached, bare.paths.length], [8, null, 2]);
  assert.equal(w.asked.get("lines")?.at(-1)?.inquiry, null);
  value(await w.act(ctx, explore, { from: A, at: AT, inquiry: "Q-1" }));
  assert.equal(w.asked.get("lines")?.at(-1)?.inquiry, "Q-1");
});

test("explore refuses what walk refuses, and a missing or malformed field or moment as malformed", async () => {
  const w = world([LINES, { name: "duties", kinds: [graded("power")], holds: [], refuses: "duty_withheld" }]);
  const ctx = await w.context();
  for (const args of [
    null,
    { from: A },
    { at: AT },
    { from: A, at: 20260601 },
    { from: A, at: "yesterday" },
    { from: A, at: AT, to: 3 },
    { from: A, at: AT, kinds: "part_of" },
    { from: A, at: AT, depth: "2" },
    { from: A, at: AT, inquiry: 3 },
    { from: A, at: AT, inquiry: "" },
  ])
    refusedWith(await w.act(ctx, explore, args), { code: "arguments_malformed" }, JSON.stringify(args));
  refusedWith(await w.act(ctx, explore, { from: A, at: AT, kinds: ["nope"] }), {
    code: "kind_unregistered",
    items: [id("nope")],
  });
  refusedWith(await w.act(ctx, explore, { from: A, at: AT, depth: 11 }), { code: "depth_over" });
  refusedWith(await w.act(ctx, explore, { from: A, at: AT }), { code: "duty_withheld" });
});

test("startTraverse refuses a hold of another package, whose ops these are not", () => {
  const ops = createOps<never, never>({ now: () => 0 });
  const other = value(
    bindOpsPackage(ops, {
      ...TRAVERSE_PACKAGE,
      name: value(parsePackageName("@civicsmith/other")),
    }),
  );
  refusedWith(startTraverse(other, world([LINES]).reader), { code: "op_not_owned" });
});

test("startTraverse refuses a hold whose ops are already provided, as a second start would", () => {
  const w = world([LINES]);
  refusedWith(startTraverse(w.held, w.reader), { code: "op_name_taken" });
});

// ---- verifying a chain ----

const ON = { method: "named together in one document", asOf: "2026-05-01" };
const tie = (from: string, to: string) => derived("named_with", from, to, ON);
const KINDS: RelationshipKind[] = [
  { name: "named_with", graded: true, hubBound: 1000, class: "derived" },
  graded("part_of"),
  { name: "member_of", graded: false, hubBound: 1000, class: "declared" },
];
const ties = (extra: Partial<Owner> = {}): Owner => ({
  name: "ties",
  kinds: KINDS,
  holds: [tie(A, B), tie(B, C), held("h-ab", "part_of", A, B)],
  ...extra,
});
const derivedHop = (from: string, to: string, extra: Record<string, unknown> = {}) => ({
  derived: true,
  kind: "named_with",
  from,
  to,
  derivation: ON,
  id: tie(from, to).id,
  ...extra,
});
const cited = (relationshipId: string, kind: string, owner = "@civicsmith/ties") => ({
  derived: false,
  id: relationshipId,
  kind,
  owner,
});

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a chain whose derived hops their owner derives again under the ids cited matches; another hop is cited, not recomputed", async () => {
  const w = world([ties()]);
  const ctx = await w.context();
  const chain = [derivedHop(A, B), cited("h-ab", "part_of"), derivedHop(B, C)];
  assert.deepEqual(value(await w.act(ctx, verifyChain, { chain })), {
    hops: [
      { rederived: true, matches: true, undetermined: false },
      { rederived: false },
      { rederived: true, matches: true, undetermined: false },
    ],
    matches: true,
    lead: false,
  });
  const tampered = value(await w.act(ctx, verifyChain, { chain: [derivedHop(A, B, { id: "f".repeat(64) })] }));
  assert.deepEqual(tampered, {
    hops: [{ rederived: true, matches: false, undetermined: false }],
    matches: false,
    lead: false,
  });
});

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a derived hop its owner no longer derives does not match; one its owner cannot answer is undetermined, and the chain does not match", async () => {
  const gone = world([ties({ holds: [] })]);
  const none = value(await gone.act(await gone.context(), verifyChain, { chain: [derivedHop(A, B)] }));
  assert.deepEqual(none, {
    hops: [{ rederived: true, matches: false, undetermined: false }],
    matches: false,
    lead: false,
  });
  const refusing = world([ties({ rederives: () => ({ ok: false, code: "source_withheld" }) })]);
  const unanswered = value(await refusing.act(await refusing.context(), verifyChain, { chain: [derivedHop(A, B)] }));
  assert.deepEqual(unanswered, {
    hops: [{ rederived: true, matches: false, undetermined: true }],
    matches: false,
    lead: false,
  });
});

test("a derived hop whose derivation is not as Derivation states it is the chain's malformed argument, refused before its owner is asked", async () => {
  let asked = 0;
  const w = world([
    ties({
      rederives: () => {
        asked++;
        return { ok: true, value: null };
      },
    }),
  ]);
  const ctx = await w.context();
  for (const derivation of [
    { method: "", asOf: "2026-05-01" },
    { method: "   ", asOf: "2026-05-01" },
    { method: "m".repeat(513), asOf: "2026-05-01" },
    { method: "named together", asOf: "" },
    { method: "named together", asOf: "May 2026" },
    { method: "named together", asOf: "2026-13-01" },
  ])
    refusedWith(
      await w.act(ctx, verifyChain, { chain: [derivedHop(A, B, { derivation })] }),
      { code: "arguments_malformed" },
      JSON.stringify(derivation).slice(0, 80),
    );
  assert.equal(asked, 0);
  for (const asOf of ["2026-05-01", "2026-05-01T09:00:00Z"])
    assert.equal(
      (await w.act(ctx, verifyChain, { chain: [derivedHop(A, B, { derivation: { method: "m".repeat(512), asOf } })] }))
        .ok,
      true,
      asOf,
    );
});

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
test("a chain through a declared hop or a hunch hop is a lead", async () => {
  const w = world([
    ties({ kinds: [...KINDS, { name: "suspected_tie", graded: false, hubBound: 1000, class: "hunch" }] }),
  ]);
  for (const other of [cited("dec", "member_of"), cited("hunch", "suspected_tie")]) {
    const answer = value(await w.act(await w.context(), verifyChain, { chain: [derivedHop(A, B), other] }));
    assert.deepEqual(
      answer,
      {
        hops: [{ rederived: true, matches: true, undetermined: false }, { rederived: false }],
        matches: true,
        lead: true,
      },
      other.kind,
    );
  }
});

test("a chain that is empty or longer than 10 is malformed; a hop of neither form, of a kind not registered to the owner named, or of a derived kind cited by id is refused as malformed", async () => {
  const w = world([ties()]);
  const ctx = await w.context();
  refusedWith(await w.act(ctx, verifyChain, { chain: [] }), { code: "chain_malformed" });
  const eleven = Array.from({ length: 11 }, () => cited("h-ab", "part_of"));
  refusedWith(await w.act(ctx, verifyChain, { chain: eleven }), { code: "chain_malformed" });
  assert.equal((await w.act(ctx, verifyChain, { chain: eleven.slice(1) })).ok, true, "ten hops are a chain");
  for (const chain of [
    [null],
    [{ id: "h-ab", kind: "part_of" }],
    [cited("h-ab", "no_such_kind")],
    [cited("h-ab", "part_of", "@civicsmith/lines")],
    [cited("h-ab", "part_of", "not a package")],
    [cited(tie(A, B).id, "named_with")],
    [derivedHop(A, B, { kind: "part_of" })],
    [derivedHop(A, B, { derivation: null })],
    [derivedHop(A, B, { from: "" })],
  ])
    refusedWith(await w.act(ctx, verifyChain, { chain }), { code: "arguments_malformed" }, JSON.stringify(chain));
  for (const args of [null, {}, { chain: "x" }])
    refusedWith(await w.act(ctx, verifyChain, args), { code: "arguments_malformed" }, JSON.stringify(args));
});

test("two consecutive derived hops that share no node break the chain, naming the second", async () => {
  const w = world([ties()]);
  const ctx = await w.context();
  const apart = derivedHop(C, "ENT-2026-0009");
  refusedWith(await w.act(ctx, verifyChain, { chain: [derivedHop(A, B), apart] }), {
    code: "chain_broken",
    items: [id(apart.id)],
  });
  const reversed = value(await w.act(ctx, verifyChain, { chain: [derivedHop(B, C), derivedHop(A, B)] }));
  assert.equal(reversed.matches, true, "hops share a node in either direction");
  const bridged = await w.act(ctx, verifyChain, { chain: [derivedHop(A, B), cited("h-ab", "part_of"), apart] });
  assert.equal(
    bridged.ok,
    true,
    "a hop cited by its id states no ends, so the derived hops on either side are not compared",
  );
});
