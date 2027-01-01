// What a project's dashboard and its Objective say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Given, Reading } from "@civicsmith/ui-shell";
import { dashboard } from "../src/dashboard.ts";
import { askPersons, type Naming, whomIn } from "../src/naming.ts";
import { objective } from "../src/objective.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
type Readings = Readonly<Record<string, Reading<never>>>;
const page = (items: readonly object[]) => ({ items, next: null, withheld: false, sourceWithheld: false });
const beside = (given: object, each: readonly unknown[] = []) => yes({ given, each: each.map(yes) });
const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });
const kept = (words: string) => ({ act: `a-${words}`, drafted: null, words });
const standing = (position: string) =>
  yes({ project: PROJECT, name: "The sewer fund", position, administrator: false, sight: "hidden", active: true });
const stated = {
  statement: { ...kept("Was the fund spent on sewers?"), gone: null },
  scope: { about: [], from: null, to: null },
  ...{ by: "dev", at: AT, why: null },
};
const work = (more: object = {}) =>
  yes({
    ...{ objective: null, condition: null },
    progress: { state: "cannot_be_computed", why: "no_objective", needs: [], at: AT },
    stage: {
      ...{ stage: "forming", atLeast: null, life: { is: "open" }, withheld: false },
      stages: [{ stage: "forming", reached: true, earnedBy: null, since: null, needs: null }],
    },
    questions: { open: 0, concluded: 0, deferred: 0, dismissed: 0, left: 0 },
    last: { objective: null, condition: null, bar: null },
    ...more,
  });

// ---- the dashboard ----

const CLASSES = { to_do: "read", noticed: "read", status: "read" };
const feed = (items: readonly object[], classes: object = {}) =>
  yes({ items, next: null, classes: { ...CLASSES, ...classes }, sources: [], quieted: 0 });
const at = (readings: Readings = {}, memory: object = {}) =>
  drawn(dashboard, {
    subject: PROJECT,
    memory,
    readings: {
      ...{ standing: standing("joined"), work: work(), feed: feed([]), held: yes(page([])) },
      ...{ who: yes([]), evidence: yes(page([])), cases: yes({ cases: page([]) }), selection: yes(page([])) },
      ...{ milestones: yes(page([])), story: beside({ objective: null }) },
      ...readings,
    },
  });
