// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import * as review from "@civicsmith/intake-review";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as members from "@civicsmith/kernel-members";
import * as acting from "@civicsmith/slice-action";
import * as dates from "@civicsmith/slice-action-dates";
import * as keeping from "@civicsmith/slice-action-keeping";
import * as preparation from "@civicsmith/slice-case-preparation";
import * as contents from "@civicsmith/slice-content";
import * as counselPackets from "@civicsmith/slice-counsel-packets";
import * as determining from "@civicsmith/slice-determinations";
import * as templating from "@civicsmith/slice-filing-templates";
import * as filing from "@civicsmith/slice-filings";
import * as finding from "@civicsmith/slice-find";
import * as guides from "@civicsmith/slice-guides";
import * as heldCopies from "@civicsmith/slice-held-copies";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as holds from "@civicsmith/slice-litigation-holds";
import * as replies from "@civicsmith/slice-plan-replies";
import * as plans from "@civicsmith/slice-plans";
import * as stances from "@civicsmith/slice-project-stances";
import * as publicRead from "@civicsmith/slice-public-read";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as successes from "@civicsmith/slice-success-records";
import * as entities from "@civicsmith/substrate-entities";
import * as norms from "@civicsmith/substrate-norms";
import * as organisations from "@civicsmith/substrate-organisations";
import * as time from "@civicsmith/substrate-time";
import * as feed from "@civicsmith/ui-feed";
import { misnamed } from "@civicsmith/ui-shell";
import { actions } from "../src/actions.ts";
import { OPS } from "../src/ops.ts";
import { whenDay } from "../src/parts.ts";
import { startAction } from "../src/start-action.ts";
import { action, clock, drawn, judged, OWN, page, UNREAD, WENT, yes } from "./drawn.ts";

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const owners = {
    ...review,
    ...authority,
    ...instance,
    ...members,
    ...acting,
    ...keeping,
    ...dates,
    ...contents,
    ...counselPackets,
    ...determining,
    ...finding,
    ...filing,
    ...templating,
    ...guides,
    ...heldCopies,
    ...inquiry,
    ...holds,
    ...replies,
    ...plans,
    ...preparation,
    ...publicRead,
    ...questionReading,
    ...stances,
    ...successes,
    ...entities,
    ...norms,
    ...organisations,
    ...time,
    ...feed,
  };
  const ops = Object.fromEntries(Object.keys(OPS).map((name) => [name, owners[name as keyof typeof owners]]));
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// ---- the Action dashboard ----

const FEED = {
  items: [],
  next: null,
  sources: [],
  classes: { to_do: "read", noticed: "read", status: "read" },
  quieted: 0,
};
const listed = (...items: readonly object[]) => yes({ given: page(...items), each: [yes([])] });

// canon:9egx2d — The Action dashboard
test("the dashboard says whose move an action is, and its next date as a sentence with the law it comes from", () => {
  const theirs = action({ next: clock({}) });
  const { says } = drawn(actions, { readings: { all: listed(theirs), feed: yes(FEED), passed: yes(page()) } });
  assert.ok(says("screen.action.their-move"));
  assert.ok(says("screen.action.comes-them"));
  assert.ok(says("screen.due-date.set-by-law"));
  assert.ok(says("screen.actions.needs-none"));
});

// canon:tnxf4b — The removal of cited material is never silent
test("beside who holds an office and beside a date stands that something they were read in went, though nobody be named", () => {
  const says = (more: object) =>
    drawn(actions, { readings: { all: listed(action(more)) } }).says("screen.subject.removed-from-letter");
  assert.ok(!says({ next: clock({}) }));
  assert.ok(says({ next: clock({ removed: [WENT] }) }));
  assert.ok(says({ to: { is: "office", office: "ENT-1", heldBy: null, holderRemoved: [WENT] } }));
});

