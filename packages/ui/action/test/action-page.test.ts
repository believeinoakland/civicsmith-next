// What Action says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { action as screen } from "../src/action.ts";
import { CARRIED, clock, drawn, judged, OWN, page, STATED, UNREAD, whole, words, yes } from "./drawn.ts";

const DAY = { value: "2026-10-02", precision: "day", zone: "America/Los_Angeles" };
const letter = (more: object) => ({
  ...{ entry: "CORR-1", action: "ACTN-1", is: "sent", at: DAY, by: "Email", held: { account: words("I sent it.") } },
  ...{ note: null, stage: null, stageInLaw: null, answers: null, spokenBy: null, receipt: null, saidBy: null },
  ...{ came: null, decided: null, fee: null, pressure: null, claims: null, notQuotable: null, arisen: [] },
  ...{
    stands: true,
    takenBack: null,
    expunged: false,
    passageRemoved: null,
    withheld: false,
    recordedBy: "ana",
    recordedAt: DAY.value,
  },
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

// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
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

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
test("what Civicsmith states in it stands whole with how that stands now, and nothing where it is withheld", () => {
  const carrying = (more: object, says: string | null = STATED) =>
    shown({
      readings: {
        whole: whole(
          { states: [{ ...CARRIED, gave: "not_followed", part: null, stands: "stands", ...more }] },
          { "determination:DET-1": yes({ given: { determination: judged({ says }) }, more: {} }) },
        ),
      },
    });
  const stands = carrying({});
  assert.ok(stands.says("screen.matter.states") && stands.says("action.stands"));
  assert.ok(carrying({ stands: "moved" }).says("action.moved"));
  assert.ok(!carrying({ gave: null, stands: null }).says("screen.matter.states"));
  assert.ok(!carrying({ stands: "gone" }, null).says("screen.matter.states"));
});

// canon:tnxf4b — The removal of cited material is never silent
test("a letter out of whose file a passage was removed since says so, with the fingerprint of what was sent", () => {
  const sent = letter({ held: { document: "INFO-1" } });
  const gone = { ...sent, passageRemoved: { came: "ab", removedOn: ["2026-10-20"] } };
  const says = (one: object) =>
    ["screen.subject.removed-from-letter", "screen.action.file-as-sent"].map(
      shown({ readings: { letters: letters(one) } }).says,
    );
  assert.deepEqual(says(sent), [false, false]);
  assert.deepEqual(says(gone), [true, true]);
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

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a proposal set aside stands apart with its reason and can still be taken up, and one taken up since can't", () => {
  const at = "2026-10-04T16:12:00.000Z";
  const proposal = { action: "ACTN-1", propose: "tier", tier: "file_freely", why: "It is routine." };
  const held = { id: "P1", request: null, proposal, by: "assistant", machine: true, at };
  const aside = { by: "mai", at, reason: "Ask counsel first." };
  const showing = (reading: object) => shown({ readings: { whole: whole({}, { aside: reading }) } });
  const apart = showing(proposing({ ...held, aside }));
  assert.ok(apart.says("screen.shell.aside-count") && apart.says("screen.shell.aside-by"));
  assert.ok(apart.acts.includes("accept_for_action") && !apart.acts.includes("set_action_proposal_aside"));
  assert.ok(!apart.says("screen.action.proposal-not-yet"));
  const taken = showing(proposing({ ...held, aside, taken: { by: "ana", at } }));
  assert.ok(taken.says("screen.shell.aside-taken") && !taken.acts.includes("accept_for_action"));
  assert.ok(showing(UNREAD).says("screen.action.aside-unread"));
});

test("whoever takes no part in its project reads it and is offered nothing", () => {
  const { says, acts } = shown({ readings: { own: yes([]), letters: letters(letter({})) } });
  assert.ok(says("screen.action.not-in-project"));
  assert.deepEqual(acts, []);
});

// canon:9k444v — Skeleton
test("whoever is invited and has not joined finds it in short form, with joining", () => {
  const outline = { action: "ACTN-1", kind: "other", label: null, to: { is: "undetermined" }, state: "awaiting" };
  const { says, acts } = shown({
    readings: {
      whole: { is: "refused", refusal: { code: "action_unknown" }, op: null },
      invited: yes({
        given: [{ ...OWN, position: "invited" }],
        more: { [OWN.project]: yes({ given: page(outline), each: [] }) },
      }),
    },
  });
  assert.ok(says("screen.action.join-says"));
  assert.deepEqual(acts, ["join_project"]);
});

// canon:343836 — A write over a stale base is never silently applied
test("a part that somebody else changed since its form began is begun again before it can be recorded", () => {
  const copied = (now: readonly string[]) =>
    shown({
      readings: { whole: whole({ copied: now }) },
      memory: { part: "copied", began: JSON.stringify(["ENT-5"]), offices: [{ id: "ENT-5", name: "Clerk" }] },
    });
  assert.ok(!copied(["ENT-5"]).says("screen.action.part-stale"));
  assert.ok(copied(["ENT-5", "ENT-6"]).says("screen.action.part-stale"));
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
