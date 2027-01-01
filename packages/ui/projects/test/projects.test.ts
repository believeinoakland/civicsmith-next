// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as interpretation from "@civicsmith/intake-interpretation";
import * as review from "@civicsmith/intake-review";
import * as withholding from "@civicsmith/intake-withholding";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as members from "@civicsmith/kernel-members";
import * as actionDates from "@civicsmith/slice-action-dates";
import * as aspirationsOf from "@civicsmith/slice-aspirations";
import * as assistant from "@civicsmith/slice-assistant";
import * as bias from "@civicsmith/slice-bias";
import * as caseDrafts from "@civicsmith/slice-case-drafts";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as conflicts from "@civicsmith/slice-contradiction-acts";
import * as packets from "@civicsmith/slice-counsel-packets";
import * as determinationsOf from "@civicsmith/slice-determinations";
import * as inbox from "@civicsmith/slice-docket-inbox";
import * as docketSigning from "@civicsmith/slice-docket-signing";
import * as find from "@civicsmith/slice-find";
import * as following from "@civicsmith/slice-following";
import * as guides from "@civicsmith/slice-guides";
import * as importLens from "@civicsmith/slice-import-lens";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as operations from "@civicsmith/slice-operations";
import * as replies from "@civicsmith/slice-plan-replies";
import * as plansOf from "@civicsmith/slice-plans";
import * as journal from "@civicsmith/slice-project-journal";
import * as stancesOf from "@civicsmith/slice-project-stances";
import * as projectsOf from "@civicsmith/slice-projects";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reading from "@civicsmith/slice-question-reading";
import * as registers from "@civicsmith/slice-register-imports";
import * as stepsOf from "@civicsmith/slice-steps";
import * as sweeps from "@civicsmith/slice-sweeps";
import * as understanding from "@civicsmith/slice-understanding";
import * as scripts from "@civicsmith/slice-wizard-scripts";
import * as calculations from "@civicsmith/substrate-analysis";
import * as analysis from "@civicsmith/substrate-analysis-proposals";
import * as calendar from "@civicsmith/substrate-calendar";
import * as entities from "@civicsmith/substrate-entities";
import * as money from "@civicsmith/substrate-money";
import * as norms from "@civicsmith/substrate-norm-binding";
import * as rules from "@civicsmith/substrate-norms";
import * as obligations from "@civicsmith/substrate-obligations";
import * as officeActs from "@civicsmith/substrate-office-acts";
import * as organisations from "@civicsmith/substrate-organisations";
import * as ties from "@civicsmith/substrate-ties";
import * as time from "@civicsmith/substrate-time";
import * as feed from "@civicsmith/ui-feed";
import { misnamed } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { projects } from "../src/projects.ts";
import { themes } from "../src/themes.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...{ ...review, ...authority, ...instance, ...aspirationsOf, ...bias, ...caseDrafts, ...docketSigning, ...find },
    ...{
      ...inquiry,
      ...journal,
      ...rules,
      ...plansOf,
      ...stancesOf,
      ...projectsOf,
      ...reading,
      ...stepsOf,
      ...entities,
      ...ties,
    },
    ...{ readProgression: calendar.readProgression, timeline: time.timeline, readFeed: feed.readFeed },
    actions: actionDates.actions,
    ...{ calculationsOf: calculations.calculationsOf, determinations: determinationsOf.determinations },
    ...{ openReadingProposals: interpretation.openReadingProposals, finds: assistant.finds },
    ...{ openRecommendations: conflicts.openRecommendations, openTheories: packets.openTheories },
    ...{ openSuggestedResponses: inbox.openSuggestedResponses, openFollowProposals: following.openFollowProposals },
    ...{ openGuideProposals: guides.openGuideProposals, proposedWatches: operations.proposedWatches },
    ...{ optionProposals: replies.optionProposals, openRegisterProposals: registers.openRegisterProposals },
    ...{ openStandingProposals: sweeps.openStandingProposals, openScriptProposals: scripts.openScriptProposals },
    ...{ openAnalysisProposals: analysis.openAnalysisProposals, openMoneyProposals: money.openMoneyProposals },
    ...{ proposals: norms.proposals, openObligationsProposals: obligations.openObligationsProposals },
    ...{ openOfficeActsProposals: officeActs.openOfficeActsProposals, openTimeProposals: time.openTimeProposals },
    ...{ openOrganisationsProposals: organisations.openOrganisationsProposals },
    disclosedTies: organisations.disclosedTies,
    ...{ openHypothesisProposals: understanding.openHypothesisProposals },
    ...{ openSuggestedVersions: citing.openSuggestedVersions },
    ...{ adoptNewerCopy: citing.adoptNewerCopy, keepCited: citing.keepCited },
    ...{ newerCopiesNoticed: citing.newerCopiesNoticed, readContent: content.readContent },
    ...{ askOfNoticed: understanding.askOfNoticed, decideNoticed: understanding.decideNoticed },
    ...{ noticedFindings: understanding.noticedFindings },
    limitedDocuments: withholding.limitedDocuments,
    ...{ memberFacts: members.memberFacts, membersByHandle: members.membersByHandle, notes: understanding.notes },
    ...{ pairFinding: importLens.pairFinding, readRerun: importLens.readRerun, reruns: importLens.reruns },
    // Two packages have a `declareStake`: the project's is `kernel/authority`'s.
    ...{ listCases: publicRead.listCases, readTeamPage: publicRead.readTeamPage },
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// ---- Projects ----

