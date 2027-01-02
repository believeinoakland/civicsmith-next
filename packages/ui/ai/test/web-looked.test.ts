// The way to the log of searches, for work that looked on the open web and at nothing that the team holds.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { HELD_NOTHING } from "../src/keeper.ts";
import { panel } from "../src/panel.ts";
import { QUESTION, SERVED, viewOf, yes } from "./drawn.ts";
import { AT, answered, asked, run } from "./given.ts";

// canon:arfq6z — What each level's looks record
test("work that searched the open web alone has a way to the log of searches, and work that searched nothing has none", () => {
  const isOffered = (web: number): boolean => {
    const state = { state: "ended", at: AT, end: { why: "finished" } };
    const ended = run(QUESTION, state);
    const shown = { ...ended, did: { ...ended.did, looks: 0, web } };
    const counts = { looks: 0, pages: 2, proposals: 0 };
    const progress = { state, ...counts, understood: null, result: answered(), news: null, mark: "m1", searches: [] };
    const followed = { "RUN-1": { shown, asked: asked(QUESTION).asked, progress: yes(progress), notKept: "shared" } };
    const held = { ...HELD_NOTHING, kept: [], readAt: Date.parse(AT), isUnreadable: false, followed };
    const keys: readonly string[] = keysIn(viewOf(panel, QUESTION, SERVED, { held, log: null }));
    return keys.includes("screen.assistant.where-looked");
  };
  assert.deepEqual([isOffered(2), isOffered(0)], [true, false]);
});
