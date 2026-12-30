import assert from "node:assert/strict";
import type { FieldCondition } from "@civicsmith/found-query";
import { restoreDocuments, setAsideDocuments } from "@civicsmith/intake-review";
import { type FindAsk, findIn, neighbours, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { transact } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { receiveDrawings } from "@civicsmith/slice-inquiry";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  basesHeld,
  citedReader,
  evidenceOn,
  flagOf,
  purposeWordsReader,
  QUESTION_READING_PACKAGE,
  questionCheck,
  questionHistory,
  questionMarkable,
  questionReadingRebuild,
  questions,
  questionsNaming,
  readQuestion,
  registerAcceptedFindings,
  restingOn,
  restingReader,
  settleFlag,
} from "../../contract.ts";
import { positionAt, State } from "../../src/state.ts";
import { at, type CallerName, DUES, id as idOf, MINE, PROJECTS, TIPS, value } from "./callers.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const LEASE = "The Board met on Monday.\n\nAcme Dredging signed the lease.\n\nNothing else was done.\n";
const ALL = { states: null, about: null, project: null, after: null, limit: 200 };
const begin = async (state: DurableObjectState, env: Parameters<typeof world>[1]) => {
  const w = await world(state, env);
  const t = using(w);
  t.accepting();
  const listed = async (who: CallerName, asked: Partial<typeof ALL | Record<string, unknown>> = {}) =>
    (await t.done(who, questions, { ...ALL, ...asked } as never)).items.map((one) => one.question);
  /** A search over questions by conditions on their fields, or by words. */
  const found = async (who: CallerName, fields: readonly FieldCondition[], more: Partial<FindAsk> = {}) => {
    const ask: FindAsk = {
      types: null,
      terms: null,
      entities: null,
      documents: null,
      on: null,
      order: null,
      after: null,
      limit: 50,
      ...more,
      fields,
    };
    return value(findIn(w.dimensions, await w.as(who), QUESTION_READING_PACKAGE.name, ask));
  };
  const letters = async (question: string) => {
    const { items } = await found("ann", []);
    const shown = items.find((one) => one.record === question)?.shown;
    const of = (part: string) => shown?.find((one) => one.part === part)?.value;
    return [of("capture"), of("connection")];
  };
  return { w, ...t, listed, found, letters };
};

