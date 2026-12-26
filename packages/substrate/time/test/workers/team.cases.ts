// What is told of an event to a call that may not see everything that attests it, and time as the whole team sees it,
// whoever asks.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  read,
  run,
  sql,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AttestationId,
  attest,
  attestationSeen,
  chooseGoverning,
  dateGiven,
  eventKinds,
  eventOf,
  eventOffs,
  eventPutOffFrom,
  holdEvent,
  importSourceRows,
  mergeEvents,
  offReadBy,
  readEvent,
  relateEvents,
  setStatus,
  splitEvent,
  TIME_PACKAGE,
  teamTime,
} from "../../contract.ts";
import {
  ATTESTATION,
  CHOICE,
  CONCERN,
  DATED_FACT,
  DRAWN_FOR,
  EVENT,
  PASSAGE_ON,
  STATED,
  WHEN,
} from "../../src/tables.ts";
import {
  act,
  actor,
  datedFact,
  document,
  entity,
  event,
  testClock,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });

/** An event held from a dated fact of the document. */
async function eventOn(w: World, doc: string, date: string, concerns: readonly string[] = []) {
  const { id } = await datedFact(w, doc, date);
  const attestation = { datedFact: id, passage: null };
  return wrote(w, holdEvent, {
    kind: "meeting",
    status: "scheduled",
    attestation,
    where: null,
    concerns,
    within: null,
  });
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "whether an event is put off is judged from what the call sees, whatever day a document it may not see gave it":
    async (s) => {
      const w = await world(s);
      /** Whether Ann, Bo and the whole team see put off an event a hidden document gave a day, an open notice gave the
       *  twelfth and then put off; `before` is a day that a member's testimony gave ahead of the notice. */
      const putOff = async (hidden: string, before: string | null) => {
        const held = await eventOn(w, document(w, true), hidden);
        if (before !== null) await wrote(w, attest, { event: held.id, attestation: testimony("I was told.", before) });
        const notice = await datedFact(w, document(w), "2027-01-12");
        const attestation = { datedFact: notice.id, passage: null };
        const { attestations } = await wrote(w, attest, { event: held.id, attestation });
        const governing = attestations.find(({ by }) => "datedFact" in by && by.datedFact === notice.id)?.id;
        await wrote(w, chooseGoverning, { event: held.id, attestation: governing, reason: "It is the notice's day." });
        await wrote(w, setStatus, { event: held.id, status: "rescheduled", attestation });
        const seen = async (ctx: typeof w.ctx.ann) => value(await act(w, readEvent, { event: held.id }, ctx)).putOff;
        const team = teamTime(w.time, w.ctx.ann).event(held.id)?.putOff;
        return [await seen(w.ctx.ann), await seen(w.ctx.bo), team];
      };
      assert.deepEqual(await putOff("2027-01-12", null), [true, true, true]);
      assert.deepEqual(await putOff("2027-01-05", null), [false, true, true]);
      assert.deepEqual(await putOff("2027-01-12", "2027-01-07"), [true, false, false]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "whoever sees everything reads whether an event is off to each member, whatever a limited document says of it":
    async (s) => {
      const w = await world(s);
      const by = async (date: string, restricted: boolean) => ({
        datedFact: (await datedFact(w, document(w, restricted), date)).id,
        passage: null,
      });
      /** Whether Ann and Bo read the event off; the same is told by what whoever sees everything reads of it. */
      const off = async (id: string) => {
        const offs = eventOffs(w.time, w.ctx.admin, id as Id<string>);
        const whole = eventOffs(w.time, w.ctx.admin, id as Id<string>, true);
        const read = [];
        for (const ctx of [w.ctx.ann, w.ctx.bo]) {
          const event = value(await act(w, readEvent, { event: id }, ctx));
          read.push(dateGiven(event) === null);
          const own = eventOffs(w.time, ctx, event.id);
          assert.ok(offs !== null && own !== null);
          const sees = (one: AttestationId) => attestationSeen(w.time, ctx, one);
          assert.deepEqual([offReadBy(offs, sees), offReadBy(own, sees)], [read.at(-1), read.at(-1)]);
          assert.ok(whole !== null);
          assert.equal(offReadBy(whole, sees), read.at(-1));
          assert.equal(
            offReadBy(whole, () => false),
            false,
            "read whole, none is taken for seen without being asked of",
          );
        }
        return read;
      };
      const { id } = await event(w, "meeting", "2027-01-12");
      const status = async (said: string, attestation: object) =>
        wrote(w, setStatus, { event: id, status: said, attestation });
      assert.deepEqual(await off(id), [false, false]);
      await status("canceled", await by("2027-01-12", true));
      assert.deepEqual(await off(id), [true, false]);
      await status("postponed", testimony("It is put off."));
      assert.deepEqual(await off(id), [true, true]);
      await status("scheduled", await by("2027-01-12", true));
      assert.deepEqual(await off(id), [false, true]);

      // Moved to the twelfth: from the fifth to whoever sees the limited document, and from no other day to the rest.
      for (const [hidden, postponed, read] of [
        ["2027-01-05", false, [false, true]],
        ["2027-01-05", true, [false, true]],
        ["2027-01-12", true, [true, true]],
      ] as const) {
        const held = await eventOn(w, document(w, true), hidden);
        if (postponed)
          await wrote(w, setStatus, { event: held.id, status: "postponed", attestation: await by(hidden, true) });
        const notice = await by("2027-01-12", false);
        const { attestations } = await wrote(w, attest, { event: held.id, attestation: notice });
        const governing = attestations.at(-1)?.id;
        await wrote(w, chooseGoverning, { event: held.id, attestation: governing, reason: "It is the notice's day." });
        await wrote(w, setStatus, { event: held.id, status: "rescheduled", attestation: notice });
        assert.deepEqual(await off(held.id), read, `${hidden}, ${postponed}`);
        // Put off again and again, by what both see and by what one does not.
        for (const said of ["postponed", "rescheduled", "postponed", "rescheduled"]) {
          await wrote(w, setStatus, { event: held.id, status: said, attestation: await by("2027-01-12", true) });
          await off(held.id);
          await wrote(w, setStatus, { event: held.id, status: said, attestation: await by("2027-01-12", false) });
          await off(held.id);
        }
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "the same acts leave an event the same for whoever may not see a limited document, with that document and without it":
    async (s) => {
      const w = await world(s);
      const by = async (date: string) => ({
        datedFact: (await datedFact(w, document(w, true), date)).id,
        passage: null,
      });
      const hold = (attestation: object) =>
        wrote(w, holdEvent, {
          kind: "meeting",
          status: "scheduled",
          attestation,
          where: null,
          concerns: [],
          within: null,
        });
      const add = async (event: string, attestation: object, governs = true) => {
        const id = (await wrote(w, attest, { event, attestation })).attestations.at(-1)?.id;
        if (governs) await wrote(w, chooseGoverning, { event, attestation: id, reason: "It governs." });
      };
      const status = (event: string, said: string, attestation: object) =>
        wrote(w, setStatus, { event, status: said, attestation });
      const moved = testimony("It was moved.");
      let bodies = 0;
      /** What is done to an event, with the acts resting on a limited document or without them. */
      const histories: Record<string, (limited: boolean) => Promise<string>> = {
        "a source's row read again with its new day": async (limited) => {
          const body = await entity(w, "body", `Harbor Council ${++bodies}`);
          w.follows.bodies.add(body);
          const reread = (date: string, status: string) => {
            const row = { system: "legistar", key: `M-${bodies}`, kind: "meeting", date, status };
            return act(
              w,
              importSourceRows,
              { body, from: "2027-01-01", to: "2027-01-31", rows: [row] },
              w.ctx.scheduler,
            );
          };
          const [id = ""] = value(await reread("2027-01-10", "scheduled")).written.written;
          if (limited) await add(id, await by("2027-01-11"));
          value(await reread("2027-01-17", "rescheduled"));
          return id;
        },
        "a limited document put it off before it had a day": async (limited) => {
          const { id } = await hold(testimony("I heard of it."));
          if (limited) await status(id, "postponed", await by("2027-02-01"));
          await add(id, testimony("It is the tenth.", "2027-01-10"));
          await status(id, "rescheduled", moved);
          return id;
        },
        "its first open day given with the status": async (limited) => {
          const { id } = await hold(testimony("I heard of it."));
          if (limited) await add(id, await by("2027-01-10"), false);
          await status(id, "rescheduled", testimony("It is moved to the seventeenth.", "2027-01-17"));
          return id;
        },
        "the day it was put off from split off since": async (limited) => {
          const { id, attestations } = await hold(testimony("The tenth.", "2027-01-10"));
          if (limited) await add(id, await by("2027-01-11"));
          await status(id, "rescheduled", moved);
          await add(id, testimony("The tenth again.", "2027-01-10"), false);
          await wrote(w, splitEvent, { event: id, attestations: [attestations[0]?.id], reason: "Another meeting." });
          return id;
        },
        "put off, and then merged with one put off before it had a day": async (limited) => {
          const absorb = await hold(testimony("I heard of it."));
          await status(absorb.id, "postponed", testimony("It is put off."));
          const { id } = await hold(testimony("The tenth.", "2027-01-10"));
          if (limited) await add(id, await by("2027-01-11"));
          await status(id, "rescheduled", moved);
          await wrote(w, mergeEvents, { keep: id, absorb: absorb.id, reason: "One meeting." });
          return id;
        },
        "merged with one held before it": async (limited) => {
          const absorb = await hold(testimony("The fifth.", "2027-01-05"));
          const { id } = await hold(testimony("The eighth.", "2027-01-08"));
          if (limited) await add(id, await by("2027-01-20"));
          await wrote(w, mergeEvents, { keep: id, absorb: absorb.id, reason: "One meeting." });
          return id;
        },
      };
      const expected: Record<string, [string, boolean, string]> = {
        "a source's row read again with its new day": ["rescheduled", false, "2027-01-17"],
        "a limited document put it off before it had a day": ["rescheduled", true, "2027-01-10"],
        "its first open day given with the status": ["rescheduled", false, "2027-01-17"],
        "the day it was put off from split off since": ["rescheduled", true, "2027-01-10"],
        "put off, and then merged with one put off before it had a day": ["rescheduled", true, "2027-01-10"],
        "merged with one held before it": ["scheduled", false, "2027-01-08"],
      };
      for (const [history, run] of Object.entries(histories))
        for (const limited of [false, true]) {
          const id = await run(limited);
          const seen = teamTime(w.time, w.ctx.ann).event(id as Id<string>);
          assert.deepEqual(
            [seen?.status, seen?.putOff, seen?.when?.value],
            expected[history],
            `${history}, ${limited}`,
          );
        }
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a meeting moved again and then canceled tells each day it was put off from, but one that a limited document gives":
    async (s) => {
      const w = await world(s);
      const { id } = await event(w, "meeting", "2027-01-12");
      /** What the whole team is told once a status is stated, by the notice of a new day that governs, where there is one. */
      const told = async (said: string | null, date: string | null, restricted = false) => {
        let attestation: object = testimony("The clerk said so.");
        if (date !== null) {
          attestation = { datedFact: (await datedFact(w, document(w, restricted), date)).id, passage: null };
          const by = (await wrote(w, attest, { event: id, attestation })).attestations.at(-1)?.id;
          await wrote(w, chooseGoverning, { event: id, attestation: by, reason: "It is the notice's day." });
        }
        if (said !== null) await wrote(w, setStatus, { event: id, status: said, attestation });
        const seen = teamTime(w.time, w.ctx.ann).event(id);
        assert.ok(seen !== null);
        return [dateGiven(seen)?.value ?? null, seen.putOffFrom];
      };
      const [first, second] = [day("2027-01-12"), day("2027-01-20")];
      assert.deepEqual(await told("postponed", null), [null, [first]]);
      assert.deepEqual(await told("rescheduled", "2027-01-20"), ["2027-01-20", [first]]);
      // Another day is no move by itself, and one that a limited document gives is told by nothing.
      assert.deepEqual(await told(null, "2027-01-27", true), ["2027-01-20", [first]]);
      assert.deepEqual(await told("postponed", null), [null, [first, second]]);
      // Back on its first day, it is held then.
      assert.deepEqual(await told("rescheduled", "2027-01-12"), ["2027-01-12", [second]]);
      assert.deepEqual(await told("rescheduled", "2027-02-03"), ["2027-02-03", [first, second]]);
      assert.deepEqual(await told("canceled", null), [null, [first, second]]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a meeting whose new day governed before it was said to be moved tells its old day, and one day in two zones is one":
    async (s) => {
      const w = await world(s);
      const moved = async (id: string, date: object) => {
        const by = (await wrote(w, attest, { event: id, attestation: testimony("So it says.", date) })).attestations.at(
          -1,
        )?.id;
        await wrote(w, chooseGoverning, { event: id, attestation: by, reason: "It is the notice's day." });
      };
      const status = (id: string, said: string) =>
        wrote(w, setStatus, { event: id, status: said, attestation: testimony("The clerk said so.") });
      const told = (id: string) => {
        const seen = teamTime(w.time, w.ctx.ann).event(id as Id<string>);
        assert.ok(seen !== null);
        assert.deepEqual(eventPutOffFrom(w.time, w.ctx.ann, value(eventOf(w.time, w.ctx.ann, id))), seen.putOffFrom);
        return [dateGiven(seen)?.value ?? null, seen.putOffFrom];
      };
      const [first, second] = [day("2027-01-12"), day("2027-01-20")];
      const { id } = await event(w, "meeting", "2027-01-12");
      // A day attested that doesn't govern is no day the event held.
      await wrote(w, attest, { event: id, attestation: testimony("So it is planned.", second) });
      await status(id, "rescheduled");
      assert.deepEqual(told(id), [null, [first]]);

      const other = await event(w, "meeting", "2027-01-12");
      await moved(other.id, second);
      await status(other.id, "rescheduled");
      assert.deepEqual(told(other.id), [null, [first, second]]);
      await moved(other.id, day("2027-01-27"));
      assert.deepEqual(told(other.id), ["2027-01-27", [first, second]]);

      const zone = "America/New_York";
      const away = await event(w, "meeting", "2027-01-05");
      await moved(away.id, { ...first, zone });
      await status(away.id, "postponed");
      assert.deepEqual(told(away.id), [null, [{ ...first, zone }]]);
      await moved(away.id, { value: "2027-01-12T18:00", precision: "minute", zone });
      await status(away.id, "scheduled");
      assert.deepEqual(told(away.id), ["2027-01-12T18:00", []]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an end and a concern are graded by the attestation that governs only where the call may see it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const held = await event(w, "meeting", null, [council]);
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    await wrote(w, attest, { event: held.id, attestation: { datedFact: secret.id, passage: null } });
    const other = await event(w, "vote", "2026-12-01");
    const graded = async (kind: string, ctx = w.ctx.ann) => {
      const attestation = testimony("The clerk said so.");
      const { ends } = await wrote(w, relateEvents, { from: held.id, to: other.id, kind, attestation }, ctx);
      const ask = {
        node: held.id as Id<string>,
        kinds: [eventKinds(w.time).concerns],
        at: null,
        after: null,
        limit: 10,
      };
      const { items } = value(neighbours(w.reader, ctx, TIME_PACKAGE.name, ask));
      return [ends.from.letter, items.map(({ grounds }) => grounds.grade?.letter)];
    };
    assert.deepEqual(await graded("within"), ["B", ["B"]]);
    assert.deepEqual(await graded("answers", w.ctx.bo), [null, [null]]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "time as the whole team sees it is the same whoever asks, and tells only that an event names one the team does not see":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const clerk = await entity(w, "person", "Cal Reyes");
      const [hidden, open] = [document(w, true) as Id<string>, document(w) as Id<string>];
      const secret = await eventOn(w, hidden, "2026-12-01", [council]);
      const veiled = await eventOn(w, hidden, "2026-12-02", [clerk]);
      const notice = await datedFact(w, open, "2026-12-03");
      await wrote(w, attest, { event: veiled.id, attestation: { datedFact: notice.id, passage: null } });
      const minutes = await event(w, "publication", "2026-12-09", [council, veiled.id, secret.id]);
      const answering = { from: minutes.id, kind: "answers", attestation: testimony("They say so.") };
      await wrote(w, relateEvents, { ...answering, to: veiled.id });
      const plainly = await event(w, "publication", "2026-12-10", [council]);
      await datedFact(w, open, "2026-12-08", "published");
      for (const ctx of [w.ctx.ann, w.ctx.bo, w.ctx.admin]) {
        const team = teamTime(w.time, ctx);
        assert.deepEqual(team.event(minutes.id), {
          id: minutes.id,
          status: "scheduled",
          putOff: false,
          putOffFrom: [],
          when: day("2026-12-09"),
          concerns: [council, veiled.id].sort(),
          answers: [veiled.id],
          namesUnseen: true,
        });
        assert.equal(team.event(plainly.id)?.namesUnseen, false);
        // The limited document governs its day; without it, the open notice does.
        const seen = team.event(veiled.id);
        assert.deepEqual([seen?.when, seen?.concerns, seen?.status], [day("2026-12-03"), [], null]);
        assert.deepEqual([team.event(secret.id), team.document(hidden)], [null, null]);
        assert.deepEqual(team.document(open), { published: [day("2026-12-08")], attests: [veiled.id] });
        const of = (id: string, kind: "meeting" | "publication") => team.events(id as never, kind).map((one) => one.id);
        assert.deepEqual(of(council, "publication"), [minutes.id, plainly.id].sort());
        assert.deepEqual([of(council, "meeting"), of(clerk, "meeting"), of(veiled.id, "publication")], [[], [], []]);
      }
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what attested, chose and put off an event, as held before this release, is read on after it": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const opened = () => value(openStore(s.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
    // The attestations as the release before left them, and the tables whose steps read them as their first step did.
    const steps = new Map([
      [ATTESTATION, 2],
      [DRAWN_FOR, 1],
      [CONCERN, 1],
      [STATED, 1],
    ]);
    const tables = TIME_PACKAGE.tables
      .filter((one) => one !== PASSAGE_ON)
      .map((one) =>
        steps.has(one)
          ? value(declareTable({ ...one, migrations: one.migrations.slice(0, steps.get(one)) } as never))
          : one,
      );
    const was = (table: TableDeclaration) => tables.find(({ name }) => name === table.name) ?? table;
    const before = value(bindPackage(opened(), { ...TIME_PACKAGE, tables }));
    const at = (hour: number) => `2026-12-01T0${hour}:00:00Z`;
    const [passage, when] = ['{"document":"DOC-1"}', '{"precision":"day","value":"2027-01-05","zone":"UTC"}'];
    const attested = (seq: number, form: string, date: string | null, hour: number) =>
      sql`INSERT INTO ${was(ATTESTATION)} (seq, id, event, form, dated_fact, passage, value, precision, zone, directness, grade, author, made_at) VALUES (${seq}, ${`att-${seq}`}, ${"EVT-1"}, ${form}, ${date === null ? "purged" : null}, ${date === null ? passage : null}, ${date}, ${"day"}, ${"UTC"}, ${"direct"}, ${"{}"}, ${"ann"}, ${at(hour)})`;
    const chosen = (seq: number) =>
      sql`INSERT INTO ${CHOICE} (event, attestation, reason, author, made_at) VALUES (${"EVT-1"}, ${`att-${seq}`}, ${"It governs."}, ${"ann"}, ${at(2)})`;
    const drawn = {
      fact: "f1",
      document: "DOC-1",
      asked_by: "FIND-1",
      proposal: 0,
      author: "ann",
      made_at: at(1),
    };
    const fact = {
      ...{ id: "f1", document: "DOC-2", passage, kind: "meeting", value: "2027-01-05", precision: "day", zone: "UTC" },
      ...{ method: "read", grade: "{}", unchecked: null, author: "ann", made_at: at(1) },
    };
    value(
      transact(before, { producedBy: { component: TIME_PACKAGE.name, version: "test" }, actor: actor("ann") }, (tx) => {
        for (const statement of [
          attested(1, "testimony", "2027-01-05", 1),
          attested(2, "source_row", "2027-01-08", 1),
          attested(3, "dated_fact", null, 1),
          attested(4, "testimony", "2027-01-17", 3),
          sql`INSERT INTO ${was(ATTESTATION)} (id, event, form, dated_fact, directness, grade, author, made_at) VALUES (${"att-5"}, ${"EVT-2"}, ${"dated_fact"}, ${"f1"}, ${"direct"}, ${"{}"}, ${"ann"}, ${at(1)})`,
          chosen(2),
          chosen(3),
          sql`INSERT INTO ${WHEN} (event, governing, value, days) VALUES (${"EVT-1"}, ${"att-3"}, ${when}, ${"[]"})`,
          sql`INSERT INTO ${was(STATED)} (event, part, value, attestation, author, made_at) VALUES (${"EVT-1"}, ${"status"}, ${'"rescheduled"'}, ${"att-4"}, ${"ann"}, ${at(3)})`,
        ])
          value(run(tx, statement));
        value(append(tx, was(DRAWN_FOR), drawn));
        value(append(tx, DATED_FACT, fact));
        return { ok: true as const, value: null };
      }),
    );
    const after = value(bindPackage(opened(), TIME_PACKAGE));
    const attests = sql`SELECT id FROM ${ATTESTATION} WHERE passage IS NOT NULL AND json_extract(passage, '$.document') = ${"DOC-1"}`;
    assert.deepEqual(value(read(after, attests)), [{ id: "att-3" }]);
    assert.deepEqual(value(read(after, sql`SELECT attestation, document FROM ${PASSAGE_ON}`)), [
      { attestation: "att-3", document: "DOC-1" },
    ]);
    const from = sql`SELECT id, fact_from FROM ${ATTESTATION} WHERE form = 'dated_fact' ORDER BY id`;
    assert.deepEqual(value(read(after, from)), [
      { id: "att-3", fact_from: null },
      { id: "att-5", fact_from: "DOC-2" },
    ]);
    assert.deepEqual(value(read(after, sql`SELECT asked_by, proposal, member FROM ${DRAWN_FOR}`)), [
      { asked_by: "FIND-1", proposal: 0, member: 0 },
    ]);
    const [kept] = value(read(after, sql`SELECT put_off_from FROM ${STATED}`));
    const row = { precision: "day", value: "2027-01-08", zone: "UTC" };
    const days = [
      { by: "att-3", row: null },
      { by: "att-2", row },
      { by: "att-1", row: null },
    ];
    assert.deepEqual(JSON.parse(String(kept?.put_off_from)), { days, after: [], said: {} });
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what put an event off, as held before what gave its day then was kept, reads on after it": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const opened = () => value(openStore(s.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
    // The table as its first step made it.
    const stated = value(declareTable({ ...STATED, migrations: STATED.migrations.slice(0, 1) } as never));
    const tables = TIME_PACKAGE.tables.map((one) => (one === STATED ? stated : one));
    const before = value(bindPackage(opened(), { ...TIME_PACKAGE, tables }));
    const at = "2026-12-01T00:00:00Z";
    const day = (date: string) => `{"precision":"day","value":"${date}","zone":"America/Los_Angeles"}`;
    const attested = (seq: number, form: string) =>
      sql`INSERT INTO ${ATTESTATION} (seq, id, event, form, directness, grade, author, made_at) VALUES (${seq}, ${`att-${seq}`}, ${`EVT-2026-${seq}`}, ${form}, ${"direct"}, ${"{}"}, ${"ann"}, ${at})`;
    const held = (seq: number) =>
      sql`INSERT INTO ${WHEN} (event, governing, value, days) VALUES (${`EVT-2026-${seq}`}, ${`att-${seq}`}, ${day("2026-10-01")}, ${"[]"})`;
    const status = (event: string, part: string, said: string) =>
      sql`INSERT INTO ${stated} (event, part, value, attestation, author, made_at) VALUES (${event}, ${part}, ${said}, ${"att-1"}, ${"ann"}, ${at})`;
    const writing = { producedBy: { component: TIME_PACKAGE.name, version: "test" }, actor: actor("ann") };
    value(
      transact(before, writing, (tx) => {
        for (const statement of [
          attested(1, "testimony"),
          attested(2, "source_row"),
          sql`INSERT INTO ${EVENT} (id, kind, author, made_at) VALUES (${"EVT-2026-1"}, ${"vote"}, ${"ann"}, ${at})`,
          held(1),
          held(2),
          status("EVT-2026-1", "status", '"rescheduled"'),
          status("EVT-2026-2", "status", '"postponed"'),
          status("EVT-2026-3", "status", '"rescheduled"'),
          status("EVT-2026-1", "status", '"canceled"'),
          status("EVT-2026-1", "place", "null"),
        ])
          value(run(tx, statement));
        return { ok: true as const, value: null };
      }),
    );
    const after = value(bindPackage(opened(), TIME_PACKAGE));
    assert.deepEqual(
      value(read(after, sql`SELECT put_off_from FROM ${STATED} WHERE part <> 'kind' ORDER BY seq`)).map((row) =>
        row.put_off_from === null ? null : JSON.parse(String(row.put_off_from)),
      ),
      [
        { after: [], days: [{ by: "att-1", row: null }], said: {} },
        { after: [], days: [{ by: "att-2", row: JSON.parse(day("2026-10-01")) }], said: {} },
        null,
        null,
        null,
      ],
    );
    assert.deepEqual(value(read(after, sql`SELECT event, value, attestation FROM ${STATED} WHERE part = 'kind'`)), [
      { event: "EVT-2026-1", value: '"vote"', attestation: "att-1" },
    ]);
  },
});
