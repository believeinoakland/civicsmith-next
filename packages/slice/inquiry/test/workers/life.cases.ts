// A question's life outside any project: concluded, reopened, set aside, divided, and what it waits for.
import assert from "node:assert/strict";
import { type ObjectTypeName, writeDocument } from "@civicsmith/kernel-grammar";
import { promote } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import { type Leg, writeQuestionBasis } from "@civicsmith/slice-basis";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  actor,
  citing,
  DAY,
  DUES,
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
const reason = "The record changed.";
const OWNER = C.INQUIRY_PACKAGE.name;

async function asked(w: World) {
  const document = await w.read(text("The Board approved the lease.", "No vote was held."));
  const { question } = await w.open(LEASE, { about: [{ document }] });
  const one = (await w.cite(question, inDocument(document, PARA(0)))).leg;
  const two = (await w.cite(question, inDocument(document, PARA(1)))).leg;
  return { document, question, one, two };
}
const did = async (w: World, question: string) =>
  (await w.done("bo", C.questionHistory, { question, after: null, limit: 3 })).items.map((one) => [
    one.did,
    one.reason,
  ]);

export const Cases = casesObject({
  // canon:pz65rc — Concluding
  // canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
  "a member concludes on their own account or one accepted, and says what would overturn it": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    await w.version(question, "unclaimed");
    await w.version(question, "first", { claim: CLAIM });
    const conclude = async (given: object = {}, who: "ann" | "bo" | "run" = "ann") => {
      const args = {
        question,
        seen: await w.seen(question),
        version: "first",
        falsifier: NONE,
        drafted: null,
        ...given,
      };
      return w.ask(who, C.concludeQuestion, args);
    };
    const code = async (...given: Parameters<typeof conclude>) => {
      const answer = await conclude(...given);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.deepEqual(
      [
        await code({}, "run"),
        await code({}, "bo"),
        await code({ seen: "old" }),
        await code({ version: "none" }),
        await code({ version: "unclaimed" }),
        await code({ falsifier: { stated: "  " } }),
        await code({ falsifier: { stated: "a\nb" } }),
        await code({ falsifier: { stated: "x".repeat(C.TEXT_MAX.falsifier + 1) } }),
      ],
      [
        "assistant_fenced",
        "version_not_accepted",
        "question_moved",
        "version_unknown",
        "claim_missing",
        "falsifier_unaccounted",
        "falsifier_malformed",
        "text_malformed",
      ],
    );
    const made = await conclude({ falsifier: { stated: "Minutes that record a vote" } });
    if (!made.ok) assert.fail(made.code);
    const { claim, by, adopted, conditions, applied } = made.value.conclusion;
    assert.deepEqual([claim, by, adopted, conditions, applied], [CLAIM, actor("ann"), true, [], []]);
    const shown = await w.shown(question, "cy");
    assert.deepEqual([shown.state, shown.claim, shown.conclusion?.version], ["concluded", CLAIM, "first"]);
    assert.equal(await code(), "conclusion_stands");
    const move = { question, version: "first", to: "rejected", reason } as const;
    assert.equal(await w.refused("ann", C.moveVersion, move), "version_concluded_on");
    const reword = { question, seen: shown.seen, words: "Another?", reason, acknowledged: [], drafted: null };
    assert.equal(await w.refused("ann", C.rewordQuestion, reword), "conclusion_stands");
    const aside = { question, seen: shown.seen, to: "deferred", reason } as const;
    assert.equal(await w.refused("ann", C.setQuestionAside, aside), "conclusion_stands");
  },
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a conclusion stands until a member reopens the question, which flags what rests on it": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const above = await w.open("Is the lease void?");
    const { leg } = await w.cite(above.question, onQuestion(question));
    const reopen = async (seen?: string) =>
      w.refused("bo", C.reopenQuestion, { question, seen: seen ?? (await w.seen(question)), reason, acknowledged: [] });
    assert.equal(await reopen(), "nothing_to_reopen");
    await w.conclude(question, CLAIM);
    await w.settle();
    const ctx = await w.as("bo");
    const before = C.flagOf(w.inquiries, ctx, above.question);
    assert.ok(before.ok);
    assert.equal(await reopen("old"), "question_moved");
    assert.equal(await reopen(), "accepted");
    const shown = await w.shown(question);
    assert.deepEqual([shown.state, shown.conclusion, shown.claim], ["open", null, null]);
    assert.deepEqual((await did(w, question))[0], ["reopened", reason]);
    const flag = C.flagOf(w.inquiries, ctx, above.question);
    assert.ok(flag.ok && flag.value !== null);
    const last = flag.value.events.at(-1);
    assert.deepEqual([last?.source, last?.seen, last?.through.map((one) => one.leg)], [question, true, [leg]]);
  },
  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a question is set aside only where no project draws on it and no other rests on it": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const aside = async (to: "deferred" | "dismissed" = "dismissed", who: "ann" | "bo" = "bo") =>
      w.ask(who, C.setQuestionAside, { question, seen: await w.seen(question), to, reason });
    const drawing = { draws: true, stands: null, concluded: null };
    const told = (draws: boolean, order: number) => [
      { message: `m-${order}`, project: TIPS, question, order, drawing: { ...drawing, draws } },
    ];
    const scheduler = await w.as("scheduler");
    assert.deepEqual(C.receiveDrawings(w.inquiries, await w.as("ann"), told(true, 1)), {
      ok: false,
      code: "not_the_scheduler",
    });
    C.receiveDrawings(w.inquiries, scheduler, told(true, 1));
    const drawn = await aside();
    assert.deepEqual(drawn.ok ? null : [drawn.code, drawn.items], ["drawn_on", [TIPS]]);
    C.receiveDrawings(w.inquiries, scheduler, told(false, 2));
    const above = await w.open("Is the lease void?");
    const { leg } = await w.cite(above.question, onQuestion(question));
    const rested = await aside();
    assert.deepEqual(rested.ok ? null : [rested.code, rested.items], ["rested_on", [above.question]]);
    await w.done("ann", C.withdrawLeg, { question: above.question, leg, reason });
    assert.equal((await aside("deferred")).ok, true);
    const again = await aside("deferred");
    assert.equal(again.ok ? null : again.code, "state_unchanged");
    assert.equal((await aside("dismissed")).ok, true);
    assert.deepEqual((await w.shown(question)).aside?.reason, reason);
    assert.equal(await w.refused("ann", C.citeLeg, { ...cites(above.question, question) }), "target_retired");
    const args = { question, seen: await w.seen(question), version: "x", falsifier: NONE, drafted: null };
    assert.equal(await w.refused("ann", C.concludeQuestion, args), "question_aside");
    await w.done("ann", C.reopenQuestion, { question, seen: await w.seen(question), reason, acknowledged: [] });
    assert.equal((await w.shown(question)).state, "open");
  },
  // canon:m3nb22 — A count is a disclosure
  "one that only a hidden question rests on is dismissed as any other is, and that question is flagged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const mine = await w.open("Is my rent lawful?", { project: MINE });
    const { leg } = await w.cite(mine.question, onQuestion(question));
    await w.done("bo", C.setQuestionAside, { question, seen: await w.seen(question), to: "dismissed", reason });
    const flag = C.flagOf(w.inquiries, await w.as("ann"), mine.question);
    assert.ok(flag.ok && flag.value?.events.some((one) => one.through.some((through) => through.leg === leg)));
    const [shown] = (await w.shown(mine.question)).basis.legs;
    assert.deepEqual(
      shown?.conditions.map((one) => one.what),
      ["set_aside"],
    );
  },
  // canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
  // canon:7xjzw9 — A published child names its parent and its siblings
  "a question is divided whole, every leg placed, and is closed for good": async (state, env) => {
    const w = await world(state, env);
    const { question, one, two } = await asked(w);
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [DUES]);
    const part = (words: string, legs: readonly string[]): C.PartAsked => ({
      question: words,
      drafted: null,
      about: [],
      legs,
    });
    const parts = [part("Did the Board approve the lease?", [one]), part("Was a vote held?", [two, one])];
    const divide = async (given: object = {}, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.divideQuestion, {
        question,
        seen: await w.seen(question),
        reason,
        parts,
        acknowledged: [],
        ...given,
      });
    assert.deepEqual(
      [
        await divide({ seen: "old" }),
        await divide({ parts: parts.slice(1) }),
        await divide({ parts: [parts[0], part("What else?", [])] }),
        await divide({ parts: [parts[0], part("What else?", ["none"])] }),
        await divide({ parts: [parts[0], parts[0]] }),
        await divide({ reason: "" }),
        await divide({ parts: [parts[0], { ...parts[1], about: [{ entity: "ENT-none" }] }] }),
      ],
      [
        "question_moved",
        "parts_miscounted",
        "part_legless",
        "leg_unknown",
        "leg_unplaced",
        "text_malformed",
        "subject_unknown",
      ],
    );
    const hidden = await w.cite(question, inDocument(secret), { limited: true });
    assert.equal(await divide({}, "bo"), "leg_unplaced");
    await w.done("ann", C.withdrawLeg, { question, leg: hidden.leg, reason });
    const args = { question, seen: await w.seen(question), reason, parts, acknowledged: [] };
    const made = await w.done("ann", C.divideQuestion, args);
    const [first, second] = made.parts;
    if (first === undefined || second === undefined) assert.fail("no parts");
    const child = await w.shown(first, "bo");
    assert.deepEqual(
      [child.state, child.askedBy, child.basis.legs.map((leg) => leg.leg)],
      ["open", actor("ann"), [one]],
    );
    assert.deepEqual(child.origin, { from: "division", parent: question, siblings: [second] });
    const parent = await w.shown(question);
    assert.deepEqual([parent.state, parent.dividedInto, parent.basis.legs.length], ["divided", [first, second], 2]);
    await w.audit();
    assert.equal(await divide(), "question_divided");
    assert.equal(
      await w.refused("ann", C.reopenQuestion, { question, seen: parent.seen, reason, acknowledged: [] }),
      "question_divided",
    );
    assert.equal(await w.refused("ann", C.withdrawLeg, { question, leg: one, reason }), "question_divided");
  },

  // canon:k5td4z — A legacy document validates against the vocabulary it was written under
  // canon:5w4jtp — A legacy `focus` document's states
  "a question of the earlier vocabulary is read, worked on and concluded in its own words": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board approved the lease."));
    const beneath = await w.open("Who sat on the Board?");
    const at = "2025-01-02T03:04:05.000Z";
    const leg = {
      target: { kind: "inquiry", inquiry: beneath.question },
      role: "supports",
      ground: null,
      stated: {},
      hunch: false,
      applied: [],
      note: null,
      by: { by: "member", member: "bo" },
      at,
    } as unknown as Leg;
    const version = {
      name: "old",
      description: "x",
      claim: CLAIM,
      derivedFrom: null,
      legs: [leg],
      grounds: [],
      by: leg.by,
      at: leg.at,
      regrouped: null,
    };
    const fields = {
      id: "INQ-2025-0001",
      object_type: "focus",
      schema: "focus@1",
      title: LEASE,
      current_state: "surfaced",
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: "bo",
      group: "oakland-team",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
      ...writeQuestionBasis({ live: { legs: [leg], grounds: [] }, versions: [version] }),
    };
    const ctx = await w.as("bo");
    const made = value(
      transact(w.start.store, { producedBy: { component: OWNER, version: "1.0.0" }, actor: actor("bo") }, (tx) =>
        promote(w.start.record, tx, ctx, {
          target: { create: "focus" as ObjectTypeName, year: 2025, slug: null },
          writer: { writer: "authored" },
          files: [{ held: "inline", path: "bundle.md", text: writeDocument(fields as never, ""), sha256: null }],
          resolves: [],
        } as never),
      ),
    ) as { readonly bundle: string };
    const question = made.bundle;
    const shown = await w.shown(question);
    assert.deepEqual([shown.words, shown.state, shown.basis.legs.length], [LEASE, "surfaced", 1]);
    await w.cite(question, inDocument(document));
    const listed = await w.done("ann", C.questions, {
      states: null,
      about: null,
      project: null,
      after: null,
      limit: 10,
    });
    assert.equal(listed.items.length, 2);
    const seen = await w.seen(question);
    await w.done("ann", C.moveVersion, { question, version: "old", to: "accepted", reason: null });
    assert.notEqual(await w.seen(question), seen);
    const args = { question, seen: await w.seen(question), version: "old", falsifier: NONE, drafted: null };
    assert.equal((await w.done("ann", C.concludeQuestion, args)).conclusion.claim, CLAIM);
    await w.done("ann", C.reopenQuestion, { question, seen: await w.seen(question), reason, acknowledged: [] });
    assert.equal((await w.shown(question)).state, "open");
    await w.audit();
  },

  // canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  "a wait is seen by all, told to who set it as its day comes, and reminded of only to who asked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const set = (given: object = {}, who: "ann" | "cy" = "ann") =>
      w.refused(who, C.setWait, {
        question,
        what: "The minutes",
        from: "City Clerk",
        by: "2026-12-26",
        project: null,
        ...given,
      });
    assert.deepEqual(
      [
        await set({ by: "soon" }),
        await set({ by: "2026-12-01" }),
        await set({ what: "" }),
        await set({ project: TIPS }, "cy"),
      ],
      ["day_malformed", "day_malformed", "text_malformed", "project_absent"],
    );
    const { wait } = await w.done("ann", C.setWait, {
      question,
      what: "The minutes",
      from: "City Clerk",
      by: "2026-12-26",
      project: TIPS,
    });
    assert.deepEqual([wait.state, wait.setIn, wait.reminder], ["waiting", TIPS, null]);
    const on = { question, wait: wait.wait };
    w.here.idle.add("bo");
    await w.done("bo", C.remindMeOfWait, { ...on, on: "2026-12-24" });
    assert.equal(await w.refused("bo", C.remindMeOfWait, { ...on, on: "2026-12-01" }), "day_malformed");
    assert.equal(await w.refused("bo", C.remindMeOfWait, { ...on, wait: "none", on: null }), "wait_unknown");
    assert.deepEqual(
      [(await w.shown(question, "bo")).waits[0]?.reminder, (await w.shown(question)).waits[0]?.reminder],
      ["2026-12-24", null],
    );
    const codes = async (who: "ann" | "bo") => (await w.items(who)).map((one) => one.summary.code);
    assert.deepEqual([await codes("ann"), await codes("bo")], [[], []]);
    w.clock.advance(2 * DAY);
    assert.deepEqual([await codes("ann"), await codes("bo")], [[], ["reminder"]]);
    w.clock.advance(3 * DAY);
    assert.deepEqual([await codes("ann"), (await w.shown(question)).waits[0]?.state], [["due"], "due"]);
    const answer = (then: object | null, note: string | null = "They asked for a week.") =>
      w.refused("ann", C.answerWait, { ...on, note, then: then as never });
    assert.equal(await answer({ until: "2026-12-01" }), "day_malformed");
    assert.equal(await answer(null, "a\nb"), "text_malformed");
    assert.equal(await answer(null), "accepted");
    assert.deepEqual([(await w.shown(question)).waits[0]?.state, await codes("ann")], ["looked", []]);
    assert.equal(await answer({ until: "2027-01-05" }), "accepted");
    assert.equal((await w.shown(question)).waits[0]?.state, "waiting");
    assert.equal(await answer({ over: true }), "accepted");
    assert.equal(await answer(null), "wait_ended");
    assert.deepEqual(await codes("bo"), []);
    assert.equal(await w.refused("bo", C.remindMeOfWait, { ...on, on: "2027-01-05" }), "wait_ended");
  },
  "every wait on a question ends as it is concluded, and each reminder of one with it": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const given = { question, what: "The minutes", from: null, by: "2026-12-26", project: null };
    const { wait } = await w.done("ann", C.setWait, given);
    await w.done("ann", C.remindMeOfWait, { question, wait: wait.wait, on: "2026-12-24" });
    await w.conclude(question, CLAIM);
    const [ended] = (await w.shown(question)).waits;
    assert.deepEqual([ended?.state, ended?.reminder], ["ended", null]);
  },

  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  "a leg taken by a question made in a division keeps the record of a statement on it, and it can be taken off": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document, question, one, two } = await asked(w);
    await w.attest(document, PARA(0));
    const statement = await w.scrutiny(await w.entity("office", "Port Board"));
    const effect = { did: "excluded" } as const;
    await w.done("ann", C.applyStatement, { question, leg: one, statement, effect });
    const parts = [one, two].map((leg) => ({ question: LEASE, drafted: null, about: [{ document }], legs: [leg] }));
    const args = { question, seen: await w.seen(question), reason, parts: parts as never, acknowledged: [] };
    const [child = ""] = (await w.done("ann", C.divideQuestion, args)).parts;
    const applied = async () => (await w.shown(child)).basis.legs[0]?.applied.length;
    const letter = async () => {
      const read = await w.done("bo", C.strengthOf, { question: child, version: null, asPublished: false });
      return read.axes.capture.letter;
    };
    assert.deepEqual([await applied(), await letter()], [1, null]);
    await w.done("ann", C.applyStatement, { question: child, leg: one, statement, effect: null });
    assert.deepEqual([await applied(), await letter()], [0, "B"]);
  },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a question made in a division names the divided one and the others only to who may see each": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("One.", "Two."));
    const { question } = await w.open("Is my rent lawful?", { project: MINE });
    const parts = [];
    for (const place of [0, 1]) {
      const { leg } = await w.cite(question, inDocument(document, PARA(place)));
      parts.push({ question: `Part ${place}?`, drafted: null, about: [], legs: [leg] });
    }
    const args = { question, seen: await w.seen(question), reason, parts, acknowledged: [] };
    const [first = "", second = ""] = (await w.done("ann", C.divideQuestion, args)).parts;
    const open = async (on: string) =>
      w.done("ann", C.makeTeamQuestion, { question: on, seen: await w.seen(on), reason });
    await open(first);
    const origin = async (who: "ann" | "bo") => (await w.shown(first, who)).origin;
    assert.deepEqual(await origin("bo"), { from: "division", parent: null, siblings: [] });
    assert.deepEqual(await origin("ann"), { from: "division", parent: question, siblings: [second] });
    await open(question);
    assert.deepEqual(await origin("bo"), { from: "division", parent: question, siblings: [] });
  },
  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  "a wait looked at before its day still comes due, and is told of once": async (state, env) => {
    const w = await world(state, env);
    const { question } = await w.open(LEASE);
    const given = { question, what: "The minutes", from: null, by: "2026-12-26", project: null };
    const { wait } = await w.done("ann", C.setWait, given);
    const answer = () => w.done("bo", C.answerWait, { question, wait: wait.wait, note: "Not yet.", then: null });
    const early = (await answer()).wait;
    assert.deepEqual([early.state, early.looked?.by], ["waiting", actor("bo")]);
    w.clock.advance(5 * DAY);
    const codes = async () => (await w.items("ann")).map((one) => one.summary.code);
    assert.deepEqual([(await w.shown(question)).waits[0]?.state, await codes()], ["due", ["due"]]);
    assert.equal((await answer()).wait.state, "looked");
    assert.deepEqual(await codes(), []);
  },
});

const cites = (question: string, on: string) => citing(question, onQuestion(on));
