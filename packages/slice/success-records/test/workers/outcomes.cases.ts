// What a member carries into a case's next edition: what may be carried, to whom what waits is told, and that one holds
// just while carrying it anew would not be refused for what it is.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { endCure, linkCure, reviseConsequence } from "@civicsmith/slice-breach-effects";
import { recordKnownThrough } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { canceled } from "@civicsmith/world-determinations/cases";
import { aboveOf } from "@civicsmith/world-stances";
import {
  carryOutcome,
  type OutcomeCarriedAsked,
  outcomesCarried,
  recordSuccess,
  withdrawCarried,
} from "../../contract.ts";
import { caseOf } from "./given.ts";
import {
  answered,
  breach,
  carrying,
  cured,
  day,
  event,
  harm,
  piece,
  putRight,
  recorded,
  says,
  stating,
} from "./support.ts";
import { ownActsOf, preparedOf, world } from "./world.ts";

type Its = { readonly case: string };
const carried = async (w: World, its: Its, what: OutcomeCarriedAsked, who: Who = "ann") =>
  (await w.done(who, carryOutcome, carrying(what, its))).carried;
const waiting = async (w: World, its: Its, who: Who = "ann") =>
  (await w.done(who, outcomesCarried, { case: its.case })).carried;
const holds = async (w: World, its: Its) => (await waiting(w, its)).map((one) => one.holds);
/** Why an outcome can't be carried; `already_carried` says that it could, but for the one that waits. */
const why = (w: World, its: Its, what: OutcomeCarriedAsked, who: Who = "ann") =>
  w.refused(who, carryOutcome, carrying(what, its));

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "where something a norm rested on went with a letter's old file, who carries an outcome or prepares the case is told, and the case is given the same":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const { document: letter } = await bring(w, "To the league: your circular says that the rule stands.");
      const its = await breach(w);
      const known = {
        through: "2024-12-31",
        source: { document: letter, extent: paragraph(0) },
        reason: "It says so.",
      };
      await w.done("ann", recordKnownThrough, { norm: its.norm, ...known });
      const part = await harm(w, its);
      await putRight(w, its, part);
      const { carried: id } = await carried(w, its, { addressed: part });
      const given = caseOf(w, its.found);
      given.cites.all = true;
      const read = async () => {
        const named = [{ determination: its.id as Id<string> }, { carried: id }];
        const [one] = await waiting(w, its);
        return [one?.holds, one?.removed, ...given.slot.removed(await w.as("ann"), TIPS, named, given.of.rules)];
      };
      const before = await given.read();
      assert.deepEqual([before?.determinations.length, before?.outcomes.length], [1, 1]);
      assert.deepEqual(await read(), [true, [], [], []]);

      const note = [await passageGone(w, letter)];
      assert.deepEqual(await read(), [true, note, note, note]);
      assert.deepEqual(await given.read(), before);
      // Of a rule that the case doesn't state its owner is told nothing.
      const [one] = given.slot.removed(await w.as("ann"), TIPS, [{ determination: its.id as Id<string> }], []);
      assert.deepEqual(one, []);
    },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "a success, a harm put right and a cure each wait for the case's next edition, with a day and what shows them":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const shown = await piece(w, "The minutes: the lease was put to a vote.");
      const { success } = await recorded(w, stating({ determination: its.id }, [shown.given]));
      const part = await harm(w, its);
      await putRight(w, its, part);
      const cure = await cured(w, its, await its.kept());
      const today = new Date(w.clock.now()).toISOString().slice(0, 10);
      for (const what of [{ success }, { addressed: part }, { cure }]) await carried(w, its, what, "bo");
      const all = await waiting(w, its);
      assert.deepEqual(
        all.map(({ what, on, shownBy, by, holds: held, says: said }) => [what, on, shownBy, by, held, said.words]),
        [
          [{ success }, "2026-04-01", [shown.given], "bo", true, "The board put it right."],
          [{ addressed: part }, today, [{ piece: its.minutes }], "bo", true, "The board put it right."],
          [{ cure }, today, [{ piece: its.minutes }], "bo", true, "The board put it right."],
        ],
      );
      assert.equal(await why(w, its, { success }), "already_carried");

      // Withdrawn, it waits no more, and may be carried again.
      const [first] = all;
      await w.done("ann", withdrawCarried, { carried: first?.carried ?? "" });
      assert.deepEqual(
        (await waiting(w, its)).map(({ what }) => what),
        [{ addressed: part }, { cure }],
      );
      assert.equal(await w.refused("ann", withdrawCarried, { carried: first?.carried ?? "" }), "carried_unknown");
      assert.equal(await why(w, its, { success }), "accepted");
    },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "a harm put right holds on the statement it was carried on, and with a cure only while the breach is found": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const part = await harm(w, its);
    const other = await harm(w, its);
    const addressed = { addressed: part };
    // Nobody has said yet that it was put right.
    assert.equal(await why(w, its, addressed), "nothing_to_carry");
    await putRight(w, its, part);
    await putRight(w, its, other);
    const cure = await cured(w, its, await its.kept());
    for (const what of [addressed, { addressed: other }, { cure }]) await carried(w, its, what);
    assert.deepEqual(await holds(w, its), [true, true, true]);

    await putRight(w, its, part, false);
    assert.deepEqual([await holds(w, its), await why(w, its, addressed)], [[false, true, true], "nothing_to_carry"]);
    // Said anew, it is another statement: that one may be carried, and the earlier holds no more. Who read the earlier one
    // carries nothing by it.
    await putRight(w, its, part);
    assert.equal(await why(w, its, { ...addressed, statement: "an earlier one" }), "nothing_to_carry");
    assert.deepEqual([await holds(w, its), await why(w, its, addressed)], [[false, true, true], "accepted"]);

    const states = {
      norm: its.norm,
      portion: null,
      affected: { is: "class", says: says("The harbour's tenants."), entity: null },
      measure: { in: "money", currency: "usd" },
      extent: { state: "assessed", least: "2000", most: "2500", how: says("From the books."), restsOn: [] },
      period: { from: "2024-06-01", to: "2024-06-30" },
      followsBy: null,
    } as const;
    await w.done("ann", reviseConsequence, { consequence: other, states, reason: says("It was misread.") });
    assert.deepEqual(
      [await holds(w, its), await why(w, its, { addressed: other })],
      [[false, false, true, true], "nothing_to_carry"],
    );
    await w.done("ann", endCure, { cure, why: says("The vote was void.") });
    assert.deepEqual(
      [await holds(w, its), await why(w, its, { cure })],
      [[false, false, false, true], "nothing_to_carry"],
    );

    // A judgment that the rule was kept takes the place of the one that found it broken.
    await its.determined("compliant", its.act, its.findings, { inPlaceOf: its.id });
    assert.deepEqual(
      [await holds(w, its), await why(w, its, addressed)],
      [[false, false, false, false], "nothing_to_carry"],
    );
  },

  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  "an outcome of a breach found on a held finding may be carried while that finding stands": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const prepared = preparedOf(w);
    const preparation = "PREP-1" as Id<"PREP">;
    const as = { ...its.found.edition, edition: 2 };
    const one = {
      ...{ preparation, as, finding: its.found.question as Id<"INQ">, version: "first" },
      ...({ role: "relied_on", checkedAt: "2026-01-01T00:00:00Z" as Instant } as const),
    };
    let now: ReturnType<typeof prepared.held.stands> = { is: "held" };
    prepared.held = {
      ...prepared.held,
      findings: () => ({ held: now?.is === "held" ? [one] : [], untold: false }),
      stands: () => now,
    };
    const held = await its.determined("noncompliant", await event(w, day("2024-07-01")), [
      { from: "held", preparation, finding: its.found.question },
    ]);
    const part = await harm(w, its, held);
    await putRight(w, its, part);
    const cure = await cured(w, its, await its.kept(), held);
    for (const what of [{ addressed: part }, { cure }]) await carried(w, its, what);
    assert.deepEqual(await holds(w, its), [true, true]);
    now = { is: "undetermined" };
    assert.deepEqual([await holds(w, its), await why(w, its, { cure })], [[false, false], "nothing_to_carry"]);
    now = { is: "held" };
    await putRight(w, its, part, false);
    assert.deepEqual(await holds(w, its), [false, true]);
  },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a cure by which the office undid the act is carried too, dated by its document, and holds while it stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { piece: undone } = await canceled(w, { on: "2024-08-04", by: its.office });
    const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
    const { cure } = await w.done("ann", linkCure, linking);
    const one = await carried(w, its, { cure: cure.cure });
    assert.deepEqual([one.on, one.shownBy, one.holds], ["2024-08-04", [{ piece: undone }], true]);
    await w.done("ann", endCure, { cure: cure.cure, why: says("It is of another contract.") });
    assert.deepEqual([await holds(w, its), await why(w, its, { cure: cure.cure })], [[false], "nothing_to_carry"]);
  },

  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  "a success shown by nothing but the team's own acts is carried by nobody, and holds no more once it is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const acts = ownActsOf(w);
    const letter = await piece(w, "Our letter to the board.");
    const about = await answered(w, "Is the lease put to a vote now?", letter.document);
    const asked = stating({ event: await event(w, day("2024-06-03")) }, [{ question: about.question }]);
    const { success } = await recorded(w, asked);
    await carried(w, its, { success });
    assert.deepEqual(await holds(w, its), [true]);
    acts.own?.add(letter.document as Id<string>);
    assert.deepEqual(await holds(w, its), [false]);
    const refused = await w.ask("ann", carryOutcome, carrying({ success }, its));
    assert.deepEqual(
      [refused.ok || refused.code, refused.ok || refused.items],
      ["cause_own_act_only", [about.question]],
    );
    acts.own = null;
    assert.deepEqual([await holds(w, its), await why(w, its, { success })], [[false], "own_acts_unreadable"]);
    acts.own = new Set();
    assert.deepEqual(await holds(w, its), [true]);
    const replaces = { success, why: "Anew." };
    await w.done("ann", recordSuccess, { ...asked, replaces });
    assert.deepEqual([await holds(w, its), await why(w, its, { success })], [[false], "nothing_to_carry"]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what waits is told and moved only where the project is read and joined, and only to a case of that project": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const { success } = await recorded(w, stating({ event: act }, [shown.given]));
    const elsewhere = await recorded(w, { ...stating({ event: act }, [shown.given]), project: DUES });
    const { carried: one } = await carried(w, its, { success });
    assert.equal(await why(w, its, { success: elsewhere.success }), "case_unknown");
    assert.equal(await why(w, { case: "CASE-nothing" }, { success }), "case_unknown");
    assert.equal(await w.refused("ann", outcomesCarried, { case: "CASE-nothing" }), "case_unknown");
    assert.equal(await why(w, its, { addressed: "HARM-nothing" }), "consequence_unknown");
    assert.equal(await why(w, its, { cure: "nothing" }), "cure_unknown");
    const blank = { ...carrying({ success }, its), says: says(" ") };
    assert.equal(await w.refused("ann", carryOutcome, blank), "text_malformed");

    // The case is published to all, and that something waits for it is not.
    assert.deepEqual(await waiting(w, its, "dee"), []);
    assert.equal(await why(w, its, { success }, "dee"), "success_unknown");
    assert.equal(await w.refused("dee", withdrawCarried, { carried: one }), "carried_unknown");
    const above = aboveOf(w);
    above.opened.set(TIPS, "team");
    above.tells.add(one);
    const [seen] = await waiting(w, its, "dee");
    assert.deepEqual([seen?.says.words, seen?.says.gone, seen?.holds], [null, "source", true]);
    assert.equal(await w.refused("dee", withdrawCarried, { carried: one }), "not_a_participant");
    assert.equal(await why(w, its, { success }, "dee"), "not_a_participant");
  },
});
