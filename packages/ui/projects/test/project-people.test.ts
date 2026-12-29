// What Project says and offers of who takes part in a project and of its life, drawn from given readings. They need no
// browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { project } from "../src/project.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
const page = (items: readonly object[]) => ({ items, next: null, withheld: false, sourceWithheld: false });
const beside = (given: object, each: readonly unknown[] = []) => yes({ given, each: each.map(yes) });
const words = (said: string) => ({ act: `a-${said}`, drafted: null, words: said, gone: null });
const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });
const standing = (position: string, sight = "hidden") =>
  yes({ project: PROJECT, name: "The sewer fund", position, administrator: false, sight, active: true });
const work = (life: object = { is: "open" }, more: object = {}) =>
  yes({
    objective: null,
    condition: null,
    progress: { state: "cannot_be_computed", why: "no_objective", needs: [], at: AT },
    stage: {
      ...{ stage: "forming", atLeast: null, life, withheld: false },
      stages: [{ stage: "forming", reached: true, earnedBy: null, since: null, needs: null }],
    },
    questions: { open: 1, concluded: 1, deferred: 0, dismissed: 0, left: 0 },
    last: { objective: null, condition: null, bar: null },
    work: { open: true, awaited: false, fetches: false, quietSince: null, withheld: false },
    changedSinceClosed: false,
    watched: null,
    begunFrom: null,
    withheld: false,
    ...more,
  });
const who = (all: readonly (readonly [member: string, owner: boolean])[], active = true) =>
  beside(
    all.map(([member, owner]) => ({ member, owner, joined: true, leaving: null, ownership: null })),
    all.filter(([, owner]) => owner).map(([member]) => ({ member, active })),
  );
type Given = { position?: string; sight?: string; memory?: object; me?: object };
const shown = (
  readings: Readonly<Record<string, Reading<never>>>,
  { position = "joined", sight = "hidden", ...given }: Given = {},
) =>
  drawn(project, {
    subject: PROJECT,
    readings: { standing: standing(position, sight), work: work(), ...readings },
    ...given,
  });
const ADMIN = { ...MEMBER, member: "root", administrator: true };
const outside = { work: refused("not_a_participant") };

// ---- whoever takes no part ----

// canon:a1sssq — An invited member sees the skeleton; a joined one works
test("an invited member may join, and see what it works on, and is offered nothing else", () => {
  const { acts, says } = shown({ work: refused("not_joined") }, { position: "invited" });
  assert.deepEqual(acts, ["join_project"]);
  assert.ok(says("screen.project.skeleton-show"));
});

// canon:cecz6q — A member may ask to join a discoverable project
test("a listed project can be asked to be joined, and while a request waits it can only be withdrawn", () => {
  const listed = { position: "uninvited", sight: "discoverable" };
  assert.deepEqual(shown({ ...outside, requests: yes([]) }, listed).acts, ["request_to_join"]);
  const open = { member: "ana", comment: null, words: null, at: AT, state: "open", answeredBy: null };
  const waiting = shown({ ...outside, requests: yes([{ ...open, answerComment: null, answerWords: null }]) }, listed);
  assert.deepEqual(waiting.acts, ["withdraw_request"]);
});

const set = {
  kind: "sight_set",
  sight: "discoverable",
  by: "dev",
  at: AT,
  reason: "So tenants can join.",
  words: "w1",
};

