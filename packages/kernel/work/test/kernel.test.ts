// Binding asking packages, registering routes, asking for work and handing it over to the assistant.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  askForWork,
  bindWorkPackage,
  type HandOver,
  isMadeAbout,
  newProposalId,
  newRequestId,
  parseWorkProposalId,
  parseWorkRequestId,
  type Route,
  registerRoute,
  registerRunQuestions,
  type WorkRequest,
  type WorkRequestId,
} from "../contract.ts";
import {
  assistantRoute,
  contexts,
  kernel,
  kindOf,
  memberRoute,
  pkg,
  refusedWith,
  type Taken,
  value,
} from "./support.ts";

const ctxs = await contexts();
const SUBJECT = "FND-2026-0001" as Id<string>;

/** A kernel with `finds` bound to its one kind, and the routes given registered. */
function ready(...routes: Parameters<typeof registerRoute>[1][]) {
  const work = kernel();
  const kind = kindOf(pkg("finds"), "find_records");
  const hold = value(bindWorkPackage(work, pkg("finds"), [kind]));
  for (const route of routes) value(registerRoute(work, route));
  return { work, kind, hold };
}

function only(taken: readonly Taken[]): Taken {
  assert.equal(taken.length, 1);
  const [first] = taken;
  assert.ok(first !== undefined);
  return first;
}

// ---- what a proposal is about ----

test("a proposal is about the project it is held for and the question of its run, each only where the call sees that", () => {
  const { work, hold } = ready();
  const [mine, hidden] = ["PROJ-2026-0001", "PROJ-2026-0002"] as Id<string>[];
  const [open, kept] = ["QUES-2026-0001", "QUES-2026-0002"] as Id<string>[];
  const ctx = {
    ...ctxs.interface,
    sight: { projects: [mine as Id<string>], skeleton: [], administers: false },
  } as CallContext;
  const about = (by: string, project: string | null, asked: readonly string[] | null) =>
    isMadeAbout(hold, ctx, { by, project }, asked);
  assert.equal(about("ai:1", null, [String(open)]), false, "nothing says yet what a run was over");

  const over: Record<string, Id<string> | undefined> = { "ai:1": open, "ai:2": kept };
  const questions = { over: (by: string) => over[by] ?? null, sees: (_: unknown, id: Id<string>) => id === open };
  value(registerRunQuestions(work, questions));
  refusedWith(registerRunQuestions(work, questions), "run_questions_registered");
  const every = [mine, hidden, open, kept].map(String);
  assert.deepEqual(
    (["ai:1", "ai:2", "ai:3", "ann"] as const).map((by) => [about(by, null, every), about(by, null, null)]),
    [
      [true, true],
      [false, true],
      [false, true],
      [false, true],
    ],
  );
  assert.deepEqual([about("ann", String(mine), every), about("ann", String(hidden), every)], [true, false]);
  assert.equal(about("ai:1", String(mine), [String(open)]), true, "held for a project, and sent over a question");
  assert.equal(about("ai:1", String(mine), [String(hidden), String(kept)]), false, "about neither");
});

// ---- binding ----

test("a package is bound once; a second binding of the same name is refused", () => {
  const work = kernel();
  value(bindWorkPackage(work, pkg("finds"), [kindOf(pkg("finds"), "find_records")]));
  refusedWith(bindWorkPackage(work, pkg("finds"), []), "work_package_bound");
  value(bindWorkPackage(work, pkg("checks"), []));
});

test("a kind whose receiving op is another package's is refused, and nothing of the binding is kept", async () => {
  const work = kernel();
  const own = kindOf(pkg("finds"), "find_records");
  refusedWith(bindWorkPackage(work, pkg("finds"), [own, kindOf(pkg("checks"), "check_claims")]), "work_kind_not_owned");
  // The refused binding left neither the package nor its own kind behind.
  value(bindWorkPackage(work, pkg("finds"), [own]));
});

