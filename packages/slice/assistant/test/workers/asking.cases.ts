import assert from "node:assert/strict";
import { PART_BOUNDS } from "@civicsmith/fleet-agent";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { newRequestId, type WorkRequest } from "@civicsmith/kernel-work";
import type { AccountOwner, AiAccountId } from "@civicsmith/slice-ai-accounts";
import type { ChooseCode, ChooseDetail, UseAsked } from "@civicsmith/slice-ai-use";
import { type AskedFor, PART_USES, type SaidBefore } from "@civicsmith/slice-run-kinds";
import type { StoppedBy } from "@civicsmith/slice-run-states";
import { planStep, readStep } from "@civicsmith/slice-steps";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, HOUR, id, MINE, MINUTE, TIPS, type Who } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  ASSISTANT_PACKAGE,
  type AssistantAsked,
  answerRunWait,
  assistantRoute,
  expungeFromAssistant,
  quoteRun,
  type RunQuoted,
  readRun,
  replyRuns,
  requestJudge,
  runOfRequest,
  startRun,
  stopRun,
  type WaitAnswered,
} from "../../contract.ts";
import { BECOMES, chooses } from "../../src/choosing.ts";
import { move } from "../../src/moves.ts";
import { carryOn } from "../../src/owed.ts";
import { rest } from "../../src/read.ts";
import { type Run, runKept, type WaitKept } from "../../src/runs.ts";
import { State } from "../../src/state.ts";
import { RUN, WORK } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { putWords, wordsOf } from "../../src/words.ts";
import { GUIDE_WORK, REPLY_WORK, world } from "./world.ts";

const RECORD = { kind: "record", item: null } as const;
const TIPS_ITSELF = { kind: "project", item: TIPS } as const;
const ASK: AskedFor = { is: "ask", words: "What was paid for the harbor audit?", before: [] };
const asked = (over: Partial<AssistantAsked> = {}): AssistantAsked => ({
  over: RECORD,
  asked: ASK,
  bounds: null,
  remakes: null,
  agreed: [],
  ...over,
});
const REQUEST = "the request of a plan";
/** The runs of ann's that are open. */
const openRuns = () =>
  sql`SELECT count(*) AS open FROM ${RUN} r JOIN ${WORK} w ON w.n = r.n WHERE r.member = ${actor("ann")}`;

function driver(state: DurableObjectState, env: CasesEnv) {
  const w = world(state, env);
  const own = State.of(w.assistant);
  const quote = (over: Partial<AssistantAsked> = {}, who: Who = "ann") => w.done(who, quoteRun, asked(over));
  const start = async (over: Partial<AssistantAsked> = {}, who: Who = "ann") => {
    const { shown } = await quote(over, who);
    return w.ask(who, startRun, { ...asked(over), shown });
  };
  const running = async (over: Partial<AssistantAsked> = {}, who: Who = "ann"): Promise<string> => {
    const begun = await start(over, who);
    return begun.ok ? begun.value.run : assert.fail(`not started: ${JSON.stringify(begun)}`);
  };
  const kept = (run: string): Run => runKept(own, run) ?? assert.fail("the run is gone");
  /** Has a run wait, as its desk does. */
  const waits = async (run: string, wait: Exclude<WaitKept, { for: "login" }>) => {
    own.transact(null, (tx) => move(own, tx, kept(run).n, { event: "waits", wait }));
    await carryOn(own, kept(run).n);
  };
  const answers = (run: string, answer: WaitAnswered, who: Who = "ann") => w.ask(who, answerRunWait, { run, answer });
  const work = w.holds(ASSISTANT_PACKAGE).work([]);
  /** A request as the member's route keeps it. */
  const request = (over: Partial<WorkRequest> = {}): WorkRequest => {
    return {
      id: newRequestId(work),
      kind: REPLY_WORK.name,
      receiver: REPLY_WORK.receiver.name,
      ask: { plan: "PLAN-1", reply: null },
      subject: id(TIPS),
      ...over,
    };
  };
  return { w, own, quote, start, running, kept, waits, answers, request };
}
const codeOf = (answer: { readonly ok: boolean; readonly code?: string }) => (answer.ok ? "accepted" : answer.code);
const factsOf = (answer: object) =>
  ("facts" in answer ? (answer.facts as readonly { name: string; code?: string; value?: unknown }[]) : []).map(
    ({ code, value: said }) => code ?? said,
  );
const refusing =
  (code: ChooseCode, detail: ChooseDetail = {}) =>
  () => ({ code, ...detail });

