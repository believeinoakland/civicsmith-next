// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import * as capture from "@civicsmith/intake-capture";
import * as fetching from "@civicsmith/intake-fetch";
import * as sources from "@civicsmith/intake-sources";
import * as authority from "@civicsmith/kernel-authority";
import * as credentials from "@civicsmith/kernel-credentials";
import * as instance from "@civicsmith/kernel-instance";
import * as aiAccounts from "@civicsmith/slice-ai-accounts";
import * as publicRead from "@civicsmith/slice-public-read";
import * as entities from "@civicsmith/substrate-entities";
import * as organisations from "@civicsmith/substrate-organisations";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { doorbell } from "../src/doorbell.ts";
import { front } from "../src/front.ts";
import { join } from "../src/join.ts";
import { OPS } from "../src/ops.ts";
import { chooseNewPassword, forgot } from "../src/passwords.ts";
import { setup } from "../src/setup.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: [],
  expertise: [],
  cover: null,
};
const FOUNDER = { ...MEMBER, administrator: true, founder: true };
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };

type Given = {
  readonly me?: object;
  readonly secret?: string;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, { me, secret, memory, readings = {} }: Given = {}) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: secret ?? null },
    beside: null,
    me: me ?? null,
    readings,
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
  } as unknown as ScreenView<R, M>);
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view) };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...capture,
    ...fetching,
    ...sources,
    ...authority,
    ...credentials,
    ...instance,
    ...aiAccounts,
    ...publicRead,
    ...entities,
    ...organisations,
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a list or a name that could not be read is never said to be none", () => {
  const { keys } = drawn(front, { readings: { team: UNREAD, cases: UNREAD } });
  assert.ok(keys.includes("screen.shell.could-not-read"));
  assert.ok(!keys.includes("screen.front.published-none"));
  const founding = drawn(setup, { me: FOUNDER, readings: { identity: UNREAD } }).keys;
  assert.ok(founding.includes("screen.shell.could-not-read"));
  assert.ok(!founding.some((key) => key === "screen.setup.team-none" || key === "screen.setup.team-unnamed"));
});

// canon:4bdaaa — Forgot your password
// canon:91cyry — Choose a new password
test("before a forgotten password is replaced, what that loses is said", () => {
  for (const { keys, acts } of [drawn(forgot), drawn(chooseNewPassword, { secret: "s" })]) {
    assert.ok(keys.includes("screen.entry.forgotten-loses"));
    assert.equal(acts.length, 1);
  }
});

// canon:cvq9k8 — Your invitation
// canon:mbss81 — Membership is not a security boundary
test("whoever joins is told first that a handle never changes, and once they are in, what an add-on can do", () => {
  const invited = drawn(join, {
    secret: "s",
    readings: {
      offer: yes({ administrator: false, capabilities: ["contribute"], expiresAt: "2026-12-31T00:00:00.000Z" }),
    },
  });
  assert.ok(invited.keys.includes("screen.join.handle-fixed"));
  assert.deepEqual(invited.acts, [OPS.signIn.name]);
  const joined = drawn(join, { me: MEMBER, readings: { left: yes({ left: 0 }) } });
  assert.ok(joined.keys.includes("screen.add-ons.warning"));
  assert.ok(joined.acts.includes(OPS.issueRecoveryCodes.name));
});

// canon:f726xp — A used or leaked invitation link reveals nothing
test("an invitation that can't be used shows its refusal, and nothing to fill in", () => {
  const { keys, acts } = drawn(join, { secret: "s", readings: { offer: UNREAD } });
  assert.deepEqual(acts, []);
  assert.ok(!keys.some((key) => key.startsWith("screen.join.offers")));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("a new member is told once what a court can reach, and only where the team chose so", () => {
  const told = (court: object) =>
    drawn(join, { me: MEMBER, readings: { court: yes(court) } }).acts.includes(OPS.toldOfCourt.name);
  assert.equal(told({ tell: true, told: [] }), true);
  assert.equal(told({ tell: true, told: [{ occasion: "joining", at: "2026-12-24T00:00:00.000Z" }] }), false);
  assert.equal(told({ tell: null, told: [] }), false);
});

test("no new recovery codes are offered to somebody who still has theirs, since those would end", () => {
  const { acts } = drawn(join, { me: MEMBER, readings: { left: yes({ left: 3 }) } });
  assert.ok(!acts.includes(OPS.issueRecoveryCodes.name));
});

// canon:f02fb3 — Set up your team's Civicsmith
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
// canon:ad1tdc — The claim page and setup say plainly who controls the copy
test("setup offers a stranger the claim alone, a member nothing, and says to whoever claims who controls it", () => {
  const stranger = drawn(setup);
  assert.deepEqual(stranger.acts, [OPS.signIn.name]);
  assert.ok(stranger.keys.includes("screen.setup.controls-says"));
  assert.deepEqual(drawn(setup, { me: MEMBER }).acts, []);
});

// canon:f02fb3 — Set up your team's Civicsmith
test("once the team's material is kept away from AI, nothing else is asked about AI", () => {
  const kept = (on: boolean) =>
    drawn(setup, {
      me: FOUNDER,
      readings: { kept: yes({ on, by: "ana", at: "2026-12-24T00:00:00.000Z", reason: "Ours" }) },
    }).keys;
  assert.ok(kept(false).includes("screen.setup.assistant-use"));
  assert.ok(!kept(true).includes("screen.setup.assistant-use"));
});

// canon:hd7czd — Hand material to the team
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
test("the doorbell publishes its bounds, says when one is in effect, and shows a receipt once", () => {
  const bounds = { perSender: 5, inAll: 10, minutes: 10 };
  const inEffect = { bound: "bound_reached_sender", until: "2026-12-24T00:00:00.000Z" };
  const told = yes({
    knocks: { bounds, inEffect },
    answers: { bounds, inEffect: null },
    bytesMax: 8_388_608,
    secretMin: 20,
  });
  const before = drawn(doorbell, { readings: { told } });
  for (const key of ["screen.doorbell.bound", "screen.doorbell.bound-you-until", "screen.doorbell.address-not-kept"])
    assert.ok(before.keys.includes(key), key);
  const receipt = {
    receipt: "r",
    sha256: "d",
    bytes: 1,
    received: "2026-12-24T00:00:00.000Z",
    fingerprint: "f",
    pseudonym: "p",
    secret: "s",
  };
  const after = drawn(doorbell, { readings: { told }, memory: { receipt } });
  for (const part of ["id", "digest", "bytes", "at", "pseudonym"])
    assert.ok(after.keys.includes(`screen.doorbell.receipt-${part}`), part);
  assert.ok(!after.acts.includes(OPS.knock.name));
});