const item = (kind: string, code: string, values: object, doors: readonly string[], more: object = {}) => ({
  ...{ id: kind, kind, class: "to_do", machineWork: false, instances: [], case: null },
  subject: { kind: "project", id: PROJECT, title: "The sewer fund" },
  homes: { cases: [{ kind: "project", id: PROJECT }], installation: false, unknown: [] },
  summary: { code, values },
  basis: { rests: [], derivation: null },
  door: doors.map((name) => ({ op: { name }, on: null })),
  ...{ options: [], deadline: null, snoozed: null, whose: "mine" },
  ...more,
});

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
test("where nothing waits for the member that is said, and no part with nothing in it is drawn", () => {
  const { acts, says } = at();
  assert.ok(says("screen.project-dashboard.next-none"));
  assert.deepEqual(acts, []);
  for (const part of ["glance", "story", "who"]) assert.ok(!says(`screen.project-dashboard.${part}`), part);
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("while something that could wait wasn't read, nothing is said to wait for nobody", () => {
  for (const unread of [{ feed: feed([], { noticed: "failed" }) }, { held: refused("purpose_unknown") }]) {
    const { says } = at(unread);
    assert.ok(says("screen.project-dashboard.next-untold") && !says("screen.project-dashboard.next-none"));
  }
});

test("nothing is said to wait for nobody before all of it was read, nor over what the member put off", () => {
  const none = "screen.project-dashboard.next-none";
  const later = item("join_asked", "asks_to_join", { member: "kai" }, [], { snoozed: AT });
  assert.ok(!at({ held: { is: "waiting" } }).says(none));
  assert.ok(at({ feed: feed([], { noticed: "more" }) }).says("screen.project-dashboard.next-untold"));
  assert.ok(!at({}, { feedOn: ["p2"] }).says(none));
  const off = at({ feed: feed([later]) });
  assert.ok(off.says("screen.project-dashboard.next-put-off") && !off.says(none));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("the numbers say what they leave out", () => {
  const chosen = (more: object) => ({ selected: { record: "INFO-1" }, gone: false, ...more });
  const left = at({ selection: yes({ ...page([chosen({ gone: true })]), withheld: true }) });
  assert.ok(left.says("screen.projects.some-withheld") && !left.says("screen.project-dashboard.documents"));
  assert.ok(at({ milestones: refused("not_joined") }).says("screen.project-dashboard.pressing-unread"));
});

// canon:27nnqt — A project's dashboard
test("a happening with a time stands in the story, and one over several days doesn't", () => {
  const told = (value: string) => {
    const one = { id: "EVT-1", kind: "x", source: "time", when: { value, precision: "minute", zone: "UTC" } };
    const lanes = { whatTheyDid: [one], whatWeDid: [], refused: [], removed: [] };
    const story = beside({ objective: { scope: { about: ["ENT-1"], from: null, to: null } } }, [lanes]);
    return at({ story, zone: yes({ zone: "America/Los_Angeles" }) }).says("screen.project-dashboard.story");
  };
  assert.ok(told("2026-10-04T16:12") && !told("2026-10-04/2026-10-09"));
  assert.ok(told("2026-10-04T16:12:00+02:00") && !told("2026-10-04T16:12:00Z/2026-10-05"));
});

// canon:rv0aqz — What reads at a glance on a dashboard
test("each next step is the act itself, for this project alone, and photos to vouch for stand among them", () => {
  const photo = (document: string, by: string) => ({
    held: { document, mediaType: "image/jpeg", setAside: null, name: "gate.jpg", address: null, uncaptured: null },
    ...{ by, onBehalfOf: null, notInABatch: [], askedFor: [], filesHeld: 0 },
  });
  const asks = item("join_asked", "asks_to_join", { member: "kai", project: "x", comment: null }, ["answer_request"]);
  const elsewhere = { ...asks, id: "other", homes: { cases: [], installation: false, unknown: [] } };
  const { acts } = at({
    feed: feed([asks, elsewhere]),
    held: yes(page([photo("INFO-1", "ana"), photo("INFO-2", "dev")])),
  });
  assert.deepEqual(acts, ["release_documents", "answer_request", "answer_request"]);
  // A vote to remove an owner stands with who has voted, who must still act, and the reason given.
  const values = { who: "ana", by: "dev", project: "x", acted: 1, needed: 2, reason: "Absent." };
  const detail = { code: "standing", values: { acted: 1, needed: 2, eligible: 2, voted: "dev", awaited: "ana" } };
  const vote = at({ feed: feed([item("ballot_open", "owner_removal", values, ["vote_owner_removal"], { detail })]) });
  assert.ok(vote.says("item.ballot_open.says.standing"));
  assert.deepEqual([vote.acts, vote.says("screen.project.owner-why")], [["vote_owner_removal"], true]);
  // One that may go with no other is refused until it was looked at, so it is seen to on its own page.
  const crucial = at({ held: yes(page([{ ...photo("INFO-3", "ana"), notInABatch: ["crucial"] }])) });
  assert.ok(crucial.says("screen.project-dashboard.photos-each"));
  assert.deepEqual(crucial.acts, []);
});

// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
test("a citation is moved to a newer copy only where the passage was found there, and can be kept in any case", () => {
  const question = { kind: "question", id: "INQ-1", title: "Was it spent?" };
  const rests = [{ kind: "document", id: "INFO-1" }];
  const moved = item("cited_passage_moved", "changed", {}, ["adopt_newer_copy", "keep_cited"], {
    ...{ subject: question, basis: { rests, derivation: null } },
  });
  const legs = [{ leg: "L1", target: { kind: "content", document: "INFO-1", address: "p4" } }];
  const seen = (survives: object) =>
    at(
      { feed: feed([moved]), copies: beside({ basis: { legs } }, [[{ document: "INFO-2", survives }]]) },
      { comparing: { item: moved.id, question: "INQ-1", documents: ["INFO-1"] } },
    ).acts;
  assert.deepEqual(at({ feed: feed([moved]) }).acts, []);
  assert.deepEqual(seen({ grade: "A" }), ["adopt_newer_copy", "keep_cited"]);
  assert.deepEqual(seen({ grade: "not_found" }), ["keep_cited"]);
  const unread = at(
    { feed: feed([moved]), copies: yes({ given: { basis: { legs } }, each: [refused("leg_unknown")] }) },
    { comparing: { item: moved.id, question: "INQ-1", documents: ["INFO-1"] } },
  );
  assert.ok(unread.says("screen.project-dashboard.compare-unread"));
  assert.ok(!unread.says("screen.project-dashboard.compare-there"));
});

// ---- Objective ----

const aspiration = (id: string, of: string, retired: object | null = null) => ({
  ...{
    aspiration: id,
    scope: { of, ...(of === "project" && { project: PROJECT }) },
    statement: kept(id),
    entities: [],
    progressions: [],
  },
  ...{ state: retired === null ? "held" : "retired", by: "dev", at: AT, changedAt: AT, retired },
});
const aims = (items: readonly object[], departures: readonly object[] = []) =>
  beside({ items, next: null, departures });
const on = (readings: Readings = {}, more: { position?: string; memory?: object; me?: object } = {}) =>
  drawn(objective, {
    subject: PROJECT,
    readings: {
      ...{ standing: standing(more.position ?? "joined"), work: work(), drawn: yes(page([])) },
      ...{
        named: beside({}),
        flows: beside({}),
        gaps: beside({ gaps: page([]), progress: "not_met", adopted: null, removed: [] }),
      },
      ...{ aspirations: aims([]), contacts: yes(page([])), goals: yes(page([])) },
      ...{ noticed: beside({ items: [], next: null, unread: [] }) },
      ...readings,
    },
    ...(more.memory !== undefined && { memory: more.memory }),
    ...(more.me !== undefined && { me: more.me }),
  });

test("a project with no objective says so, and lets a member state one before it has a measure", () => {
  const { acts, says } = on();
  assert.ok(says("screen.project.no-objective") && says("screen.objective.state"));
  assert.ok(acts.includes("state_objective") && !acts.includes("set_condition"));
});

// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
test("an objective with no measure can't be told how far it has come, and is never shown as met", () => {
  const progress = { state: "cannot_be_computed", why: "no_condition", needs: [], at: AT };
  const { says } = on({ work: work({ objective: stated, progress }) });
  assert.ok(says("screen.objective.measure-none") && says(codeWord("projects", "no_condition")));
  assert.ok(says(codeWord("projects", "cannot_be_computed")) && !says(codeWord("projects", "met")));
});

// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
test("whoever may read the project and doesn't work in it reads the objective and its measure, and changes neither", () => {
  const needs = [{ key: "n1", needs: "evidence", question: "INQ-1", capture: "B", connection: null }];
  const condition = { needs, withheld: false, by: "dev", at: AT, why: { ...kept("why"), gone: null } };
  const measured = work({ objective: stated, condition });
  assert.ok(on({ work: measured }).acts.includes("set_condition"));
  const { acts, says } = on({ work: measured }, { position: "uninvited", me: { ...MEMBER, administrator: true } });
  assert.ok(says("screen.objective.success"));
  for (const act of ["state_objective", "set_condition", "decide_noticed", "link_objective"])
    assert.ok(!acts.includes(act), act);
});

// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
test("something noticed is a proposal to take in, leave, set aside or ask about; that some wasn't read is said", () => {
  const finding = {
    ...{ finding: "F-1", source: "pattern", check: "Paid before a vote", version: 1, project: null, instances: [] },
    ...{ more: false, derivation: "d", denominator: null, falseAlarms: null, grade: null, level: null, decision: null },
  };
  const { acts } = on({ noticed: beside({ items: [finding], next: null, unread: [] }) });
  assert.equal(acts.filter((one) => one === "decide_noticed").length, 3);
  assert.ok(acts.includes("ask_of_noticed"));
  const unread = on({ noticed: beside({ items: [], next: null, unread: ["pattern"] }) });
  assert.ok(unread.says("screen.objective.proposals-unread") && !unread.says("screen.objective.proposals-none"));
});

// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
test("an aspiration is changed by those whose it is, and one retired only gathers dead ends", () => {
  const opened = (of: string, retired: object | null = null, me: object = MEMBER) =>
    on(
      { aspirations: aims([aspiration("ASP-1", of, retired)]), pursuit: yes({ items: [], next: null, unread: [] }) },
      { memory: { open: "ASP-1" }, me },
    ).acts;
  assert.ok(!opened("team").includes("retire_aspiration") && opened("team").includes("depart_from_aspiration"));
  assert.ok(opened("team", null, { ...MEMBER, administrator: true }).includes("retire_aspiration"));
  assert.ok(opened("project").includes("revise_aspiration") && opened("member").includes("revise_aspiration"));
  const past = opened("project", { taught: kept("t"), by: "dev", at: AT });
  assert.ok(past.includes("record_dead_end"));
  assert.ok(!past.includes("revise_aspiration") && !past.includes("retire_aspiration"));
});

// canon:e7r034 — Project
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
test("whoever takes no part acts on no aspiration of the project's, and another member's own is never called theirs", () => {
  const scoped = (id: string, by: string, scope: object) => ({ ...aspiration(id, "member"), by, scope });
  const ours = scoped("ASP-1", "dev", { of: "project", project: PROJECT });
  const contact = (b: object) => ({ a: ours, b, entities: [], progressions: [], orderedDifferently: [], judged: [] });
  const text = { on: "aspiration", text: "statement", written: kept("x"), by: "dev", at: AT, stands: true };
  const opened = (position: string) =>
    on(
      {
        ...{ aspirations: aims([ours]), pursuit: yes({ items: [], next: null, unread: [] }) },
        ...{ contacts: yes(page([contact(scoped("ASP-2", "rosa", { of: "member" }))])), own: yes([]) },
        words: yes({ items: [text], next: null }),
      },
      { position, memory: { open: "ASP-1", wordsOn: [] }, me: { ...MEMBER, administrator: true } },
    );
  const [inside, outside] = [opened("joined"), opened("uninvited")];
  for (const act of ["record_dead_end", "judge_contact"])
    assert.ok(inside.acts.includes(act) && !outside.acts.includes(act), act);
  assert.ok(inside.says("screen.project.remove-words") && !outside.says("screen.project.remove-words"));
  assert.ok(inside.says("screen.objective.another-members"));
});

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
test("whom an act was refused for is looked up and can be said to be meant, though no word of the form names them", () => {
  let naming: Naming = null;
  const persons = yes({
    given: { persons: [{ person: "ENT-9", label: "Ana Ruiz", publicRole: false }], truncated: false },
    each: [],
  });
  const form = () =>
    whomIn({ memory: { naming }, readings: { persons }, remember: (change) => ({ naming } = change) }, "success");
  const ticked = { ticked: () => ["ENT-9"] } as unknown as Given;
  assert.equal(form().shown, null);
  form().onRefused.refused({ code: "moved" });
  assert.deepEqual(askPersons(naming, Date.now), {});
  form().onRefused.refused({ code: "person_unacknowledged", items: ["ENT-9"] });
  assert.ok(form().shown !== null && "persons" in askPersons(naming, Date.now));
  assert.deepEqual(form().meant(ticked), ["ENT-9"]);
});

// canon:h0msnz — An aspiration is scoped to the team, a project or a member
test("a departure from the team's is shown with its reason, and can be taken back", () => {
  const away = { aspiration: aspiration("ASP-1", "team"), why: kept("no"), by: "dev", at: AT };
  const { acts, says } = on({ aspirations: aims([], [away]) });
  assert.ok(says("screen.project.departed") && says("screen.project.hold-again"));
  assert.equal(acts.filter((one) => one === "depart_from_aspiration").length, 1);
});

test("a goal that is closed can be read, and neither served anew nor closed again", () => {
  const goal = (state: "open" | "closed") => ({
    ...{ goal: "GOAL-1", statement: kept("g"), bounds: kept("b"), under: null, objectives: [], state },
    ...{ by: "dev", at: AT, changedAt: AT },
    closed: state === "closed" ? { why: kept("done"), by: "dev", at: AT } : null,
  });
  const seen = (state: "open" | "closed") =>
    on({ goals: yes(page([goal(state)])) }, { memory: { open: "GOAL-1" } }).acts;
  for (const act of ["link_objective", "close_goal", "revise_goal"]) {
    assert.ok(seen("open").includes(act), act);
    assert.ok(!seen("closed").includes(act), act);
  }
});

// canon:tnxf4b — The removal of cited material is never silent
test("what a need, the work list, something noticed and the story lack is said there, and once of the list and its needs", () => {
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const told = ({ keys }: ReturnType<typeof drawn>) =>
    keys.filter((key) => key === "screen.subject.removed-from-letter").length;
  const flow = { key: "n1", needs: "flow", state: "met", why: null, matched: 1, meeting: 1, share: 1, undetermined: 0 };
  const going = (own: readonly object[]) =>
    on({
      work: work({
        objective: stated,
        condition: { needs: [], withheld: false, by: "dev", at: AT, why: { ...kept("why"), gone: null } },
        progress: { state: "met", why: null, needs: [{ ...flow, removed: own }], at: AT },
      }),
      gaps: beside({ gaps: page([]), progress: "met", adopted: null, removed }),
    });
  assert.deepEqual([told(going(removed)), told(going([]))], [1, 1]);
  const instance = { subject: null, rests: [], at: AT, removed };
  const finding = {
    ...{ finding: "F-1", source: "pattern", check: "Paid before a vote", version: 1, project: null },
    ...{ instances: [instance, instance], more: false, derivation: "d", denominator: null, falseAlarms: null },
    ...{ grade: null, level: null, decision: null },
  };
  assert.equal(told(on({ noticed: beside({ items: [finding], next: null, unread: [] }) })), 1);
  // Nothing may be left to tell of, and the story is there all the same.
  const story = beside({ objective: { scope: { about: ["ENT-1"], from: null, to: null } } }, [
    { whatTheyDid: [], whatWeDid: [], refused: [], removed },
  ]);
  assert.equal(told(at({ story })), 1);
});
