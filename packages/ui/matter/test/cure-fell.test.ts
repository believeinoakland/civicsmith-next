// What undid an act of which nothing is stated now, since the case that its finding was published in was withdrawn.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { cure, determination, NO_HARM, OWN, UNDONE, yes } from "./given.ts";

const reads = (standing: object) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: NO_HARM, each: [] }) },
      judged: whole(
        {
          determination: determination({
            standing,
            curedBy: [cure(UNDONE, { stands: false, because: "breach_reads_otherwise" })],
          }),
        },
        namedByJudged([]),
      ),
    },
  });
const OTHERWISE = codeWord("determinations.cure-shown.because", "breach_reads_otherwise");

// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
test("a cure of an act whose case was withdrawn says that, and not that the evidence shows otherwise", () => {
  const fell = reads({ is: "undetermined", because: ["edition_withdrawn"] });
  assert.ok(fell.says("screen.matter.cure-stands-no-more") && !fell.says(OTHERWISE));
  const count = ({ text }: typeof fell) =>
    text.split(`"${codeWord("determinations", "edition_withdrawn")}"`).length - 1;
  assert.equal(count(fell), 2, "above, and at the cure");
  assert.ok(reads({ is: "undetermined", because: [] }).says(OTHERWISE));
  assert.ok(reads({ is: "live" }).says(OTHERWISE));
});
