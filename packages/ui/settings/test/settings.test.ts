// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import { createECDH } from "node:crypto";
import test from "node:test";
import { copyStatement } from "@civicsmith/found-signatures";
import * as fileSafety from "@civicsmith/intake-file-safety";
import * as fileTools from "@civicsmith/intake-file-tools";
import * as sourceParts from "@civicsmith/intake-source-parts";
import * as authority from "@civicsmith/kernel-authority";
import * as credentials from "@civicsmith/kernel-credentials";
import * as instance from "@civicsmith/kernel-instance";
import * as kernelMembers from "@civicsmith/kernel-members";
import * as aiAccounts from "@civicsmith/slice-ai-accounts";
import * as aiUse from "@civicsmith/slice-ai-use";
import * as biases from "@civicsmith/slice-bias";
import * as content from "@civicsmith/slice-content";
import * as sliceExport from "@civicsmith/slice-export";
import * as find from "@civicsmith/slice-find";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as publicRead from "@civicsmith/slice-public-read";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as understanding from "@civicsmith/slice-understanding";
import * as entities from "@civicsmith/substrate-entities";
import * as organisations from "@civicsmith/substrate-organisations";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { KEY_ADVICE, KEY_KINDS, type KeyBrowser, keyFileOf, makeKey, SIGNING_WORDS } from "@civicsmith/ui-signing";
import { account } from "../src/account.ts";
import { bias } from "../src/bias.ts";
import { begun, drafted, editing } from "../src/bias-writing.ts";
import { copyText } from "../src/copies.ts";
import { identity } from "../src/identity.ts";
import { openedKey } from "../src/keys.ts";
import { members } from "../src/members.ts";
import { notes } from "../src/notes.ts";
import { OPS, POLICY_KIND } from "../src/ops.ts";
import { places } from "../src/places.ts";
import { recoveryCodes } from "../src/recovery.ts";
import { security } from "../src/security.ts";
import { settings } from "../src/settings.ts";
import { team as teamSettings } from "../src/team.ts";
import { ties } from "../src/ties.ts";
import { translations } from "../src/translations.ts";
import { updates } from "../src/updates.ts";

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
  readonly subject?: string | null;
  /** The ops the program has not got. */
  readonly without?: readonly { readonly name: string }[];
  readonly remember?: (some: object) => void;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(
  screen: Screen<R, M>,
  { me = MEMBER, memory, readings = {}, own = true, subject = null, without = [], remember = () => {} }: Given = {},
) {
  const view = screen.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember,
    offers: ({ name }: { readonly name: string }) => !without.some((op) => op.name === name),
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own, left: null },
    team: null,
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return {
    view,
    keys,
    acts,
    text: JSON.stringify(view),
    says: (key: string) => keys.filter((one) => one === key).length,
  };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops: Readonly<Record<string, unknown>> = {
    ...authority,
    ...kernelMembers,
    ...credentials,
    ...instance,
    ...content,
    ...sliceExport,
    ...sourceParts,
    ...inquiry,
    ...publicRead,
    ...questionReading,
    ...understanding,
    ...entities,
    ...organisations,
    ...fileSafety,
    ...fileTools,
    ...biases,
    ...aiAccounts,
    ...aiUse,
    ...find,
  };
  // An op whose package has its contract and not yet its code has no name to be held to: it is held once it has.
  const coded = Object.fromEntries(Object.entries(OPS).filter(([name]) => ops[name] !== undefined));
  assert.deepEqual(misnamed(coded, ops as unknown as Parameters<typeof misnamed>[1]), []);
  assert.equal(POLICY_KIND, biases.POLICY_STATEMENTS_WORK.name);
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
    [
      drawn(bias, { memory: { view: "earlier" }, readings: { debts: UNREAD, settled: UNREAD } }),
      "screen.bias.debts-none",
    ],
    [drawn(bias, { readings: { lens: UNREAD } }), "screen.bias.none-team"],
    [drawn(places, { memory: { words: "clerk" }, readings: { found: UNREAD } }), "screen.places.office-none"],
    [drawn(places, { readings: { offices: UNREAD } }), "screen.places.offices-none"],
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

// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
test("settings say that the assistant is not connected only once it is known that no account reaches the member", () => {
  const says = (reached: Reading<never>): number =>
    drawn(settings, { readings: { reached } }).says("screen.your-ai.not-connected");
  assert.deepEqual([yes(false), yes(true), yes(null), WAITING].map(says), [1, 0, 0, 0]);
});

test("nothing leads to Your notes while the program has nothing that keeps them", () => {
  for (const screen of [settings, account]) {
    const at = (without: Given["without"] = []) =>
      drawn(screen as unknown as Screen<object, object>, { without }).says("screen.notes.title");
    assert.equal(at(), 1);
    assert.equal(at([OPS.notes]), 0);
  }
});

const KEY = { key: "AAAAkey", kind: "personal", member: "ana", registeredBy: "ana", at: AT, accepted: true, why: null };
const held = (kind: string) => ({ key: { kind, key: "AAAAkey", text: "{}" }, file: kind === "personal" ? "k" : null });

/** The public half of a device's key, in the wire form a key is registered in. */
const DEVICE_KEY = (() => {
  const part = (bytes: string | Buffer) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(bytes.length);
    return Buffer.concat([length, Buffer.from(bytes as string)]);
  };
  const curve = createECDH("prime256v1");
  const point = curve.generateKeys();
  const parts = ["sk-ecdsa-sha2-nistp256@openssh.com", "nistp256", point, "team.example.org"];
  return Buffer.concat(parts.map(part)).toString("base64");
})();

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

test("a key's file from another browser is taken only with the passphrase that opens it", async () => {
  const browser = globalThis as unknown as KeyBrowser;
  const made = await makeKey(browser, { kind: "personal", passphrase: "several plain words" });
  assert.ok(made.ok && made.value.kind === "personal");
  const file = keyFileOf(browser, made.value);
  const opened = (passphrase: string) => openedKey(browser, file, passphrase);
  assert.deepEqual(await opened("several plain word"), { why: SIGNING_WORDS.passphrase_wrong });
  assert.deepEqual(await opened(""), { why: "screen.document.key-passphrase-needed" });
  assert.deepEqual(await opened("several plain words"), { key: made.value });
});

