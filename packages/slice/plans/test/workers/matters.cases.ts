// Opening a plan and what it is about: which matters it may have, how each is borne out, what was done about it, how one
// moves, and what a member who sees less of it is told.
import assert from "node:assert/strict";
import { entryOf } from "@civicsmith/slice-action";
import { stateClock } from "@civicsmith/slice-action-dates";
import { readDetermination } from "@civicsmith/slice-determinations";
import { approveText, prepareText, readOutgoing, recordTextSent, type TextPurpose } from "@civicsmith/slice-filings";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-actions";
import {
  changePlan,
  type MatterShown,
  mattersOutside,
  openPlan,
  type PlanChange,
  type PlanShown,
  planMarkable,
  planReader,
  whereItStands,
} from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { actionsOf } from "./family.ts";
import {
  lays,
  opening,
  opens,
  option,
  phase,
  plansOf,
  reads,
  scenarioRead,
  started,
  words,
  world,
  writes,
} from "./world.ts";

/** The breach of one rule by a determination. */
const by = ({ norm }: { readonly norm: string }, determination: string) => ({ determination, norm, portion: null });
const suspecting = (question: string, infraction = true) => ({ question, infraction });
const WHY = words("So we decided.");
const changing = (plan: PlanShown, change: PlanChange, reason: typeof WHY | null = WHY) => ({
  ...{ plan: plan.plan, seen: plan.seen },
  ...{ change, reason },
});
async function changed(w: World, plan: PlanShown, change: PlanChange, who: Who = "ann"): Promise<PlanShown> {
  await deeds.breathe();
  return (await w.done(who, changePlan, changing(plan, change))).plan;
}
const first = (plan: PlanShown): MatterShown => plan.about[0] ?? assert.fail("a plan with no matter");
const offered = ({ offers }: MatterShown) => offers.map(({ offer }) => offer);
/** What a refusal names. */
async function named(w: World, who: Who, args: Parameters<typeof opening>[0]) {
  const answer = await w.ask(who, openPlan, opening(args));
  return answer.ok ? "opened" : [answer.code, ...(("items" in answer && answer.items) || [])];
}
async function dismissed(w: World, question: string) {
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", setQuestionAside, { question, seen, to: "dismissed", reason: "It was asked already." });
}

