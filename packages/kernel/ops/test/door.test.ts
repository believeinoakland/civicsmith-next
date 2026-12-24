// The door: a request from outside, read, admitted and answered by the same path as a package's call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import {
  call,
  createOps,
  type DoorRequest,
  provideOp,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  serve,
} from "../contract.ts";
import {
  ATTESTED,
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
  resolve,
  SOURCE_KEY,
  testClock,
  value,
} from "./support.ts";

const request = (parts: Partial<DoorRequest>): DoorRequest => ({
  op: undefined,
  args: undefined,
  credential: undefined,
  dryRun: undefined,
  target: undefined,
  ...parts,
});

const AGAIN = "2026-12-21T09:45:00Z" as Instant;

/** A kernel whose `notes` provides a look, an authored op with a dry run and a target, and an attested op. */
function world() {
  const { ops, clock } = readyOps();
  const notes = bind(ops, "notes");
  const runs: unknown[] = [];
  value(
    provideOp(
      notes,
      opOf("look"),
      async (ctx, args) => {
        runs.push(args);
        return { ok: true, value: { read: args.text, by: ctx.caller } };
      },
      null,
      null,
    ),
  );
  value(
    provideOp(
      notes,
      opOf("authored", { name: "note_edit", classes: ["interface"], weight: REASONED, dryRun: true, target: "note" }),
      async (_ctx, args) => {
        runs.push(args);
        return args.text === "locked"
          ? {
              ok: false,
              code: "note_locked",
              items: [id("N-1")],
              heldFor: "scanner_down",
              browser: "stopped",
              askAgain: AGAIN,
            }
          : { ok: true, value: { edited: args.text } };
      },
      async (_ctx, args) => (args.text === "locked" ? [{ code: "note_locked", items: [id("N-1")] }] : []),
      async (_ctx, target) => (target === "N-1" ? [{ code: "note_locked", items: [target] }] : []),
    ),
  );
  value(
    provideOp(
      notes,
      opOf("authored", { name: "finding_ratify", classes: ["interface"], weight: ATTESTED }),
      async () => ({ ok: true, value: true }),
      null,
      null,
    ),
  );
  // A package nobody depends on: the door reaches its ops all the same.
  const loose = bind(ops, "loose");
  value(
    provideOp(
      loose,
      opOf("look", { owner: pkg("loose"), name: "loose_note", target: "note" }),
      async () => ({ ok: true, value: 0 }),
      null,
      async () => [],
    ),
  );
  return { ops, clock, runs };
}

// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
test("a call through the door is parsed, admitted and run, an authored op answering its receipt", async () => {
  const { ops, runs } = world();
  assert.deepEqual(await serve(ops, request({ op: "note_read", args: { text: "a" }, credential: "ai-ann" })), {
    ok: true,
    value: { read: "a", by: "ai-1" },
  });
  assert.deepEqual(await serve(ops, request({ op: "note_edit", args: { text: "b" }, credential: "session-ann" })), {
    ok: true,
    value: { written: { edited: "b" }, by: "ann", at: "2026-12-21T09:30:00.250Z" },
  });
  assert.deepEqual(runs, [{ text: "a" }, { text: "b" }]);
});

test("a stranger presents nothing and reaches only what admits the stranger's class", async () => {
  const { ops } = world();
  assert.equal((await serve(ops, request({ op: "note_read", args: { text: "a" } }))).ok, true);
  assert.deepEqual(await serve(ops, request({ op: "note_edit", args: { text: "a" } })), {
    ok: false,
    code: "class_refused",
    refusedClass: "stranger",
  });
});

test("a request whose parts are not of their types, or that asks both a call and an object's needs, is malformed", async () => {
  const { ops, runs } = world();
  const malformed: readonly DoorRequest[] = [
    request({}),
    request({ op: 3, credential: "session-ann" }),
    request({ op: "note_read", dryRun: "yes" }),
    request({ op: "note_read", target: { kind: "note", id: "N-1" } }),
    request({ args: {}, target: { kind: "note", id: "N-1" } }),
    request({ dryRun: false, target: { kind: "note", id: "N-1" } }),
    request({ target: { kind: "Note", id: "N-1" } }),
    request({ target: { kind: "note", id: "" } }),
    request({ target: { kind: "note" } }),
    request({ target: "note" }),
    request({ target: null }),
    request({ target: Object.create({ kind: "note", id: "N-1" }) }),
    null as unknown as DoorRequest,
  ];
  for (const asked of malformed) refusedWith(await serve(ops, asked), "door_malformed", JSON.stringify(asked));
  assert.deepEqual(runs, []);
});

