import assert from "node:assert/strict";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import { armCiting, handBack, moveVersion, openFor, writeVersion } from "@civicsmith/slice-citing";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { REEVALUATION_PACKAGE } from "@civicsmith/slice-reevaluation";
import { testify } from "@civicsmith/substrate-entities";
import { deriveThrough } from "@civicsmith/substrate-ties";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, SECOND, TIPS, value, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, citingOf, opened, openerOf } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import {
  applyInProject,
  conclude,
  declareBar,
  drawOn,
  expungeStanceWords,
  importReader,
  lookedAgain,
  readingOf,
  readStance,
  type StanceState,
  setStance,
  stances,
  standOn,
  thinkingOf,
  whereEvidenceStands,
  withdrawConclusion,
} from "../../contract.ts";
import {
  CLAIM,
  concludedOn,
  concluding,
  inForce,
  last,
  on,
  PAGE,
  question,
  resting,
  restingOnLimited,
  wrote,
} from "./support.ts";
import { aboveOf, joiningOf, stancesOf, world } from "./world.ts";

const reason = "We go on with the lease first.";

export const Cases = casesObject({
  // canon:nfybh0 — "Concluded" belongs to a project's relationship with an inquiry
  // canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  "each act leads where the table says, writes one entry, and is refused from anywhere else": async (state, env) => {
    const w = world(state, env);
    const { question: its, leg } = await question(w);
    const statement = await inForce(w);
    const mine = on(its);
    const read = async () => w.done("ann", readStance, { ...mine, after: null, limit: 200 });
    let applied = false;
    const acts = {
      drawOn: () => w.ask("ann", drawOn, mine),
      defer: async (was: string) => w.ask("ann", setStance, { ...mine, to: "deferred", reason, was }),
      dismiss: async (was: string) => w.ask("ann", setStance, { ...mine, to: "dismissed", reason, was }),
      takeUp: async (was: string) => w.ask("ann", setStance, { ...mine, to: "open", reason, was }),
      leave: async (was: string) => w.ask("ann", setStance, { ...mine, to: "left", reason, was }),
      standOn: async (was: string) => {
        const version = (await read()).stance.stands === null ? "first" : null;
        return w.ask("ann", standOn, { ...mine, version, reason, was });
      },
      conclude: async (was: string) => w.ask("ann", conclude, concluding(its, was)),
      lookedAgain: async (was: string) =>
        w.ask("ann", lookedAgain, { ...mine, note: { words: "It holds.", drafted: null }, seen: "", was }),
      withdraw: async (was: string) => w.ask("ann", withdrawConclusion, { ...mine, reason, was }),
      apply: async (was: string) => {
        applied = (await read()).reading.applied.length === 0;
        const effect = applied ? ({ did: "excluded" } as const) : null;
        return w.ask("ann", applyInProject, { ...mine, leg, statement, effect, was });
      },
    };
    type Act = keyof typeof acts;
    /** From each state, in this order: the state an act leads to, or its refusal; `=` where it writes nothing. */
    const states = ["open", "concluded", "deferred", "dismissed", "left"] as const;
    const aside = "stance_aside";
    const none = "not_concluded_here";
    const table: Readonly<Record<Act, readonly string[]>> = {
      drawOn: ["=", "=", "=", "=", "open"],
      defer: ["deferred", "stance_concluded", "stance_unchanged", "deferred", "not_drawn_on"],
      dismiss: ["dismissed", "stance_concluded", "dismissed", "stance_unchanged", "not_drawn_on"],
      takeUp: ["stance_unchanged", "stance_concluded", "open", "open", "not_drawn_on"],
      leave: ["left", "stance_concluded", "left", "left", "not_drawn_on"],
      standOn: ["open", "stance_concluded", aside, aside, "not_drawn_on"],
      conclude: ["concluded", "concluded", aside, aside, "not_drawn_on"],
      lookedAgain: [none, "concluded", none, none, "not_drawn_on"],
      withdraw: [none, "open", none, none, "not_drawn_on"],
      apply: ["open", "concluded", "deferred", "dismissed", "not_drawn_on"],
    };
    /** One act that leads from a state towards another. */
    const towards = (from: StanceState, to: StanceState): Act => {
      if (from === "left") return "drawOn";
      if (from === "concluded") return "withdraw";
      if (from !== "open") return "takeUp";
      return { open: "takeUp", concluded: "conclude", deferred: "defer", dismissed: "dismiss", left: "leave" }[
        to
      ] as Act;
    };
    await w.done("ann", drawOn, mine);
    for (const act of Object.keys(table) as Act[])
      for (const [i, from] of states.entries()) {
        // Nothing in the walk waits for the platform, which gives up a write that it couldn't end for half a minute.
        await state.storage.sync();
        for (let now = (await read()).stance; now.state !== from; now = (await read()).stance)
          assert.ok((await acts[towards(now.state, from)](now.act)).ok);
        const before = await read();
        const got = await acts[act](before.stance.act);
        const after = await read();
        const entries = after.record.items.length - before.record.items.length;
        const told = got.ok ? (entries === 0 ? "=" : after.stance.state) : got.code;
        assert.equal(told, table[act][i], `${act} from ${from}`);
        assert.equal(entries, got.ok && told !== "=" ? 1 : 0, `${act} from ${from}`);
        assert.equal(after.stance.act, after.record.items[0]?.act);
        assert.equal(after.stance.conclusion === null, after.stance.state !== "concluded");
        if (after.stance.state === "left") assert.deepEqual([after.stance.stands, after.reading.applied], [null, []]);
      }
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  "of two acts on one stance the second is moved, and two on two stances both land": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const other = await opened(w, "What did the dredging cost?");
    const { stance } = await w.done("ann", drawOn, on(its));
    const { stance: second } = await w.done("bo", drawOn, on(other));
    const elsewhere = await w.done("ann", drawOn, on(its, MINE));
    const was = stance.act;
    const both = await Promise.all([
      w.ask("ann", conclude, concluding(its, was)),
      w.ask("bo", setStance, { ...on(its), to: "dismissed", reason, was }),
      w.ask("bo", setStance, { ...on(other), to: "deferred", reason, was: second.act }),
    ]);
    const now = await last(w, its);
    const lost = both.slice(0, 2).filter((one) => !one.ok);
    assert.deepEqual(lost, [{ ok: false, code: "moved", facts: [{ name: "act", value: now }] }]);
    assert.ok(both[2]?.ok);
    const read = await w.done("ann", readStance, { ...on(its, MINE), ...PAGE });
    assert.deepEqual([read.stance.state, read.stance.act], ["open", elsewhere.stance.act]);
  },

  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  // canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
  // canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
  // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
  "a member concludes on a version of their own, with its falsifier accounted for": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    await wrote(w, its, "mine", "Nobody voted");
    await wrote(w, its, "silent", null);
    const { stance } = await w.done("ann", drawOn, on(its));
    const was = stance.act;
    const ask = async (more: Parameters<typeof concluding>[2], who = "ann") => {
      const got = await w.ask(who, conclude, concluding(its, was, more));
      return got.ok ? "accepted" : [got.code, ...(got.facts ?? []).map((one) => one.value ?? one.code ?? null)];
    };
    const mine = { version: "mine" };
    assert.deepEqual(await ask({ version: "none" }), ["version_unknown"]);
    assert.deepEqual(await ask({ version: "silent" }), ["claim_missing"]);
    assert.deepEqual(await ask(mine, "bo"), ["version_not_accepted"]);
    assert.deepEqual(await ask({ ...mine, falsifier: { stated: " " } }), ["falsifier_unaccounted"]);
    assert.deepEqual(await ask({ ...mine, falsifier: {} as never }), ["falsifier_unaccounted"]);
    assert.deepEqual(await ask({ ...mine, falsifier: { stated: "One\nand two" } }), [
      "falsifier_malformed",
      "falsifier",
    ]);
    const long = { stated: "a".repeat(2001) };
    assert.deepEqual(await ask({ ...mine, falsifier: long }), ["text_malformed", "falsifier", 2001, 2000]);
    // Nothing was accepted by an act that was refused.
    assert.deepEqual(
      await w.refused("bo", standOn, { ...on(its), version: "mine", reason, was }),
      "version_not_accepted",
    );

    const comment = { words: "The clerk agrees.", drafted: null };
    const stated = { stated: "Minutes that record a vote" };
    const got = await w.done("ann", conclude, concluding(its, was, { ...mine, falsifier: stated, comment }));
    const { conclusion, stands, act } = got.stance;
    assert.deepEqual(
      [conclusion?.claim, conclusion?.falsifier, conclusion?.comment?.words, stands?.version, stands?.holds],
      ["Nobody voted", stated, "The clerk agrees.", "mine", true],
    );
    await w.pass(SECOND);
    const again = await w.done("bo", conclude, concluding(its, act));
    assert.deepEqual(again.stance.conclusion?.falsifier, {
      none: true,
      acceptedBy: "bo",
      acceptedAt: again.stance.conclusion?.at,
    });
  },

  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  "no project concludes on a question that the package which opened it concludes, until it is handed back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [ann, opener] = [await w.as("ann"), openerOf(w, REEVALUATION_PACKAGE.name)];
    // Any package of the meaning scope that turns something of its own into a question.
    const { store } = w.holds(REEVALUATION_PACKAGE);
    const attribution = { producedBy: { component: REEVALUATION_PACKAGE.name, version: "0.1.0" }, actor: ann.caller };
    const made = { words: "Which of the two dates holds?", drafted: null, project: null, about: [], acknowledged: [] };
    const asked = { ...made, of: "the two dates", surfaced: null, legs: null, concludesItself: true };
    const { question: its } = value(transact(store, attribution, (tx) => openFor(opener, tx, ann, asked)));
    await armCiting(citingOf(w));
    const { document } = await bring(w, "The minutes give the first date.");
    const note = "It says so of this very matter.";
    await cited(w, its, { document, place: null }, { stated: { capture: null, connection: "D" }, note });
    await wrote(w, its, "mine", "The first date holds");
    const { stance } = await w.done("ann", drawOn, on(its));
    const asks = concluding(its, stance.act, { version: "mine" });
    assert.equal(await w.refused("ann", conclude, asks), "concluded_elsewhere");
    // Nothing was accepted by the act that was refused.
    assert.equal(
      await w.refused("bo", standOn, { ...on(its), version: "mine", reason, was: stance.act }),
      "version_not_accepted",
    );
    value(transact(store, attribution, (tx) => handBack(opener, tx, ann, its)));
    assert.equal((await w.done("ann", conclude, asks)).stance.state, "concluded");
  },

  // canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  // canon:xzzwvq — Each finding's own strength is shown beside the project's bar
  "a project's lens weighs on its own reading alone, and only where the version has the leg": async (state, env) => {
    const w = world(state, env);
    const { question: its, leg } = await question(w);
    const above = await resting(w, its);
    const statement = await inForce(w);
    const blocks = await inForce(w, { kind: "inference", effect: "blocks" });
    await w.done("ann", declareBar, {
      ...{ project: TIPS, bar: { capture: null, connection: "D" }, reason, was: null },
    });
    await concludedOn(w, its);
    await w.done("ann", drawOn, on(above.question));
    const letters = async (question: string, project = TIPS) => {
      const got = await readingOf(stancesOf(w), await w.as("ann"), project, question as never);
      assert.ok(got.ok);
      const { strength, against } = got.value;
      return [strength.connection.letter, against.stands];
    };
    assert.deepEqual(await letters(its), ["D", "meets"]);
    assert.deepEqual(await letters(above.question), ["D", "meets"]);

    const apply = async (more: object) =>
      w.ask("ann", applyInProject, {
        ...{ ...on(its), leg, statement, effect: { did: "excluded" }, was: await last(w, its), ...more },
      } as never);
    const code = async (more: object) => {
      const got = await apply(more);
      return got.ok ? "accepted" : got.code;
    };
    assert.equal(await code({ leg: "no such leg" }), "leg_unknown");
    assert.equal(await code({ statement: { ...statement, statement: "s9999" } }), "statement_not_in_force");
    // A letter is never raised, and each kind of statement has its own effects.
    assert.equal(await code({ effect: { did: "lowered", axis: "connection", to: "C" } }), "effect_malformed");
    assert.equal(await code({ effect: { did: "inference_refused" } }), "effect_malformed");
    assert.equal(await code({ statement: blocks, effect: { did: "excluded" } }), "effect_malformed");
    assert.equal(await code({ effect: null }), "stance_unchanged");
    assert.equal(await code({}), "accepted");
    assert.equal(await code({}), "stance_unchanged");
    assert.equal(await code({ leg: null, statement: blocks, effect: { did: "inference_refused" } }), "accepted");
    // It weighs on what rests on that question too, and on nobody else's reading of either.
    assert.deepEqual(await letters(its), [null, "short"]);
    assert.deepEqual(await letters(above.question), [null, "short"]);
    assert.deepEqual(await letters(its, MINE), ["D", "no_bar"]);
    // canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
    const { axes } = await w.done("bo", readStance, { ...on(its), ...PAGE });
    const [why] = axes?.connection.legs ?? [];
    assert.deepEqual([axes?.connection.setBy, why?.leg, why?.state], [null, leg, "inert"]);

    // A version without the leg leaves it counting for nothing, and ends what was applied to the claim of the other.
    const { document } = await bring(w, "Another paper altogether.");
    const next = await cited(w, its, { document, place: null });
    const { seen } = await w.done("ann", readQuestion, { question: its });
    await w.done("ann", writeVersion, {
      ...{ question: its, seen, derivedFrom: null, name: "second", description: "without the minutes", claim: CLAIM },
      ...{ legs: [next], grounds: [], regroupedWhy: null, drafted: null },
    });
    await w.done("ann", conclude, concluding(its, await last(w, its), { version: "second" }));
    const { reading } = await w.done("bo", readStance, { ...on(its), ...PAGE });
    assert.deepEqual([reading.applied, reading.idle.map((one) => one.leg)], [[], [leg]]);
    assert.equal(await code({ effect: null }), "accepted");
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "whether a conclusion is against an office is answered with it, told to who sees its legs, and never lost to a no":
    async (state, env) => {
      const w = world(state, env);
      const { question: its, leg: open } = await question(w);
      const { document, leg } = await restingOnLimited(w, its);
      const office = await entity(w, "office", "The Port Board");
      const { stance } = await w.done("ann", drawOn, on(its));
      const ask = async (againstOffice: unknown, was: string) =>
        w.refused("ann", conclude, concluding(its, was, { againstOffice: againstOffice as never }));
      assert.equal(await ask(null, stance.act), "office_answer_missing");
      const yes = {
        ...{ against: true, office, duty: [open], applied: true, did: [open], action: "Put the lease to a vote." },
        ...{ cause: { says: "Mrs Vole signed for them all.", legs: [] }, effect: null },
      } as const;
      assert.match(await ask({ ...yes, did: [leg] }, stance.act), /^leg_unknown/, "it is no leg of this version");
      const first = await w.done("ann", conclude, concluding(its, stance.act, { againstOffice: yes as never }));
      const { act } = first.stance;
      const said = (words: string) => ({ act, drafted: null, words, gone: null });
      const cause = { says: said(yes.cause.says), legs: [] };
      const kept = { ...yes, cause, action: said(yes.action) };
      assert.deepEqual(first.stance.conclusion?.againstOffice, kept);
      const read = async (who: string) => (await w.done(who, readStance, { ...on(its), ...PAGE })).stance.conclusion;
      assert.deepEqual((await read("bo"))?.againstOffice, kept);

      const joining = joiningOf(w);
      const ann = await w.as("ann");
      value(await expungeStanceWords(joining, ann, TIPS, [act], { ground: "confidential" }, "She asked us."));
      const gone = { act, drafted: null, words: null, gone: "expunged" };
      const without = { ...yes, cause: { ...cause, says: gone }, action: gone };
      assert.deepEqual((await read("ann"))?.againstOffice, without, "it is a yes still, whose words are gone");
      assert.deepEqual(w.keeps(RECORD_PACKAGE as never, "Mrs Vole"), []);

      const named = { ...yes, did: [leg], cause: null } as never;
      const second = { version: "second", limited: true, againstOffice: named };
      await w.done("ann", conclude, concluding(its, act, second));
      const answers = [(await read("ann"))?.againstOffice, (await read("bo"))?.againstOffice];
      assert.deepEqual([typeof answers[0], answers[1]], ["object", "withheld"]);
      aboveOf(w).opened.set(TIPS, "public");
      const { items } = thinkingOf(stancesOf(w), TIPS, [], null, 50);
      const opened = items.flatMap((one) => ("did" in one && one.did === "concluded" ? [one.againstOffice] : []));
      assert.deepEqual(opened, [without, "withheld"]);
      assert.equal(JSON.stringify(items).includes(document), false);
    },

  "a statement applied to a leg that a colleague may not see is told of nowhere, but that something is withheld":
    async (state, env) => {
      const w = world(state, env);
      const { question: its } = await question(w);
      const { leg } = await restingOnLimited(w, its);
      const { stance } = await w.done("ann", drawOn, on(its));
      await w.done("ann", conclude, concluding(its, stance.act, { version: "second", limited: true }));
      const statement = await inForce(w);
      const effect = { did: "excluded" } as const;
      await w.done("ann", applyInProject, { ...on(its), leg, statement, effect, was: await last(w, its) });
      const told = async (who: string) => {
        const { reading, axes, record } = await w.done(who, readStance, { ...on(its), ...PAGE });
        assert.equal(JSON.stringify(axes).includes(leg), who === "ann");
        const did = record.items.map((one) => one.did);
        return [reading.applied.length, reading.withheld, did, record.withheld, record.sourceWithheld];
      };
      assert.deepEqual(await told("ann"), [1, false, ["applied", "concluded", "drawn_on"], false, false]);
      assert.deepEqual(await told("bo"), [0, true, ["concluded", "drawn_on"], true, false]);
      // One who guesses its key learns nothing by taking it off.
      const off = { ...on(its), leg, statement, effect: null, was: await last(w, its) };
      assert.equal(await w.refused("bo", applyInProject, off), "stance_unchanged");
      aboveOf(w).opened.set(TIPS, "public");
      const { items } = thinkingOf(stancesOf(w), TIPS, [], null, 50);
      assert.deepEqual(items.at(-1), { withheld: "limited_material" });
      assert.equal(JSON.stringify(items).includes(leg), false);
      // Idle under another version, it is kept from them all the same.
      await w.done("ann", conclude, concluding(its, await last(w, its)));
      const idle = async (who: string) => (await w.done(who, readStance, { ...on(its), ...PAGE })).reading.idle.length;
      assert.deepEqual([await idle("ann"), await idle("bo")], [1, 0]);
      await w.done("ann", applyInProject, { ...off, was: await last(w, its) });
    },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a colleague who may not see a question is told that something is withheld, and no more": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const private_ = await opened(w, "Who told Mrs Vole?", { project: MINE });
    await concludedOn(w, its);
    await w.done("ann", drawOn, on(private_));
    const list = (states: StanceState[] | null, who = "bo") => w.done(who, stances, { project: TIPS, states, ...PAGE });
    assert.deepEqual((await list(null, "ann")).items.length, 2);
    for (const states of [null, ["concluded"], ["dismissed"]] as const) {
      const page = await list(states as StanceState[] | null);
      assert.deepEqual([page.withheld, page.sourceWithheld, page.next], [true, false, null]);
      assert.equal(page.items.length, states?.[0] === "dismissed" ? 0 : 1);
    }
    const evidence = await w.done("bo", whereEvidenceStands, { project: TIPS, ...PAGE });
    assert.deepEqual([evidence.items.map((one) => one.question), evidence.withheld], [[its], true]);
    const was = await last(w, private_);
    for (const question of [private_, "INQ-2026-aaaaaaaaaaaaaaaa"]) {
      const unknown = { ok: false, code: "question_unknown" };
      assert.deepEqual(await w.ask("bo", readStance, { ...on(question), ...PAGE }), unknown);
      assert.deepEqual(await w.ask("bo", setStance, { ...on(question), to: "left", reason, was }), unknown);
      assert.deepEqual(await w.ask("bo", drawOn, on(question)), unknown);
    }
    // What it rests on is counted for everybody, and shown to those who may see it.
    const { document } = await bring(w, "What Mrs Vole gave us.", { limitedTo: [MINE] });
    const says = { stated: { capture: null, connection: "D" }, note: "She was there." } as const;
    await cited(w, its, { document, place: null }, { ...says, limited: true });
    await wrote(w, its, "second", CLAIM);
    await w.done("ann", moveVersion, { question: its, version: "second", to: "accepted", reason, limited: true });
    await w.done("ann", conclude, concluding(its, await last(w, its), { version: "second" }));
    const read = (who: string) => w.done(who, readStance, { ...on(its), ...PAGE });
    const [ann, bo] = [await read("ann"), await read("bo")];
    assert.deepEqual(bo.reading.strength, ann.reading.strength);
    assert.deepEqual([ann.reading.supports, ann.reading.withheld, ann.stance.lookAgain], [2, false, false]);
    assert.deepEqual([bo.reading.supports, bo.reading.withheld, bo.stance.lookAgain], [1, true, null]);
    assert.deepEqual([bo.lookAgain.causes, bo.lookAgain.withheld, bo.lookAgain.stamp], [[], true, ann.lookAgain.stamp]);
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "whom a published case let in is kept from what would tell of its source": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const other = await question(w, "What did the dredging cost?");
    await w.done("ann", drawOn, on(its, MINE));
    const { stance } = await w.done("ann", drawOn, on(other.question, MINE));
    const stated = { stated: "Mrs Vole says otherwise" };
    const { stance: concluded } = await w.done("ann", conclude, {
      ...concluding(other.question, stance.act, { falsifier: stated }),
      project: MINE,
    });
    const above = aboveOf(w);
    above.opened.set(MINE, "team");
    const list = () => w.done("dee", stances, { project: MINE, states: null, ...PAGE });
    const whole = await list();
    assert.deepEqual([whole.items.length, whole.sourceWithheld, whole.items[0]?.lookAgain], [2, false, false]);
    for (const what of [its, concluded.act, other.document]) above.tells.add(what);
    const page = await list();
    assert.deepEqual([page.items.length, page.withheld, page.sourceWithheld], [1, false, true]);
    const [one] = page.items;
    assert.deepEqual(one?.conclusion?.falsifier, { stated: null, gone: "source" });
    assert.equal(one?.lookAgain, null);
    const { reading } = await w.done("dee", readStance, { ...on(other.question, MINE), ...PAGE });
    assert.deepEqual([reading.supports, reading.withheld], [0, true]);
    assert.equal(await w.refused("dee", readStance, { ...on(its, MINE), ...PAGE }), "question_unknown");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "a question's strength on a project says what went of all it is read through, beneath it too, to whoever may know":
    async (state, env) => {
      const w = world(state, env);
      tiesOf(w);
      lettersOf(w);
      const [{ document: notes }, { document: letter }] = [
        await bring(w, "The office took them."),
        await bring(w, "As the office wrote."),
      ];
      const its = await opened(w, "Who took them?", { about: [{ document: letter }] });
      await cited(w, its, { document: notes, place: null } as never);
      const above = (await resting(w, its)).question;
      const office = await entity(w, "office", "The harbor office");
      for (const document of [notes, letter]) {
        const reference = { passage: { document, extent: paragraph(0) }, text: "office", key: null, name: null };
        await w.done("ann", testify, { document, entity: office, basis: "I know it.", reference } as never);
      }
      await w.settle();
      await w.done("ann", deriveThrough, { entity: office, bound: null } as never);
      for (const project of [TIPS, MINE]) for (const one of [its, above]) await w.done("ann", drawOn, on(one, project));

      /** What is told of the question and of the one above it, which every read of either tells alike. */
      const told = async (who: Who, project = TIPS) => {
        // Nothing in the walk waits for the platform, which gives up a write that it couldn't end for half a minute.
        await state.storage.sync();
        const listed = await w.done(who, whereEvidenceStands, { project, ...PAGE });
        const all = listed.items.map(({ reading }) => reading.removed);
        for (const { question: one, reading } of listed.items) {
          assert.deepEqual((await w.done(who, readStance, { ...on(one, project), ...PAGE })).reading, reading);
          const given = await readingOf(stancesOf(w), await w.as(who), project as never, one);
          assert.deepEqual(value(given), reading);
          const beside = await importReader(stancesOf(w)).reading(await w.as(who), project as never, one as never);
          assert.deepEqual([beside?.strength, beside?.removed], [reading.strength, reading.removed]);
        }
        return all;
      };
      assert.deepEqual(await told("ann"), [[], []]);
      const note = await passageGone(w, letter);
      assert.deepEqual([await told("ann"), await told("bo")], [Array(2).fill([note]), Array(2).fill([note])]);

      // Whom a published case let in is told nothing of a letter kept from them, nor by a leg that is, or one above it.
      const { opened: opens, tells } = aboveOf(w);
      opens.set(MINE, "team");
      assert.deepEqual(await told("dee", MINE), [[note], [note]]);
      for (const kept of [letter, notes]) {
        tells.add(kept);
        assert.deepEqual([await told("dee", MINE), await told("ann", MINE)], [[[], []], Array(2).fill([note])]);
        tells.delete(kept);
      }
      tells.add(its);
      assert.deepEqual(await told("dee", MINE), [[]]);

      await limit(w, letter, [DUES]);
      assert.deepEqual([await told("ann"), await told("bo")], [Array(2).fill([note]), Array(2).fill([])]);
      // The scheduler's own reading is kept, so it has no note.
      const kept = value(await readingOf(stancesOf(w), w.whole(), TIPS as never, its));
      assert.deepEqual(kept.removed, []);
    },
});
