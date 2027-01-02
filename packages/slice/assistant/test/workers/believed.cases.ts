// What is believed of a run's AI, and what it is told where it isn't: an empty look, an id that reads as a number, words
// cut out of a sentence, and that it declined to answer; and who sees a step that serves what a run itself raised.
import assert from "node:assert/strict";
import type { PagePicture } from "@civicsmith/intake-acquisition";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { LOOKS_PACKAGE, type LookGiven } from "@civicsmith/slice-looks";
import type { MembersOnlyUncounted, ToolGiven } from "@civicsmith/slice-run-kinds";
import { planStep, readStep } from "@civicsmith/slice-steps";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, id, MINE, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { type AssistantStart, runReads, transcriber, translator } from "../../contract.ts";
import { rest } from "../../src/read.ts";
import { accept } from "../../src/values.ts";
import { wordsOf } from "../../src/words.ts";
import { call, composed, driver, GUIDE, NOTES, PAID, PLAN, READS } from "./driver.ts";

const UNCOUNTED: MembersOnlyUncounted = "members_only_uncounted";
const DRAY = { id: "ENT-2026-0001", label: "Dray and Sons", aliases: ["Dray"] };
const ON_DRAY = {
  ...{ words: "Nothing was found on Dray and Sons.", says: "not_held" },
  rests: [{ on: "look", level: "content", found: false }],
};
const guide = (proposal: object) => ({ ...GUIDE, takes: JSON.stringify({ request: null, proposal }) });
type Back = { readonly takes: JsonValue; readonly why: readonly string[]; readonly reads?: readonly string[] };

/** A driver that walks a run up to what it writes, with what its AI read on the way. */
async function writing(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, begin, ordered, did, uses } = d;
  await w.ready();
  const composing = async (...answers: readonly JsonValue[]) => {
    const run = await begin();
    const look = await ordered(run, did(await ordered(run), PLAN));
    for (const [at, answer] of answers.entries()) {
      w.now.door.set(READS, () => answer);
      await uses(run, look, `use-${at + 1}`);
    }
    return { run, compose: await ordered(run, did(look, NOTES)) };
  };
  const sentBack = ({ asked }: Awaited<ReturnType<typeof ordered>>) =>
    (asked as unknown as { readonly sentBack: readonly Back[] }).sentBack;
  return { ...d, composing, sentBack };
}

