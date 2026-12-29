// What an action rests on, and what that says of it: whether its claim is carried, what is disclosed, and what moved.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import type { DeterminationId } from "@civicsmith/slice-determinations";
import { readNormAnswers } from "@civicsmith/slice-norm-answers";
import { recordKnownThrough } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, value } from "@civicsmith/world";
import { arrivedAt, bring, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { PART } from "@civicsmith/world/stated-cases";
import { aboveOf, preparedOf } from "@civicsmith/world-actions";
import { followedLater, oneOfEach, succeeded, undone } from "@civicsmith/world-actions/cases";
import { judged, ruleOf } from "@civicsmith/world-determinations/cases";
import {
  type ActionId,
  type ActionSays,
  actionsHeld,
  claimStands,
  mayStandOutside,
  type OverrideGround,
  type StatementKept,
  statementsCarried,
} from "../../contract.ts";
import { heldOf, opened, said, shown, words, world, wrote } from "./world.ts";

const DEADLINE: NonNullable<ActionSays["override"]> = {
  ground: { ground: "legal_deadline", cites: words("P.E.B.L. § 9"), day: "2026-06-30" },
  reason: words("The appeal closes before a case can be published."),
};
const EVERY = {
  project: null,
  kind: null,
  state: null,
  move: null,
  to: null,
  restsOn: null,
  basisMoved: false,
} as const;

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  "a claim is carried by a live determination, and by none that fell": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const action = await opened(w, one.office, { rests, claimsBreach: true });
    const held = heldOf(w);
    assert.equal(claimStands(held, action), "determination");
    const first = await shown(w, action);
    assert.deepEqual(first.discloses, [{ discloses: "checked_not_published", checkedAt: one.checkedAt }]);
    assert.deepEqual(
      [first.basisMoved, first.withheld, first.rests[0]?.on],
      [
        false,
        false,
        {
          determination: one.determination,
          breach: { is: "live", norms: [{ norm: one.norm, portion: null, part: PART }] },
          removed: [],
        },
      ],
    );
    const plain = await opened(w, one.office, { rests });
    assert.equal(claimStands(held, plain), null);

    preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void", why: [], findings: [] }) };
    assert.equal(claimStands(held, action), "ungrounded");
    const ctx = await w.as("ann");
    const listed = value(actionsHeld(held, ctx, { ...EVERY, basisMoved: true }, null, 10));
    assert.deepEqual(
      listed.items.map((it) => it.action),
      [plain, action],
    );
    assert.deepEqual(value(actionsHeld(held, ctx, { ...EVERY, restsOn: one.determination }, null, 10)).items.length, 2);
  },
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "where a norm may not be told of, whether there is a breach is not told, but that something is withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { project: MINE });
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const action = await opened(w, one.office, { project: MINE, rests, claimsBreach: true });
    const { opened: open, tells } = aboveOf(w);
    open.set(MINE, "team");
    const read = async () => {
      const { rests: shows, withheld } = await shown(w, action, "dee");
      return [shows.map(({ on }) => ("determination" in on ? on.breach : null)), withheld];
    };
    assert.deepEqual(await read(), [[{ is: "live", norms: [{ norm: one.norm, portion: null, part: PART }] }], false]);
    tells.add(one.norm);
    // Whether there is a breach would be told by anything else that is said here.
    assert.deepEqual(await read(), [[null], true]);
    // Nor is it listed by what it rests on, once that is withheld.
    const by = { ...EVERY, restsOn: one.determination };
    const listed = async () => value(actionsHeld(heldOf(w), await w.as("dee"), by, null, 5)).items.length;
    assert.equal(await listed(), 1);
    tells.add(one.determination);
    assert.equal(await listed(), 0);
  },
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a statement stands while the determination reads as it gave, and tells who may not see the norm nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { project: MINE });
    const { determination } = one;
    const of = { determination, norm: one.norm, portion: null, part: PART } as unknown as Omit<StatementKept, "gave">;
    const carrying = (gave: StatementKept["gave"]) =>
      opened(w, one.office, { project: MINE, states: [{ ...of, gave }] });
    const [broken, other] = [await carrying("not_followed"), await carrying("followed")];
    const stands = (action: ActionId) => statementsCarried(heldOf(w), action).map((it) => [it.gave, it.stands]);
    assert.deepEqual([stands(broken), stands(other)], [[["not_followed", "stands"]], [["followed", "moved"]]]);
    const mine = await shown(w, broken);
    assert.deepEqual(mine.states, [{ ...of, gave: "not_followed", stands: "stands" }]);
    // It rests on the determination, though nobody named it, and a statement is no member's claim.
    assert.deepEqual(
      mine.rests.map(({ on, as }) => ["determination" in on && on.determination, as]),
      [[determination, "rests_on"]],
    );
    assert.equal(claimStands(heldOf(w), broken), null);
    assert.deepEqual([mine.basisMoved, (await shown(w, other)).basisMoved], [false, true]);
    // To anybody but an office no action is held that tells of a breach.
    await assert.rejects(
      opened(w, one.office, {
        ...{ project: MINE, states: [{ ...of, gave: "not_followed" }] },
        to: { is: "audience", described: words("Everyone who uses the pier") },
      }),
    );

    const { opened: open, tells } = aboveOf(w);
    open.set(MINE, "team");
    tells.add(one.norm);
    for (const action of [broken, other]) {
      const told = await shown(w, action, "dee");
      assert.deepEqual([told.states, told.basisMoved, told.withheld], [[], false, true]);
    }
    preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void", why: [], findings: [] }) };
    assert.deepEqual([stands(broken), stands(other)], [[["not_followed", "gone"]], [["followed", "gone"]]]);
  },
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "of a statement that rests on a paper withheld from a reader they learn neither the outcome nor how it stands":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const { determination, event, office } = one;
      const of = { determination, norm: one.norm, portion: null, part: PART } as unknown as Omit<StatementKept, "gave">;
      const action = await opened(w, office, { states: [{ ...of, gave: "followed" }] });
      aboveOf(w).opened.set(TIPS, "team");
      const read = async () => {
        const { states, rests, basisMoved } = await shown(w, action, "dee");
        return [states, rests.map(({ on }) => ("determination" in on ? on.breach?.is : null)), basisMoved];
      };
      assert.deepEqual(await read(), [[{ ...of, gave: "followed", stands: "moved" }], ["live"], true]);
      const { norm } = await w.done("ann", readNormAnswers, {
        ...{ project: TIPS, event, office, norm: one.norm, portion: null },
      } as never);
      const paper = norm.answers.flatMap(({ laid }) => laid.flatMap(({ documents }) => documents))[0]?.document;
      if (paper == null) assert.fail("nothing was laid");
      const mayStand = () => mayStandOutside(heldOf(w), paper);
      // Nobody has said yet who gave it.
      assert.equal(mayStand(), false);
      const arrived = arrivedAt(w, paper);
      await w.done("ann", recordGiver, { document: paper, arrived, giver: "no_one", reason: "It lay on the counter." });
      assert.equal(mayStand(), true);
      await limit(w, paper, [TIPS]);
      assert.equal(mayStand(), false);
      assert.deepEqual(await read(), [[{ ...of, gave: null, part: null, stands: null }], [undefined], false]);
      assert.equal((await shown(w, action, "dee")).withheld, true);
      const listed = value(actionsHeld(heldOf(w), await w.as("dee"), { ...EVERY, basisMoved: true }, null, 5));
      assert.deepEqual(listed.items, []);
      // To whoever may see it, it is as before.
      assert.deepEqual((await shown(w, action, "bo")).states, [{ ...of, gave: "followed", stands: "moved" }]);
    },
  // canon:tnxf4b — The removal of cited material is never silent
  "whoever is shown a determination that an action rests on is told what went of what it was worked out from": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    lettersOf(w);
    const { document: letter } = await bring(w, "To the league: your circular says that the rule stands.");
    const one = await oneOfEach(w, { project: MINE });
    const source = { document: letter, extent: paragraph(0) };
    await w.done("ann", recordKnownThrough, { norm: one.norm, through: "2024-12-31", source, reason: "It says so." });
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const action = await opened(w, one.office, { project: MINE, rests });
    const went = async (who: "ann" | "dee" = "ann") => {
      const [first] = (await shown(w, action, who)).rests;
      return first !== undefined && "determination" in first.on ? first.on.removed : null;
    };
    assert.deepEqual(await went(), []);
    const note = [await passageGone(w, letter)];
    assert.deepEqual(await went(), note);
    const { opened: open, tells } = aboveOf(w);
    open.set(MINE, "team");
    assert.deepEqual(await went("dee"), note);
    tells.add(letter);
    assert.deepEqual(await went("dee"), []);
  },
  // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
  // canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
  "an override carries a claim, is disclosed, and stays when a determination carries it": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const action = await opened(w, one.office, { claimsBreach: true, override: DEADLINE });
    assert.equal(claimStands(heldOf(w), action), "override");
    const { override, discloses } = await shown(w, action);
    assert.equal(
      (override?.ground as Extract<OverrideGround, { ground: "legal_deadline" }>).cites.words,
      "P.E.B.L. § 9",
    );
    assert.deepEqual([override?.carriedSince, discloses.map((it) => it.discloses)], [false, ["override"]]);

    // Another who states the claim again gave no ground, and it stays its giver's.
    const { seen } = await shown(w, action);
    const again = { write: "says", set: "claims_breach", says: { claimsBreach: true }, seen, why: null } as const;
    value(await wrote(w, action, again, "bo"));
    assert.deepEqual((await shown(w, action)).override, override);

    value(await said(w, action, "rests", { rests: [{ on: { determination: one.determination }, as: "rests_on" }] }));
    assert.equal(claimStands(heldOf(w), action), "determination");
    const since = await shown(w, action);
    assert.equal(since.override?.carriedSince, true);
    assert.deepEqual(
      since.discloses.map((it) => it.discloses),
      ["override", "checked_not_published"],
    );
  },
  // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
  "no action that claims a breach is held without a ground": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const advances = [{ on: { determination: one.determination }, as: "advances" }] as const;
    await assert.rejects(opened(w, one.office, { claimsBreach: true, rests: advances }));
    await assert.rejects(
      opened(w, one.office, {
        claimsBreach: true,
        override: DEADLINE,
        to: { is: "audience", described: words("Everyone who uses the pier") },
      }),
    );
    assert.deepEqual(value(actionsHeld(heldOf(w), await w.as("ann"), EVERY, null, 10)).items, []);
  },
  // canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
  "what a kind that thanks is for": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { outcome: "compliant" });
    const success = await succeeded(w, one);
    const thanks = async (rests: ActionSays["rests"]) =>
      (await shown(w, await opened(w, one.office, { kind: "recognition_letter" as never, rests }))).thanksFor;
    assert.deepEqual(await thanks([]), { is: "promise_only" });
    assert.deepEqual(await thanks([{ on: { success }, as: "rests_on" }]), { is: "success" });
    // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
    const { determination, norm } = one;
    assert.deepEqual(await thanks([{ on: { determination }, as: "rests_on" }]), {
      is: "compliant",
      norms: [{ determination, norm, portion: null, part: PART }],
    });
    assert.equal((await shown(w, await opened(w, one.office))).thanksFor, null);
    // Of an act by which one rule was followed and another wasn't, nobody is thanked as if all were well.
    const replies = await ruleOf(w, "replies", one.office);
    const both = await judged(
      w,
      {
        ...{ event: one.event, office: one.office, rule: one.rule },
        findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
        beside: [{ rule: replies, outcome: "noncompliant" }],
      },
      "compliant",
    );
    assert.deepEqual(await thanks([{ on: { determination: both }, as: "rests_on" }]), { is: "promise_only" });
    // Nor for what a determination said in whose place another stands.
    const its = { event: one.event, office: one.office, rule: one.rule, inPlaceOf: one.determination } as const;
    const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }] as const;
    await judged(w, { ...its, findings }, "compliant");
    assert.deepEqual(await thanks([{ on: { determination }, as: "rests_on" }]), { is: "promise_only" });
  },
  // canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
  // canon:c3fsvd — Cure
  "an act that the office undid is thanked for as undone, by the part of the rule, and never as a rule followed":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const breach = { on: { determination: one.determination }, as: "rests_on" } as const;
      const thanks = async (rests: ActionSays["rests"]) =>
        (await shown(w, await opened(w, one.office, { kind: "recognition_letter" as never, rests }))).thanksFor;
      assert.deepEqual(await thanks([breach]), { is: "promise_only" });
      await undone(w, one);
      const of = { determination: one.determination, norm: one.norm, portion: null, part: PART };
      const asUndone = { is: "undone", norms: [of] };
      const success = await succeeded(w, one);
      assert.deepEqual(
        [await thanks([breach]), await thanks([{ on: { success }, as: "rests_on" }, breach])],
        [asUndone, asUndone],
      );
    },
  // canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  "a breach cured by a later act is thanked for by that act's determination, once, with the part of the rule that was followed":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const later = await followedLater(w, one);
      const thanks = async (...on: DeterminationId[]) => {
        const rests = on.map((determination) => ({ on: { determination }, as: "rests_on" }) as const);
        return (await shown(w, await opened(w, one.office, { kind: "recognition_letter" as never, rests }))).thanksFor;
      };
      const followed = { determination: later, norm: one.norm, portion: null, part: PART };
      const asFollowed = { is: "compliant", norms: [followed] };
      assert.deepEqual(
        [await thanks(one.determination), await thanks(one.determination, later)],
        [asFollowed, asFollowed],
      );
      // Not where the later act broke another rule.
      const other = await oneOfEach(w);
      const replies = await ruleOf(w, "replies", other.office);
      const mixed = await followedLater(w, other, [{ rule: replies, outcome: "noncompliant" }]);
      assert.deepEqual(
        [await thanks(other.determination), await thanks(other.determination, mixed)],
        [{ is: "promise_only" }, { is: "promise_only" }],
      );
    },
});
