// What the first walk through these screens found untold or told wrongly, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { join } from "../src/join.ts";
import { deviceHere } from "../src/parts.ts";
import { setup } from "../src/setup.ts";

const FOUNDER = {
  member: "ana",
  active: true,
  administrator: true,
  founder: true,
  capabilities: [],
  expertise: [],
  cover: null,
};
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });

/** How often a screen says a sentence, as it stands with what is given. */
function drawn<R, M>(
  screen: Screen<R, M>,
  readings: Readonly<Record<string, Reading<never>>>,
  { me = null, secret = null }: { readonly me?: object | null; readonly secret?: string | null } = {},
) {
  const view = screen.draw({
    address: { subject: null, within: null, secret },
    beside: null,
    me,
    readings,
    memory: screen.memory,
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => 0,
  } as unknown as ScreenView<R, M>);
  const keys = keysIn(view) as readonly string[];
  return (key: string) => keys.filter((one) => one === key).length;
}

// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
test("a handle that can't be used is told so, and not as something that could not be read", () => {
  const says = (code: string) => {
    const handle = { is: "refused", refusal: { code }, op: null } as Reading<never>;
    const at = drawn(
      join,
      { offer: yes({ capabilities: [], administrator: false, expiresAt: "2027-01-07T00:00:00.000Z" }), handle },
      { secret: "s" },
    );
    return ["screen.join.handle-reserved", "screen.join.handle-malformed", "screen.shell.could-not-read"].map(
      (key) => at(key) > 0,
    );
  };
  assert.deepEqual(says("handle_reserved"), [true, false, false]);
  assert.deepEqual(says("handle_malformed"), [false, true, false]);
  assert.deepEqual(says("failed"), [false, false, true]);
});

// canon:yxpsw8 — Setup asks who holds the hosting account and records it
test("the part on a second administrator is done by what the record holds, though the page was opened anew", () => {
  const done = (holder: object | null, administrators: number) => {
    const roster = Array.from({ length: administrators }, () => ({ administrator: true, active: true }));
    return drawn(setup, { roster: yes(roster), holder: yes(holder) }, { me: FOUNDER })("screen.shell.part-done");
  };
  const held = { holder: "Ben, of the co-op", by: "ana", at: "2026-12-24T00:00:00.000Z" };
  const [neither, both] = [done(null, 1), done(held, 2)];
  // The part on the first members is done too once somebody else is in the team.
  assert.deepEqual([done(null, 2) - neither, both - neither], [1, 2]);
});

// canon:cxqzk2 — Enabling the key or link warns once that anyone let through sees shared work
// canon:spk1pb — The founder reviews the offices, seats and holders Civicsmith filled in
test("setup says once what whoever is let in sees, that seats aren't filled in, and what claiming does", () => {
  const at = drawn(setup, {}, { me: FOUNDER });
  assert.deepEqual([at("screen.setup.let-in-sees"), at("screen.setup.offices-seats")], [1, 1]);
  assert.equal(drawn(setup, {})("screen.setup.claim-does"), 1);
});

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
test("a sign-in tells a phone, a tablet or a computer by what the browser says, and nothing where it says neither", () => {
  const on = (userAgent: string, maxTouchPoints = 0) => deviceHere({ userAgent, maxTouchPoints });
  const [mac, android] = ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "Mozilla/5.0 (Linux; Android 15; K)"];
  assert.equal(on("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1"), "phone");
  assert.equal(on(`${android} Chrome/140.0.0.0 Mobile Safari/537.36`), "phone");
  assert.equal(on(`${android} Chrome/140.0.0.0 Safari/537.36`), "tablet");
  assert.deepEqual([on(mac), on(mac, 5)], ["computer", "tablet"]);
  assert.equal(on("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "computer");
  assert.equal(on("Mozilla/5.0 (X11; Linux x86_64)"), "computer");
  assert.equal(on("Node.js/24"), null);
});