// canon:d75pvm — Administrators see a project's sight setting and cannot change it
// canon:ekw4sp — An owner grants or declines a request; administrators answer none
test("an administrator who takes no part sees who can find it and who asks to join, and is offered no act in it", () => {
  const asks = { member: "kai", comment: "I live there.", words: "w2", at: AT, state: "open", answeredBy: null };
  const readings = {
    who: who([["dev", true]]),
    history: yes([set]),
    requests: yes([{ ...asks, answerComment: null, answerWords: null }]),
  };
  const { acts, says } = shown(
    { ...outside, ...readings },
    { position: "uninvited", sight: "discoverable", me: ADMIN },
  );
  assert.ok(says("screen.project.sight-listed") && says("screen.projects.asks-to-join"));
  assert.deepEqual(acts, ["request_to_join"]);
  // The same where the whole project is theirs to read.
  const whole = shown(readings, { position: "uninvited", sight: "discoverable", me: ADMIN });
  assert.ok(whole.says("screen.project.sight-listed"));
  assert.deepEqual(whole.acts, ["request_to_join"]);
  const chosen = { selected: { record: "INFO-1" }, by: "dev", at: AT, gone: false };
  const picked = (position: string) => shown({ selection: beside(page([chosen])) }, { position, me: ADMIN }).acts;
  assert.ok(picked("joined").includes("change_selection") && !picked("uninvited").includes("change_selection"));
});

// canon:vabm8t — The rescue needs every owner inactive, never just one
test("a project is taken on by an administrator once none of its owners is active, and not while one is unknown", () => {
  const owners = [["dev", true]] as const;
  const seen = (all: Reading<never>) => shown({ ...outside, who: all }, { position: "uninvited", me: ADMIN });
  const dead = seen(who(owners, false));
  assert.ok(dead.says("screen.projects.no-owner") && dead.acts.includes("rescue_project"));
  assert.ok(!seen(who(owners)).acts.includes("rescue_project"));
  const unread = seen(beside([{ member: "dev", owner: true, joined: true, leaving: null, ownership: null }]));
  assert.ok(!unread.says("screen.projects.no-owner"));
  // To its own members it is said, and offered to none who doesn't administer.
  const inside = shown({ who: who(owners, false) });
  assert.ok(inside.says("screen.projects.no-owner") && !inside.acts.includes("rescue_project"));
});

// ---- its members ----

const three = who([
  ["ana", false],
  ["ben", false],
  ["dev", true],
]);

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
test("before a member goes it is said what they hold in confidence, which stops nobody, read or not", () => {
  const before = shown({ who: three }, { position: "owner" });
  assert.ok(!before.acts.includes("remove_participant") && before.says("screen.project.remove-weigh"));
  const left = { onlyOwner: false, accounts: 1, behind: [], confidential: 3 };
  const weighed = shown({ who: three, ifGone: yes(left) }, { position: "owner", memory: { leaving: "ben" } });
  assert.ok(weighed.says("screen.project.leaving-confidential") && weighed.acts.includes("remove_participant"));
  // Only their own is listed to them, each with the way to where it is handed on.
  const ofAnas = {
    confided: beside({ items: [{ document: "INFO-7", limitedTo: ["PROJ-1"] }], next: null }),
    ifGone: yes(left),
    who: three,
  };
  const listsThem = (leaving: string) =>
    shown(ofAnas, { position: "owner", memory: { leaving } }).says("screen.project.leaving-confidential-yours");
  assert.deepEqual([listsThem("ana"), listsThem("ben")], [true, false]);
  const untold = shown({ who: three, ifGone: yes({ ...left, confidential: null }) }, { memory: { leaving: "ana" } });
  assert.ok(untold.says("screen.project.leaving-confidential-untold") && untold.acts.includes("ask_to_leave"));
  assert.ok(!untold.says("screen.project.leaving-no-confidential"));
  const unread = shown({ who: three, ifGone: refused("member_not_joined") }, { memory: { leaving: "ana" } });
  assert.ok(unread.acts.includes("ask_to_leave"));
});

// canon:vykhy2 — The last owner may not leave
test("an owner who stands down is first told that they leave, and what is left; one only invited has nothing to leave", () => {
  const own = who([["ana", true]]);
  const before = shown({ who: own }, { position: "owner" });
  assert.ok(before.says("screen.project.stand-down-weigh") && !before.acts.includes("leave_as_owner"));
  const left = yes({ onlyOwner: true, accounts: 0, behind: [], confidential: 2 });
  const weighed = shown({ who: own, ifGone: left }, { position: "owner", memory: { leaving: "ana" } });
  assert.ok(weighed.acts.includes("leave_as_owner") && weighed.says("screen.project.leaving-confidential"));
  assert.ok(weighed.says("screen.project.stand-down-leaves"));
  const invited = beside([{ member: "root", owner: false, joined: false, leaving: null, ownership: null }]);
  assert.ok(!shown({ who: invited }, { position: "invited", me: ADMIN }).says("screen.project.leave-weigh"));
});

