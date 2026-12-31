// An AI's own words in a step that it proposes: told to whoever may see all that its run had read, and gone for good once
// something of that is. Bo, once blind, may not see all of it; Ann and Dee may.
import assert from "node:assert/strict";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, type CallerName, TIPS, type World, world } from "./support.ts";
import { at } from "./world.ts";

const LEASE = "Was the harbor lease put to a vote?";
const FEES = "Who set the dock fees?";
const WHY = "Zanzibar told the clerk.";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const AS_PROPOSED = { taken: { uptake: "as_proposed" }, apart: [], project: null } as const;
const on = (question: string) => ({ on: "questions", questions: [question] }) as const;
const step = (work: string, question: string, why = WHY) =>
  ({ propose: "step", work, place: on(question), why }) as const;
const refer = (one: string, question: string, why = WHY) => ({ propose: "refer", step: one, question, why }) as const;

const propose = async (w: World, proposal: C.StepProposal, who: CallerName = "team") =>
  (await w.done(who, C.proposeStep, { request: null, proposal })).proposal ?? assert.fail("it was not held");
/** What a caller is told of each: its id, the work, why; and of one set aside, why it was. */
const told = async (w: World, who: CallerName, aside = false, after: string | null = null) =>
  (await w.done(who, C.openStepProposals, { question: null, request: null, after, limit: 50, aside })).map((one) => [
    ...[one.id, one.proposal.propose === "step" ? one.proposal.work : null, one.proposal.why],
    ...(one.aside === undefined ? [] : [one.aside.reason]),
  ]);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "a step that an AI proposes is told only to whoever may see all that its run had read, and one to refer to without why":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
      const [one, two] = [await w.plan("List every lease", fees), await w.plan("Count the docks", fees)];
      const whole = await propose(w, step("Ask the clerk", lease));
      const beside = await propose(w, refer(one, lease));
      const silent = await propose(w, refer(two, lease, ""));
      const own = await propose(w, step("Walk the harbor", lease, "It is near."), "bo");
      const blank = { request: null, proposal: step("Ask the mayor", lease, "") };
      assert.equal(await w.refused("bo", C.proposeStep, blank), "text_malformed", "a member says why");
      const all = [
        [whole, "Ask the clerk", WHY],
        [beside, null, WHY],
        [silent, null, ""],
        [own, "Walk the harbor", "It is near."],
      ];
      assert.deepEqual(await told(w, "bo"), all);

      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "ann"), all);
      const his = [
        [beside, null, ""],
        [silent, null, ""],
        [own, "Walk the harbor", "It is near."],
      ];
      assert.deepEqual(await told(w, "bo"), his);
      // One he isn't told of is as one never held, wherever he names it.
      assert.deepEqual(await told(w, "bo", false, whole), await told(w, "bo", false, `proposal-${"0".repeat(32)}`));
      assert.deepEqual(await told(w, "bo", false, beside), his.slice(1));
      assert.equal(await w.refused("bo", C.acceptStep, { proposal: whole, ...AS_PROPOSED }), "proposal_unknown");
      assert.equal(await w.refused("bo", C.declineStep, { proposal: whole, reason: null }), "proposal_unknown");
      // Nor does he remove words that he isn't told, or learn that there are any.
      for (const proposal of [whole, beside, silent]) {
        const going = { proposal, ground: UNLAWFUL, reason: "It may not be held." };
        assert.equal(await w.refused("bo", C.expungeStepProposal, going), "nothing_there");
      }

      // Why one was set aside may quote the AI: Bo isn't told Ann's reason, and goes on reading his own.
      await w.done("ann", C.declineStep, { proposal: beside, reason: "Zanzibar did not." });
      await w.done("bo", C.declineStep, { proposal: silent, reason: "It says nothing." });
      const kept = [
        [beside, null, WHY, "Zanzibar did not."],
        [silent, null, "", "It says nothing."],
      ];
      assert.deepEqual(await told(w, "ann", true), kept);
      const others = [
        [beside, null, "", null],
        [silent, null, "", "It says nothing."],
      ];
      assert.deepEqual(await told(w, "bo", true), others);
      // What Bo takes up is what he was told, so the words that he wasn't don't become his.
      await w.done("bo", C.acceptStep, { proposal: beside, ...AS_PROPOSED });
      assert.deepEqual([await told(w, "ann", true), await told(w, "bo", true)], [kept, others]);
    },

  // canon:m3nb22 — A count is a disclosure
  "a step in an AI's words is no place to read on from to whoever isn't told of it, held or gone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const lease = await w.open(LEASE);
    const own = await propose(w, step("Walk the harbor", lease, "It is near."), "bo");
    const whole = await propose(w, step("Ask the clerk", lease));
    w.here.blind.add("bo");
    const his = [[own, "Walk the harbor", "It is near."]];
    assert.deepEqual([await told(w, "bo", false, whole), await told(w, "ann", false, whole)], [his, []]);
    const forgotten = await w.forget({ by: "ai-1", from: at(0) }, { ground: UNLAWFUL, by: actor("ann") });
    assert.deepEqual(forgotten, { ok: true, value: true });
    assert.deepEqual([await told(w, "bo", false, whole), await told(w, "ann", false, whole)], [his, []]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member took as it was proposed, or left as it was in an edit, is theirs, and what they changed the AI's":
    async (state, env) => {
      const w = await world(state, env);
      const lease = await w.open(LEASE);
      const works = [
        "Read the minutes of June",
        "Walk the harbor",
        "Count the votes",
        "Photograph every pier",
      ] as const;
      const [as, edited, changed, moved] = [
        await propose(w, step(works[0], lease)),
        await propose(w, step(works[1], lease)),
        await propose(w, step(works[2], lease)),
        await propose(w, step(works[3], lease)),
      ];
      const reason = "Not yet.";
      for (const proposal of [as, edited, changed, moved]) await w.done("ann", C.declineStep, { proposal, reason });
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", true), []);

      const edit = (content: C.StepProposal) =>
        ({ taken: { uptake: "edited", content }, apart: [], project: null }) as const;
      await w.done("dee", C.acceptStep, { proposal: as, ...AS_PROPOSED });
      await w.done("dee", C.acceptStep, { proposal: edited, ...edit(step(works[1], lease, "It is near.")) });
      await w.done("dee", C.acceptStep, { proposal: changed, ...edit(step("Ask who voted", lease)) });
      // Dee's edit is of a question that Bo isn't told of, so what she left as it was isn't told him as hers.
      const from = { instances: [await w.read("The Board met.")], why: WHY };
      const { question: hidden } = await w.done("team", surfaceQuestion, { question: FEES, about: [], from });
      await w.done("dee", C.acceptStep, { proposal: moved, ...edit(step(works[3], hidden)) });
      assert.deepEqual(await told(w, "bo", true), [
        [as, works[0], WHY, null],
        [edited, works[1], "", null],
      ]);
      assert.deepEqual(await told(w, "ann", true), [
        [as, works[0], WHY, reason],
        [edited, works[1], WHY, reason],
        [changed, works[2], WHY, reason],
        [moved, works[3], WHY, reason],
      ]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a question that stands in an AI's words is named to nobody who isn't told them, on a step that a member plans neither":
    async (state, env) => {
      const w = await world(state, env);
      const from = { instances: [await w.read("The Board met.")], why: WHY };
      const { question } = await w.done("team", surfaceQuestion, { question: FEES, about: [], from });
      const lease = await w.open(LEASE);
      const one = await w.plan("Read the minutes", lease);
      const beside = await propose(w, refer(one, question));
      w.here.blind.add("bo");
      assert.deepEqual([await told(w, "bo"), await told(w, "ann")], [[], [[beside, null, WHY]]]);
      // Ann's work on the question tells Bo nothing of it.
      const [hers, both] = [
        await w.plan("Ask the harbor master", question),
        await w.plan("Count the votes", [lease, question]),
      ];
      assert.equal(await w.refused("bo", C.readStep, { step: hers }), "step_unknown");
      assert.deepEqual((await w.shown(both, "bo")).place, { on: "questions", questions: [lease] });
      assert.deepEqual((await w.shown(hers, "ann")).place, { on: "questions", questions: [question] });
      assert.deepEqual(await told(w, "bo"), []);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
      const [one, two] = [await w.plan("List every lease", fees), await w.plan("Count the docks", fees)];
      const before = await propose(w, step("Read the minutes of June", lease, "It read little by then."));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      const whole = await propose(w, step("Ask Zanzibar", lease, "It is near."));
      const beside = await propose(w, refer(one, lease));
      const aside = await propose(w, step("Write to Zanzibar's captain", lease, "It is far."));
      const apart = await propose(w, refer(two, lease));
      const taken = await propose(w, step("Walk the harbor", lease, "It is ours."));
      const own = await propose(w, step("Count the votes", lease, "Nobody did."), "bo");
      await w.done("ann", C.declineStep, { proposal: aside, reason: "Not Zanzibar." });
      await w.done("ann", C.declineStep, { proposal: apart, reason: "Zanzibar did not." });
      await w.done("dee", C.acceptStep, { proposal: taken, ...AS_PROPOSED });

      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forget({ by: "ai-1", from }, { ground: { ground }, by: actor("ann") });
      w.here.hold = true;
      const kept = await forgotten("confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual([(await told(w, "ann")).length, (await told(w, "ann", true)).length], [4, 2]);
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(await told(w, "ann"), [
        [before, "Read the minutes of June", "It read little by then."],
        [beside, null, ""],
        [own, "Count the votes", "Nobody did."],
      ]);
      assert.deepEqual(await told(w, "ann", true), [[apart, null, "", null]]);
      assert.deepEqual(
        await told(w, "ann", false, whole),
        (await told(w, "ann")).slice(1),
        "read on from one that went",
      );
      w.here.blind.add("bo");
      assert.deepEqual(
        await told(w, "bo", false, whole),
        await told(w, "bo"),
        "which is no place to whoever wasn't told",
      );
      assert.deepEqual(w.keeps("Zanzibar"), []);
      assert.ok(w.keeps("It is ours.").length > 0);

      const { expunged } = C.stepsExpungedUnderHold(w.steps, null, 50);
      assert.deepEqual(
        expunged.map((each) => [each.step, each.over, each.ground, each.by, each.hold]),
        [whole, beside, aside, apart].map(() => [null, null, "unlawful_to_hold", "ann", "in_place"]),
      );
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why an AI proposed a step is kept while a hold stands anywhere in the team, as the step's words that a member took go":
    async (state, env) => {
      const w = await world(state, env);
      const place = { on: "project", project: TIPS } as const;
      const taking = async (work: string) => {
        const proposal = await propose(w, { propose: "step", work, place, why: WHY }, "run");
        // Why Bo set it aside is his own, and goes with the work as he removes that.
        await w.done("bo", C.declineStep, { proposal, reason: `${work}, but not now.` });
        const content = { propose: "step", work, place, why: "We need it." } as const;
        const taken = { uptake: "edited", content } as const;
        const { step: made } = await w.done("ann", C.acceptStep, { proposal, taken, apart: [], project: null });
        return { step: made.step, act: (await w.shown(made.step)).work.act };
      };
      const [one, two] = [await taking("Phone Ramirez"), await taking("Measure docks")];
      const removes = (
        who: CallerName,
        { step: named, act }: typeof one,
        ground: "confidential" | "unlawful_to_hold",
      ) =>
        w.refused(who, C.expungeFromStep, {
          ...{ step: named, what: [act], ground: { ground }, reason: "It is secret." },
        });
      w.here.hold = "PROJ-other";
      w.here.blind.add("bo");
      // Ann, who is told why, is refused; Bo isn't told that there is any.
      assert.equal(await removes("ann", one, "confidential"), "hold_in_place");
      assert.equal(await removes("bo", one, "confidential"), "accepted");
      assert.deepEqual([w.keeps("Phone Ramirez").length, w.keeps(WHY).length > 0], [0, true]);
      assert.deepEqual(C.stepsExpungedUnderHold(w.steps, null, 9).expunged, []);
      // On another ground it goes too, and whoever placed the hold is told.
      assert.equal(await removes("ann", two, "unlawful_to_hold"), "accepted");
      assert.deepEqual(
        C.stepsExpungedUnderHold(w.steps, null, 9).expunged.map((each) => [each.step, each.over, each.hold]),
        [[two.step, null, "in_place"]],
      );
      const from = at(0);
      const forgotten = await w.forget({ by: "ai-1", from }, { ground: UNLAWFUL, by: actor("ann") });
      assert.deepEqual([forgotten, w.keeps(WHY)], [{ ok: true, value: true }, []]);
    },
});
