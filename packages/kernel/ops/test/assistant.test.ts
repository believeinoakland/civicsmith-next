// What bounds a call of the assistant's class beside its fences: the run its context carries, and its gate. And the
// member's browser, which only the interface's class carries.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type AssistantGate,
  admitCaller,
  type CallContext,
  type CallerRun,
  call,
  createOps,
  type DoorRequest,
  dryRun,
  needs,
  offered,
  provideOp,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  serve,
  type TargetKind,
} from "../contract.ts";
import {
  actor,
  bind,
  contextOf,
  id,
  opOf,
  type ProducerCode,
  pkg,
  produce,
  REASONED,
  type ResolverCode,
  readyOps,
  refusedWith,
  testClock,
  value,
} from "./support.ts";

const NOTE = { kind: "note" as TargetKind, id: id("N-1") };
const request = (parts: Partial<DoorRequest>): DoorRequest => ({
  op: undefined,
  args: undefined,
  credential: undefined,
  dryRun: undefined,
  target: undefined,
  ...parts,
});

/** A kernel with no gate, whose `notes` provides a look with a dry run on a note, an authored op, and `note_sum`, a
 *  look on a note whose handler, dry run and standing check each call the first through `sums`, its own package. */
function world() {
  const { ops } = readyOps(false);
  const notes = bind(ops, "notes");
  const sums = bind(ops, "sums", ["notes"]);
  const desk = bind(ops, "desk", ["notes", "sums"]);
  const contexts: CallContext[] = [];
  const read = opOf("look", { target: "note", dryRun: true });
  value(
    provideOp(
      notes,
      read,
      async (ctx, args) => {
        contexts.push(ctx);
        return { ok: true, value: args.text };
      },
      async () => [],
      async () => [],
    ),
  );
  const edit = opOf("authored", { name: "note_edit", classes: ["interface"], weight: REASONED });
  value(provideOp(notes, edit, async () => ({ ok: true, value: 1 }), null, null));
  const sum = opOf("look", { owner: pkg("sums"), name: "note_sum", target: "note", dryRun: true });
  const inner = async (ctx: CallContext) => {
    const answer = await call(sums, ctx, read, { text: "inner" });
    return answer.ok ? [] : [{ code: "note_locked" as const }];
  };
  value(
    provideOp(
      sums,
      sum,
      async (ctx) => {
        const refused = await inner(ctx);
        return refused[0] === undefined ? { ok: true, value: "summed" } : { ok: false, code: refused[0].code };
      },
      inner,
      inner,
    ),
  );
  /** Registers a gate that passes the ops named and keeps what it was asked. */
  const gate = (...passed: string[]) => {
    const asked: string[] = [];
    const judge: AssistantGate<"op_not_in_part"> = (ctx, op) => {
      asked.push(`${ctx.caller}:${op.name}`);
      return passed.includes(op.name) ? { ok: true, value: true } : { ok: false, code: "op_not_in_part" };
    };
    value(registerAssistantGate(ops, judge));
    return asked;
  };
  return { ops, desk, read, edit, sum, gate, contexts };
}

// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
test("with no gate registered the assistant is refused every call and offered nothing, and other classes are not touched", async () => {
  const { ops, desk, read, contexts } = world();
  const refusal = { ok: false, code: "assistant_gate_unready", refusedClass: "assistant" };
  const ai = await contextOf(ops, "ai-ann");
  assert.deepEqual(await call(desk, ai, read, { text: "a" }), refusal);
  assert.deepEqual(await dryRun(desk, ai, read, { text: "a" }), refusal);
  assert.deepEqual(await serve(ops, request({ op: "note_read", args: { text: "a" }, credential: "ai-ann" })), refusal);
  assert.deepEqual(await serve(ops, request({ target: NOTE, credential: "ai-ann" })), refusal);
  assert.deepEqual(offered(ops, ai), []);
  assert.deepEqual(await needs(desk, ai, NOTE), []);
  assert.deepEqual(contexts, []);
  for (const credential of ["session-ann", undefined, "scheduler-key", "operator-token"])
    assert.equal((await serve(ops, request({ op: "note_read", args: { text: "a" }, credential }))).ok, true);
});

