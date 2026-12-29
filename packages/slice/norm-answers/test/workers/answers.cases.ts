// What the evidence shows of an act and a norm, as papers are laid before the questions of its list, left out of them and
// removed; what is stated of it; and what a member asks for where something is missing.
import assert from "node:assert/strict";
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { ListPart } from "@civicsmith/found-rule-questions";
import { askHold, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { recordObservation } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import {
  answersWrote,
  askForMissing,
  daysOfAct,
  keepNorms,
  leaveOut,
  mayBeLaid,
  NORM_ANSWERS_PACKAGE,
  normAnswersChangedAfter,
  normAnswersRebuild,
  normNamed,
  normStatement,
  normsHeld,
  normsRead,
  readBeforeLaying,
  removeAnswers,
  stoodFor,
} from "../../contract.ts";
import { runIn } from "../../src/state.ts";
import { HAD, NOTED } from "../../src/tables.ts";
import {
  begun,
  certified,
  contract,
  eventAlso,
  expunge,
  foundThere,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  says,
} from "./support.ts";
import { answersOf, storeOf, world } from "./world.ts";

const told = (w: Parameters<typeof answersOf>[0]) => normAnswersChangedAfter(answersOf(w), null, 100).changes;
export const Cases = casesObject({
  // canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
  "a contract below the limit is laid, the norm asked nothing of it, and the statement gives what that rests on":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper, adoption } = await begun(w, contract("£48,000"));
      const before = await read(w, of);
      assert.equal(before.reads, "undetermined");
      assert.deepEqual(questionOf(before, "over_limit")?.unread, [paper]);
      const lays = await laying(w, paper, "signed_contract", 1, [0]);
      const tried = await w.done("ann", readBeforeLaying, { ...of, question: "over_limit", lays });
      assert.deepEqual(told(w), []);
      const { norm } = await laid(w, of, "over_limit", lays);
      assert.equal(questionOf(norm, "over_limit")?.reads?.reads, "no");
      assert.equal(norm.reads, "asked_nothing");
      assert.deepEqual(
        told(w).map(({ did, by }) => [did, by]),
        [["answered", "ann"]],
      );
      const ann = await w.as("ann");
      const inside = normStatement(answersOf(w), ann, of, null);
      assert.equal(inside.ok, true);
      assert.deepEqual(inside.ok && [inside.value.states.worked.states.is, inside.value.states.actShownBy[0]?.words], [
        "asked_nothing",
        "Signed on 3 March 2026.",
      ]);
      // The mark stands through a firing that changed nothing.
      const [held] = normsHeld(answersOf(w), [of], null);
      await w.pass(25 * 60 * 60 * 1000);
      assert.deepEqual(normsHeld(answersOf(w), [of], null), [held]);
      assert.equal(inside.ok && inside.value.mark, held?.mark);
      // The contract is unread for whether the other party is a public body: nothing goes out until it is laid there too.
      const out = (kept: string | null) => normStatement(answersOf(w), ann, of, (document) => document !== kept);
      const unread = out(null);
      assert.equal(unread.ok ? "stated" : unread.code, "not_publishable");
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      assert.equal(out(null).ok, true);
      assert.equal(out(adoption).ok, false, "whether the norm binds rests on a paper that may not go");
      assert.equal(out(paper).ok, false);
    },

  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  "a contract over the limit, with the clerk's own word that no vote was taken, is not followed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w);
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    const { noVote, noOrder } = await certified(w);
    assert.equal((await laid(w, of, "approved_first", noVote)).norm.reads, "undetermined");
    const { norm } = await laid(w, of, "named_in_order", noOrder);
    assert.equal(norm.reads, "not_followed", JSON.stringify(norm.answers.map(({ reads }) => reads)));
    const [held] = normsHeld(answersOf(w), [of], null);
    // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
    const { part } = ruleList("port-ellery-contracts-over-50000")?.holds as unknown as { readonly part: ListPart };
    assert.equal(part.speaksOf, "the vote before the contract was signed");
    assert.deepEqual("by" in norm.shows && [norm.shows.part, held?.part], [part, part]);
    assert.deepEqual(
      [held?.broken, held?.noted, held?.rests.includes(paper as never)],
      [[part], [{ reads: "not_followed", part }], true],
    );
    assert.deepEqual(
      norm.had.map((one) => [one.outcome, one.part]),
      [["undetermined", part]],
    );
    // The same outcome on another part, as a corrected list may give, is another: the earlier one stays in the history.
    const earlier = { ...part, key: "another" };
    const by = {
      producedBy: { component: NORM_ANSWERS_PACKAGE.name, version: "0" },
      actor: (await w.as("ann")).caller,
    };
    transact(storeOf(w), by, (tx) => ({
      ok: true,
      value: runIn(tx, sql`UPDATE ${NOTED} SET part = ${JSON.stringify(earlier)}`),
    }));
    // Before that is noted it is told by what was noted last, and by the documents of both.
    const [moved] = normsHeld(answersOf(w), [of], null);
    assert.deepEqual(
      [moved?.broken, moved?.noted, moved?.rested.includes(paper as never)],
      [[part, earlier], [{ reads: "not_followed", part: earlier }], true],
    );
    const { document: note } = await bring(w, "The office was open on 3 March 2026.");
    await eventAlso(w, of.event, note, "2026-03-03");
    await w.pass(25 * 60 * 60 * 1000);
    assert.deepEqual(
      (await read(w, of)).had.map((one) => [one.outcome, one.part]),
      [
        ["not_followed", earlier],
        ["undetermined", part],
      ],
    );
    // A part on which it came to read as followed is broken no more, though its list asks about another by now, and
    // though nobody could tell of it later.
    const [last] = (await read(w, of)).had;
    const broken = (outcome: string) => {
      transact(storeOf(w), by, (tx) => ({
        ok: true,
        value: runIn(
          tx,
          sql`INSERT INTO ${HAD} (project, pair, outcome, list, version, part, from_at, until_at, moved, by_what, documents) SELECT project, pair, ${outcome}, list, version, part, ${last?.until ?? ""}, ${last?.until ?? ""}, moved, by_what, documents FROM ${HAD} WHERE outcome = 'not_followed' LIMIT 1`,
        ),
      }));
      return normsHeld(answersOf(w), [of], null)[0]?.broken;
    };
    assert.deepEqual(broken("followed"), [part]);
    assert.deepEqual(broken("undetermined"), [part]);
  },

  // canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
  "a paper is left out for what the copy can look into, and never where what is asked stands in it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const { norm } = await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const [first] = questionOf(norm, "over_limit")?.laid ?? [];
    const what = { laid: first?.laid };
    const refused = (question: string, of_: object, why: string, words?: string) =>
      w.refused("ann", leaveOut, leaving(of, question, of_, why, words));
    // The refusal tells what was found, in which document, and where.
    const found = (why: string) => foundThere(w, leaving(of, "over_limit", what, why));
    assert.deepEqual(await found("says_nothing"), [
      "reads_there",
      [paper],
      { reason: "says_what_is_asked", words: "The total price is £48,000.", para: 1 },
    ]);
    const [, , holds] = await found("other_kind");
    assert.equal(holds.reason, "holds_words_of_kind");
    assert.ok(holds.words);
    assert.deepEqual(await found("another_act"), ["reads_there", [paper], { reason: "shows_the_act" }]);
    assert.equal(await refused("over_limit", { document: paper }, "other_kind"), "nothing_to_leave_out");
    // A second paper that attests the act and says nothing of a price.
    const { document: note } = await bring(w, "The signed page was filed on 3 March 2026.");
    await eventAlso(w, of.event, note, "2026-03-03");
    const waits = await read(w, of);
    assert.deepEqual([waits.reads, questionOf(waits, "over_limit")?.unread], ["undetermined", [note]]);
    const accusing = "The council violated the bylaw.";
    assert.equal(await refused("over_limit", { document: note }, "says_nothing", accusing), "words_accuse");
    // A quotation says so only where a piece that the act names has its words.
    const quoted = leaving(
      of,
      "over_limit",
      { document: note },
      "says_nothing",
      'It isn\'t "violated the bylaw".',
    ) as object;
    const by = async (document: string) => ({ ...quoted, shownBy: [await passage(w, document, 0)] }) as never;
    const { document: letter } = await bring(w, "The auditor writes that the council violated the bylaw in May.");
    assert.equal(await w.refused("ann", leaveOut, quoted as never), "words_accuse");
    assert.equal(await w.refused("ann", leaveOut, await by(note)), "words_accuse");
    const account = await w.done("ann", recordObservation, {
      ...{ words: "The auditor told me that the council violated the bylaw in May.", observedAt: "2026-05-20" },
      ...{ where: "the hall", basis: "I was there", relays: null, project: null, draft: null },
    });
    // A member's own account may be shown, and gives no quotation its words.
    const told = { document: String(account.observation), address: String(account.address) };
    const heard = { ...quoted, shownBy: [told] } as never;
    assert.equal(await w.refused("ann", leaveOut, heard), "words_accuse");
    const left = await w.done("ann", leaveOut, leaving(of, "over_limit", { document: note }, "says_nothing"));
    const [out] = questionOf(left.norm, "over_limit")?.leftOut ?? [];
    assert.deepEqual([left.norm.reads, out?.checked, out?.says.words], ["asked_nothing", true, "It says so itself."]);
    assert.deepEqual(
      left.norm.had.map(({ outcome }) => outcome),
      ["undetermined", "asked_nothing"],
    );
    const quoting = { ...((await by(letter)) as object), question: "with_public_body" } as never;
    assert.equal(questionOf((await w.done("ann", leaveOut, quoting)).norm, "with_public_body")?.leftOut.length, 1);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "what is removed for good gives no outcome, nor does a fresh copy of what is left": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const { document: amendment } = await bring(w, "Signed again.\n\nThe total price is £72,000.");
    const { norm } = await laid(w, of, "over_limit", await laying(w, amendment, "signed_contract", 1, [0]));
    assert.equal(norm.reads, "undetermined");
    await expunge(w, amendment);
    const gone = await read(w, of);
    assert.equal(gone.reads, "undetermined");
    assert.equal(questionOf(gone, "over_limit")?.reads?.why.includes("evidence_removed"), true);
    await w.settle();
    const { document: copy } = await bring(w, `${contract("£48,000")} `);
    const again = await laid(w, of, "over_limit", await laying(w, copy, "signed_contract", 1, [0]));
    assert.equal(again.norm.reads, "undetermined");
    assert.equal(again.norm.removedSince, 1);
    assert.equal(typeof questionOf(again.norm, "over_limit")?.removed, "string");
    assert.deepEqual(w.keeps(NORM_ANSWERS_PACKAGE, "72,000"), []);
    const { document: other } = await bring(
      w,
      "Signed on 3 March 2026 in the mayor's room.\n\nThe total price is £48,000.",
    );
    const ended = await laid(w, of, "over_limit", await laying(w, other, "signed_contract", 1, [0]));
    assert.equal(ended.norm.reads, "asked_nothing");
  },

  // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
  "a question of the team's is asked for one thing missing, and for nothing that isn't": async (state, env) => {
    const w = world(state, env);
    const { of } = await begun(w);
    const by = { ask: says("Where is the signed contract?"), acknowledged: [] };
    const asked = await w.done("ann", askForMissing, { ...of, needs: { question: "over_limit" }, by });
    assert.deepEqual(asked.norm.asked, [{ needs: { question: "over_limit" }, question: asked.question }]);
    assert.equal(await w.refused("ann", askForMissing, { ...of, needs: "binds", by }), "nothing_missing");
    assert.equal(await w.refused("dee", askForMissing, { ...of, needs: "binds", by }), "event_unknown");
  },

  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  "a look through the minutes, held for each day listed and silent on the contract, shows that no vote was taken":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, `${contract("£72,000")}\n\n24-118\n\nDray and Sons`);
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const calendar = await capture(
        w,
        "https://minutes.port-ellery.example/entry/1",
        "Calendar of sittings.\n\n3 January 2017\n\n5 May 2020\n\n10 March 2026",
      );
      const minutes = async (n: number, date: string) =>
        (await bring(w, `Minutes of the sitting of ${date}. Confirmed.\n\nItem ${n}: the roof of the hall.`)).document;
      const [first, second, last] = [
        await minutes(1, "3 January 2017"),
        await minutes(2, "5 May 2020"),
        await minutes(3, "10 March 2026"),
      ];
      const as = async (document: string, kind: string) => ({
        ...{ document, as: kind, dated: null },
        marks: [await passage(w, document, 0)],
      });
      const lays = {
        lays: "look" as const,
        listed: [await as(calendar.document, "calendar_of_sittings")],
        held: [
          { day: "2017-01-03", of: await as(first, "confirmed_minutes") },
          { day: "2020-05-05", of: await as(second, "confirmed_minutes") },
          { day: "2026-03-10", of: await as(last, "confirmed_minutes") },
        ],
        terms: [
          { term: "contract_number", piece: await passage(w, paper, 3) },
          { term: "other_party", piece: await passage(w, paper, 4) },
        ],
      };
      const ann = await w.as("ann");
      assert.equal((await mayBeLaid(answersOf(w), ann, { ...of, question: "approved_first" }, lays)).ok, true);
      const { norm } = await laid(w, of, "approved_first", lays as never);
      const silent = questionOf(norm, "approved_first");
      assert.equal(silent?.reads?.reads, "no", JSON.stringify(silent?.reads));
      const ends = (await laid(w, of, "named_in_order", lays as never)).norm;
      assert.equal(ends.reads, "not_followed", JSON.stringify(questionOf(ends, "named_in_order")?.reads));
      assert.deepEqual("reaches" in ends.shows && ends.shows.reaches, [{ record: "minute_book", to: "2026-03-10" }]);
    },

  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "a norm is held from the asking of a package above, told as it moves, and a reason's words are removed for good":
    async (state, env) => {
      const w = world(state, env);
      const answers = answersOf(w);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const ann = await w.as("ann");
      assert.equal(normNamed(answers, ann, of).ok, true);
      assert.deepEqual(daysOfAct(answers, of.event as never), { first: "2026-03-03", last: "2026-03-03" });
      const within = (work: (tx: Transaction) => unknown) =>
        transact(
          storeOf(w),
          { producedBy: { component: NORM_ANSWERS_PACKAGE.name, version: "0" }, actor: ann.caller },
          (tx) => ({
            ok: true,
            value: work(tx),
          }),
        );
      within((tx) => keepNorms(answers, tx, [of]));
      assert.deepEqual(told(w), []);
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      assert.deepEqual(
        told(w).map(({ did, had }) => [did, had]),
        [["restated", "undetermined"]],
      );
      // A paper that comes to attest the act is met by the round of the day, and no member need look.
      const { document: note } = await bring(w, "The signed page was filed on 3 March 2026 by Whistlejack.");
      await eventAlso(w, of.event, note, "2026-03-03");
      await w.pass(25 * 60 * 60 * 1000);
      assert.deepEqual(
        told(w).map(({ did, had, by }) => [did, had, by]),
        [
          ["restated", "undetermined", "ann"],
          ["restated", "asked_nothing", null],
        ],
      );
      const secret = "It only says that Whistlejack filed it.";
      await w.done("ann", leaveOut, leaving(of, "over_limit", { document: note }, "says_nothing", secret));
      const [read_] = normsRead(answers, ann, [of]);
      const act = read_?.ok === true ? (questionOf(read_.value, "over_limit")?.leftOut[0]?.says.act ?? "") : "";
      const { document: other } = await bring(w, "Signed for the quay.\n\nThe total price is £48,000.");
      const { laid: apart } = await laid(w, of, "over_limit", await laying(w, other, "signed_contract", 1, [0]));
      const beside = leaving(of, "over_limit", { laid: apart }, "another_act", secret);
      const { norm: left } = await w.done("ann", leaveOut, beside);
      const alone = questionOf(left, "over_limit")?.leftOut.find(({ why }) => why === "another_act")?.says.act ?? "";
      assert.equal(answersWrote(answers, ann, act)?.stands, true);
      const ground = { ground: "unlawful_to_hold" } as const;
      const refused = await askHold(storeOf(w), { form: "bundle", bundle: of.project as never }, (hold) =>
        within((tx) => removeAnswers(answers, tx, ann, [act, alone], { ground, hold, reason: "It may not be held." })),
      );
      assert.deepEqual(refused, { ok: true, value: null });
      assert.deepEqual(w.keeps(NORM_ANSWERS_PACKAGE, "Whistlejack"), []);
      assert.equal(answersWrote(answers, ann, act)?.stands, false);
      assert.deepEqual(stoodFor(answers, of, null, null)?.lacks.reasonsGone, ["over_limit"]);
      assert.equal((await read(w, of)).reads, "asked_nothing");
      const { rebuild } = normAnswersRebuild(answers);
      assert.equal(rebuild(null), null);
      await w.pass(1000);
      assert.equal((await read(w, of)).reads, "asked_nothing");
    },
});
