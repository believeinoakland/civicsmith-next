// Why a paper laid before a question isn't counted, and how a passage's words were read, as the signed text says them.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { NotReadCode } from "@civicsmith/found-rule-questions";
import { type CaseRule, writeCaseDocument } from "../contract.ts";
import { byRules, told } from "./rules-support.ts";
import { caseOf, contentLeg, finding, MINUTES, MINUTES_ID, passage } from "./support.ts";

/** What the page says to a reader, without the facts beneath it, which hold every code. */
const readable = (page: string): string =>
  page
    .split("\n")
    .filter((line) => !line.startsWith("{"))
    .join("\n");

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
test("a paper that isn't counted is told by why, in one sentence whatever isn't known of who handed it over", () => {
  const says = (why: NotReadCode): string => {
    const rule: CaseRule = told();
    assert.ok("worked" in rule);
    const reads = rule.worked.reads.map((one) =>
      one.question === "vote" ? { ...one, gave: [{ by: "laid-4", why, sentences: [] }] } : one,
    );
    const document = caseOf({ determinations: [byRules([{ ...rule, worked: { ...rule.worked, reads } }])] });
    return readable(writeCaseDocument(document));
  };
  const FROM = "It isn't counted: it isn't shown that this copy came from the public body itself.";
  const [unsaid, unagreed, other] = [says("handing_unsaid"), says("handing_unagreed"), says("not_from_body")];
  assert.ok(unsaid.includes(FROM));
  assert.equal(unsaid, other);
  assert.equal(unagreed, other);
  assert.ok(!other.includes("Nothing that answers the question was read there."));
  assert.ok(says("other_day").includes("It isn't counted: it doesn't surely speak of every day asked for."));
  // Words that would answer may stand in one that isn't of the kind asked for.
  assert.equal(says("not_that_document"), says("says_both"));
  assert.ok(says("says_both").includes("It isn't counted: as things stand, it doesn't settle the question."));
});

// canon:e9kdw0 — A chain, never a token
test("how a passage's words were read is said in words, and a step with no word here as one, never as it is kept", () => {
  const says = (chain: string): string => {
    const leg = contentLeg(MINUTES, MINUTES_ID, "x", { passages: [passage(MINUTES, "x", { chain })] });
    const page = readable(writeCaseDocument(caseOf({ chain: [finding({ legs: [leg] })] })));
    return /How its words were read: (.*)/.exec(page)?.[1] ?? assert.fail("nothing is said of it");
  };
  assert.equal(says('[{"calibration":null,"step":"layer"}]'), "from the file's own text layer");
  assert.equal(
    says('[{"step":"pixels"},{"step":"ocr"},{"step":"ocr"}]'),
    "from a picture of the page; by text recognition",
  );
  assert.equal(says('[{"step":"divined"}]'), "by a step this text has no name for");
  assert.equal(says("read by hand"), "by a step this text has no name for");
});