test("the door refuses every request until the seam is registered, and answers the resolver's and producer's codes", async () => {
  const unready = createOps<ResolverCode, ProducerCode>(testClock());
  refusedWith(await serve(unready, request({ op: "note_read", args: { text: "a" } })), "admission_unready");
  value(registerClassResolver(unready, resolve));
  value(registerSightProducer(unready, produce));
  refusedWith(
    await serve(unready, request({ op: "note_read", args: { text: "a" } })),
    "admission_unready",
    "with no key of caller sources",
  );
  const { ops } = world();
  refusedWith(
    await serve(ops, request({ op: "note_read", args: { text: "a" }, credential: "forged" })),
    "credential_unknown",
  );
  refusedWith(
    await serve(ops, request({ op: "note_read", args: { text: "a" }, credential: "inactive" })),
    "member_inactive",
  );
});

test("an op of no registered name is unknown, an inherited name included", async () => {
  const { ops } = world();
  for (const op of ["note_gone", "constructor", "__proto__", "toString"])
    refusedWith(await serve(ops, request({ op, args: { text: "a" }, credential: "session-ann" })), "op_unknown", op);
});

test("arguments the op's parser refuses are answered with the op's own code, and nothing runs", async () => {
  const { ops, runs } = world();
  assert.deepEqual(await serve(ops, request({ op: "note_read", args: { txt: "a" }, credential: "session-ann" })), {
    ok: false,
    code: "text_missing",
  });
  assert.deepEqual(runs, []);
});

test("the class is admitted before the arguments are parsed", async () => {
  const { ops } = world();
  assert.deepEqual(await serve(ops, request({ op: "note_edit", args: "junk", credential: "ai-ann" })), {
    ok: false,
    code: "assistant_fenced",
    refusedClass: "assistant",
  });
});

// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
test("the door holds the same fences as a package's call", async () => {
  const { ops } = world();
  for (const credential of ["scheduler-key", "operator-token", "sessionless-interface"])
    refusedWith(
      await serve(ops, request({ op: "finding_ratify", args: { text: "a" }, credential })),
      "session_required",
    );
  assert.deepEqual(await serve(ops, request({ op: "finding_ratify", args: { text: "a" }, credential: "session-bo" })), {
    ok: true,
    value: { written: true, by: "bo", at: "2026-12-21T09:30:00.250Z" },
  });
});

// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
test("an op's own refusal reaches the door with its code, the items it names and why", async () => {
  const { ops } = world();
  assert.deepEqual(
    await serve(ops, request({ op: "note_edit", args: { text: "locked" }, credential: "session-ann" })),
    {
      ok: false,
      code: "note_locked",
      items: ["N-1"],
      heldFor: "scanner_down",
      browser: "stopped",
      askAgain: AGAIN,
    },
  );
});

// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
test("a dry run through the door answers the foreseen refusals and runs nothing; an op without one says so", async () => {
  const { ops, runs } = world();
  assert.deepEqual(
    await serve(ops, request({ op: "note_edit", args: { text: "locked" }, credential: "session-ann", dryRun: true })),
    { ok: true, value: [{ code: "note_locked", items: ["N-1"] }] },
  );
  assert.deepEqual(
    await serve(ops, request({ op: "note_edit", args: { text: "fine" }, credential: "session-ann", dryRun: true })),
    { ok: true, value: [] },
  );
  refusedWith(
    await serve(ops, request({ op: "note_read", args: { text: "a" }, credential: "session-ann", dryRun: true })),
    "dry_run_absent",
  );
  assert.deepEqual(
    await serve(ops, request({ op: "note_edit", args: "junk", credential: "session-ann", dryRun: true })),
    { ok: false, code: "text_missing" },
  );
  assert.deepEqual(runs, []);
});

// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
test("an object's needs at the door span every package's ops its kind and the caller's class reach", async () => {
  const { ops } = world();
  const asked = async (credential: unknown, objectId: string) => {
    const answer = await serve(ops, request({ credential, target: { kind: "note", id: objectId } }));
    assert.ok(answer.ok);
    return answer.value;
  };
  const ann = (await asked("session-ann", "N-1")) as readonly { op: { name: string }; refusals: unknown }[];
  assert.deepEqual(
    ann.map((act) => [act.op.name, act.refusals]),
    [
      ["loose_note", []],
      ["note_edit", [{ code: "note_locked", items: ["N-1"] }]],
    ],
  );
  const ai = (await asked("ai-ann", "N-2")) as readonly { op: { name: string } }[];
  assert.deepEqual(
    ai.map((act) => act.op.name),
    ["loose_note"],
  );
});

// canon:86wenk — An AI credential sees no more than the one it acts for
test("a refusal at the door carries its code alone, whatever detail the resolver, the producer or the parser gives", async () => {
  const ops = createOps<ResolverCode, ProducerCode>(testClock());
  const detail = { count: 3, exists: true, project: "PRJ-2026-0009" };
  value(
    registerClassResolver(ops, async (presented) =>
      presented === "forged" ? ({ ok: false, code: "credential_unknown", ...detail } as never) : resolve(presented),
    ),
  );
  value(
    registerSightProducer(ops, (caller) =>
      caller.caller === "dee" ? ({ ok: false, code: "member_inactive", ...detail } as never) : produce(caller),
    ),
  );
  value(registerSourceKey(ops, SOURCE_KEY));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  const notes = bind(ops, "notes");
  const op = opOf("look", { parse: () => ({ ok: false, code: "text_missing", ...detail }) as never });
  value(provideOp(notes, op, async () => ({ ok: true, value: 1 }), null, null));
  const asked = (credential: string) => serve(ops, request({ op: "note_read", args: { text: "a" }, credential }));
  assert.deepEqual(await asked("forged"), { ok: false, code: "credential_unknown" });
  assert.deepEqual(await asked("inactive"), { ok: false, code: "member_inactive" });
  assert.deepEqual(await asked("ai-ann"), { ok: false, code: "text_missing" });
});

test("the door carries a digest of the request's address as the call's source, never the address", async () => {
  const { ops } = readyOps();
  const notes = bind(ops, "notes");
  value(provideOp(notes, opOf("look"), async (ctx) => ({ ok: true, value: ctx.source }), null, null));
  const sourceOf = async (source: unknown) => {
    const answer = await serve(
      ops,
      request({ op: "note_read", args: { text: "a" }, credential: "session-ann", source }),
    );
    return value(answer) as string | null;
  };
  const first = await sourceOf("203.0.113.7");
  assert.match(String(first), /^[0-9a-f]{64}$/);
  assert.equal(String(first).includes("203.0.113.7"), false);
  assert.equal(await sourceOf(" 203.0.113.7 "), first, "the same address gives the same source");
  assert.notEqual(await sourceOf("203.0.113.8"), first, "another address gives another");
  for (const none of [undefined, "", "  ", 7, null, { address: "203.0.113.7" }])
    assert.equal(await sourceOf(none), null, `no source from ${JSON.stringify(none)}`);
  const ctx = await contextOf(ops, "session-ann");
  assert.equal(ctx.source, null, "a context made outside the door carries none");
});

