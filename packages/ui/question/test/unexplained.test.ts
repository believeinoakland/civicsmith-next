// That a question's page never tells an AI's words that aren't shown from words that nobody gave, drawn from given
// readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { drawn, leg, read } from "./given.ts";

const NONE = "screen.shell.no-explanation";

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("why a machine raised a question reads the same where none is given and where it isn't shown, and only words that are there can be removed", () => {
  const raised = (why: string | null) =>
    drawn({
      readings: read({
        state: "surfaced",
        askedBy: null,
        origin: {
          from: "machine",
          run: "RUN-1",
          askedBy: null,
          instances: ["INFO-1"],
          more: false,
          why,
          takenUp: null,
        },
      }),
    }).keys;
  assert.deepEqual(raised(""), raised(null));
  assert.ok(raised("").includes(NONE) && !raised("").includes("screen.question.remove-raised-why"));
  assert.ok(!raised("alike").includes(NONE) && raised("alike").includes("screen.question.remove-raised-why"));
});

test("an empty note on a reason that was taken up reads as no note, and says nothing", () => {
  const noted = (note: string | null) => drawn({ readings: read({}, [leg("1", { note })]) }).keys;
  assert.deepEqual(noted(""), noted(null));
  assert.ok(noted("It counts repairs.").filter((key) => key === "screen.question.note").length > 0);
});
