// What was sent, what came back and what never came; what members make of a reply; and what it sets off.
import assert from "node:assert/strict";
import { stepFinds } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asking, dated, MINE, PAGE, received, replying, said, sending, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:59z3wa — An action's states
  // canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
  // canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
  "what is sent and what comes back move an action, and silence is recorded only of somebody who owes a reply": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    const sent = await w.send(action);
    assert.equal((await w.shown(action)).state, "awaiting");
    assert.equal(sent.by, "By hand");
    await w.reply(action, { saidBy: { undetermined: said("The letter bears no name.") } });
    assert.equal((await w.shown(action)).state, "awaiting");
    const answer = await w.reply(action);
    assert.equal(answer.answers, sent.entry);
    assert.equal((await w.shown(action)).state, "active");
    const none = await w.done("ann", C.recordNoResponse, { action, on: "2026-12-22", to: sent.entry, note: null });
    assert.deepEqual([none.entry.is, none.entry.held, none.entry.answers], ["no_response", null, sent.entry]);

    const open = await w.begin(office, { replyOwed: null });
    const first = await w.send(open.action);
    assert.equal((await w.shown(open.action)).state, "active");
    const silence = { action: open.action, on: "2026-12-22", to: first.entry, note: null };
    assert.equal(await w.refused("ann", C.recordNoResponse, silence), "no_reply_owed");
    // One said to have happened tomorrow has not.
    assert.equal(
      await w.refused("ann", C.recordSent, { ...sending(action), at: "2026-12-24T10:00:00Z" }),
      "day_malformed",
    );
  },

  // canon:59z3wa — An action's states
  // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
  "one recorded by mistake is taken back, counts for nothing, and lets the action be addressed anew": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const other = await w.entity("office", "Town Counsel");
    const { action } = await w.begin(office);
    const { entry, next } = await w.send(action, { next: dated("2026-12-30") });
    assert.notEqual(next, null);
    const to = async () => {
      const { seen } = await w.shown(action);
      return w.refused("ann", C.changeAction, {
        action,
        seen,
        change: { set: "to", to: { is: "office", office: other } },
      });
    };
    assert.equal(await to(), "addressee_fixed");
    const back = await w.done("ann", C.takeBackEntry, { entry, reason: said("It went to somebody else.") });
    assert.deepEqual([back.entry.stands, back.entry.takenBack?.why.words], [false, "It went to somebody else."]);
    assert.equal((await w.shown(action)).state, "planned");
    const [clock] = (await w.done("ann", C.clocks, { ...CLOCKS, action })).items;
    assert.equal(clock?.stands, "taken_back");
    assert.equal(await to(), "accepted");
    assert.equal(await w.refused("ann", C.takeBackEntry, { entry, reason: said("Again.") }), "entry_unknown");
  },

  // canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
  // canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a reply keeps its outcome with the office's words, its fee exactly, and a stage its law has": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office);
    const laws = [{ level: "state", citation: said("Test Stat. § 1.100"), norm: null }] as const;
    const reason = said("They answer under it.");
    await w.done("ann", C.changeWithReason, { action, seen, change: { set: "laws", laws }, reason });
    const decided = {
      outcome: "denied",
      officeSays: "Withheld in full",
      status: null,
      exemptions: "§ 1.120(c)",
      noneExists: false,
    } as const;
    const fee = { amount: "12.50", currency: "USD", basis: "25 pages at 50 cents", revises: null };
    const made = await w.reply(action, { stage: "denial", decided, fee });
    assert.deepEqual(made.decided, decided);
    assert.deepEqual(made.fee, fee);
    assert.equal(made.stageInLaw, true);
    const code = (given: Partial<C.ReceivedAsked>) =>
      w.refused("ann", C.recordReceived, { ...replying(action), ...given });
    assert.equal(await code({ stage: "extension" }), "stage_refused");
    assert.equal(await code({ stage: "acknowledgment" }), "accepted");
    assert.equal(await code({ decided: { ...decided, status: "upheld" } }), "status_unknown");
    assert.equal(await code({ fee: { ...fee, amount: "12,50" } }), "amount_malformed");
    assert.equal(await code({ came: "found_elsewhere" }), "document_missing");
    const letter = await w.begin(office, { kind: "bylaw_complaint" });
    assert.equal(
      await w.refused("ann", C.recordSent, { ...sending(letter.action), stage: "request" }),
      "stage_refused",
    );
  },

  // canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
  // canon:m3nb22 — A count is a disclosure
  "an office's replies are its own words alone, counted through the reader's sight": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const paper = await w.entity("body", "Harbour Gazette");
    const open = await w.begin(office);
    await w.send(open.action);
    await w.reply(open.action);
    await w.reply(open.action, { saidBy: { other: paper } });
    await w.reply(open.action, { saidBy: { undetermined: said("Nobody signed it.") } });
    const hidden = await w.begin(office, { project: MINE });
    await w.send(hidden.action);
    await w.reply(hidden.action);
    const waiting = await w.begin(office);
    await w.send(waiting.action);
    const read = async (who: "ann" | "bo") => {
      const { items, ...counts } = await w.done(who, C.responsesOf, { office, ...PAGE });
      return [items.length, counts.replies, counts.speakerUndetermined, counts.waiting, counts.unanswered];
    };
    assert.deepEqual(await read("ann"), [2, 2, 1, 1, 0]);
    assert.deepEqual(await read("bo"), [1, 1, 1, 1, 0]);
  },

  // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
  // canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
  // canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
  "a reply to a request for comment is laid out by claim, over what the member read, and told to who signs": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const claim = await w.open("Did the clerk hold the lease back?");
    const other = await w.open("Was the vote noticed?");
    const { action } = await w.begin(office, {
      kind: "request_for_comment",
      rests: [{ on: { question: claim }, as: "advances" }],
    });
    await w.send(action, { next: dated("2026-12-30") });
    const { entry } = await w.reply(action);
    const { seen } = await w.shown(action);
    const lay = (asked: string, read: string) =>
      w.refused("ann", C.layOutReply, {
        entry,
        seen: read,
        claims: [{ claim: asked, bearing: "new_evidence", note: said("They sent the minutes.") }],
      });
    assert.equal(await lay(other, seen), "claim_unknown");
    assert.equal(await lay(claim, seen), "accepted");
    assert.equal(await lay(claim, seen), "action_moved");
    await w.done("ann", C.sayNotQuotable, { entry, says: "Not for attribution." });
    const [request] = C.openRequestsFor(w.actions, await w.as("ann"), [claim as never]) ?? [];
    assert.deepEqual(
      request?.replies.map(({ answers, quotable }) => [answers, quotable]),
      [[[{ claim, bearing: "new_evidence" }], false]],
    );
    assert.notEqual(request?.closes, null);
    assert.deepEqual(C.openRequestsFor(w.actions, await w.as("ann"), [other as never]), []);
    // One made confidential is in no line that a signer is shown.
    const change = { set: "confidential", confidential: true } as const;
    const now = (await w.shown(action)).seen;
    await w.done("ann", C.changeWithReason, { action, seen: now, change, reason: said("They asked for that.") });
    assert.deepEqual(C.openRequestsFor(w.actions, await w.as("ann"), [claim as never]), []);
  },

  // canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  // canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
  "a question opened from a reply is linked to it, and a project linked by one is re-examined with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const person = await w.entity("person", "Pat Doe");
    const { action } = await w.begin(office, { project: TIPS });
    await w.send(action);
    const { entry } = await w.reply(action);
    const from = { action, entry } as const;
    const asks = said(`Did ${person} sign the lease?`);
    const warned = await w.ask("ann", C.askFromAction, { from, asks, acknowledged: [] });
    assert.deepEqual(warned.ok ? null : warned.code, "person_unacknowledged");
    const { question } = await w.done("ann", C.askFromAction, { from, asks, acknowledged: [person] });
    await w.done("ann", C.linkArisen, { entry, arisen: { project: MINE } });
    const shown = (who: "ann" | "bo") => w.entries(action, who).then((all) => all.at(-1)?.arisen);
    assert.deepEqual(await shown("ann"), [{ question }, { project: MINE }]);
    // That a hidden project arose from it is told to nobody who may not see the project.
    assert.deepEqual(await shown("bo"), [{ question }]);
    const later = await w.begin(office, { project: MINE });
    await w.reply(later.action);
    const { responses } = C.responsesAfter(w.actions, null, 10);
    assert.deepEqual(
      responses.map(({ project, linked }) => [project, linked]),
      [
        [TIPS, [MINE]],
        [MINE, [TIPS]],
      ],
    );
  },

  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "what comes back to a request a step started is the step's product": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const planned = await w.step("Ask for the lease.", false);
    assert.equal(await w.refused("ann", C.createAction, { ...asking(office), forStep: planned }), "step_not_started");
    const step = await w.step("Look through the council agendas of March.", true);
    const { action } = await w.begin(office, { forStep: step });
    const document = await w.read("The minutes of 3 March");
    const { entry } = await w.reply(action, { held: { document } });
    const finds = async () =>
      (await w.done("ann", stepFinds, { step, ...PAGE })).items.flatMap((one) =>
        one.found === "product" && "record" in one.product ? [one.product.record] : [],
      );
    assert.deepEqual(await finds(), [document]);
    // The same document is not entered twice.
    assert.equal(await w.refused("ann", C.recordReceived, { ...replying(action), held: { document } }), "entry_held");
    assert.equal((await w.entries(action)).at(-1)?.entry, entry);
  },

  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  "a reply stands whatever its follower does, which is given it once with the member's own context": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const calls: string[] = [];
    const follow: C.ReplyFollower = async (ctx, { action }) => {
      calls.push(`${ctx.caller} ${action}`);
      throw new Error("the follower failed");
    };
    assert.ok(C.registerReplyFollower(w.actions, follow).ok);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    await w.reply(action, {}, "bo");
    await w.settle();
    assert.deepEqual(calls, [`bo ${action}`]);
    assert.equal((await w.entries(action)).length, 1);
  },

  // canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
  // canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
  "a receipt recorded later stands in place of the one before, and a rule's date waits for it": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    const { entry } = await w.send(action);
    const proposed = async () =>
      (await w.done("ann", C.clocksProposed, { action })).dates.find((one) =>
        one.proposed.startsWith("rule:records_answer"),
      );
    const wanting = await proposed();
    assert.deepEqual(Reflect.get(wanting?.due ?? {}, "code"), "anchor_undetermined");
    assert.deepEqual(Reflect.get(wanting?.due ?? {}, "why"), {
      code: "anchor_open_end",
      fills: { starts: "received" },
    });
    await w.done("ann", C.recordReceipt, { entry, receipt: received("2026-12-21T15:00:00Z") });
    const later = await w.done("ann", C.recordReceipt, { entry, receipt: received("2026-12-22T08:00:00Z") });
    assert.deepEqual([later.entry.receipt?.at, later.entry.receipt?.means], ["2026-12-22T08:00:00Z", "A stamped copy"]);
    assert.ok("due" in ((await proposed())?.due ?? {}));
  },

  // canon:mdzrps — A published case's record of actions holds the team's outward acts only
  // canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
  // canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  "a case is told what went out and how it ended, and never what stays inside": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const outlet = await w.entity("body", "Harbour Gazette");
    const asked = await w.begin(office, { project: TIPS });
    await w.send(asked.action);
    await w.begin(office, { project: TIPS, name: said("Never sent") });
    const press = { is: "press", role: "editor", outlet, name: "Robin Quill" } as const;
    const story = await w.begin(office, {
      project: TIPS,
      kind: "other",
      name: said("A word with Robin Quill"),
      to: press,
    });
    await w.send(story.action, { at: "2026-12-21T16:00:00Z" });
    const { seen } = await w.shown(story.action);
    const withdrawn = { to: "resolved", as: "withdrawn", outcome: null } as const;
    await w.done("ann", C.moveAction, {
      action: story.action,
      seen,
      move: withdrawn,
      reason: said("The editor left."),
    });
    const claim = {
      ...asking(office),
      project: TIPS,
      kind: "bylaw_complaint",
      claimsBreach: true,
      name: said("The unnoticed vote"),
    };
    const ground = { ground: "legal_deadline", cites: said("P.E.B.L. § 9"), day: "2026-12-29" } as const;
    const breach = await w.begin(office, { ...claim, override: { ground, reason: said("Time runs out.") } });
    await w.send(breach.action, { at: "2026-12-21T17:00:00Z" });
    const read = async () =>
      C.outwardActs(w.actions)(await w.as("ann"), TIPS, { draft: "DRAFT-1" as never, case: null });
    const told = await read();
    assert.deepEqual(
      told?.acts.map(({ is, what }) => [is, what]),
      [
        ["evidence_seeking", "The harbour lease"],
        ["act", "other"],
        ["act", "The unnoticed vote"],
        ["stopped_pursuing", "other"],
      ],
    );
    assert.equal(told?.risk, "undetermined");
    const now = (await w.shown(breach.action)).seen;
    const tier = { set: "tier", tier: "file_with_caution" } as const;
    await w.done("ann", C.changeWithReason, {
      action: breach.action,
      seen: now,
      change: tier,
      reason: said("It can be refused."),
    });
    assert.equal((await read())?.risk, "file_with_caution");
    assert.equal(
      await C.outwardActs(w.actions)(await w.as("cy"), TIPS, { draft: "DRAFT-1" as never, case: null }),
      null,
    );
    w.here.counsel.add(TIPS);
    assert.equal(await read(), null);
  },

  // canon:yref5t — A body's duty to respond is triggered by the team's own request
  // canon:xjcen7 — The team's own confirming letter is not the body's confirmation
  // canon:zs5006 — The body's response is evidence, and the team's own act never is
  "what the team sent is known as its own act, whoever may see it, and a reply never is": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office, { project: MINE });
    const letter = await w.read("We confirm what you said on Monday.");
    const answer = await w.read("We said no such thing.");
    const { entry } = await w.send(action, { held: { document: letter } });
    const back = await w.reply(action, { held: { document: answer } });
    const own = C.ownActsReader(w.actions);
    assert.deepEqual(own([action, entry, letter, back.entry, answer] as never), [true, true, true, false, false]);
    const check = C.ownSendingCheck(w.actions);
    assert.deepEqual([check(await w.as("dee"), letter), check(await w.as("ann"), answer)], ["team_sending", null]);
  },
});
const CLOCKS = { project: null, action: null, owedBy: null, stands: null, ...PAGE } as const;
