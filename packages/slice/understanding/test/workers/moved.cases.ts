// What a finding rests on has moved: the causes worked out at each reading, a member's record that they looked, and who
// is told.
import assert from "node:assert/strict";
import { flagCandidate, readCandidate, reopenCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction";
import { flagOf, readQuestion, reopenQuestion, setQuestionAside, withdrawLeg } from "@civicsmith/slice-inquiry";
import { declareNorm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CallerName,
  DAY,
  MINE,
  MINUTES,
  PAGE,
  published,
  say,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const ABSENT = "INQ-2026-aaaaaaaaaaaaaaaa";
const LETTER = "The Port paid for the pier.\n";
/** A finding of the team's own, resting on a document. */
async function finding(w: World, words: string, body: string, on: Parameters<World["cited"]>[1] | null = null) {
  const document = on === null ? await w.attest(await w.read(body)) : null;
  const question = await w.open(words, document === null ? {} : { about: [{ document }] });
  const leg = await w.cited(question, on ?? { document: String(document), place: null });
  await w.version(question, "first", `${words} So.`);
  await w.concluded(question);
  return { question, leg, document: String(document) };
}
const resting = (question: string) => ({ target: { kind: "inquiry", inquiry: question } }) as const;
const seenNow = async (w: World, question: string) => (await w.done("ann", readQuestion, { question })).seen;
const listed = async (w: World, who: CallerName = "ann", project: string | null = null) =>
  (await w.done(who, C.reevaluations, { project, ...PAGE })).items.map((one) => one.question);

export const Cases = casesObject({
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a finding whose document is taken out of use says so until a member records that they looked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, leg, document } = await finding(w, "Who paid for the pier?", LETTER);
    const other = await finding(w, "Who owns the pier?", "The Port owns it.\n");
    assert.deepEqual([(await w.looked(question)).causes, await listed(w)], [[], []]);
    await w.quarantine(LETTER);
    const { causes, unread, closed } = await w.looked(question, "bo");
    const [cause] = causes;
    assert.deepEqual([causes.length, unread, closed], [1, [], []]);
    assert.equal(cause?.why, "out_of_use");
    assert.deepEqual(
      cause?.through.map((one) => [one.leg, one.version, one.role]),
      [
        [leg, null, "supports"],
        [leg, "first", "supports"],
      ],
    );
    assert.deepEqual([await listed(w, "bo"), other.question === question], [[question], false]);
    const reached = await w.done("bo", C.reachedFrom, { target: document, ...PAGE });
    assert.deepEqual(reached.items, [{ question, causes, unread }]);

    const id = String(cause?.cause);
    assert.deepEqual(
      await w.ask("bo", C.recordReevaluation, { question, causes: [id, "no-such"], note: say("Seen.") }),
      { ok: false, code: "cause_unknown", items: ["no-such"] },
    );
    assert.deepEqual(await w.close(question, [id], "bo"), { closed: [id] });
    const after = await w.looked(question);
    assert.deepEqual([after.causes, await listed(w)], [[], []]);
    assert.deepEqual(
      after.closed.map((one) => [one.cause.cause, one.by, one.note.words]),
      [[id, "bo", "I looked, and it holds."]],
    );
    assert.equal(
      await w.refused("ann", C.recordReevaluation, { question, causes: [id], note: say("Me too.") }),
      "cause_unknown",
    );

    const { changes } = C.understandingChangedAfter(w.understanding, null, 100);
    assert.deepEqual(
      changes.map((one) => [one.did, one.by, one.question]),
      [
        ["finding_moved", null, question],
        ["reevaluated", "bo", question],
      ],
    );
  },

  // canon:byg757 — A cascade goes one hop
  "a question that rests on one set aside or reopened is told at once, and on one that got weaker only once a member acted on it":
    async (state, env) => {
      const w = await world(state, env);
      const beneath = await finding(w, "Who paid for the pier?", LETTER);
      const { question } = await finding(w, "Was the pier a gift?", "", resting(beneath.question));
      const top = await finding(w, "Was the vote fair?", "", resting(question));
      await w.quarantine(LETTER);
      assert.deepEqual([await w.causes(beneath.question), await w.causes(question)], [["out_of_use"], []]);
      const [cause] = (await w.looked(beneath.question)).causes;
      await w.close(beneath.question, [String(cause?.cause)]);
      await w.settle();
      const weaker = (await w.looked(question)).causes;
      assert.deepEqual([...new Set(weaker.map(({ why }) => why))], ["rests_on_weaker"]);
      const capture = weaker.find((one) => one.why === "rests_on_weaker" && one.axis === "capture");
      assert.ok(capture?.why === "rests_on_weaker");
      assert.deepEqual([capture.cited.letter, capture.now.letter], ["B", null]);
      assert.deepEqual(await w.causes(top.question), [], "it is this question's own to look at first");

      const why = { question: beneath.question, reason: "It was asked too soon.", acknowledged: [] };
      await w.done("ann", reopenQuestion, { ...why, seen: await seenNow(w, beneath.question) });
      assert.ok((await w.causes(question)).includes("reopened"));
      const all = (await w.looked(question)).causes.map(({ cause }) => cause);
      await w.close(question, all);
      assert.deepEqual(await w.causes(question), []);
      await w.pass(1000);
      await w.concluded(beneath.question);
      await w.done("ann", reopenQuestion, { ...why, seen: await seenNow(w, beneath.question) });
      assert.ok((await w.causes(question)).includes("reopened"), "it moved again");
      const aside = { question: beneath.question, to: "deferred", reason: "Later." } as const;
      assert.equal(
        await w.refused("ann", setQuestionAside, { ...aside, seen: await seenNow(w, beneath.question) }),
        "rested_on",
      );
    },

  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a question that got weaker is told again once its letter moves, and not for an act that moves none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const beneath = await finding(w, "Who paid for the pier?", LETTER);
    const { question } = await finding(w, "Was the pier a gift?", "", resting(beneath.question));
    await w.quarantine(LETTER);
    await w.close(beneath.question, [String((await w.looked(beneath.question)).causes[0]?.cause)]);
    const weaker = async () =>
      (await w.looked(question)).causes.flatMap((one) =>
        one.why === "rests_on_weaker" && one.axis === "capture" ? [one.cause] : [],
      );
    const first = await weaker();
    assert.equal(first.length, 1);
    await w.close(question, first);
    await w.pass(1000);
    const other = "The clerk paid for the pier.\n";
    const document = await w.attest(await w.read(other));
    await w.cited(beneath.question, { document, place: null });
    await w.settle();
    assert.deepEqual(await weaker(), [], "somebody acted on it, and its letter is what it was");
    await w.done("ann", withdrawLeg, { question: beneath.question, leg: beneath.leg, reason: "It is out of use." });
    await w.version(beneath.question, "second", "The clerk did.");
    const seen = await seenNow(w, beneath.question);
    const why = { question: beneath.question, reason: "There is a better letter.", acknowledged: [] };
    await w.done("ann", reopenQuestion, { ...why, seen });
    await w.concluded(beneath.question, "second");
    assert.deepEqual(await weaker(), [], "it reads as it did when it was cited");
    await w.quarantine(other);
    const again = await weaker();
    assert.deepEqual([again.length, again[0] === first[0]], [1, false]);
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "a policy superseded by one the reader may not see is not told of once somebody closed it either": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("Every lease of a pier is put to a vote.\n");
    const policy = (supersedes: string | null, restrictedTo: readonly string[] | null) =>
      w.done("ann", declareNorm, {
        ...{ citation: "Harbor Code § 12", kind: "policy", issuer: { name: "The harbor council" } },
        held: { state: "text", text: [{ document, extent: { kind: "doc-para", ref: "¶1", para: 0 } }] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        ...{
          basis: null,
          supersedes,
          reason: "It governs the harbor.",
          inquiry: null,
          restrictedTo,
          detail: null,
        },
      } as never);
    const norm = await policy(null, null);
    const on = { target: { kind: "standard", norm: norm.id, portion: null } } as const;
    const { question } = await finding(w, "Was a vote needed?", "", on);
    const before = await w.looked(question, "bo");
    await policy(norm.id, [MINE]);
    const [cause] = (await w.looked(question)).causes;
    assert.equal(cause?.why, "norm_superseded");
    assert.deepEqual(await w.looked(question, "bo"), before);
    await w.close(question, [String(cause?.cause)]);
    assert.equal((await w.looked(question)).closed.length, 1);
    assert.deepEqual(await w.looked(question, "bo"), before);
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  "what moved under a leg the reader may not see is told to nobody but those who do": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(LETTER);
    await w.limit(document, [MINE]);
    const question = await w.open("Who paid for the pier?");
    await w.cited(question, { document, place: null }, { limited: true });
    await w.version(question, "first", "The Port paid.");
    await w.concluded(question);
    const before = await w.looked(question, "bo");
    await w.quarantine(LETTER);
    assert.deepEqual([await w.looked(question, "bo"), await listed(w, "bo")], [before, []]);
    assert.deepEqual([await w.causes(question), await listed(w)], [["out_of_use"], [question]]);
    const [cause] = (await w.looked(question)).causes;
    const asked = { question, causes: [String(cause?.cause)], note: say("I looked.") };
    assert.equal(await w.refused("bo", C.recordReevaluation, asked), "cause_unknown");
    await w.close(question, asked.causes);
    assert.deepEqual(await w.looked(question, "bo"), before);
    const kept = async (who: CallerName) => (await w.done(who, C.wordsKept, { of: question, ...PAGE })).items.length;
    assert.deepEqual([await kept("ann"), await kept("bo")], [1, 0]);
  },

  "a project is asked for as one that is there only by whoever may learn of it, and a version by its name": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await finding(w, "Who paid for the pier?", LETTER);
    await w.draw(TIPS, question);
    await w.quarantine(LETTER);
    assert.deepEqual([await listed(w, "bo", TIPS), await listed(w, "ann", MINE)], [[question], []]);
    const absent = await w.ask("bo", C.reevaluations, { project: "PROJ-2026-zzzzzzzzzzzzzzzz", ...PAGE });
    assert.deepEqual(absent, { ok: false, code: "project_absent" });
    assert.deepEqual(await w.ask("bo", C.reevaluations, { project: MINE, ...PAGE }), absent);
    const ctx = await w.as("bo");
    const on = async (version: string | null) => C.causesOn(w.understanding, ctx, question, version);
    const read = await on("first");
    assert.ok(read.ok);
    assert.deepEqual(
      read.value.causes[0]?.through.map(({ version }) => version),
      ["first"],
    );
    assert.equal((await on("no such")).ok, false);
    const none = await C.causesOn(w.understanding, ctx, ABSENT as never, null);
    assert.deepEqual(none, { ok: false, code: "question_unknown" });
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "the record's flag goes with the last cause that set it, and one no cause explains is told as itself": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(LETTER);
    const question = await w.open("Who paid for the pier?");
    const leg = await w.cited(question, { document, place: null });
    await w.settle();
    const flagged = async () => value(flagOf(w.inquiries, await w.as("ann"), question)) !== null;
    await w.quarantine(LETTER);
    assert.deepEqual([await flagged(), await w.causes(question)], [true, ["out_of_use"]]);
    await w.done("ann", withdrawLeg, { question, leg, reason: "It may not be relied on." });
    const [cause] = (await w.looked(question)).causes;
    assert.ok(cause?.why === "record_flagged");
    assert.deepEqual([cause.event.source, cause.target, cause.through], [document, null, []]);
    const alone = await C.causesOn(w.understanding, await w.as("ann"), question as never, null);
    assert.ok(alone.ok && alone.value.causes.length === 0, "it is told of the question alone");
    await w.close(question, [cause.cause]);
    assert.deepEqual([await flagged(), await w.causes(question)], [false, []]);
  },

  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  "a side found wrong is a cause for what rests on it, closed by a member and back once it is found wrong again":
    async (state, env) => {
      const w = await world(state, env);
      const one = await finding(w, "What did the pier cost?", "It cost 40,000 dollars.\n");
      const other = await finding(w, "What was paid for the pier?", "They paid 90,000 dollars.\n");
      const claim = (question: string) => ({ claim: { question, version: "first" } });
      const asked = { a: claim(one.question), b: claim(other.question), reason: "They cannot both be so." };
      const { candidate } = await w.done("ann", flagCandidate, asked);
      assert.deepEqual(await w.causes(one.question), []);
      const wrong = { candidate, wrong: "a", reason: "The clerk left a line out." } as const;
      const sides = await w.done("bo", sayOneIsWrong, wrong);
      const stale = JSON.stringify(sides.candidate).includes(one.question) ? one : other;
      const both = [await w.causes(one.question), await w.causes(other.question)];
      assert.deepEqual(both.flat(), ["found_wrong"]);
      const hit = both[0]?.length === 1 ? one : other;
      const [cause] = (await w.looked(hit.question, "dee")).causes;
      assert.ok(cause?.why === "found_wrong" && stale !== null);
      assert.deepEqual([cause.candidate, cause.by, cause.reason, cause.target], [candidate, "bo", wrong.reason, null]);
      await w.close(hit.question, [cause.cause]);
      const [closed] = (await w.looked(hit.question)).closed;
      assert.ok(closed?.cause.why === "found_wrong" && closed.cause.reason === wrong.reason);
      await w.done("ann", reopenCandidate, { candidate, reason: "The line is there." });
      await w.pass(1000);
      await w.done("bo", sayOneIsWrong, wrong);
      assert.deepEqual(await w.causes(hit.question), ["found_wrong"]);
    },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:m3nb22 — A count is a disclosure
  "a side found wrong against a record the reader may not see is told to those of a project resting on it, and to nobody else":
    async (state, env) => {
      const w = await world(state, env);
      const one = await finding(w, "What did the pier cost?", "It cost 40,000 dollars.\n");
      await w.draw(TIPS, one.question);
      const document = await w.read("They paid 90,000 dollars.\n");
      const hidden = await w.open("What was truly paid?", { project: MINE });
      await w.cited(hidden, { document, place: null });
      await w.version(hidden, "first", "They paid 90,000 dollars.");
      await w.settle();
      const before = await w.looked(one.question, "dee");
      const claim = (question: string) => ({ claim: { question, version: "first" } });
      const asked = { a: claim(one.question), b: claim(hidden), reason: "They cannot both be so." };
      const { candidate } = await w.done("ann", flagCandidate, asked);
      const { a } = await w.done("ann", readCandidate, { candidate });
      const wrong = JSON.stringify(a).includes(one.question) ? "a" : "b";
      await w.done("ann", sayOneIsWrong, { candidate, wrong, reason: "The ledger leaves a line out." });
      const { causes } = await w.looked(one.question, "bo");
      assert.deepEqual(
        causes.map((cause) => [cause.why, "project" in cause && cause.project, "candidate" in cause]),
        [["found_wrong_unseen", TIPS, false]],
      );
      assert.ok(!JSON.stringify(causes).includes(candidate));
      for (const who of ["dee", "helper"] as const) assert.deepEqual(await w.looked(one.question, who), before, who);
      await w.close(one.question, [String(causes[0]?.cause)], "bo");
      assert.deepEqual(await w.causes(one.question, "bo"), []);
      assert.deepEqual(await w.looked(one.question, "dee"), before);
      assert.deepEqual(await w.causes(one.question), ["found_wrong"], "ann sees both sides, and has not looked");

      // What stands for those of the project is an item to them, though whoever sees both sides closed hers.
      await w.done("ann", reopenCandidate, { candidate, reason: "The line is there." });
      await w.pass(1000);
      await w.done("ann", sayOneIsWrong, { candidate, wrong, reason: "It leaves out another." });
      await w.settle();
      await w.close(one.question, [String((await w.looked(one.question)).causes[0]?.cause)]);
      w.here.left.add("ann");
      assert.deepEqual(await w.told("bo"), [["finding_moved", "found_wrong_unseen"]]);
    },

  // canon:csg1xb — Noticed item, To-do and Status item
  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  "who concluded a finding is told of it as one item, that nobody looked after 30 days, and everybody once they left":
    async (state, env) => {
      const w = await world(state, env);
      const { question } = await finding(w, "Who paid for the pier?", LETTER);
      await w.quarantine(LETTER);
      const told = async (who: CallerName) =>
        (await w.items(who)).map((one) => [
          one.kind.name,
          one.subject.id,
          one.summary.code,
          one.detail.code,
          one.instances.length,
        ]);
      const first = ["finding_moved", question, "out_of_use"];
      assert.deepEqual([await told("ann"), await told("bo")], [[[...first, "out_of_use", 1]], []]);
      await w.pass(31 * DAY);
      assert.deepEqual(await told("ann"), [[...first, "nobody_looked", 1]]);
      w.here.left.add("ann");
      assert.deepEqual(await told("bo"), [[...first, "nobody_looked", 1]]);
      const [cause] = (await w.looked(question, "bo")).causes;
      await w.close(question, [String(cause?.cause)], "bo");
      assert.deepEqual(await told("bo"), []);
    },

  // canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:3r4djs — How responses are found and placed after publication
  "the owners of a published finding, and nobody else, are told that it reads weaker, is contested, or is in a conflict found since":
    async (state, env) => {
      const w = await world(state, env);
      const { finding: made, ...edition } = await published(w);
      const { question } = made;
      assert.deepEqual(await w.causes(question), []);
      const answer = await w.read("We answer the case: a vote was held.\n");
      const filing = await w.contested(edition, answer);
      const other = await finding(w, "Was there a vote?", "There was a vote.\n");
      const claim = (of: string) => ({ claim: { question: of, version: "first" } });
      const asked = { a: claim(question), b: claim(other.question), reason: "They cannot both be so." };
      await w.pass(1000);
      const { candidate } = await w.done("ann", flagCandidate, asked);
      await w.quarantine(MINUTES);
      const { causes } = await w.looked(question, "dee");
      const of = (why: C.CauseCode) => causes.filter((one) => one.why === why);
      assert.deepEqual([...new Set(causes.map(({ why }) => why))].sort(), [
        "conflict_found",
        "contested",
        "out_of_use",
        "weakened",
      ]);
      const [weak] = of("weakened");
      assert.ok(weak?.why === "weakened");
      assert.deepEqual([weak.edition, weak.now.letter], [edition, null]);
      assert.deepEqual(
        of("contested").map((one) => "filing" in one && one.filing),
        [filing],
      );
      assert.deepEqual(
        of("conflict_found").map((one) => "candidate" in one && one.candidate),
        [candidate],
      );
      const kinds = async (who: CallerName) => (await w.told(who)).map(([kind]) => kind).sort();
      assert.deepEqual(await kinds("bo"), ["published_moved"]);
      // Ann asked the question, and is told of what moved beneath it, and nothing of the edition.
      const [item] = (await w.items("ann")).filter((one) => one.subject.id === question);
      assert.deepEqual([item?.kind.name, item?.instances.length], ["finding_moved", 1]);
      assert.deepEqual(await kinds("dee"), []);

      const contested = async (version: string | null) => {
        const read = await C.causesOn(w.understanding, await w.as("dee"), question as never, version);
        return read.ok && read.value.causes.some(({ why }) => why === "contested");
      };
      assert.deepEqual([await contested("first"), await contested(null)], [true, false]);
      // Closed, it stays so while what moves beneath changes no letter.
      await w.close(question, [weak.cause]);
      await w.expunge(String(made.papers[0]?.document));
      const now = await w.causes(question);
      assert.deepEqual([now.includes("gone"), now.includes("weakened")], [true, of("weakened").length > 1]);
    },
});
