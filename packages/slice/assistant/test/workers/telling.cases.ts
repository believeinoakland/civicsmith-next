import assert from "node:assert/strict";
import { expungeDocument, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { addressStands, ownSearches, RUN_WEB_PACKAGE, showDocument, tryAddress } from "@civicsmith/slice-run-web";
import { followQuestion } from "@civicsmith/slice-steps";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, id, MINUTE, TIPS, value } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  ASSISTANT_PACKAGE,
  answersJudged,
  answerTaken,
  assistantExpungedUnderHold,
  attendRun,
  draftMade,
  expungeFromAssistant,
  finds,
  judgeAnswer,
  proposedAndCited,
  readRun,
  registerProposalsCited,
  runLog,
  runProgress,
  runSeen,
  runs,
  stopRun,
} from "../../contract.ts";
import { rest } from "../../src/read.ts";
import { runIn } from "../../src/state.ts";
import { DRAFT, EXPUNGED, FIND, FIND_WORDS, WORK } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { wordsOf } from "../../src/words.ts";
import { asksOf, composed, driver, NOTES, PAID, PLAN, READS } from "./driver.ts";

const KEPT_IN = "The consultant was paid twice.";
const WHY = { ground: "confidential" } as const;
/** What a run that only proposes writes. */
const raises = (proposals: readonly object[]) => ({ suggests: [], proposals });
const words = (result: { readonly is: string } | null) =>
  result !== null && "sentences" in result
    ? (result.sentences as readonly { readonly words: string }[]).map((one) => one.words)
    : null;

/** A driver by which a run reads each document given, at the words it gives, and writes its answer. */
function telling(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, desk, held, ordered, did, uses } = d;
  w.now.door.set(READS, (args) => ("asks" in (args as object) ? {} : (args as { document: string; words: string })));
  type Read = { readonly document: string; readonly words: string };
  const reads = async (run: string, ...read: readonly (Read | { readonly asks: string })[]) => {
    const look = await ordered(run, did(await ordered(run), { ...PLAN, understood: "You ask what the audit cost." }));
    for (const [n, one] of read.entries()) await uses(run, look, `use-${n}`, READS, one as unknown as JsonValue);
    return ordered(run, did(look, NOTES));
  };
  const answers = async (run: string, read: readonly Read[], says: object) => {
    const compose = await reads(run, ...read);
    const after = await desk.next(held(run), did(compose, says));
    // One that checks looks again until nothing is left to look for.
    if (!("halt" in after)) assert.deepEqual(await desk.next(held(run), did(after, { looks: [] })), { halt: true });
    assert.deepEqual(d.ends(run), { why: "halt" in after ? "finished" : "nothing_new" });
  };
  const quotes = ({ document, words: said }: Read) => ({
    ...{ words: `"${said}"`, says: "quote" },
    rests: [{ on: "words", document, address: "p1", quote: said }],
  });
  return { ...d, reads, answers, quotes };
}

