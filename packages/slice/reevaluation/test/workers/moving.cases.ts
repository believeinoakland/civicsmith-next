// What a member is told of a question once something its legs rest on has moved: each cause, and no other beside it.
import assert from "node:assert/strict";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { fileToDocket } from "@civicsmith/slice-docket";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { OFFICE, published } from "@civicsmith/world-docket/cases";
import { asked, concluded, onDocument, one, onQuestion, rest, seenOf, told } from "./support.ts";
import { TIPS, world } from "./world.ts";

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
    await concluded(w, above, "The Board broke its own rules");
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
