// On what a run's proposals rest: all that it had read by then, by itself or as it was told of another run's words; who
// may see that, and what goes with a document. Each run reads by the driver, and what it proposed is asked of here as the
// package that holds a proposal does.
import assert from "node:assert/strict";
import { expungeDocument, openToTeam, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { newRequestId } from "@civicsmith/kernel-work";
import type { ToolGiven } from "@civicsmith/slice-run-kinds";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { DAY, id, MINE, MINUTE, TIPS, value, type Who } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { ASSISTANT_PACKAGE, type AssistantStart, assistantRoute, runOfRequest, runReads } from "../../contract.ts";
import { counted } from "../../src/read.ts";
import { runIn } from "../../src/state.ts";
import { ANSWER, PROPOSAL, RESTS } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { driver, PAID, PLAN, READS } from "./driver.ts";
import { GUIDE_WORK } from "./world.ts";

const KEPT_IN = "The consultant was paid twice.";
const WHY = { ground: { ground: "confidential" }, reason: "It names a source." } as const;

/** A driver by which a run reads documents, and by which it is asked who may see what a run had read. */
function carrying(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, own, begin, ordered, did, uses } = d;
  /** What a look answers beside a document's words: what a call is told of another run's proposal. */
  const tells = { of: (): JsonValue => ({}) };
  w.now.door.set(READS, (args) => ("document" in (args as object) ? args : tells.of()));
  const looks = async (run: string) => ordered(run, did(await ordered(run), PLAN));
  const reads = async (run: string, ...documents: readonly string[]) => {
    const look = await looks(run);
    for (const [n, document] of documents.entries())
      await uses(run, look, `use-${n}`, READS, { document, words: KEPT_IN });
    return look;
  };
  const sees = async (who: Who, by: string, at: Instant = own.instant()) =>
    runReads(w.assistant).seen(await w.as(who))({ by, at });
  const following = (...turns: readonly { readonly by: "member" | "assistant"; readonly run: string }[]) =>
    begin({
      asked: { is: "ask", words: "And then?", before: turns.map((turn) => ({ ...turn, words: "It was paid." })) },
    });
  const sends = (run: string, stands: string) =>
    own.transact(null, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${PROPOSAL} (n, answer, id, op, state, held_as, held_id, at) VALUES (${d.kept(run).n}, 1, ${`${run} 1`}, 'propose_guide', ${stands}, 'proposal', 'WPROP-1', ${own.instant()})`,
      );
      return accept(true);
    });
  return { ...d, tells, looks, reads, sees, following, sends };
}

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "what a run proposed rests on all it had read by then, for each call as it sees that now, and is counted so": async (
    state,
    env,
  ) => {
    const { w, own, begin, reads, uses, sees, sends, kept, held } = carrying(state, env);
    await w.ready();
    const first = (await bring(w, PAID)).document;
    const second = (await bring(w, KEPT_IN)).document;
    const run = await begin();
    const look = await reads(run, first);
    const early = own.instant();
    w.clock.advance(MINUTE);
    await uses(run, look, "use-late", READS, { document: second, words: KEPT_IN });
    sends(run, "held");
    const { bearer } = held(run) as unknown as { readonly bearer: Who };
    const both = async (who: Who) => [await sees(who, run, early), await sees(who, run)];
    assert.deepEqual([await both("bo"), await sees("bo", "RUN-99")], [[true, true], false]);

    await limit(w, second, [MINE]);
    assert.deepEqual(
      [await both("bo"), await both("ann")],
      [
        [true, false],
        [true, true],
      ],
    );
    assert.deepEqual(await both(bearer), [true, "gone"], "nor is its AI given back what it may no longer have");
    // One is counted to those alone who may see all that its run had read, whether or not it is the AI's own words.
    const { given } = own;
    const proposed = async (who: Who, free: { whole: readonly string[]; beside: readonly string[] }) => {
      const tools = given.tools.map((tool) =>
        tool.proposes === null ? tool : ({ ...tool, proposes: { ...tool.proposes, free } } as ToolGiven),
      );
      Object.assign(own, { given: { ...given, tools } satisfies AssistantStart });
      const { did } = counted(own, await w.as(who), kept(run), 1);
      Object.assign(own, { given });
      return did.proposals;
    };
    const whole = { whole: ["guide"], beside: [] };
    assert.deepEqual(await proposed("ann", whole), 1);
    assert.deepEqual(await proposed("bo", whole), 0);
    assert.deepEqual(await proposed("bo", { whole: [], beside: ["why"] }), 0);

    await w.done("ann", openToTeam, { documents: [second], reason: "It may be told." } as never);
    assert.deepEqual(await both("bo"), [true, true], "they come back once it is opened");
    // In a team's copy put back no run has its answers, and what it read says it; with neither, nothing does.
    own.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${ANSWER} WHERE n = ${kept(run).n}`)));
    assert.equal(await sees("bo", run), true);
    own.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${RESTS} WHERE n = ${kept(run).n}`)));
    assert.equal(await sees("bo", run), false);
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a run told another's words, in a turn given back or by a look, has read what those rest on": async (state, env) => {
    const { w, own, begin, reads, looks, uses, sees, following, tells, held } = carrying(state, env);
    await w.ready();
    const first = (await bring(w, PAID)).document;
    const second = (await bring(w, KEPT_IN)).document;
    const said = await begin();
    const look = await reads(said, first);
    const then = own.instant();
    w.clock.advance(MINUTE);
    await uses(said, look, "use-late", READS, { document: second, words: KEPT_IN });
    const turned = await following({ by: "assistant", run: said });
    const twice = await following({ by: "assistant", run: turned });
    const typed = await following({ by: "member", run: said });
    const looked = await begin();
    const step = await looks(looked);
    const ctx = await w.as((held(looked) as unknown as { readonly bearer: Who }).bearer);
    tells.of = () => {
      assert.equal(runReads(w.assistant).seen(ctx)({ by: said, at: then }), true);
      return {};
    };
    await uses(looked, step, "use-0", READS, {});
    const all = () => Promise.all([said, turned, twice, typed, looked].map((run) => sees("bo", run)));
    assert.deepEqual(await all(), [true, true, true, true, true]);
    await limit(w, second, [MINE]);
    assert.deepEqual(await all(), [false, false, false, true, true], "the look told of what was made before that");
    await limit(w, first, [MINE]);
    assert.deepEqual(await all(), [false, false, false, true, false]);
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a run rests on what the request it was given names, and is seen by a call that has its project in sight": async (
    state,
    env,
  ) => {
    const { w, own, sees } = carrying(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    const { given } = own;
    const names = (ask: JsonValue) => ({ documents: [id((ask as { sheet: string }).sheet)], things: [], work: [] });
    const tools = given.tools.map((tool) =>
      tool.proposes?.open == null ? tool : ({ ...tool, proposes: { ...tool.proposes, names } } as ToolGiven),
    );
    Object.assign(own, { given: { ...given, tools } satisfies AssistantStart });
    const request = {
      ...{ id: newRequestId(w.holds(ASSISTANT_PACKAGE).work([])), kind: GUIDE_WORK.name, subject: id(TIPS) },
      ...{ receiver: GUIDE_WORK.receiver.name, ask: { sheet: document } },
    };
    assert.ok((await assistantRoute(w.assistant).take(await w.as("ann"), request)).ok);
    const run = String((await w.done("ann", runOfRequest, { request: request.id })).run);
    assert.equal(await sees("ann", run), true);
    // One who has joined the project, in a call whose own sight is without it.
    const ctx = await w.as("ann");
    const apart = { ...ctx, sight: { ...ctx.sight, projects: [] } } as unknown as typeof ctx;
    assert.equal(runReads(w.assistant).seen(apart)({ by: run, at: own.instant() }), false);
    await limit(w, document, [MINE]);
    assert.equal(await sees("bo", run), false);
  },

  // canon:2fvj3r — Expunging
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "once a document goes, each package is asked to remove what every run proposed that had read it, again where any is left":
    async (state, env) => {
      const { w, own, begin, reads, sees, following, sends, held } = carrying(state, env);
      const asked: (readonly string[])[] = [];
      let holds: string | null = null;
      w.now.forgetters.push({
        owner: "@civicsmith/finds" as never,
        forget: async ({ by, from }, { ground, by: member }) => {
          asked.push([by, from, ground.ground, member]);
          return by === holds ? { ok: false, code: "hold_in_place" } : { ok: true, value: true };
        },
      });
      const calls = () => asked.splice(0);
      await w.ready();
      const { document } = await bring(w, PAID);
      const run = await begin();
      const from = own.instant();
      await reads(run, document);
      w.clock.advance(MINUTE);
      const turned = await following({ by: "assistant", run });
      await begin();
      sends(run, "sending");
      const { bearer } = held(run) as unknown as { readonly bearer: Who };
      holds = turned;
      await w.done("ann", expungeDocument, { document, ...WHY });
      assert.deepEqual([await sees("ann", run), await sees(bearer, run)], ["gone", "gone"]);
      const on = [from, "confidential", "ann"];
      const every = [
        ["ai-1", ...on],
        [run, ...on],
        [turned, ...on],
      ];
      await w.settle();
      assert.deepEqual(calls(), every, "of the third run nothing is asked: it read nothing");
      // One was on its way, and one was kept by a hold: each is asked again a day later, and then no more.
      holds = null;
      await w.pass(DAY);
      assert.deepEqual(calls(), every);
      await w.pass(DAY);
      assert.deepEqual(calls(), []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was read in a file of a letter that gave way goes likewise, though the letter stays": async (state, env) => {
    const { w, begin, reads, sees } = carrying(state, env);
    const asked: string[] = [];
    w.now.forgetters.push({
      owner: "@civicsmith/finds" as never,
      forget: async ({ by }) => {
        asked.push(by);
        return { ok: true, value: true };
      },
    });
    await w.ready();
    const source = (await bring(w, KEPT_IN)).document;
    const text = `${KEPT_IN} Yours, the team.`;
    const letter = (await capture(w, "https://harbor.example/letter.txt", text)).document;
    value(registerSentLetters(w.start.withholding, (document) => document === letter));
    const before = await begin();
    await reads(before, letter);
    await w.done("ann", expungeDocument, { document: source, ...WHY });
    const going = { document: letter, words: [{ of: source }, " Yours, the team."] } as never;
    value(await removePassage(w.start.withholding, await w.as("bo"), going));
    w.clock.advance(MINUTE);
    const since = await begin();
    await reads(since, letter);
    assert.deepEqual([await sees("ann", before), await sees("ann", since)], ["gone", true]);
    await w.settle();
    assert.deepEqual(asked, ["ai-1", before]);
  },
});
