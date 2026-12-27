// What is worked out once in a call: found again in that call alone, until something is written.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  call,
  type Handler,
  onceInCall,
  type PackageOps,
  provideOp,
  registerWriteCount,
  serve,
} from "../contract.ts";
import { bind, contextOf, type NoteArgs, type NoteCode, opOf, readyOps, refusedWith, value } from "./support.ts";

/** A kernel told of writes by a number the test moves, two packages, and work that counts how often it is done. */
function world(told = true) {
  const { ops } = readyOps();
  const record = { writes: 0 };
  if (told) value(registerWriteCount(ops, () => record.writes));
  const notes = bind(ops, "notes");
  const desk = bind(ops, "desk", ["notes"]);
  let done = 0;
  const ask = (pkg: PackageOps, within: CallContext | null, key = "a note") =>
    onceInCall(pkg, within, key, () => ++done);
  return { ops, record, notes, desk, ask, ctx: (presented: unknown) => contextOf(ops, presented) };
}

test("an answer is found again for the same call, package and key, and for no other", async () => {
  const { ask, notes, desk, ctx } = world();
  const ann = await ctx("session-ann");
  assert.equal(ask(notes, ann), 1);
  assert.equal(ask(notes, ann), 1);
  assert.equal(ask(notes, ann, "another"), 2, "another key");
  assert.equal(ask(desk, ann), 3, "another package");
  assert.equal(ask(notes, await ctx("session-ann")), 4, "another call of the same member's");
  assert.equal(ask(notes, await ctx("session-bo")), 5, "another member's call");
  assert.equal(ask(notes, await ctx("away-ann")), 6, "a call for the member away");
  assert.equal(ask(notes, await ctx("ai-ann")), 7, "the assistant's, for the same member");
  assert.equal(ask(notes, ann), 1, "and the first call's stands");
});

test("nothing is kept under the scheduler's context, with none, or while nobody tells of writes", async () => {
  const { ask, notes, ctx } = world();
  const scheduler = await ctx("scheduler-key");
  assert.deepEqual([ask(notes, scheduler), ask(notes, scheduler), ask(notes, null), ask(notes, null)], [1, 2, 3, 4]);
  const untold = world(false);
  const ann = await untold.ctx("session-ann");
  assert.deepEqual([untold.ask(untold.notes, ann), untold.ask(untold.notes, ann)], [1, 2]);
});

test("a write since empties all of it", async () => {
  const { ask, notes, record, ctx } = world();
  const ann = await ctx("session-ann");
  ask(notes, ann);
  ask(notes, ann, "another");
  record.writes++;
  assert.equal(ask(notes, ann), 3);
  assert.equal(ask(notes, ann, "another"), 4);
  assert.equal(ask(notes, ann), 3);
});

test("work that throws, writes, or gives anything but plain data keeps nothing", async () => {
  const { ask, notes, record, ctx } = world();
  const ann = await ctx("session-ann");
  const once = (work: () => unknown) => onceInCall(notes, ann, "a note", work);
  assert.throws(
    () =>
      once(() => {
        throw new Error("a defect of the work's");
      }),
    /a defect of the work's/,
  );
  assert.throws(() => once(() => ++record.writes), /writes nothing/);
  const child = { list: ["a"] };
  for (const answer of [
    Promise.resolve(1),
    new Map(),
    new Uint8Array(1),
    () => 1,
    {
      child,
      get now() {
        return 1;
      },
    },
    { child, promised: Promise.resolve() },
  ]) {
    assert.throws(() => once(() => answer), /plain data/);
    assert.throws(() => onceInCall(notes, null, "a note", () => answer), /plain data/);
  }
  assert.equal(Object.isFrozen(child), false, "nor is a part of it touched");
  assert.equal(ask(notes, ann), 1);
});

test("an answer cannot be altered, kept or not, one made of another's included", async () => {
  const { notes, ctx } = world();
  const ann = await ctx("session-ann");
  for (const within of [ann, null]) {
    const inner = () => onceInCall(notes, within, "inner", () => ({ list: [{ at: 1 }] }));
    const answer = onceInCall(notes, within, "outer", () => ({ inner: inner(), own: [undefined, null, 1n] }));
    assert.throws(() => answer.own.push(null), TypeError);
    assert.throws(() => Object.assign(answer.inner.list[0] as object, { at: 2 }), TypeError);
    if (within !== null) assert.equal(answer.inner, inner());
  }
});

test("what all calls keep is bounded: past the bound it begins anew, and one answer past it is not kept", async () => {
  const { notes, ctx } = world();
  const ann = await ctx("session-ann");
  const bo = await ctx("session-bo");
  let done = 0;
  const text = (key: string, mebibytes: number, within = ann) =>
    onceInCall(notes, within, key, () => {
      done++;
      return "x".repeat(mebibytes * 512 * 1024);
    });
  text("a", 5);
  text("a", 5);
  assert.equal(done, 1);
  text("b", 5);
  text("a", 5);
  assert.equal(done, 3, "a went as b came");
  text("b", 5, bo);
  text("a", 5);
  assert.equal(done, 5, "a went as another call's came");
  text("huge", 9);
  text("huge", 9);
  assert.equal(done, 7);
});

test("what a handler calls is the same call, and nothing is kept once the door has answered", async () => {
  const { ops, notes, desk, ask, ctx } = world();
  const seen: CallContext[] = [];
  const reading: Handler<NoteArgs, JsonValue, NoteCode> = async (given) => {
    seen.push(given);
    return { ok: true, value: ask(notes, given) };
  };
  const op = opOf("look");
  value(provideOp(notes, op, reading, null, null));
  for (const who of ["session-bo", "ai-ann"]) {
    const given = await ctx(who);
    const first = value(await call(desk, given, op, { text: "a" }));
    assert.equal(value(await call(desk, given, op, { text: "a" })), first, who);
    assert.equal(ask(notes, given), first, who);
  }
  const request = { op: "note_read", args: { text: "a" }, dryRun: undefined, target: undefined };
  for (const credential of ["session-ann", "ai-ann"]) {
    const answered = value(await serve(ops, { ...request, credential }));
    const late = seen.at(-1) as CallContext;
    const again = ask(notes, late);
    assert.notEqual(again, answered);
    assert.notEqual(ask(notes, late), again);
  }
});

test("one count of writes is registered, and a context made elsewhere is a defect", async () => {
  const { ops, notes } = world();
  refusedWith(
    registerWriteCount(ops, () => 0),
    "write_count_registered",
  );
  const strange = await contextOf(readyOps().ops, "session-ann");
  assert.throws(() => onceInCall(notes, strange, "a note", () => 1), /made only by admitCaller/);
});
