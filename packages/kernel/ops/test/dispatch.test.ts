// Providing an op, admission and dispatch through a package's call, its dry run, and what is published to a caller.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import {
  admitPackageCaller,
  type CallContext,
  type CallerClass,
  call,
  declareOp,
  dryRun,
  type Handler,
  type ItemOutcome,
  needs,
  type OpSpec,
  offered,
  provideOp,
  type TargetKind,
} from "../contract.ts";
import {
  ATTESTED,
  bind,
  contextOf,
  id,
  type NoteArgs,
  type NoteCode,
  opOf,
  parseNote,
  pkg,
  REASONED,
  readyOps,
  refusedWith,
  type TestOps,
  value,
} from "./support.ts";

const answering =
  (answer: JsonValue, runs: string[] = []): Handler<NoteArgs, JsonValue, NoteCode> =>
  async (_ctx, args) => {
    runs.push(args.text);
    return { ok: true, value: answer };
  };

/** A kernel with `notes` bound and `desk` bound depending on it, and the credentials' contexts. */
async function world() {
  const { ops, clock } = readyOps();
  const notes = bind(ops, "notes");
  const desk = bind(ops, "desk", ["notes"]);
  const ctx = async (presented: unknown) => contextOf(ops, presented);
  return { ops, clock, notes, desk, ctx };
}

const PRESENTED: Readonly<Record<CallerClass, unknown>> = {
  interface: "session-ann",
  assistant: "ai-ann",
  stranger: undefined,
  scheduler: "scheduler-key",
  operator: "operator-token",
};

async function contexts(ops: TestOps): Promise<Record<CallerClass, CallContext>> {
  const entries = await Promise.all(
    Object.entries(PRESENTED).map(async ([cls, presented]) => [cls, await contextOf(ops, presented)] as const),
  );
  return Object.fromEntries(entries) as Record<CallerClass, CallContext>;
}

test("an owner provides each of its ops once", async () => {
  const { notes, desk } = await world();
  const op = opOf("look");
  value(provideOp(notes, op, answering(1), null, null));
  assert.deepEqual(provideOp(notes, op, answering(1), null, null), {
    ok: false,
    code: "op_name_taken",
    heldBy: "@civicsmith/notes",
  });
  refusedWith(provideOp(desk, opOf("look", { name: "note_list" }), answering(1), null, null), "op_not_owned");
});

test("a name another package's op holds is refused naming its holder; ops of other names are accepted", async () => {
  const { desk, notes } = await world();
  value(provideOp(notes, opOf("look"), answering(1), null, null));
  const theirs = opOf("look", { owner: pkg("desk") });
  assert.deepEqual(provideOp(desk, theirs, answering(2), null, null), {
    ok: false,
    code: "op_name_taken",
    heldBy: "@civicsmith/notes",
  });
  value(provideOp(desk, opOf("look", { owner: pkg("desk"), name: "desk_read" }), answering(2), null, null));
});

test("a dry run is given exactly for an op declared with one, and a standing check exactly for an op with a target", async () => {
  const { notes } = await world();
  const preview = async () => [];
  refusedWith(provideOp(notes, opOf("look", { dryRun: true }), answering(1), null, null), "dry_run_mismatch");
  refusedWith(provideOp(notes, opOf("look"), answering(1), preview, null), "dry_run_mismatch");
  refusedWith(provideOp(notes, opOf("look", { target: "note" }), answering(1), null, null), "standing_check_mismatch");
  refusedWith(provideOp(notes, opOf("look"), answering(1), null, preview), "standing_check_mismatch");
  value(provideOp(notes, opOf("look", { target: "note", dryRun: true }), answering(1), preview, preview));
});

// canon:rzqj80 — Every use of another package names an item of its contract
test("a package calls only the ops of packages it depends on, its own included in none", async () => {
  const { ops, notes, ctx } = await world();
  const other = bind(ops, "other");
  const op = opOf("look");
  value(provideOp(notes, op, answering(1), null, null));
  const ann = await ctx("session-ann");
  refusedWith(await call(other, ann, op, { text: "a" }), "not_a_dependency");
  refusedWith(await call(notes, ann, op, { text: "a" }), "not_a_dependency");
  refusedWith(await dryRun(other, ann, op, { text: "a" }), "not_a_dependency");
});

