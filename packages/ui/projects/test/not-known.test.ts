// That what a project serves, draws on, was told or calls the same is told as it is, drawn from given readings: never as
// none where something is withheld or wasn't looked at. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { dashboard } from "../src/dashboard.ts";
import { objective } from "../src/objective.ts";
import { project } from "../src/project.ts";
import { themes } from "../src/themes.ts";
import { AT, drawn, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
type Readings = Readonly<Record<string, Reading<never>>>;
const page = (items: readonly object[], withheld = false) => ({ items, next: null, withheld, sourceWithheld: false });
const beside = (given: object, each: readonly unknown[] = []) => yes({ given, each: each.map(yes) });
const kept = (words: string) => ({ act: `a-${words}`, drafted: null, words });
const standing = (position: string) =>
  yes({ project: PROJECT, name: "The sewer fund", position, administrator: false, sight: "hidden", active: true });
const WORDS = "Was the fund spent on sewers?";
const work = (about: readonly string[] | null) =>
  yes({
    objective:
      about === null
        ? null
        : {
            statement: { ...kept(WORDS), gone: null },
            scope: { about, from: null, to: null },
            by: "dev",
            at: AT,
            why: null,
          },
    condition: null,
    progress: { state: "cannot_be_computed", why: "no_condition", needs: [], at: AT },
    stage: {
      ...{ stage: "forming", atLeast: null, life: { is: "open" }, withheld: false },
      stages: [{ stage: "forming", reached: true, earnedBy: null, since: null, needs: null }],
    },
    questions: { open: 0, concluded: 0, deferred: 0, dismissed: 0, left: 0 },
    last: { objective: null, condition: null, bar: null },
    work: { open: false, awaited: false, fetches: false, quietSince: null, withheld: false },
    ...{ changedSinceClosed: false, watched: null, begunFrom: null, withheld: false },
  });
const on = (readings: Readings, position = "joined") =>
  drawn(project, { subject: PROJECT, readings: { standing: standing(position), work: work([]), ...readings } });
const aimsAt = (readings: Readings, position = "joined") =>
  drawn(objective, { subject: PROJECT, readings: { standing: standing(position), work: work([]), ...readings } });
/** What an ask of an op is made with. */
const argsOf = (ask: unknown): unknown => (ask as { readonly request: { readonly args: unknown } }).request.args;

// canon:8kxkt0 — Objective
test("the goals an objective serves stand under their heading, and the team's others apart from them", () => {
  const goal = (id: string, projects: readonly string[]) => ({
    ...{ goal: id, statement: kept(id), bounds: kept("b"), under: null, state: "open" },
    objectives: projects.map((one) => ({ project: one, by: "dev", at: AT, why: null })),
    ...{ by: "dev", at: AT, changedAt: AT, closed: null },
  });
  const goals = (items: readonly object[], next: string | null = null) => ({ goals: yes({ items, next }) });
  const both = aimsAt(goals([goal("GOAL-1", ["PROJ-2"]), goal("GOAL-2", [PROJECT])]));
  const at = (key: string) => both.keys.indexOf(key);
  assert.ok(at("screen.objective.served") >= 0 && at("screen.objective.served") < at("screen.objective.goals-say"));
  assert.ok(at("screen.objective.served-by") > at("screen.objective.goals-say"));
  assert.ok(!both.says("screen.objective.goals-unsaid"));
  const others = aimsAt(goals([goal("GOAL-1", [])]));
  assert.ok(others.says("screen.objective.goals-unsaid") && others.says("screen.objective.goals-say"));
  // Whoever takes no part can say nothing for the project.
  const outside = aimsAt(goals([goal("GOAL-1", [])]), "uninvited");
  assert.ok(outside.says("screen.objective.goals-others") && !outside.says("screen.objective.goals-say"));
  // While not every goal was read, that none is served isn't known.
  const part = aimsAt(goals([goal("GOAL-1", [])], "more"));
  assert.ok(part.says("screen.objective.goals-none-so-far") && !part.says("screen.objective.goals-unsaid"));
  assert.ok(aimsAt(goals([])).says("screen.objective.goals-none"));
});

// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
test("what an objective is to establish is its own words, on its page and in its part of the project's", () => {
  // Whoever takes no part is given no form, in which the words would stand too.
  assert.ok(aimsAt({}, "uninvited").text.includes(WORDS));
  assert.ok(on({}).text.split(WORDS).length > 2);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("where something of a list is withheld, it isn't said to hold nothing", () => {
  const cases = (withheld: boolean) => beside({ furthest: "absent", cases: page([], withheld), draftsUnread: false });
  const lists = (withheld: boolean) =>
    on({
      ...{ cases: cases(withheld), milestones: yes(page([], withheld)), selection: beside(page([], withheld)) },
      ...{ reports: beside(page([], withheld)), accounts: yes(page([], withheld)) },
      evidence: yes({ ...page([]), sourceWithheld: withheld }),
    });
  const [whole, less] = [lists(false), lists(true)];
  for (const none of [
    "cases-none",
    "questions-none",
    "milestones-none",
    "documents-none",
    "reports-none",
    "recalled-none",
  ])
    assert.ok(whole.says(`screen.project.${none}`) && !less.says(`screen.project.${none}`), none);
  assert.ok(less.says("screen.projects.some-withheld"));
});

// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
test("a tie that a member told the project of is shown to those in it, under the credit its member chose", () => {
  const tie = (shownAs: object, more: object = {}) => ({
    ...{ tie: null, kind: "related_to", capacity: null, entity: "ENT-1", valid: { valid: { from: null, to: null } } },
    ...{ shownAs, project: PROJECT, at: AT, withdrawn: null, ...more },
  });
  const names = [{ id: "ENT-1", label: "Tobias Fenn", kind: "person" }];
  const told = (all: readonly object[], position = "joined") => on({ ties: beside(all, [names]) }, position);
  const unnamed = told([tie({ project: true })]);
  assert.ok(unnamed.says("screen.project.ties") && unnamed.says("screen.project.tie-of-project"));
  assert.ok(unnamed.says("screen.project.tie-close") && unnamed.text.includes("Tobias Fenn"));
  const named = told([tie({ member: "ben" }, { tie: "LINE-1", kind: "holds", capacity: "employee", withdrawn: AT })]);
  for (const key of ["screen.project.tie-work", codeWord("organisations", "employee"), "screen.project.tie-taken-back"])
    assert.ok(named.says(key), key);
  assert.ok(named.text.includes('"ben"') && !named.says("screen.project.tie-of-project"));
  assert.ok(told([tie({ team: true })]).says("screen.project.tie-of-team"));
  assert.ok(!told([tie({ team: true })], "uninvited").says("screen.project.ties"));
  assert.ok(!told([]).says("screen.project.ties"));
});

// canon:ncvm6t — The member opens the timeline for a project, person, proceeding or contract
test("where the objective names nobody the project says what a timeline needs, and leads there", () => {
  for (const about of [null, []]) {
    const { says, text } = on({ work: work(about) });
    assert.ok(says("screen.project.timeline-needs") && !says("screen.timeline.title"));
    assert.ok(text.includes(`"/app/objective/${PROJECT}"`));
  }
  const { says } = on({ work: work(["ENT-1"]) });
  assert.ok(says("screen.timeline.title") && !says("screen.project.timeline-needs"));
});

// canon:s58h2s — Themes
test("a theme that has the name written for a new one is shown with its test, and hinders nothing", () => {
  const theme = (id: string, name: string, test: string) => ({ id, name, test, declarerHandle: "dev", at: AT });
  const alike = yes({
    items: [theme("THEME-1", "Piers let without a vote", "One."), theme("THEME-2", "Piers", "Two.")],
    next: null,
  });
  const writing = (naming: string) => drawn(themes, { memory: { naming }, readings: { alike } });
  const same = writing(" piers  let without a vote");
  assert.ok(same.says("screen.themes.same-name") && same.text.includes('"One."') && !same.text.includes('"Two."'));
  assert.deepEqual(same.acts, ["declare_theme"]);
  assert.ok(!writing("Piers let").says("screen.themes.same-name"));
  const asks = (naming: string) =>
    themes.asks({ subject: null, within: null, secret: null }, { ...themes.memory, naming }, null, null, () => 0);
  assert.deepEqual(argsOf(asks("Piers  let ").alike), { words: "piers let", after: null, limit: 500 });
  assert.equal(asks(" ").alike, undefined);
});

// canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
test("the day in an item's sentence on a project's dashboard is written out", () => {
  const item = {
    ...{ id: "i", kind: "milestone_overdue", class: "to_do", machineWork: false, instances: [], case: null },
    subject: { kind: "project", id: PROJECT, title: "The sewer fund" },
    homes: { cases: [{ kind: "project", id: PROJECT }], installation: false, unknown: [] },
    summary: { code: "overdue", values: { milestone: "Ready", day: "2026-11-07" } },
    basis: { rests: [], derivation: null },
    ...{ door: [], options: [], deadline: null, snoozed: null, whose: "mine" },
  };
  const classes = { to_do: "read", noticed: "read", status: "read" };
  const { says, text } = drawn(dashboard, {
    subject: PROJECT,
    readings: {
      ...{ standing: standing("joined"), work: work(null), held: yes(page([])) },
      feed: yes({ items: [item], next: null, classes, sources: [], quieted: 0 }),
      ...{ who: yes([]), evidence: yes(page([])), cases: yes({ cases: page([]) }), selection: yes(page([])) },
      ...{ milestones: yes(page([])), story: beside({ objective: null }) },
    },
  });
  assert.ok(says("item.milestone_overdue.says.overdue"));
  assert.ok(text.includes("November 7, 2026") && !text.includes("2026-11-07"));
});