// canon:1yhsmv — Removing ownership leaves the person a participant
test("an owner may begin the vote to stop being one and stay, told apart from standing down, unless nobody else is one", () => {
  const seen = (owners: readonly string[]) =>
    shown({ who: who(owners.map((one) => [one, true] as const)) }, { position: "owner" });
  const [two, alone] = [seen([MEMBER.member, "dev"]), seen([MEMBER.member])];
  for (const word of ["stop-owning", "stop-owning-says"] as const)
    assert.deepEqual(
      [two, alone].map(({ says }) => says(`screen.project.${word}`)),
      [true, false],
      word,
    );
  assert.ok(two.says("screen.project.stand-down-weigh") && alone.says("screen.project.stand-down-weigh"));
  assert.ok(!alone.acts.includes("vote_owner_removal"));
});

// canon:r8gy5z — Only an owner removes a participant
test("a member who owns nothing is offered nothing about another", () => {
  const { acts } = shown({ who: three });
  for (const op of ["agree_owner", "vote_owner_removal", "remove_participant", "invite_to_project"])
    assert.ok(!acts.includes(op), op);
});

// canon:pe4434 — A later owner needs the agreement of every existing owner
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
test("a change of owners that waits says who acted and who is awaited, and is offered to them alone", () => {
  const seen = (acted: readonly string[], awaited: readonly string[], owner = false) => {
    const ownership = { by: "dev", at: AT, tally: { acted, awaited, needed: 2, eligible: 2 } };
    const asked = { member: owner ? MEMBER.member : "ben", owner, joined: true, leaving: null, ownership };
    return shown({ who: beside([asked]) }, { position: "owner" });
  };
  const mine = seen(["dev"], [MEMBER.member]);
  assert.ok(mine.says("screen.project.owner-proposed") && mine.says("screen.project.owner-awaits"));
  assert.ok(mine.acts.includes("agree_owner"));
  assert.ok(!seen([MEMBER.member], ["dev"]).acts.includes("agree_owner"));
  assert.ok(seen(["dev", MEMBER.member], [MEMBER.member]).says("screen.project.owner-again"));
  // Of an addition it isn't said that reasons were given.
  assert.ok(!mine.says("screen.project.owner-why"));
});

// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
test("an owner whose removal is voted on votes too, and sees the reason given, or that it was removed for good", () => {
  const seen = (reason: string | null) => {
    const tally = { acted: ["dev"], awaited: [MEMBER.member, "kai"], needed: 2, eligible: 3 };
    const ownership = { by: "dev", at: AT, reason, tally };
    const mine = { member: MEMBER.member, owner: true, joined: true, leaving: null, ownership };
    const others = ["dev", "kai"].map((member) => ({ ...mine, member, ownership: null }));
    return shown({ who: beside([mine, ...others]) }, { position: "owner" });
  };
  const held = seen("Absent since May.");
  assert.ok(held.acts.includes("vote_owner_removal") && held.says("screen.project.owner-why"));
  // Nobody removes that reason while the vote is open.
  assert.ok(
    held.says("screen.project.votes-words-wait") &&
      !shown({ who: three }, { position: "owner" }).says("screen.project.votes-words-wait"),
  );
  assert.ok(!held.says("screen.shell.expunged") && seen(null).says("screen.shell.expunged"));
});

// canon:zvhwga — No interface overstates what membership or hiding protects
test("where it is said that the project is hidden, it is said that this makes nothing secret", () => {
  assert.ok(shown({ history: yes([]) }).says("screen.projects.hidden-is-not-secret"));
});

