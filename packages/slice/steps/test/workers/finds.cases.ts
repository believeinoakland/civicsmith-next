// What a step looked for and what it brought: a member's look and a run's, the later look that finds the same, and the
// things tied to a step.
import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-withholding";
import type { RunId } from "@civicsmith/kernel-ops";
import { bindPackage, declareTable, openStore, parseStoreName, run, sql, transact } from "@civicsmith/kernel-store";
import { markCitable } from "@civicsmith/slice-content";
import { LOOK_DEPTH_MAX, recordLead, registerKeptReader } from "@civicsmith/slice-looks";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, DAY, DUES, id, looking, MINE, MINUTE, PAGE, START, TIPS, value, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const WORK = "Look for the contract itself";
const AT = "https://city.example.org/lease";
/** What brings something for a step: a reply to an action, another, and a run. */
const REPLY = id("CORR-one");
const ANOTHER = id("CORR-two");
const RUN = "RUN-1" as RunId;
const address = { kind: "address", address: AT } as const;

const asked = async (w: World, given: readonly string[] = []) => {
  const question = await w.open(LEASE);
  const questions = [question, ...given];
  const step = await w.plan(WORK, { place: { on: "questions", questions }, start: true });
  return { question, step };
};
const bySystem = async (w: World, step: string, run = "RUN-1", project = TIPS) => {
  const ctx = await w.as("ann");
  const handed = C.handToRun(w.steps, null, ctx, id(step), {
    id: run as RunId,
    context: { kind: "project", item: project },
  });
  assert.ok(handed.ok);
};