test("one gate is registered; a second is refused", () => {
  const { ops, gate } = world();
  gate();
  refusedWith(
    registerAssistantGate(ops, () => ({ ok: true, value: true })),
    "gate_registered",
  );
});

// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
test("the gate judges each call of the assistant's after the fences and before the parser, its code carried in the detail", async () => {
  const { ops, desk, read, edit, gate, contexts } = world();
  const asked = gate("note_sum");
  const refusal = {
    ok: false,
    code: "assistant_gate_refused",
    refusedClass: "assistant",
    gateCode: "op_not_in_part",
  };
  assert.deepEqual(await serve(ops, request({ op: "note_read", args: "junk", credential: "ai-ann" })), refusal);
  const ai = await contextOf(ops, "ai-ann");
  assert.deepEqual(await call(desk, ai, read, { text: "a" }), refusal);
  assert.deepEqual(await dryRun(desk, ai, read, { text: "a" }), refusal);
  assert.deepEqual(asked, ["ai-1:note_read", "ai-1:note_read", "ai-1:note_read"]);
  refusedWith(await call(desk, ai, edit, { text: "a" }), "assistant_fenced");
  value(await call(desk, await contextOf(ops, "session-ann"), read, { text: "a" }));
  assert.equal(asked.length, 3, "neither a fenced act nor another class's call reaches the gate");
  assert.equal(contexts.length, 1);
});

test("what an op's handler, dry run or standing check calls to answer is part of the call judged, and the next call is judged afresh", async () => {
  const { ops, desk, read, sum, gate } = world();
  const asked = gate("note_sum");
  const ai = await contextOf(ops, "ai-ann");
  assert.deepEqual(await serve(ops, request({ op: "note_sum", args: { text: "a" }, credential: "ai-ann" })), {
    ok: true,
    value: "summed",
  });
  assert.equal(value(await call(desk, ai, sum, { text: "a" })), "summed");
  assert.deepEqual(value(await dryRun(desk, ai, sum, { text: "a" })), []);
  assert.deepEqual(asked, ["ai-1:note_sum", "ai-1:note_sum", "ai-1:note_sum"]);
  refusedWith(await call(desk, ai, read, { text: "a" }), "assistant_gate_refused");
  const acts = await needs(desk, ai, NOTE);
  assert.deepEqual(
    acts.map((act) => [act.op.name, act.refusals]),
    [["note_sum", []]],
  );
});

// canon:74nses — An act the caller's class would be refused is not offered to that class
test("the assistant is offered only what its gate would pass, each with its purpose and its arguments' shape", async () => {
  const { ops, gate } = world();
  gate("note_read", "note_edit");
  const listed = offered(ops, await contextOf(ops, "ai-ann"));
  assert.deepEqual(
    listed.map((op) => [op.name, op.model?.purpose, op.model?.args.required]),
    [["note_read", "Read a note.", ["text"]]],
  );
});

// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
test("an assistant's context carries the run its credential is for; one with none, and every other class, carries none", async () => {
  const run: CallerRun = { id: "r-1" as RunId, context: { kind: "question", item: id("QUES-1") } };
  const outside: CallerRun = { id: "r-2" as RunId, context: { kind: "record" } };
  const ops = createOps<ResolverCode, ProducerCode>(testClock());
  const callers: Readonly<Record<string, ResolvedCaller>> = {
    running: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null, run },
    outside: { caller: actor("ai-3"), class: "assistant", actsFor: actor("ann"), session: null, run: outside },
    idle: { caller: actor("ai-2"), class: "assistant", actsFor: actor("ann"), session: null },
    member: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, run },
  };
  value(registerClassResolver(ops, async (held) => ({ ok: true, value: callers[String(held)] as ResolvedCaller })));
  value(registerSightProducer(ops, produce));
  const { run: carried } = value(await admitCaller(ops, "running"));
  assert.deepEqual(carried, run);
  assert.ok(Object.isFrozen(carried) && Object.isFrozen(carried?.context));
  const { run: record } = value(await admitCaller(ops, "outside"));
  assert.deepEqual(record, outside, "a run over the record names no item");
  assert.ok(Object.isFrozen(record?.context));
  for (const other of ["idle", "member"]) assert.equal(value(await admitCaller(ops, other)).run, null, other);
});

// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
test("the door carries the country the platform gives, for the stranger's class only, and none it does not know", async () => {
  const { ops, gate, contexts } = world();
  gate("note_read");
  const carried = async (credential: unknown, country: unknown) => {
    value(await serve(ops, request({ op: "note_read", args: { text: "a" }, credential, country })));
    return contexts.at(-1)?.country;
  };
  assert.equal(await carried(undefined, "us"), "US");
  assert.equal(await carried(undefined, "T1"), "T1");
  for (const credential of ["session-ann", "ai-ann", "scheduler-key", "operator-token"])
    assert.equal(await carried(credential, "US"), null, String(credential));
  for (const label of ["XX", "USA", "", " U", 7, undefined, "198.51.100.1"])
    assert.equal(await carried(undefined, label), null, String(label));
});

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
test("the door carries the member's browser as the request gave it, for the interface's class only", async () => {
  const { ops, gate, contexts } = world();
  gate("note_read");
  const browser = "Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0";
  const carried = async (credential: unknown, parts: Partial<DoorRequest>) => {
    value(await serve(ops, request({ op: "note_read", args: { text: "a", browser }, credential, ...parts })));
    return contexts.at(-1)?.browser;
  };
  assert.equal(await carried("session-ann", { browser }), browser);
  for (const credential of ["ai-ann", undefined, "scheduler-key", "operator-token"])
    assert.equal(await carried(credential, { browser }), null, String(credential));
  assert.equal(await carried("session-ann", {}), null, "an op's argument is never read as the browser");
  for (const value of [7, "", "  ", "a\r\nCookie: b", "Fire\u00e9fox", "x".repeat(1001)])
    assert.equal(await carried("session-ann", { browser: value }), null, "not cut, cleaned or refused");
  assert.equal((await contextOf(ops, "session-ann")).browser, null, "a call through no door");
});

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
test("what the member's browser sends beside its name is carried as given, each hint once and no other header", async () => {
  const { ops, gate, contexts } = world();
  gate("note_read");
  const carried = async (credential: unknown, browserHints: unknown) => {
    value(await serve(ops, request({ op: "note_read", args: { text: "a" }, credential, browserHints })));
    return contexts.at(-1)?.browserHints;
  };
  const brand = '"Chromium";v="159", "Not A(Brand";v="8"';
  const all = { "sec-ch-ua-platform": '"macOS"', "sec-ch-ua": brand, "sec-ch-ua-mobile": "?0", "sec-ch-ua-model": "x" };
  assert.deepEqual(await carried("session-ann", all), [
    { name: "sec-ch-ua", value: brand },
    { name: "sec-ch-ua-mobile", value: "?0" },
    { name: "sec-ch-ua-platform", value: '"macOS"' },
  ]);
  for (const credential of ["ai-ann", undefined, "scheduler-key", "operator-token"])
    assert.deepEqual(await carried(credential, all), [], String(credential));
  for (const given of [
    undefined,
    null,
    7,
    "x",
    {},
    { "sec-ch-ua": "a\r\nb" },
    { "sec-ch-ua": 1 },
    { "sec-ch-ua": " " },
  ])
    assert.deepEqual(await carried("session-ann", given), [], JSON.stringify(given));
});
