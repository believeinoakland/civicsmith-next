// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import * as gathering from "@civicsmith/intake-gathering";
import * as inbox from "@civicsmith/intake-inbox";
import * as memberSignIns from "@civicsmith/intake-member-sign-ins";
import * as sources from "@civicsmith/intake-sources";
import * as authority from "@civicsmith/kernel-authority";
import * as credentials from "@civicsmith/kernel-credentials";
import * as instance from "@civicsmith/kernel-instance";
import * as aiAccounts from "@civicsmith/slice-ai-accounts";
import * as aiCatalog from "@civicsmith/slice-ai-catalog";
import * as publicRead from "@civicsmith/slice-public-read";
import * as entities from "@civicsmith/substrate-entities";
import * as organisations from "@civicsmith/substrate-organisations";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { doorbell } from "../src/doorbell.ts";
import { front } from "../src/front.ts";
import { give } from "../src/give.ts";
import { join } from "../src/join.ts";
import { deviceLanguages } from "../src/languages.ts";
import { OPS } from "../src/ops.ts";
import { wayTo } from "../src/parts.ts";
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
  readonly remember?: (some: object) => void;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers; and all it is made of, as text. */
function drawn<R, M>(screen: Screen<R, M>, { me, secret, memory, readings = {}, remember = () => {} }: Given = {}) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: secret ?? null },
    beside: null,
    me: me ?? null,
    readings,
    memory: { ...screen.memory, ...memory },
    remember,
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
  } as unknown as ScreenView<R, M>);
  return { view, keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view) };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...gathering,
    ...inbox,
    ...memberSignIns,
    ...sources,
    ...authority,
    ...credentials,
    ...instance,
    ...aiAccounts,
    ...aiCatalog,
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
  const founding = drawn(setup, { me: FOUNDER, readings: { identity: UNREAD, roster: UNREAD } }).keys;
  assert.ok(founding.includes("screen.shell.could-not-read"));
  assert.ok(!founding.some((key) => key === "screen.setup.team-none" || key === "screen.setup.team-unnamed"));
  assert.ok(!founding.includes("screen.setup.second-says"));
});

const LISTED = {
  case: "c",
  title: "T",
  newest: 1,
  publishedAt: "2026-12-24T00:00:00.000Z",
  standing: { withdrawn: false, deletedBy: null, stamps: [] as readonly unknown[] },
  firstReliedOn: null as unknown,
  laterMissing: null as unknown,
};

// canon:krb8v7 — A published case is revised only as a new edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
test("the front page says beside a case that something later may be missing, and that a document in it was destroyed", () => {
  const text = (one: object) =>
    drawn(front, { readings: { team: UNREAD, cases: yes({ cases: [{ ...LISTED, ...one }] }) } }).text;
  const later = { laterMissing: { numbers: "to_compare", since: "2026-12-24T00:00:00.000Z" } };
  const destroyed = { standing: { ...LISTED.standing, stamps: [{ is: "document_deleted" }] } };
  assert.ok(text(later).includes("to_compare") && !text({}).includes("to_compare"));
  assert.ok(text(destroyed).includes("document_deleted") && !text({}).includes("document_deleted"));
});

// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
test("a published case says its first finding as the list gives it, or that an order withholds it", () => {
  const listed = (firstReliedOn: unknown) => {
    return drawn(front, { readings: { team: UNREAD, cases: yes({ cases: [{ ...LISTED, firstReliedOn }] }) } });
  };
  assert.ok(listed("The bridge was not inspected.").text.includes("The bridge was not inspected."));
  assert.notDeepEqual(listed({ withheld: "o" }).keys, listed(null).keys);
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
test("an invitation that can't be used shows its refusal and the way in for whoever joined, and nothing to fill in", () => {
  const { keys, acts } = drawn(join, { secret: "s", readings: { offer: UNREAD } });
  assert.deepEqual(acts, []);
  assert.ok(!keys.some((key) => key.startsWith("screen.join.offers")));
  assert.ok(keys.includes("screen.entry.to-sign-in"));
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
// canon:er5np5 — The founder chooses how members reach the assistant
test("the founder chooses how members reach the assistant, and nothing is asked about AI once it is kept away", () => {
  const kept = (on: boolean) =>
    drawn(setup, {
      me: FOUNDER,
      memory: { assistant: "team" },
      readings: {
        kept: yes({ on, by: "ana", at: "2026-12-24T00:00:00.000Z", reason: "Ours" }),
        ai: yes({ assistantChosen: null }),
      },
    });
  assert.ok(kept(false).acts.includes(OPS.chooseAssistant.name));
  assert.ok(!kept(true).keys.includes("screen.setup.assistant-use"));
});

// canon:f02fb3 — Set up your team's Civicsmith
test("a line that sends a member to a screen of the team's work leads there", () => {
  const { text } = drawn(setup, { me: FOUNDER, readings: { left: yes({ left: 3 }) } });
  for (const address of ["/app/security", "/app/settings", "/app/account", "/app/places"])
    assert.ok(text.includes(address), address);
  assert.ok(drawn(forgot, { me: MEMBER }).text.includes("/app/account"));
  assert.ok(drawn(doorbell, { me: MEMBER }).text.includes("/app/add"));
});

// canon:f02fb3 — Set up your team's Civicsmith
test("setup sends nobody to a screen that doesn't stand, and leads to one that does", () => {
  const assistant = (on: boolean) =>
    drawn(setup, {
      me: FOUNDER,
      readings: {
        kept: yes({ on, by: "ana", at: "2026-12-24T00:00:00.000Z", reason: "Ours" }),
        ai: yes({ assistantChosen: { reach: "team", by: "ana", at: "2026-12-24T00:00:00.000Z" } }),
      },
    });
  for (const [{ keys, text }, line, screen] of [
    [assistant(false), "screen.setup.assistant-connect", "providers"],
    [assistant(false), "screen.setup.assistant-no-means", "providers"],
    [assistant(true), "screen.setup.kept-away-undo", "providers"],
  ] as const) {
    const way = wayTo(screen);
    assert.equal(keys.includes(line), way !== null, line);
    assert.equal(keys.includes(`${line}-until`), way === null, line);
    assert.ok(way === null || text.includes(JSON.stringify(way)), line);
  }
});

// canon:avy77b — The founder names the team, verifies its website if it has one, and chooses its places and languages
test("a team that has claimed a website and wants to stay unnamed can take it back", () => {
  const settings = { shown: { team: "team_unrecorded", logo: null }, origin: null, domain: { host: "a.example" } };
  const { acts } = drawn(setup, {
    me: FOUNDER,
    memory: { website: "no" },
    readings: { identity: yes(settings) },
  });
  assert.ok(acts.includes(OPS.claimDomain.name));
});

// canon:r78066 — An invitation is a one-time link, sent by the administrator's own channel
test("a link that is shown once leads to the team's Civicsmith, whether or not its address could be read", (t) => {
  Object.defineProperty(globalThis, "location", { value: { origin: "https://team.example" }, configurable: true });
  t.after(() => Reflect.deleteProperty(globalThis, "location"));
  const { text } = drawn(setup, { me: FOUNDER, memory: { member: "s" }, readings: { identity: UNREAD } });
  assert.ok(text.includes("https://team.example/join#s"));
});

// canon:xf97b8 — Choose your language
test("the language to begin with is the device's own, with its script where only a country tells it", (t) => {
  const own = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  t.after(() => own !== undefined && Object.defineProperty(globalThis, "navigator", own));
  Object.defineProperty(globalThis, "navigator", { value: { languages: ["zh-TW", "es-MX"] }, configurable: true });
  assert.deepEqual(deviceLanguages(), ["zh-Hant", "es"]);
});

// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
test("a copy is shown to nobody once its member's session ended, and one refused can be begun again", () => {
  const copy = {
    offered: { address: "https://a.example/", title: null, name: "a", copy: "file", takenAt: "", bytes: 1, left: [] },
    address: { address: "https://a.example/", unprotected: false },
    bytes: new Uint8Array(1),
  };
  const shown = { at: "received", copy };
  const nobody = drawn(give, { memory: { shown } });
  assert.deepEqual(nobody.acts, [OPS.signIn.name]);
  assert.ok(!nobody.keys.includes("screen.give.from"));
  const stated = {
    name: "a",
    as: "nobody",
    letter: "B",
    evidence: "document",
    classification: "fact",
    criticality: "supporting",
  };
  const work = { ticket: "t", upload: { id: "u", parts: 0, stated }, tried: true, filed: null };
  const { acts, keys } = drawn(give, { me: MEMBER, memory: { shown, work } });
  assert.ok(acts.includes(OPS.beginOwnBrowserFetch.name));
  // What the upload holds is no longer a field that would change nothing.
  assert.ok(!keys.includes("screen.give.letter-help"));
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

/** What an act was offered with, by its op, and by its label where the op alone doesn't tell it. */
type Offered = {
  readonly label?: string;
  readonly args: (given: object) => object;
  readonly first: (args: object, given: object, send: (op: object, args: object) => Promise<object>) => Promise<object>;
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

const AT = "2026-12-24T00:00:00.000Z";
const SPOKEN = { by: "rosa", at: AT };
const SEEDED = { rule: { profile: "oak", entry: "clerk" }, machineWritten: true, at: AT };
/** An office in each of the four states it can be in. */
const STANDS = {
  seeded: { office: "ENT-1", seeded: SEEDED, latest: null, readAs: null },
  named: { office: "ENT-2", seeded: null, latest: null, readAs: null },
  confirmed: { office: "ENT-3", seeded: null, latest: { ...SPOKEN, correctedTo: null }, readAs: null },
  corrected: { office: "ENT-4", seeded: null, latest: { ...SPOKEN, correctedTo: "ENT-1" }, readAs: "ENT-1" },
};

// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
test("confirming the list confirms the offices shown that wait for it, and none that is really another or unread", () => {
  const list = (stands: Reading<never>) => {
    const items = Object.values(STANDS).map(({ office }) => ({ id: office, label: office }));
    const readings = { offices: yes({ given: { items, next: "p2" }, each: [stands] }) };
    const { view, keys } = drawn(setup, { me: FOUNDER, readings });
    return { keys, confirm: offered(view, OPS.confirmOffices, "screen.setup.offices-confirm") };
  };
  const { keys, confirm } = list(yes({ given: Object.values(STANDS), each: [] }));
  assert.deepEqual(confirm?.args({}), { offices: ["ENT-1", "ENT-2"] });
  assert.ok(keys.includes("screen.setup.offices-confirm-more"));
  assert.equal(list(UNREAD).confirm, null);
});

// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
test("the officials are done only once every office held is spoken for, on whatever page it stands", () => {
  const page = (stand: { readonly office: string }, ...after: readonly Reading<never>[]) =>
    yes({ given: { items: [{ id: stand.office }], next: null }, each: [yes([stand]), ...after] });
  const parts = (through: Reading<never>) =>
    drawn(setup, { me: FOUNDER, readings: { through } }).keys.filter((key) => key === "screen.shell.part-done").length;
  const done = (through: Reading<never>) => parts(through) > parts(UNREAD);
  assert.ok(done(page(STANDS.confirmed, page(STANDS.corrected))));
  assert.ok(!done(page(STANDS.confirmed, page(STANDS.named))));
  assert.ok(!done(page(STANDS.confirmed, UNREAD)));
});

// canon:f02fb3 — Set up your team's Civicsmith
test("one press adds an office and confirms it, and where only confirming is left the same press sends nothing else", async () => {
  const pressed = async (pending: object | null) => {
    const sent: unknown[] = [];
    const remembered: unknown[] = [];
    const { view } = drawn(setup, {
      me: FOUNDER,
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
