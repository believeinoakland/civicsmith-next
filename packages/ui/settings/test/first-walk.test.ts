// What the first walk through these screens found untold or told wrongly, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { account } from "../src/account.ts";
import { bias } from "../src/bias.ts";
import { begun, editing } from "../src/bias-writing.ts";
import { identity } from "../src/identity.ts";
import { languageChoices } from "../src/languages.ts";
import { members } from "../src/members.ts";
import { OPS } from "../src/ops.ts";
import { places } from "../src/places.ts";
import { recoveryCodes } from "../src/recovery.ts";
import { security } from "../src/security.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const ADMINISTRATOR = { ...MEMBER, member: "rosa", administrator: true };
const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const each = (given: unknown, ...all: readonly unknown[]) => yes({ given, each: all.map(yes) });
const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null }) as Reading<never>;
const WAITING: Reading<never> = { is: "waiting" };

type Options = {
  readonly label?: string;
  readonly does?: (given: object) => void;
  readonly args?: (given: object) => unknown;
};
type Given = {
  readonly me?: object;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly subject?: string;
  readonly remember?: (some: object) => void;
};
/** A screen as it stands with what is given: how often it says a sentence, all it is made of as text, and what an act,
 *  by its op, or a button, by its label, was offered with. */
function drawn<R, M>(
  screen: Screen<R, M>,
  { me = MEMBER, memory, readings = {}, subject, remember = () => {} }: Given = {},
) {
  const view = screen.draw({
    address: { subject: subject ?? null, within: null, secret: null },
    beside: null,
    me,
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember,
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: true, left: null },
    team: null,
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const keys = keysIn(view) as readonly string[];
  const offered = (name: string): Options => {
    const all: Options[] = [];
    JSON.stringify(view, (_, part: { readonly op?: unknown; readonly options?: Options }) => {
      if (part?.options !== undefined && (part.op === name || part.options.label === name)) all.push(part.options);
      return part;
    });
    return all[0] ?? assert.fail(name);
  };
  return { says: (key: string) => keys.filter((one) => one === key).length, text: JSON.stringify(view), offered };
}

// ---- security ----

const HANDLING = {
  sends: ["counts"],
  neverSends: ["file-name"],
  subProcessors: "not-stated",
  ownServers: true,
  recipient: { code: "company", company: "A maker" },
  region: "not-stated",
  fileRetention: "not-stated",
  resultRetention: "not-stated",
  sharing: { value: "none", said: { page: "p", readOn: "2026-09-01", words: "Never." } },
};

// canon:pe24m0 — Security
test("a tool's address is taken as it is copied, and one that holds more than a server's name is told so", () => {
  const tool = {
    offered: "splunk-hec",
    company: "Splunk",
    product: "Splunk",
    generic: false,
    kinds: ["log"],
    settings: [
      { name: "host", required: true, shape: "text", fallback: "8088" },
      { name: "endpoint", required: false, shape: "text" },
    ],
    credentials: ["hec_token"],
    regions: [],
    maxBytes: null,
    handling: HANDLING,
    license: "own-deployment",
    sources: [],
    seen: "s",
  };
  const at = drawn(security, {
    me: ADMINISTRATOR,
    memory: { adding: true, offered: "splunk-hec" },
    readings: { catalog: yes({ readOn: "2026-09-01", offered: [tool], refused: [], heldBack: [] }) },
  });
  const added = (address: string, endpoint = "") =>
    at.offered(OPS.addSecurityTool.name).args?.({
      typed: (name: string) => (name.endsWith("host") ? address : name.endsWith("endpoint") ? endpoint : "a token"),
      ticked: () => [],
    }) as { readonly host?: string; readonly settings?: object; readonly missing?: string };
  for (const address of ["https://logs.example.org:8088/", " HTTPS://logs.example.org:8088", "logs.example.org:8088"])
    assert.equal(added(address).host, "logs.example.org:8088", address);
  for (const address of ["https://logs.example.org/services", "http://logs.example.org", "a@logs.example.org"])
    assert.equal(added(address).missing, "screen.security.server-alone", address);
  assert.deepEqual(added("logs.example.org", "https://in.example.org/").settings, { endpoint: "in.example.org" });
  // The one that collects the counts takes no port.
  const ported = added("logs.example.org", "https://in.example.org:443");
  assert.equal(ported.missing, "screen.security.server-name-alone");
});

// canon:pe24m0 — Security
test("a tool that receives the counts is said to be sent each hour's, and no day chosen is asked for", () => {
  const tool = {
    tool: "t",
    offered: "splunk-hec",
    kinds: ["log"],
    everyFile: false,
    region: null,
    host: "logs.example.org",
    addedBy: "rosa",
    added: AT,
    budgetSpent: false,
    usedThisMonth: 0,
    monthlyBudget: 900,
    tested: null,
    state: "on",
    handling: HANDLING,
  };
  const kept: object[] = [];
  const at = drawn(security, {
    me: ADMINISTRATOR,
    memory: { period: "dates" },
    readings: { tools: yes([tool]) },
    remember: (some) => kept.push(some),
  });
  assert.deepEqual([at.says("screen.security.each-hour"), at.says("screen.security.when-asked")], [1, 0]);
  at.offered("screen.security.show").does?.({ typed: () => "" });
  assert.deepEqual(kept, [{ dates: null, day: null, undated: true }]);
  assert.equal(
    drawn(security, { me: ADMINISTRATOR, memory: { period: "dates", undated: true } }).says(
      "screen.security.dates-needed",
    ),
    1,
  );
});

// ---- declared bias ----

// canon:67za9c — A project the viewer may not see answers as a project with no lens
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("whoever isn't in a project is told that they can see no lens of its own, whether or not it has one", () => {
  const lens = each({ lens: { inForce: false, pinsNotInForce: [] }, total: 0, next: null });
  const none = yes({ items: [], next: null });
  const as = (project: Reading<never>) => {
    const readings = { lens, project, sets: none, teamSets: none };
    const [one, sets] = [undefined, { view: "sets" }].map((memory) =>
      drawn(bias, { subject: "PROJ-1", readings, ...(memory !== undefined && { memory }) }),
    );
    return [
      one?.says("screen.bias.none-seen"),
      one?.says("screen.bias.none-project"),
      one?.says("screen.bias.none-says"),
      sets?.says("screen.bias.sets-none-seen"),
    ];
  };
  const placed = (position: string) => yes({ project: "PROJ-1", name: "Pier 7", position });
  assert.deepEqual(as(placed("joined")), [0, 1, 1, 0]);
  for (const outside of [placed("uninvited"), placed("invited"), refused("project_absent")])
    assert.deepEqual(as(outside), [1, 0, 0, 1]);
});

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("words found nowhere are said to stand in no document only where all of them were searched", () => {
  const says = (lane: object, allSearched: boolean) => {
    const statement = {
      id: "s1",
      kind: "scrutiny",
      effect: null,
      subject: "ENT-1",
      subjectName: "An office",
      text: "Read closely.",
      justification: "It reports on itself.",
      citations: [],
      overrides: null,
      locked: false,
      measure: null,
      drafted: { text: null, justification: null },
      from: null,
    };
    const set = begun(0, null, { statements: [statement as never] });
    const at = drawn(bias, {
      memory: { view: "sets", writing: { ...set, edit: { ...editing(set, 0), passagesFor: "a pier" } } },
      readings: {
        lens: each({ lens: { inForce: false, pinsNotInForce: [] }, total: 0, next: null }),
        passages: yes({ lanes: [{ lane: "passages", ...lane }], documents: [], tally: { allSearched }, unread: false }),
      },
    });
    return ["none", "none-found", "unsearched"].map((key) => at.says(`screen.bias.passages-${key}`));
  };
  const searched = { searched: true, of: "passages", hits: [], looked: "whole" };
  assert.deepEqual(says(searched, true), [1, 0, 0]);
  assert.deepEqual(says(searched, false), [0, 1, 0]);
  assert.deepEqual(says({ ...searched, looked: "bounded" }, true), [0, 1, 0]);
  assert.deepEqual(says({ searched: false, not: { why: "unreadable" } }, false), [0, 0, 1]);
});

// ---- who the team is ----

// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
test("a member reads who sees what the team says of itself by what the public page says, not by what was chosen", () => {
  const SAID = { kinds: ["community"], ownKind: null, focus: ["Rents"], purpose: null };
  const there = { kinds: ["neighborhood_or_community"], focus: ["Rents"], why: null };
  const at = (seenBy: string, account: object | null) => {
    const { says } = drawn(identity, {
      readings: { said: yes({ description: { ...SAID, seenBy } }), page: yes({ account }) },
    });
    return [says("instance.members"), says("instance.public"), says("screen.identity.public-now")];
  };
  assert.deepEqual(at("public", null), [1, 0, 0]);
  assert.deepEqual(at("public", there), [0, 1, 0]);
  assert.deepEqual(at("members", there), [0, 1, 0]);
  assert.deepEqual(at("members", { ...there, focus: ["Piers"] }), [1, 0, 1]);
});

// ---- members and their accounts ----

// canon:btggfk — Recovery codes
test("an administrator is told whether two of them hold recovery codes, and nobody else is", () => {
  const says = (me: object, two: boolean) => {
    const at = drawn(recoveryCodes, { me, readings: { left: yes({ left: 3 }), two: yes({ two }) } });
    return [at.says("screen.recovery.two-hold"), at.says("screen.recovery.two-hold-not")];
  };
  assert.deepEqual(
    [says(ADMINISTRATOR, true), says(ADMINISTRATOR, false), says(MEMBER, true)],
    [
      [1, 0],
      [0, 1],
      [0, 0],
    ],
  );
  const address = { subject: null, within: null, secret: null };
  assert.ok(!("two" in recoveryCodes.asks(address, recoveryCodes.memory, MEMBER as never, null, () => 0)));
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
const administered = (more: Given = {}) =>
  drawn(members, {
    me: ADMINISTRATOR,
    ...more,
    readings: {
      roster: each([inTeam("rosa", { administrator: true }), inTeam("ben", { administrator: true }), inTeam("ana")]),
      keys: yes([]),
      invitations: yes([]),
      ballots: yes([]),
      linksUsed: yes([]),
      ...more.readings,
    },
  });

// canon:z6c0h1 — Removing an administrator also means replacing the hosting credential
test("removing an administrator says, before the vote and once it is done, that the hosting account is still to be seen to", () => {
  assert.ok(administered({ subject: "ben" }).says("screen.members.removal-hosting"));
  assert.equal(administered({ subject: "ana" }).says("screen.members.removal-hosting"), 0);
  assert.equal(administered({ subject: "ana", memory: { removed: "ana" } }).says("screen.members.removed-hosting"), 1);
  // It stands in the member's own row and under the list. Ben administers again, so of Ben it is said no more.
  const among = (removed: string) => administered({ memory: { removed } }).says("screen.members.removed");
  assert.deepEqual([among("ana"), among("ben")], [2, 0]);
});

// canon:zypght — An administrator's unused invitation stops working once somebody else becomes an administrator
test("an administrator's invitation that stopped is not said to be withdrawn, and its open vote tells that the link is dead", () => {
  const invitation = {
    invitation: "i",
    cover: "the surveyor",
    through: "invitation",
    invitedBy: "rosa",
    capabilities: ["contribute"],
    administrator: true,
    madeAt: AT,
    expiresAt: AT,
    state: "withdrawn",
    member: null,
  };
  const ballot = {
    kind: "administrator_proposed",
    candidate: { cover: "the surveyor" },
    by: "rosa",
    at: AT,
    tally: { acted: ["rosa"], awaited: ["ben"], needed: 2, eligible: 2 },
  };
  const says = (administrator: boolean) => {
    const at = administered({
      readings: { invitations: yes([{ ...invitation, administrator }]), ballots: yes([ballot]) },
    });
    return ["invitation-stopped", "invitation-stopped-says", "link-dead"].map((key) =>
      at.says(`screen.members.${key}`),
    );
  };
  assert.deepEqual(
    [says(true), says(false)],
    [
      [1, 1, 1],
      [0, 0, 0],
    ],
  );
});

// canon:ttfbje — A member's ties are seen by that member and by administrators
test("a member's page shows an administrator their ties, with nothing to take back, and nobody else that there are any", () => {
  const tie = {
    id: "LIN-1",
    kind: "related_to",
    capacity: null,
    to: { entity: "ENT-1" },
    basis: { testimony: { author: "ana", statement: "My mother's brother." } },
    attribution: "team",
    by: "ana",
    at: AT,
    withdrawn: null,
  };
  const ties = each([tie], [{ id: "ENT-1", label: "Tobias Fenn", kind: "person" }]);
  const at = administered({ subject: "ana", readings: { ties } });
  assert.ok(at.text.includes("Tobias Fenn") && at.text.includes("My mother's brother."));
  assert.equal(at.says("screen.members.tie-as-team"), 1);
  assert.ok(!at.text.includes(OPS.withdrawLine.name));
  assert.equal(administered({ subject: "ana", readings: { ties: each([]) } }).says("screen.members.ties-none"), 1);
  const other = drawn(members, { subject: "ana", readings: { facts: yes(MEMBER), ties } });
  assert.ok(!other.says("screen.members.ties") && !other.text.includes("Tobias Fenn"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a handle that no member has is said to be nobody's, and not to be unread", () => {
  const at = (code: string) => {
    const { says } = drawn(members, { subject: "nobody", readings: { facts: refused(code) } });
    return [says("screen.members.unknown") > 0, says("screen.shell.could-not-read") > 0];
  };
  assert.deepEqual(
    [at("member_absent"), at("failed")],
    [
      [true, false],
      [false, true],
    ],
  );
});

// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
test("a phone somebody is signed in on is told from a computer", () => {
  const signIn = { computer: "own", since: AT, used: AT };
  const all = [
    { ...signIn, session: "a", device: "computer", here: true },
    { ...signIn, session: "b", device: "phone", here: false },
    { ...signIn, session: "c", device: null, here: false },
  ];
  const { says } = drawn(account, { readings: { signIns: yes(all) } });
  assert.deepEqual([says("credentials.computer"), says("credentials.phone"), says("credentials.own")], [1, 1, 3]);
});

// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
test("no two languages to choose from have one name, and whoever reads by another tag keeps it", () => {
  for (const now of ["en", "tl", "fil"]) {
    const tags = languageChoices([], now).map(({ value }) => value);
    assert.equal(tags.filter((tag) => tag === "tl" || tag === "fil").length, 1, now);
    assert.ok(tags.includes(now));
  }
});

// ---- the offices ----

// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
test("whoever began to hold an office, with no end stated, is named with since when, and is not told to hold it", () => {
  const line = (id: string, from: string, since: unknown) => ({
    id,
    from: { entity: from },
    valid: { valid: { from: since, to: null, precision: "day" } },
  });
  const held = (...begun: readonly object[]) => {
    const office = { id: "ENT-9", label: "Harbor Master", kind: "office" };
    const stand = { office: "ENT-9", seeded: null, latest: null, readAs: null };
    const labels = [
      { id: "ENT-1", label: "Tobias Fenn", kind: "person" },
      { id: "ENT-2", label: "Ada Moss", kind: "person" },
    ];
    const holding = { holder: null, undetermined: "end_unstated", begun, lines: [], removed: [] };
    return drawn(places, {
      memory: { asked: { office: "ENT-9", day: "2026-10-04", zone: "UTC" } },
      readings: {
        offices: yes({ given: { items: [office], next: null }, each: [yes({ given: [stand], each: [] })] }),
        holding: yes({ given: holding, each: [yes(labels)] }),
      },
    });
  };
  const one = held(line("LIN-1", "ENT-1", "2024-04-01"));
  assert.ok(one.text.includes("Tobias Fenn") && one.text.includes('"2024-04-01"'));
  assert.deepEqual(
    ["recorded-holder", "since", "holder-end-untold"].map((key) => one.says(`screen.subject.${key}`)),
    [1, 1, 1],
  );
  assert.equal(one.says("screen.places.held-by"), 0);
  // One began about a month, the other by an event whose day isn't known.
  const two = held(line("LIN-1", "ENT-1", "2024-04~"), line("LIN-2", "ENT-2", { event: "EVT-1", at: null }));
  assert.ok(two.text.includes("Ada Moss") && two.text.includes('"2024-04"'));
  assert.deepEqual(
    ["since", "date-about", "holders-end-untold"].map((key) => two.says(`screen.subject.${key}`)),
    [1, 1, 1],
  );
});