export const Cases = casesObject({
  // canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
  // canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
  "a quote opens nothing, and pressed twice at once or again later it starts one run": async (state, env) => {
    const { w, quote, kept } = driver(state, env);
    const over = { over: TIPS_ITSELF };
    const { shown, serves, takes, cannot, part, bounds } = await quote(over);
    assert.deepEqual(
      [serves?.account.account, takes.estimate.known, cannot, part, bounds],
      ["AIACCT-team", true, null, "ask", PART_BOUNDS.ask.usual],
    );
    assert.deepEqual([w.credentials.minted.size, w.worker.took.length, w.paying.held.size], [0, 0, 0]);
    const press = () => w.ask("ann", startRun, { ...asked(over), shown });
    const both = await Promise.all([press(), press()]);
    // Another's press of the same quote starts one of their own.
    const other = await w.ask("bo", startRun, { ...asked(over), shown });
    assert.equal(w.credentials.minted.size, 2);
    w.clock.advance(3 * HOUR);
    const [first, ...others] = [...both, await press()];
    for (const other of others) assert.deepEqual(other, first);
    assert.equal(w.credentials.minted.size, 2);
    assert.equal(w.worker.took.length, 2);
    const run = first?.ok ? first.value.run : assert.fail("nothing was started");
    assert.equal(w.credentials.minted.get("AIC-RUN-1")?.days, 7);
    assert.equal(kept(run).work?.state, "working");
    assert.ok(other.ok && other.value.run !== run);
    // Nothing but the one table holds what was asked.
    assert.deepEqual(
      w.keeps(ASSISTANT_PACKAGE, "harbor audit").map((name) => name.endsWith("words")),
      [true],
    );
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "what a member was shown is what starts: anything else, or anything they were shown that is another now, is refused":
    async (state, env) => {
      const { w, quote } = driver(state, env);
      const { paying } = w;
      const usual = { ...paying.now };
      const starts = async (change: () => void, over: Partial<AssistantAsked> = {}, words = asked()) => {
        Object.assign(paying.now, usual);
        const { shown } = await quote(over);
        change();
        const answer = await w.ask("ann", startRun, { ...words, ...over, shown });
        return answer.ok ? "started" : [answer.code, ...factsOf(answer)];
      };
      const nothing = () => undefined;
      assert.deepEqual(
        await starts(nothing, {}, asked({ asked: { ...ASK, words: "And for the ferry?" } as AskedFor })),
        ["shown_changed", "asked"],
      );
      assert.deepEqual(await starts(() => w.clock.advance(HOUR + MINUTE)), ["shown_changed", "hour_passed"]);
      assert.deepEqual(await starts(() => void (paying.now.owner = { kind: "member", member: actor("bo") })), [
        "shown_changed",
        "payer",
      ]);
      const elsewhere = { provider: "maker", host: "another" } as typeof usual.recipient;
      assert.deepEqual(await starts(() => void (paying.now.recipient = elsewhere)), ["shown_changed", "recipient"]);
      assert.deepEqual(await starts(() => void (paying.now.takes = paying.estimate(10, 1000, "0.51"))), [
        "shown_changed",
        "estimate",
      ]);
      // An estimate that came down is no reason to look again, nor is an address that was never quoted a start.
      assert.equal(await starts(() => void (paying.now.takes = paying.estimate(9, 900, "0.5"))), "started");
      assert.equal(await w.refused("ann", startRun, { ...asked(), shown: "no quote" }), "shown_changed");
    },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "what can't be asked is said in the quote with why, and is not started": async (state, env) => {
    const { w, own, quote, start } = driver(state, env);
    await w.ready();
    const question = await opened(w, "Was the audit paid for?");
    const inMine = await opened(w, "Who signed for it?", { project: MINE });
    const { document } = await capture(w, "https://port.example/minutes", "The board paid $5,000.");
    const { document: inTips } = await bring(w, "The plan was changed.");
    await limit(w, inTips, [id(TIPS)]);
    const over = { kind: "question", item: question } as const;
    const draft = (field: string): AskedFor => ({
      is: "draft",
      field: { op: "reword_question", field },
      typed: "Was it paid?",
      wants: null,
    });
    const rows: readonly (readonly [string, Partial<AssistantAsked>, Who?])[] = [
      ["words_malformed", { asked: { is: "ask", words: " \n", before: [] } }],
      ["words_malformed", { asked: { is: "ask", words: "a".repeat(20_001), before: [] } }],
      ["field_not_drafted", { asked: draft("why") }],
      ["accepted", { asked: draft("question") }],
      ["asked_elsewhere", { asked: { is: "objective" } }],
      ["asked_elsewhere", { asked: { is: "note", document, question } }],
      ["asked_elsewhere", { over: { kind: "question", item: null } }],
      ["accepted", { over, asked: { is: "note", document, question } }],
      ["subject_absent", { over, asked: { is: "note", document: inTips, question } }],
      ["accepted", { over: TIPS_ITSELF, asked: { is: "read", document: inTips } }],
      // Its member sees it, and a run over the record could not read it.
      ["subject_absent", { asked: { is: "read", document: inTips } }],
      ["subject_absent", { asked: { is: "explain", what: inTips, words: "What does it mean?", before: [] } }],
      ["subject_absent", { asked: { is: "suggest", about: inTips } }],
      ["accepted", { asked: { is: "explain", what: document, words: "What does it mean?", before: [] } }],
      ["accepted", { asked: { is: "suggest", about: question } }],
      ["subject_absent", { asked: { is: "suggest", about: inMine } }],
      ["subject_absent", { asked: { is: "read", document: "INFO-2026-0000000000000000" } }],
      ["subject_absent", { over: { kind: "question", item: "Q-2026-0000000000000000" } }],
      ["context_absent", { over: { kind: "question", item: inMine } }],
      ["subject_absent", { over: { kind: "project", item: MINE } }, "bo"],
      ["not_joined_participant", { over: TIPS_ITSELF }, "cy"],
      ["bounds_malformed", { bounds: { minutes: PART_BOUNDS.ask.most.minutes + 1 } }],
      ["bounds_malformed", { bounds: { calls: 1.5 } }],
      ["remade_unknown", { over: TIPS_ITSELF, remakes: "RUN-99" }],
      ["asked_elsewhere", { asked: { is: "step", step: "STEP-1" }, over: { kind: "record", item: "x" } }],
      ["asked_elsewhere", { over: TIPS_ITSELF, asked: { is: "step", step: "STEP-1" } }],
      ["subject_absent", { over, asked: { is: "step", step: "STEP-1" } }],
      ["request_absent", { asked: { is: "request", request: REQUEST } }],
    ];
    for (const [code, what, who = "ann"] of rows) {
      const { cannot } = await quote(what, who);
      assert.equal(cannot?.code ?? "accepted", code, JSON.stringify(what).slice(0, 200));
      if (what.asked?.is !== "request") assert.equal(codeOf(await start(what, who)), code);
    }
    const wrong = await start({ asked: { is: "ask", words: "a".repeat(20_001), before: [] } });
    assert.deepEqual(factsOf(wrong), ["words", 20_001, 20_000]);
    // With their suggestions off a draft is made from what they typed alone.
    assert.deepEqual((await quote({ asked: draft("question") })).uses, []);
    w.now.suggestions.add("ann");
    assert.deepEqual((await quote({ asked: draft("question") })).uses.includes("read"), true);
    // Of what its part may do, a run is said to do only what some tool here serves.
    assert.deepEqual((await quote()).uses, ["read", "web", "capture", "propose_guide"]);
    // A document whose project is kept from AI is not there for one.
    w.now.keptAway = { project: TIPS };
    assert.equal(
      (await quote({ over: TIPS_ITSELF, asked: { is: "read", document: inTips } })).cannot?.code,
      "subject_absent",
    );
    w.now.keptAway = null;
    w.worker.is = "worker_absent";
    assert.equal(codeOf(await start()), "assistant_unavailable");
    w.worker.is = "there";
    // Those that wait count among a member's open ones, and a limit reached is told with when it ends.
    const until = at(w.clock.now() + DAY);
    w.paying.now.refuses = refusing("limit_reached", { until });
    assert.deepEqual((await quote()).cannot, { code: "limit_reached", detail: { until } });
    const atLimit = await start();
    assert.deepEqual([codeOf(atLimit), "askAgain" in atLimit && atLimit.askAgain], ["limit_reached", until]);
    w.paying.now.refuses = null;
    while (own.rows(openRuns())[0]?.open !== 10) if (codeOf(await start()) !== "accepted") break;
    assert.equal(codeOf(await start()), "runs_over");
    assert.equal((await quote()).cannot?.code, "runs_over");
    assert.equal(codeOf(await start({}, "bo")), "accepted");
  },

  // canon:7z23py — Transcripts are internal notes, never in the record
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a turn said before is told only from a run of the member's own whose project and documents this one may have":
    async (state, env) => {
      const { w, own, quote, running, kept } = driver(state, env);
      await w.ready();
      const { document } = await bring(w, "The board paid $5,000.");
      const read = async (over: Partial<AssistantAsked>, who: Who, what: string | null) => {
        const run = kept(await running(over, who));
        if (what !== null)
          own.transact(null, (tx) =>
            accept(
              rest(
                tx,
                run,
                1,
                { role: "read", id: "use-1" },
                { documents: [id(what)], things: [], work: [] },
                own.instant(),
              ),
            ),
          );
        return String(run.run);
      };
      const turns: Record<string, string> = {
        open: await read({}, "ann", null),
        read: await read({}, "ann", document),
        project: await read({ over: TIPS_ITSELF }, "ann", null),
        another: await read({}, "bo", null),
        none: "RUN-99",
      };
      const left = async (over: Partial<AssistantAsked> = {}) => {
        const out: string[] = [];
        for (const [name, run] of Object.entries(turns)) {
          const before: readonly SaidBefore[] = [{ by: "member", words: name, run }];
          const { leavesOut } = await quote({ ...over, asked: { is: "ask", words: "And then?", before } });
          if (leavesOut === 1) out.push(name);
        }
        return out;
      };
      assert.deepEqual(await left(), ["project", "another", "none"]);
      assert.deepEqual(await left({ over: TIPS_ITSELF }), ["another", "none"]);
      await limit(w, document, [id(TIPS)]);
      assert.deepEqual(await left(), ["read", "project", "another", "none"]);
      assert.deepEqual(await left({ over: TIPS_ITSELF }), ["another", "none"]);
      // What is left out isn't held either.
      const before: readonly SaidBefore[] = [{ by: "member", words: "of the project", run: turns.project ?? "" }];
      const run = kept(await running({ asked: { is: "ask", words: "And then?", before } }));
      assert.deepEqual(wordsOf(own, run, 1, "asked")?.asked, { is: "ask", words: "And then?", before: [] });
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a start that is cut short is shown to nobody, and is cleared as its member starts one again": async (state, env) => {
    const { w, quote, kept, own } = driver(state, env);
    for (const fails of ["mint", "open"] as const) {
      const { shown } = await quote();
      w.credentials.now.fails = fails;
      await assert.rejects(w.ask("ann", startRun, { ...asked(), shown }));
      w.credentials.now.fails = null;
      const before = w.credentials.runs.size;
      const again = await w.ask("ann", startRun, { ...asked(), shown });
      const run = again.ok ? again.value.run : assert.fail(`not started again: ${again.code}`);
      assert.equal(w.credentials.runs.size, before + 1);
      assert.equal(kept(run).work?.state, "working");
    }
    const minted = [...w.credentials.minted.values()];
    // One that was minted as the act was stopped, before its name was kept, reaches nothing: it never opened a run.
    assert.deepEqual(
      minted.map(({ run, revoked }) => [run !== null, revoked]),
      [
        [false, false],
        [true, false],
        [false, true],
        [true, false],
      ],
    );
    assert.equal(own.rows(openRuns())[0]?.open, 2);
    // One cut off once its run was opened is ended by whoever comes first, and its credential goes as its member returns.
    const { shown: other } = await quote();
    const transact = own.transact.bind(own);
    let steps = 0;
    Object.assign(own, {
      transact: (...given: Parameters<typeof transact>) => {
        const answer = transact(...given);
        steps += 1;
        if (steps === 3) throw new Error("a stop");
        return answer;
      },
    });
    await assert.rejects(w.ask("ann", startRun, { ...asked(), shown: other }));
    Object.assign(own, { transact });
    await w.settle();
    const cut = [...w.credentials.minted.values()].at(-1);
    assert.deepEqual([cut?.run !== null, cut?.revoked], [true, false]);
    await quote().then(({ shown }) => w.done("ann", startRun, { ...asked(), shown }));
    assert.equal(cut?.revoked, true);
    // One refused is ended at once, with its credential revoked, and its code told.
    w.credentials.now.fails = { refuses: "context_absent" };
    const { shown } = await quote();
    assert.equal(await w.refused("ann", startRun, { ...asked(), shown }), "context_absent");
    assert.equal([...w.credentials.minted.values()].at(-1)?.revoked, true);
    assert.equal(own.rows(openRuns())[0]?.open, 3);
  },

  // canon:ysgr1e — A member or the system may do a step, and its record says which
  "a step handed over is done in the run from the start, and one under way is not handed over again": async (
    state,
    env,
  ) => {
    const { w, running, start } = driver(state, env);
    await w.ready();
    const question = await opened(w, "Was the audit paid for?");
    const { step } = await w.done("ann", planStep, {
      work: "Read the minutes of the board",
      place: { on: "questions", questions: [question] },
      project: null,
      day: null,
      apart: [],
      start: false,
    });
    const over = { over: { kind: "question", item: question }, asked: { is: "step", step: step.step } } as const;
    const other = await opened(w, "Who signed for it?");
    assert.equal(codeOf(await start({ ...over, over: { kind: "question", item: other } })), "asked_elsewhere");
    const run = await running(over);
    const doing = await w.done("ann", readStep, { step: step.step });
    assert.equal(doing.state, "under_way");
    assert.equal(codeOf(await start(over)), "step_under_way");
    await w.done("ann", stopRun, { run });
    assert.notEqual((await w.done("ann", readStep, { step: step.step })).state, "under_way");
  },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "each refusal to choose an account makes of a run what the table says": async (state, env) => {
    const { w, own, running, kept } = driver(state, env);
    await w.ready();
    const run = kept(await running({ over: TIPS_ITSELF }));
    const ctx = await w.as("ann");
    const until = at(w.clock.now() + DAY);
    const next = {
      account: "AIACCT-bo" as AiAccountId,
      payer: { kind: "member", member: actor("bo") },
      adds: { known: false },
    } as const;
    const recipient = w.paying.now.recipient;
    const comes = async (code: ChooseCode, detail: ChooseDetail, present: boolean, by: Run["openedBy"] = "ask") => {
      w.paying.now.refuses = refusing(code, detail);
      const came = await chooses(own, ctx, { ...run, openedBy: by } as Parameters<typeof chooses>[2], present);
      return "wait" in came ? came.wait : "end" in came ? came.end : "chosen";
    };
    const down = { for: "provider_down", others: [], movesAt: null };
    assert.deepEqual(await comes("provider_down", {}, true), down);
    assert.deepEqual(await comes("pick_not_open", {}, true), down);
    assert.deepEqual(await comes("provider_down", {}, false), { for: "paused" });
    assert.deepEqual(await comes("payer_not_agreed", { next }, true), { for: "payer", next });
    assert.deepEqual(await comes("recipient_not_told", { recipient }, true), { for: "recipient", recipient });
    // It is kept of which account, and whose, and by which limit, and never how much that is.
    const account = "AIACCT-tips" as AiAccountId;
    const payer = { kind: "project", project: id(TIPS) as never } as const;
    const limit = { covers: "all", counts: "calls", per: "day", most: 5 } as unknown as NonNullable<
      ChooseDetail["limit"]
    >;
    for (const code of ["limit_reached", "free_amount_used"] as const) {
      const by = { code, account, payer, limit: { covers: "all", counts: "calls", per: "day" } };
      assert.deepEqual(await comes(code, { until, account, payer, limit }, true), { for: "until", until, by });
      assert.deepEqual(await comes(code, { until: null, account, payer, limit }, true), { why: "refused", code, by });
    }
    const room = { code: "room_taken", account, payer: null, limit: null };
    assert.deepEqual(await comes("room_taken", { account }, true), { for: "until", until: null, by: room });
    assert.deepEqual(await comes("keep_away_unreadable", {}, true), { for: "until", until: null, by: null });
    assert.deepEqual(await comes("unattended_ruled_out", { ruledOut: [] }, false), { for: "member", ruledOut: [] });
    assert.deepEqual(await comes("unattended_ruled_out", { ruledOut: [] }, false, "standing"), {
      why: "refused",
      code: "unattended_ruled_out",
      by: null,
    });
    await assert.rejects(comes("arguments_malformed", {}, true));
    for (const [code, becomes] of Object.entries(BECOMES) as [ChooseCode, string][])
      if (becomes === "ends") assert.deepEqual(await comes(code, {}, true), { why: "refused", code, by: null });
  },

  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "a run's own member is told which account stopped it, and whose while they see that project": async (state, env) => {
    const { w, running, kept, waits, own } = driver(state, env);
    const run = await running({ over: { kind: "record", item: null } }, "bo");
    const stopped = (project: string): StoppedBy => ({
      ...{ code: "limit_reached", account: "AIACCT-of-it" as AiAccountId, limit: null },
      payer: { kind: "project", project: id(project) as never },
    });
    const until = at(w.clock.now() + DAY);
    const told = async (who: Who = "bo") => (await w.done(who, readRun, { run })).own?.state;
    for (const project of [MINE, TIPS]) {
      await waits(run, { for: "until", until, by: stopped(project) });
      const by = { ...stopped(project), ...(project === MINE ? { payer: null } : {}) };
      const state = await told();
      assert.deepEqual(state?.state === "waiting" && state.wait, { for: "until", until, by });
      own.transact(null, (tx) => move(own, tx, kept(run).n, { event: "resumed" }));
    }
    const end = { why: "refused", code: "limit_reached" as never, by: stopped(MINE) } as const;
    own.transact(null, (tx) => move(own, tx, kept(run).n, { event: "over", end }));
    assert.deepEqual(kept(run).end?.end, end);
    const over = await told();
    assert.deepEqual(over?.state === "ended" && over.end, { ...end, by: { ...end.by, payer: null } });
  },

  "a run whose provider is down as it is asked for starts all the same, and its member is told so in the quote": async (
    state,
    env,
  ) => {
    const { w, quote, start } = driver(state, env);
    w.paying.now.refuses = refusing("provider_down");
    const { cannot, serves, takes } = await quote();
    assert.deepEqual([cannot, serves, takes.notServed], [null, null, [{ step: 0, code: "provider_down" }]]);
    assert.equal(codeOf(await start()), "accepted");
  },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:r5nsz0 — A run is driven and closed only by its principal
  "a wait is answered by its own member with what it waits for, once, and the run goes on": async (state, env) => {
    const { w, running, waits, answers, kept } = driver(state, env);
    await w.ready();
    const bo = { kind: "member", member: actor("bo") } as const;
    const ann = { kind: "member", member: actor("ann") } as const;
    const next = { account: "AIACCT-bo" as AiAccountId, payer: bo, adds: { known: false } } as const;
    const run = await running({ over: TIPS_ITSELF });
    assert.equal(codeOf(await answers(run, { agree: bo })), "not_waited");
    await waits(run, { for: "payer", next });
    assert.equal(codeOf(await answers(run, { agree: bo }, "bo")), "run_absent");
    assert.equal(codeOf(await answers(run, { agree: { kind: "team" } })), "not_waited");
    assert.equal(codeOf(await answers(run, { told: true })), "not_waited");
    const took = w.worker.took.length;
    const both = await Promise.all([answers(run, { agree: bo }), answers(run, { agree: bo })]);
    assert.deepEqual(both.map(codeOf).sort(), ["accepted", "not_waited"]);
    assert.deepEqual([kept(run).work?.state, kept(run).work?.agreed], ["working", [bo]]);
    assert.equal(w.worker.took.length, took + 1);

    const recipient = w.paying.now.recipient;
    await waits(run, { for: "recipient", recipient });
    assert.equal(codeOf(await answers(run, { told: true })), "accepted");
    assert.deepEqual(w.paying.told, [recipient]);

    const other = (account: string, owner: AccountOwner, payerAgreed = false) => ({
      account: w.paying.line(account, owner),
      ai: "ai-1" as never,
      adds: { known: false } as const,
      payerAgreed,
      recipientToTell: null,
    });
    const others = [
      other("AIACCT-ann", ann),
      other("AIACCT-team", { kind: "team" }, true),
      other("AIACCT-cy", { kind: "member", member: actor("cy") }),
    ];
    const down = { for: "provider_down", others, movesAt: null } as const;
    await waits(run, down);
    assert.equal(codeOf(await answers(run, { pick: "AIACCT-nobody" })), "pick_not_open");
    // What moves by itself asks nobody, so it goes to no payer the member didn't agree to, and to no time that is past.
    const later = at(w.clock.now() + HOUR) as Instant;
    assert.equal(codeOf(await answers(run, { moveAt: later, to: "AIACCT-cy" })), "payer_not_agreed");
    assert.equal(codeOf(await answers(run, { moveAt: at(w.clock.now()), to: "AIACCT-ann" })), "arguments_malformed");
    // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
    const within = await answers(run, { moveAt: later, to: "AIACCT-team" });
    assert.ok(within.ok, "the owner who pays already is no other payer");
    const set = await answers(run, { moveAt: later, to: "AIACCT-ann" });
    assert.ok(set.ok && set.value.own?.state.state === "waiting");
    assert.deepEqual(set.value.own.state.wait, { ...down, movesAt: later });
    assert.deepEqual(kept(run).work?.moves, { at: later, to: "AIACCT-ann", payer: ann });
    const picked = await answers(run, { pick: "AIACCT-team" });
    assert.ok(picked.ok && picked.value.state.state === "working");
    assert.deepEqual([kept(run).work?.picked, kept(run).work?.moves], ["AIACCT-team", null]);

    // The account picked is asked for at each step, until it is the first's turn again.
    const steps: UseAsked[] = [];
    const own = State.of(w.assistant);
    w.paying.now.refuses = (step) => {
      steps.push(step);
      return step.instead === null ? null : { code: "pick_not_open" };
    };
    const came = await chooses(own, await w.as("ann"), kept(run) as Parameters<typeof chooses>[2], true);
    assert.ok("chosen" in came);
    assert.deepEqual(
      steps.map(({ instead, agreed }) => [instead, agreed]),
      [
        ["AIACCT-team", [bo]],
        [null, [bo]],
      ],
    );
    assert.equal(kept(run).work?.picked, null);
  },

  // canon:r5nsz0 — A run is driven and closed only by its principal
  // canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
  "a run is stopped by its own member alone, and one whose member left its project ends as they find it": async (
    state,
    env,
  ) => {
    const { w, running, waits, answers, kept, own } = driver(state, env);
    const run = await running({ over: TIPS_ITSELF }, "bo");
    for (const who of ["ann", "cy"]) assert.equal(await w.refused(who, stopRun, { run }), "run_absent");
    const shown = await w.done("bo", stopRun, { run });
    assert.deepEqual(shown.state, { state: "ended", at: at(w.clock.now()), end: { why: "stopped" } });
    assert.equal(w.credentials.runs.get(run)?.closed, true);
    assert.equal(await w.refused("bo", stopRun, { run }), "run_closed");

    const left = await running({ over: TIPS_ITSELF }, "bo");
    await waits(left, { for: "until", until: null, by: null });
    own.transact(null, (tx) => accept(putWords(tx, kept(left), 1, "understood", "What the board paid")));
    w.here.projects.get(TIPS)?.joined.delete("bo");
    assert.equal(codeOf(await answers(left, { told: true }, "bo")), "run_closed");
    assert.deepEqual(kept(left).end?.end, { why: "refused", code: "not_joined_participant", by: null });
    assert.equal(w.credentials.runs.get(left)?.closed, true);
    assert.equal(wordsOf(own, kept(left), 1, "understood"), "What the board paid");
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a request handed over waits until its member saw what it would take, and is one run however often it is given":
    async (state, env) => {
      const { w, quote, answers, kept, request } = driver(state, env);
      const route = assistantRoute(w.assistant);
      const given = request();
      const take = async (what: WorkRequest) => {
        const ctx = await w.as("ann");
        const { refused } = await requestJudge(w.assistant)(ctx)(what);
        const runs = w.credentials.runs.size;
        const code = codeOf(await route.take(ctx, what));
        assert.equal(refused ?? "accepted", code, "it is judged beforehand as it is taken");
        if (refused !== null) assert.equal(w.credentials.runs.size, runs);
        return code;
      };
      // By its kind and what it concerns alone, too; and who has not joined its project is refused.
      const { kind } = given;
      w.now.concerns.set("PLAN-2", { project: id(TIPS) as never, limitedTo: [] });
      for (const [who, refused] of [
        ["ann", null],
        ["cy", "not_joined_participant"],
      ] as const)
        assert.deepEqual(await requestJudge(w.assistant)(await w.as(who))({ kind, subject: "PLAN-2" as Id<string> }), {
          ...{ part: "investigate", project: TIPS, refused },
        });
      // Of a project its member can't see, not even that it is kept away.
      const hidden = id("PROJ-HIDDEN");
      w.now.concerns.set("PLAN-4", { project: hidden as never, limitedTo: [] });
      w.now.keptAway = { project: hidden };
      const ofHidden = request({ subject: "PLAN-4" as Id<string> });
      assert.deepEqual(await requestJudge(w.assistant)(await w.as("ann"))(ofHidden), {
        ...{ part: "investigate", project: null, refused: "subject_absent" },
      });
      assert.equal(await take(ofHidden), "subject_absent");
      w.now.keptAway = null;
      assert.equal(w.credentials.minted.size, 0);
      await Promise.all([take(given), take(given)]);
      assert.equal(await take(given), "accepted");
      assert.equal(w.credentials.runs.size, 1);
      const { run } = await w.done("ann", runOfRequest, { request: given.id });
      if (run === null) assert.fail("the request has no run");
      assert.deepEqual((await w.done("bo", runOfRequest, { request: given.id })).run, null);
      assert.equal(await w.refused("ann", runOfRequest, { request: "no request" }), "request_absent");
      assert.deepEqual([kept(run).work?.wait, kept(run).over], [{ for: "estimate" }, TIPS_ITSELF]);
      assert.equal(w.worker.took.length, 0);

      const over = { over: TIPS_ITSELF, asked: { is: "request", request: given.id } } as const;
      assert.equal((await quote(over, "bo")).cannot?.code, "request_absent");
      assert.equal((await quote({ ...over, over: RECORD })).cannot?.code, "asked_elsewhere");
      assert.equal(
        await w.refused("ann", startRun, { ...asked(over), shown: (await quote(over)).shown }),
        "asked_elsewhere",
      );
      const bounds = { minutes: 20 };
      const { shown }: RunQuoted = await quote({ ...over, bounds });
      assert.equal(codeOf(await answers(run, { accept: (await quote()).shown })), "shown_changed");
      w.paying.now.takes = w.paying.estimate(11, 1000, "0.50");
      const above = await answers(run, { accept: shown });
      assert.deepEqual([codeOf(above), ...factsOf(above)], ["shown_changed", "estimate"]);
      w.paying.now.takes = w.paying.estimate(10, 1000, "0.50");
      const goes = await answers(run, { accept: shown });
      assert.ok(goes.ok && goes.value.state.state === "working");
      assert.deepEqual([kept(run).allowed.minutes, w.worker.took.length], [20, 1]);

      // What it is over is what it concerns: the project whose work that is, else the record.
      await w.ready();
      const question = await opened(w, "Was the audit paid for?");
      const inMine = await opened(w, "Who signed for it?", { project: MINE });
      for (const [subject, item] of [
        ["PLAN-2", TIPS],
        [question, question],
        [inMine, MINE],
        ["PLAN-3", null],
        [null, null],
      ] as const) {
        const next = request({ subject: subject as Id<string> | null });
        assert.equal(await take(next), "accepted");
        const opens = await w.done("ann", runOfRequest, { request: next.id });
        const { over: is } = kept(String(opens.run));
        assert.equal(is.kind === "record" ? null : is.item, item);
        assert.equal(w.now.handedFor.at(-1), is.kind === "project" ? item : null, "whoever asks is told its project");
      }
      assert.equal(await take(request({ kind: "another_kind" as WorkRequest["kind"] })), "request_absent");
      // The op that receives the work asked for is none of its part's, and is told among what the run may do.
      const guide = request({ kind: GUIDE_WORK.name });
      assert.equal(await take(guide), "accepted");
      const { uses } = await quote({ ...over, asked: { is: "request", request: guide.id } });
      assert.deepEqual(
        [PART_USES.investigate, uses].map((all) => all.includes("propose_guide")),
        [false, true],
      );
      // Nor is one taken over the record that no run there could read.
      w.now.concerns.set("LINE-1", { project: null, limitedTo: [TIPS] });
      assert.equal(await take(request({ subject: "LINE-1" as Id<string> })), "request_absent");
      const back = request();
      w.now.keptBack.add(back.id);
      assert.equal(await take(back), "request_absent");
      assert.equal((await w.done("ann", runOfRequest, { request: back.id })).run, null);
      w.now.keptAway = "team_kept_away";
      assert.equal(await take(request()), "team_kept_away");
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a request given again has another run once the one it had has ended, and only then, and all go as one is removed":
    async (state, env) => {
      const { w, kept, request } = driver(state, env);
      const ctx = await w.as("ann");
      const given = request({ ask: { plan: "PLAN-1", reply: "the harbor ledger" } });
      const take = async () => codeOf(await assistantRoute(w.assistant).take(ctx, given));
      const has = async () => String((await w.done("ann", runOfRequest, { request: given.id })).run);
      assert.equal(await take(), "accepted");
      const first = await has();
      await w.done("ann", stopRun, { run: first });
      await w.settle();
      assert.deepEqual([w.credentials.runs.size, await has()], [1, first], "none starts by itself");
      // A stop as another was being opened: the ended one is still what is told, and the next press opens one.
      w.credentials.now.fails = "open";
      await assert.rejects(take());
      w.credentials.now.fails = null;
      assert.equal(await has(), first);
      assert.deepEqual(await Promise.all([take(), take()]), ["accepted", "accepted"]);
      assert.equal(await take(), "accepted");
      const second = await has();
      assert.notEqual(second, first);
      assert.deepEqual([kept(first).end?.end, kept(second).work?.wait], [{ why: "stopped" }, { for: "estimate" }]);
      assert.equal(w.credentials.runs.size, 2);
      assert.equal(w.worker.took.length, 0);

      assert.notEqual(w.keeps(ASSISTANT_PACKAGE, "harbor ledger").length, 0);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromAssistant, { what: { run: second }, ground, reason: "It names a source." });
      assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, "harbor ledger"), []);
      assert.deepEqual(kept(second).end?.end, { why: "stopped" });
    },

  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  // canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
  // canon:50n2r8 — Keep-away binds every account
  "recording a reply starts a run for a plan where the paying account's owner allows it, one at a time": async (
    state,
    env,
  ) => {
    const { w, kept, request } = driver(state, env);
    const runs = replyRuns(w.assistant);
    const ctx: CallContext = await w.as("ann");
    w.now.concerns.set("PLAN-1", { project: id(TIPS) as never, limitedTo: [] });
    const plan = "PLAN-1" as Id<"PLAN">;
    const ask = { plan, reply: { action: "ACT-1", entry: "ENTRY-1" } };
    const start = (project: Id<string> | null, by = ctx) => runs.start(by, project, { id: request().id, ask });

    w.paying.now.refuses = refusing("use_switched_off");
    assert.equal(await runs.on(ctx, id(MINE)), false);
    assert.equal(codeOf(await start(id(MINE))), "reply_runs_off");
    w.paying.now.refuses = refusing("limit_reached");
    assert.equal(await runs.on(ctx, id(MINE)), true);
    assert.equal(codeOf(await start(id(MINE))), "limit_reached");
    w.paying.now.refuses = null;
    assert.equal(codeOf(await start(id(MINE), await w.as({ away: "ann" }))), "not_a_session");
    w.now.keptAway = { project: TIPS };
    assert.equal(await runs.stands(ctx, plan), "material_kept_away");
    w.now.keptAway = null;
    assert.equal(await runs.stands(ctx, plan), "ready");
    assert.equal(await runs.stands(ctx, "PLAN-9" as Id<"PLAN">), "subject_absent");
    assert.equal((await runs.takes(ctx, null, [plan])).ok, true);

    // One handed over that still waits for its member has not begun.
    const handed = request();
    assert.ok((await assistantRoute(w.assistant).take(ctx, handed)).ok);
    assert.equal(await runs.stands(ctx, plan), "ready");
    const both = await Promise.all([start(id(MINE)), start(id(MINE))]);
    assert.deepEqual(both.map(codeOf).sort(), ["accepted", "run_going"]);
    assert.equal(await runs.stands(ctx, plan), "run_going");
    const [began] = both.flatMap((one) => (one.ok ? [one.value] : []));
    const run = kept(String(began));
    assert.deepEqual([run.work?.state, run.over], ["working", TIPS_ITSELF]);
    // It is paid for by the project of the action replied to, and asked for as that use.
    w.paying.chosen.length = 0;
    await chooses(State.of(w.assistant), ctx, run as Parameters<typeof chooses>[2], true);
    assert.deepEqual(
      w.paying.chosen.map(({ use, project, part }) => [use, project, part]),
      [["reply", MINE, "investigate"]],
    );
    await w.done("ann", stopRun, { run: String(began) });
    assert.equal(await runs.stands(ctx, plan), "ready");
    // The act done over starts none anew; its member does, by giving the request.
    const own = { ...request(), id: run.request as WorkRequest["id"] };
    assert.deepEqual(await runs.start(ctx, id(MINE), { id: own.id, ask }), { ok: true, value: began });
    assert.ok((await assistantRoute(w.assistant).take(ctx, own)).ok);
    const { run: anew } = await w.done("ann", runOfRequest, { request: own.id });
    assert.notEqual(anew, began);
    assert.deepEqual(kept(String(anew)).work?.wait, { for: "estimate" });
  },
});
