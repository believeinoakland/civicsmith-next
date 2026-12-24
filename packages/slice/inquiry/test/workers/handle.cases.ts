// What the packages above ask by the handle: a question and its accounts, the feeds, what projects make of a question,
// questions of a package's own, a search and a walk, the readers handed on, and the team's bias statements on a leg.
import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-withholding";
import { countIn, findIn, neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { askHold, expunge, type Transaction, transact } from "@civicsmith/kernel-store";
import { BIAS_PACKAGE } from "@civicsmith/slice-bias";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  ABOVE,
  actor,
  citing,
  DAY,
  DUES,
  id,
  inDocument,
  MINE,
  NONE,
  onQuestion,
  PARA,
  TIPS,
  text,
  value,
  type World,
  world,
} from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const CLAIM = "The lease was approved without a vote.";
const reason = "It bears on the claim.";
const OWNER = C.INQUIRY_PACKAGE.name;

async function asked(w: World) {
  const document = await w.read(text("The Board approved the lease.", "No vote was held."));
  const { question } = await w.open(LEASE, { about: [{ document }] });
  const { leg } = await w.cite(question, inDocument(document, PARA(0)));
  return { document, question, leg };
}
/** Runs a package's own act in its transaction. */
const above = <T, K extends string>(w: World, act: (tx: Transaction) => Outcome<T, K>): Outcome<T, K> =>
  transact(
    w.aboveStore,
    { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("ann") },
    act,
  ) as Outcome<T, K>;
const opened = (words: string, of: string, given: Partial<C.OpenedFor> = {}): C.OpenedFor => ({
  words,
  drafted: null,
  project: null,
  about: [],
  acknowledged: [],
  of,
  surfaced: null,
  legs: null,
  concludesItself: false,
  ...given,
});
const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }): string =>
  outcome.ok ? "accepted" : (outcome.code ?? "");

