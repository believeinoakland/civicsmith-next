// What an answer keeps of which sentence another replaces, once the question before it is expunged.
import assert from "node:assert/strict";
import type { SaidBefore } from "@civicsmith/slice-run-kinds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeFromAssistant } from "../../contract.ts";
import { names, onRecord } from "./on-record.ts";

const OLD = "The fee is $90,000.";
const NEW = "The fee is now $101,000.";
const ASKED = "What is the fee?";
const WHY = { ground: { ground: "confidential" }, reason: "It names a source." } as const;

export const Cases = casesObject({
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an answer whose question before it was expunged still says which sentence another replaces": async (state, env) => {
    const { w, desk, ids, begin, held, ordered, did, result, searched, said } = await onRecord(state, env, [
      { name: "Contract", pages: [OLD] },
      { name: "Amendment", pages: [NEW] },
    ]);
    const former = await begin({ asked: { is: "ask", words: ASKED, before: [] } });
    assert.deepEqual(await desk.next(held(former), did(await ordered(former), names("all", ["P1.1"]))), { halt: true });
    const before: readonly SaidBefore[] = [
      { by: "member", words: ASKED, run: former },
      { by: "assistant", words: OLD, run: former, quotes: [{ document: ids[0] ?? "", quote: OLD }] },
    ];
    const run = await begin({ asked: { is: "ask", words: "And what is it now?", before } });
    const reply = JSON.stringify({
      parts: [{ asked: "", lines: ["P2.1"], whole: true }],
      with: [{ lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.1"] }],
      differ: [],
    });
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply)), { halt: true });
    const stands = { with: [{ at: 0, needs: [1] }], replaced: [{ at: 1, by: [0] }] };
    const { notes, with: needed, replaced, answers } = searched(run);
    assert.deepEqual([said(run), answers, { with: needed, replaced }], [[NEW, OLD], "all", stands]);

    await w.done("ann", expungeFromAssistant, { what: { run: former }, ...WHY });
    assert.deepEqual([said(run), result(run).searched], [[NEW, OLD], { withheld: true, notes, ...stands }]);
  },
});
