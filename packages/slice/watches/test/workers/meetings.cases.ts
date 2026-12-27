import assert from "node:assert/strict";
import { expungeDocument, removePassage } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { readWatch, setFrequency, watchDocument } from "@civicsmith/slice-operations";
import { holdRecurrence } from "@civicsmith/substrate-calendar";
import { attest, chooseGoverning, holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { meetingsNamed, nameMeetings, WATCHES_PACKAGE } from "../../contract.ts";
import {
  aiIn,
  bringLimited,
  capture,
  DAY,
  DUES,
  entity,
  HOUR,
  MINUTE,
  member,
  SCHEDULER,
  TIPS,
  value,
  type World,
  world,
} from "./world.ts";

/** The test profile's rule for the notice of a sitting: 36 hours before it. */
const NOTICE = "notice_of_sitting";
const NOTICE_HOURS = 36;
const AGENDA = "https://board.example.gov/agenda";

const zoneOf = (w: World): string => (w.jurisdiction().view.time_zone as unknown as { value: string }).value;
/** Has the body's regular meetings held, on every second Tuesday at 19:00: the next is on 12 January 2027. */
const regular = (w: World, body: string, observed: Id<string>, zone = zoneOf(w)) =>
  w.done("ann", holdRecurrence, {
    body,
    rule: "FREQ=MONTHLY;BYDAY=2TU",
    start: "2026-01-13T19:00",
    zone,
    from: { observed: { document: observed, extent: { kind: "document", ref: "document" } } },
  });
const said = (w: World, value: string) => ({
  testimony: {
    basis: "The clerk said so.",
    date: { value, precision: value.length === 10 ? "day" : "minute", zone: zoneOf(w) },
  },
});
const meeting = (w: World, body: string, value: string, status = "scheduled") =>
  w.done("ann", holdEvent, {
    kind: "meeting",
    status,
    attestation: said(w, value),
    where: null,
    concerns: [body],
    within: null,
  });
/** Has a meeting moved to another time, as the clerk said. */
async function moved(w: World, event: string, to: string): Promise<void> {
  const later = said(w, to);
  const attested = await w.done("ann", attest, { event, attestation: later });
  const attestation = attested.attestations.at(-1)?.id ?? assert.fail();
  await w.done("ann", chooseGoverning, { event, attestation, reason: "It is the notice's day." });
  await w.done("ann", setStatus, { event, status: "rescheduled", attestation: later });
}
/** Of a next meeting as it is told: where it is from, and how long before it the look is due. */
const next = async (w: World, document: string) => {
  const named = await w.done("bo", meetingsNamed, { document });
  if (named === null) return null;
  if ("why" in named.next) return named.next.why;
  const { meeting, from, due } = named.next;
  return { day: meeting.slice(0, 10), from, hours: (Date.parse(meeting) - Date.parse(due)) / HOUR };
};

export const Cases = casesObject({
  // canon:v4vvtc — What is followed, and how each is read
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a look is due before each meeting held or expected of the body named, and none before one canceled": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda.\n");
    const body = await entity(w, "body", "Selectboard");
    assert.equal(await next(w, document), null);
    await regular(w, body, document);
    const named = await w.done("bo", nameMeetings, { document, meetings: { body, notice: NOTICE } });
    assert.deepEqual([named?.body, named?.notice, named?.by], [body, NOTICE, "bo"]);
    assert.deepEqual(await next(w, document), { day: "2027-01-12", from: "expected", hours: NOTICE_HOURS });

    await meeting(w, body, "2027-01-05T10:00");
    await meeting(w, body, "2027-01-12T19:00", "canceled");
    await w.pass(DAY);
    assert.deepEqual(await next(w, document), { day: "2027-01-05", from: "held", hours: NOTICE_HOURS });
    await w.pass(15 * DAY);
    assert.deepEqual(await next(w, document), { day: "2027-02-09", from: "expected", hours: NOTICE_HOURS });

    // One whose hour isn't known can't be counted back from in hours, and no time is guessed.
    await meeting(w, body, "2027-01-20");
    await w.pass(DAY);
    assert.equal(await next(w, document), "notice_undetermined");

    // A rule that has gone from the active profiles is said at the next working out.
    Object.assign(w.jurisdiction().view, { deadlines: [] });
    await w.pass(DAY);
    assert.equal(await next(w, document), "notice_unread");
    assert.equal(await w.done("ann", nameMeetings, { document, meetings: null }), null);
    assert.equal(await next(w, document), null);
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a regular day from which a meeting was moved has none expected of it": async (state, env) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda.\n");
    const body = await entity(w, "body", "Selectboard");
    await regular(w, body, document);
    const { id: event } = await meeting(w, body, "2027-01-12T19:00");
    await moved(w, event, "2027-01-14T19:00");
    await w.done("ann", nameMeetings, { document, meetings: { body, notice: NOTICE } });
    assert.deepEqual(await next(w, document), { day: "2027-01-14", from: "held", hours: NOTICE_HOURS });

    // One day where the team is, and two where the body's rule counts them.
    const abroad = await entity(w, "body", "Joint commission");
    await regular(w, abroad, document, "UTC");
    await moved(w, (await meeting(w, abroad, "2027-01-12T10:00")).id, "2027-01-12T20:00");
    await w.done("ann", nameMeetings, { document, meetings: { body: abroad, notice: NOTICE } });
    assert.deepEqual(await next(w, document), { day: "2027-01-13", from: "held", hours: NOTICE_HOURS });
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "naming a body wakes an idle copy as the team's day ends, to work out its meetings anew": async (state, env) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda.\n");
    const body = await entity(w, "body", "Selectboard");
    w.alarm.clear();
    await w.done("ann", nameMeetings, { document, meetings: { body, notice: NOTICE } });
    // Midnight where the team is.
    assert.equal(w.alarm.at(), Date.parse("2026-12-23T08:00:00Z"));
  },

  // canon:m3nb22 — A count is a disclosure
  "a meeting known from a document that only some see moves nobody's look": async (state, env) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda.\n");
    const limited = await bringLimited(w, TIPS, "The board meets on every second Tuesday.\n");
    const body = await entity(w, "body", "Selectboard");
    await regular(w, body, limited);
    const named = await w.done("ann", nameMeetings, { document, meetings: { body, notice: NOTICE } });
    assert.deepEqual(named?.next, { why: "no_meeting" });
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "regular meetings read in a letter's old file are told as removed to who may know, and to another as never held":
    async (state, env) => {
      const w = world(state, env);
      const document = await capture(w, AGENDA, "The agenda.\n");
      const letter = await capture(w, "https://team.example.gov/letter", "The board meets on second Tuesdays.\n");
      const source = await bringLimited(w, DUES, "Meets on second Tuesdays.\n");
      const body = await entity(w, "body", "Selectboard");
      await regular(w, body, letter);
      const meetings = { body, notice: NOTICE };
      const named = await w.done("ann", nameMeetings, { document, meetings });
      assert.ok(named !== null && "due" in named.next);
      assert.deepEqual(named.removed, []);

      // Bo sees the letter, and could never see the document that the passage was of.
      w.letters.add(letter);
      await w.pass(MINUTE);
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document: source, ground, reason: "It was given in confidence." });
      const words = ["The board ", { of: source }];
      value(await removePassage(w.withholding, await w.as(SCHEDULER), { document: letter as never, words }));
      const on = new Date(w.clock.now()).toISOString().slice(0, 10);
      const told = async (who: string) => {
        const { next, removed } = (await w.done(who, meetingsNamed, { document })) ?? assert.fail("a body is named");
        return [next, removed];
      };
      const known = [{ why: "no_meeting" }, [{ went: "passage", document: letter, on }]];
      const unknown = [{ why: "no_meeting" }, []];
      assert.deepEqual([await told("ann"), await told("bo")], [known, unknown]);
      // So it stays once the day's work is done, by the scheduler's own call.
      await w.pass(DAY);
      assert.deepEqual([await told("ann"), await told("bo")], [known, unknown]);
      assert.deepEqual((await w.done("ann", nameMeetings, { document, meetings }))?.removed, known[1]);
      assert.deepEqual((await w.done("bo", nameMeetings, { document, meetings }))?.removed, []);
    },

  "whose meetings a document is about is said by who contributes and sees it, of a body, by a rule of notice": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda.\n");
    const body = await entity(w, "body", "Selectboard");
    const office = await entity(w, "office", "Clerk");
    const meetings = { body, notice: NOTICE };
    w.here.members.set("dee", member({ contributes: false }));
    assert.equal(await w.refused("dee", nameMeetings, { document, meetings }), "capability_missing");
    assert.equal(await w.refused({ unsigned: "ann" }, nameMeetings, { document, meetings }), "not_a_session");
    assert.equal(await w.refused(aiIn(TIPS), nameMeetings, { document, meetings }), "assistant_fenced");
    assert.equal(await w.done(aiIn(TIPS), meetingsNamed, { document }), null);
    assert.equal(
      await w.refused("ann", nameMeetings, { document, meetings: { ...meetings, body: office } }),
      "entity_unknown",
    );
    // One counts back from a filing; the other isn't held at all.
    for (const notice of ["filing_reply", "no_such_rule"])
      assert.equal(await w.refused("ann", nameMeetings, { document, meetings: { body, notice } }), "notice_unknown");
    const limited = await bringLimited(w, TIPS, "Given to the project.\n");
    for (const asked of [limited, "INFO-2026-0000000000000000"]) {
      assert.equal(await w.refused("cy", nameMeetings, { document: asked, meetings }), "document_unknown");
      assert.equal(await w.refused("cy", meetingsNamed, { document: asked }), "document_unknown");
    }
  },

  // canon:n3n7eb — Ask for a document to be monitored
  "an address watched for a body's meetings is next looked at before the coming one, from when the body is named":
    async (state, env) => {
      const w = world(state, env);
      const document = await capture(w, AGENDA, "The agenda.\n");
      const body = await entity(w, "body", "Selectboard");
      await regular(w, body, document);
      const { watch } = await w.done("ann", watchDocument, {
        document,
        project: TIPS,
        page: "as_served",
        archiveSave: "declined",
        until: null,
      });
      const set = watch.watch ?? assert.fail("ann may see the watch she set running");
      await w.done("ann", setFrequency, {
        watch: set,
        frequency: "per_meeting",
        why: { reason: "deadline_approaching" },
      });
      await w.settle();
      const running = async () => (await w.done("ann", readWatch, { watch: set })).running;
      const before = await running();
      assert.deepEqual(before.runs ? [] : before.why, ["meetings_unread"]);
      const named = await w.done("ann", nameMeetings, { document, meetings: { body, notice: NOTICE } });
      // It never looked, so its first turn has come.
      const { runs, due } = await running();
      assert.deepEqual([runs, due], [true, true]);
      await w.settle();
      assert.ok(named !== null && "due" in named.next);
      assert.equal((await running()).next, named.next.due);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document expunged takes with it whose meetings it was about": async (state, env) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda.\n");
    const body = await entity(w, "body", "Selectboard");
    await w.done("ann", nameMeetings, { document, meetings: { body, notice: NOTICE } });
    assert.notDeepEqual(w.keeps(WATCHES_PACKAGE, body), []);
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It may not be held.",
    });
    assert.deepEqual(w.keeps(WATCHES_PACKAGE, body), []);
    assert.deepEqual(w.keeps(WATCHES_PACKAGE, document), []);
  },
});
