// Statements of bias on what a question rests on, a question concluded outside any project, and one divided, over the
// real packages beneath.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { adoptBiasSet, createBiasSet, moveBiasSet, readBiasSet } from "@civicsmith/slice-bias";
import { recordObservation } from "@civicsmith/slice-content";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { actsHeld } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  applyStatement,
  concludeQuestion,
  divideQuestion,
  keepCited,
  moveVersion,
  narrowLeg,
  readVersion,
  statementsBearing,
  withdrawLeg,
  writeVersion,
} from "../../contract.ts";
import { PAIRED, TO_INTERPRET } from "../../src/tables.ts";
import {
  type ArgsOf,
  asked,
  cited,
  concluding,
  legOf,
  means,
  paragraph,
  REASON,
  type World,
  writing,
} from "./support.ts";
import { MINE, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";

/** Puts a set in force with one statement of each kind given, on one subject, and answers how each is named. */
async function inForce(
  w: World,
  document: Id<string>,
  project: string | null,
  subject: string,
  statements: readonly (readonly [kind: string, effect: string | null])[],
) {
  const none = {
    citations: [{ document, extent: paragraph(1) }],
    overrides: null,
    locked: false,
    measure: null,
    drafted: { text: null, justification: null },
  };
  const content = {
    title: "How we read the port",
    opening: null,
    statements: statements.map(([kind, effect], i) => ({
      ...{ id: null, kind, effect, subject, text: `Statement ${i}.`, justification: "It was wrong before." },
      ...none,
    })),
    doesNotEnforce: "It decides nothing.",
    source: null,
    drafted: { title: null, opening: null, doesNotEnforce: null },
  };
  const { set, revision } = await w.done("ann", createBiasSet, { project, content, standsAt: "proposed" });
  await w.done("ann", moveBiasSet, { set, revision, to: "adopted", reason: REASON });
  await w.done("ann", adoptBiasSet, { set, revision, project, reason: REASON });
  const { content: held } = await w.done("ann", readBiasSet, { set, revision: null });
  return held.statements.map(({ id }) => ({ set, statement: id }));
}

export const Cases = casesObject({
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  // canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
  // canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
  "a statement in force is recorded with the leg it weakens, and never strengthens one": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const firm = await w.entity("body", "Harbor Freight");
    await means(w, document, 1, "Harbor Freight", firm);
    const question = await asked(w, "Did Harbor Freight bill once?", { about: [{ entity: firm }] });
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const other = await cited(w, question, { document, place: paragraph(2) });
    const bearing = (project: string | null) => ({ question, version: null, project });
    assert.equal(await w.done("ai", statementsBearing, bearing(null)), null, "no lens is in force");

    const [scrutiny, blocks, licence, pattern] = await inForce(w, document, null, firm, [
      ["scrutiny", null],
      ["inference", "blocks"],
      ["inference", "licenses"],
      ["pattern", null],
    ]);
    assert.ok(scrutiny && blocks && licence && pattern);
    const found = await w.done("ai", statementsBearing, bearing(null));
    assert.deepEqual(
      found?.legs.map((one) => [one.leg, one.bearing?.length]),
      [
        [leg, 4],
        [other, 0],
      ],
    );

    const apply = { question, leg, statement: scrutiny };
    const lowered = (to: "C" | "D") => ({ did: "lowered", axis: "connection", to }) as const;
    const refused = (given: Partial<ArgsOf<typeof applyStatement>>) =>
      w.refused("bo", applyStatement, { ...apply, effect: { did: "excluded" }, ...given });
    assert.equal(await refused({ effect: lowered("C") }), "effect_malformed", "the letter is a D");
    assert.equal(await refused({ effect: { did: "inference_refused" } }), "effect_malformed");
    for (const statement of [blocks, licence, pattern]) assert.equal(await refused({ statement }), "effect_malformed");
    assert.equal(
      await refused({ statement: { ...scrutiny, statement: "none" }, effect: lowered("D") }),
      "statement_not_in_force",
    );
    const [private_] = await inForce(w, document, MINE, firm, [["scrutiny", null]]);
    assert.ok(private_);
    const inMine = await w.done("ann", statementsBearing, bearing(MINE));
    assert.equal(inMine?.legs[0]?.bearing?.length, 5);
    assert.deepEqual(
      await w.done("bo", statementsBearing, bearing(MINE)),
      found,
      "nothing tells of a project that bo may not learn of",
    );
    assert.equal(
      await w.refused("ann", applyStatement, { ...apply, statement: private_, effect: lowered("D") }),
      "statement_not_in_force",
    );

    const { leg: shown } = await w.done("bo", applyStatement, { ...apply, effect: { did: "excluded" } });
    await w.done("bo", applyStatement, { ...apply, effect: lowered("D") });
    const { applied, by } = legOf(await w.read(question), leg);
    assert.equal(shown?.applied.length, 1);
    assert.deepEqual(
      [applied.map((one) => [one.statement, one.effect, one.project, one.fingerprint, one.by]), by],
      [[[scrutiny, lowered("D"), null, found?.fingerprint, "bo"]], { by: "member", member: "ann" }],
      "the latest word on it stands alone, and the leg is still whoever's it was",
    );
    await w.done("ann", applyStatement, { ...apply, effect: null });
    assert.deepEqual(legOf(await w.read(question), leg).applied, []);
    const acts = () => actsHeld(w.held, question as never, null, 50).length;
    const before = acts();
    await w.done("ann", applyStatement, { ...apply, effect: null });
    assert.equal(acts(), before, "to take off what isn't there is no act");

    const mine = await asked(w, "Who told ann?", { project: MINE });
    const own = await cited(w, mine, { document, place: paragraph(1) });
    await w.done("ann", applyStatement, { question: mine, leg: own, statement: private_, effect: lowered("D") });
    assert.equal(legOf(await w.read(mine), own).applied[0]?.project, MINE);
  },

  // canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
  "a statement that asks less than another is recorded beside it, whichever comes first": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const firm = await w.entity("body", "Harbor Freight");
    const [strict, mild] = await inForce(w, document, null, firm, [
      ["scrutiny", null],
      ["scrutiny", null],
    ]);
    assert.ok(strict && mild);
    // A passage of the very document a question is about is connected to it at A.
    const question = await asked(w, "Does the letter say so?", { about: [{ document }] });
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const lowered = (to: "C" | "D") => ({ did: "lowered", axis: "connection", to }) as const;
    await w.done("ann", applyStatement, { question, leg, statement: strict, effect: lowered("D") });
    const { leg: shown } = await w.done("ann", applyStatement, {
      ...{ question, leg, statement: mild },
      effect: lowered("C"),
    });
    assert.equal(shown?.applied.length, 2);
  },

  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "a leg whose attribution is not held is never told as one that nothing bears on": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const firm = await w.entity("body", "Harbor Freight");
    await inForce(w, document, null, firm, [["scrutiny", null]]);
    const { observation, address } = await w.done("ann", recordObservation, {
      ...{ words: "I saw one invoice.", observedAt: "2026-01-01", where: null, basis: "I stood there." },
      ...{ relays: null, project: null, draft: null },
    });
    const question = await asked(w, "Was the port billed once?");
    await cited(w, question, { document, place: paragraph(1) });
    await cited(w, question, { target: { kind: "content", document: observation, address } });
    const found = await w.done("ann", statementsBearing, { question, version: null, project: null });
    assert.deepEqual(
      found?.legs.map(({ bearing }) => bearing),
      [[], null],
    );
  },

  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  // canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
  // canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
  "a question is concluded on a version accepted or the member's own, whose claim it adopts": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const firm = await w.entity("body", "Harbor Freight");
    const [scrutiny] = await inForce(w, document, null, firm, [["scrutiny", null]]);
    assert.ok(scrutiny);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const onClaim = { question, leg: null, statement: scrutiny, effect: { did: "excluded" } } as const;
    assert.equal(await w.refused("ann", applyStatement, onClaim), "not_concluded");
    await w.done("ann", writeVersion, await writing(w, question, "One", [leg]));
    await w.done("ann", writeVersion, await writing(w, question, "Unsaid", [leg], { claim: null }));

    const refused = async (who: "ann" | "bo", version: string, given = {}) =>
      w.refused(who, concludeQuestion, await concluding(w, question, version, given));
    assert.equal(await refused("bo", "One"), "version_not_accepted");
    assert.equal(await refused("ann", "None"), "version_unknown");
    assert.equal(await refused("ann", "Unsaid"), "claim_missing");
    assert.equal(await refused("ann", "One", { falsifier: null }), "falsifier_unaccounted");
    assert.equal(await refused("ann", "One", { falsifier: { stated: " " } }), "falsifier_unaccounted");
    assert.equal(
      await refused("ann", "One", { falsifier: { none: true, acceptedBy: "bo", acceptedAt: "2026-01-01T00:00:00Z" } }),
      "falsifier_malformed",
      "who accepts it is whoever concludes",
    );
    assert.equal(await refused("ann", "One", { seen: "earlier" }), "question_moved");

    const { conclusion } = await w.done("ann", concludeQuestion, await concluding(w, question, "One"));
    assert.deepEqual(
      [conclusion.claim, conclusion.version, conclusion.by, conclusion.adopted, conclusion.lens.lens.inForce],
      ["The port was billed once.", "One", "ann", true, true],
    );
    assert.equal("none" in conclusion.falsifier && conclusion.falsifier.acceptedBy, "ann");
    const after = await w.read(question);
    assert.deepEqual([after.state, after.versions[0]?.state], ["concluded", "accepted"]);
    assert.equal(await refused("ann", "One"), "conclusion_stands");
    assert.equal(
      await w.refused("ann", moveVersion, { question, version: "One", to: "considering", reason: null }),
      "version_concluded_on, version One",
    );
    assert.equal((await w.done("bo", applyStatement, onClaim)).leg, null);
    assert.equal((await w.read(question)).conclusion?.applied.length, 1);
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
  "a conclusion whose words say whether a rule was followed is refused with them, and concluded in other words": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Did the port violate section 4?");
    const legs = [
      await cited(w, question, { document, place: paragraph(0) }),
      await cited(w, question, { document, place: paragraph(1) }),
    ];
    const set = (statement: string | null) => [{ label: "By the letter", legs, statement, drafted: null }];
    const grounds = set("It ignored the law.");
    const { version } = await w.done(
      "ann",
      writeVersion,
      await writing(w, question, "One", legs, { claim: "The port violated the charter.", grounds }),
    );
    assert.deepEqual(version.accuses, [
      { in: "claim", words: "violated" },
      { in: "reasons", words: "ignored the law" },
    ]);
    const refused = async (name: string, given: object = {}) =>
      w.refused("ann", concludeQuestion, await concluding(w, question, name, given));
    const words = (...found: readonly string[]) =>
      ["words_accuse", ...found.map((one, i) => (i % 2 === 0 ? `in ${one}` : `words ${one}`))].join(", ");
    assert.equal(await refused("One"), words("claim", "violated", "reasons", "ignored the law"));

    // Another is written from it, with its legs and other words.
    const claims = async (name: string, claim: string) =>
      w.done(
        "ann",
        writeVersion,
        await writing(w, question, name, legs, { claim, derivedFrom: "One", grounds: set(null) }),
      );
    await claims("Denied", "The port did not violate the charter.");
    assert.match(await refused("Denied"), /^words_accuse, in claim/);
    await claims("Asked", "Did the port violate the charter?");
    assert.match(await refused("Asked"), /^words_accuse, in claim/);
    await claims("Kept", "The council followed the ordinance.");
    assert.match(await refused("Kept"), /^words_accuse, in claim/);
    const { version: said } = await claims("Said", "The port paid twice on one invoice.");
    assert.deepEqual(said.accuses, []);
    assert.equal(
      await refused("Said", { falsifier: { stated: "A paper showing that they complied with the charter." } }),
      words("falsifier", "complied with the charter"),
    );
    // What was answered while members were still asked is read by nobody.
    const { againstOffice: _, ...plain } = await concluding(w, question, "Said");
    const { conclusion } = await w.done("ann", concludeQuestion, plain);
    assert.deepEqual([conclusion.claim, "againstOffice" in conclusion], ["The port paid twice on one invoice.", false]);
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a quotation is let stand where its words are found in what a leg cites and the caller may read, and never in doubt":
    async (state, env) => {
      const w = await world(state, env);
      const ruling = await w.document("The court held that the port violated the charter.");
      const other = await w.document("Rules are posted at the gate.");
      const secret = await w.document("We violated the charter, they told me.", { limitedTo: [MINE] });
      const { observation, address } = await w.done("ann", recordObservation, {
        ...{ words: "They violated the charter.", observedAt: "2026-01-01", where: null, basis: "I stood there." },
        ...{ relays: null, project: null, draft: null },
      });
      const place = paragraph(0);
      const claim = "The court wrote that the port “violated the charter”.";
      /** Which words stand in the way of a version of that claim on what is cited, for each of two members. */
      const accuses = async (rests: Parameters<typeof cited>[2], limited = false) => {
        const question = await asked(w, "What did the court hold?");
        const leg = await cited(w, question, rests, { limited });
        await w.done("ann", writeVersion, { ...(await writing(w, question, "One", [leg], { claim })), limited });
        const of = async (who: "ann" | "bo") =>
          (await w.done(who, readVersion, { question, version: "One" })).accuses.map(({ words }) => words);
        return { question, leg, both: [await of("ann"), await of("bo")] };
      };
      const found = ["violated"];
      assert.deepEqual((await accuses({ document: ruling, place })).both, [[], []]);
      assert.deepEqual((await accuses({ document: ruling, place: null })).both, [found, found], "cited whole");
      assert.deepEqual((await accuses({ document: other, place })).both, [found, found]);
      const account = { target: { kind: "content", document: observation, address } };
      assert.deepEqual((await accuses(account)).both, [found, found], "a member's own account");
      const { question, both } = await accuses({ document: secret, place }, true);
      assert.deepEqual(both, [[], found]);
      await w.done("ann", moveVersion, { question, version: "One", to: "accepted", reason: null, limited: true });
      const { seen } = await w.read(question, "bo");
      const byBo = { ...(await concluding(w, question, "One", { limited: true })), seen };
      assert.equal(await w.refused("bo", concludeQuestion, byBo), "words_accuse, in claim, words violated");
      await w.done("ann", concludeQuestion, await concluding(w, question, "One", { limited: true }));
    },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "of a set of reasons that a member may not see they learn only that something withheld stops them, where it does":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const secret = await w.document("The clerk wrote that it broke the law.", { limitedTo: [MINE] });
      const question = await asked(w, "Was the port billed once?");
      const open = await cited(w, question, { document, place: paragraph(1) });
      const hidden = await cited(w, question, { document: secret, place: paragraph(0) }, { limited: true });
      const set = (label: string, legs: readonly string[], statement: string | null) => ({
        ...{ label, legs, statement, drafted: null },
      });
      /** Which words of a version that says so of the source stand in the way, for ann and for bo; and how bo concludes. */
      const saying = async (name: string, statement: string) => {
        const grounds = [set("Letter", [open], null), set("Source", [hidden], statement)] as never;
        const asks = { ...(await writing(w, question, name, [open, hidden], { grounds })), limited: true };
        const { version } = await w.done("ann", writeVersion, asks);
        await w.done("ann", moveVersion, { question, version: name, to: "accepted", reason: null, limited: true });
        const { accuses } = await w.done("bo", readVersion, { question, version: name });
        const { seen } = await w.read(question, "bo");
        const byBo = { ...(await concluding(w, question, name, { limited: true })), seen };
        return { told: [version.accuses.length, accuses.length], byBo };
      };
      const own = await saying("One", "It broke the law.");
      assert.deepEqual(own.told, [1, 0]);
      assert.equal(await w.refused("bo", concludeQuestion, own.byBo), "reasons_withheld");
      // What they can see is told as ever, and then nothing of the rest.
      const stated = { ...own.byBo, falsifier: { stated: "That the port broke the law." } };
      assert.match(await w.refused("bo", concludeQuestion, stated), /^words_accuse, in falsifier, words [^,]+$/);
      // A true quotation from what is withheld doesn't stop them, which would tell what stands there.
      const quoted = await saying("Two", "The clerk wrote that “it broke the law”.");
      assert.deepEqual(quoted.told, [0, 0]);
      await w.done("bo", concludeQuestion, quoted.byBo);

      // Nor do they find out what is withheld by what they do with what they see: the source is quoted from what they
      // cite, and each narrows it to another place, of which one has the words.
      const both = await w.document("The port broke the law.\n\nNobody asked why.");
      const other = await asked(w, "Did anybody ask?");
      const wide = await cited(w, other, { document: both, place: null });
      const kept = await cited(w, other, { document: secret, place: null }, { limited: true });
      const statement = "The source wrote that “the port broke the law”.";
      const grounds = [set("Port", [wide], null), set("Source", [kept], statement)] as never;
      await w.done("ann", writeVersion, {
        ...(await writing(w, other, "One", [wide, kept], { grounds })),
        limited: true,
      });
      for (const at of [0, 1]) {
        const name = `Narrowed ${at}`;
        const where = { in: "version", version: "One", name, description: "Narrower.", limited: true } as const;
        await w.done("bo", narrowLeg, { question: other, leg: wide, where, place: paragraph(at) });
        const { seen } = await w.read(other, "bo");
        const byBo = { ...(await concluding(w, other, name, { limited: true })), seen };
        assert.equal(await w.refused("bo", concludeQuestion, byBo), "reasons_withheld");
      }
    },

  // canon:crekvg — Clearing a hunch means the case still holds without it
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "nothing is concluded over a hunch taken as evidence, nor of a person nobody meant to name": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const person = await w.entity("person", "Ada Quill");
    const { question } = await w.done("ai", surfaceQuestion, {
      question: "Who paid twice?",
      about: [{ entity: person }],
      from: { instances: [document], why: "paid_twice" } as never,
    });
    const rests = { document, place: paragraph(0) };
    const leg = await cited(w, question, rests);
    await w.done("bo", writeVersion, await writing(w, question, "One", [leg]));
    await w.done("bo", moveVersion, { question, version: "One", to: "accepted", reason: null });
    const said = async (acknowledged: readonly string[]) => concluding(w, question, "One", { acknowledged });
    assert.match(await w.refused("bo", concludeQuestion, await said([])), /^person_unacknowledged/);
    await w.done("bo", withdrawLeg, { question, leg, reason: REASON });
    await cited(w, question, rests, { hunch: true });
    assert.equal(await w.refused("bo", concludeQuestion, await said([person])), `hunch_uncleared, leg ${leg}`);
    const stated = { version: "Two", falsifier: { stated: "A second invoice." } };
    const { seen } = await w.read(question);
    const two = await writing(w, question, "Two", [leg]);
    await w.done("bo", writeVersion, { ...two, seen });
    const args = { ...(await said([person])), ...stated };
    const { conclusion } = await w.done("bo", concludeQuestion, args);
    assert.deepEqual(conclusion.falsifier, { stated: "A second invoice." });
    assert.equal((await w.read(question)).askedBy, "bo", "whoever concludes it asks it");
  },

  // canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
  // canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
  "a question is divided into parts that take every leg as it was cited, and changes no more": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once, and who asked?");
    const [one, against, hunch] = [
      await cited(w, question, { document, place: paragraph(0) }, { note: "It says twice." }),
      await cited(w, question, { document, place: paragraph(1) }, { role: "cuts_against" }, "bo"),
      await cited(w, question, { document, place: paragraph(2) }, { hunch: true }),
    ];
    w.put(
      sql`INSERT INTO ${PAIRED} (question, leg, document, state, at) VALUES (${question}, ${one}, ${document}, 'answered', '2026-01-01T00:00:00Z')`,
    );
    const part = (words: string, legs: readonly string[], about: readonly { readonly entity: string }[] = []) => ({
      ...{ question: words, drafted: null, about, legs },
    });
    const first = part("Was the port billed once?", [one, against]);
    const dividing = async (parts: ArgsOf<typeof divideQuestion>["parts"], given = {}) => {
      const { seen } = await w.read(question);
      return { question, seen, reason: REASON, parts, acknowledged: [], ...given };
    };
    const refused = async (parts: ArgsOf<typeof divideQuestion>["parts"], given = {}) =>
      w.refused("bo", divideQuestion, await dividing(parts, given));
    assert.equal(await refused([first]), "parts_miscounted, bound 2");
    assert.equal(await refused([first, part("Who asked?", [])]), "part_legless, place 1");
    assert.equal(await refused([first, part("Who asked?", [one])]), `leg_unplaced, leg ${hunch}`);
    assert.equal(await refused([first, part("Who asked?", ["none"])]), "leg_unknown, leg none");
    const second = part("Who asked?", [one, hunch]);
    assert.equal(
      await refused([first, { ...second, about: [{ entity: "ENT-9999" }] }]).then((code) => code.split(",")[0]),
      "subject_unknown",
    );
    assert.equal(await refused([first, second], { reason: "" }), "text_malformed, field reason");

    const over = await asked(w, "Is the port careful?");
    const on = await cited(w, over, { target: { kind: "inquiry", inquiry: question } });
    assert.match(await refused([first, second]), /^rested_on/);
    await w.done("ann", withdrawLeg, { question: over, leg: on, reason: REASON });

    const { parts } = await w.done("bo", divideQuestion, await dividing([first, second]));
    const after = await w.read(question);
    assert.equal(after.state, "divided");
    assert.deepEqual(after.dividedInto, [
      { question: parts[0], legs: [one, against] },
      { question: parts[1], legs: [one, hunch] },
    ]);
    const child = await w.read(String(parts[1]));
    assert.deepEqual(
      [child.state, child.askedBy, child.live.legs.map(({ leg, hunch: is, note, by }) => [leg, is, note, by])],
      [
        "open",
        "ann",
        [
          [one, false, "It says twice.", { by: "member", member: "ann" }],
          [hunch, true, null, { by: "member", member: "ann" }],
        ],
      ],
    );
    assert.equal(w.rows(TO_INTERPRET).length, 3 + 4, "each passage is owed for the question it is cited in");
    assert.equal(w.rows(PAIRED).length, 3, "what was answered of a leg is asked of none of its parts");
    const narrowing = { question, leg: one, where: { in: "live" }, place: paragraph(0) } as const;
    assert.equal(await w.refused("ann", narrowLeg, narrowing), "question_divided");
    w.put(sql`UPDATE ${PAIRED} SET state = 'told' WHERE question = ${question}`);
    await w.done("ann", keepCited, { question, leg: one, document, reason: null });
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a leg a member may not see is told of by the division's refusal alone": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const secret = await w.document("Told in confidence.", { limitedTo: [MINE] });
    const question = await asked(w, "Was the port billed once, and who asked?");
    const legs = [
      await cited(w, question, { document, place: paragraph(0) }),
      await cited(w, question, { document: secret, place: null }, { limited: true }),
    ];
    const { seen } = await w.read(question);
    const part = (words: string, taken: readonly (string | undefined)[]) => ({
      ...{ question: words, drafted: null, about: [], legs: taken.flatMap((one) => one ?? []) },
    });
    const both = [part("Was it billed once?", [legs[0]]), part("Who asked?", [legs[0]])];
    const args = { question, seen, reason: REASON, parts: both, acknowledged: [] };
    const byBo = { ...args, seen: (await w.read(question, "bo")).seen };
    assert.equal(await w.refused("bo", divideQuestion, byBo), "leg_unplaced");
    const placed = { ...args, parts: [part("Was it billed once?", [legs[0]]), part("Who asked?", [legs[1]])] };
    assert.equal(await w.refused("ann", divideQuestion, placed), `target_limited, leg ${legs[1]}`);
    await w.done("ann", divideQuestion, { ...placed, limited: true });
  },
});
