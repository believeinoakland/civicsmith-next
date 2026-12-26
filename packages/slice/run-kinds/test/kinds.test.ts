// What each part of the assistant may use, and what each kind of run is.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { AiPart } from "@civicsmith/found-ai-gate";
import { PART_USES, type RunKind, type RunOpenedBy, runKind, type ToolUse } from "../contract.ts";

const PARTS = Object.keys(PART_USES) as AiPart[];
const ANYTHING = ["question", "project", "record"] as const;

/** The table in the contract's head. */
const TABLE: { readonly [By in RunOpenedBy]: Omit<RunKind, "uses"> } = {
  ask: { over: ANYTHING, shared: false },
  explain: { over: ANYTHING, shared: false },
  interview: { over: ANYTHING, shared: false },
  draft: { over: ANYTHING, shared: false },
  note: { over: ["question"], shared: false },
  suggest: { over: ANYTHING, shared: false },
  standing: { over: ANYTHING, shared: false },
  read: { over: ANYTHING, shared: true },
  pursue: { over: ANYTHING, shared: true },
  request: { over: ANYTHING, shared: true },
  check: { over: ["question", "project"], shared: true },
  objective: { over: ["project"], shared: true },
  step: { over: ["question"], shared: true },
  exploring: { over: ["question"], shared: true },
};
const OPENED_BY = Object.keys(TABLE) as RunOpenedBy[];

// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
test("a kind of run is over what the table says, and shown to teammates where it says so", () => {
  for (const by of OPENED_BY) {
    const { over, shared } = runKind(by, "ask");
    assert.deepEqual({ over: [...over].sort(), shared }, { ...TABLE[by], over: [...TABLE[by].over].sort() }, by);
  }
});

// canon:xrdpye — A member's standing question that runs without a member's act only reads
test("a standing question's reading and a suggestion read and do nothing else, whatever their part", () => {
  for (const by of ["standing", "suggest"] as const)
    for (const part of PARTS)
      assert.deepEqual(runKind(by, part).uses, PART_USES[part].includes("read") ? ["read"] : [], `${by} ${part}`);
});

// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
test("any other kind of run has the uses of its part, and no other", () => {
  for (const by of OPENED_BY.filter((one) => one !== "standing" && one !== "suggest"))
    for (const part of PARTS) assert.deepEqual(runKind(by, part).uses, PART_USES[part], `${by} ${part}`);
});

const partsWith = (use: ToolUse) => PARTS.filter((part) => PART_USES[part].includes(use)).sort();

// canon:0gw5ah — A plan of where to look is a proposal, never a fetch
test("only answering a question and investigating may ask for a capture, so a plan and exploring fetch nothing", () => {
  assert.deepEqual(partsWith("capture"), ["ask", "investigate"]);
});

// canon:px4gjz — In a planning run the assistant drafts no letter
test("the part that plans proposes options, and no words for anybody to send or sign", () => {
  assert.deepEqual(partsWith("propose_option"), ["check"]);
  assert.deepEqual(partsWith("propose_account"), ["case_account"]);
});

// canon:qtt0qv — The judgment sees only the two sides and their immediate context
test("no part judges a pair, since a run of any part reads more than the two sides", () => {
  assert.deepEqual(partsWith("propose_judgment"), []);
});

// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
test("what a document says is proposed by extracting alone, which a member asks for", () => {
  assert.deepEqual(partsWith("propose_reading"), ["extract"]);
});