const standing = (position: string, project = "PROJ-1") => ({
  project,
  name: "The sewer fund",
  position,
  administrator: false,
  sight: "hidden",
  active: true,
});
type Life = { readonly is: "open" } | { readonly is: "closed"; readonly as: string; readonly [more: string]: unknown };
const work = (life: Life = { is: "open" }, untold = false) => ({
  stage: {
    stage: life.is === "closed" ? "closed" : "investigating",
    atLeast: null,
    life,
    withheld: untold,
    stages: [
      { stage: "forming", reached: true, earnedBy: null, since: null, needs: null },
      { stage: "investigating", reached: true, earnedBy: "INQ-1", since: AT, needs: null },
      {
        stage: "matured",
        reached: untold ? null : false,
        earnedBy: null,
        since: null,
        needs: untold || life.is === "closed" ? null : "question_concluded_or_case_published",
      },
    ],
  },
  questions: { open: 2, concluded: 1, deferred: 0, dismissed: 0, left: 1 },
  withheld: untold,
});
const whoWith = (active: boolean) => ({
  given: [{ member: "dev", owner: true, joined: true, leaving: null, ownership: null }],
  each: [yes({ member: "dev", active })],
});
const who = whoWith(true);
const mine = (all: readonly object[], each: readonly unknown[] = []) => ({
  given: all,
  each: each.map(yes),
});
const stage = (code: "forming" | "investigating" | "matured" | "closed") => codeWord("projects", code);

// canon:tg81jp — Projects
test("a project the member takes part in shows its owner, its questions and its stage, and what the next stage needs", () => {
  const { says } = drawn(projects, { readings: { mine: yes(mine([standing("joined")], [work(), who])) } });
  assert.ok(says("screen.projects.owned-by"));
  assert.ok(says("screen.projects.questions"));
  for (const one of ["forming", "investigating", "matured", "closed"] as const) assert.ok(says(stage(one)));
  assert.ok(says(codeWord("projects", "question_concluded_or_case_published")));
  assert.ok(!says("screen.projects.invited"));
});

// canon:wpe044 — An administrator may add one owner when every owner is inactive
test("a project none of whose owners is active says so", () => {
  const says = (active: boolean) =>
    drawn(projects, {
      readings: { mine: yes(mine([standing("joined")], [work(), whoWith(active)])) },
    }).says("screen.projects.no-owner");
  assert.ok(says(false) && !says(true));
});

// canon:cpep47 — Administrators and the founder see every discoverable project in full
test("an administrator sees the owner, the questions and the stage of a listed project too", () => {
  const given = { entries: [{ project: "PROJ-2", name: "Night buses", request: null }], limit: 20, more: false };
  const { says } = drawn(projects, {
    me: { ...MEMBER, administrator: true },
    readings: { listed: yes({ given, each: [yes(work()), yes(who)] }) },
  });
  assert.ok(says("screen.projects.owned-by") && says("screen.projects.questions") && says(stage("investigating")));
});

