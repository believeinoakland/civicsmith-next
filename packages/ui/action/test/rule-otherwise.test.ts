// What the member who approves a letter is shown where something that they may see, and not everyone in the project,
// tells otherwise of a rule in it; and that nothing is shown where they are told of none. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { startAndSend as screen } from "../src/send.ts";
import { drawn, OWN, page, whole, words, yes } from "./drawn.ts";

const AT = "2026-10-04T16:12:00.000Z";
const APPROVAL = {
  ...{ approval: "AP-1", version: 1, by: "ana", at: AT, gone: "withheld", left: null, fingerprint: null, file: null },
  stamp: {
    ...{ format: "civicsmith-stamp/1", sha256: "cd", bytes: 2, date: AT, author: { level: "team" }, bar: null },
    identity: { team: { slug: "lakeshore", displayName: null }, domain: null, logo: null, stake: null },
    matterStake: null,
  },
  ...{ replaced: false, moved: false, stays: [], unnamed: [], listsNobody: [], takenBack: null },
};
const letter = (more: object = {}) => ({
  ...{ text: "OUTG-1", action: "ACTN-1", project: OWN.project, is: "filing", purpose: { for: "action" } },
  ...{
    version: 1,
    latest: 1,
    by: "mai",
    at: AT,
    approvedBy: [],
    sent: null,
    words: { ...words("It was let."), gone: null },
  },
  ...{ statements: [], sentences: [], blanks: [], language: "en", phrasingsHeld: true, lines: [] },
  template: { template: "clerk-request", version: 1, since: "current", needsReview: false },
  ...{ notices: [], exhibits: [], standard: null, approvals: [], signatories: [], asApproved: null },
  ...{ passageElsewhere: [], basisMoved: false, movedBy: null, withheld: false, seen: "s" },
  ...more,
});
const NONE = { refusedFor: [], stays: [], details: [], lists: [], otherwise: [] };
const RULE = { norm: "STD-1", portion: null, citedAs: "P.E.B.L. § 41", putRight: false };
/** What its approver is told comes with a letter that isn't recorded as sent, and with no other. */
const shown = (text: object, otherwise: readonly object[], refusedFor: readonly object[] = []) =>
  drawn(screen, {
    subject: "ACTN-1",
    readings: {
      ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
      ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
      ...{ pointed: yes([]), whole: whole() },
      texts: yes({
        given: page(text),
        more: {
          text: yes({
            given: {
              text,
              approving: "sent" in text && text.sent !== null ? null : { ...NONE, refusedFor, otherwise },
            },
            more: {},
          }),
        },
      }),
    },
  });
const WARNED = "screen.send.rule-otherwise";

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a member is warned of it before they approve, and may; once they approved, until it is recorded as sent; and one who is told of none sees nothing of it", () => {
  const before = shown(letter(), [RULE]);
  assert.ok(before.says(WARNED) && before.acts.includes("approve_text"));
  assert.ok(before.keys.indexOf(WARNED) < before.keys.indexOf("screen.send.nothing-stops"));
  const kept = shown(letter(), [RULE], [{ code: "blank_open", sentences: [], blanks: ["contact"] }]);
  assert.ok(kept.says(WARNED) && !kept.acts.includes("approve_text"));

  const mine = { approvedBy: ["ana"], approvals: [APPROVAL] };
  const approved = shown(letter(mine), [RULE]);
  assert.ok(approved.says(WARNED) && approved.says("screen.send.approvals-otherwise"));
  assert.ok(!approved.acts.includes("approve_text"));
  assert.ok(!shown(letter({ ...mine, sent: { version: 1, entry: "CORR-1" } }), [RULE]).says(WARNED));

  for (const text of [letter(), letter(mine)]) {
    const none = shown(text, []);
    for (const key of [WARNED, "screen.send.rule-otherwise-says", "screen.send.approvals-otherwise"])
      assert.ok(!none.says(key), key);
  }
});