// canon:2fvj3r — Expunging
test("words beside an act can be removed for good by those who take part, and removed ones say so", () => {
  const held = shown({ history: yes([set]) });
  assert.ok(held.says("screen.project.remove-words") && !held.acts.includes("expunge_words"));
  assert.ok(shown({ history: yes([set]) }, { memory: { removing: "w1" } }).acts.includes("expunge_words"));
  const gone = shown({ history: yes([{ ...set, reason: null, words: "expunged" }]) });
  assert.ok(gone.says("screen.shell.expunged") && !gone.says("screen.project.remove-words"));
});

// ---- its life ----

// canon:8q1yq0 — A fork does not disclose the original
test("a project whose beginning isn't told says nothing of one", () => {
  assert.ok(!shown({ origin: yes({ from: null }) }).keys.some((key) => /begun-from|bring/.test(key)));
});

const origin = yes({ from: { project: "PROJ-0", name: "Sidewalks" } });
const empty = { selection: beside(page([])), drawn: yes(page([])), milestones: yes(page([])) };

// canon:qywyxp — A joined participant with create-projects may fork a project
test("what the original set out to do is brought once, by an owner, and what stayed behind is said", () => {
  assert.ok(shown({ origin, ...empty }, { position: "owner" }).acts.includes("start_from"));
  assert.ok(!shown({ origin, ...empty }).acts.includes("start_from"));
  const done = work(undefined, { last: { objective: "a", condition: null, bar: null }, begunFrom: "PROJ-0" });
  const brought = { withheld: true, noRoom: false, stayed: ["milestone"] };
  const after = shown({ origin, ...empty, work: done }, { position: "owner", memory: { brought } });
  assert.ok(!after.acts.includes("start_from"));
  assert.ok(after.says("screen.project.brought-withheld") && after.says(codeWord("projects", "milestone")));
  assert.ok(!after.says("screen.project.brought-no-room"));
});

// canon:tg3dnr — A project's states
test("closing is an owner's, after what is still open, and a closed project says what was left and can be opened again", () => {
  const open = shown({}, { position: "owner" });
  assert.ok(open.says("screen.project.close-questions") && open.says("screen.project.close-steps"));
  assert.ok(open.acts.includes("close_project"));
  assert.ok(!shown({}).acts.includes("close_project"));
  const left = { state: "not_met", more: false, withheld: false, gaps: [{ gap: "g", need: "n", lacks: "evidence" }] };
  const life = {
    ...{ is: "closed", as: "resolved", by: "dev", at: AT, why: words("Done."), supersededBy: null },
    left: { ...left, gaps: [{ ...left.gaps[0], question: "INQ-1", on: ["connection"] }] },
  };
  const closed = shown({ work: work(life) }, { position: "owner" });
  assert.ok(closed.says("screen.project.left") && closed.says("screen.project.short-on"));
  assert.ok(closed.acts.includes("reopen_project") && !closed.acts.includes("close_project"));
  assert.ok(!shown({ work: work(life) }).acts.includes("reopen_project"));
});

