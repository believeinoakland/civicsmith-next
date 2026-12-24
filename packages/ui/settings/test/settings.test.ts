// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import * as authority from "@civicsmith/kernel-authority";
import * as credentials from "@civicsmith/kernel-credentials";
import * as instance from "@civicsmith/kernel-instance";
import * as content from "@civicsmith/slice-content";
import * as sliceExport from "@civicsmith/slice-export";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as publicRead from "@civicsmith/slice-public-read";
import * as understanding from "@civicsmith/slice-understanding";
import * as entities from "@civicsmith/substrate-entities";
import * as organisations from "@civicsmith/substrate-organisations";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { KEY_ADVICE, KEY_KINDS } from "@civicsmith/ui-signing";
import { account } from "../src/account.ts";
import { identity } from "../src/identity.ts";
import { members } from "../src/members.ts";
import { notes } from "../src/notes.ts";
import { OPS } from "../src/ops.ts";
import { places } from "../src/places.ts";
import { recoveryCodes } from "../src/recovery.ts";
import { settings } from "../src/settings.ts";
import { team as teamSettings } from "../src/team.ts";
import { ties } from "../src/ties.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const ADMINISTRATOR = { ...MEMBER, administrator: true };
const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly me?: object;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly own?: boolean;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, { me = MEMBER, memory, readings = {}, own = true }: Given = {}) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: null },
    beside: null,
    me,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own, left: null },
    team: null,
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return { keys, acts, says: (key: string) => keys.filter((one) => one === key).length };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops: Readonly<Record<string, unknown>> = {
    ...authority,
    ...credentials,
    ...instance,
    ...content,
    ...sliceExport,
    ...inquiry,
    ...publicRead,
    ...understanding,
    ...entities,
    ...organisations,
  };
  // An op whose package has its contract and not yet its code has no name to be held to: it is held once it has.
  const coded = Object.fromEntries(Object.entries(OPS).filter(([name]) => ops[name] !== undefined));
  assert.deepEqual(misnamed(coded, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what could not be read is never said to be none", () => {
  for (const [{ says, keys }, none] of [
    [drawn(recoveryCodes, { readings: { left: UNREAD } }), "screen.recovery.none"],
    [drawn(ties, { readings: { ties: UNREAD, matches: UNREAD, told: UNREAD } }), "screen.ties.none"],
    [drawn(notes, { readings: { notes: UNREAD } }), "screen.notes.none"],
    [drawn(account, { readings: { keys: UNREAD } }), "screen.account.keys-none"],
    [drawn(identity, { readings: { said: UNREAD } }), "screen.identity.none"],
    [drawn(members, { me: ADMINISTRATOR, readings: { invitations: UNREAD } }), "screen.members.invitations-none"],
    [drawn(teamSettings, { me: ADMINISTRATOR, readings: { copies: UNREAD } }), "screen.team.copies-none"],
    [drawn(teamSettings, { me: ADMINISTRATOR, readings: { zone: UNREAD } }), "screen.team.zone-none"],
    [drawn(places, { memory: { words: "clerk" }, readings: { found: UNREAD } }), "screen.places.office-none"],
  ] as const) {
    assert.ok(says("screen.shell.could-not-read") > 0, none);
    assert.ok(!keys.includes(none), none);
  }
});

// canon:nsavhn — Settings
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("the team's settings are listed for an administrator, and for nobody else", () => {
  assert.equal(drawn(settings).says("screen.settings.team"), 0);
  assert.equal(drawn(settings, { me: ADMINISTRATOR }).says("screen.settings.team"), 1);
  for (const me of [MEMBER, ADMINISTRATOR]) assert.equal(drawn(settings, { me }).says("screen.account.title"), 1);
});

const KEY = { key: "AAAAkey", kind: "personal", member: "ana", registeredBy: "ana", at: AT, accepted: true, why: null };
const held = (kind: string) => ({ key: { kind, key: "AAAAkey", text: "{}" }, file: kind === "personal" ? "k" : null });

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("a key opened by a passphrase is offered first, and a device's is advised once, whatever keys there are", () => {
  assert.equal(KEY_KINDS[0]?.kind, "personal");
  for (const keys of [[], [{ ...KEY, status: "approved" }]])
    for (const kind of [null, "personal", "device"]) {
      const at = drawn(account, { readings: { keys: yes(keys) }, memory: { kind } });
      assert.equal(at.says(KEY_ADVICE), 1);
      const offered = at.keys.filter((key) => /^screen\.account\.kind-/.test(key));
      assert.deepEqual(offered, ["screen.account.kind-personal", "screen.account.kind-device"]);
    }
});

