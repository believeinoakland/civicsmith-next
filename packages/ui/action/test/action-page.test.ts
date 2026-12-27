// What Action says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { action as screen } from "../src/action.ts";
import { action, clock, drawn, OWN, page, words, yes } from "./drawn.ts";

const DAY = { value: "2026-10-02", precision: "day", zone: "America/Los_Angeles" };
/** The action as its page reads it. */
const whole = (more: object = {}) =>
  yes({
    given: {
      action: {
        ...action({}),
        ...{ asks: words("The logs"), copied: [], partners: [], contact: null, press: null, laws: [], rests: [] },
        ...{ claimsBreach: false, override: null, discloses: [], thanksFor: null, seeks: [], replyOwed: null },
        ...{
          stake: null,
          follows: null,
          followedBy: [],
          step: null,
          from: null,
          promises: [],
          outcome: null,
          seen: "s",
        },
        ...more,
      },
    },
    more: { kinds: yes({ kinds: [] }), labels: yes([]) },
  });
const letter = (more: object) => ({
  ...{ entry: "CORR-1", action: "ACTN-1", is: "sent", at: DAY, by: "Email", held: { account: words("I sent it.") } },
  ...{ note: null, stage: null, stageInLaw: null, answers: null, spokenBy: null, receipt: null, saidBy: null },
  ...{ came: null, decided: null, fee: null, pressure: null, claims: null, notQuotable: null, arisen: [] },
  ...{ stands: true, takenBack: null, expunged: false, withheld: false, recordedBy: "ana", recordedAt: DAY.value },
  ...more,
});
const REPLY = { entry: "CORR-2", is: "received", by: null, answers: "CORR-1", saidBy: "addressee", came: "to_us" };
const letters = (...items: readonly object[]) => yes({ given: page(...items), more: {} });
const proposing = (...all: readonly object[]) => yes({ given: all, more: {} });
const READINGS = {
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
  ...{ letters: letters(), clocks: yes(page()), proposed: yes({ dates: [] }), proposals: proposing() },
  ...{ holds: yes({ ...page(), unseen: [] }), invited: yes({ given: [], more: {} }) },
};
const shown = (more: { readonly readings?: object; readonly memory?: object; readonly capabilities?: string[] }) =>
  drawn(screen, {
    subject: "ACTN-1",
    ...more,
    readings: { ...READINGS, whole: whole(), ...more.readings },
  });

// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
test("a date of theirs that passed leads to a question about the silence, and one of the team's own doesn't", () => {
  const late = (owedBy: string) =>
    shown({ readings: { clocks: yes(page(clock({ stands: "overdue", owedBy }))) } }).says("screen.action.silence-says");
  assert.ok(late("them"));
  assert.ok(!late("us"));
});

// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
test("a confidential action says so, with what ending that would do", () => {
  const { says } = shown({ readings: { whole: whole({ confidential: true }) } });
  assert.ok(says("screen.action.is-confidential"));
  assert.ok(says("screen.action.confidential-off-says"));
});

// canon:7vkb7r — Litigation hold
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a hold is told, and one that can't be told of is never told as none", () => {
  assert.ok(shown({ readings: { whole: whole({ held: true }) } }).says("screen.action.on-hold"));
  assert.ok(shown({ readings: { whole: whole({ held: null }) } }).says("screen.action.hold-untold"));
});

// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
test("a claim that nothing established carries is said first, with its ground", () => {
  const override = {
    ground: { ground: "legal_deadline", cites: words("Gov. Code § 54960.1"), day: "2026-10-20" },
    ...{ reason: words("The day is near."), by: "ana", at: "2026-10-04T16:12:00.000Z", carriedSince: false },
  };
  const { says, keys } = shown({ readings: { whole: whole({ claimsBreach: true, override }) } });
  assert.ok(says("screen.action.unestablished"));
  assert.ok(keys.indexOf("screen.action.unestablished") < keys.indexOf("screen.action.about"));
});

// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
test("a silence is recorded only where a reply is owed, and only of what nobody answered", () => {
  const silent = (replyOwed: boolean | null, ...all: readonly object[]) =>
    shown({
      readings: { whole: whole({ replyOwed }), letters: letters(...all) },
      memory: { recording: "none" },
    }).acts.includes("record_no_response");
  assert.ok(silent(true, letter({})));
  assert.ok(!silent(null, letter({})));
  assert.ok(!silent(true, letter({}), letter(REPLY)));
});

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
test("what recording a reply would start stands before it is recorded, and what it did start after", () => {
  const before = yes({ given: { plans: ["PLAN-1"], takes: { estimate: { known: false } } }, more: {} });
  const first = shown({ readings: { before }, memory: { recording: "received" } });
  assert.ok(first.says("screen.action.runs-start"));
  assert.ok(first.says("screen.action.runs-no-estimate"));
  assert.ok(first.acts.includes("record_received"));
  const started = yes({ given: { plans: [{ plan: "PLAN-1", run: "RUN-1" }] }, more: {} });
  assert.ok(shown({ readings: { started }, memory: { recorded: "CORR-2" } }).says("screen.action.run-started"));
});

// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
test("a legal threat stands apart from the other letters and leads to the hold", () => {
  const pressure = { kind: "legal", note: words("They would sue."), by: "ana", at: "2026-10-04T16:12:00.000Z" };
  const { says } = shown({ readings: { letters: letters(letter({}), letter({ ...REPLY, pressure })) } });
  assert.ok(says("screen.action.pressure"));
  assert.ok(says("screen.action.threat-says"));
});

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("a proposal is shown whole and as nobody's decision, and only this action's are", () => {
  const proposal = { action: "ACTN-1", propose: "tier", tier: "file_freely", why: "It is routine." };
  const held = { id: "P1", request: null, proposal, by: "assistant", machine: true, at: "2026-10-04T16:12:00.000Z" };
  const { says, acts } = shown({ readings: { proposals: proposing(held) } });
  assert.ok(says("screen.action.proposal-not-yet"));
  assert.ok(acts.includes("accept_for_action"));
  const other = { ...held, proposal: { ...proposal, action: "ACTN-9" } };
  assert.ok(!shown({ readings: { proposals: proposing(other) } }).says("screen.action.proposal-not-yet"));
});

test("whoever takes no part in its project reads it and is offered nothing", () => {
  const { says, acts } = shown({ readings: { own: yes([]), letters: letters(letter({})) } });
  assert.ok(says("screen.action.not-in-project"));
  assert.deepEqual(acts, []);
});

// canon:9k444v — Skeleton
test("whoever is invited and has not joined finds it in short form, with joining", () => {
  const outline = { action: "ACTN-1", kind: "other", to: { is: "undetermined" }, state: "awaiting" };
  const { says, acts } = shown({
    readings: {
      whole: { is: "refused", refusal: { code: "action_unknown" }, op: null },
      invited: yes({ given: [{ ...OWN, position: "invited" }], more: { [OWN.project]: yes(page(outline)) } }),
    },
  });
  assert.ok(says("screen.action.join-says"));
  assert.deepEqual(acts, ["join_project"]);
});

// canon:59z3wa — An action's states
test("one that has ended says what came of it, and can only be taken up again", () => {
  const { says } = shown({
    readings: {
      whole: whole({ state: "resolved", move: "nobody", resolution: "completed", outcome: words("The story ran.") }),
    },
  });
  assert.ok(says("screen.action.outcome-is"));
  assert.ok(says("screen.action.take-up"));
  assert.ok(!says("screen.action.move-resolved-means"));
});