test("a kind's name another kind holds is refused, naming its owner, whether in another package or the same list", () => {
  const work = kernel();
  value(bindWorkPackage(work, pkg("finds"), [kindOf(pkg("finds"), "find_records")]));
  const taken = bindWorkPackage(work, pkg("checks"), [kindOf(pkg("checks"), "find_records")]);
  refusedWith(taken, "work_kind_taken");
  assert.equal(!taken.ok && taken.heldBy, pkg("finds"));
  const twice = bindWorkPackage(work, pkg("pursuits"), [
    kindOf(pkg("pursuits"), "pursue_lead"),
    kindOf(pkg("pursuits"), "pursue_lead"),
  ]);
  refusedWith(twice, "work_kind_taken");
  assert.equal(!twice.ok && twice.heldBy, pkg("pursuits"));
  // Neither refused binding kept its package.
  value(bindWorkPackage(work, pkg("checks"), []));
  value(bindWorkPackage(work, pkg("pursuits"), []));
});

// ---- routes ----

test("one route of each kind is registered; a second of either kind is refused", () => {
  const work = kernel();
  value(registerRoute(work, memberRoute().route));
  value(registerRoute(work, assistantRoute().route));
  refusedWith(registerRoute(work, memberRoute().route), "route_registered");
  refusedWith(registerRoute(work, assistantRoute().route), "route_registered");
});

test("the member's route is given its hand-over once, as it is registered; a route refused is given none", () => {
  const work = kernel();
  const first = memberRoute();
  const second = memberRoute();
  value(registerRoute(work, first.route));
  refusedWith(registerRoute(work, second.route), "route_registered");
  assert.deepEqual([first.handOvers.length, second.handOvers.length], [1, 0]);
});

test("a member's route that takes no hand-over is a defect, and is not registered", () => {
  const work = kernel();
  const unready = { route: "member", take: memberRoute().route.take } as unknown as Route;
  assert.throws(() => registerRoute(work, unready), TypeError);
  value(registerRoute(work, memberRoute().route));
});

