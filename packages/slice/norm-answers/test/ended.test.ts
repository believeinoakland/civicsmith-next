// What an end of a portion of a norm, and a move of it to another place, come to on a day.
import assert from "node:assert/strict";
import test from "node:test";
import { endedOn, type Turn } from "../src/ended.ts";

const move = "NRF-1" as NonNullable<Turn["id"]>;
const end = (first: string | null, last = first): Turn => ({ id: null, isMove: false, isPart: false, first, last });
const moved = (first: string | null, last = first): Turn => ({ id: move, isMove: true, isPart: false, first, last });
const whyOf = (turns: readonly Turn[], date = "2026-03-03") => {
  const answer = endedOn(turns, date);
  return answer === null ? null : [answer.answer, answer.reason];
};

// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
test("what moved a portion ends nothing, nor does an end that may have come with it", () => {
  const isOver = ["not_in_force", { excludedBy: "end", boundBy: null }];
  const isMoved = ["undetermined", { movedBy: move }];
  assert.deepEqual(whyOf([end("2026-02-01")]), isOver);
  assert.equal(whyOf([end("2026-02-01"), moved("2026-02-01")], "2026-01-31"), null);
  assert.deepEqual(whyOf([moved("2026-02-01")]), isMoved);
  assert.deepEqual(whyOf([end("2026-02-01"), moved("2026-02-01")]), isMoved);
  assert.deepEqual(whyOf([end("2026-02-01"), moved("2026-01-01", "2026-12-31")]), isMoved);
  assert.deepEqual(whyOf([end("2026-02-01"), moved("2026-01-01")]), isOver, "it ended later than it moved");
  assert.deepEqual(whyOf([end("2026-02-01"), moved(null)]), isOver, "no day of the move is known");
  const ofSection = { ...end("2026-02-01"), hasLeft: true };
  assert.deepEqual(whyOf([ofSection, moved("2026-01-01")]), isMoved, "it had left the section that ended");
  const unknown = ["undetermined", { boundNotStated: "end" }];
  assert.deepEqual([whyOf([end(null)]), whyOf([end("2026-01-01", "2026-12-31")])], [unknown, unknown]);
  const ofPart = { ...end("2026-02-01"), isPart: true };
  assert.deepEqual([whyOf([ofPart]), whyOf([ofPart, end("2026-02-15")])], [unknown, isOver], "a part of it ended");
  assert.equal(whyOf([ofPart], "2026-01-31"), null);
  const undone = { ...end("2026-02-01"), isUndone: (date: string) => date >= "2026-03-01" };
  assert.deepEqual([whyOf([undone], "2026-02-28"), whyOf([undone])], [isOver, unknown], "a later vote took it back");
  assert.deepEqual(whyOf([undone, end("2026-02-15")]), isOver, "another ended it too");
});
