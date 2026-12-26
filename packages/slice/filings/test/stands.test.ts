// How each thing stands and what moves it, each table walked whole: every state with every move, against what the rows
// then say.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  APPROVAL_MOVES,
  type ApprovalMove,
  type ApprovalState,
  approvalStates,
  BLANK_MOVES,
  blankState,
  mayMove,
  proposalState,
  SENTENCE_MOVES,
  sentenceState,
  TEMPLATE_MOVES,
  TEXT_MOVES,
  type TextMove,
  VERSION_MOVES,
  versionState,
} from "../src/stands.ts";

/** What each state comes to by each move, `null` where the move is not open to it. */
const walked = <S extends string, M extends string>(
  table: Readonly<Record<S, Readonly<Partial<Record<M, S>>>>>,
  moves: readonly M[],
) =>
  Object.fromEntries(
    (Object.keys(table) as S[]).map((state) => [state, moves.map((move) => table[state][move] ?? null)]),
  );

test("a text, a version, a blank and a template move by nothing but what their tables name", () => {
  const moves: readonly TextMove[] = ["revised", "approved", "approval_taken_back", "sent", "entry_taken_back"];
  assert.deepEqual(walked(TEXT_MOVES, moves), {
    not_sent: ["not_sent", "not_sent", "not_sent", "sent", null],
    sent: [null, null, null, null, "not_sent"],
  });
  assert.deepEqual(
    moves.map((move) => mayMove("sent", move)),
    [false, false, false, false, true],
  );
  assert.deepEqual(walked(VERSION_MOVES, ["put_in_use", "taken_out", "expunged"]), {
    in_use: [null, "out", "expunged"],
    out: ["in_use", null, "expunged"],
    expunged: [null, null, null],
  });
  assert.deepEqual(walked(TEMPLATE_MOVES, ["retired"]), { in_use: ["retired"], retired: [null] });
  assert.deepEqual(walked(BLANK_MOVES, ["expunged"]), { open: [null], filled: ["expunged"], expunged: [null] });
  const uses = [true, false].flatMap((held) => [true, false].map((inUse) => versionState({ held, inUse })));
  assert.deepEqual(uses, ["in_use", "out", "expunged", "expunged"]);
  assert.deepEqual([null, { held: true }, { held: false }].map(blankState), ["open", "filled", "expunged"]);
});

test("an approval stands until it is taken back or the same member approves that version again, either for good", () => {
  const states = Object.keys(APPROVAL_MOVES) as ApprovalState[];
  const moves: readonly ApprovalMove[] = ["taken_back", "approved_again"];
  const one = { version: 1, by: "ann", takenBack: false };
  const others = [
    { version: 1, by: "bo", takenBack: false },
    { version: 2, by: "ann", takenBack: false },
  ];
  /** The rows by which the first approval stands so, and those that each move then leaves. */
  const rows: Readonly<Record<ApprovalState, readonly (typeof one)[]>> = {
    standing: [one, ...others],
    taken_back: [{ ...one, takenBack: true }, ...others],
    replaced: [one, ...others, one],
  };
  for (const state of states) {
    assert.equal(approvalStates(rows[state])[0], state);
    for (const move of moves) {
      // The latest one that stands is what a member takes back, so one that no longer does is touched by neither.
      const held = rows[state];
      const left =
        move === "approved_again"
          ? [...held, one]
          : held.map((it, at) =>
              approvalStates(held)[at] === "standing" && it.by === "ann" && it.version === 1
                ? { ...it, takenBack: true }
                : it,
            );
      assert.equal(approvalStates(left)[0], APPROVAL_MOVES[state][move] ?? state, `${state}, ${move}`);
    }
  }
});

test("a sentence is resolved for the reasons that stood, and a proposal stands open while one of its own does not", () => {
  const covered = new Set(["list illegal"]);
  assert.equal(sentenceState([], null), "clean");
  assert.equal(sentenceState(["list illegal"], null), SENTENCE_MOVES.clean.reason_came);
  assert.equal(sentenceState(["list illegal"], covered), SENTENCE_MOVES.pointed_out.resolved);
  assert.equal(sentenceState(["list illegal", "record Dee"], covered), SENTENCE_MOVES.resolved.reason_came);
  assert.equal(sentenceState(["record Dee"], covered), "pointed_out");
  const all = [true, false];
  const proposals = all.flatMap((held) =>
    all.flatMap((unresolved) => all.map((revisable) => proposalState({ held, unresolved, revisable }))),
  );
  assert.deepEqual(proposals, ["open", "settled", "settled", "settled", ...Array(4).fill("expunged")]);
});