test("a kind goes by what the team's places call it, and by the product's own word only where they call it nothing", () => {
  const says = (label: string | null) =>
    drawn(actions, { readings: { all: listed(action({ label })) } }).says("screen.action.kind-other");
  assert.ok(says(null));
  assert.ok(!says("letter to a landlord"));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("a member is told what a court can reach before the record says that they were, as a reminder is asked for again", () => {
  const item = {
    ...{ id: "I1", kind: "action_date_reminder", class: "to_do", homes: { cases: [] }, snoozed: null, deadline: null },
    ...{ subject: { kind: "clock", id: "CLOCK-1", title: null }, instances: [], basis: { rests: [] }, whose: null },
    ...{ machineWork: false, summary: { code: "due", values: {} }, door: null },
    options: [{ op: { name: "remind_me" }, on: { kind: "clock", id: "CLOCK-1" } }],
  };
  const { says } = drawn(actions, {
    readings: { feed: yes({ ...FEED, items: [item] }), court: yes({ tell: true, told: [] }) },
  });
  assert.ok(says("screen.action.remind-again"));
  assert.ok(says("screen.setup.court-says"));
});

// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
test("a date that passed is told as nothing recorded, and never as a rule broken", () => {
  const passed = clock({ stands: "overdue" });
  const { says } = drawn(actions, {
    readings: { all: listed(action({ next: passed })), passed: yes(page(passed)) },
  });
  assert.ok(says("screen.action.passed-them"));
  assert.ok(says("screen.actions.passed-them"));
});

// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
test("an action whose risk nobody stated reads undetermined, whatever its kind's is", () => {
  const { says } = drawn(actions, {
    readings: {
      all: listed(action({ tier: { ofKind: "file_freely", stated: "undetermined", governs: "undetermined" } })),
    },
  });
  assert.ok(says("screen.action.tier-nobody"));
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what couldn't be read is never told as nothing", () => {
  const { says } = drawn(actions, {
    readings: { feed: yes({ ...FEED, classes: { ...FEED.classes, to_do: "failed" } }), passed: UNREAD, all: listed() },
  });
  assert.ok(says("screen.project-dashboard.next-untold"));
  assert.ok(!says("screen.actions.needs-none"));
  assert.ok(says("screen.project-dashboard.pressing-unread"));
});

// ---- Start an action ----

const KINDS = yes({
  kinds: ["records_request", "request_for_comment", "other"].map((kind) => ({
    kind,
    label: null,
    tier: "undetermined",
    evidenceSeeking: kind !== "other",
    recognition: false,
    guide: null,
    level: null,
    venue: null,
    laws: [],
  })),
});
const JUDGED = {
  refusedFor: [],
  kind: null,
  dates: [],
  rests: [],
  states: [],
  discloses: [],
  openWithOffice: [],
};
const READINGS = { own: yes([OWN]), kinds: KINDS, court: yes({ tell: false, told: [] }) };

// canon:hm51ea — Start an action
test("a records request is led to its own steps, and any other kind can be started here", () => {
  const request = drawn(startAction, {
    subject: OWN.project,
    readings: READINGS,
    memory: { kind: "records_request" },
  });
  assert.ok(request.says("screen.start-action.is-records"));
  assert.deepEqual(request.acts, []);
  const other = drawn(startAction, { subject: OWN.project, readings: READINGS, memory: { kind: "other" } });
  assert.ok(other.acts.includes("create_action"));
});

test("whoever is only invited to the project, or may not contribute, is offered nothing", () => {
  const invited = drawn(startAction, {
    subject: OWN.project,
    readings: { ...READINGS, own: yes([{ ...OWN, position: "invited" }]) },
    memory: { kind: "other" },
  });
  assert.ok(invited.says("screen.start-action.only-invited"));
  assert.deepEqual(invited.acts, []);
  const reader = drawn(startAction, { readings: READINGS, memory: { kind: "other" }, capabilities: [] });
  assert.deepEqual(reader.acts, []);
});

// canon:tnxf4b — The removal of cited material is never silent
test("that the record names no office for something stands with what went of it", () => {
  const { says } = drawn(startAction, {
    subject: OWN.project,
    readings: { ...READINGS, suggested: yes({ given: { offices: [], removed: [WENT] }, each: [] }) },
    memory: { kind: "other", whom: "office", about: { id: "ENT-3", name: "The logs" } },
  });
  assert.ok(says("screen.action.answers-for-none") && says("screen.subject.removed-from-letter"));
});

// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
test("a statement of Civicsmith's is put on it whole or not at all, and one that can't go is told beforehand with every way on", () => {
  const starting = (reads: object, refusedFor: readonly object[] = []) =>
    drawn(startAction, {
      subject: OWN.project,
      readings: {
        ...READINGS,
        ...{ judged: yes({ given: { ...JUDGED, refusedFor }, more: { "document:INFO-1": yes({ name: "Agenda" }) } }) },
        "stated:DET-1": yes({ determination: judged(reads) }),
      },
      memory: { kind: "other", rests: [{ id: "DET-1", kind: "determination", name: "", as: "rests_on" }] },
    });
  const offered = starting({});
  assert.ok(offered.says("screen.matter.states") && offered.says("screen.start-action.state-on"));
  assert.ok(!starting({ says: null }).says("screen.start-action.state-on"));
  const none = (reason: string, ...documents: readonly string[]) => ({
    code: "no_statement",
    items: ["DET-1", "NORM-1", ...documents],
    facts: [
      { name: "field", code: "states" },
      { name: "reason", code: reason },
    ],
  });
  const refused = starting({}, [none("no_case")]);
  assert.equal(refused.keys.filter((key) => key === "screen.matter.states").length, 2);
  assert.ok(refused.says("action.no_case") && refused.says("screen.start-action.statement-case"));
  assert.ok(refused.says("screen.start-action.statement-matter"));
  assert.ok(!refused.says("screen.start-action.judged-nothing"));
  const limited = starting({}, [none("not_publishable", "INFO-1")]);
  assert.ok(limited.says("action.not_publishable") && limited.says("screen.start-action.statement-documents"));
  assert.ok(!limited.says("screen.start-action.statement-case"));
});

// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
test("once it is started, how careful to be and each date is the member's own act, and that nothing was sent is said", () => {
  const { says, acts } = drawn(startAction, {
    subject: OWN.project,
    readings: {
      ...READINGS,
      started: yes({ given: { action: { ...action({}), laws: [], seen: "s" } }, each: [] }),
      clocks: yes(page()),
      proposed: yes({
        dates: [
          {
            proposed: "rule.1",
            entry: null,
            states: { says: "Their answer", basis: { basis: "rule" }, owedBy: "them" },
            due: {
              undetermined: true,
              code: "fact_absent",
              why: { code: "event_unresolved", fills: { event: "received" } },
              basisKind: "rule",
              lawSet: true,
            },
            removed: [],
          },
        ],
      }),
    },
    memory: { started: "ACTN-1" },
  });
  assert.ok(says("screen.start-action.nothing-sent"));
  assert.ok(says("screen.action.start-wanted"));
  assert.deepEqual(acts, ["change_with_reason", "state_clock", "state_clock"]);
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("a day a member gives goes with the time zone of the team's place, and never without one", () => {
  assert.deepEqual(whenDay(yes({ zone: "America/Los_Angeles" }), "2026-10-13"), {
    at: { value: "2026-10-13", precision: "day", zone: "America/Los_Angeles" },
  });
  assert.deepEqual(whenDay(yes({ zone: null }), "2026-10-13"), { missing: "screen.subject.zone-needed" });
});
