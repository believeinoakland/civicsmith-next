import assert from "node:assert/strict";
import { test } from "node:test";
import { startAction } from "../src/start-action.ts";
import { drawn, OWN, yes } from "./drawn.ts";

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
test("before an action is started its page says whose finding it rests on, which edition, and what that team has at stake", () => {
  const work = {
    ...{ team: "Eastside", case: "CASE-1", edition: 2, shown: "key_not_listed" },
    accepted: { by: "dev", credit: "team", at: "2026-09-20T16:12:00.000Z", reason: "We read its letters too." },
    says: { identity: { stake: null }, matterStake: { says: "One of us bid on it.", since: null } },
  };
  const told = (of: object | null) => {
    const discloses = [{ discloses: "another_team", rests: { from: "accepted", finding: {}, work: of } }];
    const given = { refusedFor: [], kind: null, dates: [], rests: [], states: [], discloses, openWithOffice: [] };
    return drawn(startAction, {
      subject: OWN.project,
      memory: { kind: "other" },
      readings: { own: yes([OWN]), judged: yes({ given, more: {} }) },
    });
  };
  const named = told(work);
  assert.ok(named.says("screen.action.discloses-another-team"));
  for (const key of ["edition", "accepted", "their-stake"]) assert.ok(named.says(`screen.letter.${key}`), key);
  assert.ok(told(null).says("screen.action.discloses-another-team-untold"));
});
