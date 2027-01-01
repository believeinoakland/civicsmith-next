// The owners choose which rules go into a case; what they left out though it points the other way is told of; a rule
// without an outcome gives one of four reasons; and what an earlier edition stated is held beside what this one does.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination, determinationOf, type NormOutcome, statementOf } from "@civicsmith/slice-determinations";
import { lay } from "@civicsmith/slice-norm-answers";
import { askForDate, attest } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, value, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { determinationsOf } from "@civicsmith/world-determinations";
import { judged, ruleOf } from "@civicsmith/world-determinations/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf, readsOf, rulesOf } from "./given.ts";
import { breach, carrying, cured, day, event, harm, laidIn, piece, purge, putRight, says } from "./support.ts";
import { world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
/** Judges an act by the bylaw of another board beside the one that it broke, in a determination of its own. */
async function byBoard(w: World, its: Its, outcome: NormOutcome, of = its.act) {
  const rule = await ruleOf(w, "board", its.office);
  const given = { event: of, office: its.office, findings: its.findings, rule, shownBy: [its.minutes] };
  const id = await judged(w, given, outcome);
  const [norm] = statementsOf(w, id);
  const papers = [...new Set(norm?.from.answers.flatMap(({ laid, keeper }) => [...laid, ...keeper]) ?? [])].map(
    ({ of: paper }) => String(paper.document),
  );
  return { id, rule, papers };
}
function statementsOf(w: World, id: string) {
  const all = rulesOf(w, id).map((of) => statementOf(determinationsOf(w), w.whole(), id, of as never, null));
  return all.flatMap((one) => (one.ok ? [one.value] : []));
}
/** A paper that attests the act and that nobody laid or left out. */
async function passedOver(w: World, act: string) {
  const { document } = await bring(w, "The harbour's diary: signed on 3 June 2024.");
  const passage = { document, extent: paragraph(0) };
  const dated = { passage, kind: "meeting", value: day("2024-06-03"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, dated);
  await w.done("ann", attest, { event: act, attestation: { datedFact, passage } });
  return document;
}

/** The part of its first rule that a determination speaks of. */
const partOf = (w: World, id: string) => {
  const [norm] = value(determinationOf(determinationsOf(w), w.whole(), id)).norms;
  return norm === undefined || "none" in norm.shows ? null : norm.shows.part;
};

export const Cases = casesObject({
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "of two rules that its owners could put in, a case has the one they chose, and the other is nowhere": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    const other = await ruleOf(w, "board", its.office);
    const later = await event(w, day("2024-06-12"));
    const both = await judged(
      w,
      {
        ...{ event: later, office: its.office, findings: its.findings, shownBy: [its.minutes] },
        ...{ rule: { norm: its.norm, document: its.shown.documents[0] as string } },
        beside: [{ rule: other, outcome: "noncompliant" }],
      },
      "noncompliant",
    );
    const [first, second] = rulesOf(w, both);
    assert.ok(first && second);
    given.chosen.rules = [first];
    const settled = await given.settle();
    const read = await given.read();
    assert.deepEqual(readsOf(read), [["not_followed"]]);
    assert.deepEqual([read?.leftOut, read?.against, read?.notGiven, read?.otherwise], [null, [], [], []]);
    assert.deepEqual(given.faults(read as never), []);
    const namedIn = (...all: readonly unknown[]) =>
      [other.citation, other.norm, other.document].filter((one) =>
        all.some((said) => JSON.stringify(said).includes(one)),
      );
    assert.deepEqual(namedIn(read?.determinations, read?.unmentioned, settled.could, settled.answer), []);
    assert.equal(settled.asked.has(other.document as Id<string>), false);
    const rests = (rules: readonly (typeof first)[] | null) =>
      JSON.stringify(given.slot.restsOn(TIPS, [{ determination: both as Id<string> }], rules)).includes(other.document);
    assert.deepEqual([rests([first]), rests(null)], [false, true], "no copy falls for a paper of it");
    given.chosen.rules = [first, second];
    assert.deepEqual(readsOf(await given.read()), [["not_followed", "not_followed"]]);
    assert.deepEqual(namedIn((await given.settle()).answer), [other.document]);

    // With none chosen no rule is stated, and an outcome carried brings none in.
    const part = await harm(w, its);
    await putRight(w, its, part);
    const { carried } = (await w.done("ann", carryOutcome, carrying({ addressed: part }, its))).carried;
    given.chosen.rules = [];
    const none = await given.read();
    assert.deepEqual([none?.determinations, none?.outcomes, none?.unbroken], [[], [], [carried]]);
    assert.deepEqual([none?.leftOut, (await given.settle()).could, await given.offices()], [null, [], []]);

    // One whose place another took, one of no finding here, and one that sets the act beside no such rule.
    const [old] = rulesOf(w, its.id);
    assert.ok(old);
    const anew = await its.determined("noncompliant", its.act, its.findings, { inPlaceOf: its.id });
    const lost = { ...first, norm: "STD-none" as Id<string> };
    given.chosen.rules = [old, lost, first];
    const said = await given.read();
    assert.deepEqual(said?.notGiven, [
      { ...old, why: "replaced" },
      { ...lost, why: "not_of_case" },
    ]);
    // What took its place is named nowhere but as what the harm that is carried stands on now, to who may see it.
    assert.equal(JSON.stringify({ ...said, whyOut: [] }).includes(anew), false);
    assert.deepEqual(
      said?.whyOut.map((one) => [one.carried, one.determination]),
      [[carried, anew]],
    );
  },

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "a cure is shown by what was laid before the norm that was broken, and says nothing of a paper of a rule left out":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const minutes = await piece(w, "The minutes of the later sitting.");
      const board = await ruleOf(w, "board", its.office);
      const by = await its.determined("compliant", await event(w, day("2024-09-10")), its.findings, {
        ...{ shownBy: [minutes.given.piece], beside: [{ rule: board, outcome: "compliant" }] },
      });
      await w.done("ann", carryOutcome, carrying({ cure: await cured(w, its, by) }, its));
      const chosen = rulesOf(w, by).filter(({ norm }) => norm === its.norm);
      given.chosen.rules = [...rulesOf(w, its.id), ...chosen];
      await purge(w, minutes.document);
      const read = await given.read();
      assert.deepEqual([readsOf(read), given.faults(read as never)], [[["not_followed"], ["followed"]], []]);
      const [cure] = read?.outcomes ?? [];
      assert.ok(cure && cure.shownBy.length > 0);
      assert.equal(
        cure.shownBy.some((one) => "notCarried" in one),
        false,
      );
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a rule left out that reads the other way is named where it could be stated, and else told of by no more than that":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const board = await byBoard(w, its, "compliant");
      const [left] = rulesOf(w, board.id);
      const minutes = board.papers.find((one) => !its.shown.documents.includes(one)) as string;
      given.chosen.rules = rulesOf(w, its.id);
      const told = async (who?: "bo") => {
        const { answer, asked } = await given.settle();
        const read = await given.read(who);
        assert.deepEqual([given.faults(read as never), answer?.holdBack], [[], []]);
        assert.equal(
          answer?.brings.some(({ document }) => document === minutes),
          false,
          "it brings nothing",
        );
        assert.deepEqual([asked.has(minutes as Id<string>), read?.unseen], [true, false]);
        return [read?.leftOut, read?.against];
      };
      const { citation } = board.rule;
      // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
      const part = partOf(w, board.id);
      assert.ok(part);
      const named = { at: 0, norm: board.rule.norm, title: citation, citedAs: citation, portion: null, part };
      const whole = [{ named: [named], others: false }, [{ ...left, part, named: true }]];
      assert.deepEqual([await told(), await told("bo")], [whole, whole]);

      const others = { named: [], others: true };
      const behind = [others, [{ ...left, part, named: false }]];
      given.covers.set(minutes, "approved");
      assert.deepEqual(await told(), behind, "to name it would tell what the copy covers");
      given.covers.clear();
      given.kept.add(minutes);
      assert.deepEqual(await told(), behind);
      given.hidden.add(minutes);
      assert.deepEqual(await told(), [others, []], "who may not see the paper isn't told which rule it is");
      given.hidden.clear();
      given.kept.clear();

      // The other way round; and once the case states no rule of the act, nothing points anywhere.
      given.chosen.rules = rulesOf(w, board.id);
      const other = await given.read();
      assert.deepEqual([readsOf(other), other?.leftOut?.named.map(({ norm }) => norm)], [[["followed"]], [its.norm]]);
      given.chosen.rules = [];
      assert.deepEqual([(await given.read())?.leftOut, (await given.read())?.against], [null, []]);
      given.chosen.rules = [...rulesOf(w, its.id), ...rulesOf(w, board.id)];
      assert.equal((await given.read())?.leftOut, null);

      // canon:yw3b6b — A hidden project answers as an id that names nothing
      // Named by a determination of which the call may not see a finding, the case waits for an owner who may.
      const note = await bring(w, "The minutes: the vote was recorded.");
      const kept = await concluded(w, "Was the vote recorded?", "It was", note.document, { project: MINE });
      const edition = await published(w, { project: MINE, question: kept.question, papers: [note], claim: kept.claim });
      const on = [...its.findings, { from: "published", ...edition, finding: String(kept.question) } as const];
      const partly = await its.determined("compliant", its.act, on, { inPlaceOf: board.id, rule: board.rule });
      given.chosen.rules = rulesOf(w, its.id);
      const [ann, bo] = [await given.read(), await given.read("bo")];
      assert.deepEqual([ann?.unseen, ann?.leftOut], [false, { named: [named], others: false }]);
      assert.deepEqual([bo?.unseen, bo?.leftOut, bo?.against], [true, null, []]);
      assert.equal(JSON.stringify(bo).includes(partly), false);
    },

  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:tnxf4b — The removal of cited material is never silent
  "a rule without an outcome gives the first reason that holds, alike to all, and what is behind it to who may see it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const [rule] = rulesOf(w, its.id);
      const [{ from } = {}] = statementsOf(w, its.id);
      const certificate = from?.answers.flatMap(({ keeper }) => keeper.map(({ of }) => of.document))[0];
      assert.ok(certificate);
      const told = async () => {
        const read = await given.read();
        const [one, ...more] = read?.unstated ?? [];
        assert.deepEqual([more, given.faults(read as never)], [[], []]);
        const { none, why, ...of } = one ?? { none: null, why: null };
        assert.deepEqual([of, readsOf(read)], [rule, [[none]]]);
        given.hidden.add(certificate);
        const unseen = await given.read("bo");
        given.hidden.clear();
        // What went for good is kept from nobody who could see it.
        const isGone = none === "removed" || none === "words_unread";
        assert.deepEqual(unseen?.unstated, [{ ...rule, none, why: isGone ? why : null }]);
        assert.deepEqual(unseen?.determinations, read?.determinations);
        return [none, why];
      };
      given.kept.add(certificate);
      const cannotGo = [{ document: certificate, why: "limited_to_projects" }];
      const behind = { is: "not_publishable", cannotGo, unread: [], held: [] };
      assert.deepEqual(await told(), ["held_back", behind]);

      const diary = await passedOver(w, its.act);
      assert.deepEqual(await told(), ["unread", { ...behind, unread: [diary] }], "the first that holds");
      await purge(w, diary);
      await purge(w, certificate);
      const [none, why] = await told();
      const gone = why !== null && typeof why === "object" && "held" in why ? why.held.map((one) => one.gone) : [];
      assert.deepEqual([none, new Set(gone)], ["removed", new Set([true])]);
      await purge(w, its.shown.documents[0] as string);
      assert.deepEqual(await told(), ["words_unread", { is: "words_unread" }]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  "of an act that its papers date by a month alone a rule is undetermined in a case, and nothing is said to be held back":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const words = "Signed in June 2024.\n\nThe total price is £48,000.\n\nThe Supplier is a private company.";
      const { document } = await bring(w, words);
      const month = { value: "2024-06", precision: "edtf", zone: "America/Halifax" };
      const act = await event(w, month);
      const at = (para: number) => ({ document, extent: paragraph(para) });
      const dated = { passage: at(0), kind: "meeting", value: month, method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, dated);
      await w.done("ann", attest, { event: act, attestation: { datedFact, passage: at(0) } });
      const signed = await passage(w, document, 0);
      const of = { project: TIPS, event: act, office: its.office, norm: its.norm, portion: null };
      for (const [question, para] of [
        ["over_limit", 1],
        ["with_public_body", 2],
      ] as const)
        await w.done("ann", lay, {
          ...{ ...of, question, drafted: null },
          lays: {
            lays: "passage",
            of: { document, as: "signed_contract", marks: [signed], dated: null },
            ...{ shows: await passage(w, document, para), day: null, votes: null },
          },
        });
      const { document: law } = await ruleOf(w, "contracts", its.office);
      const requires = await passage(w, law, 0);
      const norms = [{ norm: its.norm, portion: null, rows: [{ requires, did: { piece: signed }, note: null }] }];
      const { determination } = await w.done("ann", beginDetermination, {
        ...{ project: TIPS, act: { event: act, office: its.office, shownBy: [signed] } },
        ...{ findings: its.findings, norms, cause: null, comparison: null },
      } as never);
      given.chosen.rules = rulesOf(w, determination);
      const read = await given.read();
      assert.deepEqual([readsOf(read), read?.unstated], [[["undetermined"]], []]);
      assert.equal(read?.determinations[0]?.act.what, "An award of 2024-06 (what it concerned isn't given here)");
      const [rule] = read?.determinations[0]?.rules ?? [];
      const named = rule && "says" in rule ? rule.says : "";
      assert.ok(named.includes("Needed to tell: the day of the act, in words that can be read surely."), named);
      assert.equal(named.includes("Whether another rule"), false, "what is missing is the day, and no rule");
      assert.deepEqual(given.faults(read as never), []);
    },

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  "what the last edition stated of a rule is held beside what this one does, and told to the owners where it states nothing":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const first = caseOf(w, its.found);
      const over = await first.stands();
      assert.deepEqual(readsOf(over), [["not_followed"]]);
      const last = await its.found.publish({ of: its.found.edition.case, over });
      const given = caseOf(w, its.found, last);
      const [rule] = rulesOf(w, its.id);
      const before = async () => {
        const read = await given.read();
        const [one] = read?.determinations[0]?.rules ?? [];
        return [one && "before" in one ? one.before : null, read?.otherwise];
      };
      assert.deepEqual(await before(), [null, []]);

      const on = [{ from: "published", ...last, finding: its.found.question }] as const;
      // canon:yw3b6b — A hidden project answers as an id that names nothing
      // Who may not see what shows its cause waits, and isn't told that the case states the rule no more.
      const { given: note } = await piece(w, "The treasurer's own note.", DUES);
      const cause = { says: says("The clerk was away."), shownBy: [note.piece] };
      const partly = await its.determined("noncompliant", its.act, on, { inPlaceOf: its.id, cause });
      const [ann, bo] = [await given.read(), await given.read("bo")];
      assert.deepEqual([ann?.unseen, readsOf(ann), ann?.otherwise], [false, [["not_followed"]], []]);
      assert.deepEqual([bo?.unseen, readsOf(bo), bo?.otherwise, bo?.notGiven], [true, [], [], []]);
      // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
      // Where no outcome is stated no cause is, and both are given the same case, and told of the same office.
      const [paper] = laidIn(w, partly);
      given.kept.add(String(paper?.document));
      const same = await given.read("bo");
      assert.deepEqual([same?.unseen, readsOf(same)], [false, [["held_back"]]]);
      assert.deepEqual(same?.determinations, (await given.read())?.determinations);
      // Once it is prepared he may see it still: nothing tells him that a paper out of his sight stands behind it, though a
      // sentence that cites the determination says all of it.
      const seen = async (had: Parameters<typeof given.slot.sees>[3]) =>
        given.slot.sees(await w.as("bo"), TIPS, [{ determination: partly as Id<string> }], had);
      const had = { rules: given.of.rules, rows: [], causes: [] };
      assert.deepEqual([await seen(had), await seen(null)], [[true], [false]]);
      assert.deepEqual(await seen({ ...had, causes: [partly as Id<string>] }), [false]);
      const offices = await given.offices("bo");
      assert.deepEqual([offices?.length, offices], [1, await given.offices()]);
      given.kept.clear();

      const anew = await its.determined("compliant", its.act, on, { inPlaceOf: partly });
      const [now] = rulesOf(w, anew);
      const told = { edition: last.edition, at: { determination: 0, norm: 0 }, reads: "not_followed" };
      const part = partOf(w, its.id);
      const otherwise = { ...now, part, last, read: "not_followed", reads: "followed" };
      assert.deepEqual(await before(), [told, [otherwise]]);

      // Left out, the page says nothing of it.
      given.chosen.rules = [];
      assert.deepEqual(await before(), [null, [{ ...rule, part, last, read: "not_followed", reads: null }]]);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a determination made on another act ends no prepared case, and one on the act of a chosen rule does": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    given.chosen.rules = rulesOf(w, its.id);
    await given.moved();
    await its.determined("noncompliant", await event(w, day("2024-07-01")));
    assert.equal(await given.moved(), false);
    const board = await byBoard(w, its, "compliant");
    assert.equal(await given.moved(), true, "it may have to be named now");

    const named = async (who: "ann" | "bo") => (await given.offices(who))?.map(({ determination }) => determination);
    assert.deepEqual([await named("ann"), await named("bo")], [[its.id], [its.id]]);
    assert.equal(board.id === its.id, false);
  },
});
