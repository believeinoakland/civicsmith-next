// A question asked as a job: the program searches as the run, one message goes out and what is provably wrong goes back, and the
// answer is the papers' own sentences. Every reply here is written by hand.
import assert from "node:assert/strict";
import { exchangeTold } from "@civicsmith/fleet-agent";
import { readText } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, describeOp } from "@civicsmith/kernel-ops";
import { browse, search } from "@civicsmith/slice-find";
import type { ToolGiven } from "@civicsmith/slice-run-kinds";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { type AssistantStart, assistantGate } from "../../contract.ts";
import { wordsOf } from "../../src/words.ts";
import { driver } from "./driver.ts";

const PAID = "The board paid $5,000 for the audit.";
const OWED = "Was it owed?";
const COST = "The audit cost $6,000.";
/** The question behind it points back to what was paid, and no question is shown as what comes next. */
const HELD = [
  { at: 0, why: "around" },
  { at: 1, why: "asks" },
];
const NOTHING = { things: [], work: [], look: null } as const;

/** A driver whose record has these papers, each of one page. */
export async function asking(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, own } = d;
  await w.ready();
  const papers = new Map<string, string>();
  for (const text of [`${PAID} ${OWED}`, COST]) papers.set((await bring(w, text)).document, text);
  const unitsOf = (document: string) => [
    { place: { kind: "pdf-page", ref: "page 1", page: 0 }, text: papers.get(document) ?? "", says: "document" },
  ];
  const documentIn = (args: JsonValue) => (args as { readonly document: string }).document;
  const answers: readonly (readonly [unknown, (args: JsonValue) => unknown])[] = [
    [search, () => ({ lanes: [], documents: [], tally: { allSearched: true }, unread: false })],
    [
      browse,
      () => ({
        items: [...papers.keys()].map((paper, n) => ({ id: paper, name: `Minutes ${n + 1}` })),
        ...{ total: papers.size, unread: false },
      }),
    ],
    [readText, (args) => ({ items: unitsOf(documentIn(args)), next: null })],
  ];
  const tools = answers.map(
    ([op]) =>
      ({
        ...{ op, parts: [], use: "read", proposes: null },
        reads: (args: JsonValue) =>
          op === readText
            ? {
                ...{ ...NOTHING, documents: [id(documentIn(args))] },
                own: {
                  document: id(documentIn(args)),
                  parts: [{ address: "page 1", words: papers.get(documentIn(args)) ?? "" }],
                },
              }
            : { ...NOTHING, documents: op === browse ? [...papers.keys()].map(id) : [], own: null },
      }) as unknown as ToolGiven,
  );
  const gate = assistantGate(w.assistant);
  const door: AssistantStart["door"] = async ({ op, args, credential }) => {
    const admitted = await admitPackageCaller(own.given.ops, credential);
    const found = tools.findIndex((tool) => describeOp(tool.op as never).name === op);
    const judged = admitted.ok && found >= 0 ? gate(admitted.value, describeOp(tools[found]?.op as never)) : null;
    if (judged === null || !judged.ok) return { ok: false, code: "assistant_gate_refused" as never };
    return { ok: true, value: answers[found]?.[1](args as JsonValue) as JsonValue };
  };
  const given: AssistantStart = { ...own.given, tools: [...own.given.tools, ...tools], door };
  Object.assign(own, { given: { ...given, jobs: ["answer_from_record"] } satisfies AssistantStart });
  const result = (run: string) => {
    const words = wordsOf(own, d.kept(run), 1, "result");
    return words?.is === "answer" ? words : assert.fail("there is no answer");
  };
  return { ...d, given, papers, result };
}
export const reply = (sentences: readonly string[], differ: readonly string[] = []) =>
  JSON.stringify({
    ...{ parts: [{ asked: "", lines: sentences, whole: true }], with: [] },
    differ: differ.length === 0 ? [] : [differ],
  });

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "a question is answered by the papers' own sentences, and a line that there isn't goes back once": async (
    state,
    env,
  ) => {
    const { own, desk, begin, kept, held, ordered, did, spent, ends, given, result } = await asking(state, env);
    const run = await begin();
    // Asked twice at once, as by a worker that was renewed, it searches once: the list, two papers, and the tally.
    const [order, other] = await Promise.all([ordered(run), ordered(run)]);
    assert.deepEqual(other, order);
    assert.equal(spent(run).looks, 4);
    assert.equal(spent(run).pages, 2);
    const { name, told, asked, soFar, tools, answer } = order;
    assert.deepEqual([name, told, soFar, tools, answer], ["compose", exchangeTold(), [], [], null]);
    for (const line of [`P1.1 ${PAID}`, `P1.2 ${OWED}`, `P2.1 ${COST}`]) assert.ok(String(asked).includes(line), line);

    const again = await ordered(run, did(order, reply(["P1.1", "P9.9"])));
    assert.notEqual(again.step, order.step);
    assert.notEqual(again.asked, asked);
    assert.deepEqual([kept(run).work?.pass, spent(run).looks], [1, 4]);
    // What stands meanwhile says nothing of how far it answers.
    assert.equal((result(run).searched as { answers?: unknown }).answers, null);

    const last = await desk.next(held(run), did(again, reply(["P1.1", "P1.2", "P2.1"], ["P1.1", "P2.1"])));
    assert.deepEqual([last, ends(run)], [{ halt: true }, { why: "finished" }]);
    const { sentences, withheld, searched } = result(run);
    assert.deepEqual(
      sentences.map(({ words }) => words),
      [PAID, OWED, COST],
    );
    assert.deepEqual(withheld, []);
    assert.deepEqual(searched, {
      ...{ answers: "all", notAnswered: [], differ: [[0, 2]], differBy: [null], notes: HELD },
      ...{ with: [], first: [], replaced: [], twoAmounts: [], heads: [], isOpenUntold: false },
      parts: [{ asked: null, lines: [0, 1, 2], isWhole: true }],
      ...{ counted: null, mayBeMore: false, words: [], read: { pages: 2, papers: 2 } },
      ...{ days: [], withoutDay: null, also: [] },
      notRead: {
        ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
        ...{ isBeside: false, isAllSearchable: true },
      },
    });
    assert.equal(kept(run).instructions.length, 1);
    assert.match(kept(run).instructions[0] ?? "", /\/answer_from_record@/);

    // canon:3axwg0 — No team is offered a job through the exchange until the final rules are approved and the job is tested under them
    Object.assign(own, { given });
    const usual = await begin();
    assert.equal(kept(usual).work?.job, null);
    assert.equal((await ordered(usual)).name, "plan");
  },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a paper that is limited between two messages goes from the message, the state and the answer": async (
    state,
    env,
  ) => {
    const { w, own, desk, begin, kept, held, ordered, did, spent, papers, result } = await asking(state, env);
    const run = await begin();
    await ordered(run, did(await ordered(run), reply(["P1.1", "P2.1", "P9.9"])));
    assert.deepEqual(
      result(run).sentences.map(({ words }) => words),
      [PAID, COST],
    );
    const [, second = ""] = papers.keys();
    await limit(w, id(second), [DUES]);
    papers.delete(second);
    assert.deepEqual(await desk.next(held(run), null), { halt: true });
    assert.equal(wordsOf(own, kept(run), 1, "exchange"), null);
    const { sentences, searched, withheld } = result(run);
    assert.deepEqual(
      sentences.map(({ words }) => words),
      [PAID],
    );
    assert.deepEqual([searched, withheld], [{ withheld: true, notes: [{ at: 0, why: "around" }] }, ["no_longer_seen"]]);
    // It searches anew: the list, the one paper, and the tally.
    const order = await ordered(run);
    assert.equal(spent(run).looks, 7);
    assert.ok(String(order.asked).includes(PAID));
    assert.ok(!String(order.asked).includes("6,000"));
  },
});