export const Cases = casesObject({
  // canon:ej0xnp — The assistant answers only from what the team holds
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a look that left out only texts for members bears out that nothing was found, and the log never says that it isn't there":
    async (state, env) => {
      const { w, own, desk, kept, held, ordered, did, composing } = await writing(state, env);
      let condition: string = UNCOUNTED;
      const look = (): LookGiven => ({
        at: own.instant(),
        level: "content",
        authority: { kind: "run", act: id("") },
        subject: { kind: "entity", entity: id(DRAY.id) },
        state: "looked_indeterminate",
        governed: false,
        condition: condition as ForeignCode,
        ...{ bound: null, result: null, change: null, detail: null },
      });
      const nothing = { documents: [], things: [], work: [], own: null } as const;
      const tools = own.given.tools.map(
        (tool): ToolGiven =>
          tool.use === "read"
            ? { ...tool, reads: (_asked, answer) => ({ ...nothing, look: "items" in Object(answer) ? look() : null }) }
            : tool,
      );
      Object.assign(own, { given: { ...own.given, tools } satisfies AssistantStart });
      const answers = [DRAY, { items: [], next: null, membersOnly: true }];

      const { run, compose } = await composing(...answers);
      assert.deepEqual(await desk.next(held(run), did(compose, composed([ON_DRAY]))), { halt: true });
      const result = wordsOf(own, kept(run), 1, "result");
      assert.ok(result?.is === "answer");
      assert.deepEqual([result.sentences.map(({ words }) => words), result.withheld], [[ON_DRAY.words], []]);
      assert.ok(w.keeps(LOOKS_PACKAGE, UNCOUNTED).length > 0);
      assert.deepEqual(w.keeps(LOOKS_PACKAGE, "looked_absent"), []);

      // By any other condition it can't be told whether anything was there.
      condition = "text_undetermined";
      const other = await composing(...answers);
      const mend = await ordered(other.run, did(other.compose, composed([ON_DRAY])));
      assert.ok(JSON.stringify(mend.asked).includes("absence_not_looked"));
    },

  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  "an id that reads as a telephone number may be proposed where it was read whole, and nowhere else": async (
    state,
    env,
  ) => {
    const { ordered, did, composing, sentBack } = await writing(state, env);
    const [read, unread, within] = ["a", "b", "c"].map((one) => `${one.repeat(27)}4155550134${one.repeat(27)}`);
    const { run, compose } = await composing({ file: read ?? "", note: `See ${within} there.` });
    const given = [read, unread, within].map((one) => guide({ guide: one }));
    const back = sentBack(await ordered(run, did(compose, composed([], given))));
    assert.deepEqual(
      back.map(({ takes, why }) => [(takes as { proposal: { guide: string } }).proposal.guide, why]),
      [
        [unread, ["contact_given"]],
        [within, ["contact_given"]],
      ],
    );
  },

  // canon:86ma6q — A run checks its own work before proposing, with the system's own checks
  "words cut out of a sentence are sent back with the whole of it, which then goes out": async (state, env) => {
    const { w, desk, held, ordered, did, ends, proposals, composing, sentBack } = await writing(state, env);
    w.now.door.set("propose_guide", () => ({ made: { proposal: "WP-1" } }));
    const closed = "The pier is closed from 1 August until further notice.";
    const page = `Notice of closing\n${closed}`;
    const { document } = await bring(w, page);
    const { run, compose } = await composing({ document, words: page });
    const mend = await ordered(run, did(compose, composed([], [guide({ quote: closed })])));
    assert.deepEqual(
      sentBack(mend).map(({ why, reads }) => ({ why, reads })),
      [{ why: ["rests_on_nothing"], reads: [page] }],
    );
    assert.deepEqual(await desk.next(held(run), did(mend, composed([], [guide({ quote: page })]))), { halt: true });
    assert.deepEqual([ends(run), proposals(run)], [{ why: "finished" }, ["held"]]);
  },

  // canon:7h7gk4 — When the AI can't go on
  "a run ends as its AI declines to answer, but not by a statement that was refused, nor while it mends what it wrote":
    async (state, env) => {
      const { w, desk, begin, held, ordered, did, ends, proposals, composing } = await writing(state, env);
      const leaves = async (run: string, step: string, name: string) =>
        assert.ok(!("halt" in (await desk.leave(held(run), { id: name, step, sends: 30 }))), name);
      const refused = (name: string) => ({ ...call(name), ended: "refused" }) as const;

      const first = await begin();
      const { step } = await ordered(first);
      await leaves(first, step, "call-1");
      const opening = { for: "one_member", reply: null, objected: false } as const;
      assert.deepEqual(await desk.told(held(first), step, { ...refused("call-1:opening"), opening }), { go: true });
      assert.equal(ends(first), undefined);
      assert.deepEqual(await desk.told(held(first), step, refused("call-1")), { halt: true });
      assert.deepEqual(ends(first), { why: "declined" });

      w.now.door.set("propose_guide", () => ({ made: { proposal: "WP-1" } }));
      const { run, compose } = await composing();
      const given = [GUIDE, guide({ guide: "415-555-0134" })];
      const mend = await ordered(run, did(compose, composed([], given)));
      assert.equal(mend.name, "mend");
      await leaves(run, mend.step, "call-2");
      assert.deepEqual(await desk.told(held(run), mend.step, refused("call-2")), { go: true });
      assert.deepEqual(await desk.next(held(run), { step: mend.step, answer: null, cut: false }), { halt: true });
      assert.deepEqual([ends(run), proposals(run)], [{ why: "finished" }, ["held"]]);
    },

  // canon:7h7gk4 — When the AI can't go on
  "a single asking that an AI declines is told as that, and isn't asked again by itself": async (state, env) => {
    const { w, own } = driver(state, env);
    await w.ready();
    const { agent } = own.given;
    const askOnce: typeof agent.askOnce = async (ask) => {
      const said = await agent.askOnce(ask);
      return said.ok && "stopped" in said.answer ? { ...said, answer: { ...said.answer, stopped: "refused" } } : said;
    };
    Object.assign(own, { given: { ...own.given, agent: { ...agent, askOnce } } satisfies AssistantStart });
    const of = { document: id((await bring(w, PAID)).document), project: null, account: null };
    const translated = await translator(w.assistant)(await w.as("ann"), { ...of, words: PAID, to: "es" });
    assert.deepEqual(translated, { ok: false, code: "declined" });
    const pictures: readonly PagePicture[] = [{ page: 1, bytes: new Uint8Array(3), mediaType: "image/png" }];
    const asked = { ...of, account: "AIACCT-team", pages: [1], member: actor("ann") };
    const read = await transcriber(w.assistant).transcribe(w.whole(), asked, pictures);
    assert.deepEqual(read, { ok: false, code: "declined", again: false });
  },

  // canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a step on a question that a run raised, and then read, is seen by whoever may see all that the run read": async (
    state,
    env,
  ) => {
    const { w, own, begin, kept, held } = driver(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    const { document: secret } = await bring(w, "Told in confidence.");
    await limit(w, secret, [MINE]);
    const run = await begin();
    w.here.seesRuns = (ctx) => runReads(w.assistant).seen(ctx)({ by: run, at: own.instant() }) === true;
    const { bearer } = held(run) as unknown as { readonly bearer: Who };
    const from = { instances: [document], why: "" };
    const raised = await w.done(bearer, surfaceQuestion, { question: "Who signed for it?", about: [], from });
    const { step } = (
      await w.done("ann", planStep, {
        ...{ work: "Ask the clerk", place: { on: "questions", questions: [raised.question] }, project: null },
        ...{ day: null, apart: [], start: false },
      })
    ).step;
    const reads = (use: string, documents: readonly string[], things: readonly string[]) =>
      own.transact(null, (tx) => {
        const of = { documents: documents.map(id), things: things.map(id), work: [] };
        return accept(rest(tx, kept(run), 1, { role: "read", id: use }, of, own.instant()));
      });
    const isHeld = async (who: string) => heldAndVisible(own.given.record, await w.as(who), id(step)).ok;
    reads("use-1", [], [step]);
    for (const who of ["ann", "bo"]) {
      assert.equal((await w.done(who, readStep, { step })).step, step);
      assert.equal(await isHeld(who), true);
    }
    reads("use-2", [secret], []);
    assert.equal((await w.done("ann", readStep, { step })).step, step);
    assert.equal(await w.refused("bo", readStep, { step }), "step_unknown");
    assert.deepEqual([await isHeld("ann"), await isHeld("bo")], [true, false]);
  },
});