test("what removing a kept key can end is told by its kind before it is removed, and a personal key's file is at hand", () => {
  const kept = (kind: string) =>
    drawn(account, { readings: { keys: yes([]) }, memory: { kept: { is: "read", held: held(kind) } } });
  const [personal, device] = [kept("personal"), kept("device")];
  assert.ok(personal.says("screen.account.key-remove-personal") && personal.says("screen.account.key-file-says"));
  assert.ok(device.says("screen.account.key-remove-device"));
  assert.equal(device.says("screen.account.key-file-says"), 0);
});

test("where what a browser keeps can't be read, its removal, a key's file and a registered device's key are offered", () => {
  const kept = { is: "refused", why: "screen.account.key-remove-unread", there: true };
  const keys = [{ ...KEY, kind: "device", key: DEVICE_KEY, status: "approved" }];
  const at = (own: boolean) => drawn(account, { readings: { keys: yes(keys) }, memory: { kept }, own });
  for (const key of ["remove-act", "from-file", "from-device"])
    assert.equal(at(true).says(`screen.account.key-${key}`), 1, key);
  assert.equal(at(false).says("screen.account.key-from-device"), 0);
});

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
test("each sign-in can be ended, the one that asks by signing out here", () => {
  const signIn = { computer: "own", device: null, since: AT, used: AT };
  const all = [
    { ...signIn, session: "a", here: true },
    { ...signIn, session: "b", here: false },
  ];
  const { acts } = drawn(account, { readings: { signIns: yes(all) } });
  assert.equal(acts.filter((op) => op === OPS.endSignIn.name).length, 1);
  assert.ok(acts.includes(OPS.signOut.name) && acts.includes(OPS.signOutEverywhere.name));
});

// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
test("whether cover and handle are published together is said as the record has it, and not where it can't be read", () => {
  const says = (membership: Reading<never>, own: object = MEMBER) => {
    const { says: count } = drawn(account, { readings: { own: yes({ ...own, cover: "Mai K." }), membership } });
    return [count("screen.account.pairing-apart"), count("screen.account.pairing-together")];
  };
  for (const own of [MEMBER, ADMINISTRATOR]) {
    assert.deepEqual(says(yes({ pairingPublished: false }), own), [1, 0]);
    assert.deepEqual(says(yes({ pairingPublished: true }), own), [0, 1]);
  }
  assert.deepEqual(says(UNREAD), [0, 0]);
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

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("a project told of a tie is called by its name where the member sees it, and nothing leads to one they don't", () => {
  const told = [{ tie: "LIN-1", project: "PROJ-1", attribution: "team", by: "ana", at: AT }];
  const shown = (standing: Reading<never>) =>
    drawn(ties, { readings: { ties: each([TIE], []), told: yes({ given: told, each: [standing] }) } }).text;
  const seen = shown(yes({ project: "PROJ-1", name: "Harbor lease" }));
  assert.ok(seen.includes('"Harbor lease"') && seen.includes('"id":"PROJ-1"'));
  assert.ok(!shown({ is: "refused", refusal: { code: "project_absent" }, op: null }).includes('"id":"PROJ-1"'));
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
      ballots: yes([]),
      linksUsed: yes([]),
      ...more.readings,
    },
  });
const has = ({ acts }: { readonly acts: readonly string[] }, op: { readonly name: string }) => acts.includes(op.name);

// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("one who doesn't administer is offered no act on the members, the team's settings or its places", () => {
  for (const { acts } of [drawn(members), drawn(teamSettings), drawn(places)]) assert.deepEqual(acts, []);
});

test("one who came to administer while on Updates can have the copy checked, and waits for nothing that was never asked", () => {
  const at = drawn(updates, { me: ADMINISTRATOR, memory: { check: async () => {} } });
  assert.equal(at.says("screen.updates.check"), 1);
  assert.equal(at.says("screen.shell.loading"), 0);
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
  // canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
  assert.equal(two.says("screen.members.reset-other"), 1, "of the other's link, and not of one's own");
  // canon:6gpj97 — Removing an administrator takes a majority of all administrators
  const founder = administered([FOUNDER, inTeam("ana", { administrator: true, founder: true })]);
  assert.ok(!has(founder, OPS.voteAdministratorRemoval) && founder.says("screen.members.founder-stays"));
  const alone = administered([FOUNDER, inTeam("ben", { administrator: true, active: false })]);
  assert.ok(!has(alone, OPS.stepDown) && !has(alone, OPS.voteAdministratorRemoval));
  assert.equal(alone.says("screen.members.last-administrator"), 1);
});

// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removing one takes both
test("the votes it takes are told for the number of administrators there are, and only the last can't be voted out", () => {
  const two = administered([FOUNDER, inTeam("ana", { administrator: true })]);
  assert.ok(two.says("screen.members.votes") > 0 && !two.says("screen.members.votes-never"));
  assert.equal(administered([FOUNDER]).says("screen.members.votes-never"), 1);
});

const REMOVAL = {
  kind: "administrator_removal",
  member: "ana",
  by: "ben",
  at: AT,
  reason: "Absent since May.",
  tally: { acted: ["ben"], awaited: ["ana", "rosa"], needed: 2, eligible: 3 },
};
/** One administrator's own page, as rosa has it, with a vote open. */
const votedOn = (subject: string, ballot: object) =>
  administered(
    ["rosa", "ana", "ben"].map((one) => inTeam(one, { administrator: true })),
    { subject, readings: { ballots: yes([ballot]) } },
  );

// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
test("an open vote is told on Members and on the page of whom it is about, also to one who can vote no more", () => {
  const voted = { ...REMOVAL, tally: { ...REMOVAL.tally, acted: ["rosa"], awaited: ["ana", "ben"] } };
  for (const at of [administered([FOUNDER], { readings: { ballots: yes([voted]) } }), votedOn("ana", voted)]) {
    assert.ok(at.says("screen.members.removal-open") && at.text.includes("Absent since May."));
    assert.ok(at.says("screen.project.owner-voted") && at.says("screen.project.owner-awaits"));
  }
  assert.ok(!has(votedOn("ana", voted), OPS.voteAdministratorRemoval));
  assert.ok(has(votedOn("ana", REMOVAL), OPS.voteAdministratorRemoval));
  assert.ok(votedOn("ana", { ...REMOVAL, reason: null }).says("screen.shell.expunged"));
});

