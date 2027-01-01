// The papers' own days in a question asked as a job: told to the AI in the title lines, and kept for the papers that are shown.
import assert from "node:assert/strict";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import type { AssistantStart } from "../../contract.ts";
import { names, onRecord, wordsGiven } from "./on-record.ts";

type PaperDays = NonNullable<AssistantStart["paperDays"]>;
const MEETING = { kind: "meeting", day: "2051-03-14" } as const;
const ISSUED = { kind: "issued", day: "2051-05-02" } as const;
/** What the record gives of each paper, by its place. */
const DAYS: readonly ReturnType<PaperDays>[number][] = [MEETING, ISSUED, null];

async function dated(state: DurableObjectState, env: CasesEnv) {
  const d = await onRecord(state, env, [
    { name: "Minutes", pages: ["The board paid $5,000 for the audit."] },
    { name: "Ledger", pages: ["Fee of $6,000 to Bly."] },
    { name: "Note", pages: ["Bly was paid."] },
  ]);
  const asked: (readonly number[])[] = [];
  const paperDays: PaperDays = (_ctx, papers) => {
    const at = papers.map((one) => d.ids.indexOf(one));
    asked.push(at);
    return at.map((n) => DAYS[n] ?? null);
  };
  Object.assign(d.own, { given: { ...d.own.given, paperDays } satisfies AssistantStart });
  return { ...d, asked };
}

export const Cases = casesObject({
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the days of all papers are asked for at once, told in the title lines, and kept for the papers that are shown":
    async (state, env) => {
      const { desk, begin, held, ordered, did, ids, asked, searched } = await dated(state, env);
      const run = await begin({ asked: { is: "ask", words: "What was the latest fee that was paid?", before: [] } });
      const order = await ordered(run);
      assert.deepEqual(asked, [[0, 1, 2]]);
      for (const title of [
        "[P1] Minutes (meeting of 14 March 2051; page 1)",
        "[P2] Ledger (2 May 2051; page 1)",
        "[P3] Note (page 1)",
      ])
        assert.ok(String(order.asked).includes(title), title);
      assert.deepEqual(await desk.next(held(run), did(order, names("all", ["P1.1", "P3.1"]))), { halt: true });
      const { days, withoutDay } = searched(run);
      // Of the ledger no sentence is shown; of the three papers read the note alone has no day.
      assert.deepEqual([days, withoutDay], [[{ document: ids[0], ...MEETING }], 1]);
    },

  "a second search asks for the days of its new papers alone, and a question that doesn't hang on them counts none":
    async (state, env) => {
      const { desk, how, begin, held, ordered, did, ids, asked, searched } = await dated(state, env);
      Object.assign(how, { total: 100, found: { "paid*": [0], "audit*": [0], fee: [1] } });
      const run = await begin();
      const words = await ordered(run, did(await ordered(run), names("some", ["P1.1"], { left: "the audit" })));
      const more = await ordered(run, did(words, wordsGiven("fee")));
      assert.deepEqual(asked, [[0], [1]]);
      for (const title of ["[P1] Minutes (meeting of 14 March 2051)", "[P2] Ledger (2 May 2051; page 1)"])
        assert.ok(String(more.asked).includes(title), title);
      assert.deepEqual(await desk.next(held(run), did(more, names("all", ["P1.1", "P2.1"]))), { halt: true });
      const { days, withoutDay } = searched(run);
      const both = [
        { document: ids[0], ...MEETING },
        { document: ids[1], ...ISSUED },
      ];
      assert.deepEqual([days, withoutDay], [both, null]);
    },
});
