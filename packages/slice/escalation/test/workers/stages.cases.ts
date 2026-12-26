import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, type World } from "@civicsmith/world";
import {
  answerStage,
  attachAction,
  changePursuit,
  type EscalationShown,
  escalationHistory,
  evaluateResponse,
  readEscalation,
  STAGE_EDGES,
  type Stage,
} from "../../contract.ts";
import {
  answered,
  answering,
  attached,
  attaching,
  breathe,
  dated,
  judged,
  judging,
  recorded,
  said,
  settled,
  started,
  takenBack,
} from "./actions.ts";
import { breach, change, changed, ended, harmless, judgedAnew, open } from "./breaches.ts";
import { world } from "./world.ts";

const STAGES = Object.keys(STAGE_EDGES) as readonly Stage[];
/** An escalation as a member reads it now. */
async function now(w: World, { escalation }: Pick<EscalationShown, "escalation">, who: "ann" | "bo" = "ann") {
  await breathe();
  return (await w.done(who, readEscalation, { escalation })).escalation;
}
const edge = (one: EscalationShown, to: Stage) => {
  const found = one.edges.find((each) => each.to === to);
  assert.ok(found, `${one.stage} leads to ${to}`);
  return found;
};
/** At a stage nothing else is reached than what its row names, and what is reached and not met says what it lacks. */
async function stands(w: World, one: EscalationShown, stage: Stage, lacks: Partial<Record<Stage, readonly string[]>>) {
  assert.equal(one.stage, stage);
  assert.deepEqual(
    one.edges.map(({ to }) => to),
    STAGE_EDGES[stage],
  );
  const outside = STAGES.filter((to) => one.edges.every((each) => each.to !== to));
  const none = await w.ask("ann", answerStage, answering(one, outside.at(-1) as Stage));
  assert.ok(!none.ok);
  assert.deepEqual([none.code, none.facts?.[0]?.code], ["stage_unreachable", stage]);
  for (const to of STAGE_EDGES[stage]) {
    if (lacks[to] === undefined) {
      assert.equal(edge(one, to).proposed, true);
      continue;
    }
    const answer = await w.ask("ann", answerStage, answering(one, to, "decline"));
    assert.ok(!answer.ok);
    assert.equal(answer.code, "stage_not_proposed");
    assert.deepEqual([edge(one, to).met, edge(one, to).lacks], [false, lacks[to]]);
    assert.deepEqual(
      answer.facts?.map(({ code }) => code),
      lacks[to],
    );
  }
}

