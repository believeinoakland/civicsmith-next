import assert from "node:assert/strict";
import type { PublicAddress } from "@civicsmith/intake-fetch";
import { runOf } from "@civicsmith/kernel-credentials";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { profiles, teamZone } from "@civicsmith/kernel-instance";
import { describeOp } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { newRequestId } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE } from "@civicsmith/slice-looks";
import { showDocument, showMembers } from "@civicsmith/slice-run-web";
import { planStep, stepFinds } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, HOUR, id, MINUTE, SCHEDULER, TIPS, type Who } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  ASSISTANT_PACKAGE,
  answerRunWait,
  assistantDesk,
  assistantGate,
  assistantRoute,
  attendRun,
  directRunLogin,
  quoteRun,
  readRun,
  runMandate,
  runOfRequest,
  stopRun,
} from "../../contract.ts";
import { calledAs, giveUpUntold, silentFrom } from "../../src/calls.ts";
import { move } from "../../src/moves.ts";
import { holdOpening } from "../../src/openings.ts";
import { carryOn } from "../../src/owed.ts";
import { answersOf } from "../../src/runs.ts";
import { runIn } from "../../src/state.ts";
import { CAPTURE, LOGIN, OWED, WORK } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { wordsOf } from "../../src/words.ts";
import { asksOf, call, composed, driver, GUIDE, joins, NOTES, PAID, PLAN, quote, READS } from "./driver.ts";
import { GUIDE_WORK } from "./world.ts";

