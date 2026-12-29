import assert from "node:assert/strict";
import { type UnitNumber, unitsHeld } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { AiAccountId } from "@civicsmith/slice-ai-accounts";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, DUES, HOUR, id, keptOf, MINE, MINUTE, SCHEDULER, TIPS } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { cited, draws, opened } from "@civicsmith/world/slice-inquiry";
import {
  answerRunWait,
  answerTaken,
  attendRun,
  finds,
  findsAgainst,
  limitedLooker,
  measuredFalseAlarms,
  proposalsRead,
  readRun,
  runInstructions,
  runMember,
  runProgress,
  setFindAside,
  standingReading,
  startRun,
  stopRun,
  testConnection,
  transcriber,
  translator,
} from "../../contract.ts";
import { passageIn } from "../../src/looking.ts";
import * as moved from "../../src/moves.ts";
import { rest } from "../../src/read.ts";
import { STANDING_DAYS } from "../../src/standing.ts";
import { runIn } from "../../src/state.ts";
import { CAPTURE, PROPOSAL, RUN, WORDS } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { call, composed, driver, NOTES, PAID, PLAN, quote, READS } from "./driver.ts";
import { letterOf } from "./made.ts";

const RECORD = { kind: "record" } as const;
type Came = { readonly news: string; readonly came: object };

/** A driver whose standing questions are read, with what was told of each reading. */
function reading(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, desk, held, ordered, did, uses } = d;
  w.now.door.set(READS, (args) => args as { document: string; words: string });
  const reader = standingReading(w.assistant);
  const told: Came[] = [];
  reader.ended(async (_question, news, came) => void told.push({ news, came }));
  const allow = async (question: string, until = "2030-01-01", over: object = RECORD) =>
    reader.allow(await w.as("ann"), {
      ...{ question: question as never, over: over as typeof RECORD, words: "What was paid for the audit?", until },
    });
  const read = (question: string, news: string, ...documents: string[]) =>
    reader.read(
      question as never,
      news as never,
      documents.map((document) => ({ id: id(document) })),
    );
  /** Has the AI read a document and answer with a quote of it. */
  const answers = async (run: string, document: string) => {
    const plan = await ordered(run);
    const look = await ordered(run, did(plan, PLAN));
    await uses(run, look, `${look.step}-1`, READS, { document, words: PAID });
    const compose = await ordered(run, did(look, NOTES));
    let next = await desk.next(held(run), did(compose, composed([quote(document)])));
    while (!("halt" in next)) next = await desk.next(held(run), did(next, { looks: [] }));
    return plan;
  };
  return { ...d, reader, told, allow, read, answers };
}
const ran = (allowed: { readonly ok: boolean; readonly value?: { readonly run: string } }): string =>
  allowed.value?.run ?? assert.fail(JSON.stringify(allowed));
/** A document that ann holds, limited to a project of hers, with what an AI is asked of it, and what it says of each
 *  question by its number. */
async function looking(state: DurableObjectState, env: CasesEnv, file: string | Uint8Array, name = "minutes.txt") {
  const { w } = driver(state, env);
  await w.ready();
  const { document } = await bring(w, file, { name });
  await limit(w, document, [id(TIPS)]);
  const keeping = textKeepingOf(w);
  const held = unitsHeld(keeping, document, null, 200);
  const units = held.ok ? held.value.units : assert.fail(held.code);
  const reads = { text: keeping, holder: () => holder.is, hidden: w.authority.hidden, joined: w.authority.joined };
  const holder = { is: actor("ann") as ReturnType<typeof actor> | null };
  const asks = async (words: string, project: string = DUES, given: object = {}) => {
    const question = await opened(w, words, given);
    await draws(w, id(project), question);
    return question;
  };
  const looker = limitedLooker(w.assistant, reads);
  const look = async (questions: readonly string[], of: readonly UnitNumber[] = units.map(({ unit }) => unit)) =>
    looker(await w.as(SCHEDULER), {
      holder: actor("ann"),
      document,
      units: of,
      questions: questions.map((one) => id(one)),
    });
  const says = (...answers: readonly object[]) => {
    w.worker.says = JSON.stringify({
      answers: answers.map((one) => ({ bears: false, part: null, passage: null, why: null, ...one })),
    });
  };
  return { w, document, units, holder, asks, look, looker, says };
}
/** The words that went to an AI, of the one asking there was. */
const wentTo = (asked: readonly { readonly told: string; readonly messages: readonly object[] }[]): string =>
  asked.length === 1 ? JSON.stringify(asked) : assert.fail(`${asked.length} askings`);
const newsIn = (order: { readonly asked: unknown }) => (order.asked as { news: { id: string }[] | null }).news;

