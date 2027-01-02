// What starting an action and approving its letter say before anything was judged, and while it is judged again after an
// act of the member's. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import type { Answer } from "../src/ops.ts";
import { startAndSend } from "../src/send.ts";
import { startAction } from "../src/start-action.ts";
import type { Asking, Text } from "../src/text-seen.ts";
import { drawn, OWN, page, whole, yes } from "./drawn.ts";

const SINCE = "screen.shell.since-read";
/** The same, as it stands while it is asked again. */
const again = (reading: Reading<never>): Reading<never> =>
  reading.is === "read" ? { ...reading, again: true } : reading;
/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;

const JUDGED: Answer<"beforeStarting"> = {
  refusedFor: [],
  kind: null,
  dates: [],
  rests: [],
  states: [],
  discloses: [],
  openWithOffice: [],
};
/** Which of the sentences about an action still to be started its page says. */
const starting = (judged: Reading<never> | null) => {
  const { says } = drawn(startAction, {
    subject: OWN.project,
    memory: { kind: "other" },
    readings: { own: yes([OWN]), ...(judged !== null && { judged }) },
  });
  return ["judged-later", "dates-later", "judged-nothing", "dates-none"]
    .map((one) => `screen.start-action.${one}`)
    .concat(SINCE)
    .filter(says)
    .map((key) => key.split(".").at(-1));
};

// canon:xqks2a — Start and send
test("before whom an action goes to is told, its page says when its dates come, and nothing of what stops it", () => {
  assert.deepEqual(starting(null), ["judged-later", "dates-later"]);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that nothing would stop an action isn't said while that is asked again", () => {
  const judged = yes({ given: JUDGED, more: {} });
  assert.deepEqual(starting(judged), ["judged-nothing", "dates-none"]);
  assert.deepEqual(starting(again(judged)), ["dates-none", "since-read"]);
});

const LETTER: Text = {
  text: as("OUTG-1"),
  action: as("ACTN-1"),
  project: as(OWN.project),
  is: "filing",
  purpose: { for: "action" },
  version: 1,
  by: as("mai"),
  at: as("2026-10-04T16:12:00.000Z"),
  approvedBy: [],
  sent: null,
  words: { act: as("FA-1"), words: "It was let.", gone: null, drafted: null },
  sentences: [],
  statements: [],
  blanks: [],
  template: { template: "clerk-request", version: 1, since: "current", needsReview: false },
  language: "en",
  phrasingsHeld: true,
  lines: [],
  notices: [],
  exhibits: [],
  standard: null,
  approvals: [],
  signatories: [],
  latest: 1,
  asApproved: null,
  passageElsewhere: [],
  basisMoved: false,
  movedBy: null,
  withheld: false,
  seen: as("s"),
};

// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
test("nor that nothing stops a letter from being approved, and approving it stays offered", () => {
  const approval: Asking = { refusedFor: [], stays: [], details: [], lists: [], otherwise: [] };
  const read = yes({ given: { text: LETTER, approving: approval }, more: {} });
  const approving = (text: Reading<never>) => {
    const { says, acts } = drawn(startAndSend, {
      subject: "ACTN-1",
      readings: {
        ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
        ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
        ...{ pointed: yes([]), whole: whole(), texts: yes({ given: page(LETTER), more: { text } }) },
      },
    });
    return [says("screen.send.nothing-stops"), says(SINCE), acts.includes("approve_text")];
  };
  assert.deepEqual(approving(read), [true, false, true]);
  assert.deepEqual(approving(again(read)), [false, true, true]);
});
