// A letter approved by a member who goes by their cover name: to anybody else the page names them by their handle alone,
// and offers no file, which would print the cover beside it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { startAndSend as screen } from "../src/send.ts";
import { drawn, OWN, page, whole, words, yes } from "./drawn.ts";

const AT = "2026-10-04T16:12:00.000Z";
const approval = (name: string | null) => ({
  ...{ approval: "AP-1", version: 1, by: "mai", at: AT, text: "{}", gone: null, left: null, fingerprint: "ab" },
  file: {
    ...{ format: "civicsmith-outgoing/1", words: "It was let.", statements: [], language: "en", lines: [] },
    exhibits: [],
  },
  stamp: {
    ...{ format: "civicsmith-stamp/1", sha256: "cd", bytes: 2, date: AT, author: { level: "cover", name }, bar: null },
    identity: { team: { slug: "lakeshore", displayName: null }, domain: null, logo: null, stake: null },
    matterStake: null,
  },
  ...{ replaced: false, moved: false, stays: [], unnamed: [], listsNobody: [], takenBack: null },
});
const letter = (name: string | null) => ({
  ...{ text: "OUTG-1", action: "ACTN-1", project: OWN.project, is: "filing", purpose: { for: "action" } },
  ...{ version: 1, latest: 1, by: "mai", at: AT, approvedBy: ["mai"], sent: null },
  words: { ...words("It was let."), gone: null },
  ...{ statements: [], sentences: [], blanks: [], language: "en", phrasingsHeld: true, lines: [] },
  template: { template: "clerk-request", version: 1, since: "current", needsReview: false },
  ...{ notices: [], exhibits: [], standard: null, approvals: [approval(name)], signatories: [], asApproved: null },
  ...{ passageElsewhere: [], basisMoved: false, movedBy: null, withheld: false, seen: "s" },
});
const shown = (name: string | null) =>
  drawn(screen, {
    subject: "ACTN-1",
    readings: {
      ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
      ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
      ...{ pointed: yes([]), whole: whole() },
      texts: yes({
        given: page(letter(name)),
        more: {
          text: yes({
            given: {
              text: letter(name),
              approving: { refusedFor: [], stays: [], details: [], lists: [], otherwise: [] },
            },
            more: {},
          }),
        },
      }),
    },
  });

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
test("a file that would print a cover name that isn't shown is not offered, and the page says who can take it", () => {
  const theirs = shown(null);
  assert.ok(theirs.says("screen.letter.cover-file") && !theirs.says("screen.send.file"));
  const own = shown("Heron");
  assert.ok(own.says("screen.send.file") && !own.says("screen.letter.cover-file"));
});