export const Cases = casesObject({
  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  // canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  "a run is walked step by step, each given in twice and done once, and its answer is what the check let stand": async (
    state,
    env,
  ) => {
    const { w, own, desk, begin, kept, held, ordered, did, uses, spent, ends } = driver(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    w.now.door.set(READS, () => ({ document, words: PAID }));
    const run = await begin();
    const plan = await ordered(run);
    assert.deepEqual([plan.name, plan.tools, plan.soFar], ["plan", [], []]);
    assert.deepEqual(await ordered(run), plan);
    const look = await ordered(run, did(plan, PLAN));
    assert.equal(look.name, "look");
    assert.ok(
      look.tools.some(({ name }) => name === READS) &&
        !look.tools.some(({ name }) => ["propose_guide", "procedure_guides"].includes(name)),
    );
    assert.deepEqual(await ordered(run, did(plan, PLAN)), look);
    const about = { about: "https://port.example/annex", at: at(w.clock.now()) };
    const said = await uses(run, look, "use-1", READS, about);
    // The log has the look, and nothing is owed or kept of it here.
    assert.deepEqual([own.rows(sql`SELECT id FROM ${OWED}`), wordsOf(own, kept(run), 1, "look", "use-1")], [[], null]);
    assert.equal(w.keeps(LOOKS_PACKAGE, "port.example/annex").length > 0, true);
    assert.deepEqual(await uses(run, look, "use-1"), said);
    assert.deepEqual([spent(run).looks, spent(run).pages], [1, 1]);
    const compose = await ordered(run, did(look, NOTES));
    assert.deepEqual([compose.name, compose.tools, compose.soFar.length], ["compose", [], 3]);
    const claims = joins("I have asked for the page to be captured.");
    const mend = await ordered(run, did(compose, composed([quote(document), claims])));
    assert.equal(mend.name, "mend");
    assert.ok(JSON.stringify(mend.asked).includes("act_claimed"));
    assert.deepEqual(await desk.next(held(run), did(mend, composed([quote(document), claims]))), { halt: true });
    const result = wordsOf(own, kept(run), 1, "result");
    assert.ok(result?.is === "answer");
    assert.deepEqual([result.sentences.map(({ says }) => says), result.withheld], [["quote"], ["act_claimed"]]);
    assert.deepEqual([ends(run), answersOf(own, kept(run))[0]?.gave], [{ why: "finished" }, "answer"]);
    // Its rooms were given back, each as the next was chosen for or as it ended.
    assert.equal(w.paying.held.size, 0);
  },

  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "the last use a bound allows passes the gate and the next is refused, and a call counts once by what was said of it":
    async (state, env) => {
      const { w, own, desk, begin, kept, held, ordered, did, uses, spent, ends, proposals } = driver(state, env);
      await w.ready();
      const { document } = await bring(w, PAID);
      w.now.door.set(READS, () => ({ document, words: PAID }));
      const run = await begin({ bounds: { looks: 2, tokens: 50_000, calls: 3 } });
      const plan = await ordered(run);
      const asks = (name: string, sends = 3_000) => desk.leave(held(run), { id: name, step: plan.step, sends });
      const leave = await asks("call-1");
      assert.ok("presents" in leave);
      assert.deepEqual(leave.mostWritten, 16_000);
      assert.deepEqual(await asks("call-1"), leave);
      assert.deepEqual([spent(run).calls, spent(run).sent, spent(run).tokens], [1, 3_000, 17_000]);
      // While it is under way nothing heard of the worker is no silence.
      assert.equal(silentFrom(own, kept(run)), w.clock.now() + 25 * MINUTE);
      const trouble = { what: "limit", until: null } as const;
      await desk.told(held(run), plan.step, { ...call("call-1", { input: 900 }), trouble });
      assert.equal(spent(run).tokens, 16_900);
      await desk.toldLater({ ...call("call-1"), trouble });
      assert.deepEqual(w.paying.troubles, ["limit"]);
      for (const _ of [1, 2])
        assert.deepEqual(await desk.toldLater(call("call-1", { input: 1, output: 100 })), { known: true });
      assert.equal(spent(run).tokens, 1_000);
      assert.equal(silentFrom(own, kept(run)), w.clock.now() + 10 * MINUTE);
      assert.deepEqual(await desk.toldLater(call("never")), { known: false });
      const look = await ordered(run, did(plan, PLAN));
      const refused = { refused: "arguments_malformed" };
      w.now.door.set(READS, () => ({ ok: false, code: "arguments_malformed" }));
      assert.deepEqual(await uses(run, look, "use-0"), { said: JSON.stringify(refused) });
      assert.equal(spent(run).looks, 0);
      w.now.door.set(READS, () => ({ document, words: PAID }));
      for (const name of ["use-1", "use-2"]) assert.ok(JSON.stringify(await uses(run, look, name)).includes("board"));
      assert.deepEqual(await uses(run, look, "use-3"), { said: JSON.stringify({ refused: "bound_spent" }) });
      // It still writes from what it has, and ends for the bound.
      const compose = await ordered(run, did(look, NOTES));
      // What it would propose all the same doesn't go out.
      await desk.next(held(run), did(compose, composed([quote(document)], [GUIDE])));
      assert.deepEqual(ends(run), { why: "bound", bound: "looks", at: "look" });
      assert.deepEqual(proposals(run), []);
      assert.equal(wordsOf(own, kept(run), 1, "result")?.is, "answer");
      // A call that comes too late is counted all the same.
      const other = await begin({ bounds: { calls: 1 } });
      const first = await ordered(other);
      await desk.leave(held(other), { id: "late", step: first.step, sends: 30 });
      assert.deepEqual(await desk.leave(held(other), { id: "over", step: first.step, sends: 30 }), { halt: true });
      assert.deepEqual(ends(other), { why: "bound", bound: "calls", at: "plan" });
      const counted = w.paying.counted.length;
      assert.deepEqual(await desk.told(held(other), first.step, call("late", { input: 7, output: 1 })), { halt: true });
      assert.deepEqual([w.paying.counted.length, spent(other).tokens], [counted + 1, 8]);
      // An account counts a call told of in the fields of its contract, and refuses one with more.
      const fields = "answeredBy at call charged connecting cost ended hold metered opening";
      assert.equal(
        Object.keys(w.paying.counted.at(-1) ?? {})
          .sort()
          .join(" "),
        fields,
      );
    },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a call takes no more than its account says its step's room bears, in money too, and where that is nothing none goes out":
    async (state, env) => {
      const { w, desk, begin, kept, held, ordered, spent, ends } = driver(state, env);
      await w.ready();
      w.paying.now.money = { amount: "0.01", currency: "USD" };
      const run = await begin();
      const { step } = await ordered(run);
      w.paying.now.bears = 700;
      const asks = (name: string) => desk.leave(held(run), { id: name, step, sends: 300 });
      const first = await asks("call-1");
      assert.ok("presents" in first && first.mostWritten === 700);
      assert.equal(spent(run).tokens, 800);
      w.paying.now.bears = 0;
      assert.deepEqual(await asks("call-2"), { halt: true });
      const { room, made } = w.paying.weighed.at(-1) ?? assert.fail("nothing was weighed");
      assert.deepEqual(room.money, w.paying.now.money);
      assert.deepEqual(made, [{ call: "call-1", reads: 100, writes: 700, searches: 0 }]);
      // The step is chosen for again by what that call sends, and what of the room was taken is known by then.
      assert.deepEqual([spent(run).calls, kept(run).work?.state], [1, "working"]);
      const anew = await ordered(run);
      assert.deepEqual(await desk.leave(held(run), { id: "call-3", step: anew.step, sends: 300 }), { halt: true });
      assert.equal(w.paying.chosen.at(-1)?.reads, 100);
      // Its limits bear that call and it doesn't fit all the same: the run has too little left itself.
      assert.deepEqual(ends(run), { why: "bound", bound: "tokens", at: "plan" });
    },

  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  "what an account is chosen by passes the run's own gate, at work and waiting, and not once it ended": async (
    state,
    env,
  ) => {
    const { w, begin, kept, held } = driver(state, env);
    await w.ready();
    const gate = assistantGate(w.assistant);
    const passes = async (who: unknown) => {
      const ctx = await w.as(who as Who);
      return [describeOp(teamZone), describeOp(profiles), describeOp(runOf)].map((op) => gate(ctx, op).ok);
    };
    const run = await begin();
    const { bearer } = held(run);
    assert.deepEqual(await passes(bearer), [true, true, true]);
    w.paying.now.refuses = () => ({ code: "provider_down" });
    await assistantDesk(w.assistant).next(held(run), null);
    assert.equal(kept(run).work?.state, "waiting");
    assert.deepEqual(await passes(bearer), [true, true, true]);
    await w.done("ann", stopRun, { run });
    assert.deepEqual(await passes(bearer), [false, false, false]);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "a call whose telling fails, comes late or never comes still counts to its account, and its room is held till then":
    async (state, env) => {
      const { w, own, desk, begin, held, ordered } = driver(state, env);
      await w.ready();
      const out = async (name: string) => {
        const run = await begin();
        const { step } = await ordered(run);
        await desk.leave(held(run), { id: name, step, sends: 30 });
        return { run, step, before: held(run) };
      };
      // Refused by its account, it is told again whole, its trouble too.
      const first = await out("call-1");
      const broke = { ...call("call-1"), ended: "failed", trouble: { what: "no_credit" } } as const;
      w.paying.now.counts = false;
      await assert.rejects(desk.told(first.before, first.step, broke));
      w.paying.now.counts = true;
      await desk.told(first.before, first.step, broke);
      assert.deepEqual([w.paying.counted.length, w.paying.troubles], [1, ["no_credit"]]);

      const { run } = await out("call-2");
      const hold = calledAs(own, "call-2")?.hold ?? assert.fail("no leave was kept");
      await w.done("ann", stopRun, { run });
      assert.ok(w.paying.held.has(hold));
      assert.deepEqual(await desk.toldLater(call("call-2", { input: 7, output: 1 })), { known: true });
      assert.ok(!w.paying.held.has(hold));

      await out("call-3");
      w.clock.advance(HOUR + MINUTE);
      giveUpUntold(own);
      const { call: untold, metered } = w.paying.counted.at(-1) ?? assert.fail("nothing was counted");
      assert.deepEqual([untold, metered.input, metered.output], ["call-3", null, null]);
    },

  // canon:50n2r8 — Keep-away binds every account
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  "what a run may be given is judged anew at each step and call: a document withdrawn, a project kept away, an account that stops serving":
    async (state, env) => {
      const { w, own, desk, begin, kept, held, ordered, did, uses, ends } = driver(state, env);
      await w.ready();
      const { document } = await bring(w, PAID);
      w.now.door.set(READS, () => ({ document, words: PAID }));
      const run = await begin({ over: { kind: "record", item: null } });
      const look = await ordered(run, did(await ordered(run), PLAN));
      await uses(run, look, "use-1");
      const before = held(run);
      await limit(w, document, [id(TIPS)]);
      assert.deepEqual(await desk.leave(before, { id: "call-1", step: look.step, sends: 30 }), { halt: true });
      const anew = await ordered(run);
      assert.ok(anew.name === "look" && anew.step !== look.step && !JSON.stringify(anew).includes("$5,000"));
      assert.deepEqual(await uses(run, anew, "use-2"), { said: JSON.stringify({ refused: "subject_absent" }) });
      // The stretch that is over does nothing more.
      assert.deepEqual(await desk.next(before, null), { halt: true });

      // The account is chosen again once, and then the run waits for its member, or ends by the code.
      w.paying.now.presentsNothing = "unattended_ruled_out";
      const asks = async () =>
        desk.leave(held(run), { id: `call-${held(run).segment}`, step: (await ordered(run)).step, sends: 30 });
      assert.deepEqual(await asks(), { halt: true });
      assert.equal(kept(run).work?.state, "working");
      assert.deepEqual(await asks(), { halt: true });
      assert.equal(kept(run).work?.wait?.for, "member");
      w.paying.now.presentsNothing = null;
      await w.done("ann", attendRun, { run });
      assert.ok("presents" in (await asks()));
      assert.equal(w.paying.chosen.at(-1)?.present, true);
      w.clock.advance(4 * MINUTE);
      await ordered(run, did(await ordered(run), NOTES));
      assert.equal(w.paying.chosen.at(-1)?.present, false);

      const over = await begin();
      const plan = await ordered(over);
      w.now.keptAway = { project: TIPS };
      assert.deepEqual(await desk.leave(held(over), { id: "call-9", step: plan.step, sends: 30 }), { halt: true });
      assert.deepEqual(
        [ends(over), w.paying.counted.length],
        [{ why: "refused", code: "material_kept_away", by: null }, 0],
      );
      assert.equal(own.rows(sql`SELECT n FROM ${WORK} WHERE n = ${kept(over).n}`).length, 0);
    },

  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a proposal is sent once: one that a stop left between is found where it is held, and after an end none goes out":
    async (state, env) => {
      const { w, desk, begin, held, ordered, did, spent, ends, proposals } = driver(state, env);
      await w.ready();
      const open: { sent: string; as: { proposal: string } }[] = [];
      // Its owner lists the oldest first, and another run left a whole page of them.
      const before = Array.from({ length: 200 }, (_, n) => ({ id: `WP-OLD-${n}`, sent: "", as: null }));
      w.now.door.set("open_guide_proposals", (asked) => {
        const { project, after, limit } = asked as { project: string; after: string | null; limit: number };
        assert.equal(project, TIPS, "an owner may list what is proposed by the run's project");
        const all = [...before, ...open.map((one) => ({ id: one.as.proposal, ...one }))];
        const from = all.findIndex(({ id: one }) => one === after) + 1;
        return all.slice(from, from + limit) as unknown as JsonValue;
      });
      const now = { stops: "" as "" | "before" | "after", made: null as JsonValue | undefined };
      w.now.door.set("propose_guide", (sent) => {
        if (now.stops === "before") throw new Error("a stop");
        const as = { proposal: `WP-${open.length + 1}` };
        open.push({ sent: JSON.stringify(sent), as });
        if (now.stops === "after") throw new Error("a stop");
        return { made: now.made === undefined ? as : now.made };
      });
      const writes = async (run: string) => {
        const look = await ordered(run, did(await ordered(run), PLAN));
        return did(await ordered(run, did(look, NOTES)), composed([], [GUIDE]));
      };
      now.made = undefined;
      now.stops = "after";
      const run = await begin();
      const wrote = await writes(run);
      await assert.rejects(desk.next(held(run), wrote));
      assert.deepEqual(proposals(run), ["sending"]);
      now.stops = "";
      assert.deepEqual(await desk.next(held(run), wrote), { halt: true });
      assert.deepEqual(
        [ends(run), proposals(run), open.length, spent(run).proposals],
        [{ why: "finished" }, ["held"], 1, 1],
      );

      // Cut off before it went out, and the run stopped then: it is looked for, isn't there, and is given up.
      open.length = 0;
      now.stops = "before";
      const stopped = await begin();
      await assert.rejects(desk.next(held(stopped), await writes(stopped)));
      now.stops = "";
      const shown = await w.done("ann", stopRun, { run: stopped });
      assert.deepEqual([proposals(stopped), shown.made, spent(stopped).proposals], [["refused"], [], 0]);
      assert.deepEqual([open.length, w.credentials.runs.get(stopped)?.closed], [0, true]);

      // What a member had done already takes nothing of the bound, and is told of.
      now.made = null;
      const again = await begin();
      await desk.next(held(again), await writes(again));
      assert.deepEqual([proposals(again), spent(again).proposals], [["was_done"], 0]);
    },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  "a capture is asked for at an address the run found, signed in only by what its member opened, and is waited for":
    async (state, env) => {
      const { w, own, desk, begin, kept, held, ordered, did, uses, spent } = driver(state, env);
      await w.ready();
      const page = "https://port.example/minutes/2024";
      const { document } = await capture(w, "https://port.example/index", `See ${page}`);
      const sent: JsonValue[] = [];
      w.now.door.set(READS, () => ({ document, words: `See ${page}` }));
      w.now.door.set("request_capture", (args) => {
        sent.push(args);
        return { request: "CREQ-1", state: "waiting", document: null, expires: at(w.clock.now() + DAY) };
      });
      const run = await begin();
      const place = { site: "port.example", whose: "own" } as const;
      const takes = (address: string, signIn: JsonValue = null) => ({
        address,
        words: "Made up",
        page: "as_served",
        signIn,
      });
      let look = await ordered(run, did(await ordered(run), PLAN));
      const composedOne = await uses(run, look, "use-1", "request_capture", takes("https://port.example/secret"));
      assert.ok(JSON.stringify(composedOne).includes("address_composed"));
      await uses(run, look, "use-2");
      // The AI names a place and can't open it: the run waits for its member.
      const signed = takes(page, { place, opening: "the AI's own" });
      assert.deepEqual(await uses(run, look, "use-3", "request_capture", signed), { halt: true });
      assert.deepEqual(kept(run).work?.wait, { for: "login", directed: null });
      assert.equal(await w.refused("ann", directRunLogin, { run, place, use: true }), "login_not_callers");
      const directs = runMandate(w.assistant)(await w.as(SCHEDULER), id(run))?.directsLogin;
      assert.equal(directs?.(place), false);
      // Directed and opened, as their open page does.
      own.transact(null, (tx) => {
        const { n } = kept(run);
        runIn(
          tx,
          sql`INSERT INTO ${LOGIN} (n, site, whose, session, at) VALUES (${n}, ${place.site}, 'own', 's-ann', '')`,
        );
        return accept(true);
      });
      assert.equal(directs?.(place), true);
      holdOpening(own, kept(run), place, { opening: "OPENS-IT" as never, until: at(w.clock.now() + HOUR) as never });
      own.transact(null, (tx) => move(own, tx, kept(run).n, { event: "resumed" }));
      await carryOn(own, kept(run).n);
      look = await ordered(run);
      assert.ok("said" in (await uses(run, look, "use-4", "request_capture", signed)));
      assert.deepEqual(sent, [{ ...takes(page, { place, opening: "OPENS-IT" }), words: null }]);
      assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, "OPENS-IT"), []);
      // Asked again of the same address it is the same request, and takes nothing more of the bound.
      await uses(run, look, "use-5", "request_capture", takes(page));
      assert.equal(spent(run).captures, 1);
      assert.deepEqual(await desk.next(held(run), did(look, NOTES)), { halt: true });
      assert.equal(kept(run).work?.wait?.for, "captures");
      assert.equal(own.rows(sql`SELECT request FROM ${CAPTURE} WHERE ended = 0`).length, 1);
      w.now.live = false;
      assert.equal(directs?.(place), false);
    },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "a run directs a fetch of what it found, reads what its member gave it, and is told why of the rest": async (
    state,
    env,
  ) => {
    const { w, own, begin } = driver(state, env);
    await w.ready();
    const { document } = await capture(w, "https://port.example/index", "In the open.");
    const { document: inTips } = await bring(w, "Kept to the project.");
    await limit(w, inTips, [id(TIPS)]);
    const run = await begin();
    const web = own.given.web;
    const address = (path: string) => `https://port.example/${path}` as PublicAddress;
    showDocument(web, run as never, id(document), [address("found/2024")]);
    showDocument(web, run as never, id(inTips), [address("kept")]);
    showMembers(web, run as never, address("given"));
    const reader = runMandate(w.assistant);
    const mandate = reader(await w.as(SCHEDULER), id(run)) ?? assert.fail("it directs nothing");
    const judged = (path: string) => {
      const one = address(path);
      return [
        ...(["read", "capture"] as const).map((purpose) => mandate.covers(one, "asked", purpose)),
        mandate.covers(one, "by_redirect", "read"),
        mandate.variedFrom?.(one, "asked") ?? null,
        mandate.whyNot?.(one, "capture") ?? null,
      ];
    };
    assert.deepEqual(judged("found/2024"), [true, true, true, null, null]);
    assert.deepEqual(judged("found/2025"), [false, false, true, address("found/2024"), null]);
    assert.deepEqual(judged("given"), [true, false, true, null, "address_undirected"]);
    assert.deepEqual(judged("kept"), [false, false, false, null, "address_in_confidence"]);
    assert.deepEqual(judged("made/up"), [false, false, true, null, null]);
    assert.equal(mandate.member, actor("ann"));
    assert.equal(reader(await w.as("bo"), id(run)), null);
    await w.done("ann", stopRun, { run });
    assert.equal(reader(await w.as(SCHEDULER), id(run)), null);
  },

  // canon:19f91f — A failure is always explained to the member it affects, in plain words, and nothing fails silently
  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  "a use, a leave and a step asked twice at once are done and counted once": async (state, env) => {
    const { w, own, desk, begin, held, ordered, did, uses, spent, proposals } = driver(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    const waits = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const { door, accounts } = own.given;
    const { credential } = accounts;
    Object.assign(own.given, {
      door: async (request: Parameters<typeof door>[0]) => {
        // What is on its way is slower than the list of what is held.
        await waits(String(request.op) === "propose_guide" ? 100 : 5);
        return door(request);
      },
    });
    Object.assign(accounts, {
      credential: async (...given: Parameters<typeof credential>) => {
        await waits(5);
        return credential(...given);
      },
    });
    const run = await begin();
    const plan = await ordered(run);
    const leave = () => desk.leave(held(run), { id: "call-1", step: plan.step, sends: 300 });
    const [first, second] = await Promise.all([leave(), leave()]);
    assert.ok("presents" in first && "presents" in second);
    assert.deepEqual([spent(run).calls, spent(run).sent], [1, 300]);
    const look = await ordered(run, did(plan, PLAN));
    const twice = (name: string) => Promise.all([uses(run, look, name), uses(run, look, name)]);
    w.now.door.set(READS, () => ({ document, words: PAID }));
    const [said, again] = await twice("use-1");
    assert.deepEqual(said, again);
    w.now.door.set(READS, () => ({ ok: false, code: "arguments_malformed" }));
    await twice("use-2");
    assert.deepEqual([spent(run).looks, spent(run).pages], [1, 1]);
    let made = 0;
    w.now.door.set("open_guide_proposals", () => []);
    w.now.door.set("propose_guide", () => {
      made += 1;
      return { made: { proposal: `WP-${made}` } };
    });
    const wrote = did(await ordered(run, did(look, NOTES)), composed([], [GUIDE]));
    const sending = desk.next(held(run), wrote);
    await waits(40);
    assert.deepEqual(await Promise.all([sending, desk.next(held(run), wrote)]), [{ halt: true }, { halt: true }]);
    assert.deepEqual([made, proposals(run), spent(run).proposals], [1, ["held"], 1]);
    assert.deepEqual(
      (await w.done("ann", readRun, { run })).made.map(({ as }) => as),
      [{ proposal: "WP-1" }],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "a proposal is taken for held only where it is this run's, is not sent again where its owner can't be asked, and is counted by itself where it has no id":
    async (state, env) => {
      const { w, desk, begin, held, ordered, did, spent, ends, proposals } = driver(state, env);
      await w.ready();
      let open: object[] | null = [];
      let made = 0;
      let isStopped = true;
      w.now.door.set("open_guide_proposals", () => (open ?? { ok: false, code: "position_malformed" }) as JsonValue);
      w.now.door.set("propose_guide", () => {
        if (isStopped) throw new Error("a stop");
        made += 1;
        return { made: { proposal: `WP-${made}` } };
      });
      const cutOff = async () => {
        const run = await begin();
        const look = await ordered(run, did(await ordered(run), PLAN));
        const wrote = did(await ordered(run, did(look, NOTES)), composed([], [GUIDE]));
        isStopped = true;
        await assert.rejects(desk.next(held(run), wrote));
        isStopped = false;
        return { run, again: () => desk.next(held(run), wrote) };
      };
      const sent = JSON.stringify(JSON.parse(GUIDE.takes));
      // Another run's says whose it is; this one's never went out, and does now.
      const mine = await cutOff();
      open = [{ sent, as: { proposal: "WP-OTHER" }, by: "ai:AIC-OTHER" }];
      await mine.again();
      assert.deepEqual([made, proposals(mine.run)], [1, ["held"]]);
      // One whose owner doesn't say is another's where that run was answered it.
      const next = await cutOff();
      open = [{ sent, as: { proposal: "WP-1" } }];
      await next.again();
      assert.deepEqual([made, proposals(next.run)], [2, ["held"]]);
      // Nor can it be told whose one is while another run was cut off too: neither says that it made it.
      const [one, other] = [await cutOff(), await cutOff()];
      open = [{ sent, as: { proposal: "WP-9" } }];
      await one.again();
      await other.again();
      assert.deepEqual([made, proposals(one.run), proposals(other.run)], [2, ["not_known"], ["not_known"]]);
      const unasked = await cutOff();
      open = null;
      await unasked.again();
      assert.deepEqual([made, proposals(unasked.run), spent(unasked.run).proposals], [2, ["not_known"], 1]);
      assert.deepEqual(
        (await w.done("ann", readRun, { run: unasked.run })).made.map(({ as }) => as),
        ["not_known"],
      );

      // Two places in one document share its id, and are two; past the bound none goes out, and it was sending then.
      w.now.door.set("propose_guide", () => ({ made: { within: "INFO-2026-aaaaaaaaaaaaaaaa" } }));
      const run = await begin({ bounds: { proposals: 2 } });
      const look = await ordered(run, did(await ordered(run), PLAN));
      const compose = await ordered(run, did(look, NOTES));
      const place = (guide: string) => ({ ...GUIDE, takes: JSON.stringify({ request: null, proposal: { guide } }) });
      await desk.next(held(run), did(compose, composed([], ["one", "two", "three"].map(place))));
      assert.deepEqual([proposals(run), spent(run).proposals], [["held", "held"], 2]);
      assert.deepEqual(ends(run), { why: "bound", bound: "proposals", at: "send" });
    },

  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  "a telephone number or a verdict of one word is sent back, and an id, a date or a name of one is not": async (
    state,
    env,
  ) => {
    const { w, begin, ordered, did } = driver(state, env);
    await w.ready();
    const run = await begin();
    const look = await ordered(run, did(await ordered(run), PLAN));
    const compose = await ordered(run, did(look, NOTES));
    const of = (...role: string[]) => ({ ...GUIDE, takes: JSON.stringify({ request: null, proposal: { role } }) });
    const given = [of("415-555-0134"), of("corrupt"), of("INFO-2026-aaaaaaaaaaaaaaaa", "2026-03-05", "Garcia")];
    const mend = await ordered(run, did(compose, composed([], given)));
    const back = (mend.asked as { sentBack: { why: string[] }[] }).sentBack;
    assert.deepEqual(
      back.map(({ why }) => why),
      [["contact_given"], ["verdict_given"]],
    );
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a document's words may say that a rule was followed where their field is for such, and the AI's own may not": async (
    state,
    env,
  ) => {
    const { w, begin, ordered, did, uses } = driver(state, env);
    await w.ready();
    const said = "The contract was awarded in accordance with the charter.";
    const { document } = await bring(w, said);
    w.now.door.set(READS, () => ({ document, words: said }));
    const run = await begin();
    const look = await ordered(run, did(await ordered(run), PLAN));
    await uses(run, look, "use-1");
    const compose = await ordered(run, did(look, NOTES));
    const of = (proposal: object) => ({ ...GUIDE, takes: JSON.stringify({ request: null, proposal }) });
    assert.match(JSON.stringify(compose.answer), /\. Say it as an instruction\."/u);
    const row = (...texts: string[]) => of({ cells: texts.map((text) => ({ text })) });
    const given = [
      ...[of({ quote: said }), of({ why: said }), of({ sentence: "The contract was awarded unlawfully." })],
      // A name nobody read is none, though it is one word; and a line's words are no cell but with those beside them.
      ...[of({ label: "Globex" }), row("The contract was", "awarded in accordance with the charter."), row("awarded")],
    ];
    const mend = await ordered(run, did(compose, composed([], given)));
    const back = (mend.asked as { sentBack: { why: string[] }[] }).sentBack;
    assert.deepEqual(
      back.map(({ why }) => why),
      [["verdict_given"], ["quote_not_read"], ["rests_on_nothing"], ["rests_on_nothing"]],
    );
  },

  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  "what came with the work handed over may be said again where its receiver takes a text's own sentences, and nowhere else; and what is proposed is for what was asked about":
    async (state, env) => {
      const { w, ordered, did } = driver(state, env);
      await w.ready();
      const policy = "An unnamed official is asked for a second paper.";
      const request = {
        ...{ id: newRequestId(w.holds(ASSISTANT_PACKAGE).work([])), kind: GUIDE_WORK.name },
        ...{
          receiver: GUIDE_WORK.receiver.name,
          ask: { text: `${policy} Say who said it.`, about: "minutes" },
          subject: id(TIPS),
        },
      };
      assert.ok((await assistantRoute(w.assistant).take(await w.as("ann"), request)).ok);
      const run = String((await w.done("ann", runOfRequest, { request: request.id })).run);
      const asked = { over: { kind: "project", item: TIPS }, asked: { is: "request", request: request.id } } as const;
      const { shown } = await w.done("ann", quoteRun, { ...asked, bounds: null, remakes: null, agreed: [] });
      await w.done("ann", answerRunWait, { run, answer: { accept: shown } });
      const compose = await ordered(run, did(await ordered(run, did(await ordered(run), PLAN)), NOTES));
      const of = (proposal: object) => ({ ...GUIDE, takes: JSON.stringify({ request: null, proposal }) });
      const given = [of({ sentence: [policy] }), of({ why: policy, about: "another" }), of({ quote: policy })];
      const mend = await ordered(run, did(compose, { suggests: [], proposals: given }));
      const back = (mend.asked as { sentBack: { takes: { proposal: object } }[] }).sentBack;
      assert.deepEqual(
        back.map(({ takes }) => Object.keys(takes.proposal)),
        [["why", "about"], ["quote"]],
      );
      assert.equal((back[0]?.takes.proposal as { about?: string }).about, "minutes");
    },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what is proposed is of the run's own project, or of none, whatever its AI says": async (state, env) => {
    const { w, desk, begin, held, ordered, did } = driver(state, env);
    await w.ready();
    const sent: JsonValue[] = [];
    const machines: JsonValue[] = [];
    w.now.door.set("propose_guide", (given) => {
      sent.push((given as { project: JsonValue }).project);
      machines.push((given as { machine: JsonValue }).machine);
      return { made: { proposal: `WP-${sent.length}` } };
    });
    const other = {
      ...GUIDE,
      takes: JSON.stringify({
        ...{ request: null, project: "PROJ-2026-bbbbbbbbbbbbbbbb", machine: { function: "a reader", version: "9" } },
        proposal: { guide: "minutes" },
      }),
    };
    for (const over of [
      { kind: "project", item: id(TIPS) },
      { kind: "record", item: null },
    ] as const) {
      const run = await begin({ over });
      const compose = await ordered(run, did(await ordered(run, did(await ordered(run), PLAN)), NOTES));
      const { model } = (compose as unknown as { ai: { model: string } }).ai;
      await desk.next(held(run), did(compose, composed([], [other])));
      // Which AI it is, code says too.
      assert.equal((machines.at(-1) as { version: string }).version, model);
    }
    assert.deepEqual(sent, [id(TIPS), null]);
  },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a turn said before goes from a step under way once a document its run had read may be read no more": async (
    state,
    env,
  ) => {
    const { w, desk, begin, held, ordered, did, uses, ends } = driver(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    w.now.door.set(READS, () => ({ document, words: PAID }));
    const over = { kind: "record", item: null } as const;
    const said = await begin({ over });
    const look = await ordered(said, did(await ordered(said), PLAN));
    await uses(said, look, "use-1");
    const compose = await ordered(said, did(look, NOTES));
    await desk.next(held(said), did(compose, composed([quote(document)])));
    assert.deepEqual(ends(said), { why: "finished" });
    const before = [{ by: "assistant", words: PAID, run: said }] as const;
    const run = await begin({ over, asked: { is: "ask", words: "And then?", before } });
    const plan = await ordered(run);
    assert.ok(JSON.stringify(plan).includes("$5,000"));
    await limit(w, document, [id(TIPS)]);
    assert.deepEqual(await desk.leave(held(run), { id: "call-1", step: plan.step, sends: 30 }), { halt: true });
    const anew = await ordered(run);
    assert.ok(anew.step !== plan.step && !JSON.stringify(anew).includes("$5,000"));
  },

  // canon:ysgr1e — A member or the system may do a step, and its record says which
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what a run raised in a step is that step's product, though a stop came as it was being told": async (state, env) => {
    const { w, own, desk, begin, held, ordered, did, proposals } = driver(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    const question = await opened(w, "Was the audit paid for?");
    const planned = await w.done("ann", planStep, {
      ...{ work: "Read the minutes of the board", place: { on: "questions", questions: [question] } },
      ...{ project: null, day: null, apart: [], start: false },
    });
    const { step } = planned.step;
    const raised = await opened(w, "Who signed for the audit?");
    w.now.door.set("surface_question", () => ({ made: { thing: raised } }));
    const run = await begin({ over: { kind: "question", item: question }, asked: { is: "step", step } });
    let order = await ordered(run);
    while (order.name !== "compose") order = await ordered(run, did(order, order.name === "plan" ? PLAN : NOTES));
    const { transact } = own;
    Object.assign(own, {
      transact: (...given: Parameters<typeof transact>) => {
        const answer = transact.apply(own, given);
        if (proposals(run)[0] === "held") throw new Error("a stop");
        return answer;
      },
    });
    const says = { suggests: [], proposals: [asksOf(document)] };
    await assert.rejects(desk.next(held(run), did(order, says)));
    Object.assign(own, { transact });
    await w.settle();
    const found = await w.done("ann", stepFinds, { step, after: null, limit: 9 });
    assert.deepEqual(
      found.items.flatMap((one) => (one.found === "product" ? [one.product] : [])),
      [{ record: raised }],
    );
  },
});