export const Cases = casesObject({
  // canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
  // canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
  // canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
  // canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
  "an escalation goes through its stages twice, each time only by what the record holds, and ends once all is put right":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      let at = await open(w, one.determination);
      await stands(w, at, "documentation", {});
      assert.deepEqual(edge(at, "notification").by, [{ determination: one.determination }]);
      at = await answered(w, at, "notification");

      await stands(w, at, "notification", { clock: ["attached_action", "sending"] });
      const notice = await started(w, one);
      at = await attached(w, at, notice);
      await stands(w, at, "notification", { clock: ["sending"] });
      const letter = await recorded(w, notice, "sent", "2026-12-15");
      at = await now(w, at);
      await stands(w, at, "notification", {});
      // What was sent before the stage was entered counts from the day it was entered.
      const { by, since, days } = edge(at, "clock");
      assert.deepEqual([by, since, days], [[{ entry: letter }], "2026-12-22", 0]);
      at = await answered(w, at, "clock");

      await stands(w, at, "clock", { response_evaluation: ["reply", "stated_date"] });
      await recorded(w, notice, "received", "2026-12-20", { saidBy: { other: null } as never });
      at = await now(w, at);
      await stands(w, at, "clock", { response_evaluation: ["reply", "stated_date"] });
      const reply = await recorded(w, notice, "received", "2026-12-20");
      at = await answered(w, await now(w, at), "response_evaluation");

      const nothing = ["evaluation", "found_short"];
      await stands(w, at, "response_evaluation", { legal_tools: nothing, political_accountability: nothing });
      assert.deepEqual([at.unjudged, at.evaluations], [[reply], []]);
      at = await judged(w, at, "complied");
      const complied = ["found_short"];
      await stands(w, at, "response_evaluation", { legal_tools: complied, political_accountability: complied });
      at = await judged(w, at, "partial", [reply]);
      assert.deepEqual(
        at.evaluations.map(({ found, inForce }) => [found, inForce]),
        [
          ["partial", true],
          ["complied", false],
        ],
      );
      await stands(w, at, "response_evaluation", {});
      at = await answered(w, at, "legal_tools");

      // Filed before it was attached, and before the stage was entered, it counts all the same.
      await stands(w, at, "legal_tools", { sustained_attention: ["attached_action", "sending"] });
      const suit = await started(w, one);
      await recorded(w, suit, "sent", "2026-12-18");
      await w.pass(DAY);
      at = await attached(w, at, suit);
      await stands(w, at, "legal_tools", {});
      assert.deepEqual(
        [edge(at, "sustained_attention").since, edge(at, "sustained_attention").days],
        ["2026-12-22", 1],
      );
      const waiting = await changed(w, at, "suspend");
      assert.deepEqual(
        [edge(waiting, "sustained_attention").met, edge(waiting, "sustained_attention").proposed],
        [true, false],
      );
      assert.equal(
        await w.refused("ann", answerStage, answering(waiting, "sustained_attention")),
        "escalation_not_open",
      );
      at = await answered(w, await changed(w, waiting, "resume"), "sustained_attention");

      await stands(w, at, "sustained_attention", { response_evaluation: ["reply"] });
      const ruling = await recorded(w, suit, "received", "2026-12-23");
      at = await answered(w, await now(w, at), "response_evaluation");
      // The evaluation of the first round is in force no longer.
      await stands(w, at, "response_evaluation", { legal_tools: nothing, political_accountability: nothing });
      assert.deepEqual([at.unjudged, at.evaluations.some(({ inForce }) => inForce)], [[ruling], false]);
      at = await answered(w, await judged(w, at, "denied"), "legal_tools");

      // Of an action attached in an earlier round, only what is sent from then on.
      await stands(w, at, "legal_tools", { sustained_attention: ["sending"] });
      await w.pass(DAY);
      await recorded(w, suit, "sent", "2026-12-20");
      at = await now(w, at);
      await stands(w, at, "legal_tools", { sustained_attention: ["sending"] });
      await recorded(w, suit, "sent", "2026-12-24");
      at = await now(w, at);
      await stands(w, at, "legal_tools", {});
      at = await answered(w, at, "political_accountability");
      await stands(w, at, "political_accountability", { response_evaluation: ["reply"] });

      const history = await w.done("bo", escalationHistory, { escalation: at.escalation, after: null, limit: 200 });
      const moves = history.items.filter(({ did }) => did === "advanced");
      assert.deepEqual(
        moves.map(({ stages }) => stages?.to),
        ["political_accountability", "legal_tools", "response_evaluation", "sustained_attention", "legal_tools"].concat(
          ["response_evaluation", "clock", "notification"],
        ),
      );
      assert.deepEqual(moves[2]?.metBy, [{ entry: ruling }]);

      // Judged anew, there is nothing left to press; a member ends it, or stops it.
      await harmless(w, one.determination, one.norm);
      await judgedAnew(w, one, { publish: "compliant", vote: "compliant" });
      await recorded(w, suit, "received", "2026-12-24");
      at = await now(w, at);
      await stands(w, at, "political_accountability", { response_evaluation: ["live_determination"] });
      const over = await ended(w, at, "restored");
      assert.deepEqual([over.state, over.stage, over.ended], ["ended", "political_accountability", "restored"]);
      assert.equal(over.attached.length, 2);
      assert.equal(await w.refused("ann", evaluateResponse, judging(over, "complied")), "escalation_over");
      assert.equal(await w.refused("ann", answerStage, answering(over, "response_evaluation")), "escalation_not_open");
    },

  // canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  // canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
  "silence moves an escalation only once a date the office owes passed for certain, or a member recorded that nothing came":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const notice = await started(w, one);
      const letter = await recorded(w, notice, "sent", "2026-12-01");
      let at = await answered(w, await open(w, one.determination), "notification");
      at = await answered(w, await attached(w, at, notice), "clock");
      const lacks = async (what: string) => {
        at = await now(w, at);
        assert.deepEqual(
          [edge(at, "response_evaluation").met, edge(at, "response_evaluation").lacks],
          [false, ["reply", what]],
        );
      };
      await lacks("stated_date");
      await dated(w, notice, "2026-12-10", { owedBy: "us" });
      await lacks("date_of_theirs");
      const second = await recorded(w, notice, "sent", "2026-12-02");
      await dated(w, notice, "2026-12-11", { entry: second });
      await takenBack(w, notice, second);
      await lacks("date_of_theirs");
      assert.equal(at.attached[0]?.dates.length, 1);
      const clock = await dated(w, notice, "2026-12-23", { entry: letter });
      await lacks("date_passed");
      const wide = await dated(w, notice, "2026-12-21/2026-12-30", { precision: "edtf" });
      await lacks("date_uncertain");
      await settled(w, wide, { waived: true });
      await w.pass(2 * DAY);
      await settled(w, clock, { met: "2026-12-24" });
      await lacks("date_passed");
      await settled(w, clock, { open: true });
      const silent = await recorded(w, notice, "no_response", "2026-12-12");
      at = await now(w, at);
      assert.deepEqual(edge(at, "response_evaluation").by, [{ entry: silent }, { clock }]);
      // Once the office owes no answer, no time that passed says anything.
      await said(w, notice, "reply_owed", { replyOwed: false });
      await lacks("no_reply_owed");
      await said(w, notice, "reply_owed", { replyOwed: true });
      at = await answered(w, await now(w, at), "response_evaluation");

      assert.equal(await w.refused("ann", evaluateResponse, judging(at, "denied", [])), "response_refused");
      assert.equal(await w.refused("ann", evaluateResponse, judging(at, "none", [silent])), "response_refused");
      assert.equal(await w.refused("ann", evaluateResponse, judging(at, "denied", [silent])), "response_refused");
      assert.equal(
        await w.refused("ann", evaluateResponse, judging(at, "denied", ["CORR-2026-aaaaaaaaaaaaaaaa"])),
        "entry_unknown",
      );
      await takenBack(w, notice, silent);
      at = await judged(w, at, "none", []);
      assert.equal(edge(at, "legal_tools").proposed, true);
      await settled(w, clock, { met: "2026-12-24" });
      assert.equal(await w.refused("ann", evaluateResponse, judging(at, "none", [])), "not_unanswered");
      await settled(w, clock, { open: true });
      // A reply that came, though it came late, is judged; and that nothing came can't be found of what was answered.
      const late = await recorded(w, notice, "received", "2026-12-20");
      assert.equal(await w.refused("ann", evaluateResponse, judging(at, "none", [])), "escalation_moved");
      at = await now(w, at);
      const waits = await w.ask("ann", evaluateResponse, judging(at, "none", []));
      assert.ok(!waits.ok);
      assert.deepEqual([waits.code, waits.items], ["not_unanswered", [late]]);
      at = await judged(w, at, "denied");
      assert.equal(await w.refused("ann", evaluateResponse, judging(at, "none", [])), "not_unanswered");
      // A wrong evaluation is followed by another while it is suspended too.
      at = await judged(w, await changed(w, at, "suspend"), "partial", [late]);
      assert.deepEqual([at.state, at.evaluations.length], ["suspended", 3]);
    },

  // canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
  // canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
  "a decline answers the replies it was made on and no other, and each reply waits until a member judges it by name":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const notice = await started(w, one);
      await recorded(w, notice, "sent", "2026-12-01");
      const first = await recorded(w, notice, "received", "2026-12-02");
      let at = await answered(w, await open(w, one.determination), "notification");
      at = await answered(w, await attached(w, at, notice), "clock");
      const beside = async () => {
        at = await now(w, at);
        const { by, declined, proposed } = edge(at, "response_evaluation");
        return [by, declined.map(({ of }) => of), proposed];
      };
      at = await answered(w, at, "response_evaluation", "decline");
      assert.deepEqual(await beside(), [[{ entry: first }], [[{ entry: first }]], true]);
      const second = await recorded(w, notice, "received", "2026-12-03");
      assert.deepEqual(await beside(), [[{ entry: first }, { entry: second }], [[{ entry: first }]], true]);
      // It stands while one of its facts does, and no longer.
      await answered(w, at, "response_evaluation", "decline", "bo");
      await takenBack(w, notice, first);
      assert.deepEqual(await beside(), [[{ entry: second }], [[{ entry: second }]], true]);
      const third = await recorded(w, notice, "received", "2026-12-04");
      at = await answered(w, await now(w, at), "response_evaluation");
      assert.deepEqual(at.unjudged, [second, third]);
      // Of two members who judge by one page, the second reads it again.
      const seen = at;
      at = await judged(w, at, "denied", [second], "bo");
      assert.equal(await w.refused("ann", evaluateResponse, judging(seen, "complied", [third])), "escalation_moved");
      assert.equal(await w.refused("ann", answerStage, answering(seen, "legal_tools")), "escalation_moved");
      assert.deepEqual([at.unjudged, at.evaluations[0]?.responses], [[third], [second]]);
      at = await answered(w, at, "political_accountability");
      assert.deepEqual(edge(at, "response_evaluation").by, [{ entry: third }]);
      // An evaluation stands though what it judged was taken back.
      await takenBack(w, notice, second);
      at = await now(w, at);
      assert.deepEqual([at.evaluations[0]?.inForce, at.evaluations[0]?.responses], [true, [second]]);
    },

  // canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "whoever may not see an action attached is told that something is withheld, and reads no more of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const hidden = await started(w, one, { project: MINE });
    const request = await started(w, one, { kind: "records_request", claimsBreach: false });
    const secret = await started(w, one, { project: MINE, kind: "records_request", claimsBreach: false });
    await recorded(w, hidden, "sent", "2026-12-01");
    let at = await answered(w, await open(w, one.determination), "notification");
    assert.deepEqual([at.context.includes(request), at.context.includes(secret)], [true, true]);
    const before = await now(w, at, "bo");
    assert.deepEqual([before.context, before.withheld], [[request], false]);
    assert.equal(await w.refused("bo", attachAction, attaching(before, hidden)), "action_unknown");
    assert.equal(await w.refused("ann", attachAction, attaching(before, request)), "not_of_this_breach");
    at = await attached(w, at, hidden);
    assert.equal(edge(at, "clock").proposed, true);
    const theirs = await now(w, at, "bo");
    assert.deepEqual([theirs.attached, theirs.withheld, theirs.context], [[], true, [request]]);
    assert.deepEqual(edge(theirs, "clock").lacks, ["attached_action", "sending"]);
    assert.equal(await w.refused("bo", answerStage, answering(theirs, "clock")), "stage_not_proposed");

    const clock = await dated(w, hidden, "2026-12-10");
    at = await answered(w, await now(w, at), "clock");
    const reply = await recorded(w, hidden, "received", "2026-12-20");
    // What they can't see moves nothing of how it read to them.
    const read = await now(w, at, "bo");
    at = await answered(w, await now(w, at), "response_evaluation");
    at = await judged(w, at, "denied", [reply]);
    const now_ = await now(w, at, "bo");
    assert.deepEqual([now_.unjudged, now_.evaluations[0]?.responses, now_.withheld], [[], [], true]);
    assert.equal(edge(now_, "legal_tools").proposed, true);
    assert.equal(await w.refused("bo", changePursuit, change(read, "stop")), "escalation_moved");
    for (const id of [hidden, reply, clock, secret]) assert.ok(!JSON.stringify([now_, read]).includes(id));
    const history = (await w.done("bo", escalationHistory, { escalation: at.escalation, after: null, limit: 200 }))
      .items;
    assert.ok(history.every(({ did }) => did !== "attached"));
    const moved = history.filter(({ did }) => did === "advanced");
    assert.deepEqual(
      moved.map(({ metBy, withheld }) => [metBy.length, withheld]),
      [
        [0, true],
        [0, true],
        [1, false],
      ],
    );
    // An action they see that waits for judgment is theirs to judge, though they miss another.
    const seen = await started(w, one, {}, "bo");
    await recorded(w, seen, "sent", "2026-12-20");
    at = await attached(w, await answered(w, now_, "legal_tools", "advance", "bo"), seen, {}, "bo");
    assert.deepEqual([at.attached.length, edge(at, "sustained_attention").proposed], [1, true]);
  },
});
