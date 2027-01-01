// What Litigation hold and Hold notice say and offer, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { litigationHold } from "../src/hold.ts";
import { holdNotice } from "../src/hold-notice.ts";
import { action, drawn, OWN, UNREAD, words, yes } from "./drawn.ts";

const AT = "2026-10-09T17:00:00.000Z";
const THREAT = {
  came: { entry: "CORR-2", action: "ACTN-1" },
  ...{ kind: "legal", note: words("Their lawyer says they will sue."), by: "mai", at: AT },
  ...{ before: [], opened: [], project: OWN.project, hold: "nobody_said", withheld: false },
};
const HOLD = {
  ...{ hold: "LHOLD-1", on: { action: "ACTN-1" }, why: words("A lawyer threatened to sue."), by: "mai", at: AT },
  ...{ from: null, noticesSent: [], released: null, withheld: false },
};
const RELEASED = { ...HOLD, released: { by: "ana", at: AT, why: words("It was dropped.") } };
const listed = (more: object, ...items: readonly object[]) => yes({ given: { items, next: null, ...more }, more: {} });
const holds = (...items: readonly object[]) => listed({ unseen: [] }, ...items);
const COMMON = {
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), cases: yes({ cases: [], next: null }) },
  action: yes({ action: action({}) }),
};
/** The page of an action, with nothing on it but what is given. */
const onAction = (readings: object = {}, memory: object = {}) =>
  drawn(litigationHold, {
    subject: "ACTN-1",
    readings: { ...COMMON, holds: holds(), threats: listed({}), pressure: listed({}), ...readings },
    memory,
  });
const before = (more: object = {}) => yes({ given: { hold: HOLD, frees: ["actions"], ...more }, more: {} });

// canon:7vkb7r — Litigation hold
test("a legal threat that nobody answered can have a hold placed for it, or be said to need none", () => {
  const { acts, says } = onAction({ threats: listed({}, THREAT), pressure: listed({}, THREAT) });
  assert.ok(acts.includes("say_no_hold_needed"));
  assert.ok(acts.includes("place_hold"));
  assert.ok(says("screen.hold.for-this"));
  assert.ok(!onAction().acts.includes("say_no_hold_needed"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that there is no hold or no threat is said only of what was read whole, and always beside one that can't be seen", () => {
  const none = onAction();
  for (const key of ["none", "threats-none", "outside-none", "unseen"]) assert.ok(none.says(`screen.hold.${key}`), key);
  const unread = onAction({ holds: UNREAD, threats: UNREAD, pressure: UNREAD });
  for (const key of ["none", "threats-none", "outside-none"]) assert.ok(!unread.says(`screen.hold.${key}`), key);
  const cut = yes({ given: { items: [], next: "2", unseen: [] }, more: {} });
  const part = onAction({ holds: cut, threats: cut, pressure: cut });
  for (const key of ["none", "threats-none", "outside-none"]) assert.ok(!part.says(`screen.hold.${key}`), key);
});

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
test("a hold is released only once what that lets go is shown, and a released one is offered nothing", () => {
  const stands = { holds: holds(HOLD), releasing: before() };
  assert.ok(!onAction(stands).acts.includes("release_litigation_hold"));
  assert.ok(onAction(stands).says("screen.hold.keep-civicsmith"));
  const shown = onAction(stands, { releasing: "LHOLD-1" });
  assert.ok(shown.says("litigation-holds.actions"));
  assert.ok(shown.says("screen.hold.frees-unseen"));
  assert.ok(shown.acts.includes("release_litigation_hold"));
  const waits = onAction({ holds: holds(HOLD) }, { releasing: "LHOLD-1" });
  assert.ok(!waits.acts.includes("release_litigation_hold"));
  const over = onAction({ holds: holds(RELEASED) });
  assert.ok(over.says("screen.hold.why-released"));
  assert.ok(!over.says("screen.hold.to-notice"));
});

test("whoever is only invited to the project joins it here, and places nothing before that", () => {
  const { acts, says } = onAction({ own: yes([{ ...OWN, position: "invited" }]) });
  assert.deepEqual(acts, ["join_project"]);
  assert.ok(says("screen.hold.join-first"));
});

// canon:c0p1qh — Hold notice
test("a notice is put together from a hold that stands, and its sending recorded; of one released there is none", () => {
  const read = { ...COMMON, zone: yes({ zone: "America/Los_Angeles" }) };
  const stands = drawn(holdNotice, { subject: "LHOLD-1", readings: { ...read, releasing: before() } });
  assert.ok(stands.says("screen.hold-notice.prepare"));
  assert.ok(stands.says("screen.hold-notice.not-recorded"));
  assert.deepEqual(stands.acts, ["record_hold_notice"]);
  const releasing = { is: "refused", refusal: { code: "hold_released" }, op: null } as const;
  const over = drawn(holdNotice, { subject: "LHOLD-1", readings: { ...read, releasing } });
  assert.ok(over.says("screen.hold-notice.over"));
  assert.deepEqual(over.acts, []);
});