// canon:xr00fe — A later administrator needs the endorsement of every existing one
test("one who isn't a member yet is agreed to on Members by whom it waits for, and the last one is handed the link", () => {
  const proposed = (awaited: readonly string[]) => ({
    kind: "administrator_proposed",
    candidate: { cover: "The surveyor" },
    by: "ben",
    at: AT,
    tally: { acted: ["ben"], awaited, needed: 2, eligible: 2 },
  });
  const inVotes = (awaited: readonly string[]) =>
    administered([FOUNDER], { readings: { ballots: yes([proposed(awaited)]) } }).acts.filter(
      (name) => name === OPS.endorseAdministrator.name,
    ).length;
  assert.equal(inVotes(["rosa"]) - inVotes(["ana"]), 1);
  const agreed = { outstanding: [], added: null, invitation: { invitation: "i", secret: "s-1" } };
  assert.equal(administered([FOUNDER], { memory: { agreed } }).says("screen.setup.link-made"), 1);
});

// canon:xr00fe — A later administrator needs the endorsement of every existing one
test("whoever may agree to a new administrator is told first of each link by one that was used on that member's account", () => {
  const used = [
    { member: "ana", by: "ben", at: AT },
    { member: "ana", by: "rosa", at: AT },
    { member: "cy", by: "ben", at: AT },
  ];
  const seen = (member: string, linksUsed: Reading<never>, over: object = {}) =>
    administered([FOUNDER, inTeam(member, over)], { readings: { linksUsed } });
  const two = seen("ana", yes(used));
  assert.deepEqual([two.says("screen.members.link-used"), two.says("screen.members.link-used-ask")], [2, 1]);
  assert.ok(has(two, OPS.endorseAdministrator), "nothing is stopped");
  // The act on somebody to be invited stands on Members whatever the member's row holds, so one act fewer is the row's.
  const agreeing = ({ acts }: { readonly acts: readonly string[] }) =>
    acts.filter((name) => name === OPS.endorseAdministrator.name).length;
  const none = seen("dee", yes(used));
  assert.deepEqual([none.says("screen.members.link-used-ask"), agreeing(none)], [0, agreeing(two)]);
  for (const untold of [WAITING, UNREAD]) assert.equal(agreeing(seen("ana", untold)), agreeing(two) - 1);
  assert.equal(seen("ana", yes(used), { administrator: true }).says("screen.members.link-used"), 0);
});