export const Cases = casesObject({
  "a question, its accounts and its bases are read by the handle under the caller's own sight": async (state, env) => {
    const w = await world(state, env);
    const { question, leg } = await asked(w);
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [DUES]);
    await w.cite(question, inDocument(secret), { limited: true });
    await w.version(question, "first", { claim: CLAIM });
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    const read = value(C.questionOf(w.inquiries, bo, question));
    assert.deepEqual([read.words, read.state, read.limitedTo, read.conclusion], [LEASE, "open", null, null]);
    assert.deepEqual(C.questionOf(w.inquiries, bo, "INQ-none"), { ok: false, code: "question_unknown" });
    const standing = value(C.versionStanding(w.inquiries, bo, question, "first"));
    assert.deepEqual(
      [standing.state, standing.claim, standing.legs, standing.withheld],
      ["considering", CLAIM, 1, true],
    );
    assert.equal(codeOf(C.versionStanding(w.inquiries, bo, question, "none")), "version_unknown");
    assert.equal(codeOf(C.acceptOwnVersion(w.inquiries, null, bo, question, "first")), "version_not_accepted");
    assert.equal(codeOf(C.acceptOwnVersion(w.inquiries, null, await w.as("run"), question, "first")), "not_a_session");
    const accepted = above(w, (tx) => C.acceptOwnVersion(w.inquiries, tx, ann, question, "first"));
    assert.equal(value(accepted).state, "accepted");
    const { items, next } = value(C.basesHeld(w.inquiries, bo, question, null, 1));
    assert.deepEqual(
      [items[0]?.version, items[0]?.legs.map((one) => one.seen), items[0]?.by],
      [null, [true, false], { by: "member", member: "ann" }],
    );
    const rest = value(C.basesHeld(w.inquiries, bo, question, next, 5));
    assert.deepEqual(
      [rest.items.map((one) => one.version), rest.items[0]?.legs[0]?.leg, rest.next],
      [["first"], leg, null],
    );
    assert.equal(codeOf(C.basesHeld(w.inquiries, bo, question, "7", 5)), "position_malformed");
  },
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "everything that changes on a question is in the feed once, in order": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const start = C.questionsChangedAfter(w.inquiries, null, 100).next;
    await w.version(question, "first", { claim: CLAIM });
    await w.done("ann", C.moveVersion, { question, version: "first", to: "accepted", reason: null });
    await w.conclude(question, "It was not");
    const { changes, next } = C.questionsChangedAfter(w.inquiries, start, 100);
    assert.deepEqual(
      changes.map((one) => [one.what, one.version]),
      [
        ["version", "first"],
        ["version", "first"],
        ["version", "on It was not"],
        ["version", "on It was not"],
        ["conclusion", null],
      ],
    );
    assert.deepEqual(C.questionsChangedAfter(w.inquiries, next, 100), { changes: [], next });
  },
  // canon:37c2ek — A question can serve several projects, each with its own relationship to it
  // canon:6c8cbn — A project is discoverable or hidden, and nothing else
  "what each project makes of a question is kept as it last told it, and a hidden one is told of to nobody outside":
    async (state, env) => {
      const w = await world(state, env);
      const { question } = await asked(w);
      const scheduler = await w.as("scheduler");
      const concluded = { claim: CLAIM, by: actor("ann"), at: "2026-12-22T09:30:00.000Z" as Instant };
      const told = (project: Id<string>, order: number, draws = true, on: Id<string> = question): C.DrawingChanged => ({
        message: `${project} ${order}`,
        project,
        question: on,
        order,
        drawing: { draws, stands: null, concluded: draws ? concluded : null },
      });
      const receive = (...changes: C.DrawingChanged[]) => value(C.receiveDrawings(w.inquiries, scheduler, changes));
      receive(
        told(TIPS, 2),
        told(MINE, 1),
        told(DUES, 1),
        told(TIPS, 1, false),
        told(TIPS, 2),
        told(TIPS, 1, true, id("INQ-2026-0001")),
      );
      const drawn = async (who: "ann" | "bo", limit = 10, after: string | null = null) =>
        w.done(who, C.drawingsOf, { question, after, limit });
      assert.deepEqual(
        (await drawn("ann")).items.map((one) => one.project),
        [TIPS, MINE, DUES],
      );
      assert.deepEqual((await drawn("bo")).items, [
        { project: TIPS, drawing: { stands: null, concluded } },
        { project: DUES, drawing: null },
      ]);
      const first = await drawn("bo", 1);
      assert.deepEqual(
        (await drawn("bo", 1, first.next)).items.map((one) => one.project),
        [DUES],
      );
      assert.equal(C.projectsDrawing(w.inquiries, question).length, 3);
      const moved = C.drawingsMovedAfter(w.inquiries, null, 100);
      assert.equal(moved.changes.length, 3);
      receive(told(DUES, 2, false));
      assert.deepEqual(
        C.drawingsMovedAfter(w.inquiries, moved.next, 100).changes.map((one) => one.question),
        [question],
      );
      assert.equal(C.projectsDrawing(w.inquiries, question).length, 2);
      // One that stops and draws again does so since then; what else it tells moves no such instant.
      const since = () => C.projectsDrawing(w.inquiries, question).map((one) => [one.project, one.since]);
      const before = since();
      w.clock.advance(1000);
      receive(told(DUES, 3), told(TIPS, 3), told(MINE, 2, false));
      assert.deepEqual(since(), [before[0], [DUES, new Date(w.clock.now()).toISOString()]]);
      const project = { project: TIPS, how: "draws" } as const;
      const list = await w.done("bo", C.questions, { states: null, about: null, project, after: null, limit: 10 });
      assert.deepEqual(
        list.items.map((one) => one.question),
        [question],
      );
    },

  // canon:3k3wbp — A requirement can become a question, one question per requirement
  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  "a package opens one question for each thing of its own, with legs made ready, and alone concludes it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document } = await asked(w);
    const ann = await w.as("ann");
    assert.deepEqual(C.bindQuestionOpener(w.inquiries, ABOVE.name), { ok: false, code: "opener_bound" });
    const target = (await w.shown((await asked(w)).question)).basis.legs[0]?.target as unknown as C.LegOpened["target"];
    const given: C.LegOpened = { target, role: "supports", note: "x", drafted: null, limited: false };
    const twice = await C.readyLegs(w.opener, ann, null, [given, given]);
    assert.deepEqual(twice.ok ? null : [twice.code, twice.items], ["leg_held", ["1"]]);
    assert.equal(codeOf(await C.readyLegs(w.opener, await w.as("run"), null, [given])), "not_a_session");
    const legs = value(await C.readyLegs(w.opener, ann, null, [given]));
    const ask = opened("Do the two leases differ?", "pair-1", {
      legs,
      concludesItself: true,
      about: [{ document }] as never,
    });
    const made = value(above(w, (tx) => C.openFor(w.opener, tx, ann, ask)));
    const again = value(above(w, (tx) => C.openFor(w.opener, tx, ann, { ...ask, legs: null })));
    assert.deepEqual([made.already, again], [false, { question: made.question, already: true }]);
    assert.throws(() => above(w, (tx) => C.openFor(w.opener, tx, ann, { ...ask, of: "pair-2", project: TIPS })));
    assert.equal(
      codeOf(above(w, (tx) => C.openFor(w.opener, tx, ann, { ...ask, legs: null, words: " " }))),
      "text_malformed",
    );
    const shown = await w.shown(made.question);
    assert.deepEqual(
      [shown.origin, shown.basis.legs.length],
      [{ from: "package", package: ABOVE.name, of: "pair-1" }, 1],
    );
    await w.version(made.question, "first", { claim: CLAIM });
    const conclude = {
      question: made.question,
      seen: await w.seen(made.question),
      version: "first",
      falsifier: NONE,
      drafted: null,
    };
    assert.equal(await w.refused("ann", C.concludeQuestion, conclude), "concluded_elsewhere");
    const done = value(above(w, (tx) => C.concludeFor(w.opener, tx, ann, conclude)));
    assert.deepEqual([done.conclusion.claim, done.seen], [CLAIM, await w.seen(made.question)]);
    const other = await w.open("Another?");
    const else_ = { ...conclude, question: other.question, seen: other.seen };
    assert.equal(codeOf(above(w, (tx) => C.concludeFor(w.opener, tx, ann, else_))), "concluded_elsewhere");
    // One the machine raises rises from what the package found, and is surfaced.
    const run = await w.as("run");
    const surfaced = opened("Why do they differ?", "pair-3", {
      surfaced: { instances: [document], why: "Two copies." },
    });
    const raised = value(above(w, (tx) => C.openFor(w.opener, tx, run, surfaced)));
    assert.equal((await w.shown(raised.question)).state, "surfaced");
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:3ms3r3 — While open, a hunch links the evidence it joins
  "a search finds questions by words, state, subject and strength, and a hunch is walked only in its own question":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.attest(await w.read(text("The Board approved the lease.")));
      const board = await w.entity("office", "Port Board");
      const { question } = await w.open(LEASE, { about: [{ document }, { entity: board }] });
      await w.cite(question, inDocument(document));
      const mine = await w.open("Is my rent lawful?", { project: MINE });
      await w.settle();
      const reader = w.start.dimensions;
      const every = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
      const find = async (ask: object, who: "ann" | "bo" = "bo") => {
        const page = findIn(reader, await w.as(who), OWNER, { ...every, order: null, after: null, limit: 10, ...ask });
        return value(page).items.map((one) => one.record);
      };
      assert.deepEqual([await find({}), await find({}, "ann")], [[question], [mine.question, question]]);
      assert.deepEqual(await find({ terms: { op: "term", text: "harbor", prefix: false } }), [question]);
      assert.deepEqual(await find({ terms: { op: "term", text: "rent", prefix: false } }), []);
      assert.deepEqual(
        [await find({ entities: [board] }), await find({ documents: [document] })],
        [[question], [question]],
      );
      assert.deepEqual(await find({ on: { from: "2026-12-22", to: "2026-12-22" } }), [question]);
      assert.deepEqual(await find({ on: { from: "2026-12-23", to: "2026-12-24" } }), []);
      const counted = value(countIn(reader, await w.as("bo"), OWNER, every));
      assert.equal(counted.n, 1);
      const parts =
        value(findIn(reader, await w.as("bo"), OWNER, { ...every, order: null, after: null, limit: 10 })).items[0]
          ?.shown ?? [];
      const part = (name: string) => parts.find((one) => one.part === name)?.value;
      assert.deepEqual([part("capture"), part("connection"), part("legs")], ["B", "A", 1]);

      // A copy put back holds none of the letters, which are worked out again.
      const { sql } = w.state.storage;
      const tables = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_inquiry%_letter'").toArray();
      assert.equal(tables.length, 1);
      sql.exec(`DELETE FROM "${tables[0]?.name}"`);
      const stood = async () => {
        const page = findIn(reader, await w.as("bo"), OWNER, { ...every, order: null, after: null, limit: 10 });
        return value(page).items[0]?.shown.find((one) => one.part === "capture")?.value;
      };
      assert.equal(await stood(), "undetermined");
      await w.settle();
      assert.equal(await stood(), "B");

      const other = await w.open("Who sat on the Board?");
      await w.cite(other.question, inDocument(document), { hunch: true, note: "A guess." });
      const walk = async (inquiry: Id<string> | null) =>
        value(
          neighbours(reader, await w.as("bo"), OWNER, {
            node: document as Id<string>,
            kinds: null,
            at: null,
            after: null,
            limit: 10,
            inquiry,
          }),
        ).items;
      assert.deepEqual(await walk(null), []);
      const [hunch] = await walk(other.question);
      assert.deepEqual([hunch?.from, hunch?.to, hunch?.grounds.grade], [other.question, document, null]);
      assert.deepEqual(await walk(question), []);
    },

  "the readers handed on answer for what questions cite, are about and say": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const secret = await w.open("Is my rent lawful?", { project: MINE });
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    const target = (await w.shown(question)).basis.legs[0]?.target;
    if (target?.kind !== "content") assert.fail("no passage");
    const piece = { document: target.document, address: target.address } as never;
    assert.deepEqual(
      C.citedReader(w.inquiries)(bo, [piece, { ...(piece as object), address: "0".repeat(64) } as never]),
      [true, false],
    );
    const resting = C.restingReader(w.inquiries);
    assert.deepEqual([resting([id(document)], [TIPS], []), resting([id("INFO-none")], [TIPS], [])], [[question], []]);
    // Limiting a document is refused by capture while a question outside its projects is about it.
    const about = await w.read(text("Told in confidence."));
    await w.open("What was I told?", { about: [{ document: about }] });
    const limiting = { documents: [about], projects: [DUES], reason };
    assert.equal(await w.refused("ann", limitToProjects, limiting), "rests_elsewhere");
    const words = C.purposeWordsReader(w.inquiries);
    assert.deepEqual(
      [words(bo, { question, project: null }), words(bo, { question: secret.question, project: null })],
      [[LEASE], null],
    );
    const check = C.questionCheck(w.inquiries);
    assert.deepEqual(
      [await check(ann, question), await check(ann, secret.question), await check(bo, id("INQ-none"))],
      [true, false, false],
    );
    assert.equal(value(C.registerWorkOrder(w.inquiries, () => null)), true);
    assert.deepEqual(
      C.registerWorkOrder(w.inquiries, () => null),
      { ok: false, code: "work_order_registered" },
    );
    const persons = await C.personsNamedIn(w.inquiries, bo, "Nobody at all.", []);
    assert.deepEqual(persons, { persons: [], truncated: false });
  },

  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  // canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
  "a member records a statement of the team's with a leg and with the claim, only in force and as its kind allows":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.attest(await w.read(text("The Port Board approved the lease.")));
      const board = await w.entity("office", "Port Board");
      await w.mention(document, "Port Board", PARA(0));
      const { question } = await w.open(LEASE, { about: [{ document }] });
      const { leg } = await w.cite(question, inDocument(document));
      const bearing = { question, version: null, project: null };
      assert.equal(await w.done("bo", C.statementsBearing, bearing), null);
      const ref = await w.scrutiny(board, null, false);
      const apply = (given: object) =>
        w.refused("ann", C.applyStatement, {
          question,
          leg,
          statement: ref,
          effect: { did: "lowered", axis: "capture", to: "C" },
          ...given,
        } as never);
      assert.equal(await apply({}), "statement_not_in_force");
      await w.adopt(ref.set);
      const found = await w.done("bo", C.statementsBearing, bearing);
      assert.deepEqual(
        found?.legs.map((one) => [one.leg, one.bearing.length]),
        [[leg, 1]],
      );
      assert.deepEqual(
        [
          await apply({ leg: "none" }),
          await apply({ leg: null }),
          await apply({ effect: { did: "lowered", axis: "capture", to: "A" } }),
          await apply({ effect: { did: "inference_refused" } }),
          await apply({}),
        ],
        ["leg_unknown", "not_concluded", "effect_malformed", "effect_malformed", "accepted"],
      );
      const { axes } = await w.done("bo", C.strengthOf, { question, version: null, asPublished: false });
      assert.equal(axes.capture.letter, "C");
      assert.equal((await w.shown(question)).basis.legs[0]?.applied[0]?.by, actor("ann"));
      assert.equal(await apply({ effect: null }), "accepted");
      assert.deepEqual((await w.shown(question)).basis.legs[0]?.applied, []);
      await w.conclude(question, CLAIM);
      assert.equal(await apply({ leg: null, effect: { did: "excluded" } }), "accepted");
      assert.equal((await w.shown(question)).conclusion?.applied.length, 1);
      // With the words of a statement in force expunged, nobody can say what the lens is.
      const words = BIAS_PACKAGE.tables.find((one) => String(one.name) === "revision") ?? assert.fail("no words");
      const by = { producedBy: { component: BIAS_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") };
      await askHold(w.biasStore, { form: "bundle", bundle: id(ref.set) }, (hold) =>
        value(
          transact(w.biasStore, by, (tx) =>
            expunge(tx, words, { set_id: ref.set, revision: 1 }, { ground: "confidential" }, actor("ann"), hold),
          ),
        ),
      );
      assert.equal(await w.refused("bo", C.statementsBearing, bearing), "lens_untold");
    },
  "an imported finding is cited once the package that keeps acceptances has said it was accepted": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const target = { kind: "imported_finding", imported: "IMP-2026-0001", edition: 1, finding: "lease" };
    assert.equal(await w.refused("ann", C.citeLeg, citing(question, { target })), "acceptance_absent");
    value(C.registerAcceptedFindings(w.inquiries, (() => null) as never));
    assert.deepEqual(C.registerAcceptedFindings(w.inquiries, (() => null) as never), {
      ok: false,
      code: "accepted_findings_registered",
    });
    assert.equal(await w.refused("ann", C.citeLeg, citing(question, { target })), "acceptance_absent");
  },

  // canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "a chain read at a version that is there no longer is undetermined, never read at another account": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    await w.version(question, "first", { claim: CLAIM });
    const top = await w.open("Is the lease void?");
    await w.cite(top.question, onQuestion(question));
    const read = async () => {
      const asking = { version: null, stands: new Map([[id(question), "first"]]), audience: "team", credits: [] };
      const chain = value(
        await C.chainOf(w.inquiries, await w.as("ann"), { question: top.question, ...asking } as C.ChainAsked),
      );
      return [chain.findings.get(question)?.version, chain.whole];
    };
    assert.deepEqual(await read(), ["first", true]);
    const places = [{ at: "version", version: "first" }] as const;
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", C.expungeFromQuestion, { question, seen: await w.seen(question), places, ground, reason });
    assert.deepEqual(await read(), [undefined, false]);
  },
  "a statement recorded with the claim is no act on the live basis, and one may lower no finding upwards": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.attest(await w.read(text("The Board approved the lease."), { letter: "C" }));
    const statement = await w.scrutiny(await w.entity("office", "Port Board"));
    const { question } = await w.open(LEASE, { about: [{ document }] });
    await w.cite(question, inDocument(document));
    await w.conclude(question, CLAIM);
    const newest = async () => value(C.basesHeld(w.inquiries, await w.as("ann"), question, null, 1)).items[0];
    const before = await newest();
    w.clock.advance(DAY);
    await w.done("bo", C.applyStatement, { question, leg: null, statement, effect: { did: "excluded" } });
    assert.deepEqual([(await newest())?.by, (await newest())?.at], [before?.by, before?.at]);

    const top = await w.open("Is the lease void?");
    const { leg } = await w.cite(top.question, onQuestion(question));
    const lower = (to: "A" | "D") =>
      w.refused("ann", C.applyStatement, {
        question: top.question,
        leg,
        statement,
        effect: { did: "lowered", axis: "capture", to },
      });
    assert.deepEqual([await lower("A"), await lower("D")], ["effect_malformed", "accepted"]);
  },
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "the letters a search reads are worked out for what has waited longest first, then for what serves an objective":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.attest(await w.read(text("The Board approved the lease.")));
      const make = async () => {
        const { question } = await w.open(LEASE, { about: [{ document }] });
        await w.cite(question, inDocument(document));
        return question;
      };
      const old = await make();
      w.clock.advance(2 * 3_600_000);
      const [plain, serving] = [await make(), await make()];
      value(C.registerWorkOrder(w.inquiries, (one) => (one === serving ? "objective_gap" : null)));
      const { sql } = state.storage;
      const [table] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_inquiry%_letter'").toArray();
      sql.exec("CREATE TABLE worked (question TEXT)");
      sql.exec(
        `CREATE TRIGGER working AFTER UPDATE OF at ON "${table?.name}" BEGIN INSERT INTO worked VALUES (new.question); END`,
      );
      await w.settle();
      const worked = sql.exec("SELECT question FROM worked ORDER BY rowid").toArray();
      assert.deepEqual(
        worked.map((row) => row.question),
        [old, serving, plain],
      );
    },
  "a start whose names are held is refused by the package that holds them": async (state, env) => {
    const twice = world(state, env, { first: (start) => void C.startInquiry(start) });
    await assert.rejects(twice, /registration_refused.*"package":"kernel\/record"/);
  },
});