test("a route that takes no request is a defect, and is not registered", () => {
  const work = kernel();
  const member = { route: "member", registered: () => undefined } as unknown as Route;
  assert.throws(() => registerRoute(work, member), TypeError);
  assert.throws(() => registerRoute(work, { route: "assistant" } as unknown as Route), TypeError);
  value(registerRoute(work, memberRoute().route));
  value(registerRoute(work, assistantRoute().route));
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("a member's route whose hand-over is taken by a promise, or fails, is not registered, and its hand-over is dead", async () => {
  const unhandled: unknown[] = [];
  const note = (reason: unknown) => void unhandled.push(reason);
  process.on("unhandledRejection", note);
  try {
    const failings: ((given: HandOver[], handOver: HandOver) => unknown)[] = [
      async (given, handOver) => {
        given.push(handOver);
        throw new Error("lost");
      },
      (given, handOver) => {
        given.push(handOver);
        throw new Error("at once");
      },
    ];
    for (const failing of failings) {
      const { work } = ready(assistantRoute().route);
      const given: HandOver[] = [];
      const broken = { ...memberRoute().route, registered: (handOver: HandOver) => failing(given, handOver) } as Route;
      assert.throws(() => registerRoute(work, broken));
      const sound = memberRoute();
      value(registerRoute(work, sound.route));
      await assert.rejects(handOverOf(given)(ctxs.interface, KEPT), TypeError);
      value(await handOverOf(sound.handOvers)(ctxs.interface, KEPT));
    }
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(unhandled, [], "the failure is thrown at registration, never left to no one");
  } finally {
    process.off("unhandledRejection", note);
  }
});

// ---- asking ----

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("a request goes to the member's route with the asking call's context, even with the assistant's route registered", async () => {
  const member = memberRoute();
  const assistant = assistantRoute();
  const { kind, hold } = ready(member.route, assistant.route);
  const asked = value(await askForWork(hold, ctxs.interface, kind, { question: "who signed?" }, SUBJECT));
  const taken = only(member.taken);
  assert.equal(taken.ctx, ctxs.interface);
  assert.deepEqual(taken.request, {
    id: asked.request,
    kind: "find_records",
    receiver: "find_records_receive",
    ask: { question: "who signed?" },
    subject: SUBJECT,
  });
  assert.equal(assistant.taken.length, 0);
});

// canon:xrdpye — A member's standing question that runs without a member's act only reads
test("asking for work in a call made for a member who is away is a defect, and reaches no route", async () => {
  const member = memberRoute();
  const { kind, hold } = ready(member.route, assistantRoute().route);
  await assert.rejects(askForWork(hold, ctxs.away, kind, { question: "q" }, SUBJECT), /away/);
  assert.equal(member.taken.length, 0);
});

test("a request is answered by its id, which reads back as a request id, and each request has its own", async () => {
  const member = memberRoute();
  const { kind, hold } = ready(member.route);
  const ids = new Set<string>();
  for (let i = 0; i < 5; i++) {
    const { request } = value(await askForWork(hold, ctxs.scheduler, kind, { question: `q${i}` }, null));
    assert.equal(value(parseWorkRequestId(request)), request);
    ids.add(request);
  }
  assert.equal(ids.size, 5);
  assert.equal(member.taken.length, 5);
  assert.equal(member.taken[0]?.request.subject, null);
});

test("a request's id is drawn from the randomness given", async () => {
  const member = memberRoute();
  const { kind, hold } = ready(member.route);
  const { request } = value(await askForWork(hold, ctxs.interface, kind, { question: "q" }, null));
  assert.equal(request, "work-000102030405060708090a0b0c0d0e0f");
});

test("an id drawn first is the one the route is given and the one answered", async () => {
  const member = memberRoute();
  const { kind, hold } = ready(member.route);
  const drawn = newRequestId(hold);
  const { request } = value(await askForWork(hold, ctxs.interface, kind, { question: "q" }, null, drawn));
  assert.equal(request, drawn);
  assert.equal(only(member.taken).request.id, drawn);
});

test("asking with an id not in the form work makes is a defect, and reaches no route", async () => {
  const member = memberRoute();
  const { kind, hold } = ready(member.route);
  const made = newProposalId(hold) as string as WorkRequestId;
  await assert.rejects(askForWork(hold, ctxs.interface, kind, { question: "q" }, null, made), TypeError);
  assert.equal(member.taken.length, 0);
});

test("a request is plain data that does not change when the asker changes what it asked", async () => {
  const member = memberRoute();
  const { kind, hold } = ready(member.route);
  // Parsed from outside, so `__proto__` is an own key, as JSON carries it.
  const ask = JSON.parse('{"question":"who signed?","__proto__":{"polluted":true}}') as { question: string };
  value(await askForWork(hold, ctxs.interface, kind, ask, null));
  ask.question = "changed";
  const { request } = only(member.taken);
  assert.deepEqual(JSON.parse(JSON.stringify(request)), request);
  assert.equal((request.ask as { question: string }).question, "who signed?");
  assert.deepEqual(Object.keys(request.ask as object), ["question", "__proto__"]);
  assert.equal(Object.getPrototypeOf(request.ask), Object.prototype);
});

test("a kind the package did not bind is not asked, and no route is reached", async () => {
  const member = memberRoute();
  const { work, hold } = ready(member.route);
  const other = kindOf(pkg("checks"), "check_claims");
  value(bindWorkPackage(work, pkg("checks"), [other]));
  refusedWith(await askForWork(hold, ctxs.interface, other, { question: "q" }, null), "kind_not_asked");
  // A kind of the same name declared again with another receiver is not the bound kind either.
  const lookalike = kindOf(pkg("checks"), "find_records");
  refusedWith(await askForWork(hold, ctxs.interface, lookalike, { question: "q" }, null), "kind_not_asked");
  assert.equal(member.taken.length, 0);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("with no member's route a request is refused, even with the assistant's route registered", async () => {
  const assistant = assistantRoute();
  const { kind, hold } = ready(assistant.route);
  refusedWith(await askForWork(hold, ctxs.interface, kind, { question: "q" }, null), "route_absent");
  assert.equal(assistant.taken.length, 0);
});

test("a request refused, for want of a member's route or of the kind, still closes binding and registering", async () => {
  const absent = ready();
  refusedWith(await askForWork(absent.hold, ctxs.interface, absent.kind, { question: "q" }, null), "route_absent");
  assert.throws(() => registerRoute(absent.work, memberRoute().route), TypeError);
  assert.throws(() => bindWorkPackage(absent.work, pkg("checks"), []), TypeError);
  const unasked = ready(memberRoute().route);
  const other = kindOf(pkg("checks"), "check_claims");
  refusedWith(await askForWork(unasked.hold, ctxs.interface, other, { question: "q" }, null), "kind_not_asked");
  assert.throws(() => bindWorkPackage(unasked.work, pkg("checks"), [other]), TypeError);
});

test("the member's route's refusal reaches the asker as its own code", async () => {
  const { kind, hold } = ready(memberRoute("inbox_full").route);
  refusedWith(await askForWork(hold, ctxs.interface, kind, { question: "q" }, null), "inbox_full" as never);
});

test("a hold and a work kernel expose nothing: no route, kind or kernel is reachable through them", async () => {
  const { work, hold } = ready(memberRoute().route, assistantRoute().route);
  for (const held of [work, hold]) {
    assert.deepEqual(Reflect.ownKeys(held), []);
    for (const name of ["kernel", "assistant", "member", "handOver", "kinds", "packages"])
      assert.equal(Reflect.get(held, name), undefined, name);
  }
  // A lookalike made from a hold's prototype is not a hold, nor one from a kernel's a kernel.
  const lookalike = Object.create(Object.getPrototypeOf(hold));
  const kind = kindOf(pkg("finds"), "find_records");
  await assert.rejects(askForWork(lookalike, ctxs.interface, kind, { question: "q" }, null), TypeError);
  assert.throws(() => registerRoute(Object.create(Object.getPrototypeOf(work)), memberRoute().route), TypeError);
});

test("a proposal's id is drawn from the randomness given, each its own, and only through a package's hold", () => {
  const { hold } = ready();
  const first = newProposalId(hold);
  assert.equal(first, "proposal-000102030405060708090a0b0c0d0e0f");
  assert.equal(value(parseWorkProposalId(first)), first);
  assert.notEqual(newProposalId(hold), first);
  assert.throws(() => newProposalId(Object.create(Object.getPrototypeOf(hold))), TypeError);
});

test("once an id is drawn or a request handed over, binding a package or registering a route is a defect", async () => {
  for (const draw of [newProposalId, newRequestId]) {
    const received = ready();
    draw(received.hold);
    assert.throws(() => bindWorkPackage(received.work, pkg("checks"), []), TypeError);
    assert.throws(() => registerRoute(received.work, memberRoute().route), TypeError);
  }
  const member = memberRoute();
  const { work } = ready(member.route);
  const handOver = handOverOf(member.handOvers);
  refusedWith(await handOver(ctxs.interface, KEPT), "assistant_absent");
  assert.throws(() => registerRoute(work, assistantRoute().route), TypeError);
});

test("once a request is made, binding a package or registering a route is a defect", async () => {
  const { work, kind, hold } = ready(memberRoute().route);
  value(await askForWork(hold, ctxs.interface, kind, { question: "q" }, null));
  assert.throws(() => bindWorkPackage(work, pkg("checks"), []), TypeError);
  assert.throws(() => registerRoute(work, assistantRoute().route), TypeError);
});

// ---- handing over ----

/** The one hand-over a member's route was given. */
function handOverOf(handOvers: readonly HandOver[]): HandOver {
  assert.equal(handOvers.length, 1);
  const [handOver] = handOvers;
  assert.ok(handOver !== undefined);
  return handOver;
}

/** A request the member's route kept before a restart, as it reads it back. */
const KEPT = {
  id: `work-${"0a".repeat(16)}`,
  kind: "find_records",
  receiver: "find_records_receive",
  ask: { question: "who signed?" },
  subject: SUBJECT,
} as unknown as WorkRequest;

/** Asks for one piece of work and returns the hand-over and the request the member's route was given. */
async function asked(...routes: Parameters<typeof registerRoute>[1][]) {
  const member = memberRoute();
  const { kind, hold } = ready(member.route, ...routes);
  value(await askForWork(hold, ctxs.scheduler, kind, { question: "q" }, SUBJECT));
  return { request: only(member.taken).request, handOver: handOverOf(member.handOvers) };
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("a member starting a run hands the request, with the run's context, to the assistant's route", async () => {
  const assistant = assistantRoute();
  const { request, handOver } = await asked(assistant.route);
  value(await handOver(ctxs.interface, request));
  const taken = only(assistant.taken);
  assert.equal(taken.ctx, ctxs.interface);
  assert.deepEqual(taken.request, request);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:xrdpye — A member's standing question that runs without a member's act only reads
test("only a member's own call starts a run: every other class, and a member away, is refused and the assistant takes nothing", async () => {
  const assistant = assistantRoute();
  const { request, handOver } = await asked(assistant.route);
  const others: CallContext[] = [ctxs.assistant, ctxs.scheduler, ctxs.stranger, ctxs.operator, ctxs.away];
  for (const ctx of others) refusedWith(await handOver(ctx, request), "run_not_members", ctx.class);
  assert.equal(assistant.taken.length, 0);
});

test("with no assistant's route a hand-over is refused", async () => {
  const { request, handOver } = await asked();
  refusedWith(await handOver(ctxs.interface, request), "assistant_absent");
});

test("the assistant's route's refusal, as while the team has it disabled, reaches the member as its own code", async () => {
  const { request, handOver } = await asked(assistantRoute(false).route);
  refusedWith(await handOver(ctxs.interface, request), "assistant_disabled" as never);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("a request kept durably and read back is handed over as work made it", async () => {
  const assistant = assistantRoute();
  const { request, handOver } = await asked(assistant.route);
  const readBack = JSON.parse(JSON.stringify(request)) as WorkRequest;
  value(await handOver(ctxs.interface, readBack));
  assert.deepEqual(only(assistant.taken).request, request);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("after a restart, a request kept before it is handed over with no new request made", async () => {
  const member = memberRoute();
  const assistant = assistantRoute();
  ready(member.route, assistant.route);
  value(await handOverOf(member.handOvers)(ctxs.interface, KEPT));
  const taken = only(assistant.taken);
  assert.equal(taken.ctx, ctxs.interface);
  assert.deepEqual(taken.request, KEPT);
  assert.equal(member.taken.length, 0);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
test("a request work did not make is a defect, and the assistant takes nothing", async () => {
  const assistant = assistantRoute();
  const { request, handOver } = await asked(assistant.route);
  const forged: unknown[] = [
    null,
    "work",
    { ...request, id: "nope" },
    { ...request, kind: "unbound_kind" },
    { ...request, receiver: "some_authored_op" },
    { ...request, ask: undefined },
    { ...request, subject: 7 },
  ];
  for (const given of forged)
    await assert.rejects(handOver(ctxs.interface, given as WorkRequest), TypeError, JSON.stringify(given));
  assert.equal(assistant.taken.length, 0);
});
