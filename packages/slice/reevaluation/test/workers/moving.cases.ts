// What a member is told of a question once something its legs rest on has moved: each cause, and no other beside it.
import assert from "node:assert/strict";
import { expungeDocument, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { fileToDocket } from "@civicsmith/slice-docket";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { OFFICE, published } from "@civicsmith/world-docket/cases";
import { asked, concluded, holding, looksAgain, onDocument, one, onQuestion, rest, seenOf, told } from "./support.ts";
import { DUES, TIPS, value, world } from "./world.ts";

const LEASE = "The Board approved the lease of pier one.\n\nNo vote was held.\n";

export const Cases = casesObject({
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a question set aside, then reopened, is told to what rests on it by that one cause": async (state, env) => {
    const w = await world(state, env);
    const beneath = await asked(w, "Was the lease put to a vote?");
    await rest(w, beneath, onDocument(await w.read(LEASE)), { letter: "D" });
    const above = await asked(w, "Did the Board keep its own rules?");
    await rest(w, above, onQuestion(beneath));
    await concluded(w, above, "The Board let the pier with no vote");
    assert.deepEqual(await told(w, above), { codes: [], causes: [], unread: [], closed: [] });

    const reason = "Nobody has the minutes.";
    await w.done("ann", setQuestionAside, {
      question: beneath,
      seen: await seenOf(w, beneath),
      to: "deferred",
      reason,
    });
    await w.settle();
    const aside = await told(w, above);
    assert.deepEqual(aside.codes, ["set_aside"]);
    const cause = one(aside.causes, "set_aside");
    // The live basis and the accepted version both hold the leg: one move, one cause.
    assert.deepEqual(cause.through.map(({ version }) => version).sort(), [null, "first"].sort());
    assert.deepEqual(cause.target, { kind: "inquiry", inquiry: beneath });

    w.clock.advance(1000);
    const again = { reason: "They were found.", acknowledged: [] };
    await w.done("ann", reopenQuestion, { question: beneath, seen: await seenOf(w, beneath), ...again });
    await w.settle();
    // It stands again as it did when it was cited, and only the record's own flag is left to answer.
    assert.deepEqual((await told(w, above)).codes, ["record_flagged", "record_flagged"]);
  },

  "a document taken out of use is one cause, whichever passages of it are cited": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(LEASE);
    const question = await asked(w, "Was the lease put to a vote?");
    await rest(w, question, onDocument(document, 0), { letter: "D" });
    await rest(w, question, onDocument(document, 1), { letter: "D" });
    await w.hold(LEASE);
    const { codes, causes } = await told(w, question);
    assert.deepEqual(codes, ["out_of_use"]);
    assert.equal(one(causes, "out_of_use").through.length, 2);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "of a calculation that went with a letter's old file, whoever sees the letter is told by which, and no note is kept":
    async (state, env) => {
      const w = await world(state, env);
      value(registerSentLetters(w.withholding, () => true));
      const source = await w.read("At most three may be late.\n");
      const letter = await w.read("To the harbor: at most three may be late.\n");
      const figure = (value: string) => ({ value, sign: "+", precision: "exact" });
      const cites = await w.passage(letter);
      const { id: calculation } = await w.done("ann", createCalculation, {
        question: "How many more were late than may be?",
        terms: { counts: "ferries", population: null, definition: null, measuresOn: null },
        period: { value: "2025", precision: "edtf", zone: "America/Los_Angeles" },
        kind: "difference",
        inputs: ["5", "3"].map((one, n) => ({ name: `n${n}`, ref: { figure: figure(one), cites } })),
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      } as never);
      const question = await asked(w, "Were too many ferries late?");
      await rest(w, question, { target: { kind: "calculation", calculation } });
      assert.deepEqual((await told(w, question)).codes, []);

      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document: source, ground, reason: "It may not be held." });
      const words = ["To the harbor: ", { of: source as never }];
      value(await removePassage(w.withholding, await w.as("ann"), { document: letter as never, words }));
      await w.settle();
      const on = new Date(w.clock.now()).toISOString().slice(0, 10);
      const { codes, causes } = await told(w, question);
      assert.deepEqual([codes, causes[0]?.removed], [["gone"], [{ went: "passage", document: letter, on }]]);
      await w.limit(letter, [DUES]);
      // Whoever may not see the letter is told that the calculation is gone, as before, and no more.
      const { causes: others } = await told(w, question, "bo");
      assert.deepEqual(
        others.map(({ why, removed }) => [why, removed]),
        [["gone", undefined]],
      );
      await looksAgain(w, question, "It was counted anew.");
      await w.settle();
      assert.deepEqual([(await told(w, question)).codes, holding(state, "went"), holding(state, letter)], [[], [], []]);
    },

  // canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
  // canon:byg757 — A cascade goes one hop
  "a fall is told to what rests on it, and further up only once it was looked at there": async (state, env) => {
    const w = await world(state, env);
    const low = await asked(w, "Was the lease put to a vote?");
    await rest(w, low, onDocument(await w.read(LEASE)), { letter: "D" });
    const middle = await asked(w, "Did the Board keep its own rules?");
    await rest(w, middle, onQuestion(low));
    const top = await asked(w, "Is the lease sound?");
    await rest(w, top, onQuestion(middle));
    assert.deepEqual((await told(w, middle)).codes, []);

    const [leg] = (await w.done("ann", readQuestion, { question: low })).basis.legs;
    await w.done("ann", withdrawLeg, { question: low, leg: leg?.leg ?? "", reason: "It is another lease." });
    assert.deepEqual((await told(w, low)).codes, []);
    const { codes, causes } = await told(w, middle);
    assert.deepEqual(codes, ["rests_on_weaker"]);
    const cause = one(causes, "rests_on_weaker");
    assert.ok(cause.why === "rests_on_weaker");
    assert.deepEqual([cause.axis, cause.cited.letter, cause.now.letter], ["connection", "D", null]);
    assert.deepEqual(cause.target, { kind: "inquiry", inquiry: low });
    // The highest reads weaker as well, and is told so once the one it rests on was looked at.
    assert.deepEqual((await told(w, top)).codes, []);
  },

  "a published finding is told of what contests it, while that is said to": async (state, env) => {
    const w = await world(state, env);
    const { finding, case: of, edition } = await published(w as never);
    // The case froze a B that the record doesn't give, on two axes: both values are named, and neither is altered.
    const reads = (await told(w, finding.question)).causes.map((cause) =>
      cause.why === "weakened" ? [cause.axis, cause.frozen.letter, cause.now.letter] : cause.why,
    );
    assert.deepEqual(reads.sort(), [
      ["capture", "B", null],
      ["connection", "B", null],
    ]);
    const weaker = ["weakened", "weakened"];
    const document = await w.fetched("answer", "The Port says that a vote was held.");
    const states = {
      kind: "statement",
      case: of,
      edition,
      reason: "The Port answered on its page.",
      from: { who: "subject", name: OFFICE },
      received: w.today(),
      origin: null,
      contests: true,
      namesPrivatePerson: false,
      where: { on: "public" },
      homeDetails: "none",
    };
    const { filing } = await w.done("bo", fileToDocket, { states, rests: { document, came: null } } as never);
    const { codes, causes } = await told(w, finding.question);
    assert.deepEqual(codes, ["contested", ...weaker]);
    const cause = one(causes, "contested");
    assert.deepEqual([cause.edition, cause.filing, cause.target], [{ case: of, edition }, filing, null]);

    // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
    await w.limit(document, [TIPS]);
    assert.deepEqual((await told(w, finding.question, "cy")).codes, weaker);
    assert.deepEqual((await told(w, finding.question, "bo")).codes, ["contested", ...weaker]);
  },
});
