// A question's life outside any project: concluded, reopened, set aside, divided, and what it waits for.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  actor,
  citing,
  DAY,
  DUES,
  inDocument,
  NONE,
  onQuestion,
  PARA,
  TIPS,
  text,
  type World,
  world,
} from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const CLAIM = "The lease was approved without a vote.";
const reason = "The record changed.";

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
      w.refused("bo", C.reopenQuestion, { question, seen: seen ?? (await w.seen(question)), reason });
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
    await w.done("ann", C.reopenQuestion, { question, seen: await w.seen(question), reason });
    assert.equal((await w.shown(question)).state, "open");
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
    assert.equal(await divide(), "question_divided");
    assert.equal(await w.refused("ann", C.reopenQuestion, { question, seen: parent.seen, reason }), "question_divided");
    assert.equal(await w.refused("ann", C.withdrawLeg, { question, leg: one, reason }), "question_divided");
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
  "every wait on a question ends as it is concluded": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    await w.done("ann", C.setWait, { question, what: "The minutes", from: null, by: "2026-12-26", project: null });
    await w.conclude(question, CLAIM);
    assert.equal((await w.shown(question)).waits[0]?.state, "ended");
  },
});

const cites = (question: string, on: string) => citing(question, onQuestion(on));
