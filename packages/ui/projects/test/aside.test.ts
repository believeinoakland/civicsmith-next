// What a project's list of what was set aside says, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { setAside } from "../src/aside.ts";
import { KINDS } from "../src/aside-kinds.ts";
import { AT, drawn, yes } from "./drawn.ts";

const none = { items: [], next: null };
/** Every kind read whole and holding nothing, but for those given. */
const at = (kinds: Readonly<Record<string, Reading<never>>> = {}) => {
  const nothing: Readonly<Record<string, unknown>> = {
    held: [],
    ...{ options: { given: none, each: [] }, rules: { given: none, each: [] } },
  };
  const read = KINDS.map(({ id }) => kinds[id] ?? yes({ given: nothing[id] ?? none, each: [] }));
  const questions = { items: [{ question: "INQ-1", words: "Were the bridges repaired in time?" }], next: null };
  const { keys } = drawn(setAside, {
    subject: "PROJ-1",
    readings: { kinds: yes({ given: questions, each: read }) },
  });
  return (key: string): number => keys.filter((one) => one === key).length;
};
const kept = (id: string, proposal: object, more: object = {}) => ({
  ...{ id, request: null, by: "assistant", machine: true, at: AT, proposal },
  ...{ aside: { by: "ben", at: AT, reason: "Not the bridge we meant." }, ...more },
});
const hunch = { question: "INQ-1", statement: "Crews close reports early." };

// canon:12mkqr — Suggestions set aside in a project
test("each kind stands with who set one aside and who took it up since, and a number only where all of it came", () => {
  const says = at({
    hunches: yes({
      given: [kept("H-1", hunch), kept("H-2", hunch, { by: "dev", machine: false, taken: { by: "rosa", at: AT } })],
      each: [],
    }),
    follows: yes({ given: { items: [kept("F-1", { why: "The board meets monthly." })], next: "F-1" }, each: [] }),
  });
  assert.deepEqual(
    [says("screen.shell.aside-by"), says("screen.shell.aside-taken"), says("screen.question.suggested-by")],
    [3, 1, 1],
  );
  // The one taken up leads nowhere, and what no page takes up says so.
  assert.deepEqual([says("screen.project-aside.open-there"), says("screen.project-aside.no-page")], [1, 1]);
  assert.deepEqual([says("screen.project-aside.kind-count"), says("screen.shell.aside-more")], [1, 1]);
  assert.equal(says("screen.project-aside.none"), 0);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a kind that couldn't be read, or a plan's part of one, is named, and nothing is said to be none until all were", () => {
  const refused: Reading<never> = { is: "refused", refusal: { code: "not_a_session" }, op: null };
  const plans = { given: { given: { items: [{ plan: "PLAN-1" }], next: null }, each: [refused] }, each: [] };
  for (const [kinds, heading] of [
    [{ figures: refused }, "screen.project-aside.figures"],
    [{ options: yes(plans) }, "screen.project-aside.options"],
  ] as const) {
    const says = at(kinds);
    assert.deepEqual([says("screen.project-aside.unread"), says(heading)], [1, 1]);
    assert.equal(says("screen.project-aside.none"), 0);
  }
  assert.equal(at({ figures: { is: "waiting" } })("screen.project-aside.none"), 0);
  // An option whose words were expunged is none.
  const gone = {
    proposal: "O-1",
    states: null,
    machine: true,
    by: "assistant",
    aside: { by: "ben", at: AT, reason: null },
  };
  const plan = yes({ given: { proposals: [gone], runs: [], withheld: false }, each: [] });
  const expunged = { given: { given: { items: [{ plan: "PLAN-1" }], next: null }, each: [plan] }, each: [] };
  for (const whole of [at(), at({ options: yes(expunged) })])
    assert.deepEqual([whole("screen.project-aside.none"), whole("screen.project-aside.not-listed")], [1, 1]);
});
