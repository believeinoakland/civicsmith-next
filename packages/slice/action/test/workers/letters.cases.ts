// What was sent, what came back and what never came, as a member records it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { recordNoResponse, recordReceipt, takeBackEntry } from "../../contract.ts";
import {
  changeFor,
  code,
  day,
  fields,
  LEFT,
  receive,
  received,
  send,
  sent,
  shown,
  started,
  words,
  world,
} from "./world.ts";

export const Cases = casesObject({
  // canon:1j8n2m — A records request and its reply are one round trip
  // canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
  "a request and its reply are recorded as they were, and move the action": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"), { replyOwed: true });
    const { document } = await bring(w, "The answer of the harbour master.");
    const account = { account: words("The clerk stamped it.") };
    const receipt = { at: day("2026-05-02"), how: "served", means: "by hand", on: "The clerk", held: account } as const;
    const request = await sent(w, action, { stage: "request", spokenBy: "bo", receipt });
    assert.deepEqual(
      [request.is, request.by, request.stage, request.spokenBy, request.receipt?.on],
      ["sent", "by e-mail", "request", "bo", "The clerk"],
    );
    assert.equal((await shown(w, action)).state, "awaiting");
    const reply = await received(w, action, {
      ...{ at: day("2026-05-05"), held: { document }, stage: "denial", answers: request.entry },
      decided: {
        outcome: "denied",
        officeSays: " Not held here. ",
        status: "declined",
        exemptions: null,
        noneExists: true,
      },
      fee: { amount: "120.50", currency: "cad", basis: "Two hours", revises: null },
      pressure: { kind: "legal", note: words("They name a lawyer.") },
    });
    assert.deepEqual(
      [reply.answers, reply.decided?.officeSays, reply.fee, reply.pressure?.kind],
      [
        request.entry,
        "Not held here.",
        { amount: "120.50", currency: "CAD", basis: "Two hours", revises: null },
        "legal",
      ],
    );
    assert.equal((await shown(w, action)).state, "active");
    const again = await sent(w, action, { at: day("2026-05-06"), stage: "reconsideration", answers: reply.entry });
    assert.equal(again.answers, reply.entry);
  },
  // canon:30y5b7 — At a meeting a member speaks for the team, held to every rule here, or as themselves in their own notes
  "a letter is recorded by whoever spoke for the team, though they have left it since": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    assert.equal((await sent(w, action, { spokenBy: LEFT })).spokenBy, LEFT);
  },
  // canon:j7jxx2 — A response is recorded wherever it is found
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a letter that can't be kept as it is given is refused with what is wrong, and nothing of it lands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { action } = await started(w, office);
    const { document } = await bring(w, "The letter.");
    const request = await sent(w, action, { held: { document } });
    const reply = await received(w, action);
    const told = (done: object) => [code(done), ...fields(done)];
    const nowhere = "INFO-2026-zzzzzzzzzzzzzzzz";

    assert.deepEqual(told(await send(w, action, { at: day("2027-01-01") })), ["day_malformed", "at"]);
    assert.deepEqual(told(await send(w, action, { at: day("2026-02-30") })), ["day_malformed", "at"]);
    assert.deepEqual(told(await send(w, action, { by: " " })), ["text_malformed", "by"]);
    assert.deepEqual(told(await send(w, action, { held: { document: nowhere } })), ["document_unknown", "held"]);
    assert.deepEqual(told(await send(w, action, { stage: "fee_waiver_request" })), ["stage_refused", "stage"]);
    assert.deepEqual(told(await send(w, action, { spokenBy: "nobody" })), ["contact_unknown", "spoken_by"]);
    assert.deepEqual(told(await send(w, action, { answers: request.entry })), ["entry_unknown", "answers"]);
    assert.equal(code(await send(w, action, { held: { document } })), "entry_held");
    assert.equal(code(await send(w, action, { by: 1 } as never)), "arguments_malformed");
    assert.equal(code(await send(w, action, {}, "cy")), "action_unknown");

    assert.deepEqual(told(await receive(w, action, { came: "found_elsewhere" })), ["document_missing", "held"]);
    assert.deepEqual(told(await receive(w, action, { saidBy: { other: "ENT-2026-zzzzzzzzzzzzzzzz" } })), [
      "entity_unknown",
      "said_by",
    ]);
    assert.deepEqual(told(await receive(w, action, { answers: reply.entry })), ["entry_unknown", "answers"]);
    const decided = {
      outcome: "granted",
      officeSays: null,
      status: "upheld",
      exemptions: null,
      noneExists: false,
    } as const;
    assert.deepEqual(told(await receive(w, action, { decided })), ["status_unknown", "status"]);
    const fee = { amount: "10", currency: "CAD", basis: null, revises: null };
    assert.deepEqual(told(await receive(w, action, { fee: { ...fee, amount: "1e3" } })), [
      "amount_malformed",
      "amount",
    ]);
    assert.deepEqual(told(await receive(w, action, { fee: { ...fee, currency: "$" } })), [
      "amount_malformed",
      "currency",
    ]);
    assert.deepEqual(told(await receive(w, action, { fee: { ...fee, revises: reply.entry } })), [
      "entry_unknown",
      "revises",
    ]);
    const letter = await started(w, office, { kind: "recognition_letter" });
    assert.deepEqual(told(await send(w, letter.action, { stage: "request" })), ["stage_refused", "stage"]);
    assert.equal((await shown(w, letter.action)).state, "planned");
  },
  // canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
  // canon:dsrz04 — A slow or unwelcome reply is not by itself an infraction; a missed date a rule sets may be determined noncompliant
  "a silence is recorded of a sending that is owed a reply and got none": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const request = await sent(w, action);
    const silence = (on = "2026-05-20", to: string = request.entry) => ({ action, on, to, note: null });
    assert.equal(await w.refused("ann", recordNoResponse, silence()), "no_reply_owed");
    value(await changeFor(w, action, { set: "reply_owed", owed: true }));
    assert.equal(await w.refused("ann", recordNoResponse, silence("2027-01-01")), "day_malformed");
    assert.equal(await w.refused("ann", recordNoResponse, silence("2026-05-20", action)), "entry_unknown");
    const { entry } = await w.done("ann", recordNoResponse, silence());
    assert.deepEqual([entry.is, entry.at, entry.answers], ["no_response", day("2026-05-20"), request.entry]);
    assert.equal((await shown(w, action)).state, "awaiting");
    assert.equal(await w.refused("ann", recordNoResponse, silence()), "answered_already");
  },
  // canon:59z3wa — An action's states
  // canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
  "a receipt is of a sending, and an entry taken back counts for nothing": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const request = await sent(w, action);
    const reply = await received(w, action);
    const held = { account: words("The slip came back.") };
    const receipt = { at: day("2026-05-02"), how: "received", means: "by post", on: null, held } as const;
    assert.equal(await w.refused("ann", recordReceipt, { entry: reply.entry, receipt }), "entry_unknown");
    const { entry } = await w.done("ann", recordReceipt, { entry: request.entry, receipt });
    assert.equal(entry.receipt?.how, "received");

    const reason = words("It was of another action.");
    const back = await w.done("bo", takeBackEntry, { entry: request.entry, reason });
    assert.deepEqual([back.entry.stands, back.entry.takenBack?.by], [false, "bo"]);
    assert.equal((await shown(w, action)).state, "planned");
    assert.equal(await w.refused("ann", takeBackEntry, { entry: request.entry, reason }), "entry_unknown");
    assert.equal(await w.refused("ann", recordReceipt, { entry: request.entry, receipt }), "entry_unknown");
    // What came to a letter that never went is still there, and a member of another project learns nothing of either.
    assert.equal(await w.refused("cy", takeBackEntry, { entry: reply.entry, reason }), "entry_unknown");
  },
});