// canon:6gpj97 — Removing an administrator takes a majority of all administrators
test("the one a vote is about may vote too, apart from stepping down, and begins none on themself", () => {
  const own = votedOn("rosa", { ...REMOVAL, member: "rosa" });
  assert.ok(has(own, OPS.voteAdministratorRemoval) && has(own, OPS.stepDown));
  assert.ok(own.says("screen.members.stop-administering") && own.says("screen.members.stop-administering-says"));
  const none = votedOn("rosa", REMOVAL);
  assert.ok(!has(none, OPS.voteAdministratorRemoval) && has(none, OPS.stepDown));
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

// ---- security ----

const SECURED = { sends: ["file-bytes"], neverSends: ["file-name"], subProcessors: "not-stated" };
const HANDLING = {
  ...SECURED,
  ownServers: false,
  recipient: { code: "company", company: "A maker" },
  region: "not-stated",
  fileRetention: "not-stated",
  resultRetention: "not-stated",
  sharing: { value: "none", said: { page: "p", readOn: "2026-09-01", words: "Never." } },
};
const FIGURES = { signin: 0, credential: 0, rate: 0, handover: 0, through: 0, total: 0 };
const PICTURE = {
  from: AT,
  to: AT,
  level: "ordinary",
  since: null,
  counted: ["signin", "credential", "rate", "handover", "through"],
  hours: [{ hour: "2026-10-04T16:00:00.000Z", counts: FIGURES, usual: FIGURES }],
  totals: { counts: FIGURES, usual: FIGURES, busiest: null },
  countries: [],
  unplaced: 0,
};
const secured = (readings: Readonly<Record<string, Reading<never>>>, memory: object = {}) =>
  drawn(security, { me: ADMINISTRATOR, readings, memory });

// canon:pe24m0 — Security
test("how hard the team is tried, its tools and what is installed are asked and shown for an administrator alone", () => {
  for (const [screen, only] of [
    [security, "screen.security.administrators-only"],
    [updates, "screen.updates.administrators-only"],
  ] as const) {
    const at = drawn(screen as unknown as Screen<object, object>);
    assert.equal(at.says(only), 1);
    assert.deepEqual(at.acts, []);
  }
  const address = { subject: null, within: null, secret: null };
  assert.deepEqual(
    security.asks(address, security.memory, MEMBER as never, null, () => 0),
    {},
  );
});

// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
test("a kind of attempt that is not counted is said to be unknown, and never shown as none", () => {
  const uncounted = { ...PICTURE, counted: ["credential", "rate", "handover", "through"] };
  const at = (picture: object) => secured({ picture: yes(picture) });
  assert.equal(at(PICTURE).says("screen.security.uncounted"), 0);
  assert.equal(at(uncounted).says("screen.security.uncounted"), 1);
  assert.ok(at(PICTURE).says("credentials.signin") > at(uncounted).says("credentials.signin"));
});

// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
test("a tool is offered to be added with how it handles files, and its keeping of dangerous ones to be confirmed", () => {
  const offered = (sharing: string, generic = false) => ({
    offered: "scanii",
    company: "A maker",
    product: "Scanii",
    generic,
    kinds: ["scan"],
    settings: [],
    credentials: ["api_key"],
    regions: [],
    maxBytes: null,
    handling: { ...HANDLING, sharing: { ...HANDLING.sharing, value: sharing } },
    license: "scanii-key",
    sources: [],
    seen: "s",
  });
  const adding = (sharing: string) =>
    secured(
      { catalog: yes({ readOn: "2026-09-01", offered: [offered(sharing)], refused: [], heldBack: [] }) },
      { adding: true, offered: "scanii" },
    );
  const [none, keeps] = [adding("none"), adding("maker-research")];
  for (const at of [none, keeps]) {
    assert.ok(at.acts.includes(OPS.addSecurityTool.name));
    for (const part of ["sends", "never-sends", "recipient", "region", "files-kept", "results-kept", "shares"])
      assert.equal(at.says(`screen.security.${part}`), 1, part);
  }
  assert.deepEqual(
    [none, keeps].map(({ says }) => says("screen.security.keeping-yes")),
    [0, 1],
  );
  // Of a generic one, the administrator says it.
  const stated = (sharing: string | null) =>
    secured(
      { catalog: yes({ readOn: "2026-09-01", offered: [offered("not-stated", true)], refused: [], heldBack: [] }) },
      { adding: true, offered: "scanii", sharing },
    ).says("screen.security.keeping-yes");
  assert.deepEqual([null, "none", "maker-research"].map(stated), [0, 0, 1]);
});

// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
test("a scanner that answers and has no list of threats is nowhere shown as working", () => {
  const at = (versions: object | null) =>
    secured({
      scanner: yes({
        scanner: { answers: true, signatures: { versions, running: null, lastError: null } },
        waiting: 0,
        overdue: 0,
        waitingSince: null,
        held: [],
      }),
    });
  const working = ({ says }: ReturnType<typeof at>) => [says("screen.security.checked"), says("screen.security.off")];
  assert.deepEqual(working(at({ published: AT })), [1, 0]);
  assert.deepEqual(working(at(null)), [0, 1]);
});

// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
test("a part that runs another release, or doesn't answer, is told, and one that could not be asked is no fault", () => {
  const at = (part: object) => {
    const main = { part: "main", build: "2", binding: "healthy" };
    const report = yes([main, { part: "fleet_member", name: "browser", ...part }]);
    return drawn(updates, { me: ADMINISTRATOR, memory: { checked: { report, at: AT } } });
  };
  assert.equal(at({ build: "2", binding: "healthy" }).says("screen.updates.problem"), 0);
  assert.equal(at({ build: null, binding: "unknown" }).says("screen.updates.problem"), 0);
  assert.equal(at({ build: null, binding: "unhealthy" }).says("screen.updates.problem"), 1);
  const other = at({ build: "1", binding: "healthy" });
  assert.ok(other.says("screen.updates.problem") && other.says("screen.updates.other-release"));
});

// canon:r7njab — Translations
test("each language the team reads but English is said to be untranslated", () => {
  const at = (...languages: readonly string[]) =>
    drawn(translations, { readings: { languages: yes({ languages }) } }).says("screen.translations.untranslated");
  assert.deepEqual([at("en"), at("en", "es", "vi")], [0, 2]);
});

// ---- declared bias ----

const STATEMENT = {
  id: "s1",
  kind: "scrutiny",
  effect: null,
  subject: "ENT-1",
  text: "Read closely.",
  justification: "It reports on itself.",
  citations: [],
  overrides: null,
  locked: false,
  measure: null,
  drafted: { text: null, justification: null },
};
const NONE_IN_FORCE = { inForce: false, pinsNotInForce: [] };
const PIN = { set: "BIAS-1", revision: 1, level: "team", standsAt: "proposed", by: "rosa", at: AT };
const lens = (value: object) => ({ lens: each({ lens: value, total: 0, next: null }) });
const SET = (standsAt: string, project: string | null = null) => ({
  set: "BIAS-1",
  project,
  state: standsAt,
  shown: { revision: 1, standsAt, by: "ana", at: AT },
  content: {
    title: "A set",
    opening: null,
    statements: [STATEMENT],
    doesNotEnforce: null,
    source: null,
    drafted: { title: null, opening: null, doesNotEnforce: null },
  },
  standing: 1,
  offered: null,
});
const opened = (standsAt: string, over: Given = {}, inForce: object = NONE_IN_FORCE) =>
  drawn(bias, {
    ...over,
    memory: { view: "sets", set: "BIAS-1" },
    readings: { ...lens(inForce), set: each(SET(standsAt)), ...over.readings },
  });

// canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
// canon:jbv9ws — A pin whose text cannot be produced is undetermined, never "not in force"
// canon:vm8mwb — An adoption that pins a proposed revision says so wherever the lens is read
test("no lens, one that can't be told and one only offered are told apart", () => {
  const says = (value: object) => {
    const { says: count } = drawn(bias, { readings: lens(value) });
    return ["none-team", "words-gone", "not-in-force"].map((key) => count(`screen.bias.${key}`));
  };
  assert.deepEqual(says(NONE_IN_FORCE), [1, 0, 0]);
  assert.deepEqual(says({ inForce: null, unreadable: [], pinsNotInForce: [] }), [0, 1, 0]);
  assert.deepEqual(says({ inForce: false, pinsNotInForce: [PIN] }), [1, 0, 1]);
});

// canon:er92en — The reader is the backstop
test("what a project's statements do to the team's is told in plain sight, a locked one that stands among it", () => {
  const ref = { set: "BIAS-1", statement: "s1" };
  const override = { by: ref, of: ref, does: "replaces", justification: "a", teamJustification: "b" };
  const inForce = (overrides: readonly object[]) => ({
    inForce: true,
    fingerprint: "f",
    sets: [],
    statements: [{ ...STATEMENT, set: "BIAS-1", level: "team" }],
    disclosures: { overrides, interactions: [], newSubjects: [] },
    pinsNotInForce: [],
  });
  const at = (...overrides: readonly object[]) => drawn(bias, { readings: lens(inForce(overrides)) });
  assert.equal(at().says("screen.bias.disclosed"), 0);
  assert.equal(at({ ...override, outcome: "violation" }).says("screen.bias.locked-stands"), 1);
  assert.equal(at({ ...override, outcome: "applied" }).says("screen.bias.locked-stands"), 0);
});

// canon:er92en — The reader is the backstop
test("a team statement that a project sets aside is named by its words, which only the team's lens still has", () => {
  const override = {
    by: { set: "BIAS-2", statement: "s1" },
    of: { set: "BIAS-1", statement: "s1" },
    does: "nullifies",
    outcome: "applied",
    justification: "a",
    teamJustification: "b",
  };
  const project = {
    inForce: true,
    fingerprint: "f",
    sets: [],
    statements: [],
    disclosures: { overrides: [override], interactions: [], newSubjects: [] },
    pinsNotInForce: [],
  };
  const inTeams = (statements: readonly object[]) =>
    drawn(bias, {
      subject: "PROJ-1",
      readings: { ...lens(project), teamLens: yes({ lens: { inForce: true, statements }, total: 1, next: null }) },
    }).says("screen.bias.statement-elsewhere");
  assert.equal(inTeams([{ ...STATEMENT, set: "BIAS-1", level: "team" }]), 0);
  assert.equal(inTeams([]), 1);
});

// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
// canon:yekv4e — A project may add statements and override the team's, naming what it overrides
test("a statement opened again and kept as it is stays what it was, its effect and what it replaces among it", () => {
  const was = {
    ...STATEMENT,
    kind: "inference",
    effect: "blocks",
    overrides: { set: "BIAS-1", statement: "s2" },
    subjectName: "An office",
    from: null,
  };
  const edit = editing(begun(0, "PROJ-1", { statements: [was as never] }), 0);
  assert.deepEqual([edit.effect, edit.over], ["blocks", "BIAS-1/s2"]);
  const typed = (name: string) => (name.startsWith("text-") ? was.text : was.justification);
  assert.deepEqual(drafted(edit, was as never, { typed, ticked: () => [] }), was);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("taking a proposal up asks only for what is saved with it, and says what comes with the next version", () => {
  const at = (proposal: string | null) => {
    const set = begun(0, null, { proposal, statements: [{ ...STATEMENT, subjectName: null, from: 0 } as never] });
    return drawn(bias, {
      readings: { ...lens(NONE_IN_FORCE), ownAccount: yes({ description: { focus: ["Rents"], purpose: null } }) },
      memory: { view: "sets", writing: { ...set, edit: editing(set, 0) } },
    });
  };
  const dropped = ["opening", "opening-own", "rests-on", "lock", "kind-pattern"];
  const [taken, own] = [at("PROP-1"), at(null)];
  for (const key of dropped)
    assert.deepEqual(
      [taken, own].map(({ says }) => says(`screen.bias.${key}`)),
      [0, 1],
      key,
    );
  assert.equal(taken.says("screen.bias.take-up-says"), 1);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a proposal that was set aside stands apart, and taking it up begins a set with it", () => {
  const kept: { readonly writing?: { readonly proposal: string | null } }[] = [];
  const source = { name: "A paper", address: null };
  const proposal = { title: "A set", project: null, source, statements: [], bars: [], doesNotEnforce: null };
  const aside = { by: "rosa", at: AT, reason: "Not now." };
  const one = { id: "PROP-1", request: null, proposal, by: "agent", machine: true, at: AT, aside };
  const at = drawn(bias, {
    readings: { ...lens(NONE_IN_FORCE), proposalsAside: yes({ items: [one], next: null }) },
    memory: { view: "policy" },
    remember: (what) => void kept.push(what as (typeof kept)[number]),
  });
  assert.equal(at.says("screen.shell.aside-count"), 1);
  JSON.stringify(at.view, (_, part: { readonly options?: { readonly label?: string; readonly does?: () => void } }) => {
    if (part?.options?.label === "screen.bias.take") part.options.does?.();
    return part;
  });
  assert.deepEqual(
    kept.map(({ writing }) => writing?.proposal),
    ["PROP-1"],
  );
});

// canon:2j6wq5 — Declare a bias set and adopt it
// canon:y830vm — An administrator's powers beyond membership, and nothing else
test("a contributing member offers a set, and only who decides accepts its words and adopts it", () => {
  const offers = (at: ReturnType<typeof opened>) => [
    at.says("screen.bias.offer"),
    at.says("screen.bias.accept"),
    at.says("screen.bias.adopt"),
  ];
  assert.deepEqual(offers(opened("draft")), [1, 0, 0]);
  assert.deepEqual(offers(opened("proposed")), [0, 0, 0]);
  assert.deepEqual(offers(opened("proposed", { me: ADMINISTRATOR })), [0, 1, 1]);
  assert.deepEqual(offers(opened("adopted", { me: ADMINISTRATOR })), [0, 0, 1]);
  assert.deepEqual(opened("draft", { me: { ...MEMBER, capabilities: [] } }).acts, []);
  // An owner adopts the team's set for their project, and doesn't accept words for the team.
  const owner = { subject: "PROJ-1", readings: { project: yes({ name: "A project", position: "owner" }) } };
  assert.deepEqual(offers(opened("proposed", owner)), [0, 0, 1]);
  const joined = { subject: "PROJ-1", readings: { project: yes({ name: "A project", position: "joined" }) } };
  assert.deepEqual(offers(opened("adopted", joined)), [0, 0, 0]);
});

// canon:w9sxtm — An adoption pins exactly the revision the member read and chose
test("a version adopted already is offered to be taken back, and not to be adopted again", () => {
  const { acts } = opened("proposed", { me: ADMINISTRATOR }, { inForce: false, pinsNotInForce: [PIN] });
  assert.ok(acts.includes(OPS.withdrawBiasAdoption.name) && !acts.includes(OPS.adoptBiasSet.name));
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("what is wrong with a set being written is told by its code, beside what readers would be told", () => {
  const checked = {
    findings: [{ code: "verdict_stated", at: 0 }],
    notices: [{ code: "subject_shared", at: 0, team: null }],
    wordingJudged: false,
  };
  const at = drawn(bias, {
    readings: lens(NONE_IN_FORCE),
    memory: { view: "sets", writing: begun(0, null, { checked: checked as never }) },
  });
  for (const key of ["bias.verdict_stated", "bias.subject_shared", "screen.bias.wording-unjudged"])
    assert.equal(at.says(key), 1, key);
  assert.deepEqual(at.acts, [OPS.createBiasSet.name, OPS.createBiasSet.name]);
});

// canon:r3byxf — Reading an outside organization's policy produces a proposal only
test("what is read of a policy is marked as machine work and saves nothing, with what was left out", () => {
  const items = [
    { reads: "statement", text: "a", kind: "scrutiny", effect: null },
    { reads: "bar", text: "b" },
    { reads: "left_over", text: "c", why: "verdict" },
  ];
  const at = drawn(bias, {
    readings: { ...lens(NONE_IN_FORCE), sentences: yes({ sentences: { items, next: null }, total: 3 }) },
    memory: { view: "policy", policy: { text: "a", source: { name: "A paper" } } },
  });
  assert.ok(at.says("mark.origin.machine.name"));
  assert.equal(at.says("screen.bias.a-bar") + at.says("screen.bias.not-a-statement"), 2);
  assert.deepEqual(at.acts, [OPS.askForPolicyReading.name]);
});

// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
test("work made under an earlier lens is settled by whom it goes to, an administrator, or anybody where it goes to nobody", () => {
  const stamp = { project: null, lens: { inForce: false } };
  const debt = (to: readonly string[], now: object = stamp) => ({
    product: { kind: "finding", id: "1" },
    project: null,
    then: stamp,
    now,
    difference: { added: [], removed: [], changed: [] },
    raisedAt: AT,
    to,
    open: true,
    settlements: [],
  });
  const settles = (one: object, me: object = MEMBER) =>
    drawn(bias, {
      me,
      readings: { ...lens(NONE_IN_FORCE), debts: each({ items: [one], next: null }) },
      memory: { view: "earlier" },
    }).acts.includes(OPS.resolveBiasDebt.name);
  assert.deepEqual([settles(debt(["ana"])), settles(debt([])), settles(debt(["ben"]))], [true, true, false]);
  assert.ok(settles(debt(["ben"]), ADMINISTRATOR));
  // Nothing is settled against a lens that can't be told.
  assert.ok(!settles(debt(["ana"], { project: null, lens: { inForce: null } })));
});

/** What an act was offered with, by its op, and by its label where the op alone doesn't tell it. */
type Offered = {
  readonly label?: string;
  readonly args: (given: object) => object;
  readonly first: (args: object, given: object, send: (op: object, args: object) => Promise<object>) => Promise<object>;
  readonly then: (answer: object) => void;
  readonly key?: string;
};
function offered(view: unknown, op: { readonly name: string }, label?: string): Offered | null {
  if (typeof view !== "object" || view === null) return null;
  const { is, op: its, options } = view as { is?: string; op?: string; options?: Offered };
  if (is === "act" && its === op.name && options !== undefined && options.label === label) return options;
  for (const inner of Object.values(view)) {
    const found = offered(inner, op, label);
    if (found !== null) return found;
  }
  return null;
}

const SPOKEN = { by: "rosa", at: AT };
const SEEDED = { rule: { profile: "oak", entry: "clerk" }, machineWritten: true, at: AT };
/** An office in each of the four states it can be in. */
const STANDS = {
  seeded: { office: "ENT-1", seeded: SEEDED, latest: null, readAs: null },
  named: { office: "ENT-2", seeded: null, latest: null, readAs: null },
  confirmed: { office: "ENT-3", seeded: null, latest: { ...SPOKEN, correctedTo: null }, readAs: null },
  corrected: { office: "ENT-4", seeded: null, latest: { ...SPOKEN, correctedTo: "ENT-1" }, readAs: "ENT-1" },
  /** Corrected to one that was itself corrected later. */
  correctedOn: { office: "ENT-5", seeded: null, latest: { ...SPOKEN, correctedTo: "ENT-4" }, readAs: "ENT-1" },
};
const HELD_PLACES = yes([{ profile: "oak", name: "Oakland", covers: [], language: "en", test: false }]);
const RIGHT = [{ id: "ENT-1", label: "City Clerk", kind: "office" }];

// canon:8a58kc — Places and offices
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
test("an office says how it stands to every member, and only an administrator is offered what may still be said of it", () => {
  const shown = (me: object, stand: { readonly office: string }) => {
    const items = [{ id: stand.office, label: "An office", kind: "office" }];
    const offices = yes({ given: { items, next: null }, each: [each([stand], RIGHT)] });
    return drawn(places, { me, readings: { held: HELD_PLACES, offices } });
  };
  for (const [stand, key, confirms, corrects] of [
    [STANDS.seeded, "screen.places.office-filled", 1, true],
    [STANDS.named, "screen.places.office-named", 1, true],
    [STANDS.confirmed, "screen.places.office-confirmed", 0, true],
    [STANDS.corrected, "screen.places.office-corrected", 1, false],
    [STANDS.correctedOn, "screen.places.office-corrected-to", 1, false],
  ] as const) {
    const [member, administrator] = [shown(MEMBER, stand), shown(ADMINISTRATOR, stand)];
    for (const { says } of [member, administrator]) assert.equal(says(key), 1, key);
    assert.deepEqual(member.acts, [], key);
    assert.equal(member.says("screen.places.office-correct"), 0, key);
    // Beside the act that adds an office, which confirms it too.
    assert.equal(administrator.acts.filter((op) => op === OPS.confirmOffices.name).length, confirms + 1, key);
    assert.equal(administrator.says("screen.places.office-correct") > 0, corrects, key);
  }
  assert.ok(shown(MEMBER, STANDS.seeded).text.includes("Oakland"));
  assert.ok(shown(MEMBER, STANDS.corrected).text.includes("City Clerk"));
});

// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
test("a place the team follows that is held no longer is shown, and an administrator can untick it", () => {
  for (const me of [MEMBER, ADMINISTRATOR]) {
    const { says } = drawn(places, { me, readings: { held: HELD_PLACES, chosen: yes({ profiles: ["oak", "elm"] }) } });
    assert.equal(says("screen.places.place-gone"), 1);
  }
});

// canon:8a58kc — Places and offices
test("confirming an office of the list leaves what waits to be confirmed alone, but for that office itself", () => {
  const remembers = (pending: string) => {
    const remembered: object[] = [];
    const items = [{ id: STANDS.named.office, label: "An office", kind: "office" }];
    const { view } = drawn(places, {
      me: ADMINISTRATOR,
      memory: { pending: { office: pending, name: "Harbor Master" } },
      readings: { offices: yes({ given: { items, next: null }, each: [each([STANDS.named])] }) },
      remember: (some) => remembered.push(some),
    });
    offered(view, OPS.confirmOffices)?.then({});
    return Object.assign({}, ...remembered);
  };
  assert.deepEqual(remembers("ENT-9"), {});
  assert.deepEqual(remembers(STANDS.named.office), { pending: null });
});

// canon:8a58kc — Places and offices
test("one press adds an office and confirms it, and where only confirming is left the same press sends nothing else", async () => {
  const pressed = async (pending: object | null) => {
    const sent: unknown[] = [];
    const remembered: unknown[] = [];
    const { view } = drawn(places, {
      me: ADMINISTRATOR,
      memory: { pending },
      remember: (some) => remembered.push(some),
    });
    const add = offered(view, OPS.confirmOffices, "screen.setup.office-add");
    assert.ok(add !== null);
    const given = { typed: () => " Harbor Master " };
    const args = await add.first(add.args(given), given, async (op, its) => {
      sent.push([(op as { readonly name: string }).name, its]);
      return { written: { entity: "ENT-9" } };
    });
    return { sent, remembered, args };
  };
  const pending = { office: "ENT-9", name: "Harbor Master" };
  assert.deepEqual(await pressed(null), {
    sent: [[OPS.createEntity.name, { kind: "office", label: "Harbor Master", aliases: [] }]],
    remembered: [{ pending }],
    args: { offices: ["ENT-9"] },
  });
  assert.deepEqual(await pressed(pending), { sent: [], remembered: [], args: { offices: ["ENT-9"] } });
});

// ---- a complete copy ----

// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
test("the text an administrator is shown and signs is byte for byte the one the program holds the signature to", () => {
  const permission = {
    team: "harbor-watch",
    asking: 12,
    signer: "ana",
    day: "2026-10-12",
    reason: "We move.\n\n Soon",
  };
  assert.deepEqual(copyStatement(permission), { ok: true, text: copyText(permission) });
});

const SIGNED = {
  asking: 3,
  by: "rosa",
  at: AT,
  day: "2026-10-12",
  until: AT,
  reason: "We move",
  key: "K",
  signature: "S",
};
const LACKS = {
  complete: ["sources_unlocked", "waiting_files", "earlier_parts", "held_copies", "own_ties"],
  reduced: ["sources"],
};
const lastAs = (stands: string, more: object = {}) => ({
  signed: SIGNED,
  accepted: true,
  beginsBy: "2026-10-11T07:00:00.000Z",
  export: null,
  withdrawn: null,
  stands,
  ...more,
});
/** Your team for an administrator, by the last complete copy asked for, and what they have typed. */
const asksCopy = (
  last: object | null,
  { memory = {}, keys = [KEY] as readonly object[], team: slug = "harbor-watch" as string | null, next = 4 } = {},
) =>
  drawn(teamSettings, {
    me: ADMINISTRATOR,
    memory,
    readings: {
      complete: yes({ last, next, team: slug, days: { first: "2026-10-06", last: "2026-10-14" }, lacks: LACKS }),
      keys: yes(keys),
    },
  });

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
test("before an administrator signs for a complete copy they read what it leaves out, and the whole text once it can be signed", () => {
  const signs = OPS.askForCompleteCopy.name;
  const typed = (draftedDay: string, draftedReason: string) =>
    asksCopy(null, { memory: { draftedDay, draftedReason } });
  const ready = typed("2026-10-12", "We move");
  assert.equal(ready.acts.filter((name) => name === signs).length, 1);
  for (const key of [
    "export.sources_unlocked",
    "export.waiting_files",
    "export.earlier_parts",
    "export.held_copies",
    "export.own_ties",
  ])
    assert.ok(
      ready.keys.some((one) => one.endsWith(key)),
      key,
    );
  for (const key of ["signature-says", "signature-not", "begins-next"])
    assert.equal(ready.says(`screen.team.copy-${key}`), 1, key);
  assert.ok(ready.text.includes("asking 4") && ready.text.includes("passphrases by 2026-10-12"));
  for (const [day, reason] of [
    ["", "We move"],
    ["2026-10-12", " "],
    ["2026-10-05", "We move"],
    ["2026-10-15", "We move"],
  ] as const) {
    const { says, text } = typed(day, reason);
    assert.ok(says("screen.team.copy-text-waits") === 1 && !text.includes("asking 4"), `${day} ${reason}`);
  }
  // Without a key that would be accepted, or a name to sign for, there is nothing to press.
  const waits = { ...KEY, accepted: false, why: "key_pending" };
  const unkeyed = asksCopy(null, { keys: [waits] });
  assert.ok(unkeyed.says("screen.team.copy-key-none") === 1 && !unkeyed.acts.includes(signs));
  assert.ok(!asksCopy(null, { team: null }).acts.includes(signs));
});

test("each complete copy asked for is an act of its own, so that another can be signed for after one", () => {
  const act = (next: number) => offered(asksCopy(null, { next }).view, OPS.askForCompleteCopy)?.key;
  assert.notEqual(act(4), act(5));
});

test("white space that can't be told from a plain space is signed as one, as the text shown has it", () => {
  const memory = { draftedDay: "2026-10-12", draftedReason: "We\tmove\nsoon" };
  const act = offered(asksCopy(null, { memory, keys: [{ ...KEY, key: DEVICE_KEY }] }).view, OPS.askForCompleteCopy);
  const typed = (name: string) => (name.includes("day") ? memory.draftedDay : memory.draftedReason);
  assert.deepEqual(act?.args({ typed, file: () => null }), {
    asking: 4,
    day: "2026-10-12",
    reason: "We move\nsoon",
    signature: "",
  });
});

test("an administrator whose browser keeps a key can sign with the file of another that is approved", () => {
  const kept = { is: "read", held: { key: { ...KEY }, file: null } };
  const file = (keys: readonly object[]) =>
    asksCopy(null, { memory: { kept }, keys }).says("screen.team.copy-key-file");
  assert.equal(file([KEY]), 0);
  assert.equal(file([KEY, { ...KEY, key: "BBBBkey" }]), 1);
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("the last complete copy asked for says how it stands, and is withdrawn only while it waits or is being taken", () => {
  const withdrawn = { at: AT, by: "bo", reason: "The wrong day" };
  for (const [stands, open, another] of [
    ["waits", true, true],
    ["begun", true, false],
    ["completed", false, true],
    ["lapsed", false, true],
    ["ended", false, true],
    ["elsewhere", false, true],
    ["withdrawn", false, true],
  ] as const) {
    const { keys, acts, text } = asksCopy(lastAs(stands, stands === "withdrawn" ? { withdrawn } : {}));
    assert.ok(
      keys.some((key) => key.endsWith(`export.${stands}`)),
      stands,
    );
    assert.ok(text.includes("rosa") && text.includes("2026-10-12"), stands);
    assert.equal(acts.includes(OPS.withdrawCompleteCopy.name), open, stands);
    assert.equal(acts.includes(OPS.askForCompleteCopy.name), another, stands);
    assert.equal(text.includes("The wrong day"), stands === "withdrawn");
  }
  assert.equal(asksCopy(lastAs("waits")).says("screen.team.copy-gives-way"), 1);
  assert.equal(asksCopy(lastAs("waits", { accepted: false })).says("screen.team.copy-unaccepted"), 1);
});

// canon:pg8wrt — Every full export is recorded and every administrator is told
test("the list of copies says who signed for a complete one, and who withdrew it", () => {
  const counts = { rows: 1, markers: 0, files: 1, sourcePages: 0, lastAt: null };
  const entry = {
    export: "EXPT-1",
    began: AT,
    ends: AT,
    by: "operator",
    reason: "Moving",
    taken: counts,
    rendered: [],
  };
  const listed = (more: object) =>
    drawn(teamSettings, {
      me: ADMINISTRATOR,
      readings: { copies: yes({ entries: [{ ...entry, completed: null, ...more }], after: null }) },
    });
  const withdrawn = { at: AT, by: "bo", reason: "The wrong day" };
  const complete = listed({ kind: "complete", signed: SIGNED, withdrawn });
  assert.ok(complete.says("screen.team.copy-signed-by") === 1 && complete.text.includes("rosa"));
  assert.ok(complete.says("screen.team.copy-withdrawn-by") === 1 && complete.text.includes("The wrong day"));
  const reduced = listed({ kind: "reduced", signed: null, withdrawn: null });
  assert.equal(reduced.says("screen.team.copy-signed-by") + reduced.says("screen.team.copy-withdrawn-by"), 0);
});

/** Your team as it stands for a member, by what is asked of them and the copies put back. */
const partOf = (choices: readonly object[], copies: readonly object[], more: Given = {}) =>
  drawn(teamSettings, { readings: { choices: yes(choices), parts: yes({ copies }) }, ...more });
const LATER = "2026-10-12T06:59:59.999Z";
const PUT_BACK = { copy: "EXPT-1", kind: "complete", taken: AT, putBack: AT, kept: true, opened: null };

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("whoever is asked for a passphrase chooses it on Your team, administrator or not, and may choose again", () => {
  const asked = { copy: "EXPT-2", until: LATER, chosen: null };
  for (const me of [MEMBER, ADMINISTRATOR]) {
    const { acts, says } = partOf([asked], [], { me });
    assert.equal(acts.filter((name) => name === OPS.lockMyPart.name).length, 1);
    for (const key of ["passphrase", "passphrase-again", "locks", "lost", "stays", "seconds"])
      assert.equal(says(`screen.team.part-${key}`), 1, key);
    assert.equal(says("screen.team.part-chosen"), 0);
    const again = partOf([{ ...asked, chosen: AT }], [], { me });
    assert.ok(again.says("screen.team.part-chosen") === 1 && again.acts.includes(OPS.lockMyPart.name));
    assert.equal(partOf([], [], { me }).says("screen.team.part"), 0);
  }
  // From that instant on nobody chooses any more, though the copy is told of until its parts are made.
  for (const chosen of [null, AT]) {
    const { acts, says } = partOf([{ ...asked, until: AT, chosen }], []);
    assert.ok(says("screen.team.part-choosing-over") === 1 && !acts.includes(OPS.lockMyPart.name));
    assert.equal(says("screen.team.part-choose-by") + says("screen.team.part-chosen-again"), 0);
  }
  // Something in their queue led here, and there is nothing left to do.
  assert.equal(partOf([], [], { subject: "EXPT-2" }).says("screen.team.part-none"), 1);
});

test("a passphrase typed twice is the same however its characters are composed", () => {
  const act = offered(partOf([{ copy: "EXPT-2", until: LATER, chosen: null }], []).view, OPS.lockMyPart);
  const twice = (again: string) => ({
    typed: (name: string) => (name.includes("again") ? again : "caf\u00e9 on the harbor"),
  });
  assert.deepEqual(act?.args(twice("cafe\u0301 on the harbor")), { copy: "EXPT-2", lock: "" });
  assert.deepEqual(act?.args(twice("cafe on the harbor")), { missing: "screen.account.passphrases-differ" });
});

// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
test("a part kept here is opened on Your team until all of it is, and what couldn't be read of it is told", () => {
  const opens = (copy: object, came?: object) =>
    partOf([], [{ ...PUT_BACK, ...copy }], came && { memory: { came: { "EXPT-1": came } } });
  const closed = opens({});
  assert.ok(closed.acts.includes(OPS.openMyPart.name) && closed.says("screen.team.part-sources") === 1);
  assert.equal(closed.says("screen.team.part-unopened-why"), 1);
  for (const unread of [opens({ unread: 3 }), opens({}, { opened: null, unread: 3, times: 1 })])
    assert.ok(unread.says("screen.team.part-unread") === 1 && unread.acts.includes(OPS.openMyPart.name));
  const act = (came?: object) => offered(opens({}, came).view, OPS.openMyPart)?.key;
  assert.notEqual(act(), act({ opened: null, unread: 3, times: 1 }), "it can be pressed again");
  const opened = opens({ opened: AT }, { opened: AT, unread: 0, times: 1 });
  assert.ok(opened.says("screen.team.part-opened") === 1 && opened.says("screen.team.part-sources-answer") === 1);
  assert.ok(!opened.acts.includes(OPS.openMyPart.name));
  for (const nothing of [opens({ opened: AT }), opens({ kept: false }), opens({ kind: "reduced", kept: false })])
    assert.equal(nothing.says("screen.team.part"), 0);
});
