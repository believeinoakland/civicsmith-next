// Whether the assistant may suggest something in analysis: what nobody asked for goes by a member's switch, and what they
// asked for themselves passes it. It needs no program.
import assert from "node:assert/strict";
import test from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import { ANALYSIS_WORK_KINDS } from "@civicsmith/substrate-analysis-proposals";
import { handOverJudge, suggestionsIn } from "../src/assisting.ts";

const ASKERS: { readonly [request: string]: string } = { anns: "ann", bos: "bo" };
/** Ann's suggestions are off, and Bo's and Cy's on. */
const may = suggestionsIn(
  (member) => ["bo", "cy"].includes(String(member)),
  (request) => (ASKERS[request] ?? null) as never,
);

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
test("a member's own request passes their switch and is theirs alone while it is off; anything else goes by the switch", () => {
  const told = (request: string | null) => ["ann", "bo", "cy"].filter((member) => may(member as never, request));
  assert.deepEqual(told("anns"), ["ann"]);
  assert.deepEqual(told("bos"), ["bo", "cy"]);
  // Whose it was isn't known of one that was removed before that was kept.
  assert.deepEqual(told("gone"), ["bo", "cy"]);
  assert.deepEqual(told(null), ["bo", "cy"]);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("a member starts the assistant on their own request in analysis with the switch off, while what they chose stands", async () => {
  const nothing = null as never;
  const judge = handOverJudge(
    ...([nothing, nothing, () => null, may] as const),
    async (_ctx, _project, ask) => ask === "there",
    ...([nothing, nothing] as const),
  );
  for (const { name: kind } of ANALYSIS_WORK_KINDS) {
    const over = (caller: string, id: string, ask = "there") =>
      judge({ caller, sight: {} } as never, { id, kind, ask } as never, null as Id<string> | null);
    assert.deepEqual(
      [await over("ann", "anns"), await over("ann", "anns", "gone"), await over("ann", "bos"), await over("bo", "bos")],
      [true, false, false, true],
      kind,
    );
  }
});
