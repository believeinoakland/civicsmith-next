// What a member says of a reply and opens from it; and what the team promised.
import assert from "node:assert/strict";
import { questionOf } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type World } from "@civicsmith/world";
import { inquiriesOf, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  type ArisenAsked,
  askFromAction,
  type ChangeIn,
  changeIn,
  endPromise,
  entryOf,
  layOutReply,
  linkArisen,
  linkedTo,
  markReplyPressure,
  recordNoResponse,
  recordPromise,
  repliesMarked,
  sayNotQuotable,
} from "../../contract.ts";
import {
  above,
  actionsOf,
  changeFor,
  code,
  day,
  declareMeeting,
  fields,
  received,
  sent,
  shown,
  started,
  words,
  world,
} from "./world.ts";

const seenOf = async (w: World, action: string) => (await shown(w, action)).seen;

export const Cases = casesObject({
  // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
  // canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a reply to a request for comment is laid out by the claims the action names, by a member or in an act above": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const claim = await opened(w, "Was the lease published?");
    const other = await opened(w, "Was the pier let?");
    const rests = [{ on: { question: claim }, as: "advances" }] as const;
    const { action } = await started(w, office, { kind: "request_for_comment", rests });
    const { entry } = await received(w, action);
    const bears = (of: string) => ({ claim: of, bearing: "not_addressed", note: words("They pass over it.") }) as const;
    const lay = async (claims: readonly ReturnType<typeof bears>[], on: string = entry) =>
      code(await w.ask("ann", layOutReply, { entry: on, seen: await seenOf(w, action), claims }));

    const seen = await seenOf(w, action);
    assert.equal(await lay([bears(other)]), "claim_unknown");
    assert.equal(await lay([bears(claim), bears(claim)]), "too_many");
    assert.equal(await lay([bears(claim)], (await sent(w, action)).entry), "not_a_reply_to_comment");
    assert.equal(await lay([bears(claim)]), "done");
    assert.equal(await w.refused("ann", layOutReply, { entry, seen, claims: [] }), "action_moved");
    const change = async (one: ChangeIn, reason: string | null = null, of = action) => {
      const read = await seenOf(w, of);
      const why = reason === null ? null : words(reason);
      return above(w, "ann", (tx, ctx) =>
        changeIn(actionsOf(w), tx, ctx, { action: of, seen: read, change: one, reason: why }),
      );
    };
    const brings = { ...bears(claim), bearing: "new_evidence" } as const;
    value(await change({ set: "layout", entry, claims: [brings] }));
    const laid = value(entryOf(actionsOf(w), await w.as("ann"), entry)).claims;
    assert.deepEqual(
      laid?.map((one) => [one.claim, one.bearing, one.note?.words]),
      [[claim, "new_evidence", "They pass over it."]],
    );
    value(await change({ set: "name", name: words("A word on the lease") }));
    const bare = await change({ set: "tier", tier: "file_freely" });
    assert.deepEqual([code(bare), fields(bare)], ["text_malformed", ["reason"]]);
    value(await change({ set: "tier", tier: "file_freely" }, "Asking is free."));
    assert.deepEqual(
      [(await shown(w, action)).name.words, (await shown(w, action)).tier.stated],
      ["A word on the lease", "file_freely"],
    );

    const says = { entry, says: "Not for quotation." };
    assert.equal((await w.done("ann", sayNotQuotable, says)).entry.notQuotable, "Not for quotation.");
    assert.equal((await w.done("ann", sayNotQuotable, { entry, says: null })).entry.notQuotable, null);
    const request = await started(w, office);
    const reply = await received(w, request.action);
    assert.equal(await w.refused("ann", sayNotQuotable, { ...says, entry: reply.entry }), "not_a_reply_to_comment");

    await declareMeeting(w);
    const seeks = [{ progression: "port-meeting", of: await entity(w, "body", "The Port Board"), stage: "agenda" }];
    value(await change({ set: "seeks", seeks }, null, request.action));
    assert.deepEqual((await shown(w, request.action)).seeks, seeks);
  },
  // canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
  // canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
  "a project or a question that arose from a reply is linked by a member who takes part in both": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const { entry } = await received(w, action);
    const question = await opened(w, "Was the refusal lawful?");
    const link = (arisen: ArisenAsked) => ({ entry, arisen });
    await w.done("ann", linkArisen, link({ project: DUES }));
    const { entry: linked } = await w.done("ann", linkArisen, link({ question }));
    assert.deepEqual(linked.arisen, [{ project: DUES }, { question }]);
    assert.deepEqual(linkedTo(actionsOf(w), DUES), [TIPS]);
    assert.equal(await w.refused("bo", linkArisen, link({ project: DUES })), "not_a_participant");
    assert.equal(await w.refused("ann", linkArisen, link({ question: entry })), "question_unknown");
  },
  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "a question is opened from an action or a reply of it, in its project, each asking its own": async (state, env) => {
    const w = world(state, env);
    const jane = await entity(w, "person", "Jane Q. Smith");
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const { entry } = await received(w, action);
    const ask = (asks: string, of: string | null, acknowledged: readonly string[] = []) => ({
      ...{ from: { action, entry: of }, asks: words(asks), acknowledged },
    });
    const named = "Did Jane Q. Smith write this?";
    assert.equal(await w.refused("ann", askFromAction, ask(named, entry)), "person_unacknowledged");
    const { question } = await w.done("ann", askFromAction, ask(named, entry, [jane]));
    const again = await w.done("ann", askFromAction, ask("Is this pressure?", entry));
    await w.done("ann", askFromAction, ask("Is this pressure?", null));
    const ann = await w.as("ann");
    assert.deepEqual(value(entryOf(actionsOf(w), ann, entry)).arisen, [{ question }, { question: again.question }]);
    assert.equal(questionOf(inquiriesOf(w), await w.as("cy"), question).ok, true);
    // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
    value(await changeFor(w, action, { set: "reply_owed", owed: true }));
    const { entry: sending } = await sent(w, action, { at: day("2026-05-10") });
    const silence = { action, on: "2026-05-20", to: sending, note: null };
    const { entry: silent } = (await w.done("ann", recordNoResponse, silence)).entry;
    const late = await w.done("ann", askFromAction, ask("Was the silence lawful?", silent));
    assert.deepEqual(value(entryOf(actionsOf(w), ann, silent)).arisen, [late]);
    assert.equal(await w.refused("ann", linkArisen, { entry: silent, arisen: late }), "entry_unknown");
    const elsewhere = await started(w, await entity(w, "office", "Town Clerk"));
    const wrong = { ...ask("Is this pressure?", entry), from: { action: elsewhere.action, entry } };
    assert.equal(await w.refused("ann", askFromAction, wrong), "entry_unknown");
  },
  // canon:2ch1t7 — Pressure is evidence
  "a reply is marked as pressure, or as none after all": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const { entry } = await received(w, action);
    const marks = () => repliesMarked(actionsOf(w), null, 10).marked.map(({ kind }) => kind);
    const pressure = { kind: "retaliation", note: words("They end the permit.") } as const;
    const { marked } = await w.done("ann", markReplyPressure, { entry, pressure });
    assert.deepEqual([marked?.kind, marked?.by, marks()], ["retaliation", "ann", ["retaliation"]]);
    assert.equal((await w.done("bo", markReplyPressure, { entry, pressure: null })).marked, null);
    assert.deepEqual(marks(), []);
    const { entry: sending } = await sent(w, action);
    assert.equal(await w.refused("ann", markReplyPressure, { entry: sending, pressure }), "entry_unknown");
  },
  // canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
  "a promise is on the action until a member ends it, once": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const says = words("We name nobody.");
    const { promise } = await w.done("ann", recordPromise, { action, kind: "anonymity", says });
    assert.deepEqual((await shown(w, action, "bo")).promises, [promise]);
    const why = words("They spoke in public.");
    assert.equal(await w.refused("cy", endPromise, { promise: promise.promise, why }), "promise_unknown");
    const ended = await w.done("bo", endPromise, { promise: promise.promise, why });
    assert.deepEqual([ended.promise.ended?.by, ended.promise.ended?.why.words], ["bo", why.words]);
    assert.equal(await w.refused("ann", endPromise, { promise: promise.promise, why }), "promise_unknown");
  },
});
