// A document watched for a body's meetings: whose they are as a member says, when a look before the next is due, and
// that operations then looks at it.
import assert from "node:assert/strict";
import { setFrequency, watchDocument } from "@civicsmith/slice-operations";
import { holdRecurrence } from "@civicsmith/substrate-calendar";
import { holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { meetingsNamed, nameMeetings } from "../../contract.ts";
import { DAY, entity, SITE, TIPS, type World, whole, world } from "./support.ts";

const AGENDA = `${SITE}/agenda.txt`;
/** Seventy-two hours before a regular meeting, by the state's open meetings law. */
const NOTICE = "agenda_posting_regular";
const ZONE = "America/Los_Angeles";

const meeting = async (w: World, body: string, value: string): Promise<string> =>
  (
    await w.done("ann", holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { testimony: { basis: "The clerk told me so.", date: { value, precision: "minute", zone: ZONE } } },
      where: null,
      concerns: [body],
      within: null,
    })
  ).id;

export const Cases = casesObject({
  // canon:v4vvtc — What is followed, and how each is read
  // canon:n3n7eb — Ask for a document to be monitored
  "a look is due before each meeting held or expected of the body named, and none before one canceled": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", AGENDA, "The agenda of the council.");
    const body = await entity(w, "body", "The Council");
    const named = { document, meetings: { body, notice: NOTICE } };
    assert.equal(await w.done("ann", meetingsNamed, { document }), null);
    const none = await w.done("ann", nameMeetings, named);
    assert.deepEqual([none?.body, none?.notice, none?.by, none?.next], [body, NOTICE, "ann", { why: "no_meeting" }]);
    const held = await meeting(w, body, "2027-01-06T16:00");
    assert.deepEqual((await w.done("bo", meetingsNamed, { document }))?.next, {
      meeting: "2027-01-07T00:00:00.000Z",
      from: "held",
      due: "2027-01-04T00:00:00.000Z",
    });
    await w.done("ann", holdRecurrence, {
      body,
      rule: "FREQ=WEEKLY;BYDAY=TU",
      start: "2026-12-29T16:00",
      zone: ZONE,
      from: { observed: whole(document) },
    });
    const expected = await w.done("ann", meetingsNamed, { document });
    assert.deepEqual(expected?.next, {
      meeting: "2026-12-30T00:00:00.000Z",
      from: "expected",
      due: "2026-12-27T00:00:00.000Z",
    });
    const early = await meeting(w, body, "2026-12-28T16:00");
    assert.equal(expected?.next !== undefined && "meeting" in expected.next, true);
    const off = async (event: string) =>
      await w.done("ann", setStatus, {
        event,
        status: "canceled",
        attestation: { testimony: { basis: "The clerk called it off.", date: null } },
      });
    const soon = (await w.done("ann", meetingsNamed, { document }))?.next;
    assert.ok(soon !== undefined && "from" in soon && soon.from === "held" && soon.meeting.startsWith("2026-12-29"));
    await off(early);
    assert.deepEqual((await w.done("ann", meetingsNamed, { document }))?.next, expected?.next);
    await off(held);
    // The rule may be gone from the profiles since, or one that is there not be countable.
    const view = w.start.view() as unknown as { deadlines: readonly { readonly rule: string }[] };
    const rules = view.deadlines;
    const next = async () => (await w.done("ann", meetingsNamed, { document }))?.next;
    view.deadlines = rules.filter(({ rule }) => rule !== NOTICE);
    assert.deepEqual(await next(), { why: "notice_unread" });
    view.deadlines = rules.map((one) => (one.rule === NOTICE ? { ...one, amount: null } : one));
    assert.deepEqual(await next(), { why: "notice_undetermined" });
    view.deadlines = rules;
    assert.deepEqual(await next(), expected?.next);
    assert.equal(await w.done("ann", nameMeetings, { document, meetings: null }), null);
    assert.equal(await w.done("ann", meetingsNamed, { document }), null);
  },

  // canon:n3n7eb — Ask for a document to be monitored
  "operations looks at a document before its body's meeting, wherever a watch of it asks for that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", AGENDA, "The agenda of the council.");
    const body = await entity(w, "body", "The Council");
    await meeting(w, body, "2026-12-29T16:00");
    await w.done("ann", nameMeetings, { document, meetings: { body, notice: NOTICE } });
    const { watch } = (
      await w.done("ann", watchDocument, {
        document,
        project: TIPS,
        page: "as_served",
        until: null,
        archiveSave: "declined",
      })
    ).watch;
    assert.ok(watch !== null);
    await w.done("ann", setFrequency, { watch, frequency: "per_meeting", why: { reason: "changes_often" } });
    await w.wake();
    await w.settle();
    const before = w.asked.filter((one) => one === AGENDA).length;
    await w.pass(3 * DAY);
    assert.equal(w.asked.filter((one) => one === AGENDA).length, before);
    await w.pass(2 * DAY);
    assert.equal(w.asked.filter((one) => one === AGENDA).length, before + 1);
  },

  "whose meetings a document is about is said only of what the caller sees, by a rule that counts back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", AGENDA, "The agenda of the council.");
    const body = await entity(w, "body", "The Council");
    const person = await entity(w, "person", "Ana Lee");
    const given = { document, meetings: { body, notice: NOTICE } };
    const asks = (more: object, who: "ann" | "cy" | "bo" | "away" = "ann") =>
      w.refused(who, nameMeetings, { ...given, ...more });
    assert.equal(await asks({ document: "INFO-none" }), "document_unknown");
    assert.equal(await asks({ meetings: { body: person, notice: NOTICE } }), "entity_unknown");
    assert.equal(await asks({ meetings: { body, notice: "records_response" } }), "notice_unknown");
    assert.equal(await asks({ meetings: { body, notice: "nothing" } }), "notice_unknown");
    assert.equal(await asks({}, "away"), "session_required");
    await w.limit("ann", document, [TIPS]);
    assert.equal(await asks({}, "cy"), "document_unknown");
    assert.equal(await w.refused("cy", meetingsNamed, { document }), "document_unknown");
    w.here.idle.add("bo");
    assert.equal(await asks({}, "bo"), "capability_missing");
  },
});
