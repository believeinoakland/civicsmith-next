// A paper that members say an office handed to the team, as the cause for which a case states no outcome.
import assert from "node:assert/strict";
import { test } from "node:test";
import { handedUnnamed } from "../src/ruling.ts";

type Handed = NonNullable<Parameters<typeof handedUnnamed>[0]["answers"][number]["laid"][number]["handed"]>;
const word = { act: "act-1" as never, by: "ann" as never, at: "2026-03-12T10:00:00.000Z" as never };
const agreed = (cannotBe: Handed["cannotBe"]): Handed => ({
  said: { ...word, from: { act: word.act, words: "the clerk", gone: null, drafted: null }, on: "2026-03-11" },
  ...{ agreed: word, known: null, cannotBe, maySay: false, mayAgree: false, mayTakeBack: [], closed: null },
});
const listed = () => ({ sha256: "" as never, copy: "B", isUnnamed: true }) as const;

// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("that its source isn't named is no cause where the word of its handing over counts for nothing by its day", () => {
  const given = (cannotBe: Handed["cannotBe"]) => {
    const laid = { is: "stands", handed: agreed(cannotBe), documents: [{ document: "INFO-1" as never, as: "paper" }] };
    return handedUnnamed({ answers: [{ laid: [{ ...laid, is: "stands" }] }] }, null, { listed });
  };
  assert.deepEqual(given(null), ["INFO-1"]);
  assert.deepEqual(given({ why: "before_its_day", day: "2026-03-12" }), []);
});
