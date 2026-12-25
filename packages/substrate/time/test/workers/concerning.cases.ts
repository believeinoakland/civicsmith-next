// The synchronous read of the events concerning an entity, which the packages above take through the handle: the
// events it takes part in or that concern it, of the kinds asked, in the order of their whens, bounded with the cut
// stated, under the call's sight.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  attest,
  chooseGoverning,
  type EventKind,
  eventIdsConcerning,
  eventKinds,
  eventsConcerning,
  eventsFor,
  holdEvent,
  mergeEvents,
  readEvent,
  setStatus,
  splitEvent,
} from "../../contract.ts";
import { act, datedFact, document, entity, event, refusedWith, testimony, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  "an entity's events are those it takes part in or that concern it, in the order of their whens, undated last": async (
    s,
  ) => {
    const w = await world(s);
    const cal = await entity(w, "person", "Cal Reyes");
    const spoke: string[] = [];
    for (const date of ["2026-03-03", "2026-01-01", "2026-02-02"]) {
      const held = await event(w, "statement", date);
      await wrote(w, addParticipant, {
        event: held.id,
        entity: cal,
        role: "speaker",
        attestation: held.attestations[0]?.id,
        vote: null,
      });
      spoke.push(held.id);
    }
    const concerning = await event(w, "meeting", "2026-01-15", [cal]);
    const undated = await event(w, "vote", null, [cal]);
    await event(w, "meeting", "2026-01-16");
    const all = value(eventsConcerning(w.time, w.ctx.ann, cal, null, 500));
    assert.deepEqual(
      all.events.map((e) => e.id),
      [spoke[1], concerning.id, spoke[2], spoke[0], undated.id],
    );
    assert.equal(all.truncated, false);
    const two = value(eventsConcerning(w.time, w.ctx.ann, cal, null, 2));
    assert.deepEqual(
      two.events.map((e) => e.id),
      [spoke[1], concerning.id],
    );
    assert.equal(two.truncated, true, "the cut is stated where more are held than the limit lets through");
    const exact = value(eventsConcerning(w.time, w.ctx.ann, cal, null, 5));
    assert.equal(exact.truncated, false, "a limit equal to what is held cuts nothing");
  },

  "only the kinds asked are answered, and an empty list of kinds answers none": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const meeting = await event(w, "meeting", "2026-12-01", [council]);
    const vote = await event(w, "vote", "2026-12-02", [council]);
    await event(w, "signing", "2026-12-03", [council]);
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, council, ["vote", "meeting"], 10)).events.map((e) => e.id),
      [meeting.id, vote.id],
    );
    assert.deepEqual(value(eventsConcerning(w.time, w.ctx.ann, council, ["hearing"], 10)).events, []);
    assert.deepEqual(value(eventsConcerning(w.time, w.ctx.ann, council, [], 10)).events, []);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an event the call may not see is not answered, nor is a participant stated only by a hidden document": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const hidden = document(w, true);
    const secret = await datedFact(w, hidden, "2026-12-01", "signed");
    const unseen = await wrote(w, holdEvent, {
      kind: "signing",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [firm],
      within: null,
    });
    const open = await event(w, "signing", "2026-12-02");
    const named = await wrote(w, attest, { event: open.id, attestation: { datedFact: secret.id, passage: null } });
    const hiddenAttestation = named.attestations.find((a) => "datedFact" in a.by)?.id;
    await wrote(w, addParticipant, {
      event: open.id,
      entity: firm,
      role: "signatory",
      attestation: hiddenAttestation,
      vote: null,
    });
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, firm, null, 10)).events.map((e) => e.id),
      [unseen.id, open.id],
    );
    const bo = value(eventsConcerning(w.time, w.ctx.bo, firm, null, 10));
    assert.deepEqual(bo.events, [], "Bo sees the open signing, but not that the firm took part in it");
    assert.equal(bo.truncated, false, "what the call may not see is never counted toward the cut");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what an event concerns keeps the sight of the attestation stating it, though another attestation is public": async (
    s,
  ) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const secret = await datedFact(w, document(w, true), "2026-12-01", "signed");
    const held = await wrote(w, holdEvent, {
      kind: "signing",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [contract],
      within: null,
    });
    const open = await datedFact(w, document(w), "2026-12-01", "signed");
    await wrote(w, attest, { event: held.id, attestation: { datedFact: open.id, passage: null } });
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, contract, null, 10)).events.map((e) => e.id),
      [held.id],
    );
    assert.deepEqual(value(await act(w, readEvent, { event: held.id })).concerns, [contract]);
    const bo = value(eventsConcerning(w.time, w.ctx.bo, contract, null, 10));
    assert.deepEqual(bo.events, [], "Bo sees the signing, but not that it concerns the contract");
    assert.equal(bo.truncated, false);
    assert.deepEqual(value(await act(w, readEvent, { event: held.id }, w.ctx.bo)).concerns, []);
    const walked = (ctx: typeof w.ctx.bo) =>
      value(
        walk(w.traverse, ctx, {
          from: held.id as Id<string>,
          to: contract as Id<string>,
          kinds: [eventKinds(w.time).concerns],
          at: "2026-12-21T00:00:00Z" as Instant,
          depth: 1,
        }),
      ).reached;
    assert.equal(walked(w.ctx.ann), true);
    assert.equal(walked(w.ctx.bo), false, "the exploration withholds the concern as the read does");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a split keeps each concern on both events with the sight of the attestation stating it": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const secret = await datedFact(w, document(w, true), "2026-12-01", "signed");
    const held = await wrote(w, holdEvent, {
      kind: "signing",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [contract],
      within: null,
    });
    const open = await datedFact(w, document(w), "2026-12-02", "signed");
    const attested = await wrote(w, attest, { event: held.id, attestation: { datedFact: open.id, passage: null } });
    const moving = attested.attestations.find((a) => "datedFact" in a.by && a.by.datedFact === open.id)?.id;
    const split = await wrote(w, splitEvent, { event: held.id, attestations: [moving], reason: "Two signings." });
    assert.deepEqual(split.split.concerns, [contract]);
    assert.deepEqual(value(await act(w, readEvent, { event: split.split.id }, w.ctx.bo)).concerns, []);
    assert.deepEqual(value(eventsConcerning(w.time, w.ctx.bo, contract, null, 10)).events, []);
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, contract, null, 10)).events.map((e) => e.id),
      [held.id, split.split.id],
    );
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a merge keeps what each attestation states of either event for whoever sees that one alone": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Bay Paving");
    const [session, hearing] = [await event(w), await event(w, "hearing")];
    const secret = await datedFact(w, document(w, true), "2026-12-01", "signed");
    const holding = (kind: string, attestation: unknown, within: string) =>
      wrote(w, holdEvent, {
        kind,
        status: "scheduled",
        attestation,
        where: null,
        concerns: [firm],
        within,
      });
    const keep = await holding("signing", { datedFact: secret.id, passage: null }, session.id);
    const absorb = await holding("vote", testimony("I was there.", "2026-12-05"), hearing.id);
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One signing." });
    const read = async (ctx = w.ctx.ann) => {
      const { concerns, within, kind, when } = value(await act(w, readEvent, { event: absorb.id }, ctx));
      return [concerns, within, kind, when?.value];
    };
    assert.deepEqual(await read(), [[firm], session.id, "signing", "2026-12-01"], "each once, the kept one's");
    assert.deepEqual(await read(w.ctx.bo), [[firm], hearing.id, "vote", "2026-12-05"]);
    const votes = (ctx = w.ctx.ann) => value(eventIdsConcerning(w.time, ctx, firm, "vote"));
    assert.deepEqual([votes(), votes(w.ctx.bo)], [[], [keep.id]]);
  },

  "a merged event is answered once, as the event it was merged into": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const keep = await event(w, "hearing", "2026-12-01", [council]);
    const absorb = await event(w, "hearing", "2026-12-01", [council]);
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One hearing, two notes." });
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, council, null, 10)).events.map((e) => e.id),
      [keep.id],
    );
  },

  // canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
  "in a window only the events whose when may lie in its days are answered, and the cut falls within it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const held: Record<string, string> = {};
    for (const [name, date] of [
      ["january", "2026-01-13"],
      ["lastMinute", "2026-02-01T07:59:59Z"],
      ["february", { value: "2026-02", precision: "edtf", zone: "America/Los_Angeles" }],
      ["march", "2026-03-10"],
      ["undated", null],
    ] as const)
      held[name] = (await event(w, "meeting", date, [council])).id;
    const read = (from: string | null, to: string | null, limit = 10) => {
      const { events, truncated } = value(eventsConcerning(w.time, w.ctx.ann, council, null, limit, { from, to }));
      return [events.map((one) => one.id), truncated];
    };
    assert.deepEqual(read("2026-01-31", "2026-02-10"), [[held.lastMinute, held.february], false]);
    assert.deepEqual(read("2026-02-01", null), [[held.february, held.march], false]);
    assert.deepEqual(read("2026-02-01", null, 1), [[held.february], true]);
    assert.deepEqual(read(null, "2026-01-13"), [[held.january], false]);
    assert.equal(value(eventsConcerning(w.time, w.ctx.ann, council, null, 10, null)).events.length, 5);
    assert.deepEqual(read(null, null)[0], [held.january, held.lastMinute, held.february, held.march, held.undated]);
    const undated = eventsConcerning(w.time, w.ctx.ann, council, null, 10, { undated: true });
    assert.deepEqual(
      value(undated).events.map((one) => one.id),
      [held.undated],
      "those with no date are read apart",
    );
    // canon:0sqc31 — Nothing is owed for a meeting that did not happen
    for (const [name, status] of [
      ["january", "postponed"],
      ["march", "canceled"],
    ] as const)
      await wrote(w, setStatus, { event: held[name], status, attestation: testimony("The notice says so.") });
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, council, null, 10, { undated: true })).events.map((one) => one.id),
      [held.january, held.march, held.undated],
      "and so are those that hold a day they did not happen on",
    );
    for (const window of [
      { from: "2026-02-31", to: null },
      { from: "2026-03-01", to: "2026-02-01" },
    ])
      refusedWith(eventsConcerning(w.time, w.ctx.ann, council, null, 10, window), "date_malformed");
  },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a window reads the events that may lie in its days for some call, and none of the entity's many others": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const all: string[] = [];
    for (let day = 1; day <= 30; day += 1)
      all.push((await event(w, "meeting", `2026-06-${String(day).padStart(2, "0")}`, [council])).id);
    const open = await event(w, "meeting", "2026-12-01", [council]);
    const moved = await event(w, "meeting", "2026-06-15", [council]);
    const secret = await datedFact(w, document(w, true), "2026-12-02");
    const told = await wrote(w, attest, { event: moved.id, attestation: { datedFact: secret.id, passage: null } });
    const attestation = told.attestations.find((one) => "datedFact" in one.by)?.id;
    await wrote(w, chooseGoverning, { event: moved.id, attestation, reason: "The notice is later." });
    all.push(open.id, moved.id);
    const { sql } = s.storage;
    const { exec } = sql;
    /** What the read answers, and which of the entity's events it asked storage of. */
    const read = (ctx: typeof w.ctx.ann) => {
      const asked = new Set<unknown>();
      sql.exec = ((...given: Parameters<typeof exec>) => {
        for (const bound of given.slice(1)) if (all.includes(bound as string)) asked.add(bound);
        return exec.apply(sql, given);
      }) as typeof exec;
      try {
        const window = { from: "2026-11-15", to: "2026-12-31" };
        const { events } = value(eventsConcerning(w.time, ctx, council, null, 10, window));
        return [events.map((one) => one.id), [...asked].sort()];
      } finally {
        sql.exec = exec;
      }
    };
    const both = [open.id, moved.id].sort();
    assert.deepEqual(read(w.ctx.ann), [[open.id, moved.id], both]);
    assert.deepEqual(read(w.ctx.bo), [[open.id], both], "Bo reads the day of June that the hidden notice moved");
  },

  "a malformed limit or list of kinds, a kind not of the list, and an entity the call cannot name are refused": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    for (const limit of [0, 501, 1.5])
      refusedWith(eventsConcerning(w.time, w.ctx.ann, council, null, limit), "arguments_malformed");
    refusedWith(
      eventsConcerning(w.time, w.ctx.ann, council, "meeting" as unknown as EventKind[], 10),
      "arguments_malformed",
    );
    refusedWith(
      eventsConcerning(w.time, w.ctx.ann, council, ["party"] as unknown as EventKind[], 10),
      "vocabulary_unknown",
    );
    refusedWith(eventsConcerning(w.time, w.ctx.ann, 4, null, 10), "entity_unknown");
    refusedWith(eventsConcerning(w.time, w.ctx.ann, "ENT-2026-zzzzzzzzzzzzzzzz", null, 10), "entity_unknown");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "an event whose start is open comes before a window's cut, since no later window would reach it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const dated = await event(w, "meeting", "2026-01-10", [council]);
    await event(w, "meeting", "2026-01-11", [council]);
    const until = { value: "../2026-01-05", precision: "edtf", zone: "America/Los_Angeles" };
    const open = await event(w, "meeting", until, [council]);
    const read = value(eventsConcerning(w.time, w.ctx.ann, council, null, 2, { from: "2026-01-01", to: "2026-01-31" }));
    assert.deepEqual([read.events.map((one) => one.id), read.truncated], [[open.id, dated.id], true]);
    const first = value(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 1 }),
    );
    const next = value(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: first.next, limit: 1 }),
    );
    assert.deepEqual([first.items[0]?.id, next.items[0]?.id], [open.id, dated.id], "a page is taken up after it");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the ids alone of an entity's events of a kind are those the read of them answers, dated or not, for each call":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const dated = await event(w, "vote", "2026-12-02", [council]);
      const undated = await event(w, "vote", null, [council]);
      await event(w, "meeting", "2026-12-01", [council]);
      await event(w, "vote", "2026-12-03");
      const secret = await datedFact(w, document(w, true), "2026-12-04");
      const attestation = { datedFact: secret.id, passage: null };
      const rest = { status: "scheduled", where: null, concerns: [council], within: null };
      const hidden = await wrote(w, holdEvent, { ...rest, kind: "vote", attestation });
      const ids = (ctx = w.ctx.ann) => value(eventIdsConcerning(w.time, ctx, council, "vote"));
      assert.deepEqual(ids(), [dated.id, undated.id, hidden.id].sort());
      assert.deepEqual(ids(w.ctx.bo), [dated.id, undated.id].sort());
      assert.deepEqual(ids(w.ctx.scheduler), ids(), "whatever the call's class");
      refusedWith(eventIdsConcerning(w.time, w.ctx.ann, "ENT-2026-9999", "vote"), "entity_unknown");
      refusedWith(eventIdsConcerning(w.time, w.ctx.ann, council, "party" as EventKind), "vocabulary_unknown");
    },
});