test("an op declared but not provided is refused, and so is a handle whose name another op holds", async () => {
  const { ops, desk, ctx } = await world();
  const both = bind(ops, "both", ["notes", "desk"]);
  value(provideOp(desk, opOf("look", { owner: pkg("desk") }), answering(1), null, null));
  const ann = await ctx("session-ann");
  refusedWith(await call(desk, ann, opOf("look", { name: "note_list" }), { text: "a" }), "op_unprovided");
  refusedWith(await call(both, ann, opOf("look"), { text: "a" }), "op_unprovided");
});

// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
test("an authored op answers its receipt: what was written, by the context's caller, stamped by the clock", async () => {
  const { notes, desk, ctx, clock } = await world();
  const op = opOf("authored", { name: "note_add", classes: ["interface"], weight: REASONED });
  value(provideOp(notes, op, answering({ id: "N-1" }), null, null));
  clock.advance(1_000);
  assert.deepEqual(await call(desk, await ctx("session-ann"), op, { text: "a" }), {
    ok: true,
    value: { written: { id: "N-1" }, by: "ann", at: "2026-12-21T09:30:01.250Z" },
  });
});

test("a look and a proposal answer the handler's value as it is", async () => {
  const { notes, desk, ctx } = await world();
  const look = opOf("look");
  const propose = opOf("propose", { name: "note_propose" });
  value(provideOp(notes, look, answering(["a", "b"]), null, null));
  value(provideOp(notes, propose, answering({ held: true }), null, null));
  const ai = await ctx("ai-ann");
  assert.deepEqual(await call(desk, ai, look, { text: "a" }), { ok: true, value: ["a", "b"] });
  assert.deepEqual(await call(desk, ai, propose, { text: "a" }), { ok: true, value: { held: true } });
});

// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
test("a handler's refusal is answered with its own code and the items it names, and with nothing else", async () => {
  const { notes, desk, ctx } = await world();
  const op = opOf("look");
  value(
    provideOp(
      notes,
      op,
      async () => ({ ok: false, code: "note_locked", items: [id("N-1"), id("N-2")], stray: 1 }) as never,
      null,
      null,
    ),
  );
  assert.deepEqual(await call(desk, await ctx("session-ann"), op, { text: "a" }), {
    ok: false,
    code: "note_locked",
    items: ["N-1", "N-2"],
  });
});

// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("a refusal says why its document is held, the bound its passage is outside, what is wrong with the team's browser and when to ask again, in every answer that refuses", async () => {
  const { notes, desk, ctx } = await world();
  const outside = { code: "extent_outside", field: "page", value: 12, figure: 9 };
  const sheet = { code: "extent_outside", field: "sheet", value: "Totals", figure: null };
  const refusals = [
    { code: "document_not_in_use", items: [id("N-1")], heldFor: "threat_found" },
    { code: "passage_outside", items: [id("N-1")], outside },
    { code: "passage_outside", outside: sheet },
    { code: "passage_outside", outside: { code: "extent_not_a_container" } },
    { code: "browser_down", browser: "not_started" },
    { code: "browser_full", askAgain: "2026-12-21T09:45:00Z" },
    { code: "browser_down", items: [id("N-1")], browser: "stopped", askAgain: "2026-12-21T10:30:00Z" },
  ];
  // What found/passages' own refusals hold besides, what the record answers beside `heldFor`, and an instant or a fault
  // under any other name, goes no further.
  const given = refusals.map((one) => ({
    ...one,
    newer: { document: "N-9" },
    until: "2026-12-21T09:31:00Z",
    fault: "absent",
    ...("outside" in one ? { outside: { ok: false, ...one.outside, container: "pdf" } } : {}),
  }));
  let next = 0;
  const op = opOf("look", { dryRun: true, target: "note" });
  value(
    provideOp(
      notes,
      op,
      async () => ({ ok: false, ...given[next] }) as never,
      async () => given as never,
      async () => given as never,
    ),
  );
  const ann = await ctx("session-ann");
  for (next = 0; next < refusals.length; next++) {
    assert.deepEqual(await call(desk, ann, op, { text: "a" }), { ok: false, ...refusals[next] });
  }
  assert.deepEqual(await dryRun(desk, ann, op, { text: "a" }), { ok: true, value: refusals });
  const [act] = await needs(desk, ann, { kind: "note" as TargetKind, id: id("N-1") });
  assert.deepEqual(act?.refusals, refusals);

  const itemwise = await itemWise(
    "look",
    given.map((one, i) => ({ item: `N-${i}`, outcome: { ok: false, ...one } })),
  );
  assert.deepEqual(await call(itemwise.desk, itemwise.ann, itemwise.op, { text: "a" }), {
    ok: true,
    value: refusals.map(({ items: _items, ...why }, i) => ({ item: `N-${i}`, outcome: { ok: false, ...why } })),
  });
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a refusal's named facts reach the caller, in an op's refusal and in one item's outcome, and nothing else it carries does", async () => {
  const told = [
    { name: "size", value: 1_200_000 },
    { name: "bound", value: 1_000_000 },
    { name: "column", value: "Vendor name" },
    { name: "unit", value: null },
    { name: "fault", code: "over-limit" },
    { name: "fault", code: "width", owner: pkg("found-passages") },
    // Of sentences, or of anything that has no id, an op names each: none is left out, and none cut.
    ...Array.from({ length: 30 }, (_, at) => ({ name: "sentence", value: `${at} ${"a".repeat(300)}` })),
  ];
  const refusal = {
    code: "text_too_long",
    facts: told.map((fact) => ({ ...fact, project: "PRJ-2026-0009" })),
    size: 1_200_000,
  };
  const reaches = { code: "text_too_long", facts: told };
  const { notes, desk, ctx } = await world();
  const op = opOf("look");
  value(provideOp(notes, op, async () => ({ ok: false, ...refusal }) as never, null, null));
  assert.deepEqual(await call(desk, await ctx("session-ann"), op, { text: "a" }), { ok: false, ...reaches });

  const itemwise = await itemWise("look", [{ item: "N-1", outcome: { ok: false, ...refusal } }]);
  assert.deepEqual(await call(itemwise.desk, itemwise.ann, itemwise.op, { text: "a" }), {
    ok: true,
    value: [{ item: "N-1", outcome: { ok: false, ...reaches } }],
  });
});

