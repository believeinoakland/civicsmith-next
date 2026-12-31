// The way there of a hold notice, which the frame draws with words alone: nothing in it is a thing with a card.
import assert from "node:assert/strict";
import test from "node:test";
import { called, type Reading, said } from "@civicsmith/ui-shell";
import { holdNotice } from "../src/hold-notice.ts";
import { OWN, words, yes } from "./drawn.ts";

const AT = "2026-10-09T17:00:00.000Z";
const wayOf = (on: object, own: Reading<never>) =>
  holdNotice.path?.({
    address: { subject: "LHOLD-1", within: null, secret: null },
    readings: {
      own,
      releasing: yes({
        given: {
          hold: {
            ...{ hold: "LHOLD-1", on, why: words("A lawyer threatened to sue."), by: "mai", at: AT },
            ...{ from: null, noticesSent: [], released: null, withheld: false },
          },
          ...{ frees: [], freesInbox: false },
        },
        more: {},
      }),
    },
  } as unknown as Parameters<NonNullable<typeof holdNotice.path>>[0]);
const HOLD = { words: said("screen.hold.title"), to: "/app/litigation-hold/LHOLD-1" };

// canon:c0p1qh — Hold notice
test("the way to the notice of a hold on a project names the project in words, once its name is read", () => {
  const project = { words: called(OWN.name), to: `/app/project/${OWN.project}` };
  assert.deepEqual(wayOf({ project: OWN.project }, yes([OWN])), [project, HOLD]);
  assert.deepEqual(wayOf({ project: OWN.project }, { is: "waiting" }), [HOLD]);
  assert.deepEqual(wayOf({ action: "ACTN-1" }, yes([OWN])), [HOLD]);
});
