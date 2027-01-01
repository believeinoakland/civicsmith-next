// What these screens say of cover names, and how an administrator gives one to a member who has none.
import assert from "node:assert/strict";
import test from "node:test";
import { actsIn, keysIn, type ScreenView, type View } from "@civicsmith/ui-shell";
import { account } from "../src/account.ts";
import { oneMember } from "../src/one-member.ts";
import { OPS } from "../src/ops.ts";
import { ties } from "../src/ties.ts";
import { yourPart } from "../src/your-part.ts";

const AT = "2026-10-04T16:12:00.000Z";
const ana = (over: object) => ({
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
  invitedBy: "rosa",
  through: "invitation",
  projects: [],
  ...over,
});
/** A screen's view for that member, each reading but those given still waited for. */
const viewFor = <R, M>(me: object, memory: object, readings: object = {}) =>
  ({
    address: { subject: null, within: null, secret: null },
    beside: null,
    me,
    readings: new Proxy(readings, { get: (given, name) => Reflect.get(given, name) ?? { is: "waiting" } }),
    memory,
    remember: () => {},
    offers: () => true,
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    device: { own: true, left: null },
    team: null,
    now: () => Date.parse(AT),
  }) as unknown as ScreenView<R, M>;
const says = (view: View, key: string) => keysIn(view).filter((one) => String(one) === key).length;

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
test("an administrator can give a cover name to a member who has none, reading first what it can't restore, and to no other", () => {
  const row = (over: object) =>
    oneMember(
      viewFor(ana({ member: "rosa", administrator: true }), { reset: null, leaving: null, ties: null, removed: null }),
      ana(over) as never,
      1,
    );
  const without = row({});
  assert.ok(actsIn(without).includes(OPS.giveCover.name));
  assert.equal(says(without, "screen.members.cover-give-before"), 1);
  assert.equal(says(without, "screen.members.cover-none"), 1);
  for (const other of [row({ cover: "the surveyor" }), row({ active: false })])
    assert.ok(!actsIn(other).includes(OPS.giveCover.name));
});

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
test("an administrator who chooses a passphrase reads that it locks the cover names too, and nobody else does", () => {
  const choices = { is: "read", value: [{ copy: "c-1", until: "2026-10-09T07:00:00.000Z", chosen: null }] };
  const [read, other] = [true, false].map((administrator) =>
    yourPart(viewFor(ana({ administrator }), { came: {} }, { choices })),
  );
  assert.deepEqual(
    [read, other].map((view) => says(view ?? assert.fail(), "screen.team.part-locks-covers")),
    [1, 0],
  );
});

// canon:5eypw9 — Your account
test("Your account says who else can read the cover name, and that one who has none has none", () => {
  const at = (cover: string | null) =>
    account.draw(viewFor(ana({ cover }), account.memory, { own: { is: "read", value: ana({ cover }) } }));
  for (const cover of [null, "the surveyor"]) {
    assert.equal(says(at(cover), "screen.account.cover-hosting"), 1);
    assert.equal(says(at(cover), "screen.account.cover-none"), cover === null ? 1 : 0);
    assert.equal(says(at(cover), "screen.account.cover-teammates"), cover === null ? 0 : 1);
  }
});

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
test("whoever declares a tie to be told under their cover name reads there that it may be worked out whose it is", () => {
  for (const cover of [null, "the surveyor"])
    assert.equal(
      says(ties.draw(viewFor(ana({ cover }), ties.memory)), "screen.letter.cover-compared"),
      cover === null ? 0 : 1,
    );
});