export const Cases = casesObject({
  // canon:e67qcz — Absence is recorded
  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  "a member says what they looked for in vain, and the log takes it a moment later": async (state, env) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    w.clock.advance(2 * MINUTE);
    const earlier = new Date(START + MINUTE).toISOString();
    const look = await w.look(step, { at: earlier, note: "Asked at the counter too." }, "bo");
    assert.deepEqual(
      [look.level, look.subject, look.state, look.at, look.note?.words, look.logged, look.later],
      [
        "documents",
        { kind: "described", words: "the signed lease" },
        "looked_absent",
        earlier,
        "Asked at the counter too.",
        null,
        null,
      ],
    );
    await w.settle();
    const [taken] = await w.looked(step, "dee");
    assert.deepEqual(
      [taken?.look, taken?.subject, taken?.note?.words],
      [look.look, look.subject, "Asked at the counter too."],
    );
    assert.deepEqual(
      [taken?.logged?.by, taken?.logged?.authority, taken?.logged?.at],
      ["bo", { kind: "step", act: step }, earlier],
    );
    // No copy is kept here once the log has it.
    assert.deepEqual(w.keeps("the signed lease"), []);
    await w.settle();
    assert.equal((await w.looked(step)).length, 1);
    const [act] = (await w.history(step)).filter((one) => one.did === "look_recorded");
    assert.deepEqual([act?.said, act?.wrote?.words, act?.by], [{ look: look.look }, "Asked at the counter too.", "bo"]);
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a look for a person or an organization stands on the step, before the log has it and after": async (state, env) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const held = await w.read("The lease, signed.");
    const made = await w.done("ann", createEntity, { kind: "body", label: "Harbor Board", aliases: [] } as never);
    const { entity } = made;
    const subject = { kind: "entity", entity } as const;
    await w.look(step, { subject });
    await w.look(step, { subject, state: "present", result: { kind: "record", id: entity } } as never);
    const shown = async () => (await w.looked(step, "dee")).map((one) => [one.subject, one.state, one.logged !== null]);
    const both = (logged: boolean) => [
      [subject, "looked_absent", logged],
      [subject, "present", logged],
    ];
    assert.deepEqual(await shown(), both(false));
    await w.settle();
    assert.deepEqual(await shown(), both(true));
    // An entity is no document, and a document no entity.
    const passage = { kind: "passage", passage: { document: entity, extent: null } };
    for (const wrong of [passage, { kind: "entity", entity: held }])
      assert.equal(
        await w.refused("bo", C.recordStepLook, { ...looking(step), subject: wrong } as never),
        "subject_refused",
      );
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "that a step found an entity which only a hidden document names is told to those who see the document": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const document = await w.read("Pat Lee told us of the lease.");
    const { entity } = await w.done("ann", createEntity, { kind: "person", label: "Pat Lee", aliases: [] } as never);
    const passage = { document, extent: { kind: "document", ref: "document" } };
    await w.done("ann", resolve, { document, references: [{ passage, text: "Pat Lee", key: null, name: "Pat Lee" }] });
    await w.limit(document, [TIPS]);
    const product = { record: entity };
    await w.look(step, { state: "present", result: { kind: "record", id: entity } } as never);
    await w.done("bo", C.tieProduct, { step, product });
    const told = async () => [(await w.finds(step, "bo")).length, (await w.finds(step, "dee")).length];
    assert.deepEqual(await told(), [2, 0]);
    await w.settle();
    assert.deepEqual(await told(), [2, 0]);
    assert.equal(await w.refused("dee", C.tieProduct, { step, product }), "product_unknown");
  },

  // canon:7mz2pk — An absence with no authority behind it is not recordable
  // canon:m8ym60 — A look recorded as present names what it found, or is refused
  "what the log would refuse is refused when the look is recorded": async (state, env) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const planned = await w.plan("Ask for the ledger", {});
    const held = await w.read("The lease, signed.");
    const hidden = await w.read("Told in confidence.");
    await w.limit(hidden, [DUES]);
    const code = (given: object, one: string = step) =>
      w.refused("bo", C.recordStepLook, { ...looking(one), ...given } as never);
    const passage = { kind: "passage", passage: { document: hidden, extent: null } };
    assert.deepEqual(
      [
        await code({}, planned),
        await code({ at: "yesterday" }),
        await code({ at: new Date(START + 40 * MINUTE).toISOString() }),
        await code({ at: new Date(START - MINUTE).toISOString() }),
        await code({ level: "cellar" }),
        await code({ subject: { kind: "web_search", engine: null } }),
        await code({ subject: { kind: "described", words: " " } }),
        await code({ subject: { kind: "described", words: "x".repeat(2001) } }),
        await code({ subject: { kind: "capture", capture: "0".repeat(64) } }),
        await code({ subject: passage }),
        await code({ subject: { kind: "reference", reference: "the lease", document: hidden } }),
        await code({ subject: { kind: "entity", entity: "ENT-none" } }),
        await code({ state: "found" }),
        await code({ state: "present", result: { kind: "record", id: hidden } }),
        await code({ state: "present", result: { kind: "record", id: "INFO-none" } }),
        await code({ state: "present" }),
        await code({ result: { kind: "record", id: held } }),
        await code({ note: "x".repeat(C.STEP_TEXT_MAX.note + 1) }),
      ],
      [
        "step_not_started",
        "instant_malformed",
        "look_ahead",
        "look_early",
        "level_unknown",
        "subject_refused",
        "subject_refused",
        "subject_refused",
        "subject_refused",
        "subject_refused",
        "subject_refused",
        "subject_refused",
        "state_unknown",
        "result_unknown",
        "result_unknown",
        "present_unnamed",
        "absent_named",
        "text_malformed",
      ],
    );
    assert.deepEqual(await w.finds(step), []);
    const found = { state: "present", result: { kind: "record", id: held } } as const;
    assert.equal(
      await code({ ...found, subject: { kind: "reference", reference: "the lease", document: held } }),
      "accepted",
    );
    // An extent may nest as deep as the log takes one, and no deeper: what is accepted here always reaches the log.
    const nested = (levels: number) =>
      Array.from({ length: levels }).reduce<unknown>((inner) => ({ part: inner }), "page 2");
    const at = (extent: unknown) => ({ kind: "passage", passage: { document: held, extent } });
    assert.deepEqual(
      [
        await code({ subject: at(nested(LOOK_DEPTH_MAX + 1)) }),
        await code({ subject: at(nested(100_000)) }),
        await code({ state: "present", result: at(nested(LOOK_DEPTH_MAX + 1)) }),
        await code({ subject: at(nested(LOOK_DEPTH_MAX)) }),
      ],
      ["subject_refused", "subject_refused", "result_unknown", "accepted"],
    );
    await w.settle();
    assert.ok((await w.looked(step)).every((one) => one.logged !== null));
    const [look] = await w.looked(step);
    assert.deepEqual([look?.state, look?.logged?.result], ["present", { kind: "record", id: held }]);
    assert.deepEqual(look?.subject, { kind: "reference", reference: "the lease", document: held });
  },

  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  // canon:jehs3j — After later data, a member working on a question may revise the step's outcome for it
  "what a step looked for in vain is brought to it once it is found, and no outcome moves": async (state, env) => {
    const w = await world(state, env);
    const { step, question } = await asked(w);
    await w.look(step, { level: "internet", subject: address });
    await w.settle();
    w.clock.advance(MINUTE);
    const judged = { step, question, outcome: "dead_end", note: null, was: null } as const;
    await w.done("ann", C.judgeOutcome, judged);
    assert.equal((await w.shown(step)).foundLater, null);
    w.clock.advance(MINUTE);
    await w.fetched("bo", AT, "The lease, signed.");
    await w.settle();
    const [look] = await w.looked(step);
    assert.deepEqual([look?.state, look?.later?.state], ["looked_absent", "present"]);
    const shown = await w.shown(step, "dee");
    assert.equal(shown.foundLater, look?.later?.at);
    assert.deepEqual([shown.outcomes[0]?.outcome, shown.outcomes[0]?.foundSince], ["dead_end", true]);
    const last = (await w.history(step)).at(-1);
    assert.deepEqual([last?.did, last?.by, last?.said], ["found_later", null, { look: look?.look }]);
    // Judged again after it, nothing was found since.
    w.clock.advance(MINUTE);
    const was = shown.outcomes[0]?.judged?.at ?? null;
    const { outcome } = await w.done("ann", C.judgeOutcome, { ...judged, outcome: "helped", was });
    assert.equal(outcome.foundSince, false);
  },

  // canon:m3nb22 — A count is a disclosure
  "a later find that a member may not see is told to them nowhere": async (state, env) => {
    const w = await world(state, env);
    const { step, question } = await asked(w);
    await w.look(step, { subject: address });
    await w.settle();
    await w.done("ann", C.judgeOutcome, { step, question, outcome: "dead_end", note: null, was: null });
    w.clock.advance(MINUTE);
    const document = await w.read("The lease, signed.");
    await w.limit(document, [TIPS]);
    const other = await w.plan("Ask at the counter", { start: true }, "bo");
    await w.look(other, { subject: address, state: "present", result: { kind: "record", id: document } }, "bo");
    await w.settle();
    const [inside, outside] = [await w.shown(step, "bo"), await w.shown(step, "cy")];
    assert.deepEqual([inside.foundLater === null, inside.outcomes[0]?.foundSince], [false, true]);
    assert.deepEqual([outside.foundLater, outside.outcomes[0]?.foundSince], [null, false]);
    assert.equal((await w.looked(step, "cy"))[0]?.later, null);
    assert.ok(!(await w.history(step, "cy")).some((one) => one.did === "found_later"));
  },

  // canon:m3nb22 — A count is a disclosure
  "a look the log has not taken yet is shown to those alone who may see all it names": async (state, env) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const document = await w.read("Told in confidence.");
    await w.limit(document, [TIPS]);
    const reference = { kind: "reference", reference: "the side letter", document } as const;
    const found = { state: "present", result: { kind: "record", id: document } } as const;
    const looks = [
      await w.look(step, { subject: reference, note: "Bo asked." }, "bo"),
      await w.look(step, { subject: { kind: "passage", passage: { document, extent: null } } }, "bo"),
      await w.look(step, found, "bo"),
    ].map((one) => one.look);
    const names = async (who: "bo" | "cy") => [
      (await w.looked(step, who)).map((one) => one.look),
      (await w.history(step, who)).filter((one) => one.did === "look_recorded").length,
    ];
    assert.deepEqual(
      [await names("bo"), await names("cy")],
      [
        [looks, 3],
        [[], 0],
      ],
    );
    const [first = ""] = looks;
    const args = { step, what: [first], ground: { ground: "confidential" }, reason: "It names a person." } as const;
    assert.equal(await w.refused("cy", C.expungeFromStep, args), "nothing_there");
    assert.equal(await w.refused("bo", C.expungeFromStep, args), "accepted");
    await w.pass(2 * DAY);
    // Its words gone, it stays here for good, and tells no more than it did.
    assert.deepEqual(
      [await names("bo"), await names("cy")],
      [
        [looks, 3],
        [[], 0],
      ],
    );
    assert.ok(!(await w.history(step, "cy")).some((one) => one.did === "expunged"));
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a reference to a text kept inside the team is told to members alone, and so is that it was found later": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [paid, open] = [await w.read("A paid standard."), await w.read("The minutes.")];
    assert.ok(registerKeptReader(w.looks, () => (document) => document === paid).ok);
    const { step } = await asked(w);
    const other = await w.plan("Read the minutes", { start: true });
    const named = (document: string) =>
      ({ kind: "reference", reference: "the side letter", document: id(document) }) as const;
    const kept = (document: string) => ({ ...named(document), reference: null, membersOnly: true });
    const read = async (who: "ann" | "run") =>
      Promise.all(
        [step, other].map(async (one) => {
          const [first] = await w.looked(one, who);
          const { foundLater } = await w.shown(one, who);
          return [first?.subject, first?.logged?.subject, first?.later?.subject, foundLater !== null];
        }),
      );
    await w.look(step, { subject: named(paid) });
    await w.look(other, { subject: named(open) });
    // Until the log has them nothing tells whether either is kept.
    assert.deepEqual(await read("run"), [
      [kept(paid), undefined, undefined, false],
      [kept(open), undefined, undefined, false],
    ]);
    assert.deepEqual((await w.looked(step))[0]?.subject, named(paid));
    await w.settle();
    w.clock.advance(MINUTE);
    const later = await w.plan("Ask at the counter", { start: true });
    for (const document of [paid, open])
      await w.look(later, { subject: named(document), state: "present", result: { kind: "record", id: document } });
    await w.settle();
    assert.deepEqual(await read("run"), [
      [kept(paid), kept(paid), undefined, false],
      [named(open), named(open), named(open), true],
    ]);
    assert.deepEqual(
      await read("ann"),
      [paid, open].map((document) => [named(document), named(document), named(document), true]),
    );
  },

  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  // canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
  "of two later finds each member is told of the first they may see, once": async (state, env) => {
    const w = await world(state, env);
    const { step, question } = await asked(w);
    for (const project of [TIPS, DUES]) await w.draw(project, question);
    await w.look(step, { subject: address });
    await w.settle();
    w.clock.advance(MINUTE);
    const document = await w.read("The lease, signed.");
    await w.limit(document, [TIPS]);
    const other = await w.plan("Ask at the counter", { start: true }, "bo");
    const present = { subject: address, state: "present", result: { kind: "record", id: document } } as const;
    await w.look(other, present, "bo");
    await w.settle();
    assert.deepEqual([(await w.looked(step, "cy"))[0]?.later, await w.told("cy")], [null, []]);
    w.clock.advance(MINUTE);
    await w.fetched("bo", AT, "The lease, signed and scanned.");
    await w.settle();
    const read = async (who: "bo" | "cy") => {
      const later = (await w.looked(step, who))[0]?.later;
      const acts = (await w.history(step, who)).filter((one) => one.did === "found_later").length;
      return [later?.result, (await w.shown(step, who)).foundLater === later?.at, acts, await w.told(who)];
    };
    assert.deepEqual(await read("bo"), [{ kind: "record", id: document }, true, 1, ["found_later"]]);
    const [result, ...rest] = await read("cy");
    assert.notDeepEqual(result, { kind: "record", id: document });
    assert.deepEqual([result === undefined, ...rest], [false, true, 1, ["found_later"]]);
  },

  // canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
  "a run says which step each of its looks was for, whatever becomes of the run or the step": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const [one, other] = [await w.plan(WORK, question), await w.plan("Ask for the ledger", question)];
    const ctx = await w.as("run");
    const say = (step: string, look: string, run = "RUN-1") => {
      const said = C.recordRunLook(w.steps, ctx, id(step), run as RunId, look as never);
      return said.ok ? said.value : said.code;
    };
    const look = w.runLook("RUN-1", {});
    assert.equal(say(one, look), "run_not_doing");
    await bySystem(w, one);
    await bySystem(w, other);
    assert.deepEqual(
      [say("STEP-none", look), say(one, "look-none"), say(one, look, "RUN-9")],
      ["step_unknown", "look_unknown", "run_not_doing"],
    );
    const away = await w.as("away");
    assert.throws(() => C.recordRunLook(w.steps, away, id(one), "RUN-1" as RunId, look as never), TypeError);
    const theirs = w.runLook("RUN-3", {});
    assert.equal(say(one, theirs), "look_unknown");
    const kept = say(one, look);
    assert.equal(say(one, look), kept);
    // A member takes the step over; what the run had looked for stays, and the other step has none of it.
    await w.begin(one, "bo", true);
    assert.equal(say(one, look), kept);
    assert.deepEqual(
      (await w.looked(one)).map((two) => [two.look, two.logged?.id, two.note]),
      [[kept, look, null]],
    );
    assert.deepEqual(await w.looked(other), []);
    // Whoever may not see the run is not shown its looks.
    assert.deepEqual(await w.looked(one, "cy"), []);
    assert.equal(
      (await w.history(one, "cy")).some((act) => act.did === "look_recorded"),
      false,
    );
  },

  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a look the log answered before it was said to be the step's brings its find all the same": async (state, env) => {
    const w = await world(state, env);
    const step = await w.plan(WORK, await w.open(LEASE));
    await bySystem(w, step);
    const look = w.runLook("RUN-1", { subject: address });
    w.clock.advance(MINUTE);
    await w.fetched("bo", AT, "The lease, signed.");
    await w.settle();
    assert.ok(C.recordRunLook(w.steps, await w.as("run"), id(step), "RUN-1" as RunId, look).ok);
    assert.equal((await w.looked(step))[0]?.later?.state, "present");
    assert.equal((await w.history(step)).filter((one) => one.did === "found_later").length, 1);
  },

  // canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
  // canon:5awp35 — Why a document is held is read from the record, never written separately
  "a member ties what helped a step, and takes back their own tie alone": async (state, env) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const planned = await w.plan("Ask for the ledger", {});
    const document = await w.read("The Board approved the lease.");
    const { address: part } = await w.done("ann", markCitable, { document, place: null, quote: null });
    const { lead } = await w.done("bo", recordLead, { words: "The clerk's son kept a copy.", locator: null });
    const tie = (product: C.ProductAsked, one: string = step) => w.ask("bo", C.tieProduct, { step: one, product });
    const code = async (product: C.ProductAsked, one?: string) => {
      const answer = await tie(product, one);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.deepEqual(
      [
        await code({ record: document }, planned),
        await code({ record: "INFO-none" }),
        await code({ piece: { document, address: "0".repeat(64) } }),
        await code({ lead: "LEAD-none" }),
      ],
      ["step_not_started", "product_unknown", "product_unknown", "product_unknown"],
    );
    for (const product of [{ record: document }, { piece: { document, address: part } }, { lead }])
      assert.equal(await code(product), "accepted");
    assert.equal(await code({ record: document }), "accepted");
    const mine = await w.finds(step, "bo");
    assert.deepEqual(
      mine.map((one) => one.found === "product" && [one.product, one.ties.map(({ by, made }) => [by, made])]),
      [
        [{ record: document }, [["bo", "by_hand"]]],
        [{ piece: { document, address: part } }, [["bo", "by_hand"]]],
        [{ lead }, [["bo", "by_hand"]]],
      ],
    );
    // A lead is its author's alone, so to others the step names none.
    assert.equal((await w.finds(step, "ann")).length, 2);

    const [, second] = mine.flatMap((one) => (one.found === "product" ? one.ties.map(({ tied }) => tied) : []));
    const untie = (tied: string | undefined, who: "ann" | "bo" = "bo") =>
      w.refused(who, C.untieProduct, { step, tied: tied ?? "" });
    assert.deepEqual(
      [await untie("act-none"), await untie(second, "ann"), await untie(second)],
      ["product_not_tied", "product_not_tied", "accepted"],
    );
    assert.equal(await untie(second), "product_not_tied");
    assert.equal((await w.finds(step, "ann")).length, 1);
    const said = { product: { piece: { document, address: part } }, tie: second, made: "by_hand" };
    assert.deepEqual(
      (await w.history(step, "ann")).slice(-2).map((one) => [one.did, one.said]),
      [
        ["product_tied", said],
        ["product_untied", said],
      ],
    );
  },

  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  "what an act brings is tied to a started step alone, and is the system's where the system acts": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const planned = await w.plan("Ask for the ledger", {});
    const document = await w.read("The Board approved the lease.");
    const [run, away] = [await w.as("run"), await w.as("away")];
    const bring = async (one: string, product: C.Product) => {
      const answer = await C.recordProduct(w.steps, run, id(one), product, RUN);
      return answer.ok ? answer.value.ties.map((one) => [one.by, one.made]) : answer.code;
    };
    assert.deepEqual(
      [
        await bring("STEP-none", { record: document }),
        await bring(planned, { record: document }),
        await bring(step, { record: id("INFO-none") }),
        await bring(step, { record: document }),
      ],
      ["step_unknown", "step_not_started", "product_unknown", [[null, "by_act"]]],
    );
    await assert.rejects(C.recordProduct(w.steps, away, id(step), { record: document }, RUN), TypeError);
    assert.throws(() => C.productWithdrawn(w.steps, away, id(step), { record: document }, RUN), TypeError);
  },

  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
  "what an act brought by mistake is taken back, and the product leaves with the last tie, all of it told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const document = await w.read("The Board approved the lease.");
    const product = { record: document };
    const [ann, system] = [await w.as("ann"), await w.as("run")];
    const products = async () => (await w.finds(step)).flatMap((one) => (one.found === "product" ? [one] : []));
    const withdraw = (by: C.BroughtBy, ctx = ann) => C.productWithdrawn(w.steps, ctx, id(step), product, by);
    for (const [ctx, by] of [
      [ann, REPLY],
      [ann, REPLY],
      [ann, ANOTHER],
      [system, RUN],
    ] as const)
      assert.ok((await C.recordProduct(w.steps, ctx, id(step), product, by)).ok);
    const [one] = await products();
    const [first, second, third] = one?.ties ?? [];
    assert.equal(one?.ties.length, 3);
    await w.done("ann", C.endStep, { step, note: null });
    withdraw(REPLY);
    withdraw(REPLY);
    withdraw(ANOTHER);
    assert.deepEqual(await products(), [{ found: "product", product, ties: [third] }]);
    withdraw(RUN, system);
    withdraw(RUN, system);
    assert.deepEqual(await products(), []);
    const said = (tie: C.ProductTie | undefined) => ({ product, tie: tie?.tied, made: "by_act" });
    assert.deepEqual(
      (await w.history(step)).filter(({ did }) => did.startsWith("product_")).map((act) => [act.did, act.by, act.said]),
      [
        ["product_tied", "ann", said(first)],
        ["product_tied", "ann", said(second)],
        ["product_tied", null, said(third)],
        ["product_untied", "ann", said(first)],
        ["product_untied", "ann", said(second)],
        ["product_untied", null, said(third)],
      ],
    );
    // Still held, or the question would be refused.
    assert.deepEqual((await w.done("ann", C.stepsBehind, { product, ...PAGE })).items, []);
  },

  // canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "two members and an act tie one product, each tie goes by itself, and it rests on a member's while one stands":
    async (state, env) => {
      const w = await world(state, env);
      const { step } = await asked(w);
      const document = await w.read("The Board approved the lease.");
      const product = { record: document };
      const ann = await w.as("ann");
      const tie = async (who: "ann" | "bo") => (await w.done(who, C.tieProduct, { step, product })).product;
      const untie = (who: "ann" | "bo", one: C.ProductTie | undefined) =>
        w.refused(who, C.untieProduct, { step, tied: one?.tied ?? "" });
      const resting = () => C.restingReader(w.steps)([document], [TIPS], [TIPS, DUES]);
      await tie("bo");
      w.clock.advance(MINUTE);
      assert.ok((await C.recordProduct(w.steps, ann, id(step), product, REPLY)).ok);
      w.clock.advance(MINUTE);
      const shown = await tie("ann");
      assert.deepEqual(await tie("ann"), shown);
      assert.deepEqual(await w.finds(step), [shown]);
      const [bos, act, anns] = shown.ties;
      assert.deepEqual(
        shown.ties.map(({ by, at, made }) => [by, Date.parse(at) - Date.parse(shown.ties[0]?.at ?? ""), made]),
        [
          ["bo", 0, "by_hand"],
          ["ann", MINUTE, "by_act"],
          ["ann", 2 * MINUTE, "by_hand"],
        ],
      );
      assert.deepEqual([await untie("ann", bos), await untie("ann", act)], ["product_not_tied", "product_not_tied"]);
      assert.deepEqual([await untie("bo", bos), resting()], ["accepted", [step]]);
      assert.deepEqual([await untie("ann", anns), resting()], ["accepted", []]);
      assert.deepEqual(await w.finds(step), [{ found: "product", product, ties: [act] }]);
      C.productWithdrawn(w.steps, ann, id(step), product, REPLY);
      assert.deepEqual(await w.finds(step), []);
      assert.deepEqual(
        (await w.history(step)).filter(({ did }) => did.startsWith("product_")).map(({ did, by }) => [did, by]),
        [
          ...(["bo", "ann", "ann"] as const).map((by) => ["product_tied", by]),
          ...(["bo", "ann", "ann"] as const).map((by) => ["product_untied", by]),
        ],
      );
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "ties of the release before stand each by itself, in the history too, and one an act made then stays": async (
    state,
    env,
  ) => {
    const before = C.STEPS_PACKAGE.tables.map((table) =>
      value(
        declareTable({ ...table, migrations: table.migrations.slice(0, Math.max(1, table.migrations.length - 1)) }),
      ),
    );
    const named = (name: string) => before.find((one) => String(one.name) === name) ?? assert.fail(name);
    const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
    const clock = { now: () => START };
    const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
    const steps = value(bindPackage(store, { ...C.STEPS_PACKAGE, tables: before }));
    // Each step is something the record holds, so one stands for what another brought.
    const [step, both, act] = [
      "STEP-2026-aaaaaaaaaaaaaaaa",
      "STEP-2026-bbbbbbbbbbbbbbbb",
      "STEP-2026-cccccccccccccccc",
    ] as const;
    const at = new Date(START).toISOString();
    const by = { producedBy: { component: C.STEPS_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") };
    value(
      transact(steps, by, (tx) => {
        const write = (statement: ReturnType<typeof sql>) => void value(run(tx, statement));
        for (const one of [step, both, act])
          write(
            sql`INSERT INTO ${named("step")} (step, place, planned_by, at, work_act, state, started, costed) VALUES (${one}, 'team', 'ann', ${at}, 'act-planned', 'under_way', 1, 0)`,
          );
        for (const [made, did, target, who] of [
          ["act-1", "product_tied", step, "bo"],
          ["act-2", "product_untied", step, "ann"],
          ["act-3", "product_tied", step, "bo"],
          ["act-4", "product_tied", both, null],
          ["act-5", "product_tied", both, "bo"],
        ] as const)
          write(
            sql`INSERT INTO ${named("act")} (act, step, did, by_actor, at, wrote, said) VALUES (${made}, ${step}, ${did}, ${who}, ${at}, 0, ${JSON.stringify({ product: { record: target } })})`,
          );
        for (const [tied, target, who, byHand, brought, hand] of [
          ["act-3", step, "bo", 1, "[]", null],
          ["act-4", both, null, 1, '["mark"]', "act-5"],
          ["act-6", act, "bo", 0, '[""]', null],
        ] as const)
          write(
            sql`INSERT INTO ${named("product")} (tied, step, kind, target, address, by_actor, at, by_hand, brought, hand) VALUES (${tied}, ${step}, 'record', ${target}, '', ${who}, ${at}, ${byHand}, ${brought}, ${hand})`,
          );
        return { ok: true, value: true } as const;
      }),
    );
    const w = await world(state, env);
    const { items } = await w.done("bo", C.stepsBehind, { product: { record: id(both) }, ...PAGE });
    assert.deepEqual(
      items.map((one) => one.tie.ties),
      [
        [
          { tied: "act-4", by: null, at, made: "by_act" },
          { tied: "act-5", by: "bo", at, made: "by_hand" },
        ],
      ],
    );
    assert.deepEqual(
      (await w.history(step)).map((one) => one.said),
      [
        ["act-1", step, "by_hand"],
        ["act-1", step, "by_hand"],
        ["act-3", step, "by_hand"],
        ["act-4", both, "by_act"],
        ["act-5", both, "by_hand"],
      ].map(([tie, record, made]) => ({ product: { record }, tie, made })),
    );
    const product = { record: id(act) };
    const ann = await w.as("ann");
    assert.ok((await C.recordProduct(w.steps, ann, id(step), product, REPLY)).ok);
    C.productWithdrawn(w.steps, ann, id(step), product, REPLY);
    const untie = (tied: string) => w.refused("bo", C.untieProduct, { step, tied });
    assert.deepEqual(
      [await untie("act-3"), await untie("act-5"), await untie("act-6")],
      ["accepted", "accepted", "product_not_tied"],
    );
  },

  // canon:5awp35 — Why a document is held is read from the record, never written separately
  // canon:m3nb22 — A count is a disclosure
  "why something is held is read from the steps behind it that the member may see": async (state, env) => {
    const w = await world(state, env);
    const { step, question } = await asked(w);
    const mine = await w.plan("Look up the rent board's rules", {
      place: { on: "questions", questions: [await w.open("Is my rent lawful?", { project: MINE })] },
      start: true,
    });
    const document = await w.read("The Board approved the lease.");
    for (const one of [mine, step]) await w.done("ann", C.tieProduct, { step: one, product: { record: document } });
    const behind = async (who: "ann" | "dee", given: object = {}) =>
      w.done(who, C.stepsBehind, { product: { record: document }, ...PAGE, ...given });
    assert.deepEqual(
      (await behind("ann")).items.map((one) => one.step.step),
      [mine, step],
    );
    const page = await behind("ann", { limit: 1 });
    assert.ok(page.next !== null);
    assert.deepEqual(
      (await behind("ann", { limit: 1, after: page.next })).items.map((one) => one.step.step),
      [step],
    );
    const seen = await behind("dee", { limit: 1 });
    assert.deepEqual(
      [seen.items.length, seen.next, seen.items[0]?.step.place],
      [1, null, { on: "questions", questions: [question] }],
    );
    const code = (product: C.ProductAsked, after: string | null = null) =>
      w.refused("dee", C.stepsBehind, { product, after, limit: 1 });
    assert.deepEqual(
      [await code({ record: "INFO-none" }), await code({ record: document }, "act-none")],
      ["product_unknown", "position_malformed"],
    );
  },

  "a step's finds are read page by page, oldest first, its looks and products together": async (state, env) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    await w.look(step);
    const document = await w.read("The Board approved the lease.");
    await w.done("ann", C.tieProduct, { step, product: { record: document } });
    await w.look(step, { note: "Again." });
    const all: string[] = [];
    let after: string | null = null;
    do {
      const page: C.StepsPage<C.StepLook | C.ProductShown> = await w.done("dee", C.stepFinds, {
        step,
        after,
        limit: 1,
      });
      all.push(...page.items.map((one) => one.found));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(all, ["look", "product", "look"]);
    assert.equal(await w.refused("dee", C.stepFinds, { step, after: "act-none", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("dee", C.stepFinds, { step: "STEP-none", ...PAGE }), "step_unknown");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a document a member tied to a step others see is not limited afterward; one that an act brought is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await asked(w);
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS }, start: true });
    const [helped, brought, inside] = [
      await w.read("It helped."),
      await w.read("It was brought."),
      await w.read("It stays inside."),
    ];
    await w.done("ann", C.tieProduct, { step, product: { record: helped } });
    await C.recordProduct(w.steps, await w.as("ann"), id(step), { record: brought }, REPLY);
    await w.done("ann", C.tieProduct, { step: placed, product: { record: inside } });
    const reader = C.restingReader(w.steps);
    const resting = (documents: Parameters<typeof reader>[0], within: Parameters<typeof reader>[1]) =>
      reader(documents, within, [TIPS, DUES]);
    assert.deepEqual(
      [resting([helped], [TIPS]), resting([brought], [TIPS]), resting([inside], [TIPS]), resting([inside], [DUES])],
      [[step], [], [], [placed]],
    );
    // A piece of a document rests on the document.
    const cited = await w.read("The Board approved the lease.");
    const { address: part } = await w.done("ann", markCitable, { document: cited, place: null, quote: null });
    await w.done("ann", C.tieProduct, { step, product: { piece: { document: cited, address: part } } });
    assert.deepEqual([resting([cited], [TIPS]), resting([brought, cited], [TIPS])], [[step], [step]]);
    const limiting = { projects: [TIPS], reason: "It was given in confidence." };
    assert.equal(await w.refused("ann", limitToProjects, { documents: [helped], ...limiting }), "rests_elsewhere");
    assert.equal(await w.refused("ann", limitToProjects, { documents: [inside], ...limiting }), "accepted");
  },
});