test("facts not of their form are the op's defect and throw", async () => {
  for (const facts of [
    [{ name: "The size", value: 1 }],
    [{ name: "size", value: Number.NaN }],
    [{ name: "size", value: { project: "PRJ-2026-0009" } }],
    [{ name: "fault", code: "" }],
    [{ name: "fault", code: "The Vendor name is blank in row 3." }],
    [{ name: "size", value: 3, code: "over" }],
    [{ name: "fault", code: "over", owner: "passages" }],
  ]) {
    const { desk, ann, op } = await itemWise("look", [
      { item: "N-1", outcome: { ok: false, code: "note_locked", facts } },
    ]);
    await assert.rejects(call(desk, ann, op, { text: "a" }), TypeError);
  }
});

/** `notes` provides `notes_check`, a set act answering item by item with the answer given, of the nature given. */
async function itemWise<N extends "look" | "authored">(nature: N, answer: unknown) {
  const { ops, notes, desk, ctx } = await world();
  const op = value(
    declareOp<NoteArgs, "item_by_item", readonly ItemOutcome<JsonValue, string>[], NoteCode, N>({
      owner: pkg("notes"),
      name: "notes_check",
      classes: ["interface"],
      applies: "item_by_item",
      target: null,
      dryRun: false,
      parse: parseNote,
      ...(nature === "authored" ? { nature, weight: REASONED } : { nature }),
    } as unknown as OpSpec<NoteArgs, NoteCode, N, "item_by_item">),
  );
  value(provideOp(notes, op, async () => ({ ok: true, value: answer as never }), null, null));
  return { ops, op, ann: await ctx("session-ann"), desk };
}

// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
test("a set act's item-wise answer gives each item with its value or its code and nothing else, a receipt's included", async () => {
  const answer = [
    { item: "N-1", outcome: { ok: true, value: 1 }, stray: 1 },
    { item: "N-2", outcome: { ok: false, code: "note_locked", count: 3, project: "PRJ-2026-0009" } },
  ];
  const items = [
    { item: "N-1", outcome: { ok: true, value: 1 } },
    { item: "N-2", outcome: { ok: false, code: "note_locked" } },
  ];
  const look = await itemWise("look", answer);
  assert.deepEqual(await call(look.desk, look.ann, look.op, { text: "a" }), { ok: true, value: items });
  const authored = await itemWise("authored", answer);
  assert.deepEqual(await call(authored.desk, authored.ann, authored.op, { text: "a" }), {
    ok: true,
    value: { written: items, by: "ann", at: "2026-12-21T09:30:00.250Z" },
  });
});

// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
test("an item-wise answer that is not one outcome per item is a defect and throws", async () => {
  for (const answer of [
    { item: "N-1", outcome: { ok: true, value: 1 } },
    [{ item: "N-1" }],
    [{ outcome: { ok: true, value: 1 } }],
    [{ item: "N-1", outcome: { ok: false } }],
    [{ item: "N-1", outcome: { ok: true } }],
    [null],
  ]) {
    const { desk, ann, op } = await itemWise("look", answer);
    await assert.rejects(call(desk, ann, op, { text: "a" }), TypeError, JSON.stringify(answer));
  }
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("once a caller is admitted, binding a package or providing an op is a defect and throws, and changes nothing", async () => {
  const { ops, notes, ctx } = await world();
  const ann = await ctx("session-ann");
  assert.throws(() => bind(ops, "late"), TypeError);
  assert.throws(() => provideOp(notes, opOf("look"), answering(1), null, null), TypeError);
  assert.deepEqual(offered(ops, ann), []);
});

// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
test("a class the op does not list is refused naming the class, and the handler does not run", async () => {
  const { ops, notes, desk } = await world();
  const provided = (Object.keys(PRESENTED) as CallerClass[]).map((admitted) => {
    const runs: string[] = [];
    const op = opOf("look", { name: `note_by_${admitted}`, classes: [admitted] });
    value(provideOp(notes, op, answering(1, runs), null, null));
    return { admitted, op, runs };
  });
  const all = await contexts(ops);
  for (const { admitted, op, runs } of provided) {
    for (const [cls, ctx] of Object.entries(all)) {
      const answer = await call(desk, ctx, op, { text: cls });
      if (cls === admitted) assert.deepEqual(answer, { ok: true, value: 1 });
      else assert.deepEqual(answer, { ok: false, code: "class_refused", refusedClass: cls }, `${admitted}/${cls}`);
    }
    assert.deepEqual(runs, [admitted]);
  }
});

// canon:ecaq42 — No operator bearer token delivers an authored act
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
test("the operator's class is refused, by name, an authored act that does not name it, and takes one that does", async () => {
  const { notes, desk, ctx } = await world();
  const vote = opOf("authored", { name: "admin_endorse", classes: ["interface"], weight: REASONED });
  const invite = opOf("authored", {
    name: "member_invite",
    classes: ["interface", "operator"],
    weight: { rung: null, ground: "who_may_act", neverUndone: false, effectOutside: false },
  });
  value(provideOp(notes, vote, answering(1), null, null));
  value(provideOp(notes, invite, answering(2), null, null));
  const operator = await ctx("operator-token");
  assert.deepEqual(await call(desk, operator, vote, { text: "a" }), {
    ok: false,
    code: "class_refused",
    refusedClass: "operator",
  });
  assert.deepEqual(await call(desk, operator, invite, { text: "a" }), {
    ok: true,
    value: { written: 2, by: "operator", at: "2026-12-21T09:30:00.250Z" },
  });
  assert.equal((await call(desk, await ctx("session-ann"), vote, { text: "a" })).ok, true);
});

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
test("the assistant is refused every authored op, whatever its class list says", async () => {
  const { notes, desk, ctx } = await world();
  const runs: string[] = [];
  // A declaration cannot admit the assistant to an authored op; the fence holds without the declaration's check too.
  const op = opOf("authored", { name: "note_add", classes: ["interface"], weight: REASONED });
  value(provideOp(notes, op, answering(1, runs), null, null));
  assert.deepEqual(await call(desk, await ctx("ai-ann"), op, { text: "a" }), {
    ok: false,
    code: "assistant_fenced",
    refusedClass: "assistant",
  });
  assert.deepEqual(runs, []);
});

// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
test("an attested op is refused to every caller but a person's own signed-in session", async () => {
  const { ops, notes, desk, ctx } = await world();
  const op = opOf("authored", { name: "finding_ratify", classes: ["interface"], weight: ATTESTED });
  value(provideOp(notes, op, answering(1), null, null));
  for (const [cls, context] of Object.entries(await contexts(ops))) {
    if (cls === "interface") continue;
    const code = cls === "assistant" ? "assistant_fenced" : "session_required";
    assert.deepEqual(await call(desk, context, op, { text: "a" }), { ok: false, code, refusedClass: cls }, cls);
  }
  assert.deepEqual(await call(desk, await ctx("sessionless-interface"), op, { text: "a" }), {
    ok: false,
    code: "session_required",
    refusedClass: "interface",
  });
  assert.equal((await call(desk, await ctx("session-ann"), op, { text: "a" })).ok, true);
});

test("admission stops at the first refusal: dependency, provision, the assistant's fence, the session, the class list", async () => {
  const { ops, notes, desk, ctx } = await world();
  const other = bind(ops, "other");
  const attested = opOf("authored", { name: "finding_ratify", classes: ["interface"], weight: ATTESTED });
  const unprovided = opOf("authored", { name: "finding_reopen", classes: ["interface"], weight: ATTESTED });
  value(provideOp(notes, attested, answering(1), null, null));
  const ai = await ctx("ai-ann");
  const scheduler = await ctx("scheduler-key");
  refusedWith(await call(other, ai, attested, { text: "a" }), "not_a_dependency");
  refusedWith(await call(desk, ai, unprovided, { text: "a" }), "op_unprovided");
  refusedWith(await call(desk, ai, attested, { text: "a" }), "assistant_fenced");
  refusedWith(await call(desk, scheduler, attested, { text: "a" }), "session_required");
});

// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
test("a class no op names yet is refused by the attested fence and by every class list", async () => {
  const { notes, desk, ctx } = await world();
  const read = opOf("look");
  const attested = opOf("authored", { name: "finding_ratify", classes: ["interface"], weight: ATTESTED });
  value(provideOp(notes, read, answering(1), null, null));
  value(provideOp(notes, attested, answering(1), null, null));
  const token = await ctx("member-token");
  assert.deepEqual(await call(desk, token, read, { text: "a" }), {
    ok: false,
    code: "class_refused",
    refusedClass: "member_token",
  });
  assert.deepEqual(await call(desk, token, attested, { text: "a" }), {
    ok: false,
    code: "session_required",
    refusedClass: "member_token",
  });
});

// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
test("a member away carries their own sight and no session, and reaches no op, a look included, by any way", async () => {
  const { ops, notes, desk, ctx } = await world();
  const runs: string[] = [];
  const standing = async () => {
    runs.push("standing");
    return [];
  };
  const read = opOf("look", { target: "note" });
  const edit = opOf("authored", { name: "note_edit", classes: ["interface"], weight: REASONED, dryRun: true });
  const attested = opOf("authored", { name: "finding_ratify", classes: ["interface"], weight: ATTESTED });
  value(provideOp(notes, read, answering(1, runs), null, standing));
  value(provideOp(notes, edit, answering(1, runs), async () => [], null));
  value(provideOp(notes, attested, answering(1, runs), null, null));
  const away = value(await admitPackageCaller(desk, "away-ann"));
  assert.deepEqual([away.caller, away.away, away.session, away.run], ["ann", true, null, null]);
  assert.deepEqual(away.sight, (await ctx("session-ann")).sight);
  assert.equal((await ctx("session-ann")).away, false);
  const refused = { ok: false, code: "session_required", refusedClass: "interface" };
  for (const op of [read, edit, attested]) assert.deepEqual(await call(desk, away, op, { text: "a" }), refused);
  assert.deepEqual(await dryRun(desk, away, edit, { text: "a" }), refused);
  assert.deepEqual(await needs(desk, away, { kind: "note" as TargetKind, id: id("N-1") }), []);
  assert.deepEqual(offered(ops, away), []);
  assert.deepEqual(runs, []);
});

// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
test("a dry run answers the refusals its owner foresees, in order, with their items, after the same admission", async () => {
  const { notes, desk, ctx } = await world();
  const runs: string[] = [];
  const op = opOf("authored", { name: "note_edit", classes: ["interface"], weight: REASONED, dryRun: true });
  value(
    provideOp(
      notes,
      op,
      answering(1, runs),
      async (_ctx, args) => [
        { code: "text_too_long", items: [id("N-1")] },
        ...(args.text === "" ? [{ code: "text_missing" as const }] : []),
      ],
      null,
    ),
  );
  const plain = opOf("look", { name: "note_read" });
  value(provideOp(notes, plain, answering(1), null, null));
  assert.deepEqual(await dryRun(desk, await ctx("session-ann"), op, { text: "" }), {
    ok: true,
    value: [{ code: "text_too_long", items: ["N-1"] }, { code: "text_missing" }],
  });
  refusedWith(await dryRun(desk, await ctx("ai-ann"), op, { text: "" }), "assistant_fenced");
  assert.deepEqual(runs, []);
  refusedWith(await dryRun(desk, await ctx("session-ann"), plain, { text: "" }), "dry_run_absent");
  refusedWith(await dryRun(desk, await ctx("operator-token"), op, { text: "" }), "class_refused");
});

// canon:74nses — An act the caller's class would be refused is not offered to that class
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
test("each class is offered exactly the provided ops it would be admitted to, by name, with what each publishes", async () => {
  const { ops, notes } = await world();
  const read = opOf("look", { name: "note_read" });
  const add = opOf("authored", { name: "note_add", classes: ["interface", "operator"], weight: REASONED });
  const ratify = opOf("authored", { name: "finding_ratify", classes: ["interface"], weight: ATTESTED });
  const draft = opOf("propose", { name: "draft_propose", classes: ["assistant", "interface"] });
  opOf("look", { name: "never_provided" });
  for (const op of [read, add, ratify, draft]) value(provideOp(notes, op, answering(1), null, null));
  const names = async (presented: unknown) => offered(ops, await contextOf(ops, presented)).map((op) => op.name);
  assert.deepEqual(await names("session-ann"), ["draft_propose", "finding_ratify", "note_add", "note_read"]);
  assert.deepEqual(await names("sessionless-interface"), ["draft_propose", "note_add", "note_read"]);
  assert.deepEqual(await names("ai-ann"), ["draft_propose", "note_read"]);
  assert.deepEqual(await names("operator-token"), ["note_add", "note_read"]);
  assert.deepEqual(await names(undefined), ["note_read"]);
  const [published] = offered(ops, await contextOf(ops, "operator-token"));
  assert.deepEqual(published?.weight, REASONED);
});

// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
// canon:0j14dc — What an act needs is published for who is asking and the object as it stands
test("for an object, each admitted act of a dependency on its kind is published with its standing check's refusals", async () => {
  const { ops, notes, desk, ctx } = await world();
  const other = bind(ops, "other");
  const asked: string[] = [];
  const locked = async (context: CallContext, target: string) => {
    asked.push(`${context.caller}:${target}`);
    return target === "N-1" ? [{ code: "note_locked" as const, items: [id(target)] }] : [];
  };
  const edit = opOf("authored", { name: "note_edit", classes: ["interface"], weight: REASONED, target: "note" });
  const flag = opOf("propose", { name: "note_flag", target: "note" });
  const tag = opOf("authored", { name: "tag_edit", classes: ["interface"], weight: REASONED, target: "tag" });
  value(provideOp(notes, edit, answering(1), null, locked));
  value(provideOp(notes, flag, answering(1), null, async () => []));
  value(provideOp(notes, tag, answering(1), null, locked));
  const otherOp = opOf("look", { owner: pkg("other"), name: "other_note", target: "note" });
  value(provideOp(other, otherOp, answering(1), null, locked));
  const note = { kind: "note" as TargetKind, id: id("N-1") };
  const ann = await needs(desk, await ctx("session-ann"), note);
  assert.deepEqual(
    ann.map((act) => [act.op.name, act.refusals]),
    [
      ["note_edit", [{ code: "note_locked", items: ["N-1"] }]],
      ["note_flag", []],
    ],
  );
  const ai = await needs(desk, await ctx("ai-ann"), note);
  assert.deepEqual(
    ai.map((act) => act.op.name),
    ["note_flag"],
  );
  assert.deepEqual(asked, ["ann:N-1"]);
  assert.deepEqual(await needs(desk, await ctx("session-ann"), { kind: "folder" as TargetKind, id: id("F-1") }), []);
});

test("a context made anywhere but admission, or by another kernel, is a defect and throws", async () => {
  const { ops, notes, desk } = await world();
  const op = opOf("look");
  value(provideOp(notes, op, answering(1), null, null));
  const forged = {
    caller: "ann",
    class: "interface",
    sight: { projects: "all", skeleton: [], administers: true },
    session: null,
  };
  await assert.rejects(call(desk, forged as unknown as CallContext, op, { text: "a" }), TypeError);
  const elsewhere = readyOps().ops;
  const theirs = await contextOf(elsewhere, "session-ann");
  await assert.rejects(call(desk, theirs, op, { text: "a" }), TypeError);
  assert.throws(() => offered(ops, theirs), TypeError);
});

test("a handler's throw is a defect: it reaches the caller as thrown, never as a refusal", async () => {
  const { notes, desk, ctx } = await world();
  const op = opOf("look");
  value(
    provideOp(
      notes,
      op,
      async () => {
        throw new RangeError("broken");
      },
      null,
      null,
    ),
  );
  await assert.rejects(call(desk, await ctx("session-ann"), op, { text: "a" }), RangeError);
});