export const Cases = casesObject({
  // canon:vcecev — Question
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:46dfe4 — A capture for one member's question set aside by another is never silent
  "a question's page has all of it, less what the reader may not see, of which it says only that there is some": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { entity } = await t.done("ann", createEntity, { kind: "institution", label: "Acme", aliases: [] });
    const paper = await t.read("About the lease.\n");
    await t.limit(paper, [DUES]);
    const asked = await t.asked("Who signed the lease?", [{ entity }]);
    const document = await t.read(LEASE);
    const open = await t.cited(asked.id, t.cites({ document, place: para(1) }));
    const note = { hunch: true, note: "It must be." };
    const own = await t.cited(asked.id, t.cites({ document, place: para(0) }), note);
    const kept = await t.cited(asked.id, t.cites({ document: paper, place: null }), note, true);
    const brought = await t.read("A letter for this question.\n", "https://port.example.org/other", asked.id);
    const both = { documents: [brought] };
    await t.done("bo", setAsideDocuments, { ...both, reason: "It is another lease." });

    const all = await t.done("ann", readQuestion, { question: asked.id });
    assert.deepEqual(
      [all.words, all.state, all.askedBy, all.limited, all.about, all.claim, all.published],
      ["Who signed the lease?", "open", "ann", false, [{ entity }], null, false],
    );
    assert.deepEqual([all.structure, all.conclusion, all.aside, all.publishedIn], [null, null, null, []]);
    assert.equal(all.seen, (await t.held(asked.id)).seen);
    const keys = (shown: typeof all) => [shown.basis.legs.map((one) => one.leg), shown.hunches, shown.basis.withheld];
    assert.deepEqual(keys(all), [[open.leg, own.leg, kept.leg], [own.leg, kept.leg], false]);
    const some = await t.done("bo", readQuestion, { question: asked.id });
    assert.deepEqual(keys(some), [[open.leg, own.leg], [own.leg], true]);
    assert.ok(!JSON.stringify(some).includes(kept.leg) && !JSON.stringify(some).includes(paper));
    assert.deepEqual(
      some.documentsAside.map((one) => [one.document, one.by, one.reason]),
      [[brought, "bo", "It is another lease."]],
    );
    await t.done("ann", restoreDocuments, { ...both, reason: "It is this one." });
    assert.deepEqual((await t.done("bo", readQuestion, { question: asked.id })).documentsAside, []);

    // canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
    for (const leg of [own, kept]) {
      const { live, cleared } = await t.held(asked.id);
      const gone = {
        leg,
        how: "holds_without",
        by: "ann" as never,
        at: at(t.w.clock.now()),
        reason: "It holds.",
      } as const;
      const legs = live.legs.filter((one) => one.leg !== leg.leg);
      await t.write(asked.id, { live: { ...live, legs }, cleared: [...cleared, gone] }, { did: "hunch_cleared" });
    }
    // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
    const connected = async (who: CallerName) =>
      value(evidenceOn(t.w.reading, await t.w.as(who), asked.id)).map((one) => [
        one.from,
        one.leg,
        one.seen,
        one.went !== null,
      ]);
    const without = (leg: string, seen: boolean) => ["held_without", leg, seen, true];
    const live = ["basis", open.leg, true, false];
    assert.deepEqual(await connected("ann"), [live, without(own.leg, true), without(kept.leg, true)]);
    assert.deepEqual(await connected("bo"), [live, without(own.leg, true), without(kept.leg, false)]);
    const after = async (who: CallerName) => {
      const { hunches, hunchesCleared } = await t.done(who, readQuestion, { question: asked.id });
      return [hunches, hunchesCleared.map((one) => one.leg)];
    };
    assert.deepEqual(await after("ann"), [[], [kept.leg, own.leg]]);
    assert.deepEqual(await after("bo"), [[], [own.leg]]);
    const refused = await t.ask("ann", readQuestion, { question: "INQ-2026-aaaaaaaaaaaaaaaa" });
    assert.ok(!refused.ok && refused.code === "question_unknown");
  },

  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  // canon:m3nb22 — A count is a disclosure
  // canon:3j471j — People
  "questions are listed and counted for each reader as if those kept from them were not there": async (state, env) => {
    const t = await begin(state, env);
    const { entity } = await t.done("ann", createEntity, { kind: "institution", label: "Acme", aliases: [] });
    const kept = await t.read("Given in confidence.\n");
    await t.limit(kept, [DUES]);
    const first = await t.asked("Who signed the lease?", [{ entity }], TIPS);
    const second = await t.asked("Who may sign?");
    const mine = await t.asked("Did they lie to me?", [{ entity }], MINE);
    const third = await t.asked("Was it paid?", [{ entity }]);
    await t.write(second.id, { state: "deferred" }, { did: "set_aside", said: { reason: "Later." } });

    assert.deepEqual(await t.listed("ann"), [third.id, mine.id, second.id, first.id]);
    assert.deepEqual(await t.listed("bo"), [third.id, second.id, first.id]);
    assert.deepEqual(await t.listed("bo", { states: ["deferred", "dismissed"] }), [second.id]);
    assert.deepEqual(await t.listed("bo", { about: { entity } }), [third.id, first.id]);
    const page = (who: CallerName, after: string | null) =>
      t.done(who, questions, { ...ALL, limit: 1, after } as never);
    const start = await page("bo", null);
    const next = await page("bo", start.next);
    assert.deepEqual([start.items[0]?.question, next.items[0]?.question], [third.id, second.id]);
    const last = await page("bo", next.next);
    assert.deepEqual([last.items[0]?.question, last.next], [first.id, null]);
    const elsewhere = await t.ask("bo", questions, { ...ALL, states: ["open"], after: start.next } as never);
    assert.ok(!elsewhere.ok && elsewhere.code === "position_malformed");

    const position = (place: number) => positionAt(State.of(t.w.reading), "questions", place).length;
    assert.equal(position(1), position(100_000));

    // A project's thinking is read by those in it alone.
    const askedIn = { project: { project: TIPS, how: "asked_in" } };
    assert.deepEqual([await t.listed("bo", askedIn), await t.listed("cy", askedIn)], [[first.id], []]);
    const drawing = { draws: true, stands: null, concluded: null };
    for (const [order, question] of [second.id, third.id].entries()) {
      const change = { message: `m-${order}`, project: TIPS, question, order: 1, drawing };
      value(receiveDrawings(t.w.inquiries, await t.w.as("scheduler"), [change]));
    }
    const draws = { project: { project: TIPS, how: "draws" } };
    assert.deepEqual([await t.listed("bo", draws), await t.listed("cy", draws)], [[third.id, second.id], []]);
    assert.deepEqual(await t.listed("bo", { ...draws, about: { entity } }), [third.id]);

    const naming = async (who: CallerName) =>
      t.done(who, questionsNaming, { about: [{ entity }, { entity: "ENT-no-such" }, { document: kept }] });
    const none = { questions: 0, more: false, newest: null };
    assert.deepEqual(await naming("bo"), [{ questions: 2, more: false, newest: third.at }, none, none]);
    assert.equal((await naming("ann"))[0]?.questions, 3);
    const many = await t.ask("ann", questionsNaming, { about: Array.from({ length: 201 }, () => ({ entity })) });
    assert.ok(!many.ok && many.code === "arguments_malformed");
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:46dfe4 — A capture for one member's question set aside by another is never silent
  "a question's history has what became of its documents among its own acts, and leaves out what is withheld": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const { id } = await t.asked("Who signed the lease?");
    const paper = await t.read("Given in confidence.\n");
    await t.limit(paper, [DUES]);
    const brought = await t.read("A letter for this question.\n", "https://port.example.org/other", id);
    t.w.clock.advance(1000);
    await t.done("bo", setAsideDocuments, { documents: [brought], reason: "It is another lease." });
    const kept = await t.cited(id, t.cites({ document: paper, place: null }), {}, true);
    t.w.clock.advance(1000);
    await t.done("ann", restoreDocuments, { documents: [brought], reason: "It is this one." });
    await t.write(id, { words: "Who signed?" }, { did: "reworded", said: { words: "Who signed the lease?" } });

    const read = async (who: CallerName, limit: number) => {
      const acts = [];
      for (let after: string | null = null; ; ) {
        const page: { items: readonly { did: string }[]; next: string | null } = await t.done(who, questionHistory, {
          question: id,
          after,
          limit,
        });
        acts.push(...page.items);
        if (page.next === null) return acts;
        after = page.next;
      }
    };
    const did = (acts: readonly { did: string }[]) => acts.map((one) => one.did);
    const all = ["reworded", "document_restored", "leg_cited", "document_set_aside", "asked"];
    assert.deepEqual(did(await read("ann", 200)), all);
    assert.deepEqual(await read("ann", 1), await read("ann", 200));
    const some = await read("bo", 2);
    assert.deepEqual(did(some), ["reworded", "document_restored", "document_set_aside", "asked"]);
    assert.ok(!JSON.stringify(some).includes(kept.leg));
    const [reworded, restored] = (await t.done("ann", questionHistory, { question: id, after: null, limit: 2 })).items;
    assert.deepEqual([reworded?.words, reworded?.by, reworded?.document], ["Who signed the lease?", "ann", null]);
    assert.deepEqual([restored?.document, restored?.reason], [brought, "It is this one."]);

    // The live basis is dated by the newest act on it that this call is told of.
    const basis = async (who: CallerName) => {
      const page = value(basesHeld(t.w.reading, await t.w.as(who), id, null, 1));
      const [live] = page.items;
      return [live?.at, live?.by, live?.legs.map((one) => [one.leg, one.seen])];
    };
    const question = await t.held(id);
    const by = { by: "member", member: "ann" };
    const [cited] = (await t.done("ann", questionHistory, { question: id, after: null, limit: 5 })).items.filter(
      (one) => one.did === "leg_cited",
    );
    assert.deepEqual(await basis("ann"), [cited?.at, by, [[kept.leg, true]]]);
    assert.deepEqual(await basis("bo"), [question.at, by, [[kept.leg, false]]]);

    // Nor does what changed in a question that was marked tell of the leg withheld, or of an account written with it.
    await t.account(id, "First", "Acme signed it.");
    const { changes } = questionMarkable(t.w.reading);
    const changed = async (who: CallerName, since: number) =>
      changes(await t.w.as(who), id, at(since)).map(({ what }) => what);
    assert.deepEqual(await changed("ann", 0), ["parts_changed", "words_changed", "parts_changed"]);
    assert.deepEqual(await changed("bo", 0), ["words_changed"]);
    assert.deepEqual(await changed("ann", t.w.clock.now()), []);

    // Once an account and every reason are expunged, what was done to the question beside that account is still told,
    // and that something was expunged, as the history says it to all.
    const said = { reason: "It is the lease itself.", on: { leg: kept.leg, target: kept.target, stood: null } };
    await t.write(id, {}, { did: "leg_changed", said });
    await t.expunged(id, "First");
    assert.deepEqual(await changed("ann", 0), ["parts_changed", "words_changed", "parts_changed", "parts_changed"]);
    assert.deepEqual(await changed("bo", 0), ["words_changed", "parts_changed"]);
    const raised = await t.surfaced("Which lease is it?", []);
    await t.write(raised.id, { state: "open", words: "Which lease was signed?" }, { did: "taken_up" });
    await t.account(raised.id, "First", "The second.");
    await t.write(raised.id, {}, { did: "wait_set" });
    await t.expunged(raised.id, "First");
    const told = changes(await t.w.as("bo"), raised.id, at(0)).map(({ what }) => what);
    assert.deepEqual(told, ["state_moved", "words_changed", "parts_changed", "parts_changed"]);
  },

  // canon:75741y — Severing an edge discharges support, never connection
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "what rests on a thing is told by leg and account, and one that rests there no longer is said to": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const document = await t.read(LEASE);
    const { id } = await t.asked("Who signed the lease?");
    const mine = await t.asked("Did they lie to me?", [], MINE);
    const leg = await t.cited(id, t.cites({ document, place: para(1) }));
    const other = await t.cited(mine.id, t.cites({ document, place: para(0) }));
    await t.conclude(id, "First", "Acme signed it.");
    const resting = async (who: CallerName, limit = 200) => {
      const all = [];
      for (let after: string | null = null; ; ) {
        const asked: { on: string; after: string | null; limit: number } = { on: document, after, limit };
        const page = await t.done(who, restingOn, asked);
        all.push(...page.items.map((one) => [one.question, one.version, one.leg, one.live]));
        if (page.next === null) return all.sort((a, b) => String(a).localeCompare(String(b)));
        after = page.next;
      }
    };
    const stands = [
      [id, null, leg.leg, true],
      [id, "First", leg.leg, true],
    ].sort((a, b) => String(a).localeCompare(String(b)));
    assert.deepEqual(await resting("bo"), stands);
    assert.deepEqual(await resting("bo", 1), stands);
    assert.equal((await resting("ann")).length, 3);

    const cited = citedReader(t.w.reading);
    const pieces = [leg, other].map(({ target }) => {
      const { address } = target as Extract<LegTarget, { readonly kind: "content" }>;
      return { document, address };
    });
    assert.deepEqual(cited(await t.w.as("ann"), pieces), [true, true]);
    assert.deepEqual(cited(await t.w.as("bo"), pieces), [true, false]);

    const { live, withdrawn } = await t.held(id);
    const taken = { leg, by: "ann" as never, at: at(t.w.clock.now()) };
    await t.write(
      id,
      { live: { ...live, legs: [] }, withdrawn: [...withdrawn, taken] },
      { did: "leg_withdrawn", said: { on: { leg: leg.leg, target: leg.target, stood: leg.stood } } },
    );
    const now = await resting("bo");
    assert.deepEqual(
      now.filter((one) => one[1] === null),
      [[id, null, leg.leg, false]],
    );
    const page = value(basesHeld(t.w.reading, await t.w.as("bo"), id, null, 1));
    assert.deepEqual([page.items[0]?.version, page.items[0]?.legs], [null, []]);
    const rest = value(basesHeld(t.w.reading, await t.w.as("bo"), id, page.next, 1));
    const [first] = rest.items;
    assert.deepEqual(
      [first?.version, first?.claim, first?.legs.length, rest.next],
      ["First", "Acme signed it.", 1, null],
    );
    const stray = basesHeld(t.w.reading, await t.w.as("bo"), id, "no position", 1);
    assert.ok(!stray.ok && stray.code === "position_malformed");
    // What was withdrawn is still told, beside the version that has it.
    const ever = value(evidenceOn(t.w.reading, await t.w.as("bo"), id));
    assert.deepEqual(
      ever.map((one) => [one.from, one.version, one.claim, one.state, one.leg]),
      [
        ["version", "First", "Acme signed it.", "accepted", leg.leg],
        ["withdrawn", null, null, null, leg.leg],
      ],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:388sqf — A run's context kind must match the item it names
  // canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
  "packages beneath are told what rests on a document they limit, a question's words, and whether a run may be over it":
    async (state, env) => {
      const t = await begin(state, env);
      const document = await t.read(LEASE);
      const open = await t.asked("Who signed the lease?", [{ document }]);
      const mine = await t.asked("Did they lie to me?", [{ document }], MINE);
      // What the machine alone tied to it rests on nothing until a member asks the question.
      const raised = await t.surfaced("Do these papers agree?", [{ document }]);
      const resting = restingReader(t.w.reading);
      assert.deepEqual(resting([document], [MINE], PROJECTS), [open.id]);
      assert.deepEqual(new Set(resting([document], [TIPS], PROJECTS)), new Set([open.id, mine.id]));
      await t.write(raised.id, { state: "open" }, { did: "taken_up" });
      assert.ok(resting([document], [MINE], PROJECTS)?.includes(raised.id));
      const [ann, bo] = [await t.w.as("ann"), await t.w.as("bo")];
      const words = purposeWordsReader(t.w.reading);
      assert.deepEqual(words(ann, { question: mine.id, project: null }), ["Did they lie to me?"]);
      assert.equal(words(bo, { question: mine.id, project: null }), null);
      assert.equal(words(ann, { question: null, project: TIPS }), null);
      const check = questionCheck(t.w.reading);
      assert.deepEqual(
        [await check(bo, open.id), await check(ann, mine.id), await check(bo, idOf("INQ-9"))],
        [true, false, false],
      );
      const twice = registerAcceptedFindings(t.w.reading, () => null);
      assert.ok(!twice.ok && twice.code === "accepted_findings_registered");
    },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:343836 — A write over a stale base is never silently applied
  "a flag says what came under it and through which leg, and ends by the re-evaluation of whoever saw all of it":
    async (state, env) => {
      const t = await begin(state, env);
      const beneath = await t.asked("Was it signed?");
      const above = await t.asked("Is the lease good?");
      const leg = await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
      const flag = async (who: CallerName = "ann") => value(flagOf(t.w.reading, await t.w.as(who), above.id));
      assert.equal(await flag(), null);
      const reword = (words: string) => t.write(beneath.id, { words }, { did: "reworded" });
      await reword("Was it signed at all?");
      const first = await flag();
      assert.deepEqual(
        first?.events.map((one) => [one.source, one.edition, one.seen, one.through]),
        [[beneath.id, null, true, [{ version: null, leg: leg.leg, role: "supports", live: true }]]],
      );
      const settle = async (who: CallerName, stamp: string) => {
        const ctx = await t.w.as(who);
        const by = { producedBy: { component: QUESTION_READING_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
        const done = transact(t.w.keepingStore, by, (tx) =>
          settleFlag(t.w.reading, tx, ctx, above.id, stamp, "REEV-1"),
        );
        return done.ok ? "settled" : done.code;
      };
      await reword("Was it ever signed?");
      const second = await flag();
      assert.equal(second?.events.length, 2);
      assert.equal(await settle("ann", String(first?.stamp)), "flag_moved");
      assert.equal(await settle("run", String(second?.stamp)), "not_a_session");
      assert.equal(await settle("away", String(second?.stamp)), "not_a_session");
      assert.equal(await settle("ann", String(second?.stamp)), "settled");
      assert.equal(await flag(), null);
      assert.equal(await settle("ann", String(second?.stamp)), "flag_moved");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "of an act on a leg withheld from a member no flag, history, page, account or mark tells them": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const beneath = await t.asked("Was it signed?");
    const above = await t.asked("Is the lease good?");
    await t.cited(above.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
    const paper = await t.read("Given in confidence.\n");
    await t.limit(paper, [DUES]);
    const kept = await t.cited(beneath.id, t.cites({ document: paper, place: null }), {}, true);
    const by = "ann" as never;
    const then = new Date(t.w.clock.now() + 1000).toISOString() as Instant;
    const grounds = [{ label: "a", statement: "It is enough", assertedBy: by, at: then, drafted: null }];
    const live = { legs: [{ ...kept, ground: "a" }], grounds };
    await t.write(beneath.id, { live, structure: { by, at: then } }, { did: "legs_grouped" });
    const told = async (who: CallerName) => {
      const ctx = await t.w.as(who);
      const { items } = await t.done(who, questionHistory, { question: beneath.id, after: null, limit: 50 });
      const { structure } = await t.done(who, readQuestion, { question: beneath.id });
      const [account] = value(basesHeld(t.w.reading, ctx, beneath.id, null, 1)).items;
      return {
        flag: value(flagOf(t.w.reading, ctx, above.id))?.events.map((one) => [one.seen, one.through.length]),
        history: items.map((one) => one.did),
        structure: structure?.by ?? null,
        account: account?.at === beneath.at,
        marked: questionMarkable(t.w.reading).changes(ctx, beneath.id, beneath.at).length,
      };
    };
    const flag = (seen: boolean) => Array(2).fill([seen, seen ? 1 : 0]);
    const history = ["legs_grouped", "leg_cited", "asked"];
    const all = { flag: flag(true), history, structure: "ann", account: false, marked: 2 };
    assert.deepEqual(await told("ann"), all);
    const none = { flag: flag(false), history: ["asked"], structure: null, account: true, marked: 0 };
    assert.deepEqual(await told("bo"), none);
    // What both see is told to both, though the last to say how the legs belong together acted on what one may not see.
    const open = await t.cited(beneath.id, t.cites({ kind: "inquiry", inquiry: (await t.asked("Who signed?")).id }));
    const sets = [
      { ...live, legs: [...live.legs, { ...open, ground: "a" }] },
      { ...live, legs: [...live.legs, open] },
    ];
    for (const next of sets)
      await t.write(beneath.id, { live: next, structure: { by, at: then } }, { did: "legs_grouped" });
    assert.equal((await told("bo")).structure, "ann");
    const withdrawn = [{ leg: kept, by, at: then }];
    const left = new Date(t.w.clock.now() + 1000).toISOString() as Instant;
    const gone = { live: { legs: [open], grounds: [] }, withdrawn, structure: { by, at: left } };
    await t.write(beneath.id, gone, { did: "leg_withdrawn", said: { on: kept } });
    const last = async (who: CallerName) => (await t.done(who, readQuestion, { question: beneath.id })).structure?.at;
    assert.equal(await last("ann"), left);
    assert.ok(Date.parse(String(await last("bo"))) < Date.parse(left));
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:xndp3h — Strength is derived, never stated
  "a search finds questions by their words and fields, and by letters worked out anew up the chain after a change":
    async (state, env) => {
      const t = await begin(state, env);
      const beneath = await t.asked("Was it signed?");
      const middle = await t.asked("Is the lease good?");
      const top = await t.asked("May the port go on?");
      await t.worth(beneath.id, "B");
      await t.cited(middle.id, t.cites({ kind: "inquiry", inquiry: beneath.id }));
      await t.cited(top.id, t.cites({ kind: "inquiry", inquiry: middle.id }));
      // Until they are worked out, a search answers the letters that stood before.
      assert.deepEqual(await t.letters(top.id), ["unrated", "unrated"]);
      await t.settle();
      assert.deepEqual(await t.letters(top.id), ["B", "B"]);
      const empty = await t.asked("Who may sign?");
      await t.worth(beneath.id, "C", {}, DUES);
      const mine = await t.asked("Did they lie to me?", [], MINE);
      await t.settle();
      assert.deepEqual(await t.letters(top.id), ["C", "C"]);
      assert.deepEqual(await t.letters(empty.id), ["unrated", "unrated"]);

      const of = (items: readonly { readonly record: Id<string> }[]) => items.map((one) => one.record);
      const least = { field: "capture", is: ">=", value: "C" } as const;
      // One of whose legs one is withheld is left out whole.
      assert.deepEqual(of((await t.found("ann", [least])).items), [top.id, middle.id, beneath.id]);
      assert.deepEqual(of((await t.found("bo", [least])).items), [top.id, middle.id]);
      const legs = (is: number) => [{ field: "legs", is: "=", value: is }] as const;
      assert.deepEqual(of((await t.found("ann", legs(2))).items), [beneath.id]);
      assert.deepEqual(of((await t.found("bo", legs(2))).items), []);
      const lie = { op: "term", text: "lie", prefix: false } as const;
      assert.deepEqual(of((await t.found("ann", [], { terms: lie })).items), [mine.id]);
      assert.deepEqual((await t.found("bo", [], { terms: lie })).items, []);
      assert.equal((await t.found("bo", [{ field: "asked_by", is: "=", value: "ann" }])).items.length, 3);
      const open = await t.found("ann", [{ field: "state", is: "=", value: "open" }], { limit: 2 });
      const more = await t.found("ann", [{ field: "state", is: "=", value: "open" }], { after: open.next });
      assert.deepEqual([...of(open.items), ...of(more.items)], [mine.id, empty.id, top.id, middle.id, beneath.id]);
    },

  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  // canon:3ms3r3 — While open, a hunch links the evidence it joins
  "a passage names the questions that rest on it, and a hunch joins what it names in its own question alone": async (
    state,
    env,
  ) => {
    const t = await begin(state, env);
    const document = await t.read(LEASE);
    const { id } = await t.asked("Who signed the lease?");
    await t.cited(id, t.cites({ document, place: para(1) }), { hunch: true, note: "It must be." });
    const mine = await t.asked("Did they lie to me?", [], MINE);
    await t.cited(mine.id, t.cites({ document, place: para(1) }));
    const recorded = async (who: CallerName, n: number) => {
      const ask = { document, extents: [para(n) as never], limit: 10 };
      const { items } = value(recordedAtIn(t.w.dimensions, await t.w.as(who), QUESTION_READING_PACKAGE.name, ask));
      return items.map((one) => [one.record, one.recordedBy]);
    };
    assert.deepEqual(await recorded("bo", 1), [[id, "ann"]]);
    assert.deepEqual(await recorded("bo", 0), []);
    assert.equal((await recorded("ann", 1)).length, 2);
    const { items } = await t.found("bo", [], { documents: [document] });
    assert.deepEqual(
      items.map((one) => [one.record, one.cites.map((each) => each.document)]),
      [[id, [document]]],
    );
    const joined = async (node: string, inquiry: Id<string> | null, who: CallerName = "bo") => {
      const ask = { node: idOf(node), kinds: null, at: null, after: null, limit: 10, inquiry };
      const page = value(neighbours(t.w.dimensions, await t.w.as(who), QUESTION_READING_PACKAGE.name, ask));
      return page.items.map((one) => [one.kind, one.from, one.to, one.grounds.grade]);
    };
    const hop = [["hunch", id, document, null]];
    assert.deepEqual([await joined(id, id), await joined(document, id)], [hop, hop]);
    assert.deepEqual([await joined(document, null), await joined(document, mine.id, "ann")], [[], []]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every question is owed its letters again once a copy is put back": async (state, env) => {
    const t = await begin(state, env);
    const ids = [(await t.asked("Was it signed?")).id, (await t.asked("Is the lease good?")).id];
    await t.settle();
    const stood = async () => {
      const { items } = await t.found("ann", []);
      return ids.map((id) => {
        const shown = items.find((one) => one.record === id)?.shown;
        return Date.parse(String(shown?.find((one) => one.part === "stood")?.value));
      });
    };
    const before = await stood();
    t.w.clock.advance(1000);
    await t.settle();
    assert.deepEqual(await stood(), before);
    const { rebuild } = questionReadingRebuild(t.w.reading);
    for (let after = rebuild(null); after !== null; ) after = rebuild(after);
    await t.settle();
    assert.deepEqual(
      await stood(),
      before.map((_) => t.w.clock.now()),
    );
  },
});