test("a closing that broke off is said, and can be finished by an owner", () => {
  const life = { is: "closed", as: "abandoned", by: "dev", at: AT, why: null, supersededBy: null, left: null };
  const cut = shown({ work: work(life) }, { position: "owner" });
  assert.ok(cut.says("screen.project.closed-unfinished") && cut.acts.includes("close_project"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a history or choices read in part say so, and choices that couldn't be read aren't told as none", () => {
  const none = refused("not_joined");
  const unread = shown({ history: yes([]), marks: none, drawn: none, steps: yes(page([])) });
  assert.ok(unread.says("screen.project.history-marks-unread") && unread.says("screen.project.choices-unread"));
  assert.ok(!unread.says("screen.project.milestone-needs-question"));
});

test("a closing that both keep is told once in the project's history", () => {
  const own = {
    is: "closed",
    as: "abandoned",
    by: "dev",
    at: AT,
    why: words("No time."),
    supersededBy: null,
    left: null,
  };
  const { keys } = shown({
    history: yes([{ kind: "abandoned", by: "dev", at: AT, reason: null, words: null }]),
    life: yes({ life: { is: "open" }, history: page([own]) }),
  });
  assert.ok(keys.includes(codeWord("projects", "abandoned")) && !keys.includes(codeWord("authority", "abandoned")));
});

// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
test("the history names an owner who voted for their own removal among those who decided it, and none where one left", () => {
  const told = (kind: string) => {
    const change = { kind, member: "dev", deciders: ["dev"], at: AT, reason: null, words: null };
    return shown({ history: yes([change]) }).says("screen.project.decided-by");
  };
  assert.deepEqual([told("owner_removed"), told("owner_left")], [true, false]);
});

// ---- what members told it ----

// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
test("a claim stands as recalled with whether anyone looked, and only its author can take an account back", () => {
  const claim = {
    ...{ claim: "PACCT-1", text: words("They close them in batches."), from: null, body: null, steps: [] },
    ...{ stands: { is: "as_recalled", looked: "not_yet" }, withheld: false, by: "ana", at: AT, withdrawn: null },
  };
  const own = shown({ accounts: yes(page([claim])) });
  assert.ok(own.says(codeWord("project-journal", "as_recalled")) && own.says(codeWord("project-journal", "not_yet")));
  assert.ok(own.acts.includes("withdraw_account"));
  assert.ok(!shown({ accounts: yes(page([{ ...claim, by: "dev" }])) }).acts.includes("withdraw_account"));
  const back = { ...claim, withdrawn: { by: "ana", at: AT } };
  const taken = shown({ accounts: yes(page([back])) });
  assert.ok(taken.says("screen.project.taken-back") && !taken.acts.includes("withdraw_account"));
});

// canon:jkcfra — How regrade and rerun work
test("a finding that parts from ours only by the lens says so, and by an axis that can't be told is undetermined", () => {
  const of = { imported: "IMP-1", edition: 1 };
  const unmoved = {
    ...{ lists: "this_text", withdrawn: null, listed: null, newer: null, unverified: null },
    ...{ taken: null, laterMissing: null, readAt: AT },
  };
  const rerun = { rerun: "RERUN-1", project: PROJECT, of, by: "ana", at: AT, ended: null };
  const graded = { state: "graded", letter: "B", sourceWithheld: false };
  const strength = { capture: graded, connection: graded, testimony: { state: "unrated", letter: null } };
  const says = (beyond: unknown, publisher: object = {}, removed: readonly object[] = []) => {
    const pair = { question: "INQ-1", claim: "Ours.", own: strength, by: "ana", at: AT, parts: ["connection"] };
    const finding = { finding: { finding: "F-1" }, claim: "Theirs.", published: strength, underOwnLens: strength };
    const compared = {
      ...{ rerun, next: null, lenses: { onlySource: [], onlyOwn: [], both: [] } },
      publisher: { ...unmoved, ...publisher },
      items: [{ ...finding, made: [], paired: [{ ...pair, removed, partsBeyondLens: beyond }] }],
    };
    const memory = { comparing: { rerun: "RERUN-1", on: [] } };
    return shown({ reruns: yes({ items: [rerun], next: null }), compared: yes(compared) }, { memory }).says;
  };
  assert.ok(says([])("screen.project.rerun-lens"));
  assert.ok(says(["connection"])("screen.project.rerun-beyond"));
  assert.ok(says("undetermined")("screen.project.rerun-parts-untold"));
  // What a publisher's pages only list isn't told as done, and a docket nobody read isn't told as unchanged.
  const listed = says([], { listed: { entry: 2, reason: "r" }, readAt: null });
  assert.ok(listed("screen.project.rerun-listed") && !listed("screen.project.rerun-withdrawn"));
  assert.ok(listed("screen.project.rerun-unread"));
  // canon:tnxf4b — The removal of cited material is never silent
  const went = says([], {}, [{ went: "document", document: "INFO-9", on: "2026-12-20" }]);
  assert.ok(went("screen.subject.removed-with-document") && !says([])("screen.subject.removed-with-document"));
});
