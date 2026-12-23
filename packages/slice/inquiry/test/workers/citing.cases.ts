// Legs: what one may rest on, the letters it earns and states, taking it out and putting it back, hunches, sets of
// reasons, and the strength they come to.
import assert from "node:assert/strict";
import { recordShownGenuine } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, citing, DUES, id, inDocument, onQuestion, PARA, text, value, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const VOTE = "The Board approved the lease of pier one without a vote.";
const FEES = "The fee for the pier is 4,200 dollars a year.";

/** A question about a document of two paragraphs, which a leg on it is connected to by being of it. */
async function asked(w: World) {
  const document = await w.read(text(VOTE, FEES));
  await w.attest(document);
  await w.attest(document, PARA(0));
  const { question } = await w.open(LEASE, { about: [{ document }] });
  return { document, question };
}
const reason = "It bears on the claim.";
const strength = (w: World, question: string, who: "ann" | "bo" = "ann", asPublished = false) =>
  w.done(who, C.strengthOf, { question, version: null, asPublished });
const ground = (label: string, legs: readonly string[]) => ({ label, legs, statement: null, drafted: null });

export const Cases = casesObject({
  // canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
  // canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
  "a leg on a passage earns its document's capture letter, and a connection from what the question is about": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const leg = await w.cite(question, inDocument(document, PARA(0)));
    assert.deepEqual(
      [leg.capture.letter, leg.connection.letter, leg.testimony, leg.role, leg.wordsWider, leg.conditions],
      ["B", "A", false, "supports", false, []],
    );
    const { axes, structure, withheld, exploration } = await strength(w, question);
    assert.deepEqual([axes.capture.letter, axes.connection.letter, axes.testimony.state], ["B", "A", "unrated"]);
    assert.deepEqual([axes.capture.setBy, structure, withheld, exploration], [leg.leg, "not_stated", false, false]);
    const { items } = await w.done("cy", C.restingOn, { on: document, after: null, limit: 10 });
    assert.deepEqual(items, [{ question, version: null, leg: leg.leg, role: "supports", live: true }]);

    const about = await w.entity("office", "Port Board");
    await w.mention(document, "Port Board", PARA(0));
    const other = await w.open("What did the Port Board do?", { about: [{ entity: about }] });
    const there = await w.cite(other.question, inDocument(document, PARA(0)));
    const elsewhere = await w.cite(other.question, inDocument(document, PARA(1)));
    assert.deepEqual([there.connection.letter, there.through[0]?.by], ["C", "mention"]);
    assert.deepEqual([elsewhere.connection.letter, elsewhere.through[0]?.why], [null, "outside_the_passage"]);
  },
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  "read as published, an unnamed source's document counts alone, at its own letter, once it is shown genuine": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    await w.cite(question, inDocument(document, PARA(0)));
    const read = async (asPublished: boolean) => {
      const { capture } = (await strength(w, question, "bo", asPublished)).axes;
      return [capture.state, capture.letter, capture.sourceWithheld];
    };
    // The credit and the withholding a case's chain gives the leg, by whom the member who vouches lets themselves be told.
    const credited = async (level: "team" | "name") => {
      const [first] = (await w.shown(question)).basis.legs;
      const chain = value(
        await C.chainOf(w.inquiries, await w.as("ann"), {
          question,
          version: null,
          stands: new Map(),
          audience: "public",
          credits: [{ piece: first?.target, level }],
        } as unknown as C.ChainAsked),
      );
      return chain.facts.get(question)?.map((one) => [one.credit, one.sourceWithheld])[0];
    };
    assert.deepEqual(await read(true), ["unrated", null, false]);
    assert.deepEqual(
      [await credited("team"), await credited("name")],
      [
        ["team", "document"],
        ["name", "document"],
      ],
    );
    const shown = { by: "issuer", who: "the Port's clerk", how: "it sent the same letter" } as const;
    await w.done("ann", recordShownGenuine, { document, shown, reason: "I asked for it" });
    assert.deepEqual(await read(true), ["graded", "B", true]);
    assert.deepEqual(await read(false), ["graded", "B", false]);
    // What shows it genuine stands behind it, so it needs no word of a member who isn't named.
    assert.deepEqual(
      [await credited("team"), await credited("name")],
      [
        [null, "shown_genuine"],
        ["name", "shown_genuine"],
      ],
    );
    await w.done("ann", recordShownGenuine, { document, shown: null, reason: "It was another letter" });
    assert.deepEqual(await read(true), ["unrated", null, false]);
  },
  // canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
  // canon:sxt8qr — What a leg may rest on, and nothing else
  "what may not be a leg is refused, by what is wrong with it": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [DUES]);
    const code = (rests: Parameters<typeof citing>[1], given: object = {}, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.citeLeg, { ...citing(question, rests), ...given });
    const connection = {
      kind: "derived_connection",
      id: "a".repeat(64),
      relationship: "co_occurs",
      from: await w.entity("office", "Port Board"),
      to: await w.entity("office", "City Clerk"),
      method: "m/1",
      asOf: "2026-01-01",
    };
    assert.deepEqual(
      [
        await code(inDocument("INFO-none")),
        await code(inDocument(document, { kind: "nowhere", ref: "x" })),
        await code(inDocument(document, PARA(9))),
        await code({ target: { kind: "hypothesis" } }),
        await code({ target: { kind: "poem" } }),
        await code({ target: { kind: "inquiry" } }),
        await code({
          target: { kind: "published_case", case: "CASE-2026-0c0c0c0c0c0c0c0c", edition: 1, finding: question },
        }),
        await code({ target: { kind: "imported_finding", imported: "IMP-2026-0001", edition: 1, finding: "x" } }),
        await code({ target: { kind: "calculation", calculation: "CALC-2026-0001" } }),
        await code({ target: { kind: "standard", norm: "STD-2026-0001", portion: null } }),
        await code({ target: { kind: "occurrence", obligation: "DUT-2026-0001", occurrence: "2026-01-01" } }),
        await code({ target: connection }),
        await code(onQuestion("INQ-2026-0001")),
        await code(onQuestion(question)),
        await code(inDocument(secret), {}, "bo"),
        await code(inDocument(secret)),
        await code(inDocument(document), { note: "two\nlines" }),
      ],
      [
        "target_unknown",
        "place_malformed",
        "place_outside",
        "leg_never",
        "leg_kind_unknown",
        "leg_malformed",
        "target_unknown",
        "acceptance_absent",
        "target_unknown",
        "target_unknown",
        "target_unknown",
        "connection_underived",
        "target_unknown",
        "circle_found",
        "target_unknown",
        "target_limited",
        "text_malformed",
      ],
    );
    await w.cite(question, inDocument(secret), { limited: true });
    await w.cite(question, inDocument(document));
    assert.equal(await code(inDocument(document)), "leg_held");
  },
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:g7jjdn — Strength
  "a leg withheld from a member counts in the one answer, and is told of as withheld and no more": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const secret = await w.attest(await w.read(text("Told in confidence."), { letter: "C" }));
    await w.limit(secret, [DUES]);
    await w.cite(question, inDocument(document, PARA(0)));
    const hidden = await w.cite(question, inDocument(secret), { limited: true });
    const [ann, bo] = [await strength(w, question), await strength(w, question, "bo")];
    assert.deepEqual([ann.axes.capture.letter, ann.withheld], ["C", false]);
    assert.deepEqual([bo.axes.capture.letter, bo.withheld, bo.axes.capture.setBy], ["C", true, null]);
    assert.ok(!JSON.stringify(bo).includes(hidden.leg) && !JSON.stringify(bo).includes(secret));
    const shown = await w.shown(question, "bo");
    assert.deepEqual([shown.basis.legs.length, shown.basis.withheld], [1, true]);
    const { items } = await w.done("bo", C.questionHistory, { question, after: null, limit: 20 });
    assert.equal(items.filter((one) => one.did === "leg_cited").length, 1);
    assert.equal(await w.refused("bo", C.withdrawLeg, { question, leg: hidden.leg, reason }), "leg_unknown");
  },
  // canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
  "a member's letter is one the record earns or weaker, and a D on connection says how the thing bears": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.attest(await w.read(text(VOTE)));
    const { question } = await w.open(LEASE);
    const code = (stated: C.LettersStated, given: object = {}) =>
      w.refused("ann", C.citeLeg, { ...citing(question, inDocument(document)), stated, ...given });
    assert.equal(await code({ capture: "A", connection: null }), "letter_unearned");
    assert.equal(await code({ capture: null, connection: "C" }), "letter_unearned");
    assert.equal(await code({ capture: null, connection: "D" }), "bearing_unsaid");
    assert.equal(await code({ capture: null, connection: "D" }, { hunch: true, note: "x" }), "hunch_graded");
    const leg = await w.cite(question, inDocument(document), {
      stated: { capture: "C", connection: "D" },
      note: "It is the same pier.",
    });
    const { axes } = await strength(w, question);
    assert.deepEqual([axes.capture.letter, axes.connection.letter], ["C", "D"]);
    const change = {
      question,
      leg: leg.leg,
      was: leg.leg,
      role: "supports",
      stated: { capture: null, connection: null },
      hunch: false,
      note: null,
      drafted: null,
      reason,
    } as const;
    assert.equal(await w.refused("ann", C.changeLeg, { ...change, was: "other" }), "leg_moved");
  },
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a leg is taken out and put back with a reason, and its earlier life stays in the history": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const { leg } = await w.cite(question, inDocument(document));
    assert.equal(await w.refused("ann", C.withdrawLeg, { question, leg, reason: "" }), "text_malformed");
    await w.done("bo", C.withdrawLeg, { question, leg, reason });
    assert.equal(await w.refused("ann", C.withdrawLeg, { question, leg, reason }), "leg_unknown");
    const { items } = await w.done("ann", C.restingOn, { on: document, after: null, limit: 10 });
    assert.deepEqual(
      items.map((one) => one.live),
      [false],
    );
    await w.done("ann", C.restoreLeg, { question, leg, role: "supports", limited: false, reason });
    assert.equal(
      await w.refused("ann", C.restoreLeg, { question, leg, role: "supports", limited: false, reason }),
      "leg_unknown",
    );
    const history = await w.done("cy", C.questionHistory, { question, after: null, limit: 3 });
    assert.deepEqual(
      history.items.map(({ did, by }) => [did, by]),
      [
        ["leg_restored", actor("ann")],
        ["leg_withdrawn", actor("bo")],
        ["leg_cited", actor("ann")],
      ],
    );
  },

  // canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
  // canon:crekvg — Clearing a hunch means the case still holds without it
  // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
  "a hunch counts for nothing, is listed until it is cleared, and is cleared only where the claim holds or it is shown":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.attest(await w.read(text(VOTE)));
      const { question } = await w.open(LEASE);
      const { leg, hunch } = await w.cite(question, inDocument(document), { hunch: true, note: "A guess." });
      assert.equal(hunch, true);
      const { axes, hunches } = await strength(w, question);
      assert.deepEqual([axes.capture.state, hunches], ["unrated", 1]);
      const parent = await w.open("Is the lease void?");
      await w.cite(parent.question, onQuestion(question));
      const owed = await w.done("bo", C.hunchesToClear, { question: parent.question, version: null });
      assert.deepEqual([owed.hunches.map((one) => [one.question, one.leg]), owed.whole], [[[question, leg]], true]);
      const clear = async (how: C.HunchCleared, seen?: string) =>
        w.refused("ann", C.clearHunch, { question, leg, how, seen: seen ?? (await w.seen(question)), reason });
      assert.equal(await clear("evidenced", "old"), "question_moved");
      assert.equal(await clear("evidenced"), "hunch_unevidenced");
      assert.equal(await clear("holds_without"), "needs_the_hunch");
      const change = {
        question,
        leg,
        was: "",
        role: "supports",
        stated: { capture: null, connection: null },
        hunch: false,
        note: null,
        drafted: null,
        reason,
      } as const;
      const [shown] = (await w.shown(question)).basis.legs;
      assert.equal(await w.refused("ann", C.changeLeg, { ...change, was: shown?.at ?? "" }), "hunch_uncleared");
      await w.done("ann", C.tieSubjects, { question, tie: [{ document }], untie: [], reason: null, acknowledged: [] });
      assert.equal(await clear("evidenced"), "accepted");
      assert.equal(await clear("evidenced"), "not_a_hunch");
      const after = await w.shown(question);
      assert.deepEqual([after.hunches, after.hunchesCleared.map((one) => one.how)], [[], ["evidenced"]]);
    },

  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  // canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
  "sets of reasons are a member's word, and the strongest of them is the answer": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const weak = await w.attest(await w.read(text(FEES), { letter: "C" }));
    const one = await w.cite(question, inDocument(document));
    const two = await w.cite(question, inDocument(weak));
    const against = await w.cite(question, inDocument(document, PARA(1)), { role: "cuts_against" });
    const group = async (grounds: readonly C.GroundAsked[], why: string | null = null, seen?: string) =>
      w.ask("ann", C.groupLegs, { question, seen: seen ?? (await w.seen(question)), grounds, reason: why });
    const code = async (...given: Parameters<typeof group>) => {
      const answer = await group(...given);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.equal((await strength(w, question)).axes.capture.letter, "C");
    const tried = { question, version: null, without: [two.leg], grounds: null };
    const without = await w.done("ann", C.whatIf, tried);
    assert.deepEqual([without.axes.capture.letter, without.exploration], ["B", true]);
    const other = { ...tried, without: [], grounds: [{ label: "a", legs: [one.leg] }] };
    assert.equal(await w.refused("ann", C.whatIf, other), "structure_unstated");
    assert.equal(await w.refused("ann", C.whatIf, { ...tried, without: ["none"] }), "leg_unknown");
    const both = [ground("minutes", [one.leg]), ground("fees", [two.leg])];
    assert.deepEqual(
      [
        await code(both, null, "old"),
        await code([ground("a", ["none"])]),
        await code([ground("a", [one.leg]), ground("b", [one.leg])]),
        await code([ground("a", [against.leg])]),
        await code([ground("", [one.leg])]),
        await code([ground("a", [])]),
      ],
      [
        "question_moved",
        "leg_unknown",
        "leg_twice_grouped",
        "cutting_leg_in_ground",
        "ground_label_refused",
        "ground_empty",
      ],
    );
    assert.equal(await code(both), "accepted");
    const now = await strength(w, question);
    assert.deepEqual([now.axes.capture.letter, now.structure, now.axes.capture.needed], ["B", "stated", null]);
    assert.deepEqual(
      now.axes.capture.grounds.map((g) => [g.label, g.reading.letter]),
      [
        ["minutes", "B"],
        ["fees", "C"],
      ],
    );
    assert.equal(await code([ground("minutes", [one.leg])]), "regrouping_unexplained");
    assert.equal(await code([ground("minutes", [one.leg])], "The fees prove nothing."), "accepted");
    assert.equal((await w.done("ann", C.whatIf, other)).axes.capture.letter, "C");
    assert.equal(await w.refused("ann", C.withdrawLeg, { question, leg: one.leg, reason }), "ground_left_empty");
  },
  // canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  "a leg on a question takes its strength from it, and no question comes to rest on itself": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    await w.cite(question, inDocument(document));
    const above = await w.open("Is the lease void?");
    const top = await w.open("Must the pier be given back?");
    const leg = await w.cite(above.question, onQuestion(question), {
      stated: { capture: null, connection: "D" },
      note: "One follows the other.",
    });
    await w.cite(top.question, onQuestion(above.question));
    assert.equal(leg.inherits?.strength.capture.state, "graded");
    const { axes } = await strength(w, above.question);
    assert.equal(axes.capture.letter, "B");
    const answer = await w.ask("ann", C.citeLeg, citing(question, onQuestion(top.question)));
    assert.equal(answer.ok ? null : answer.code, "circle_found");
    assert.ok(!answer.ok && answer.items?.includes(id(above.question)));
  },

  // canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
  "a letter stated counts beside what the record earns there, and for nothing once it earns none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.attest(await w.read(text(VOTE)));
    const board = await w.entity("office", "Port Board");
    await w.mention(document, "Port Board", PARA(0));
    const { question } = await w.open(LEASE, { about: [{ entity: board }] });
    await w.cite(question, inDocument(document), { stated: { capture: null, connection: "C" } });
    assert.equal((await strength(w, question)).axes.connection.letter, "C");
    const untie = { question, tie: [], untie: [{ entity: board }], reason: null, acknowledged: [] };
    await w.done("ann", C.tieSubjects, untie);
    const [leg] = (await w.shown(question)).basis.legs;
    assert.deepEqual([leg?.stated.connection, leg?.connection], ["C", { state: "none", letter: null, bounds: [] }]);
    assert.equal((await strength(w, question)).axes.connection.state, "unrated");
  },
  // canon:343836 — A write over a stale base is never silently applied
  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  "a leg changed or narrowed while another member groups the legs stays in the set they put it in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(text(VOTE, FEES));
    let met = 0;
    for (const act of ["change", "narrow"] as const)
      for (const ticks of [5, 10, 20, 40]) {
        const { question } = await w.open(LEASE);
        const one = await w.cite(question, inDocument(document));
        const group = async (label: string) => ({
          question,
          seen: await w.seen(question),
          grounds: [ground(label, [one.leg])],
          reason,
        });
        await w.done("bo", C.groupLegs, await group("a"));
        const again = await group("b");
        const grouping = w.refused("bo", C.groupLegs, again);
        for (let i = 0; i < ticks; i += 1) await Promise.resolve();
        const stated = { capture: null, connection: null };
        const changed = { question, leg: one.leg, was: one.at, role: "supports" as const, stated, hunch: false };
        const code =
          act === "change"
            ? await w.refused("ann", C.changeLeg, { ...changed, note: "A note.", drafted: null, reason })
            : await w.refused("ann", C.narrowLeg, { question, leg: one.leg, where: { in: "live" }, place: PARA(0) });
        const grouped = await grouping;
        const { basis } = await w.shown(question);
        const { items } = await w.done("ann", C.questionHistory, { question, after: null, limit: 2 });
        if (items[1]?.did === "legs_grouped" && grouped === "accepted" && code === "accepted") {
          met += 1;
          assert.deepEqual([basis.legs[0]?.ground, basis.grounds.map((g) => g.label)], ["b", ["b"]]);
        }
      }
    assert.ok(met > 0, "no act was met by another");
  },
  "a set of reasons may have the name of what every object has": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    const one = await w.cite(question, inDocument(document, PARA(0)));
    const two = await w.cite(question, inDocument(document, PARA(1)));
    const grounds = [ground("constructor", [one.leg]), ground("__proto__", [two.leg])];
    const group = async () => w.done("ann", C.groupLegs, { question, seen: await w.seen(question), grounds, reason });
    await group();
    await group();
    assert.deepEqual(
      (await w.shown(question)).basis.grounds.map((g) => [g.label, g.drafted]),
      [
        ["constructor", null],
        ["__proto__", null],
      ],
    );
    assert.equal(await w.refused("ann", C.readVersion, { question, version: "constructor" }), "version_unknown");
    await w.version(question, "constructor", { grounds, claim: "x" });
    assert.equal((await w.done("ann", C.readVersion, { question, version: "constructor" })).claim, "x");
  },
});
