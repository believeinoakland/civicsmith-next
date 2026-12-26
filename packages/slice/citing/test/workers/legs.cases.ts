// Citing a leg and changing it, clearing a hunch, and sets of reasons, each act over the real packages beneath.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changeLeg, citeLeg, clearHunch, groupLegs, restoreLeg, withdrawLeg } from "../../contract.ts";
import { PAIRED, TO_INTERPRET } from "../../src/tables.ts";
import { asked, cited, citing, legOf, means, NO_LETTERS, paragraph, REASON } from "./support.ts";
import { MINE, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const DRAFT = null;

export const Cases = casesObject({
  // canon:bc7et1 — A member opens a question, and cites and withdraws its legs
  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  // canon:evbmpc — Machine-made content is part of a finding only when a member's leg cites it
  "a passage is cited in no set of reasons, once in each role, and owed to be interpreted": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const first = await cited(w, question, { document, place: paragraph(0) }, { note: "It says twice." });
    const against = await cited(w, question, { document, place: paragraph(0) }, { role: "cuts_against" }, "bo");
    const { live, structure } = await w.read(question);
    assert.deepEqual(
      live.legs.map(({ leg, role, ground, note, by }) => ({ leg, role, ground, note, by })),
      [
        { leg: first, role: "supports", ground: null, note: "It says twice.", by: { by: "member", member: "ann" } },
        { leg: against, role: "cuts_against", ground: null, note: null, by: { by: "member", member: "bo" } },
      ],
    );
    assert.equal(structure, null, "nobody has said how they belong together");
    assert.equal(w.rows(TO_INTERPRET).length, 1, "one passage, however often it is cited");
    const again = citing(question, { document, place: paragraph(0) });
    const other = citing(question, { document, place: paragraph(1) });
    assert.equal(await w.refused("bo", citeLeg, again), `leg_held, leg ${first}`);
    const both = [w.refused("ann", citeLeg, other), w.refused("bo", citeLeg, other)];
    const codes = (await Promise.all(both)).map((one) => one.split(",")[0]);
    assert.deepEqual(codes.sort(), ["accepted", "leg_held"], "each was judged again as it was written");
    assert.equal(await w.refused("unsigned", citeLeg, again), "not_a_session");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", citeLeg, again), "capability_missing");
  },

  // canon:75741y — Severing an edge discharges support, never connection
  "a leg withdrawn stays in the question, and comes back as the act that puts it back cites it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: paragraph(0) }, { note: "It says twice." });
    const why = { question, leg, reason: REASON };
    assert.equal(await w.refused("bo", withdrawLeg, { ...why, reason: " " }), "text_malformed, field reason");
    await w.done("bo", withdrawLeg, why);
    const { live, withdrawn } = await w.read(question);
    assert.deepEqual([live.legs, withdrawn.map((one) => [one.leg.leg, one.by])], [[], [[leg, "bo"]]]);
    assert.equal(await w.refused("bo", withdrawLeg, why), "leg_unknown");

    const put = { ...why, role: "cuts_against", limited: false } as const;
    const { leg: back } = await w.done("cy", restoreLeg, put);
    const after = await w.read(question);
    const { role, note, by, ground } = legOf(after, back.leg);
    assert.deepEqual(
      [role, note, by, ground],
      ["cuts_against", "It says twice.", { by: "member", member: "cy" }, null],
    );
    assert.deepEqual(after.withdrawn, []);
    assert.equal(await w.refused("cy", restoreLeg, put), "leg_unknown");
  },

  // canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
  // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
  "a thing held as a hunch is one in both roles, and withdrawing it clears nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const rests = { document, place: paragraph(0) };
    const plain = await cited(w, question, rests);
    const against = { role: "cuts_against", hunch: true } as const;
    assert.equal(await w.refused("ann", citeLeg, citing(question, rests, against)), `held_unmarked, leg ${plain}`);
    await w.done("ann", withdrawLeg, { question, leg: plain, reason: REASON });

    const hunch = await cited(w, question, rests, against);
    assert.equal(await w.refused("bo", citeLeg, citing(question, rests)), `hunch_uncleared, leg ${hunch}`);
    await w.done("ann", withdrawLeg, { question, leg: hunch, reason: REASON });
    assert.equal(await w.refused("bo", citeLeg, citing(question, rests)), `hunch_uncleared, leg ${hunch}`);

    // The leg withdrawn as an ordinary one comes back as what the question has come to hold there.
    const put = { question, leg: plain, role: "supports", limited: false, reason: REASON } as const;
    const { leg } = await w.done("bo", restoreLeg, put);
    assert.equal(legOf(await w.read(question), leg.leg).hunch, true);
  },

  // canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
  // canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
  "a leg changed is as the member gives it, and one that turns against the claim leaves its set": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const [one, two, three] = [
      await cited(w, question, { document, place: paragraph(0) }, { note: "It says twice." }),
      await cited(w, question, { document, place: paragraph(1) }),
      await cited(w, question, { document, place: paragraph(2) }),
    ];
    const set = (label: string, legs: readonly string[]) => ({ label, legs, statement: "It says so.", drafted: DRAFT });
    const { seen } = await w.read(question);
    const grounds = [set("The letter", [one, two]), set("The silence", [three])];
    await w.done("ann", groupLegs, { question, seen, grounds, reason: null });
    // A newer copy was told of for the leg, which is kept by its key.
    w.put(
      sql`INSERT INTO ${PAIRED} (question, leg, document, state, at) VALUES (${question}, ${one}, 'INFO-1', 'answered', '2026-01-01T00:00:00Z')`,
    );

    const was = async (leg: string) => legOf(await w.read(question), leg).at;
    const as = { role: "cuts_against", stated: NO_LETTERS, hunch: false, note: "It cuts.", drafted: DRAFT } as const;
    const change = async (leg: string, over = {}) => ({
      question,
      leg,
      was: await was(leg),
      ...as,
      reason: REASON,
      ...over,
    });
    assert.equal(await w.refused("bo", changeLeg, await change(three)), "ground_left_empty, ground The silence");
    assert.equal(
      await w.refused("bo", changeLeg, await change(one, { was: "2026-01-01T00:00:00Z" })),
      `leg_moved, leg ${one}`,
    );
    const { leg } = await w.done("bo", changeLeg, await change(one));
    const after = await w.read(question);
    const { role, ground, note, by } = legOf(after, leg.leg);
    assert.deepEqual([role, ground, note, by], ["cuts_against", null, "It cuts.", { by: "member", member: "bo" }]);
    assert.deepEqual(
      after.live.grounds.map(({ label, assertedBy, statement }) => [label, assertedBy, statement]),
      [
        ["The letter", "bo", "It says so."],
        ["The silence", "ann", "It says so."],
      ],
    );
    assert.equal(after.structure?.by, "bo", "to take a leg out of its set is to group them otherwise");
    assert.deepEqual(
      w.rows(PAIRED).map((row) => row.leg),
      [leg.leg],
    );

    // canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
    const stated = { capture: "A", connection: null };
    assert.equal(
      await w.refused("bo", changeLeg, await change(two, { stated })),
      "letter_unearned, axis capture, earned null",
    );
  },

  // canon:343836 — A write over a stale base is never silently applied
  "of two changes made in one instant, the second is refused": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: null });
    const { at } = legOf(await w.read(question), leg);
    const note = {
      role: "supports",
      stated: NO_LETTERS,
      hunch: false,
      note: "It says twice.",
      drafted: DRAFT,
    } as const;
    const change = { question, leg, was: at, ...note, reason: REASON };
    // Both are made within the second that the leg carries.
    assert.equal(await w.refused("bo", changeLeg, change, 0), `leg_moved, leg ${leg}`);
    assert.equal(await w.refused("bo", changeLeg, change), "accepted");
  },

  // canon:crekvg — Clearing a hunch means the case still holds without it
  "a hunch is cleared without it only where the claim still has a leg, and its set one too": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const hunch = await cited(w, question, { document, place: paragraph(0) }, { hunch: true });
    const against = await cited(w, question, { document, place: paragraph(0) }, { hunch: true, role: "cuts_against" });
    const clear = async (leg: string, how: "evidenced" | "holds_without" = "holds_without") => {
      const { seen } = await w.read(question);
      return { question, seen, leg, how, reason: REASON };
    };
    assert.equal(await w.refused("bo", clearHunch, await clear(hunch)), "needs_the_hunch");
    const other = await cited(w, question, { document, place: paragraph(1) });
    assert.equal(await w.refused("bo", clearHunch, await clear(other)), `not_a_hunch, leg ${other}`);
    // canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
    assert.equal(await w.refused("bo", clearHunch, await clear(hunch, "evidenced")), `hunch_unevidenced, leg ${hunch}`);
    const stale = await clear(hunch);
    const alone = [{ label: "The letter", legs: [hunch], statement: null, drafted: DRAFT }];
    await w.done("ann", groupLegs, { question, seen: stale.seen, grounds: alone, reason: null });
    assert.equal(await w.refused("bo", clearHunch, stale), "question_moved");
    assert.equal(await w.refused("bo", clearHunch, await clear(hunch)), "needs_the_hunch, ground The letter");

    await w.done("ann", groupLegs, { question, seen: (await clear(hunch)).seen, grounds: [], reason: REASON });
    const { seen } = await w.done("bo", clearHunch, await clear(hunch));
    const after = await w.read(question);
    assert.equal(after.seen, seen);
    assert.deepEqual(
      after.live.legs.map(({ leg }) => leg),
      [other],
    );
    assert.deepEqual(
      after.cleared.map(({ leg, how, by }) => [leg.leg, how, by]),
      [
        [hunch, "holds_without", "bo"],
        [against, "holds_without", "bo"],
      ],
    );
    const put = { question, leg: hunch, role: "supports", limited: false, reason: REASON } as const;
    assert.equal(await w.refused("ann", restoreLeg, put), "leg_unknown", "it was cleared, and not withdrawn");
    const anew = await cited(w, question, { document, place: paragraph(0) });
    assert.equal(legOf(await w.read(question), anew).hunch, false);
  },

  // canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
  "a hunch the record has come to bear out is a leg like any other": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const firm = await w.entity("body", "Harbor Freight");
    const question = await asked(w, "Did Harbor Freight bill once?", { about: [{ entity: firm }] });
    const rests = { document, place: paragraph(1) };
    const against = await cited(w, question, rests, { hunch: true, role: "cuts_against" });
    await w.done("ann", withdrawLeg, { question, leg: against, reason: REASON });
    const leg = await cited(w, question, rests, { hunch: true });
    const clear = async () =>
      ({ question, seen: (await w.read(question)).seen, leg, how: "evidenced", reason: REASON }) as const;
    assert.equal(await w.refused("bo", clearHunch, await clear()), `hunch_unevidenced, leg ${leg}`);
    await means(w, document, 1, "Harbor Freight", firm);
    await w.done("bo", clearHunch, await clear());
    const after = await w.read(question);
    const { hunch, stated, by } = legOf(after, leg);
    assert.deepEqual([hunch, stated, by], [false, {}, { by: "member", member: "bo" }]);
    assert.deepEqual(
      after.withdrawn.map((one) => one.leg.hunch),
      [false],
      "the thing is cleared, in either role",
    );
    assert.deepEqual(
      after.cleared.map((one) => [one.leg.leg, one.leg.hunch, one.how]),
      [[leg, true, "evidenced"]],
    );
  },

  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  // canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
  "legs are grouped as a member asserts, and a set left as it was stays whoever's it is": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const one = await cited(w, question, { document, place: paragraph(0) });
    const two = await cited(w, question, { document, place: paragraph(1) });
    const against = await cited(w, question, { document, place: paragraph(2) }, { role: "cuts_against" });
    const set = (label: string, legs: readonly string[]) => ({ label, legs, statement: null, drafted: DRAFT });
    const group = async (grounds: ReturnType<typeof set>[], reason: string | null = null) => {
      const { seen } = await w.read(question);
      return { question, seen, grounds, reason };
    };
    for (const [grounds, code] of [
      [[set("a/b", [one])], "ground_label_refused, ground a/b"],
      [[set("a", [one]), set("a", [two])], "ground_label_refused, ground a"],
      [[set("a", [])], "ground_empty, ground a"],
      [[set("a", [one]), set("b", [one])], `leg_twice_grouped, leg ${one}`],
      [[set("a", [against])], `cutting_leg_in_ground, leg ${against}`],
      [[set("a", ["nothing"])], "leg_unknown, leg nothing"],
    ] as const)
      assert.equal(await w.refused("ann", groupLegs, await group([...grounds])), code);
    const first = await group([set("a", [one]), set("b", [two])]);
    const { seen } = await w.done("ann", groupLegs, first);
    const grouped = await w.read(question);
    assert.equal(grouped.seen, seen);
    assert.equal(await w.refused("bo", groupLegs, first), "question_moved");
    assert.equal(await w.refused("bo", groupLegs, await group([set("a", [one])])), "regrouping_unexplained");
    await w.done("bo", groupLegs, await group([set("a", [one]), set("c", [two])], REASON));
    const { live } = await w.read(question);
    assert.deepEqual(
      live.grounds.map(({ label, assertedBy }) => [label, assertedBy]),
      [
        ["a", "ann"],
        ["c", "bo"],
      ],
    );
    assert.deepEqual(
      live.legs.map(({ ground }) => ground),
      ["a", "c", null],
    );
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a leg the member may not see is no leg to them, and stays in the set they keep": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const secret = await w.document("Told in confidence.\n\nThe port was billed twice.", { limitedTo: [MINE] });
    const question = await asked(w, "Was the port billed once?");
    const one = await cited(w, question, { document, place: paragraph(0) });
    const rests = { document: secret, place: paragraph(1) };
    assert.equal(await w.refused("ann", citeLeg, citing(question, rests)), "target_limited");
    const hidden = await cited(w, question, rests, { limited: true });
    const alone = await cited(w, question, { document: secret, place: null }, { limited: true });
    const set = (label: string, legs: readonly string[]) => ({ label, legs, statement: null, drafted: DRAFT });
    const group = async (
      grounds: ReturnType<typeof set>[],
      reason: string | null = null,
      by: "ann" | "bo" = "ann",
    ) => ({
      question,
      seen: (await w.read(question, by)).seen,
      grounds,
      reason,
    });
    await w.done("ann", groupLegs, await group([set("a", [one, hidden]), set("b", [alone])]));

    const held = async () => (await w.read(question)).live;
    assert.equal(await w.refused("bo", withdrawLeg, { question, leg: hidden, reason: REASON }), "leg_unknown");
    assert.equal(
      await w.refused("bo", groupLegs, await group([set("a", [hidden])], REASON, "bo")),
      `leg_unknown, leg ${hidden}`,
    );
    await w.done("bo", groupLegs, await group([set("a", [one])], REASON, "bo"));
    assert.deepEqual(
      (await held()).legs.map(({ ground }) => ground),
      ["a", "a", null],
    );
    assert.deepEqual(
      (await held()).grounds.map(({ assertedBy }) => assertedBy),
      ["ann"],
    );

    // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
    const two = await cited(w, question, { document, place: paragraph(2) });
    await w.done("bo", groupLegs, await group([set("a", [two]), set("b", [one])], REASON, "bo"));
    assert.deepEqual(
      (await held()).legs.map(({ ground }) => ground),
      ["b", null, null, "a"],
      "nobody said that the leg bo was shown is enough without the other",
    );
  },
});