export const Cases = casesObject({
  // canon:rk59kw — A plan may open as soon as an inquiry does, and may also rest on a compliant or unclear determination
  // canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
  "a plan opens on what is suspected and what is determined, and one project plans a matter once": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const suspected = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { about: [by(one, one.determination), suspecting(suspected)] });
    assert.deepEqual(
      plan.about.map(({ support, infraction, live, stands }) => [support, infraction, live, stands]),
      [
        ["established", true, true, "nothing_yet"],
        ["hypothetical", true, true, "nothing_yet"],
      ],
    );
    assert.deepEqual(
      [plan.state, plan.matters, plan.suspectedAlone, plan.withheld, plan.kindsOfWork],
      ["open", 2, false, false, ["fixing"]],
    );

    const breach = by(one, one.determination);
    assert.deepEqual(await named(w, "bo", { about: [breach] }), ["matter_planned", plan.plan]);
    assert.equal(await named(w, "ann", { project: DUES, about: [breach] }), "opened");
    const nobodys = await opens(w, { project: null, about: [suspecting(suspected)] }, "cy");
    assert.equal(nobodys.plan.suspectedAlone, true);
    assert.deepEqual(await named(w, "dee", { project: null, about: [suspecting(suspected)] }), [
      "matter_planned",
      nobodys.plan.plan,
    ]);
    const code = async (who: Who, args: Parameters<typeof opening>[0]) => (await named(w, who, args))[0];
    const vote = by({ norm: one.vote }, one.determination);
    assert.equal(await code("ann", { about: [] }), "matters_malformed");
    assert.equal(await code("ann", { about: [vote, vote] }), "matters_malformed");
    assert.equal(await code("ann", { about: [{ ...vote, portion: "2" }] }), "outcome_unknown");
    assert.equal(await code("cy", { project: DUES, about: [vote] }), "determination_unknown");
    assert.equal(await code("cy", { about: [suspecting(suspected)] }), "not_a_participant");
    const own = await asked(w, "Is it about me?", { project: MINE });
    assert.equal(await code("bo", { about: [suspecting(own)] }), "question_unknown");
    // A plan holds no question back from being set aside.
    await dismissed(w, suspected);
    assert.equal(await code("ann", { project: MINE, about: [suspecting(suspected)] }), "matter_not_live");
  },

  // canon:99rc80 — How the parts of Action connect
  // canon:0pn2qs — Matter
  "a suspected matter becomes determined, is moved on as its determination is, goes back, and keeps what serves it":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan: opened } = await opens(w, { about: [suspecting(one.question)] });
      const { matter, about } = first(opened);
      assert.ok("question" in about);
      assert.deepEqual([about.concluded, about.determinedSince], [true, [one.determination]]);
      const action = await started(w, opened.plan, [matter], one);
      await deeds.recorded(w, action, "sent", "2026-12-01");
      const determine = (determination: string) =>
        ({ set: "matter_determined", matter, ...by(one, determination) }) as const;
      const stands = (plan: PlanShown) => {
        const { matter: its, support, live, stands: word } = first(plan);
        return [its, support, live, word];
      };
      assert.equal(
        await w.refused("ann", changePlan, changing(await reads(w, opened.plan), { set: "matter_suspected", matter })),
        "not_its_determination",
      );
      let plan = await changed(w, await reads(w, opened.plan), determine(one.determination));
      assert.deepEqual(stands(plan), [matter, "established", true, "acting"]);
      const refusal = async (change: PlanChange, reason: typeof WHY | null = WHY) =>
        w.refused("ann", changePlan, changing(plan, change, reason));
      assert.equal(await refusal({ set: "infraction", matter, infraction: false }), "outcome_says");
      assert.equal(await refusal({ set: "matter_suspected", matter }, null), "reason_missing");

      // Of another act of the office: it took the place of none.
      const later = await deeds.laterAct(w, one, TIPS);
      assert.equal(await refusal(determine(later)), "not_its_determination");
      const second = await deeds.judgedAnew(w, one, { publish: "noncompliant" });
      const third = await deeds.judgedAnew(w, one, { publish: "unclear" }, "ann", second);
      assert.equal(await refusal(determine(second)), "matter_not_live");
      const superseded = await reads(w, plan.plan);
      // All of a line are of one act, so a rule reads alike in each.
      assert.deepEqual(stands(superseded), [matter, "undetermined", false, "acting"]);
      plan = await changed(w, superseded, determine(third));
      assert.deepEqual(stands(plan), [matter, "undetermined", true, "acting"]);
      assert.equal(first(plan).infraction, true);

      const back = await changed(w, plan, { set: "matter_suspected", matter });
      assert.deepEqual(stands(back), [matter, "hypothetical", true, "acting"]);
      const without = await changed(w, back, { set: "matter_removed", matter });
      assert.deepEqual([without.about, without.suspectedAlone], [[], false]);
      const matters = opening({ about: [suspecting(one.question)] }).matters;
      const again = await changed(w, without, { set: "matter_added", matter: matters[0] ?? assert.fail() });
      assert.deepEqual(stands(again).slice(1), ["hypothetical", true, "nothing_yet"]);
      assert.notEqual(first(again).matter, matter);
    },

  // canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
  // canon:38x8md — The chance to fix is offered before any other step and after each later one, and never withdrawn
  // canon:bgzrrs — When the violating party fixes the act, recognition is offered
  "where a matter stands is the last that fits of what was done about it, and what is taken back counts for nothing":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const about = [by(one, one.determination), by({ norm: one.vote }, one.determination)];
      const { plan } = await opens(w, { about });
      const action = await started(w, plan.plan, [first(plan).matter], one);
      const now = async () => {
        await deeds.breathe();
        w.clock.advance(1000);
        return first(await reads(w, plan.plan));
      };
      const is = async (stands: string, offers = ["document", "chance_to_fix"]) => {
        const read = await now();
        assert.deepEqual([read.stands, offered(read)], [stands, offers]);
        return read;
      };
      const basis = {
        basis: "window",
        date: { value: "2027-02-01", precision: "day", zone: "America/Halifax" },
      } as const;
      const answer = { says: words("An answer"), basis, owedBy: "them", law: null, proposed: null } as const;
      const answerBy = (await w.done("ann", stateClock, { action, entry: null, states: answer })).clock.clock;
      const prepared = async (purpose: TextPurpose) => {
        await deeds.breathe();
        const states = { words: words("The lease of the pier."), fills: {}, marks: [], language: "en", given: null };
        const asks = { action, purpose, states: { ...states, namesBallot: false, answerBy } };
        return (await w.done("ann", prepareText, asks)).text.text;
      };
      const approved = async (text: string) => {
        const { seen } = (await w.done("ann", readOutgoing, { text, version: null })).text;
        await w.done("ann", approveText, {
          text,
          seen,
          credit: { level: "team" },
          stays: [],
          details: [],
          listsNobody: [],
        });
      };
      const account = await prepared({ for: "account", audience: "the_office" });
      await is("nothing_yet");
      await approved(account);
      await is("documented");
      const chance = await prepared({ for: "chance_to_fix" });
      await approved(chance);
      await is("documented");
      const at = { value: "2026-05-20", precision: "day", zone: "America/Halifax" } as const;
      const sent = { at, by: "email", stage: null, spokenBy: null, answers: null, receipt: null, next: null };
      await w.done("ann", recordTextSent, { text: chance, version: 1, document: one.document, sent });
      assert.deepEqual((await is("fix_offered")).offers[1], { offer: "chance_to_fix", after: null });
      const letter = await deeds.recorded(w, action, "sent", "2026-12-01");
      const { offers } = await is("acting");
      assert.notDeepEqual(offers[1], { offer: "chance_to_fix", after: null });
      await deeds.takenBack(w, action, letter);
      await is("fix_offered");

      let pressing = await deeds.open(w, one.determination);
      assert.equal((await is("fix_offered")).escalation?.escalation, pressing.escalation);
      pressing = await deeds.changed(w, pressing, "stop");
      await is("stopped");
      pressing = await deeds.changed(w, pressing, "reopen");
      await is("fix_offered");
      const later = await deeds.laterAct(w, one, TIPS);
      await deeds.cured(w, one.determination, one.norm, later);
      const recognized = ["document", "chance_to_fix", "recognition"];
      const [, , thanks] = (await is("fixed", recognized)).offers;
      assert.ok(thanks?.offer === "recognition" && thanks.cured === "followed");
      await deeds.cured(w, one.determination, one.vote, later);
      await deeds.harmless(w, one.determination, one.norm);
      await deeds.harmless(w, one.determination, one.vote);
      await deeds.ended(w, pressing, "restored");
      assert.equal((await is("ended", recognized)).escalation?.ended, "restored");
    },

  // canon:bgzrrs — When the violating party fixes the act, recognition is offered
  "once the evidence shows no breach, a plan says so with nobody's act, and offers nothing more": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const { plan } = await opens(w, { about: [by({ norm: one.vote }, one.determination)] });
    const shown = async (who: Who = "ann") => {
      const { about, support, infraction, offers } = first(await reads(w, plan.plan, who));
      assert.ok("determination" in about);
      return [about.reads, about.part?.key === undefined, support, infraction, offers.length];
    };
    assert.deepEqual(await shown(), ["not_followed", false, "established", true, 2]);
    const pressing = await deeds.open(w, one.determination);
    const next = await deeds.judgedAnew(w, one, { publish: "compliant", vote: "compliant" });
    assert.deepEqual(await shown(), ["followed", false, "established", false, 0]);
    await deeds.ended(w, pressing, "no_breach");
    const read = first(await reads(w, plan.plan));
    assert.deepEqual([read.stands, read.escalation?.ended], ["ended", "no_breach"]);

    // Who may not see a paper that was laid isn't told that nothing is to be put right.
    const back = await deeds.judgedAnew(w, one, { vote: "noncompliant" }, "ann", next);
    await deeds.judgedAnew(w, one, { vote: "compliant" }, "ann", back);
    const { norms } = (await w.done("ann", readDetermination, { determination: one.determination })).determination;
    const left = norms.flatMap(({ norm, answers }) => (norm === one.vote ? answers.flatMap((its) => its.leftOut) : []));
    const [paper = assert.fail("none was left out")] = left.flatMap(({ what }) =>
      "laid" in what
        ? what.laid.documents.flatMap(({ document, as }) => (as === "confirmed_minutes" ? (document ?? []) : []))
        : [],
    );
    await limit(w, paper, [DUES]);
    assert.deepEqual(
      [await shown("bo"), await shown()],
      [
        ["followed", false, "established", true, 2],
        ["followed", false, "established", false, 0],
      ],
    );
  },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
  "an act undone is recognized as undone, starts what waits for a fix, and does neither to who can't see its paper":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [by(one, one.determination)] });
      const { matter } = first(plan);
      const { scenario } = await lays(w, plan.plan, [
        phase("thanks", { starts: { on: "matter", matter, reaches: "fixed" } }),
      ]);
      const read = async (who: Who) => {
        const { offers, stands } = first(await reads(w, plan.plan, who));
        const [{ started: begun } = {}] = (await scenarioRead(w, plan.plan, scenario, who)).phases;
        return [stands, offers.map((one) => ("cured" in one ? one.cured : one.offer)), begun];
      };
      const none = ["nothing_yet", ["document", "chance_to_fix"], false];
      const paper = await deeds.undone(w, one, one.norm);
      const thanked = ["fixed", ["document", "chance_to_fix", "undone"], true];
      assert.deepEqual([await read("ann"), await read("bo")], [thanked, thanked]);
      await limit(w, paper, [DUES]);
      const { withheld } = await reads(w, plan.plan, "bo");
      assert.deepEqual([await read("ann"), await read("bo"), withheld], [thanked, none, false]);
    },

  // canon:m3nb22 — A count is a disclosure
  "whoever isn't told how a rule reads is told the same of a plan, whatever it reads": async (state, env) => {
    const w = world(state, env);
    aboveOf(w).opened.set(TIPS, "team");
    const theirs = async (vote: "compliant" | "noncompliant") => {
      const one = await deeds.breach(w);
      const determination =
        vote === "noncompliant" ? one.determination : await deeds.judgedAnew(w, one, { publish: "noncompliant", vote });
      const { plan } = await opens(w, { title: vote, about: [by({ norm: one.vote }, determination)] });
      const { matter } = first(plan);
      await writes(w, plan.plan, option([matter], { to: { is: "office", office: one.office } }));
      if (vote === "noncompliant") await deeds.open(w, determination);
      const { norms } = (await w.done("ann", readDetermination, { determination })).determination;
      const laid = norms.find(({ norm }) => norm === one.vote)?.answers.flatMap((each) => each.laid) ?? [];
      const paper = laid.findLast(({ is }) => is === "stands")?.documents[0]?.document;
      // It counts still, being the project's own, and cy reads the project by a published case alone.
      await limit(w, paper ?? "", [TIPS]);
      const [read, stood] = [await reads(w, plan.plan, "cy"), await w.done("cy", whereItStands, { plan: plan.plan })];
      const { about, support, infraction, stands, offers, escalation } = first(read);
      assert.ok("determination" in about);
      const told = { reads: about.reads, part: about.part, withheld: about.withheld, whole: read.withheld };
      return {
        ...{
          ...told,
          support,
          infraction,
          stands,
          offers,
          checks: read.checks,
          options: read.options.map((o) => o.support),
        },
        ...{ escalation: vote === "compliant" ? escalation : null, seen: stood.matters.map((its) => its.stands) },
        own: first(await reads(w, plan.plan)).support,
      };
    };
    const [broken, kept] = [await theirs("noncompliant"), await theirs("compliant")];
    assert.deepEqual(broken, kept);
    assert.deepEqual(
      [kept.reads, kept.withheld, kept.whole, kept.support, kept.infraction, kept.stands, kept.escalation, kept.own],
      [null, true, true, "undetermined", true, "undetermined", null, "established"],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  "a member who sees less of a plan is told that something is withheld, and not what, and changes nothing of it":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const all = await asked(w, "Was the pier leased twice?");
      const about = [by(one, one.determination), suspecting(all)];
      const { plan } = await opens(w, { project: null, about });
      const [hidden, open] = plan.about.map(({ matter }) => matter);
      assert.ok(hidden && open);
      const less = await reads(w, plan.plan, "cy");
      assert.deepEqual(
        [less.about.map(({ matter }) => matter), less.matters, less.suspectedAlone, less.withheld],
        [[open], 1, "undetermined", true],
      );
      const remove = { set: "matter_removed", matter: hidden } as const;
      assert.equal(await w.refused("cy", changePlan, changing(less, remove)), "matter_unknown");
      const more = await reads(w, plan.plan);
      assert.deepEqual([more.matters, more.suspectedAlone, more.withheld], [2, false, false]);

      // What changes out of a member's sight moves nothing for them.
      await changed(w, more, { set: "wants", matter: hidden, wants: words("That it is published.") });
      await changed(w, less, { set: "infraction", matter: open, infraction: false }, "cy");

      const slots = planReader(plansOf(w));
      const [ann, cy] = [await w.as("ann"), await w.as("cy")];
      assert.deepEqual([slots.mattersSeen(ann, plan.plan), slots.mattersSeen(cy, plan.plan)], [[hidden, open], [open]]);
      assert.deepEqual(slots.standing(plan.plan), {
        ...{ project: null, closed: null },
        matters: [
          { matter: hidden, seenBy: [TIPS] },
          { matter: open, seenBy: null },
        ],
      });
      assert.equal(slots.met(plan.plan, null), null);
      const outside = mattersOutside(plansOf(w))({ documents: [], within: [TIPS], projects: [TIPS, DUES, MINE] });
      assert.deepEqual(
        [outside(hidden), outside(open), outside(id("MATTER-2026-zzzzzzzzzzzzzzzz"))],
        ["hidden", "apart", null],
      );

      // An action that would tell of a source, which a published case withholds, could have moved the word.
      const { plan: tips } = await opens(w, { about: [by({ norm: one.vote }, one.determination)] });
      const action = await started(w, tips.plan, [first(tips).matter], one);
      await deeds.recorded(w, action, "sent", "2026-12-01");
      const { opened: above, tells } = aboveOf(w);
      above.set(TIPS, "team");
      const word = async (who: Who) => {
        const { withheld, about: read } = await reads(w, tips.plan, who);
        return [withheld, read[0]?.stands];
      };
      assert.deepEqual(
        [await word("bo"), await word("cy")],
        [
          [false, "acting"],
          [false, "acting"],
        ],
      );
      tells.add(action);
      assert.deepEqual(
        [await word("bo"), await word("cy")],
        [
          [false, "acting"],
          [true, "undetermined"],
        ],
      );
    },

  // canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
  "a matter that arose from a reply is linked with it both ways": async (state, env) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const action = await deeds.started(w, one);
    const reply = await deeds.recorded(w, action, "received", "2026-12-01");
    const question = await asked(w, "Did the office refuse unlawfully?");
    const matters = [{ about: suspecting(question), arose: reply }];
    const args = { project: TIPS, title: words("The refusal"), matters };
    const own = await deeds.recorded(w, await deeds.started(w, one, { project: MINE }), "received", "2026-12-01");
    const hidden = { ...args, matters: [{ about: suspecting(question), arose: own }] };
    assert.equal(await w.refused("bo", openPlan, hidden), "entry_unknown");
    const { plan } = await w.done("bo", openPlan, args);
    const { matter, arose } = first(plan);
    assert.equal(arose, reply);
    const entry = entryOf(actionsOf(w), await w.as("ann"), reply);
    assert.deepEqual(entry.ok && entry.value.arisen, [{ matter }]);
  },

  // canon:wv4anf — An action plan's states
  // canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
  // canon:343836 — A write over a stale base is never silently applied
  "a plan is paused and goes on with a reason, over what the member read, and whoever marked it is told what changed":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { about: [suspecting(question)] });
      const since = plan.at;
      const pause = (lookAgain: string | null) => ({ set: "paused", lookAgain }) as const;
      const refusal = (change: PlanChange, reason: typeof WHY | null = WHY, of = plan) =>
        w.refused("ann", changePlan, changing(of, change, reason));
      assert.equal(await refusal(pause(null), null), "reason_missing");
      assert.equal(await refusal(pause("2020-01-01")), "day_malformed");
      assert.equal(await refusal({ set: "resumed" }), "pause_not_so");
      w.clock.advance(1000);
      const paused = await changed(w, plan, pause("2027-03-01"));
      assert.deepEqual(
        [paused.state, paused.paused?.lookAgain, paused.paused?.why.words],
        ["paused", "2027-03-01", WHY.words],
      );
      assert.equal(await refusal({ set: "resumed" }), "plan_moved");
      assert.equal(await refusal(pause(null), WHY, paused), "pause_not_so");
      const rhythm = (rule: string, from = "2027-01-04") => ({ set: "rhythm", rhythm: { rule, from } }) as const;
      assert.equal(await refusal(rhythm("FREQ=HOURLY"), null, paused), "rhythm_malformed");
      assert.equal(await refusal(rhythm("FREQ=WEEKLY", "2027-02-30"), null, paused), "day_malformed");
      const steady = await changed(w, paused, rhythm("FREQ=WEEKLY"));
      assert.deepEqual(
        [steady.rhythm?.rule, steady.rhythm?.from, steady.rhythm?.by],
        ["FREQ=WEEKLY", "2027-01-04", "ann"],
      );
      const titled = await changed(w, steady, { set: "title", title: words("Who has the pier") });
      const going = await changed(w, titled, { set: "resumed" });
      assert.deepEqual([going.state, going.paused, going.title.words], ["open", null, "Who has the pier"]);

      const marks = planMarkable(plansOf(w));
      const told = async (who: Who) => marks.changes(await w.as(who), going.plan, since).map(({ what }) => what);
      assert.deepEqual(await told("bo"), ["state_moved", "parts_changed", "words_changed", "state_moved"]);
      assert.deepEqual(await told("cy"), []);
      assert.deepEqual(marks.titled(await w.as("bo"), going.plan), { ok: true, value: "Who has the pier" });
      assert.equal(marks.titled(await w.as("cy"), going.plan).ok, false);
    },
});
