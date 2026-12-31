// A candidate taken up as a question, explored, and concluded with what the conflict turned out to be; and the respects
// recommended for one.
import assert from "node:assert/strict";
import { changeLeg, concludeQuestion, divideQuestion } from "@civicsmith/slice-citing";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import * as L from "@civicsmith/slice-contradiction";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { resolutionsFor } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asked, DIFFERS, DUES, MINE, SECOND, sideTold, TAKING, TIPS, text, type World, world } from "./support.ts";

const EXPLORING = { drafted: null, project: null, about: [], acknowledged: [] } as const;
const SAID = { a: "as the city says", b: "as the firm says" } as const;
/** A lead between two passages, taken up as a question. */
async function takenUp(w: World, first = "The office paid 40,000 dollars.", second = "It paid 90,000 dollars.") {
  const one = await w.passage(await w.read(`${first}\n`));
  const other = await w.passage(await w.read(`${second}\n`));
  const candidate = await w.flag(one, other);
  const question = await w.takeUp(candidate);
  return { one, other, candidate, question };
}

export const Cases = casesObject({
  // canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
  // canon:76shbk — A contradiction in the world is one inquiry whose conclusion is the discrepancy
  "a candidate taken up is a question with both sides its legs, which this package alone concludes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { candidate, question } = await takenUp(w);
    const shown = await w.shown(candidate, "dee");
    assert.deepEqual([shown.state, shown.takenUp?.question, shown.takenUp?.by], ["taken_up", question, "ann"]);
    const { basis, seen } = await w.done("ann", readQuestion, { question });
    assert.deepEqual(
      basis.legs.map((leg) => [leg.role, leg.note]),
      [
        ["supports", null],
        ["cuts_against", null],
      ],
    );
    const read = await w.done("ann", C.contradictionQuestion, { question });
    assert.deepEqual([read.legs.a, read.legs.b], [basis.legs[0]?.leg, basis.legs[1]?.leg]);
    assert.deepEqual(
      read.respects.map((one) => one.respect),
      C.RESPECTS.assertions,
    );
    assert.equal((await C.contradictionOf(w.acts, await w.as("ann"), question))?.candidate, candidate);
    // Taken up again, by anybody, it is that question.
    const again = await w.done("bo", C.takeUpCandidate, { ...TAKING, candidate });
    assert.deepEqual(again, { question, already: true });
    for (const [op, args] of [
      [C.dismissLead, { candidate, as: "same_fact", words: null }],
      [C.sayOneIsWrong, { candidate, wrong: "a", reason: "It is." }],
    ] as const) {
      const refused = await w.ask("ann", op as typeof C.dismissLead, args as never);
      assert.deepEqual(refused.ok ? null : [refused.code, refused.items], ["candidate_taken_up", [question]]);
    }
    assert.equal(await w.refused("ann", C.reopenCandidate, { candidate, reason: "No." }), "nothing_to_reopen");
    await w.version(question, "plain", "Both were paid.");
    const now = await w.done("ann", readQuestion, { question });
    assert.notEqual(now.seen, seen);
    const args = {
      question,
      seen: now.seen,
      version: "plain",
      falsifier: { none: true },
      drafted: null,
      againstOffice: { against: false },
    } as const;
    assert.equal(await w.refused("ann", concludeQuestion, args), "concluded_elsewhere");
  },

  // canon:sxt8qr — What a leg may rest on, and nothing else
  "an amount is cited by the passage it was read from": async (state, env) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const report = await w.read(text("It paid 90,000 dollars.", "In May."));
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const question = await w.takeUp(await w.flag(one.side, { amount: await w.paid(report, "$90,000", town, firm) }));
    const { basis } = await w.done("ann", readQuestion, { question });
    const { passage } = await w.passage(report, 0);
    assert.deepEqual(
      basis.legs.map((leg) => leg.target).filter((target) => target.kind === "content"),
      [{ kind: "content", ...passage }],
    );
  },

  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  "each kind a conflict turns out to be marks its sides as it says, and goes with the conclusion": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other, candidate, question } = await takenUp(w);
    const sides = await w.shown(candidate);
    const [a, b] = [asked(sides.a), asked(sides.b)];
    const marks = async () => [
      (await w.marks(a)).map((mark) => mark.mark),
      (await w.marks(b)).map((mark) => mark.mark),
    ];
    let n = 0;
    const turns = async (turnedOut: C.TurnedOut) => {
      n += 1;
      const done = await w.done("ann", C.concludeCandidate, await w.conclude(question, turnedOut, "ann", `v${n}`));
      assert.equal(done.candidate, candidate);
      await w.settle();
      const shown = await w.shown(candidate);
      const found = [shown.state, shown.resolved?.kind, shown.resolved?.question, await marks()];
      const { seen } = await w.done("ann", readQuestion, { question });
      await w.done("ann", reopenQuestion, { question, seen, reason: "Look again.", acknowledged: [] });
      await w.settle();
      assert.equal((await w.shown(candidate)).state, "taken_up");
      assert.deepEqual(await marks(), [[], []]);
      return found;
    };
    const resolved = (kind: string, of: readonly (readonly string[])[]) => ["resolved", kind, question, of];
    assert.deepEqual(
      await turns({ kind: "two_opinions", said: SAID }),
      resolved("two_opinions", [["qualified"], ["qualified"]]),
    );
    assert.deepEqual(
      await turns({ kind: "corrected", wrong: "b", reason: "Misread.", error: "misread" }),
      resolved("corrected", [[], ["stale"]]),
    );
    assert.deepEqual(await turns({ kind: "reversal" }), resolved("reversal", [[], []]));
    assert.deepEqual(
      await turns({ kind: "obligation_against_act", obligation: "a" }),
      resolved("obligation_against_act", [[], []]),
    );
    assert.deepEqual(
      await turns({ kind: "conflict_of_norms", reconciledBy: null }),
      resolved("conflict_of_norms", [[], []]),
    );
    assert.deepEqual(
      await turns({ kind: "irreconcilable" }),
      resolved("irreconcilable", [["held_irreconcilable"], ["held_irreconcilable"]]),
    );
    assert.ok(one.passage.document !== other.passage.document);
  },

  // canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  "a difference a leg shows resolves the conflict, and one that none shows leaves it explained, its question concluded":
    async (state, env) => {
      const w = await world(state, env);
      const { candidate, question } = await takenUp(w);
      const explore = { ...EXPLORING, question, respect: "time_or_occasion", words: "Were these two years?" } as const;
      const { question: child, already } = await w.done("bo", C.exploreRespect, explore);
      assert.equal(already, false);
      assert.deepEqual(await w.done("cy", C.exploreRespect, explore), { question: child, already: true });
      assert.equal(await w.refused("ann", C.exploreRespect, { ...explore, respect: "weighing" }), "respect_unknown");
      assert.equal(await w.refused("ann", C.exploreRespect, { ...explore, question: child }), "not_a_contradiction");
      assert.equal(
        await w.refused("ann", C.exploreRespect, { ...explore, respect: "scope", words: "Two\nlines" }),
        "text_malformed",
      );
      const evidence = await w.read("The ledger closes a year on 30 June.\n");
      await w.cite(child, { document: evidence, place: null });
      await w.version(child, "years", "They were two years.");
      const { seen } = await w.done("ann", readQuestion, { question: child });
      const concluding = {
        question: child,
        seen,
        version: "years",
        falsifier: { none: true },
        drafted: null,
        againstOffice: { against: false },
      } as const;
      await w.done("ann", concludeQuestion, concluding);
      const leg = await w.cite(question, { target: { kind: "inquiry", inquiry: child } });

      const respects = (shownBy: readonly string[]) =>
        [{ respect: "time_or_occasion", accepted: null, shownBy }] as const;
      const differ = (shownBy: readonly string[]) =>
        ({ kind: "differ", respects: respects(shownBy), said: SAID, wrongSubject: [] }) as const;
      const { legs } = await w.done("ann", C.contradictionQuestion, { question });
      // A leg that rests on the same as a side is that side again.
      const { basis } = await w.done("ann", readQuestion, { question });
      const side = basis.legs.find((each) => each.leg === legs.a)?.target;
      const again = await w.cite(question, { target: side } as never, { role: "cuts_against" });
      const args = await w.conclude(question, differ([]));
      const scope = (shownBy: readonly string[]) =>
        ({ ...differ([]), respects: [{ respect: "scope", accepted: null, shownBy }] }) as const;
      for (const [leg, turnedOut] of [
        [legs.a, scope([legs.a])],
        [again, scope([again])],
        ["0".repeat(64), differ(["0".repeat(64)])],
      ] as const) {
        const answer = await w.ask("ann", C.concludeCandidate, { ...args, turnedOut });
        const told = answer.ok ? null : [answer.code, answer.facts];
        assert.deepEqual(told, ["leg_shows_nothing", [{ name: "leg", value: leg }]]);
      }
      await w.done("ann", C.concludeCandidate, args);
      const explained = await w.shown(candidate);
      assert.deepEqual([explained.state, explained.resolved, explained.difference?.shown], ["explained", null, false]);
      assert.equal((await w.done("ann", readQuestion, { question })).state, "concluded");
      assert.equal(await w.refused("ann", C.concludeCandidate, args), "question_moved");
      const now = await w.done("ann", readQuestion, { question });
      assert.equal(await w.refused("ann", C.concludeCandidate, { ...args, seen: now.seen }), "conclusion_stands");

      await w.done("ann", reopenQuestion, { question, seen: now.seen, reason: "It can be shown.", acknowledged: [] });
      const undone = await w.done("ann", C.contradictionQuestion, { question });
      assert.deepEqual(
        undone.respects.flatMap(({ respect, said }) => (said === null ? [] : [[respect, said.shown, said.by]])),
        [["time_or_occasion", false, "ann"]],
      );
      await w.done("ann", C.concludeCandidate, await w.conclude(question, differ([leg]), "ann", "shown"));
      const shown = await w.shown(candidate);
      assert.equal(shown.state, "resolved");
      assert.deepEqual(shown.difference?.respects[0]?.shownBy, [{ question: child }]);
      const read = await w.done("ann", C.contradictionQuestion, { question });
      const looked = read.respects.find((each) => each.respect === "time_or_occasion");
      const { words } = explore;
      assert.deepEqual(looked?.explored, [
        { question: child, state: "concluded", words, claim: "They were two years." },
      ]);
      assert.deepEqual([looked?.said?.shown, looked?.said?.by], [true, "ann"]);
      // What showed it no longer stands: it is only explained again.
      const { seen: before } = await w.done("ann", readQuestion, { question: child });
      await w.done("ann", reopenQuestion, { question: child, seen: before, reason: "It is unsure.", acknowledged: [] });
      assert.equal((await w.shown(candidate)).state, "explained");
    },

  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  // canon:n8e337 — Two readings that disagree are answered with why
  "that one figure is preliminary and the other final is shown by the very passages, and neither side is wrong": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, candidate, question } = await takenUp(w, "Preliminary: 1,204 dollars.", "Final: 1,240 dollars.");
    const { legs } = await w.done("ann", C.contradictionQuestion, { question });
    const respects = [{ respect: "standing", accepted: null, shownBy: [legs.a, legs.b] }] as const;
    const turnedOut = { kind: "differ", respects, said: SAID, wrongSubject: [] } as const;
    await w.done("ann", C.concludeCandidate, await w.conclude(question, turnedOut));
    const shown = await w.shown(candidate);
    assert.deepEqual([shown.state, shown.resolved?.kind], ["resolved", "differ"]);
    assert.deepEqual(
      (await w.marks(one)).map((mark) => mark.mark),
      ["qualified"],
    );
  },

  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  // canon:537qee — Obligation against act is routed to the determination
  // canon:5h32xe — A conflict of norms is explored by the canons that reconcile rules
  "a kind the two sides cannot be is refused, and what is not concluded writes nothing": async (state, env) => {
    const w = await world(state, env);
    const rule = await w.law(await w.read(text("Every lease of a pier is put to a vote.")));
    const minutes = await w.read(text("The board let the pier without a vote."));
    const candidate = await w.flag(rule, await w.passage(minutes));
    const question = await w.takeUp(candidate);
    const { a } = await w.shown(candidate);
    const [ofRule, ofAct] = "rule" in a.side ? (["a", "b"] as const) : (["b", "a"] as const);
    const args = await w.conclude(question, { kind: "reversal" });
    const refused = (turnedOut: C.TurnedOut) => w.refused("ann", C.concludeCandidate, { ...args, turnedOut });
    assert.equal(await refused({ kind: "reversal" }), "kind_unfit");
    assert.equal(await refused({ kind: "two_opinions", said: SAID }), "kind_unfit");
    assert.equal(await refused({ kind: "obligation_against_act", obligation: ofAct }), "kind_unfit");
    const differ = { kind: "differ", respects: [], said: SAID, wrongSubject: [] } as const;
    assert.equal(await refused({ ...differ, wrongSubject: ["a"] }), "kind_unfit");
    assert.equal(await refused(differ), "respect_unknown");
    const corrected = { kind: "corrected", wrong: "a", reason: " ", error: "misread" } as const;
    assert.equal(await refused(corrected), "text_malformed");
    // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
    const accusing = "The board broke the law.";
    assert.match(await refused({ ...corrected, reason: accusing }), /^words_accuse/);
    const good = { ...args, turnedOut: { kind: "obligation_against_act", obligation: ofRule } } as const;
    assert.equal(await w.refused("ann", C.concludeCandidate, { ...good, seen: "earlier" }), "question_moved");
    assert.equal(await w.refused("ann", C.concludeCandidate, { ...good, version: "none" }), "version_unknown");
    assert.equal(
      await w.refused("ann", C.concludeCandidate, { ...good, falsifier: { stated: "" } }),
      "falsifier_unaccounted",
    );
    const plain = await w.open("Another question?");
    assert.equal(await w.refused("ann", C.concludeCandidate, { ...good, question: plain }), "not_a_contradiction");
    assert.equal(await w.refused("ann", C.contradictionQuestion, { question: plain }), "not_a_contradiction");
    assert.equal(await C.contradictionOf(w.acts, await w.as("ann"), plain), null);
    assert.equal((await w.shown(candidate)).state, "taken_up");
    await w.done("ann", C.concludeCandidate, { ...good, acknowledged: [], limited: true });
    const { resolved } = await w.shown(candidate);
    assert.equal(resolved?.kind === "obligation_against_act" && resolved.obligation, ofRule);
  },

  // canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
  // canon:bs97ph — A conclusion requires a claim and at least one leg
  "a conclusion that inquiry would refuse is refused by the same code, and resolves nothing": async (state, env) => {
    const w = await world(state, env);
    const { candidate, question } = await takenUp(w);
    const args = await w.conclude(question, { kind: "irreconcilable" });
    const refused = (given: object, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.concludeCandidate, { ...args, ...given });
    assert.equal(await refused({}, "bo"), "version_not_accepted");
    assert.equal(await refused({ falsifier: { stated: "One ledger\nor another." } }), "falsifier_malformed");
    const seen = async () => (await w.done("ann", readQuestion, { question })).seen;
    await w.version(question, "silent", null);
    assert.equal(await refused({ version: "silent", seen: await seen() }), "claim_missing");
    const [side] = (await w.done("ann", readQuestion, { question })).basis.legs;
    if (side === undefined) assert.fail("no leg");
    const { leg, at: was, role } = side;
    // A leg isn't changed twice within the second that it carries.
    w.clock.advance(SECOND);
    const change = { question, leg, was, role, stated: { capture: null, connection: null }, note: "A guess." };
    await w.done("ann", changeLeg, { ...change, hunch: true, drafted: null, reason: "It may be another ledger." });
    assert.equal(await refused({ seen: await seen() }), "hunch_uncleared");
    const { observation } = await w.done("ann", recordObservation, {
      words: "I saw both ledgers.",
      observedAt: "2026-05-01",
      where: null,
      basis: "I read both.",
      relays: null,
      project: null,
      draft: null,
    });
    await w.cite(question, { document: observation, place: null });
    await w.version(question, "seen", "Both were paid, as I saw.");
    await w.done("ann", withdrawObservation, { observation, reason: "I am not sure." });
    assert.equal(await refused({ version: "seen", seen: await seen() }), "observation_withdrawn");
    await w.done("ann", setQuestionAside, { question, seen: await seen(), to: "deferred", reason: "Not now." });
    assert.equal(await refused({ seen: await seen() }), "question_aside");
    assert.equal((await w.shown(candidate)).state, "open");

    const next = await w.takeUp(candidate);
    const { basis, seen: now } = await w.done("ann", readQuestion, { question: next });
    const parts = basis.legs.map(({ leg }, n) => ({
      question: `What did it pay, by the ledger numbered ${n + 1}?`,
      drafted: null,
      about: [],
      legs: [leg],
    }));
    const dividing = { question: next, seen: now, reason: "It is two.", parts, acknowledged: [] };
    await w.done("ann", divideQuestion, dividing as never);
    const moved = await w.done("ann", readQuestion, { question: next });
    assert.equal(await refused({ question: next, seen: moved.seen }), "question_divided");
    assert.equal((await w.shown(candidate)).state, "open");
  },

  // canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
  "a document found to be of another subject has its resolution reported, as the member's": async (state, env) => {
    const w = await world(state, env);
    await w.entity("office", "HARBOR-7");
    const documents = [await w.read("It paid 40,000 dollars.\n"), await w.read("It paid 90,000 dollars.\n")] as const;
    const question = await w.open("What was paid?");
    for (const [i, document] of documents.entries()) {
      await w.names(document, "it", "HARBOR-7");
      await w.cite(question, { document, place: null });
      await w.dated(document, question, `2026-0${i + 1}-01`);
    }
    await w.settle();
    const { pairs } = await w.done("ann", C.pairsToCompare, { keys: ["same_entity"], about: null });
    const [pair] = pairs as readonly C.Pair[];
    if (pair === undefined) assert.fail("no pair");
    const proposal = {
      pair: { key: pair.key, a: asked(pair.a), b: asked(pair.b) },
      label: "world",
      quoted: { a: "It paid", b: "It paid" },
      reason: "Two figures for one office.",
    } as const;
    const { candidate } = await w.done("ann", C.proposeJudgment, { request: null, proposal });
    if (candidate === null) assert.fail("not told");
    const taken = await w.takeUp(candidate);
    const respects = [{ respect: "subject", accepted: null, shownBy: [] }] as const;
    const turnedOut = { kind: "differ", respects, said: SAID, wrongSubject: ["b"] } as const;
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const claim = "https://db.example.com/?q=jane doe names another office.";
    await w.done("bo", C.concludeCandidate, await w.conclude(taken, turnedOut, "bo", "as found", claim));
    const disputed = async (side: L.SideShown) =>
      (await w.done("ann", resolutionsFor, { document: String(side.document?.id) })).map((one) =>
        "entity" in one && one.disputed !== null ? [one.disputed.by, one.disputed.reason] : null,
      );
    const reason = `The conclusion of the question ${taken} says why.`;
    assert.deepEqual([await disputed(pair.a), await disputed(pair.b)], [[null], [["bo", reason]]]);
  },

  // canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  "a question set aside gives the conflict back, and taken up again it is another question": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const question = await w.takeUp(candidate);
    assert.deepEqual(await w.marks(one.side), [{ candidate, mark: "in_tension" }]);
    const { seen } = await w.done("ann", readQuestion, { question });
    await w.done("ann", setQuestionAside, { question, seen, to: "dismissed", reason: "Not now." });
    await w.settle();
    const back = await w.shown(candidate);
    assert.deepEqual([back.state, back.weight, back.takenUp], ["open", "duty", null]);
    const next = await w.done("bo", C.takeUpCandidate, { ...TAKING, candidate });
    assert.equal(next.already, false);
    assert.notEqual(next.question, question);
  },

  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  "a question reopened after the conflict was taken up again still concludes, and decides once the later one gives way":
    async (state, env) => {
      const w = await world(state, env);
      const { candidate, question } = await takenUp(w);
      const seen = async (of: string) => (await w.done("ann", readQuestion, { question: of })).seen;
      const aside = async (of: string) =>
        w.done("ann", setQuestionAside, { question: of, seen: await seen(of), to: "deferred", reason: "Not now." });
      await aside(question);
      const next = await w.takeUp(candidate);
      const again = { question, seen: await seen(question), reason: "Look again.", acknowledged: [] };
      await w.done("ann", reopenQuestion, again);
      const args = await w.conclude(question, { kind: "irreconcilable" });
      assert.equal((await w.done("ann", C.concludeCandidate, args)).candidate, candidate);
      const later = await w.shown(candidate);
      assert.deepEqual([later.state, later.takenUp?.question], ["taken_up", next]);
      await aside(next);
      const { state: stands, resolved } = await w.shown(candidate);
      assert.deepEqual([stands, resolved?.kind, resolved?.question], ["resolved", "irreconcilable", question]);
    },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a respect is explored for one question after another whose exploring was the last was purged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [first, second] = [await takenUp(w), await takenUp(w, "It paid 10 dollars.", "It paid 20 dollars.")];
    const explore = (question: string) =>
      w.done("ann", C.exploreRespect, { ...EXPLORING, question, respect: "scope", words: "Were these two offices?" });
    await explore(first.question);
    await w.cleared({ form: "bundle", bundle: first.question as never });
    const { question: child } = await explore(second.question);
    const { respects } = await w.done("ann", C.contradictionQuestion, { question: second.question });
    assert.deepEqual(
      respects.flatMap(({ explored }) => explored.map((each) => each.question)),
      [child],
    );
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  // canon:sxt8qr — What a leg may rest on, and nothing else
  "a taking up is refused by its own code, and in a private matter it is nobody else's to know": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const person = await w.entity("person", "Ida Marsh");
    const refused = (given: object, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.takeUpCandidate, { ...TAKING, candidate, ...given });
    assert.equal(await refused({ words: "" }), "text_malformed");
    assert.equal(await refused({ about: [{ entity: person }] }), "person_unacknowledged");
    assert.equal(await refused({ about: [{ entity: "ENT-2026-aaaaaaaaaaaaaaaa" }] }), "subject_unknown");
    assert.equal(await refused({ project: DUES }, "bo"), "project_absent");
    assert.equal(await refused({ project: MINE }, "bo"), "project_absent");
    w.here.positions.set(`${TIPS} bo`, "uninvited");
    assert.equal(await refused({ project: TIPS }, "bo"), "not_a_participant");
    w.here.positions.set(`${TIPS} bo`, "invited");
    assert.equal(await refused({ project: TIPS }, "bo"), "not_joined");
    const report = await w.read("It paid 90,000 dollars.\n");
    const kept = await w.passage(report);
    const lead = await w.flag(one.side, kept);
    await w.limit(report, [TIPS]);
    const answer = await w.ask("ann", C.takeUpCandidate, { ...TAKING, candidate: lead });
    assert.equal(answer.ok ? "accepted" : answer.code, "side_uncitable");
    const sides = await w.shown(lead);
    const limited = "passage" in sides.a.side ? "a" : "b";
    const named = answer.ok ? [] : (answer.facts ?? []).filter(({ name }) => name === "side");
    assert.deepEqual(named, [sideTold(limited)]);
    await w.takeUp(lead, { limited: true });

    const mine = await w.takeUp(candidate, { project: MINE });
    assert.equal((await w.shown(candidate)).takenUp?.question, mine);
    const seen = await w.shown(candidate, "bo");
    assert.deepEqual([seen.state, seen.takenUp], ["open", null]);
    assert.deepEqual(
      (await w.history(candidate, "bo")).map((act) => act.did),
      ["raised"],
    );
    const second = await w.done("bo", C.takeUpCandidate, { ...TAKING, candidate });
    assert.deepEqual([second.already, second.question === mine], [false, false]);
  },

  // canon:74bbh4 — The machine recommends only which coordinates may differ
  // canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
  // canon:zhqat8 — The rate at which recommendations are accepted is reported per kind, with counts
  "a respect recommended is a member's to take or to set aside, and what became of each is counted": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const { request } = await w.done("ann", C.askForRespects, { candidate });
    assert.deepEqual(w.requests.at(-1)?.ask, { candidate });
    const why = "One speaks of March and the other of May.";
    const recommend = (respects: readonly L.Respect[], reason = why) => ({
      request: request as never,
      proposal: { candidate, respects: respects.map((respect) => ({ respect, reason })) },
    });
    // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
    C.registerMeasured(w.acts, () => ({ work: "recommendation", named: { count: 9, of: 9 } }));
    assert.equal(await w.refused("run", C.recommendRespects, recommend(["scope"])), "judge_untested");
    assert.equal(await w.refused("bo", C.recommendRespects, recommend([])), "respect_unknown");
    assert.equal(await w.refused("bo", C.recommendRespects, recommend(["standard"])), "respect_unknown");
    assert.equal(await w.refused("bo", C.recommendRespects, recommend(["scope"], " ")), "text_malformed");
    const { proposal } = await w.done("bo", C.recommendRespects, recommend(["time_or_occasion", "scope"]));
    const same = await w.done("cy", C.recommendRespects, recommend(["scope", "time_or_occasion"]));
    assert.equal(same.proposal, proposal);
    const aside = await w.done("cy", C.recommendRespects, recommend(["meaning"]));
    const open = async () =>
      (await w.done("ann", C.openRecommendations, { request, after: null, limit: 50 })).map((held) => held.id);
    assert.deepEqual(await open(), [proposal, aside.proposal]);
    assert.deepEqual(
      (await w.shown(candidate)).recommended.map((held) => held.respects.map((each) => each.reason)),
      [[why, why], [why]],
    );
    const setting = { proposal: aside.proposal as never, reason: "No word is used twice." };
    const twoLines = { ...setting, reason: "No word\nis used twice." };
    assert.equal(await w.refused("ann", C.setAsideRecommendation, twoLines), "text_malformed");
    assert.equal((await w.done("ann", C.setAsideRecommendation, setting)).by, "ann");
    assert.equal(await w.refused("ann", C.setAsideRecommendation, setting), "recommendation_unknown");
    // Set aside, it stands apart, whether or not its candidate is decided, and a respect may still be taken from it.
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    const apart = async (about: readonly string[] | null = null) =>
      (await w.done("dee", C.openRecommendations, { request, after: null, limit: 50, aside: true, about })).map(
        (held) => [held.id, held.aside?.by, held.aside?.reason, held.taken?.by],
      );
    const kept = [aside.proposal, "ann", setting.reason];
    assert.deepEqual([await apart(), await apart(["PROJ-1"])], [[[...kept, undefined]], []]);
    const taking = { respect: "time_or_occasion", accepted: proposal, shownBy: [] } as const;
    assert.equal(
      await w.refused("ann", C.sayHowTheyDiffer, {
        ...DIFFERS,
        candidate,
        respects: [{ ...taking, respect: "meaning" }],
      }),
      "recommendation_unknown",
    );
    // A member who takes every respect from a recommendation needs no words of their own.
    const done = await w.done("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate, words: null, respects: [taking] });
    assert.deepEqual([done.difference?.respects[0]?.accepted, done.difference?.words], [proposal, null]);
    assert.deepEqual(await open(), []);
    const fared = await w.done("dee", C.howJudgmentsFared, { since: null });
    const count = { recommended: 1, taken: 0, chosenUnaided: 0, notChosen: 0 };
    assert.deepEqual(fared.recommendations, [
      { ...count, respect: "scope", notChosen: 1 },
      { ...count, respect: "time_or_occasion", taken: 1 },
    ]);
    assert.deepEqual(
      fared.dismissals.map((each) => [each.key, each.judged]),
      C.PAIRING_KEYS.map((key) => [key, 0]),
    );
    assert.equal(await w.refused("ann", C.howJudgmentsFared, { since: "yesterday" }), "arguments_malformed");
    await w.done("ann", C.reopenCandidate, { candidate, reason: "It was the words." });
    const meaning = { respect: "meaning", accepted: aside.proposal, shownBy: [] } as const;
    await w.done("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate, words: null, respects: [meaning] });
    assert.deepEqual([await open(), await apart()], [[], [[...kept, "ann"]]]);
    const again = await w.done("dee", C.howJudgmentsFared, { since: null });
    assert.deepEqual(again.recommendations[0], { ...count, respect: "meaning", taken: 1 });
    const later = await w.done("ann", C.howJudgmentsFared, { since: "2027-01-01T00:00:00Z" });
    assert.deepEqual(later.recommendations, []);
  },
});