export const Cases = casesObject({
  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  // canon:s7qamn — Only when something new turns up does the assistant read it
  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  "a member's unattended work on their own subscription opens its sign-in under the run's own credential, and none is opened for a member away":
    async (state, env) => {
      const { w, reader, told, allow, read, answers, desk, held, ordered, kept } = reading(state, env);
      await w.ready();
      const open = (await bring(w, PAID)).document;
      const hidden = (await bring(w, "The consultant was paid twice.")).document;
      await limit(w, hidden, [id(TIPS)]);
      const away = await reader.allow({ ...(await w.as("ann")), away: true } as never, {
        ...{ question: "STQ-1" as never, over: RECORD, words: "What was paid?", until: "2030-01-01" },
      });
      assert.deepEqual([away.ok, w.credentials.minted.size], [false, 0]);

      const run = ran(await allow("STQ-1"));
      assert.equal([...w.credentials.minted.values()][0]?.days, STANDING_DAYS);
      assert.equal(ran(await allow("STQ-1", "2031-01-01")), run);
      assert.deepEqual([w.worker.took.length, w.paying.presented.length], [0, 0]);

      // It reads what is new, of what the run may see, and only reads.
      await read("STQ-1", "STN-1", open, hidden);
      await read("STQ-1", "STN-1", open, hidden);
      await read("STQ-1", "STN-2", open);
      const plan = await ordered(run);
      assert.deepEqual(
        newsIn(plan)?.map((one) => one.id),
        [open],
      );
      assert.ok(plan.tools.every(({ name }) => name === READS));
      const { step } = plan;
      await desk.leave(held(run), { id: "call-1", step, sends: 100 });
      await desk.told(held(run), step, call("call-1", { input: 10, output: 5 }));
      const [ctx] = w.paying.presented;
      assert.deepEqual([ctx?.run?.id, ctx?.away, ctx?.session], [run, false, null]);
      assert.deepEqual([w.paying.chosen.at(-1)?.use, w.paying.chosen.at(-1)?.present], ["standing", false]);
      await answers(run, open);
      await w.settle();
      assert.deepEqual(told, [{ news: "STN-1", came: { read: true, run } }]);

      // The next news is read once the reading before it is over, with bounds of its own.
      const first = await w.done("ann", runProgress, { run });
      assert.deepEqual([first.news, first.result?.is, first.state.state], ["STN-1", "answer", "working"]);
      await answers(run, open);
      await w.settle();
      assert.deepEqual(told.at(-1), { news: "STN-2", came: { read: true, run } });
      await w.done("ann", answerTaken, { run, mark: first.mark ?? "" });
      assert.equal((await w.done("ann", runProgress, { run })).news, "STN-2");

      // The question ends: its run is closed, once, and no news is read for it after.
      assert.equal((await reader.end("STQ-1" as never)).ok, true);
      assert.equal((await reader.end("STQ-1" as never)).ok, true);
      assert.deepEqual([kept(run).end?.end, w.credentials.runs.get(run)?.closed], [{ why: "stopped" }, true]);
      const after = await read("STQ-1", "STN-3", open);
      assert.deepEqual(after, { ok: false, code: "reading_off" });
    },

  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "news that no run can read is told with why, and what a reading was for as its question ends too": async (
    state,
    env,
  ) => {
    const { w, own, reader, told, allow, read, ordered, desk, held } = reading(state, env);
    await w.ready();
    const open = (await bring(w, PAID)).document;
    // An account that serves no such work keeps the question from being read; one at its limit is waited for.
    w.paying.now.refuses = () => ({ code: "use_switched_off" });
    assert.deepEqual(await allow("STQ-1"), { ok: false, code: "use_switched_off" });
    w.paying.now.refuses = () => ({ code: "limit_reached", until: at(w.clock.now() + 2 * HOUR) });
    const run = ran(await allow("STQ-1", new Date(w.clock.now() + DAY).toISOString().slice(0, 10)));
    assert.deepEqual(await read("STQ-1", "STN-1", open), { ok: true, value: true });
    await reader.read("STQ-1" as never, "STN-2" as never, []);
    assert.deepEqual(await desk.next(held(run), null), { halt: true });
    assert.equal((await w.done("ann", readRun, { run })).own?.state.state, "waiting");
    // It goes on by itself once the limit ends.
    w.paying.now.refuses = null;
    w.clock.advance(2 * HOUR);
    await w.settle();
    await ordered(run);
    // Its last day ends while that goes on: what waits is told, and no other reading begins.
    w.clock.advance(2 * DAY);
    await w.settle();
    assert.deepEqual(told, [{ news: "STN-2", came: { read: false, why: "reading_ended" } }]);
    assert.equal((await reader.end("STQ-1" as never)).ok, true);
    assert.deepEqual(told.at(-1), { news: "STN-1", came: { read: false, why: "reading_ended" } });

    const other = ran(await allow("STQ-2"));
    await w.done("ann", stopRun, { run: other });
    assert.deepEqual(await read("STQ-2", "STN-4", open), { ok: false, code: "reading_off" });
    assert.notEqual(ran(await allow("STQ-2")), other);
    // What keeps a run from AI by a code of its own is told by one that news is told by.
    const kept = ran(await allow("STQ-3"));
    await read("STQ-3", "STN-5", open);
    Object.assign(own.given, { materialForAi: () => ({ ok: false, code: "material_kept_away" }) });
    assert.deepEqual(await desk.next(held(kept), null), { halt: true });
    await w.settle();
    assert.deepEqual(told.at(-1), { news: "STN-5", came: { read: false, why: "project_kept_away" } });
    assert.deepEqual(await read("STQ-3", "STN-6", open), { ok: false, code: "project_kept_away" });
  },

  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a run that nobody else moves is moved: silent, down, set to switch, left open for a week, or cut short": async (
    state,
    env,
  ) => {
    const { w, begin, kept, ordered, own, desk, held } = driver(state, env);
    await w.ready();
    const down = { code: "provider_down" } as const;
    const other = {
      ...{ account: w.paying.line("AIACCT-other", { kind: "member", member: actor("ann") }), ai: "ai-1" },
      ...{ adds: { known: false }, payerAgreed: false, recipientToTell: null },
    } as never;
    const silent = await begin();
    await ordered(silent);
    const before = kept(silent).work;
    w.clock.advance(11 * MINUTE);
    await w.settle();
    assert.deepEqual([kept(silent).work?.silences, kept(silent).work?.stretch === before?.stretch], [1, false]);
    w.clock.advance(HOUR);
    for (let n = 0; n < 4 && kept(silent).end === null; n += 1) {
      w.clock.advance(11 * MINUTE);
      await w.settle();
    }
    assert.deepEqual(kept(silent).end?.end, { why: "no_sign_of_life" });

    // One whose provider is down goes on by itself as that answers, or on the account set for when it doesn't.
    w.paying.now.others = [other];
    const ann = { kind: "member", member: actor("ann") } as const;
    const next = { account: "AIACCT-other" as never, payer: ann, adds: { known: false } } as const;
    // The project paid so far, so an account of its member's own is asked for as one they agreed to.
    w.paying.now.refuses = ({ instead, agreed }) =>
      instead === null ? down : agreed.length === 0 ? { code: "payer_not_agreed", next } : null;
    const waits = await begin();
    assert.deepEqual(await desk.next(held(waits), null), { halt: true });
    const since = kept(waits).work?.since;
    w.clock.advance(6 * MINUTE);
    await w.settle();
    assert.deepEqual([kept(waits).work?.state, kept(waits).work?.since], ["waiting", since]);
    const moveAt = at(w.clock.now() + 20 * MINUTE);
    await w.done("ann", answerRunWait, { run: waits, answer: { moveAt, to: "AIACCT-other" } });
    w.clock.advance(21 * MINUTE);
    await w.settle();
    assert.deepEqual([kept(waits).work?.state, kept(waits).work?.picked], ["working", "AIACCT-other"]);
    assert.deepEqual(kept(waits).work?.pickedPayer, ann);
    await ordered(waits);
    // One whose provider is back as the instant comes stays where it was, and who would have paid is asked again.
    const early = await begin();
    assert.deepEqual(await desk.next(held(early), null), { halt: true });
    await w.done("ann", answerRunWait, {
      run: early,
      answer: { moveAt: at(w.clock.now() + MINUTE), to: "AIACCT-other" },
    });
    let agreedTo: unknown = null;
    w.paying.now.refuses = ({ instead, agreed }) => {
      if (instead !== null) return { code: "pick_not_open" };
      agreedTo = agreed;
      return null;
    };
    w.clock.advance(2 * MINUTE);
    await w.settle();
    await ordered(early);
    assert.deepEqual([agreedTo, kept(early).work?.picked, kept(early).work?.pickedPayer], [[], null, null]);
    w.paying.now.refuses = () => down;
    const back = await begin();
    assert.deepEqual(await desk.next(held(back), null), { halt: true });
    w.paying.now.refuses = null;
    w.clock.advance(6 * MINUTE);
    await w.settle();
    assert.equal(kept(back).work?.state, "working");

    // One whose captures had all ended when a stop came goes on.
    const captures = await begin();
    await ordered(captures);
    const { n } = kept(captures);
    own.transact(null, (tx) => {
      const { move } = moved;
      runIn(
        tx,
        sql`INSERT INTO ${CAPTURE} (request, n, answer, used, state, ended) VALUES ('ACQ-1', ${n}, 1, 'use-1', 'captured', 1)`,
      );
      return move(own, tx, n, { event: "waits", wait: { for: "captures", until: at(w.clock.now() + DAY) } });
    });
    await w.settle();
    assert.equal(kept(captures).work?.state, "working");

    // One that waits for its member is over with its credential; one whose member left its project, as that is found.
    const left = await begin();
    const week = await begin({ over: { kind: "record", item: null } });
    w.paying.now.refuses = () => ({ code: "recipient_not_told", recipient: w.paying.now.recipient });
    assert.deepEqual(await desk.next(held(left), null), { halt: true });
    assert.deepEqual(await desk.next(held(week), null), { halt: true });
    w.here.projects.get(TIPS)?.joined.delete("ann");
    w.here.projects.get(TIPS)?.owners.delete("ann");
    w.clock.advance(HOUR + MINUTE);
    await w.settle();
    assert.deepEqual(kept(left).end?.end, { why: "refused", code: "not_joined_participant", by: null });
    assert.equal(kept(week).end, null);
    w.clock.advance(7 * DAY);
    await w.settle();
    assert.deepEqual(kept(week).end?.end, { why: "credential_ended" });

    // A stop as one was opened leaves nothing that waits, and a worker out of reach is given the run again.
    w.paying.now.refuses = null;
    w.credentials.now.fails = "open";
    await assert.rejects(begin({ over: { kind: "record", item: null } }));
    w.credentials.now.fails = null;
    await w.settle();
    assert.equal(own.rows(sql`SELECT n FROM ${RUN} WHERE cut_short = 1`).length, 1);
    const kepts = sql`SELECT w.n FROM ${WORDS} w JOIN ${RUN} r ON r.n = w.n WHERE r.cut_short = 1`;
    assert.equal(own.rows(kepts).length, 0, "no device waits for what it was asked");
    const untaken = await begin({ over: { kind: "record", item: null } });
    w.worker.is = "worker_unreachable";
    w.clock.advance(11 * MINUTE);
    await w.settle();
    assert.deepEqual([kept(untaken).work?.silences, kept(untaken).work?.takenUp], [1, false]);
    w.worker.is = "there";
    w.clock.advance(2 * MINUTE);
    await w.settle();
    assert.equal(kept(untaken).work?.takenUp, true);
  },

  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  // canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
  // canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
  // canon:mfjdra — An AI run records the lens it was formed under
  "a question that something new bears on is explored once a day where switched on, and what is found is offered and set aside":
    async (state, env) => {
      const { w, own, desk, held, ordered, did, uses, kept } = driver(state, env);
      await w.ready();
      w.now.door.set(READS, (args) => args as { document: string; words: string });
      const document = (await bring(w, PAID)).document;
      const question = await opened(w, "Was the audit paid for twice?");
      await w.settle();
      assert.equal(w.credentials.explored.length, 0);

      const account = "AIACCT-team" as AiAccountId;
      const forTeam = { team: true, switchedOnBy: actor("ann") } as const;
      w.now.explorers.set(question, [{ account, for: forTeam, project: null, asker: null }]);
      const anew = async (words: string) =>
        cited(w, question, { document: id((await bring(w, words)).document), place: null } as never);
      // Its owner is asked first, and it waits for their answer.
      w.paying.now.explores = "not_answered";
      await anew("The harbor audit was paid for.");
      await w.settle();
      assert.deepEqual([w.paying.explored.length, w.credentials.explored.length], [1, 0]);
      w.paying.now.explores = null;
      const figure = { met: 1, of: 8, low: 0, high: 0.5 };
      w.paying.now.falseAlarms = { invented: figure, matters: null, tested: {} as never };
      w.clock.advance(HOUR + MINUTE);
      await w.settle();
      const run = w.credentials.explored[0]?.run ?? assert.fail("nothing was explored");
      const plan = await ordered(run);
      assert.equal(new Set(w.paying.explored).size, 1, "one act pays for all of it");
      const look = await ordered(run, did(plan, PLAN));
      await uses(run, look, "use-1", READS, { document, words: PAID });
      const compose = await ordered(run, did(look, NOTES));
      const found = [
        { found: document, bears: "cuts_against", how: `"${PAID}"` },
        { found: "INFO-2026-aaaaaaaaaaaaaaaa", bears: "unclear", how: `"${PAID}"` },
      ];
      const mend = await ordered(run, did(compose, { suggests: [], proposals: [], finds: found }));
      assert.equal(mend.name, "mend");
      let next = await desk.next(held(run), did(mend, { suggests: [], proposals: [], finds: found.slice(0, 1) }));
      while (!("halt" in next)) next = await desk.next(held(run), did(next, { looks: [] }));
      assert.notEqual(kept(run).end, null);

      const listed = async (aside = false) =>
        (await w.done("ann", finds, { questions: [question], aside, after: null, limit: 9 })).items;
      const [find, ...more] = await listed();
      assert.deepEqual(more, []);
      assert.deepEqual(
        [find?.found, find?.signal, find?.heldLater, find?.setAside],
        [document, { bears: "cuts_against", how: `"${PAID}"`, falseAlarms: figure }, null, null],
      );
      assert.equal(measuredFalseAlarms(w.assistant)(run as never), "0.1250");
      w.paying.now.falseAlarms = null;
      const shown = await w.done("ann", readRun, { run });
      assert.deepEqual([shown.for, runMember(w.assistant)(await w.as("ann"), run as never)], [null, null]);
      assert.deepEqual(runInstructions(w.assistant)(run as never), shown.conditions.instructions);

      // Something new again within the day waits for the next.
      await anew("The harbor audit was paid for again.");
      await w.settle();
      assert.equal(w.credentials.explored.length, 1);
      w.clock.advance(DAY);
      await w.settle();
      assert.equal(w.credentials.explored.length, 2);
      // One that moves to an AI for which none was measured says nothing of how often that is wrong; and nobody is waited
      // for where nobody could answer.
      const second = w.credentials.explored[1]?.run ?? assert.fail("nothing was explored");
      w.paying.now.falseAlarms = { invented: figure, matters: null, tested: {} as never };
      const planned = await ordered(second);
      w.paying.now.falseAlarms = null;
      const looks = await ordered(second, did(planned, PLAN));
      assert.equal(measuredFalseAlarms(w.assistant)(second as never), null);
      w.paying.now.explores = "unattended_ruled_out";
      assert.deepEqual(await desk.next(held(second), did(looks, NOTES)), { halt: true });
      assert.deepEqual(kept(second).end?.end, { why: "refused", code: "unattended_ruled_out", by: null });

      const id1 = find?.find ?? "";
      assert.equal(await w.refused("dee", setFindAside, { find: "AFIND-1", why: null }), "find_absent");
      const aside = await w.done("ann", setFindAside, { find: id1, why: "It was known." });
      assert.deepEqual([aside.setAside?.by, aside.setAside?.reason], [actor("ann"), "It was known."]);
      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      assert.deepEqual([await listed(), (await listed(true)).map((one) => one.find)], [[], [id1]]);
      const again = await w.done("bo", setFindAside, { find: id1, why: null });
      assert.equal(again.setAside?.by, actor("ann"));
      // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
      const against = async (who: "ann" | "bo") => findsAgainst(w.assistant)(await w.as(who), [question as never]);
      const one = { find: id1, question, found: document, how: `"${PAID}"`, cut: false, at: aside.at };
      assert.deepEqual(await against("bo"), [{ ...one, read: [document], aside: aside.setAside }]);
      // The same of what it proposed, which may tell of anything its run had read.
      const sentAt = own.instant();
      own.transact(null, (tx) => {
        runIn(
          tx,
          sql`INSERT INTO ${PROPOSAL} (n, answer, id, op, state, held_as, held_id, at) VALUES (${kept(run).n}, 1, 'sent-1', 'suggest_version', 'held', 'proposal', 'WPROP-1', ${sentAt})`,
        );
        return accept(true);
      });
      const hadRead = async (who: "ann" | "bo") => proposalsRead(w.assistant)(await w.as(who), ["WPROP-1", "WPROP-2"]);
      const unknown = { read: [], cut: true };
      assert.deepEqual(await hadRead("bo"), [{ read: [document], cut: false }, unknown]);
      const secret = (await bring(w, "Told in confidence.")).document;
      await limit(w, secret, [MINE]);
      const of = { documents: [id(secret)], things: [], work: [] };
      own.transact(null, (tx) => accept(rest(tx, kept(run), 1, { role: "found", id: id1 }, of, own.instant())));
      assert.deepEqual(await against("bo"), [], "its AI had read what bo may not see");
      own.transact(null, (tx) => accept(rest(tx, kept(run), 1, { role: "read", id: "use-2" }, of, sentAt)));
      assert.deepEqual(await hadRead("bo"), [null, unknown]);
      assert.deepEqual(
        (await against("ann")).map(({ read }) => new Set(read)),
        [new Set([document, secret])],
      );
      // The words of how it was judged go with the document that they may quote, and the find is shown to nobody.
      await w.done("ann", expungeDocument, {
        document,
        ground: { ground: "confidential" },
        reason: "Not ours.",
      } as never);
      await w.settle();
      assert.deepEqual([await listed(), await listed(true), await against("ann")], [[], [], []]);
    },

  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:7gsw18 — Connect an AI
  "a translation, a page to transcribe and a connection's test ask one AI once, counted, and nothing that is kept from AI":
    async (state, env) => {
      const { w } = driver(state, env);
      await w.ready();
      const document = (await bring(w, PAID)).document;
      const ask = { words: PAID, to: "es", document: id(document), project: null, account: null };
      const translate = translator(w.assistant);
      w.worker.says = JSON.stringify({ from: "en", text: "La junta pagó." });
      assert.deepEqual(await translate(await w.as("ann"), ask), {
        ok: true,
        value: { from: "en", text: "La junta pagó.", model: "one", version: "one-1" },
      });
      assert.deepEqual([w.paying.counted.length, w.paying.counted[0]?.call], [1, w.worker.asked[0]?.call]);
      assert.equal(w.paying.held.size, 0);
      assert.deepEqual(await translate(await w.as("ann"), { ...ask, account: "AIACCT-other" }), {
        ok: false,
        code: "pick_not_open",
      });
      // Kept from AI by a project that the document is limited to, though the caller names none.
      await limit(w, document, [id(TIPS)]);
      w.now.keptAway = { project: TIPS };
      assert.deepEqual(await translate(await w.as("ann"), ask), { ok: false, code: "material_kept_away" });
      const reads = transcriber(w.assistant);
      const pages = { document: id(document), pages: [1, 2], project: null, account: "AIACCT-team" };
      assert.equal((await reads.quote(await w.as("ann"), pages)).ok, false);
      const pictures = [1, 2].map((page) => ({ page, bytes: new Uint8Array(3), mediaType: "image/png" as const }));
      const member = { ...pages, member: actor("ann") };
      assert.deepEqual(await reads.transcribe(w.whole(), member, pictures), {
        ...{ ok: false, code: "material_kept_away", again: false },
      });
      assert.equal(w.worker.asked.length, 1);

      w.now.keptAway = null;
      const quoted = await reads.quote(await w.as("ann"), pages);
      assert.deepEqual(quoted, {
        ...{ ok: true, value: { ai: "ai-1", recipient: w.paying.now.recipient, takes: w.paying.now.takes } },
      });
      w.worker.says = "The board paid.";
      assert.deepEqual(await reads.transcribe(w.whole(), member, pictures), {
        ok: true,
        value: { model: "one", version: "one-1", pages: [1, 2].map((page) => ({ page, text: "The board paid." })) },
      });
      assert.deepEqual([w.worker.asked.length, w.paying.counted.length], [3, 3]);
      // The pages share one room.
      const [first] = w.paying.weighed.at(-1)?.made ?? [];
      assert.deepEqual([first?.call, first?.reads, first?.writes], [w.worker.asked[1]?.call, 10, 5]);

      assert.deepEqual(await w.done("ann", testConnection, { account: "AIACCT-team" }), {
        ...{ answered: true, answeredBy: "one-1", trouble: null },
      });
      w.paying.now.presentsNothing = "secret_unreadable";
      assert.equal(await w.refused("ann", testConnection, { account: "AIACCT-team" }), "secret_unreadable");
      w.paying.now.presentsNothing = null;
      w.worker.is = "worker_absent";
      assert.equal(await w.refused("ann", testConnection, { account: "AIACCT-team" }), "assistant_unavailable");
    },

  // canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  "a look through a limited document counts a passage that stands there, and judges nothing left out, answered twice or out of form":
    async (state, env) => {
      const { w, units, asks, look, says } = await looking(state, env, `${PAID}\n\nThe harbor lease\nended in May.`);
      const [paid, lease] = units.map(({ unit }) => unit);
      const all = [
        ...[await asks("What did the audit cost?"), await asks("Who holds the harbor lease?")],
        ...[await asks("Was the pool closed?"), await asks("Who sits on the board?"), await asks("Was a road moved?")],
      ];
      const [cost, harbor, , board] = all;
      const quoted = { bears: true, part: 1, passage: PAID, why: `It says: "${PAID}"` };
      says(
        ...[
          { question: 1, ...quoted },
          { question: 2, ...quoted, part: 2, passage: "harbor lease ended", why: "" },
        ],
        // The third isn't answered. The fifth is, twice, and nobody asked a sixth.
        ...[{ question: 4 }, { question: 5 }, { question: 5, ...quoted }, { question: 6, ...quoted }],
      );
      const place = { unit: paid, from: 0, to: PAID.length, why: `It says: "${PAID}"` };
      assert.deepEqual(await look(all), {
        ok: true,
        value: {
          ...{ model: "one", version: "one-1" },
          judged: [
            { question: cost, bears: place },
            { question: harbor, bears: { unit: lease, from: 4, to: 22, why: null } },
            { question: board, bears: null },
          ],
        },
      });
      assert.deepEqual([w.worker.asked.length, w.paying.counted.length, w.paying.held.size], [1, 1, 0]);
      assert.deepEqual([w.paying.looked[0]?.projects, w.paying.presented[0]?.class], [[TIPS], "scheduler"]);

      const judged = async (...answers: readonly object[]) => {
        says(...answers);
        const came = await look([String(cost)]);
        return came.ok ? came.value.judged : came.code;
      };
      const none = [
        ...[{ passage: "The board paid $6,000" }, { part: 2 }, { part: 3 }, { part: null }, { passage: "oard paid" }],
        ...[{ passage: " " }, { bears: false }],
      ];
      for (const wrong of none) assert.deepEqual(await judged({ question: 1, ...quoted, ...wrong }), []);
      // What says that somebody broke a rule is shown to nobody, and the passage stands.
      const accuses = { question: 1, ...quoted, why: "The board broke the law." };
      assert.deepEqual(await judged(accuses), [{ question: cost, bears: { ...place, why: null } }]);
      assert.equal(await judged({ question: 1, ...quoted, more: 1 }), "unreadable");
      says({ question: 1, ...quoted });
      w.worker.isCut = true;
      assert.deepEqual(await look([String(cost)]), { ok: false, code: "unreadable" });
      assert.deepEqual(passageIn("a-1/2 (b)  c.", "x a-1/2 (b)\nc. d"), { from: 2, to: 14 });
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a look sends no name, nothing kept inside the team and no question it may not read, judged again right before it goes":
    async (state, env) => {
      const letter = letterOf([PAID, "It is kept."], "Gail gave me this.", "Gail Giver");
      const { w, document, units, holder, asks, look, looker, says } = await looking(state, env, letter, "letter.docx");
      assert.ok(units.some(({ says, text }) => says === "envelope" && text.includes("Gail")));
      const kept = units.find(({ text }) => text.includes("It is kept."))?.place;
      keptOf(w).texts = () => (of) =>
        of === document ? (place) => JSON.stringify(place) === JSON.stringify(kept) : null;
      const open = await asks("What did the audit cost?");
      const unasked = [
        ...[await asks("Is it hidden?", MINE), await asks("Do they have it already?", TIPS)],
        ...[await asks("Is it kept to them?", DUES, { project: id(MINE) }), await opened(w, "Does nobody draw on it?")],
      ];
      says({ question: 1 });
      const all = [...unasked, open];
      assert.deepEqual(await look(all), {
        ...{ ok: true, value: { model: "one", version: "one-1", judged: [{ question: open, bears: null }] } },
      });
      const sent = wentTo(w.worker.asked);
      for (const words of [PAID, "What did the audit cost?"]) assert.ok(sent.includes(words));
      const never = [
        "It is kept.",
        "hidden",
        "already",
        "kept to them",
        "nobody draw",
        document,
        open,
        TIPS,
        DUES,
        "ann",
      ];
      for (const words of [...never, "Gail", "letter.docx", "a clerk at the counter"])
        assert.ok(!sent.includes(words), words);

      // Whatever changes while an account is chosen keeps the text from going, and no call is counted.
      const refused = async (change: () => void, back: () => void) => {
        w.paying.now.meanwhile = change;
        const came = await look(all);
        w.paying.now.meanwhile = null;
        back();
        return came.ok ? "asked" : came.code;
      };
      const keeps = (project: string) =>
        refused(
          () => void (w.now.keptAway = { project }),
          () => void (w.now.keptAway = null),
        );
      assert.equal(await keeps(TIPS), "material_kept_away");
      // The one project that asks may have no AI see its question.
      assert.equal(await keeps(DUES), "nothing_to_read");
      const gives = () => void (holder.is = actor("bo"));
      assert.equal(await refused(gives, () => void (holder.is = actor("ann"))), "not_holder");
      // Whoever left the projects it is limited to still holds it, and sees it no more.
      const owners = w.here.projects.get(id(TIPS))?.owners;
      const leaves = () => void owners?.delete(actor("ann"));
      assert.equal(await refused(leaves, () => void owners?.add(actor("ann"))), "not_joined_participant");
      const texts = keptOf(w).texts;
      const opensAll = () => void (keptOf(w).texts = () => null);
      assert.equal(await refused(opensAll, () => void (keptOf(w).texts = texts)), "changed_meanwhile");
      assert.deepEqual([w.worker.asked.length, w.paying.counted.length, w.paying.held.size], [1, 1, 0]);

      const asked = { holder: actor("ann"), document, units: units.map(({ unit }) => unit), questions: [open] };
      assert.deepEqual(await looker(await w.as("ann"), asked), { ok: false, code: "not_the_scheduler" });
      assert.deepEqual(await look(Array(2).fill(open)), { ok: false, code: "arguments_malformed" });
      assert.deepEqual(await look([open], [99 as UnitNumber]), { ok: false, code: "reading_replaced" });
      assert.equal(w.worker.asked.length, 1);
    },

  // canon:mfjdra — An AI run records the lens it was formed under
  "a run that does another again says what came of that one's debt": async (state, env) => {
    const { w, begin, kept, desk, held, ordered, did } = driver(state, env);
    await w.ready();
    const over = { kind: "project", item: TIPS } as const;
    const finishes = async (run: string) => {
      const look = await ordered(run, did(await ordered(run), PLAN));
      let next = await desk.next(held(run), did(look, NOTES));
      while (!("halt" in next))
        next = await desk.next(
          held(run),
          did(next, next.name === "plan" ? { looks: [] } : { suggests: [], proposals: [] }),
        );
      assert.notEqual(kept(run).end, null);
    };
    const first = await begin({ over, asked: { is: "check" } });
    await finishes(first);
    const second = await begin({ over, asked: { is: "check" }, remakes: first });
    await finishes(second);
    assert.deepEqual((await w.done("ann", readRun, { run: second })).remade, {
      ...{ discharged: false, why: "no_open_debt" },
    });
    assert.equal(await w.refused("ann", startRun, {} as never), "arguments_malformed" as ForeignCode);
  },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "a run paused while its provider is down is moved by whatever that comes to, and by its member's coming back": async (
    state,
    env,
  ) => {
    const { w, begin, kept, ordered, did, desk, held } = driver(state, env);
    await w.ready();
    const down = { code: "provider_down" } as const;
    const paused = async () => {
      w.paying.now.refuses = null;
      const run = await begin();
      const plan = await ordered(run);
      w.clock.advance(4 * MINUTE);
      w.paying.now.refuses = () => down;
      await desk.next(held(run), did(plan, PLAN));
      assert.deepEqual(kept(run).work?.wait, { for: "paused" });
      return run;
    };
    /** The worker asks for the step again, as it does once it is given the run. */
    const goesOn = async (run: string) => {
      w.clock.advance(6 * MINUTE);
      await w.settle();
      assert.equal(kept(run).work?.state, "working");
      await desk.next(held(run), null);
    };
    const off = await paused();
    w.paying.now.refuses = () => ({ code: "account_off" });
    await goesOn(off);
    assert.deepEqual(kept(off).end?.end, { why: "refused", code: "account_off", by: null });

    const moves = await paused();
    const payer = { kind: "member", member: actor("bo") } as const;
    const next = { account: "AIACCT-bo" as AiAccountId, payer, adds: { known: false } } as const;
    w.paying.now.refuses = () => ({ code: "payer_not_agreed", next });
    await goesOn(moves);
    assert.deepEqual(kept(moves).work?.wait, { for: "payer", next });

    const back = await paused();
    await w.done("ann", attendRun, { run: back });
    await desk.next(held(back), null);
    assert.deepEqual(kept(back).work?.wait, { for: "provider_down", others: [], movesAt: null });
    // The others are offered as they are now, in the same wait.
    const since = kept(back).work?.since;
    const other = {
      ...{ account: w.paying.line("AIACCT-other", { kind: "team" }), ai: "ai-1" as never },
      ...{ adds: { known: false } as const, payerAgreed: true, recipientToTell: null },
    } as const;
    w.paying.now.others = [other];
    w.clock.advance(6 * MINUTE);
    await w.done("ann", attendRun, { run: back });
    await w.settle();
    assert.deepEqual(kept(back).work?.wait, { for: "provider_down", others: [other], movesAt: null });
    assert.equal(kept(back).work?.since, since);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a run heard of while the batch is at another is not taken for silent": async (state, env) => {
    const { w, own, begin, kept, ordered, desk, held } = driver(state, env);
    await w.ready();
    const bounds = { minutes: 30 };
    const [first, second] = [await begin({ bounds }), await begin({ bounds })];
    await ordered(first);
    const { step } = await ordered(second);
    w.clock.advance(11 * MINUTE);
    const before = held(second);
    const { agent } = own.given;
    const { takeUp } = agent;
    let leave: object | null = null;
    Object.assign(agent, {
      takeUp: async (given: Parameters<typeof takeUp>[0]) => {
        leave ??= await desk.leave(before, { id: "call-1", step, sends: 30 });
        return takeUp(given);
      },
    });
    await w.settle();
    assert.ok(leave !== null && "presents" in leave);
    assert.equal(kept(first).work?.silences, 1);
    assert.deepEqual([kept(second).work?.silences, held(second).segment], [0, before.segment]);
  },
});