// canon:1j31gn — An abandoned project never reads as a finished one
test("a closed project's stage says why it was closed, and leaves out the stage it never reached", () => {
  const life = { is: "closed", as: "abandoned", by: "dev", at: AT, why: null, supersededBy: null, left: null } as const;
  const { says } = drawn(projects, { readings: { mine: yes(mine([standing("joined")], [work(life), who])) } });
  assert.ok(says("screen.project.closed-abandoned"));
  assert.ok(says(stage("investigating")));
  assert.ok(!says(stage("matured")));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a stage that can't be told from what the member sees reads as not told, and never as not reached", () => {
  const { says } = drawn(projects, {
    readings: { mine: yes(mine([standing("joined")], [work({ is: "open" }, true), who])) },
  });
  assert.ok(says("screen.project.stage-untold"));
  assert.ok(says("screen.projects.some-withheld"));
  assert.ok(!says("screen.project.stage-needs"));
});

test("a member in no project is told what one is, and may start one", () => {
  const { says, acts } = drawn(projects, { readings: { mine: yes(mine([])) } });
  assert.ok(says("screen.projects.none"));
  assert.deepEqual(acts, ["create_project"]);
});

// canon:zvhwga — No interface overstates what membership or hiding protects
test("whoever starts a project is told that hiding it doesn't make it secret", () => {
  assert.ok(drawn(projects).says("screen.projects.hidden-is-not-secret"));
});

test("a member who may not start projects is told whom to ask, and is offered no act for it", () => {
  const { says, acts } = drawn(projects, { me: { ...MEMBER, capabilities: ["contribute"] } });
  assert.ok(says("screen.projects.may-not-start"));
  assert.ok(!acts.includes("create_project"));
});

test("a project the member is invited to stands apart, with joining it", () => {
  const { says, acts } = drawn(projects, { readings: { mine: yes(mine([standing("invited")])) } });
  assert.ok(says("screen.projects.invited"));
  assert.ok(acts.includes("join_project"));
});

const request = (member: string, state = "open") => ({
  member,
  comment: "I live there.",
  at: AT,
  state,
  answeredBy: null,
  answerComment: null,
  words: "w",
  answerWords: null,
});
const listedWith = (stands: string | null) =>
  drawn(projects, {
    readings: {
      listed: yes({
        given: { entries: [{ project: "PROJ-2", name: "Night buses", request: stands }], limit: 20, more: false },
        each: stands === null ? [] : [yes([request("ana", stands)])],
      }),
    },
  });

// canon:cecz6q — A member may ask to join a discoverable project
test("a listed project can be asked to be joined, and a request that waits can only be taken back", () => {
  assert.ok(listedWith(null).acts.includes("request_to_join"));
  const asked = listedWith("open");
  assert.ok(asked.says("screen.projects.you-asked"));
  assert.ok(asked.acts.includes("withdraw_request") && !asked.acts.includes("request_to_join"));
  const declined = listedWith("declined");
  assert.ok(declined.says("screen.projects.was-declined") && declined.acts.includes("request_to_join"));
});

// canon:ekw4sp — An owner grants or declines a request; administrators answer none
test("an owner answers who asks to join their project, and one that was answered is not shown", () => {
  const asking = (...requests: readonly object[]) =>
    drawn(projects, { readings: { asking: yes(mine([standing("owner")], [requests])) } });
  const open = asking(request("ben"));
  assert.ok(open.says("screen.projects.asks-to-join"));
  assert.equal(open.acts.filter((op) => op === "answer_request").length, 2);
  assert.ok(!asking(request("ben", "declined")).says("screen.projects.asking"));
});

// ---- the notice of what a court can reach ----

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("what a court can reach is said before a member's first project alone, and only where the team chose so", () => {
  const says = (tell: boolean | null, told: readonly string[]) =>
    drawn(projects, {
      readings: { court: yes({ tell, told: told.map((occasion) => ({ occasion, at: AT })) }) },
    }).says("screen.setup.court-says");
  assert.ok(says(true, ["declare_theme"]));
  assert.ok(!says(true, ["create_project"]));
  assert.ok(!says(null, []));
});

// ---- Themes ----