test("the source is keyed: without the key, trying the address does not give it, and another key gives another", async () => {
  const sources = async (key: string, address: string) => {
    const ops = createOps<ResolverCode, ProducerCode>(testClock());
    value(registerClassResolver(ops, resolve));
    value(registerSightProducer(ops, produce));
    value(registerSourceKey(ops, key));
    const notes = bind(ops, "notes");
    value(provideOp(notes, opOf("look"), async (ctx) => ({ ok: true, value: ctx.source }), null, null));
    return value(
      await serve(ops, request({ op: "note_read", args: { text: "a" }, credential: "session-ann", source: address })),
    );
  };
  const address = "203.0.113.7";
  const keyed = await sources(SOURCE_KEY, address);
  for (const unkeyed of [
    sha256(address),
    sha256(`caller-source\u0000${address}`),
    sha256(`\u0000caller-source\u0000${address}`),
  ])
    assert.notEqual(keyed, unkeyed);
  assert.equal(await sources(SOURCE_KEY, address), keyed, "the same key gives the same source");
  assert.notEqual(await sources(`another ${SOURCE_KEY}`, address), keyed, "another key gives another");
});

test("the key of caller sources is registered once, and only as text of at least 32 characters", () => {
  const ops = createOps<ResolverCode, ProducerCode>(testClock());
  for (const malformed of [undefined, 7, "", "x".repeat(31)])
    refusedWith(registerSourceKey(ops, malformed), "source_key_malformed", String(malformed));
  value(registerSourceKey(ops, "x".repeat(32)));
  refusedWith(registerSourceKey(ops, SOURCE_KEY), "source_key_registered");
});

/** A kernel whose `keys` gives and takes back a key, whose `desk` does so for a member by calling it, and whose check of
 *  passwords knows ann's; and every password it judged. */
function asking() {
  const { ops } = readyOps();
  const keys = bind(ops, "keys");
  const desk = bind(ops, "desk", ["keys"]);
  const judged: unknown[] = [];
  const key = opOf("authored", {
    owner: pkg("keys"),
    name: "key_set",
    classes: ["interface", "operator"],
    weight: { rung: null, ground: "who_may_act", neverUndone: false, effectOutside: false },
    asksPassword: ({ text }) => text === "give",
    dryRun: true,
  });
  value(
    provideOp(
      keys,
      key,
      async (_ctx, { text }) => ({ ok: true, value: text }),
      async () => [],
      null,
    ),
  );
  value(
    provideOp(
      desk,
      opOf("authored", { owner: pkg("desk"), name: "desk_hand", classes: ["interface"], weight: REASONED }),
      async (ctx, args) => {
        const given = await call(desk, ctx, key, args);
        return given.ok ? { ok: true, value: true } : { ok: false, code: given.code as "note_locked" };
      },
      null,
      null,
    ),
  );
  const register = () =>
    registerPasswordCheck(ops, async (ctx, password) => {
      judged.push(password);
      return password === `${ctx.caller}'s` ? { ok: true, value: true } : { ok: false, code: "password_wrong" };
    });
  const ask = async (op: string, text: string, more: Partial<DoorRequest> = {}) => {
    const said = await serve(ops, request({ op, args: { text }, credential: "session-ann", ...more }));
    return said.ok ? "accepted" : said.code;
  };
  return { ask, judged, register };
}

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
test("an act that asks for the password runs only once the member gave their own, for that request alone", async () => {
  const { ask, judged, register } = asking();
  assert.equal(await ask("key_set", "give", { password: "ann's" }), "admission_unready", "with nobody to judge it");
  value(register());
  refusedWith(register(), "password_check_registered");
  assert.equal(await ask("key_set", "give"), "password_required");
  assert.deepEqual(judged, [], "one not given is no attempt");
  assert.equal(await ask("key_set", "give", { password: "bo's" }), "password_wrong");
  assert.equal(await ask("key_set", "give", { password: "ann's" }), "accepted");
  assert.equal(await ask("key_set", "give"), "password_required", "the next request is asked again");
  assert.equal(judged.length, 2);
  assert.equal(await ask("key_set", "take"), "accepted", "taking back asks nothing");
  assert.equal(await ask("key_set", "give", { credential: "operator-token" }), "accepted", "a machine has none");
  assert.equal(await ask("key_set", "give", { dryRun: true }), "accepted", "a dry run writes nothing");
});

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
test("an act that asks for the password can't be reached without it through another package's act", async () => {
  const { ask, register } = asking();
  value(register());
  assert.equal(await ask("desk_hand", "give"), "password_required");
  assert.equal(await ask("desk_hand", "take"), "accepted");
});
