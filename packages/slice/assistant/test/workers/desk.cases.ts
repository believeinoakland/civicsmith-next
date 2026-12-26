import assert from "node:assert/strict";
import type { CallToldNow, Desk, Held, StepOrder } from "@civicsmith/fleet-agent";
import type { PublicAddress } from "@civicsmith/intake-fetch";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE } from "@civicsmith/slice-looks";
import { showDocument, showMembers } from "@civicsmith/slice-run-web";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, HOUR, id, MINUTE, SCHEDULER, TIPS } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import {
  ASSISTANT_PACKAGE,
  type AssistantAsked,
  assistantDesk,
  attendRun,
  directRunLogin,
  quoteRun,
  runMandate,
  startRun,
  stopRun,
} from "../../contract.ts";
import { silentFrom } from "../../src/calls.ts";
import { move } from "../../src/moves.ts";
import { holdOpening } from "../../src/openings.ts";
import { carryOn } from "../../src/owed.ts";
import { answersOf, type Run, runKept } from "../../src/runs.ts";
import { spentBy } from "../../src/spent.ts";
import { runIn, State } from "../../src/state.ts";
import { CAPTURE, LOGIN, OWED, PROPOSAL, WORK } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { wordsOf } from "../../src/words.ts";
import { world } from "./world.ts";

const PAID = "The board paid $5,000 for the audit.";
const READS = "guides_in_force";
const quote = (document: string) => ({
  words: `"${PAID}"`,
  says: "quote",
  rests: [{ on: "words", document, address: "p1", quote: PAID }],
});
const joins = (words: string) => ({ words, says: "joins", rests: [] });
const composed = (sentences: readonly object[], proposals: readonly object[] = []) => ({
  ...{ sentences, asksBack: null, offers: [], suggests: [], proposals },
});
const PLAN = { understood: "", looks: ["the minutes"] };
const NOTES = { notes: "The minutes tell of it." };
const GUIDE = { tool: "propose_guide", takes: JSON.stringify({ request: null, proposal: { guide: "minutes" } }) };

function driver(state: DurableObjectState, env: CasesEnv) {
  const w = world(state, env);
  const own = State.of(w.assistant);
  const desk = assistantDesk(w.assistant);
  const begin = async (over: Partial<AssistantAsked> = {}): Promise<string> => {
    const asked: AssistantAsked = {
      ...{ over: { kind: "project", item: TIPS }, bounds: null, remakes: null, agreed: [] },
      asked: { is: "ask", words: "What was paid for the audit?", before: [] },
      ...over,
    } as AssistantAsked;
    const { shown } = await w.done("ann", quoteRun, asked);
    return (await w.done("ann", startRun, { ...asked, shown })).run;
  };
  const kept = (run: string): Run => runKept(own, run) ?? assert.fail("the run is gone");
  /** What the worker holds of a run's stretch now. */
  const held = (run: string): Held =>
    (w.worker.took.findLast((one) => one.run === run) as Held | undefined) ?? assert.fail("the worker has it not");
  const ordered = async (run: string, did: Parameters<Desk["next"]>[1] = null): Promise<StepOrder> => {
    const order = await desk.next(held(run), did);
    return "halt" in order ? assert.fail(`halted: ${JSON.stringify(kept(run).end ?? kept(run).work)}`) : order;
  };
  const did = ({ step }: StepOrder, answer: unknown) => ({ step, answer: answer as JsonValue, cut: false });
  const uses = (run: string, { step }: StepOrder, name: string, tool = READS, takes: JsonValue = {}) =>
    desk.use(held(run), step, { id: name, tool, takes });
  const spent = (run: string, answer = 1) => spentBy(own, kept(run), answer);
  const ends = (run: string) => kept(run).end?.end;
  const proposals = (run: string) =>
    own.rows(sql`SELECT state FROM ${PROPOSAL} WHERE n = ${kept(run).n} ORDER BY rowid`).map((row) => row.state);
  return { w, own, desk, begin, kept, held, ordered, did, uses, spent, ends, proposals };
}
const call = (name: string, metered: Partial<CallToldNow["metered"]> = {}): CallToldNow => ({
  ...{ call: name, connecting: 1, at: "2026-01-01T00:00:00.000Z", cost: null, answeredBy: "one", ended: "answered" },
  ...{ charged: "account", opening: null, searched: [], trouble: null },
  metered: {
    ...{ input: null, output: null, cache_read: null, cache_write: null },
    cache_write_long: null,
    search: null,
    ...metered,
  },
});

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
      look.tools.some(({ name }) => name === READS) && !look.tools.some(({ name }) => name === "propose_guide"),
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
      const { w, own, desk, begin, kept, held, ordered, did, uses, spent, ends } = driver(state, env);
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
      await desk.told(held(run), plan.step, call("call-1", { input: 900 }));
      assert.equal(spent(run).tokens, 16_900);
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
      await desk.next(held(run), did(compose, composed([quote(document)])));
      assert.deepEqual(ends(run), { why: "bound", bound: "looks", at: "look" });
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
      assert.deepEqual([ends(over), w.paying.counted.length], [{ why: "refused", code: "material_kept_away" }, 0]);
      assert.equal(own.rows(sql`SELECT n FROM ${WORK} WHERE n = ${kept(over).n}`).length, 0);
    },

  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a proposal is sent once: one that a stop left between is found where it is held, and after an end none goes out":
    async (state, env) => {
      const { w, desk, begin, held, ordered, did, spent, ends, proposals } = driver(state, env);
      await w.ready();
      const open: { sent: string; as: { proposal: string } }[] = [];
      w.now.door.set("open_guide_proposals", () => open as unknown as JsonValue);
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
});