const theme = {
  id: "THEME-1",
  name: "Deferred maintenance",
  test: "Work put off past its own date.",
  declarerHandle: "dev",
  at: AT,
};
const placement = (standing: "member" | "hunch", byHandle: string, proposal: string | null = null) => ({
  theme: theme.id,
  target: { document: "INFO-1", extent: { kind: "document", ref: "document" } },
  standing,
  grade: standing === "member" ? "D" : null,
  byHandle,
  note: "It says so.",
  at: AT,
  proposal,
});
const oneWith = (
  members: readonly object[],
  hunches: readonly object[],
  placements: readonly object[] = [],
  removed: readonly object[] = [],
) => {
  const takenOut = { placements, truncated: false };
  const given = { theme, members, hunches, truncated: false, takenOut, removed };
  return drawn(themes, { subject: theme.id, readings: { one: yes({ given, each: [] }) } });
};

// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
test("each theme is listed with its test and who declared it, and is said never to be evidence", () => {
  const { says, acts } = drawn(themes, {
    readings: { listed: yes({ given: { items: [theme], next: null }, each: [] }) },
  });
  for (const key of ["belongs", "declared-by", "never", "test-help"]) assert.ok(says(`screen.themes.${key}`));
  assert.deepEqual(acts, ["declare_theme"]);
});

test("that the team has no themes is told from none with the words looked for", () => {
  const none = (words: string) =>
    drawn(themes, { memory: { words }, readings: { listed: yes({ given: { items: [], next: null }, each: [] }) } });
  assert.ok(none("").says("screen.themes.none"));
  assert.ok(none("sewer").says("screen.themes.none-such") && !none("sewer").says("screen.themes.none"));
});

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
test("a hunch stands apart from what is placed, as machine work, to be placed or rejected by any member", () => {
  const { says, acts } = oneWith([], [placement("hunch", "assistant", "p1")]);
  assert.ok(says("screen.find.theme-empty") && says("screen.themes.hunch-is") && says("mark.origin.machine.name"));
  assert.deepEqual(acts, ["accept_theme_proposal", "withdraw_from_theme"]);
});

// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
test("what is placed is taken out by whoever placed it alone", () => {
  assert.deepEqual(oneWith([placement("member", "ana")], []).acts, ["withdraw_from_theme"]);
  const others = oneWith([placement("member", "dev")], []);
  assert.ok(!others.says("screen.themes.not-placed"));
  assert.deepEqual(others.acts, []);
});

// canon:s58h2s — Themes
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a hunch rejected in a theme is set aside, to be placed all the same; what its placer took out is taken out, and nothing is offered on it", () => {
  const out = (standing: "member" | "hunch", ended: string, reason: string | null, over: object = {}) => ({
    ...{ placement: placement(standing, "ana", "p1"), ended, endedByHandle: "ana", endedAt: AT, reason, ...over },
  });
  const withdrawn = oneWith([], [], [out("member", "withdrawn", null)]);
  for (const key of ["screen.themes.taken-out", "screen.themes.taken-out-by", "screen.shell.no-explanation"])
    assert.ok(withdrawn.says(key), key);
  assert.ok(!withdrawn.says("screen.shell.aside-count"));
  assert.deepEqual(withdrawn.acts, []);
  const rejected = oneWith([], [], [out("hunch", "rejected", null)]);
  assert.ok(rejected.says("screen.shell.aside-count") && !rejected.says("screen.themes.taken-out"));
  assert.deepEqual(rejected.acts, ["accept_theme_proposal"]);
  const since = oneWith([], [], [out("hunch", "rejected", null, { taken: { byHandle: "dev", at: AT } })]);
  assert.ok(since.says("screen.shell.aside-taken"));
  assert.deepEqual(since.acts, []);
});

// canon:tnxf4b — The removal of cited material is never silent
test("a theme says what went from it, on its own page and where themes are listed", () => {
  const removed = [{ went: "document", document: "INFO-9", on: "2026-12-20" }];
  const read = yes({ theme, members: [], hunches: [], removed });
  const listed = yes({ given: { items: [theme], next: null }, each: [read] });
  for (const { says } of [oneWith([], [], [], removed), drawn(themes, { readings: { listed } })])
    assert.ok(says("screen.subject.removed-with-document"));
});