// canon:byydpx — Register a signing key
test("what is lost for good, and where a device's key signs, is said before a key of either kind is made", () => {
  const making = (kind: string) => drawn(account, { readings: { keys: yes([]) }, memory: { kind } });
  const personal = making("personal");
  assert.ok(personal.says("screen.account.personal-unrecoverable") && personal.says("screen.account.personal-lost"));
  assert.ok(personal.says("screen.account.passphrase") && personal.says("screen.account.passphrase-again"));
  const device = making("device");
  for (const key of ["address", "no-file", "browser"])
    assert.equal(device.says(`screen.account.device-${key}`), 1, key);
  assert.equal(device.says("screen.account.passphrase"), 0);
  for (const { acts } of [personal, device])
    assert.equal(acts.filter((op) => op === OPS.registerOwnKey.name).length, 1);
});

test("a key that was made and not registered is registered again, and no other is made beside it", () => {
  const { says, acts } = drawn(account, { readings: { keys: yes([]) }, memory: { made: held("device") } });
  assert.equal(says("screen.account.key-unregistered"), 1);
  assert.equal(says("screen.account.key-kind"), 0);
  assert.ok(acts.includes(OPS.registerOwnKey.name));
});

test("a new key is offered to be kept in a member's own browser, and on a shared computer only its file is", () => {
  const made = { readings: { keys: yes([]) }, memory: { made: held("personal"), registered: true } };
  const [own, shared] = [drawn(account, made), drawn(account, { ...made, own: false })];
  assert.ok(own.says("screen.account.key-keep") > 0);
  assert.equal(shared.says("screen.account.key-keep"), 0);
  for (const { says } of [own, shared]) assert.equal(says("screen.account.key-file-says"), 1);
});

test("what removing a kept key can end is told by its kind before it is removed, and a personal key's file is at hand", () => {
  const kept = (kind: string) =>
    drawn(account, { readings: { keys: yes([]) }, memory: { kept: { is: "read", held: held(kind) } } });
  const [personal, device] = [kept("personal"), kept("device")];
  assert.ok(personal.says("screen.account.key-remove-personal") && personal.says("screen.account.key-file-says"));
  assert.ok(device.says("screen.account.key-remove-device"));
  assert.equal(device.says("screen.account.key-file-says"), 0);
});

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
test("each sign-in can be ended, the one that asks by signing out here", () => {
  const signIn = { computer: "own", since: AT, used: AT };
  const all = [
    { ...signIn, session: "a", here: true },
    { ...signIn, session: "b", here: false },
  ];
  const { acts } = drawn(account, { readings: { signIns: yes(all) } });
  assert.equal(acts.filter((op) => op === OPS.endSignIn.name).length, 1);
  assert.ok(acts.includes(OPS.signOut.name) && acts.includes(OPS.signOutEverywhere.name));
});

// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
test("whether cover and handle are published together is said only where it can be told", () => {
  const says = (own: object) => {
    const { says: count } = drawn(account, { readings: { own: yes(own) } });
    return [count("screen.account.pairing-apart"), count("screen.account.pairing-together")];
  };
  assert.deepEqual(says(MEMBER), [1, 0]);
  assert.deepEqual(says({ ...MEMBER, cover: "Mai K." }), [0, 1]);
  assert.deepEqual(says({ ...ADMINISTRATOR, cover: "Mai K." }), [0, 0]);
});

const TIE = {
  id: "LIN-1",
  kind: "holds",
  capacity: "employee",
  to: { entity: "ENT-1" },
  basis: { testimony: { author: "ana", statement: "I drive a bus." } },
  attribution: "team",
  by: "ana",
  at: AT,
  withdrawn: null,
};
const each = (given: unknown, ...all: readonly unknown[]) => yes({ given, each: all.map(yes) });

// canon:656s3h — Your ties
test("a tie that stands can be taken back, and one taken back stays in sight with nothing to press", () => {
  const back = { ...TIE, id: "LIN-2", withdrawn: { by: "ana", at: AT, reason: "I left." } };
  const { acts, says } = drawn(ties, { readings: { ties: each([TIE, back], []) } });
  assert.equal(acts.filter((op) => op === OPS.withdrawLine.name).length, 1);
  assert.equal(says("screen.ties.taken-back"), 1);
});

// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
test("a project where a tie was noticed can be told of it once, and nothing noticed is not mentioned", () => {
  const match = { project: "PROJ-1", tie: "LIN-1", member: "ana", entity: "ENT-1", at: AT };
  const at = (items: readonly unknown[], told: readonly unknown[]) =>
    drawn(ties, {
      readings: { ties: each([TIE], []), matches: each({ items, next: null }), told: each(told) },
    });
  assert.ok(at([match], []).acts.includes(OPS.discloseTie.name));
  const told = at([match], [{ tie: "LIN-1", project: "PROJ-1", attribution: "team", by: "ana", at: AT }]);
  assert.ok(!told.acts.includes(OPS.discloseTie.name));
  assert.equal(told.says("screen.ties.told-already"), 1);
  assert.equal(at([], []).says("screen.ties.met"), 0);
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("before a member's first note they are told what a court can reach, once and where the team chose so", () => {
  const told = (court: object) => drawn(notes, { readings: { court: yes(court) } }).says("screen.setup.court-says");
  assert.equal(told({ tell: true, told: [{ occasion: "joining", at: AT }] }), 1);
  assert.equal(told({ tell: true, told: [{ occasion: OPS.writeNote.name, at: AT }] }), 0);
  assert.equal(told({ tell: false, told: [] }), 0);
});

// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
test("a note becomes an observation, a hunch or a question by that thing's own act, and then keeps what came of it", () => {
  const note = { note: "n", text: "One\ntwo", at: AT, changedAt: AT, became: [] };
  const readings = {
    notes: yes({ items: [note], next: null }),
    questions: yes({ items: [{ question: "INQ-1", words: "Why?" }], next: null }),
  };
  const acts = (memory: object) => drawn(notes, { readings, memory: { from: "n", ...memory } }).acts;
  assert.ok(acts({ into: "observation" }).includes(OPS.recordObservation.name));
  assert.ok(acts({ into: "hunch" }).includes(OPS.holdHypothesis.name));
  assert.ok(acts({ into: "question" }).includes(OPS.openQuestion.name));
  assert.ok(acts({ into: "question", made: "INQ-2" }).includes(OPS.noteBecame.name));
});

const SAID = { kinds: ["community"], ownKind: null, focus: ["Rents"], purpose: null, seenBy: "members" };
const team = (said: object | null, account: object | null, more: Given = {}) =>
  drawn(identity, {
    me: ADMINISTRATOR,
    readings: { said: yes({ description: said }), page: yes({ account }) },
    ...more,
  });

// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
test("what the team says of itself is offered to the public only where that was chosen, and after the warning", () => {
  assert.equal(team(SAID, null).says("screen.identity.warning"), 0);
  assert.ok(!team(SAID, null).acts.includes(OPS.showAccount.name));
  const chosen = team({ ...SAID, seenBy: "public" }, null);
  assert.equal(chosen.says("screen.identity.warning"), 1);
  assert.ok(chosen.says("screen.identity.public-show"));
});

test("a public page that says more than the team now wants said tells so, and one that says just that offers nothing to show", () => {
  const shown = { kinds: ["neighborhood_or_community"], focus: ["Rents"], why: null };
  const still = team(SAID, shown);
  assert.ok(still.says("screen.identity.public-still") && still.says("screen.identity.public-take-off"));
  assert.equal(still.says("screen.identity.public-show"), 0);
  const same = team({ ...SAID, seenBy: "public" }, shown);
  assert.equal(same.says("screen.identity.public-show") + same.says("screen.identity.public-differs"), 0);
});

// canon:testvy — Who your team is
test("a member who does not administer reads who the team is, and is offered nothing to change", () => {
  const { acts, says } = team(SAID, null, { me: MEMBER });
  assert.deepEqual(acts, []);
  assert.equal(says("screen.identity.focus"), 1);
});

const inTeam = (member: string, over: object = {}) => ({
  ...MEMBER,
  member,
  cover: "A neighbor",
  invitedBy: "rosa",
  through: "invitation",
  projects: [],
  ...over,
});
const FOUNDER = inTeam("rosa", { administrator: true });
/** Members as an administrator, rosa, has it. */
const administered = (roster: readonly object[], more: Given = {}) =>
  drawn(members, {
    me: { ...ADMINISTRATOR, member: "rosa" },
    ...more,
    readings: {
      roster: each(roster),
      keys: yes([]),
      invitations: yes([]),
      ...more.readings,
    },
  });
const has = ({ acts }: { readonly acts: readonly string[] }, op: { readonly name: string }) => acts.includes(op.name);

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("one who doesn't administer is offered no act on the members, the team's settings or its places", () => {
  for (const { acts } of [
    drawn(members),
    drawn(members, { readings: { own: yes(MEMBER) }, me: ADMINISTRATOR }),
    drawn(teamSettings),
    drawn(places),
  ])
    assert.deepEqual(acts, []);
});

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
test("nobody is deactivated before what pauses with them, and what they alone can open, is shown", () => {
  const roster = [FOUNDER, inTeam("ana")];
  assert.ok(!has(administered(roster), OPS.deactivateMember));
  assert.ok(!has(administered(roster, { memory: { leaving: "ana" } }), OPS.deactivateMember));
  const pauses = { items: [], withheld: true, unread: ["watch"], confidential: 2, seen: "s" };
  const shown = administered(roster, { memory: { leaving: "ana" }, readings: { pauses: each(pauses) } });
  assert.ok(has(shown, OPS.deactivateMember));
  for (const key of ["pauses-withheld", "pauses-unread", "confidential-held"])
    assert.equal(shown.says(`screen.members.${key}`), 1, key);
});

// canon:gxq6jx — Deactivating an administrator needs the removal vote
// canon:2yqzb2 — Only the last administrator may not step down
test("an administrator is voted out and not deactivated, and only the last can't step down", () => {
  const two = administered([FOUNDER, inTeam("ana", { administrator: true })], { memory: { leaving: "ana" } });
  assert.ok(has(two, OPS.voteAdministratorRemoval) && has(two, OPS.stepDown));
  assert.ok(!has(two, OPS.deactivateMember));
  const alone = administered([FOUNDER, inTeam("ben", { administrator: true, active: false })]);
  assert.ok(!has(alone, OPS.stepDown) && !has(alone, OPS.voteAdministratorRemoval));
  assert.equal(alone.says("screen.members.last-administrator"), 1);
});

// canon:6gpj97 — Removing an administrator takes a majority of all administrators
test("the votes it takes are told for the number of administrators there are", () => {
  const all = ["ana", "ben"].map((one) => inTeam(one, { administrator: true }));
  assert.equal(administered([FOUNDER, ...all]).says("screen.members.votes-never"), 0);
  assert.equal(administered([FOUNDER, ...all.slice(1)]).says("screen.members.votes"), 0);
});

// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
test("a key waiting for approval stands out in its member's row, with why it can't sign, and can be approved", () => {
  const pending = { ...KEY, status: "pending", accepted: false, why: "key_pending" };
  const at = administered([FOUNDER, inTeam("ana")], { readings: { keys: yes([pending]) } });
  assert.equal(at.says("screen.members.key-waits"), 1);
  assert.equal(at.says("screen.members.key-approve"), 1);
  assert.ok(at.keys.some((key) => key.endsWith(".key_pending")));
});

// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
test("a confirmation that was taken back stays in sight, and the expertise is again the member's own word", () => {
  const back = { by: "rosa", at: AT, withdrawnBy: "rosa", withdrawnAt: AT };
  const at = administered([FOUNDER, inTeam("ana", { expertise: [{ label: "CPA", confirmations: [back] }] })]);
  assert.ok(at.says("screen.members.confirmed-by") && at.says("screen.members.unconfirmed-by"));
  assert.equal(at.says("screen.members.confirmed"), 0);
  assert.ok(has(at, OPS.confirmExpertise) && !has(at, OPS.withdrawConfirmation));
});

// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
test("a team whose name could not be told is not said to have none", () => {
  const identity = {
    shown: { team: "team_untold", domain: null, logo: null, stake: null },
    origin: null,
    domain: null,
    history: { stake: [] },
  };
  const at = drawn(teamSettings, { me: ADMINISTRATOR, readings: { identity: yes(identity) } });
  assert.equal(at.says("screen.setup.team-none") + at.says("screen.setup.team-unnamed"), 0);
});