export const Cases = casesObject({
  // canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
  // canon:m3nb22 — A count is a disclosure
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a run is read by its member, a teammate who administers, one outside, and its member after leaving, each as they may":
    async (state, env) => {
      const { w, begin, answers, quotes } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const inTips = { document: (await bring(w, KEPT_IN)).document, words: KEPT_IN };
      await limit(w, inTips.document, [id(TIPS)]);
      w.now.door.set("surface_question", () => ({ made: { thing: `INQ-${raised.push("")}` } }));
      const raised: string[] = [];
      const asks = await begin({}, "bo");
      await answers(asks, [open, inTips], composed([quotes(open), quotes(inTips)]));
      const checks = await begin({ asked: { is: "check" } }, "bo");
      await answers(checks, [open, inTips], raises([asksOf(open.document), asksOf(inTips.document)]));

      const listed = async (who: string) =>
        (await w.done(who, runs, { over: { kind: "project", item: TIPS }, open: false, after: null, limit: 9 })).items;
      // Its member: all of both, and what they cost and allowed.
      assert.deepEqual(
        (await listed("bo")).map(({ run, own }) => [run, own !== null]),
        [
          [checks, true],
          [asks, true],
        ],
      );
      const whole = await w.done("bo", runProgress, { run: asks });
      assert.deepEqual(words(whole.result), [`"${PAID}"`, `"${KEPT_IN}"`]);
      assert.deepEqual([whole.looks, whole.pages, whole.result?.withheld], [2, 2, []]);
      // A teammate: the one that is shared, and nothing of what was asked, paid or refused.
      const [seen, ...more] = await listed("ann");
      assert.deepEqual([seen?.run, seen?.own, seen?.did.looks, seen?.made.length, more], [checks, null, 2, 2, []]);
      assert.equal(await w.refused("ann", readRun, { run: asks }), "run_absent");
      assert.equal(await w.refused("ann", runProgress, { run: checks }), "run_absent");
      // One outside, as of a run that never was.
      assert.deepEqual(await listed("dee"), []);
      const sees = runSeen(w.assistant);
      for (const run of [asks, checks, "RUN-99"]) {
        assert.deepEqual([sees(await w.as("dee"), id(run)), sees(await w.as("ann"), id(run))], [false, run === checks]);
        assert.equal(await w.refused("dee", readRun, { run }), "run_absent");
        assert.equal(await w.refused("dee", runLog, { run, after: null, limit: 9 }), "run_absent");
        assert.equal(await w.refused("dee", proposedAndCited, { run }), "run_absent");
      }

      // The address by which a member may search themselves holds the words, and goes with them.
      const searched = [{ words: KEPT_IN, came: "refused", results: null, engine: null }] as never;
      const made = { ai: "ai-1" as never, call: "call-of-search", at: at(w.clock.now()), searched };
      await ownSearches(w.start.web, { run: asks as never, answer: 1 }, made);
      const searches = async () =>
        (await w.done("bo", runProgress, { run: asks })).searches.map((one) => [one.words, one.ownBrowser !== null]);
      assert.deepEqual(await searches(), [[KEPT_IN, true]]);
      const tips = w.here.projects.get(TIPS) ?? assert.fail("no project");
      tips.joined.delete("bo");
      assert.deepEqual(await searches(), [[null, false]]);
      const left = await w.done("bo", runProgress, { run: asks });
      assert.deepEqual([words(left.result), left.result?.withheld], [[`"${PAID}"`], ["left_project"]]);
      assert.deepEqual([left.understood, left.looks, left.pages], [null, 1, 1]);
      const own = await w.done("bo", readRun, { run: checks });
      assert.deepEqual([own.conditions.bar, own.made.length, own.own?.bounds.looks.consumed], ["withheld", 0, 1]);
      assert.equal(await w.refused("bo", stopRun, { run: asks }), "run_closed");
      const taken = { run: asks, mark: left.mark ?? "" };
      await w.done("bo", answerTaken, taken);
      await w.done("bo", answerTaken, taken);
      assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, PAID).length, 1);
      assert.equal((await w.done("bo", runProgress, { run: asks })).mark, null);
    },

  // canon:7z23py — Transcripts are internal notes, never in the record
  "what was said goes once a device has it, else a day after the end, and stays under a litigation hold": async (
    state,
    env,
  ) => {
    const { w, begin, answers, quotes } = telling(state, env);
    await w.ready();
    const open = { document: (await bring(w, PAID)).document, words: PAID };
    const one = async () => {
      const run = await begin();
      await answers(run, [open], composed([quotes(open)]));
      return run;
    };
    const taken = await one();
    const { mark, result } = await w.done("ann", runProgress, { run: taken });
    assert.equal(result?.is, "answer");
    assert.equal(await w.refused("ann", answerTaken, { run: taken, mark: "f".repeat(64) }), "mark_unknown");
    w.here.hold = true;
    await w.done("ann", answerTaken, { run: taken, mark: mark ?? "" });
    assert.deepEqual(
      ["What was paid", PAID, "audit cost"].flatMap((said) => w.keeps(ASSISTANT_PACKAGE, said)),
      [],
    );

    const held = await one();
    assert.equal((await w.done("ann", readRun, { run: held })).own?.forgottenAt, null);
    await w.pass(3 * DAY);
    assert.equal((await w.done("ann", runProgress, { run: held })).result?.is, "answer");
    w.here.hold = false;
    await w.pass(DAY);
    const gone = await w.done("ann", runProgress, { run: held });
    assert.deepEqual([gone.result, gone.mark, gone.understood, gone.looks], [null, null, null, 1]);
    assert.deepEqual((await w.done("ann", readRun, { run: held })).own?.asked, null);

    const over = await one();
    const goes = (await w.done("ann", readRun, { run: over })).own?.forgottenAt;
    assert.equal(goes, at(w.clock.now() + DAY));
    await w.pass(DAY);
    assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, PAID), []);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a member removes a run's words for good, which ends it, and a hold stops that on the confidential ground alone":
    async (state, env) => {
      const { w, own, begin, reads, kept, ends } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const run = await begin();
      await reads(run, open);
      own.transact(null, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${DRAFT} (draft, n, at, member, words) VALUES ('DRAFT-1', ${kept(run).n}, '', 'ann', 'a digest')`,
        );
        return accept(true);
      });
      const what = { run };
      const asked = { what, ground: WHY, reason: "It names a source." };
      assert.equal(await w.refused("bo", expungeFromAssistant, asked), "nothing_there");
      assert.equal(await w.refused("ann", expungeFromAssistant, { ...asked, reason: " " }), "words_malformed");
      const demanded = { ground: "lawful_demand", demandKind: "none such", demand: "A letter." } as const;
      assert.equal(
        await w.refused("ann", expungeFromAssistant, { ...asked, ground: demanded }),
        "demand_kind_unlisted",
      );
      w.here.hold = true;
      assert.equal(await w.refused("ann", expungeFromAssistant, asked), "hold_in_place");
      assert.equal(ends(run), undefined);
      await w.done("ann", expungeFromAssistant, { ...asked, ground: { ground: "unlawful_to_hold" } });
      assert.deepEqual(ends(run), { why: "stopped" });
      assert.deepEqual(
        ["What was paid", PAID, "audit cost", "a digest"].flatMap((said) => w.keeps(ASSISTANT_PACKAGE, said)),
        [],
      );
      assert.deepEqual(
        [draftMade(w.assistant, "DRAFT-1" as never)?.words, own.rows(sql`SELECT n FROM ${WORK}`).length],
        [null, 0],
      );
      const { removed, next } = assistantExpungedUnderHold(w.assistant, null, 10);
      assert.deepEqual(
        removed.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[TIPS, "unlawful_to_hold", "ann", "in_place"]],
      );
      // Given again it finds nothing, says nothing new, and answers the same.
      w.here.hold = false;
      assert.deepEqual(await w.done("ann", expungeFromAssistant, asked), { expunged: true });
      assert.deepEqual(assistantExpungedUnderHold(w.assistant, next, 10), { removed: [], next });
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a document expunged goes from an answer that waits, from a run at work and from what is given back of one that read it":
    async (state, env) => {
      const { w, begin, reads, answers, quotes, ordered, kept } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const gone = { document: (await bring(w, KEPT_IN)).document, words: KEPT_IN };
      const waits = await begin();
      await answers(waits, [open, gone], composed([quotes(open), quotes(gone)]));
      const before = [
        { by: "member", words: "And before that?", run: waits },
        { by: "assistant", words: KEPT_IN, run: waits },
      ] as const;
      const follows = await begin({ asked: { is: "ask", words: "Who signed it?", before } });
      const works = await begin();
      const step = (await reads(works, open, gone)).step;

      await w.done("ann", expungeDocument, { document: gone.document, ground: WHY, reason: "It names a source." });
      await w.settle();
      assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, KEPT_IN), []);
      const { result } = await w.done("ann", runProgress, { run: waits });
      assert.deepEqual([words(result), result?.withheld], [[`"${PAID}"`], ["no_longer_seen"]]);
      const asked = (await w.done("ann", readRun, { run: follows })).own?.asked;
      assert.deepEqual(asked, { is: "ask", words: "Who signed it?", before: [before[0]] });
      const anew = await ordered(works);
      assert.notEqual(anew.step, step);
      assert.deepEqual([kept(works).work?.stepName, JSON.stringify(anew.soFar).includes(PAID)], ["compose", true]);
      assert.ok(!JSON.stringify(anew).includes(KEPT_IN));
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a document that goes just before an answer is sent takes its own sentences alone, and the address of a sign-in with it":
    async (state, env) => {
      const { w, own, desk, begin, reads, quotes, ordered, kept, held, did, uses, ends } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const page = "https://port.example/minutes/2024";
      const { document } = await capture(w, "https://port.example/index", `See ${page}`);
      const gone = { document, words: `See ${page}` };
      // A stop comes once each has written its answer, and before that is sent.
      const composedAlone = async () => {
        const run = await begin();
        const compose = await reads(run, open, gone);
        const { transact } = own;
        Object.assign(own, {
          transact: (...given: Parameters<typeof transact>) => {
            const answer = transact.apply(own, given);
            if (kept(run).work?.stepName === "send") throw new Error("a stop");
            return answer;
          },
        });
        await assert.rejects(desk.next(held(run), did(compose, composed([quotes(open), quotes(gone)]))));
        Object.assign(own, { transact });
        return run;
      };
      const [first, second] = [await composedAlone(), await composedAlone()];
      const signsIn = async (run: string, name: string, page: string) => {
        const place = { site: "port.example", whose: "own" };
        const takes = { address: page, words: null, page: "as_served", signIn: { place, opening: null } };
        assert.deepEqual(await uses(run, await ordered(run), name, "request_capture", takes), { halt: true });
      };
      const waiting = await begin();
      const look = await ordered(waiting, did(await ordered(waiting), PLAN));
      w.now.door.set(READS, () => gone);
      await uses(waiting, look, "use-0");
      await signsIn(waiting, "use-1", page);
      const wait = async (run = waiting) => {
        const { state: stands } = await w.done("ann", runProgress, { run });
        return stands.state === "waiting" ? stands.wait : stands.state;
      };
      assert.deepEqual(await wait(), { for: "login", address: page, directed: null });

      await w.done("ann", expungeDocument, { document, ground: WHY, reason: "It names a source." });
      assert.deepEqual(await wait(), { for: "login", address: null, directed: null });
      // One finds it gone as the worker asks on, the other as the consumer removes it.
      assert.deepEqual(await desk.next(held(first), null), { halt: true });
      await w.settle();
      for (const run of [first, second]) {
        if (ends(run) === undefined) assert.deepEqual(await desk.next(held(run), null), { halt: true });
        assert.deepEqual(ends(run), { why: "finished" });
        const { result } = await w.done("ann", runProgress, { run });
        assert.deepEqual([words(result), result?.withheld], [[`"${PAID}"`], ["no_longer_seen"]]);
      }
      // An address that it finds elsewhere since is told, whatever went before.
      assert.equal(await wait(), "working");
      const other = "https://harbor.example/minutes/2024";
      const elsewhere = await capture(w, "https://harbor.example/index", `See ${other}`);
      showDocument(w.start.web, waiting as never, id(elsewhere.document), [other]);
      await signsIn(waiting, "use-2", other);
      assert.deepEqual(await wait(), { for: "login", address: other, directed: null });
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what was read in a letter before a passage went from it is told to nobody and removed, and what was read since stays":
    async (state, env) => {
      const { w, own, desk, begin, reads, answers, quotes, held, ordered, kept, uses, did } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const source = (await bring(w, KEPT_IN)).document;
      const letter = {
        document: (await capture(w, "https://harbor.example/letter.txt", `${KEPT_IN} Yours, the team.`)).document,
        words: KEPT_IN,
      };
      const since = { document: letter.document, words: "Yours, the team, https://harbor.example/team.txt" };
      value(registerSentLetters(w.start.withholding, (document) => document === letter.document));
      const waits = await begin();
      await answers(waits, [open, letter], composed([quotes(open), quotes(letter)]));
      const searched = [{ words: KEPT_IN, came: "refused", results: null, engine: null }] as never;
      const made = { ai: "ai-1" as never, call: "call-of-search", at: at(w.clock.now()), searched };
      await ownSearches(w.start.web, { run: waits as never, answer: 1 }, made);
      const before = [{ by: "assistant", words: KEPT_IN, run: waits }] as const;
      const follows = await begin({ asked: { is: "ask", words: "Who signed it?", before } });
      const works = await begin();
      // What its AI asks next quotes the letter, though what that answers is of no document.
      const { step } = await reads(works, open, letter, { asks: KEPT_IN });
      // An address made from one that the letter showed tells of that one.
      showDocument(w.start.web, works as never, id(letter.document), ["https://harbor.example/2026-01.txt"]);
      const ann = await w.as("ann");
      value(tryAddress(w.start.web, ann, works as never, "https://harbor.example/2026-02.txt" as never, "read"));
      const tried = async () => (await w.done("ann", readRun, { run: works })).own?.tried.length;
      assert.equal(await tried(), 1);
      const question = await opened(w, "What did the audit cost?");
      const finding = (find: string, found: string, how: string) =>
        own.transact(null, (tx) => {
          const now = own.instant();
          runIn(
            tx,
            sql`INSERT INTO ${FIND} (find, question, found, bears, false_alarms, at) VALUES (${find}, ${question}, ${found}, 'unclear', '{}', ${now})`,
          );
          runIn(
            tx,
            sql`INSERT INTO ${FIND_WORDS} (find, question, how, why) VALUES (${find}, ${question}, ${how}, 'We knew of it.')`,
          );
          const of = { documents: [id(letter.document)], things: [], work: [] };
          return accept(rest(tx, kept(waits), 1, { role: "found", id: find }, of, now));
        });
      finding("AFIND-1", open.document, KEPT_IN);

      await w.done("ann", expungeDocument, { document: source, ground: WHY, reason: "It names a source." });
      const words = [{ of: source }, " Yours, the team."];
      const going = { document: letter.document, words } as never;
      value(await removePassage(w.start.withholding, await w.as("bo"), going));
      w.clock.advance(MINUTE);
      // Nothing was removed yet, and nobody is told it.
      assert.ok(w.keeps(ASSISTANT_PACKAGE, KEPT_IN).length > 0);
      const told = async () => {
        const { result, looks, searches } = await w.done("ann", runProgress, { run: waits });
        const asked = (await w.done("ann", readRun, { run: follows })).own?.asked;
        const { items } = await w.done("ann", finds, { questions: [question], aside: false, after: null, limit: 9 });
        return [
          ...[result?.withheld, looks, searches.map((one) => one.words)],
          ...[asked, items.map(({ find, signal }) => [find, signal.how])],
          result !== null && "sentences" in result ? result.sentences.map((one) => one.words) : null,
        ];
      };
      const without = [
        ...[["no_longer_seen"], 2, [null]],
        ...[{ is: "ask", words: "Who signed it?", before: [] }, [["AFIND-1", null]]],
        [`"${PAID}"`],
      ];
      assert.deepEqual(await told(), without);
      assert.equal(await tried(), 0);
      // The run at work begins its step anew without it, and reads the letter as it now stands.
      assert.deepEqual(await desk.next(held(works), null), { halt: true });
      const anew = await ordered(works);
      assert.notEqual(anew.step, step);
      assert.ok(!JSON.stringify(anew).includes(KEPT_IN));
      own.transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${WORK} SET step_name = 'look' WHERE n = ${kept(works).n}`);
        return accept(true);
      });
      w.now.door.set(READS, () => since);
      await uses(works, anew, "use-since");
      finding("AFIND-2", letter.document, "It is signed.");

      await w.settle();
      for (const owner of [ASSISTANT_PACKAGE, RUN_WEB_PACKAGE]) assert.deepEqual(w.keeps(owner, KEPT_IN), []);
      const [found, ...rests] = [(await told())[4], ...(await told()).toSpliced(4, 1)];
      assert.deepEqual(found, [
        ["AFIND-2", "It is signed."],
        ["AFIND-1", null],
      ]);
      assert.deepEqual(rests, without.toSpliced(4, 1));
      assert.equal(own.rows(sql`SELECT why FROM ${FIND_WORDS} WHERE why IS NOT NULL`).length, 2);
      const still = await ordered(works);
      assert.deepEqual([still.step, JSON.stringify(still.soFar).includes(since.words)], [anew.step, true]);
      const stands = addressStands(w.start.web, ann, works as never, "https://harbor.example/team.txt" as never);
      assert.deepEqual([stands?.is, await tried()], ["found", 0]);
      // What it answers now rests on nothing that went, so it is told whole.
      const says = { ...composed([quotes(open)]), asksBack: "Which part of it matters to you?" };
      const compose = await ordered(works, did(still, NOTES));
      assert.deepEqual(await desk.next(held(works), did(compose, says)), { halt: true });
      const { result: whole } = await w.done("ann", runProgress, { run: works });
      assert.deepEqual([whole?.withheld, whole?.is === "answer" && whole.asksBack], [[], says.asksBack]);
      const acts = own.rows(sql`SELECT DISTINCT by_actor, ground FROM ${EXPUNGED}`);
      assert.deepEqual(
        acts.map((row) => [row.by_actor, row.ground]),
        [["ann", "confidential"]],
      );
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what quotes a document expunged is answered to nobody while a hold keeps it, and goes once that ends": async (
    state,
    env,
  ) => {
    const { w, begin, answers, quotes } = telling(state, env);
    await w.ready();
    const gone = { document: (await bring(w, KEPT_IN)).document, words: KEPT_IN };
    const waits = await begin();
    await answers(waits, [gone], composed([quotes(gone)]));
    const before = [{ by: "assistant", words: KEPT_IN, run: waits }] as const;
    const follows = await begin({ asked: { is: "ask", words: "Who signed it?", before } });
    await w.done("ann", expungeDocument, { document: gone.document, ground: WHY, reason: "It names a source." });
    w.here.hold = true;
    await w.settle();
    await w.pass(2 * DAY);
    assert.equal(w.keeps(ASSISTANT_PACKAGE, KEPT_IN).length, 1);
    const { result } = await w.done("ann", runProgress, { run: waits });
    assert.deepEqual([words(result), result?.withheld], [[], ["no_longer_seen"]]);
    const asked = async () => (await w.done("ann", readRun, { run: follows })).own?.asked;
    assert.deepEqual(await asked(), { is: "ask", words: "Who signed it?", before: [] });
    w.here.hold = false;
    await w.pass(DAY);
    assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, KEPT_IN), []);
    // The other run ended meanwhile, since no worker drove it, and its own words went once the hold did.
    assert.equal(await asked(), null);
  },

  // canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a find is told to whoever follows its question, and its words are removed for good by whoever sees it": async (
    state,
    env,
  ) => {
    const { w, own, begin, kept } = telling(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    const { document: inTips } = await bring(w, KEPT_IN);
    await limit(w, inTips, [id(TIPS)]);
    const question = await opened(w, "What did the audit cost?");
    for (const who of ["ann", "dee"]) await w.done(who, followQuestion, { question, follow: true });
    const run = kept(await begin());
    own.transact(null, (tx) => {
      const alarms = JSON.stringify({ met: 1, of: 9, low: 0, high: 1 });
      for (const [find, found] of [
        ["AFIND-1", document],
        ["AFIND-2", inTips],
      ] as const) {
        runIn(
          tx,
          sql`INSERT INTO ${FIND} (find, question, found, bears, false_alarms, at) VALUES (${find}, ${question}, ${found}, 'cuts_against', ${alarms}, ${at(w.clock.now())})`,
        );
        runIn(
          tx,
          sql`INSERT INTO ${FIND_WORDS} (find, question, how) VALUES (${find}, ${question}, 'It was judged so.')`,
        );
        // What its AI had read, which whoever removes its words may see too.
        rest(tx, run, 1, { role: "found", id: find }, { documents: [id(found)], things: [], work: [] }, own.instant());
      }
      return accept(true);
    });
    assert.deepEqual(await w.items("bo", ASSISTANT_PACKAGE), []);
    const told = async (who: string) => (await w.items(who, ASSISTANT_PACKAGE)).map(({ subject }) => subject.id);
    assert.deepEqual([await told("ann"), await told("dee")], [["AFIND-1", "AFIND-2"], ["AFIND-1"]]);
    const asked = (find: string) => ({ what: { find }, ground: WHY, reason: "It names a source." });
    assert.equal(await w.refused("dee", expungeFromAssistant, asked("AFIND-2")), "nothing_there");
    w.here.hold = true;
    assert.equal(await w.refused("ann", expungeFromAssistant, asked("AFIND-1")), "hold_in_place");
    w.here.hold = false;
    for (const find of ["AFIND-1", "AFIND-2"]) await w.done("ann", expungeFromAssistant, asked(find));
    assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, "judged so"), []);
    // That it was found stays known, so that exploring again raises none anew.
    assert.deepEqual(await told("ann"), ["AFIND-1", "AFIND-2"]);
  },

  // canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
  // canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
  // canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
  "a verdict on an answer is kept once its words are gone and counts by month, and what was cited is asked of its holder":
    async (state, env) => {
      const { w, begin, answers, quotes } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const run = await begin();
      await answers(run, [open], composed([quotes(open)]));
      const { mark } = await w.done("ann", runProgress, { run });
      const of = { run, mark: mark ?? "" };
      await w.done("ann", judgeAnswer, { ...of, right: false, because: "misread" });
      await w.done("ann", answerTaken, of);
      const second = await begin();
      await answers(second, [open], composed([quotes(open)]));
      const other = { run: second, mark: (await w.done("ann", runProgress, { run: second })).mark ?? "" };
      await w.done("ann", judgeAnswer, { ...other, right: true, because: null });
      assert.equal(
        await w.refused("ann", judgeAnswer, { ...of, run: second, right: true, because: null }),
        "mark_unknown",
      );
      const { part } = (await w.done("ann", readRun, { run })).conditions;
      const [month, ...more] = await w.done("bo", answersJudged, { part });
      assert.deepEqual([month?.right.met, month?.right.of, month?.wrong.misread, more], [1, 2, 1, []]);
      assert.deepEqual([month?.right.low.toFixed(2), month?.right.high.toFixed(2)], ["0.09", "0.91"]);
      assert.deepEqual(await w.done("dee", answersJudged, { part }), []);

      w.now.door.set("surface_question", () => ({ made: { thing: "INQ-1" } }));
      const checks = await begin({ asked: { is: "check" } });
      await answers(checks, [open], raises([asksOf(open.document)]));
      const none = (await w.done("ann", runProgress, { run: checks })).mark ?? "";
      assert.equal(
        await w.refused("ann", judgeAnswer, { run: checks, mark: none, right: true, because: null }),
        "answer_absent",
      );
      const by = "surface_question";
      assert.deepEqual(await w.done("bo", proposedAndCited, { project: TIPS }), [
        { by, proposed: 1, cited: 0, notKnown: 1 },
      ]);
      const cites = { answer: true as boolean | null };
      const owner = "@civicsmith/slice-inquiry" as Parameters<typeof registerProposalsCited>[1];
      assert.ok(registerProposalsCited(w.assistant, owner, (_ctx, those) => those.map(() => cites.answer)).ok);
      assert.ok(!registerProposalsCited(w.assistant, owner, () => []).ok);
      assert.deepEqual(await w.done("bo", proposedAndCited, { run: checks }), [
        { by, proposed: 1, cited: 1, notKnown: 0 },
      ]);
      cites.answer = null;
      assert.deepEqual(await w.done("bo", proposedAndCited, { run: checks }), []);
    },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  "a run that waits for its member and one that ended unwatched are told to them alone, and leave as they are met":
    async (state, env) => {
      const { w, begin, answers, ordered, held, desk } = telling(state, env);
      await w.ready();
      const told = async (who: string) =>
        (await w.items(who, ASSISTANT_PACKAGE)).map(({ kind, summary, subject }) => [
          kind.name,
          summary.code,
          subject.id,
        ]);
      const run = await begin();
      assert.deepEqual(await told("ann"), []);
      w.paying.now.refuses = () => ({ code: "provider_down" });
      assert.deepEqual(await desk.next(held(run), null), { halt: true });
      assert.deepEqual([await told("ann"), await told("bo")], [[["run_waits", "provider_down", run]], []]);
      w.paying.now.refuses = null;
      await w.done("ann", stopRun, { run });
      assert.deepEqual(await told("ann"), []);
      const unwatched = await begin();
      await ordered(unwatched);
      w.clock.advance(4 * MINUTE);
      await answers(unwatched, [], composed([]));
      assert.deepEqual([await told("ann"), await told("bo")], [[["run_ended", "finished", unwatched]], []]);
      const { mark } = await w.done("ann", runProgress, { run: unwatched });
      await w.done("ann", answerTaken, { run: unwatched, mark: mark ?? "" });
      assert.deepEqual(await told("ann"), []);
    },

  // canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
  // canon:m3nb22 — A count is a disclosure
  "a member who left still gets what was written when they find the run themselves, and its log names no bound they can't see":
    async (state, env) => {
      const { w, begin, reads, quotes, held, did, desk, uses, ordered } = telling(state, env);
      await w.ready();
      const open = { document: (await bring(w, PAID)).document, words: PAID };
      const inTips = { document: (await bring(w, KEPT_IN)).document, words: KEPT_IN };
      await limit(w, inTips.document, [id(TIPS)]);
      const run = await begin({}, "bo");
      const compose = await reads(run, open);
      const claims = { words: "I have asked for the page to be captured.", says: "joins", rests: [] };
      assert.equal((await ordered(run, did(compose, composed([quotes(open), claims])))).name, "mend");
      const bounded = await begin({ bounds: { looks: 1 } }, "bo");
      const look = await ordered(bounded, did(await ordered(bounded), PLAN));
      const about = { about: "https://port.example/annex", at: at(w.clock.now()) };
      w.now.door.set(READS, (args) => ({ ...inTips, ...(args as object) }));
      await uses(bounded, look, "use-1", READS, about);
      await uses(bounded, look, "use-2");
      await desk.next(held(bounded), did(await ordered(bounded, did(look, NOTES)), composed([quotes(inTips)])));
      const bounds = async () =>
        (await w.done("bo", runLog, { run: bounded, after: null, limit: 9 })).items
          .filter(({ endsRun }) => endsRun)
          .map(({ bound }) => bound);
      assert.deepEqual(await bounds(), [{ bound: "looks", limit: 1 }]);
      w.here.projects.get(TIPS)?.joined.delete("bo");
      assert.deepEqual(await bounds(), [null]);
      assert.equal(await w.refused("bo", attendRun, { run }), "run_closed");
      const left = await w.done("bo", runProgress, { run });
      assert.deepEqual(words(left.result), [`"${PAID}"`]);
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what a run said goes with it from a later run it was given back in": async (state, env) => {
    const { w, own, begin, answers, quotes, ordered, did, kept } = telling(state, env);
    await w.ready();
    const open = { document: (await bring(w, PAID)).document, words: PAID };
    const said = await begin();
    await answers(said, [open], composed([quotes(open)]));
    const before = [
      { by: "member", words: "Who was the consultant?", run: said },
      { by: "assistant", words: PAID, run: said },
    ] as const;
    const later = await begin({ asked: { is: "ask", words: "And then?", before } });
    await ordered(later, did(await ordered(later), { ...PLAN, looks: ["the consultant"] }));
    const at1 = kept(later).work?.step;
    await w.done("ann", expungeFromAssistant, { what: { run: said }, ground: WHY, reason: "It names a source." });
    assert.deepEqual(
      [PAID, "consultant"].flatMap((one) => w.keeps(ASSISTANT_PACKAGE, one)),
      [],
    );
    assert.deepEqual([kept(later).work?.state, kept(later).work?.step === at1], ["working", false]);
    assert.deepEqual(wordsOf(own, kept(later), 1, "asked")?.asked, { is: "ask", words: "And then?", before: [] });
  },
});
