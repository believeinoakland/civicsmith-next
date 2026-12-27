// The acts on lines and their plain reads: a member's record and withdrawal, the rows a source system holds, one line
// and an entity's page; sectors and seeded offices.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import type { EntityId } from "@civicsmith/substrate-entities";
import { attest, chooseGoverning, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  confirmOffices,
  correctOffice,
  expunge,
  importSourceLines,
  type Line,
  lastOfficeAct,
  linesOf,
  type OfficeState,
  officeReadAs,
  officeReadings,
  officesAsHeld,
  officesReadAlike,
  officesReadFor,
  readLine,
  recordLine,
  type SectorHeld,
  sectorsOf,
  seededOffice,
  seedOffices,
  setSector,
  withdrawLine,
} from "../../contract.ts";
import {
  act,
  days,
  document,
  entity,
  event,
  legistar,
  line,
  lineArgs,
  looked,
  onPage,
  refusedWith,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

/** A person known by a number to a source, a seat, and the import of the source's one row of who holds it. */
async function seated(w: World) {
  const [person, seat] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Seat 3")];
  await legistar(w, person, "P-12");
  const row = (fields: Record<string, unknown>) => ({
    kind: "holds",
    from: person,
    to: seat,
    role: null,
    capacity: "elected",
    valid: days("2022-01-01", null),
    system: "person",
    key: "row-1",
    identifier: "P-12",
    ...fields,
  });
  const importing = async (fields: Record<string, unknown>) => {
    const [one] = await wrote(w, importSourceLines, { rows: [row(fields)] }, w.ctx.scheduler);
    return one as unknown as Record<string, string>;
  };
  return { seat, row, importing };
}

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "no telephone number is taken into a line's title, nor an address into what a member states of it, and a title that only resembles one is":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
      const titled = (title: string) =>
        act(w, recordLine, lineArgs(pat, office, { title, basis: { passage: onPage(doc) } }));
      refusedWith(await titled("Clerk, tel. 555-0100"), "phone_in_text");
      const stated = { testimony: { author: "ann", statement: "He lives at 12 Oak Street." } };
      refusedWith(await act(w, recordLine, lineArgs(pat, office, { basis: stated })), "street_address_in_text");
      for (const title of [
        "Clerk of the Harbor",
        "Judge, Department 5 Superior Court",
        "Presiding Justice, Division 3 Appellate Court",
        "Commissioner, District 4 Park Place",
      ])
        value(await titled(title));
    },

  // canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
  // canon:xw2sj3 — Two-part grade
  "a member's line on their testimony is graded D in both parts, kept apart, and read back with every field": async (
    s,
  ) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const id = await line(w, person, office, { title: "Clerk of the Town" });
    const read = await looked<unknown, Line, string>(w, readLine, { line: id });
    assert.equal(read.kind, "holds");
    assert.deepEqual(read.from, { entity: person });
    assert.equal(read.capacity, "employee");
    assert.equal(read.title, "Clerk of the Town");
    assert.deepEqual(read.assertion, { scale: "testimony", letter: "D", author: "ann" });
    assert.equal(read.ends?.weaker.letter, "D");
    assert.equal(read.machineWritten, false);
    assert.equal(read.withdrawn, null);
    assert.equal(read.attribution, null);
    assert.match(read.id, /^LIN-2026-/);
  },

  // canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
  "a line from a passage is asserted at C, and an end the document resolves nothing to is the recorder's word": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const id = await line(w, person, office, { basis: { passage: onPage(doc) } });
    const read = await looked<unknown, Line, string>(w, readLine, { line: id });
    assert.deepEqual(read.assertion, { scale: "connection", letter: "C" });
    assert.deepEqual(read.ends?.from, { scale: "testimony", letter: "D", author: "ann" });
  },

  // canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
  // canon:nb5m8x — Any line from a name match is a member's decision
  "recordLine refuses each field as its code says": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const body = await entity(w, "body", "Town Council");
    const proceeding = await entity(w, "proceeding", "Case 1");
    const meeting = await event(w, "meeting", "2024-01-01");
    const ok = (fields: Record<string, unknown>) => act(w, recordLine, lineArgs(person, office, fields));
    refusedWith(await ok({ kind: "knows" }), "vocabulary_unknown", "kind");
    refusedWith(await ok({ capacity: null }), "vocabulary_unknown", "capacity missing on holds");
    refusedWith(await ok({ capacity: "boss" }), "vocabulary_unknown", "capacity off the list");
    refusedWith(await ok({ kind: "part_of", capacity: "employee" }), "vocabulary_unknown", "capacity on part_of");
    refusedWith(await ok({ kind: "reports_to", capacity: null, role: "spiritual" }), "vocabulary_unknown", "role");
    refusedWith(await ok({ kind: "part_of", capacity: null, title: "x" }), "vocabulary_unknown", "title");
    refusedWith(await ok({ title: "   " }), "text_malformed", "blank title");
    refusedWith(await ok({ from: "ENT-2026-9999" }), "entity_refused", "unknown end");
    refusedWith(await act(w, recordLine, lineArgs(office, office)), "entity_refused", "holder not a person");
    refusedWith(await act(w, recordLine, lineArgs(person, person)), "line_self");
    refusedWith(
      await act(w, recordLine, lineArgs(person, body, { kind: "seat_on", capacity: null })),
      "entity_refused",
      "seat on from a person",
    );
    refusedWith(
      await act(w, recordLine, lineArgs(person, office, { kind: "party_to", capacity: null })),
      "entity_refused",
      "party to a non-proceeding",
    );
    refusedWith(await ok({ valid: { from: "2020-01-01" } }), "validity_malformed", "not the common form");
    refusedWith(await ok({ valid: days("2021-01-01", "2020-01-01") }), "validity_malformed", "end before start");
    refusedWith(
      await ok({ valid: { valid: { from: { value: "2020-01-01", event: meeting.id }, to: null } } }),
      "validity_malformed",
      "both",
    );
    refusedWith(
      await ok({ valid: { valid: { from: { event: meeting.id, edge: "start" }, to: null } } }),
      "event_unknown",
      "a meeting bounds nothing",
    );
    refusedWith(
      await ok({ valid: { valid: { from: { event: "EVT-2026-zzzz", edge: "start" }, to: null } } }),
      "event_unknown",
    );
    refusedWith(
      await act(w, recordLine, lineArgs(person, office, { basis: { passage: onPage(hidden) } }), w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await ok({ valid: { valid: { from: { value: { value: "2020-01-01" } }, to: null } } }),
      "validity_malformed",
      "a value that is no text",
    );
    refusedWith(await ok({ kind: "associate_of", capacity: null }), "basis_refused", "an associate no document states");
    value(await ok({ kind: "associate_of", capacity: null, basis: { passage: onPage(doc) } }));
    refusedWith(await ok({ basis: null }), "basis_refused", "no basis");
    refusedWith(
      await ok({ basis: { rule: { profile: "p", entry: "e" } } }),
      "basis_refused",
      "a rule is the machine's",
    );
    refusedWith(
      await ok({ basis: { testimony: { author: "bo", statement: "x" } } }),
      "basis_refused",
      "another's testimony",
    );
    refusedWith(await ok({ basis: { testimony: { author: "ann", statement: " " } } }), "text_malformed", "statement");
    refusedWith(await ok({ amount: "$5" }), "amount_refused");
    refusedWith(await ok({ basis: { passage: onPage(doc), amount: "$5" } }), "amount_refused", "an amount nested");
    w.hypotheses.add("HYP-2026-0001");
    refusedWith(await ok({ basis: { testimony: { author: "ann", statement: "HYP-2026-0001" } } }), "hypothesis_cited");
    refusedWith(await ok({ extra: 1 }), "arguments_malformed");
    refusedWith(await act(w, recordLine, lineArgs(person, office), w.ctx.sessionless), "not_a_member");
    void proceeding;
  },

  // canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
  "an appointment bounds a holds line, read with the event's when": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const appointed = await event(w, "appointment", "2021-03-01");
    const id = await line(w, person, office, {
      valid: { valid: { from: { event: appointed.id, edge: "start" }, to: null, precision: "day" } },
    });
    const read = await looked<unknown, Line, string>(w, readLine, { line: id });
    const from = read.valid.valid.from as { readonly event: string; readonly at: { readonly value: string } };
    assert.equal(from.event, appointed.id);
    assert.equal(from.at.value, "2021-03-01");
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "an appointment put off or canceled bounds its line at no day until its day is held": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const appointed = await event(w, "appointment", "2021-03-01");
    const from = { event: appointed.id, edge: "start" };
    const bounded = (to: string | null) => ({ valid: { valid: { from, to, precision: "day" } } });
    const id = await line(w, person, office, bounded(null));
    refusedWith(await act(w, recordLine, lineArgs(person, office, bounded("2020-01-01"))), "validity_malformed");
    const attestation = { testimony: { basis: "The notice says so.", date: null } };
    const told = await wrote(w, setStatus, { event: appointed.id, status: "postponed", attestation });
    assert.deepEqual([told.when?.value, told.putOff], ["2021-03-01", true]);
    const read = await looked<unknown, Line, string>(w, readLine, { line: id });
    assert.deepEqual(read.valid.valid.from, { ...from, at: null });
    const off = await wrote(w, setStatus, { event: appointed.id, status: "canceled", attestation });
    assert.deepEqual([off.when?.value, off.putOff], ["2021-03-01", false]);
    const canceled = await looked<unknown, Line, string>(w, readLine, { line: id });
    assert.deepEqual(canceled.valid.valid.from, { ...from, at: null });
    // The day it did not happen on orders nothing: an end before it is no longer an end before the start.
    await line(w, person, office, bounded("2020-01-01"));
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a line from a restricted document is seen only by those who see the document": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const id = await line(w, person, office, { basis: { passage: onPage(hidden) } });
    refusedWith(await act(w, readLine, { line: id }, w.ctx.bo), "line_unknown");
    const page = await looked<unknown, { items: readonly Line[] }, string>(
      w,
      linesOf,
      { entity: person, kinds: null, direction: "both", withdrawn: false, after: null, limit: 10 },
      w.ctx.bo,
    );
    assert.equal(page.items.length, 0);
  },

  "withdrawing a line keeps it, shown withdrawn with who, when and why; a repeat is line_withdrawn": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const id = await line(w, person, office);
    refusedWith(await act(w, withdrawLine, { line: id, reason: "" }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, withdrawLine, { line: id, reason: "https://db.example.com/?q=jane doe" }),
      "text_malformed",
    );
    refusedWith(await act(w, withdrawLine, { line: "LIN-2026-none", reason: "Wrong." }), "line_unknown");
    refusedWith(await act(w, withdrawLine, { line: id, reason: "Wrong." }, w.ctx.sessionless), "not_a_member");
    await wrote(w, withdrawLine, { line: id, reason: "The wrong clerk." });
    const read = await looked<unknown, Line, string>(w, readLine, { line: id });
    assert.equal(read.withdrawn?.reason, "The wrong clerk.");
    assert.equal(read.withdrawn?.by, "ann");
    refusedWith(await act(w, withdrawLine, { line: id, reason: "Again." }), "line_withdrawn");
  },

  // canon:g7n2jv — Lines are not walked by this dimension; every chain is a preset of the one exploration
  "linesOf pages an entity's lines by kind and direction, withdrawn ones only when asked": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const school = await entity(w, "institution", "Harbor College");
    const a = await line(w, person, office);
    const b = await line(w, person, school, { kind: "educated_at", capacity: null });
    const c = await line(w, person, office, { valid: days("2010-01-01", "2011-01-01") });
    await wrote(w, withdrawLine, { line: c, reason: "Duplicate." });
    const ask = { entity: person, kinds: null, direction: "from", withdrawn: false, after: null, limit: 1 };
    const first = await looked<unknown, { items: readonly Line[]; next: string | null }, string>(w, linesOf, ask);
    assert.deepEqual(
      first.items.map((one) => one.id),
      [a],
    );
    const second = await looked<unknown, { items: readonly Line[]; next: string | null }, string>(w, linesOf, {
      ...ask,
      after: first.next,
    });
    assert.deepEqual(
      second.items.map((one) => one.id),
      [b],
    );
    assert.equal(second.next, null);
    const all = await looked<unknown, { items: readonly Line[] }, string>(w, linesOf, {
      ...ask,
      withdrawn: true,
      limit: 10,
    });
    assert.equal(all.items.length, 3);
    const to = await looked<unknown, { items: readonly Line[] }, string>(w, linesOf, {
      ...ask,
      direction: "to",
      limit: 10,
    });
    assert.equal(to.items.length, 0);
    refusedWith(await act(w, linesOf, { ...ask, kinds: ["knows"] }), "vocabulary_unknown");
    refusedWith(await act(w, linesOf, { ...ask, entity: "ENT-2026-9999" }), "entity_refused");
    refusedWith(await act(w, linesOf, { ...ask, after: "x" }), "position_malformed");
    refusedWith(await act(w, linesOf, { ...ask, limit: 501 }), "arguments_malformed");
  },

  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  "a source system's row backed by an identifier is written machine-written, once; any other row is refused": async (
    s,
  ) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const seat = await entity(w, "office", "Seat 3");
    const body = await entity(w, "body", "Town Council");
    await legistar(w, person, "P-12");
    const row = (fields: Record<string, unknown>) => ({
      kind: "holds",
      from: person,
      to: seat,
      role: null,
      capacity: "elected",
      valid: days("2022-01-01", null),
      system: "person",
      key: "row-1",
      identifier: "P-12",
      ...fields,
    });
    const answers = await wrote(
      w,
      importSourceLines,
      {
        rows: [
          row({}),
          row({ key: "row-2", identifier: "P-99" }),
          row({ key: "row-3", kind: "seat_on", from: seat, to: body, capacity: null }),
          row({ key: "row-4", capacity: "boss" }),
        ],
      },
      w.ctx.scheduler,
    );
    const [written, unbacked, seatRow, vocabulary] = answers as readonly Record<string, unknown>[];
    assert.ok(written !== undefined && "written" in written);
    assert.equal(unbacked?.refused, "basis_refused");
    assert.equal(seatRow?.refused, "basis_refused", "neither end holds the identifier");
    assert.equal(vocabulary?.refused, "vocabulary_unknown");
    const read = await looked<unknown, Line, string>(w, readLine, { line: (written as { written: string }).written });
    assert.equal(read.machineWritten, true);
    assert.deepEqual(read.assertion, { scale: "connection", letter: "B" });
    assert.equal(read.ends?.from.letter, "A");
    assert.equal(read.ends?.to.letter, "C");
    const again = await wrote(w, importSourceLines, { rows: [row({})] }, w.ctx.scheduler);
    assert.deepEqual(again, [{ key: "row-1", held: (written as { written: string }).written }]);
    refusedWith(
      await act(w, importSourceLines, { rows: Array.from({ length: 501 }, () => row({})) }, w.ctx.scheduler),
      "rows_over",
    );
    refusedWith(await act(w, importSourceLines, { rows: [{ kind: "holds" }] }, w.ctx.scheduler), "arguments_malformed");
  },

  "a line whose source's row states otherwise later is corrected, the one before kept, and what cites it flagged":
    async (s) => {
      const w = await world(s);
      const { seat, importing } = await seated(w);
      const { written: first } = await importing({});
      const ended = { valid: days("2022-01-01", "2024-06-30") };
      // A row refused leaves the line as it stands.
      assert.equal((await importing({ ...ended, capacity: "boss" })).refused, "vocabulary_unknown");
      assert.equal((await importing({ valid: days("2024-01-01", "2022-01-01") })).refused, "validity_malformed");
      assert.deepEqual(await importing({}), { key: "row-1", held: first });
      const { corrected, before } = await importing(ended);
      assert.equal(before, first);
      const read = (line: string | undefined) => looked<unknown, Line, string>(w, readLine, { line });
      assert.deepEqual((await read(corrected)).valid, ended.valid);
      const old = await read(first);
      assert.deepEqual(
        [old.valid, old.withdrawn?.reason, old.withdrawn?.replacedBy],
        [days("2022-01-01", null), null, corrected],
      );
      assert.deepEqual(await importing(ended), { key: "row-1", held: corrected });
      const { cascades } = value(cascadesSetOff(w.docs.hold, w.ctx.scheduler, "meaning", null, 10));
      assert.deepEqual(
        cascades.map(({ event }) => event),
        [{ cause: "source_status", source: first }],
      );
      const listed = async (withdrawn: boolean) =>
        (
          await looked<unknown, { readonly items: readonly Line[] }, string>(w, linesOf, {
            entity: seat,
            kinds: null,
            direction: "to",
            withdrawn,
            after: null,
            limit: 9,
          })
        ).items.map(({ id }) => id);
      assert.deepEqual([await listed(false), await listed(true)], [[corrected], [first, corrected]]);
    },

  "rows given again under a mark are answered as the first time, and what another mark wrote between is told to it alone":
    async (s) => {
      const w = await world(s);
      const { row, importing } = await seated(w);
      const { written: before = "" } = await importing({});
      const giving = (rows: readonly unknown[], mark: string) =>
        wrote(w, importSourceLines, { rows, mark }, w.ctx.scheduler);
      const until = (day: string) => row({ valid: days("2022-01-01", day) });
      const second = row({ key: "row-2" });
      const one = [until("2024-06-30"), second];
      const other = [until("2025-06-30"), second];
      const first = await giving(one, "look 1");
      const [corrected, written] = first as readonly Record<string, string>[];
      assert.deepEqual(first, [
        { key: "row-1", corrected: corrected?.corrected, before },
        { key: "row-2", written: written?.written },
      ]);
      const between = await giving(other, "look 2");
      const latest = (between[0] as unknown as Record<string, string>).corrected;
      assert.deepEqual(between, [
        { key: "row-1", corrected: latest, before: corrected?.corrected },
        { key: "row-2", held: written?.written },
      ]);

      assert.deepEqual(await giving(one, "look 1"), first);
      assert.deepEqual(await giving(other, "look 2"), between);
      const { withdrawn } = await looked<unknown, Line, string>(w, readLine, { line: latest });
      assert.equal(withdrawn, null, "the line the other one wrote stands");
      const third = await giving(
        [until("2025-06-30"), row({ key: "row-2", valid: days("2022-01-01", "2025-01-31") })],
        "3",
      );
      assert.deepEqual(await giving(other, "look 2"), between, "a row found held is told as held by the line it was");
      assert.deepEqual(third[0], { key: "row-1", held: latest });
      await wrote(w, expunge, { item: { line: before }, ground: { ground: "unlawful_to_hold" } });
      assert.deepEqual(
        (await giving(one, "look 1"))[0],
        { key: "row-1", written: corrected?.corrected },
        "one before that was expunged is not named",
      );
      refusedWith(await act(w, importSourceLines, { rows: one, mark: "" }, w.ctx.scheduler), "arguments_malformed");
    },

  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a line a member withdrew is not written again until its source's row states otherwise": async (s) => {
    const w = await world(s);
    const { importing } = await seated(w);
    const { written: first } = await importing({});
    await wrote(w, withdrawLine, { line: first, reason: "She never sat." });
    for (let n = 0; n < 2; n++) assert.deepEqual(await importing({}), { key: "row-1", held: first });
    const read = await looked<unknown, Line, string>(w, readLine, { line: first });
    assert.deepEqual([read.withdrawn?.by, read.withdrawn?.reason], ["ann", "She never sat."]);
    const ended = { valid: days("2022-01-01", "2024-06-30") };
    const { written: second } = await importing(ended);
    assert.ok(second !== undefined && second !== first);
    assert.deepEqual(await importing(ended), { key: "row-1", held: second });
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a source's row writes no line again once one from it was expunged, whatever it states, and what stands from it stays":
    async (s) => {
      const w = await world(s);
      const { importing } = await seated(w);
      const ended = { valid: days("2022-01-01", "2024-06-30") };
      const gone = async (line: string | undefined) =>
        wrote(w, expunge, { item: { line }, ground: { ground: "unlawful_to_hold" } });
      const refused = { key: "row-1", refused: "line_expunged", detail: null };
      const { written: first } = await importing({});
      const { corrected } = await importing(ended);
      await gone(first);
      assert.deepEqual(await importing(ended), { key: "row-1", held: corrected });
      assert.deepEqual(await importing({}), refused, "what the one expunged said");
      await gone(corrected);
      for (const fields of [ended, {}]) assert.deepEqual(await importing(fields), refused);
      const kept = s.storage.sql.exec("SELECT source FROM meaning__substrate_organisations__line_removed").toArray();
      const tried = String(sha256("person\u0000row-1"));
      assert.ok(kept.length === 2 && kept.every(({ source }) => source !== null && source !== tried));
      await importing({ key: "row-2" });
      await gone((await importing({ key: "row-2", ...ended })).corrected);
      assert.deepEqual(
        await importing({ key: "row-2" }),
        { ...refused, key: "row-2" },
        "one that a correction withdrew is not said to be held",
      );
    },

  // canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
  "a row that says what it said is held, though the event bounding its line has since moved past its end": async (
    s,
  ) => {
    const w = await world(s);
    const { importing } = await seated(w);
    const appointed = await event(w, "appointment", "2022-01-01");
    const from = { event: appointed.id, edge: "start" };
    const bounded = { valid: { valid: { from, to: "2024-06-30", precision: "day", zone: ZONE } } };
    const { written } = await importing(bounded);
    const moved = await wrote(w, attest, {
      event: appointed.id,
      attestation: { testimony: { basis: "The minutes say so.", date: "2025-01-01" } },
    });
    const attestation = moved.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: appointed.id, attestation, reason: "The minutes." });
    assert.deepEqual(await importing(bounded), { key: "row-1", held: written });
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "a row's days read in another zone are the same days, and a time of day in another is another": async (s) => {
    const w = await world(s);
    const { importing } = await seated(w);
    const from = (value: string, precision: string, zone: string) => ({
      valid: { valid: { from: value, to: null, precision, zone } },
    });
    const { written: first } = await importing(from("2022-01-01", "day", "America/Los_Angeles"));
    assert.deepEqual(await importing(from("2022-01-01", "day", "America/Halifax")), { key: "row-1", held: first });
    const { corrected } = await importing(from("2022-01-01T09:00", "minute", "America/Los_Angeles"));
    const { before } = await importing(from("2022-01-01T09:00", "minute", "America/Halifax"));
    assert.ok(corrected !== undefined);
    assert.equal(before, corrected);
  },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "rows two of which carry one system and key are refused, and nothing is written": async (s) => {
    const w = await world(s);
    const { row, importing } = await seated(w);
    const twice = [row({}), row({ valid: days("2022-01-01", "2024-06-30") })];
    refusedWith(await act(w, importSourceLines, { rows: twice }, w.ctx.scheduler), "arguments_malformed");
    assert.ok("written" in (await importing({})));
  },

  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  "until the hypothesis test is registered a source row is refused hypotheses_unreadable": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    const person = await entity(w, "person", "Pat Lee");
    const seat = await entity(w, "office", "Seat 3");
    await legistar(w, person, "P-12");
    const [one] = (await wrote(
      w,
      importSourceLines,
      {
        rows: [
          {
            kind: "holds",
            from: person,
            to: seat,
            role: null,
            capacity: "elected",
            valid: days(null, null),
            system: "person",
            key: "k",
            identifier: "P-12",
          },
        ],
      },
      w.ctx.scheduler,
    )) as readonly Record<string, unknown>[];
    assert.equal(one?.refused, "hypotheses_unreadable");
  },

  // canon:kk7x03 — Every organization carries a sector from a closed list
  // canon:prmc39 — Organization
  "a sector is set on an organisation, with its passage or on the member's word": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const firm = await entity(w, "institution", "Paving Co");
    const person = await entity(w, "person", "Pat Lee");
    const held = await wrote(w, setSector, { entity: firm, sector: "company", basis: onPage(doc) });
    assert.equal(held.sector, "company");
    assert.equal(held.by, "ann");
    assert.deepEqual((await wrote(w, setSector, { entity: firm, sector: "nonprofit", basis: null })).basis, null);
    refusedWith(await act(w, setSector, { entity: person, sector: "company", basis: null }), "entity_refused");
    refusedWith(await act(w, setSector, { entity: firm, sector: "church", basis: null }), "vocabulary_unknown");
    refusedWith(
      await act(w, setSector, { entity: firm, sector: "company", basis: onPage(hidden) }, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(await act(w, setSector, { entity: firm, sector: "company", basis: 3 }), "arguments_malformed");
    await wrote(w, setSector, { entity: firm, sector: "political", basis: onPage(hidden) });
    const sectors = async (ctx = w.ctx.ann) =>
      (await looked<unknown, readonly SectorHeld[], string>(w, sectorsOf, { entity: firm }, ctx)).map((one) => [
        one.sector,
        one.basis === null ? null : one.basis.document,
      ]);
    assert.deepEqual(await sectors(), [
      ["political", hidden],
      ["nonprofit", null],
      ["company", doc],
    ]);
    assert.deepEqual(
      await sectors(w.ctx.bo),
      [
        ["nonprofit", null],
        ["company", doc],
      ],
      "an act from a document Bo may not see is not his, and the next governs for him",
    );
    refusedWith(await act(w, sectorsOf, { entity: person }), "entity_refused");
    refusedWith(
      await act(w, setSector, { entity: firm, sector: "company", basis: null }, w.ctx.sessionless),
      "not_a_member",
    );
  },

  // canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
  // canon:r4ymb1 — An office is an entity distinct from its holder
  "seeding creates an office per profile entry, once, machine-written; only an administrator seeds": async (s) => {
    const w = await world(s);
    refusedWith(await act(w, seedOffices, {}), "not_an_administrator");
    const first = await wrote(w, seedOffices, {}, w.ctx.admin);
    assert.equal(first.created.length, 2);
    assert.equal(first.held, 0);
    const [clerk] = first.created;
    assert.equal(clerk?.machineWritten, true);
    assert.equal(clerk?.rule.profile, "test-harbor");
    const again = await wrote(w, seedOffices, {}, w.ctx.admin);
    assert.deepEqual(again, { created: [], held: 2 });
    assert.deepEqual(seededOffice(w.organisations, w.ctx.ann, clerk?.office as never), clerk);
    const own = await entity(w, "office", "Deputy Clerk");
    assert.equal(seededOffice(w.organisations, w.ctx.ann, own), null);
  },

  // canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
  "a seeding stopped once an office's entity was made is completed by the next, with that entity": async (s) => {
    const w = await world(s);
    const db = s.storage.sql;
    const { created } = await wrote(w, seedOffices, {}, w.ctx.admin);
    const [table] = db
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_seeded\\_office' ESCAPE '\\'")
      .toArray();
    // The row as a call leaves it that stops before it fills it.
    db.exec(`UPDATE "${table?.name}" SET office = NULL WHERE office = ?`, created[0]?.office);
    w.clock.advance(1000);
    const next = await wrote(w, seedOffices, {}, w.ctx.admin);
    assert.deepEqual([next.created.map(({ office }) => office), next.held], [[created[0]?.office], 1]);
    assert.deepEqual(await wrote(w, seedOffices, {}, w.ctx.admin), { created: [], held: 2 });
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal tells its caller which argument it is about, and which hypothesis was named": async (s) => {
    const w = await world(s);
    const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
    const told = async (fields: Record<string, unknown>) => {
      const asked = await act(w, recordLine, lineArgs(pat, office, fields));
      if (asked.ok) return null;
      const { ok: _, ...refusal } = asked;
      return refusal;
    };
    const field = (value: string) => [{ name: "field", value }];
    assert.deepEqual(await told({ capacity: "loud" }), { code: "vocabulary_unknown", facts: field("capacity") });
    assert.deepEqual(await told({ title: " " }), { code: "text_malformed", facts: field("title") });
    assert.deepEqual(await told({ to: "ENT-2026-9999" }), { code: "entity_refused", facts: field("to") });
    w.hypotheses.add("HYP-2026-0004");
    const basis = { testimony: { author: "ann", statement: "HYP-2026-0004" } };
    assert.deepEqual(await told({ basis }), { code: "hypothesis_cited", items: ["HYP-2026-0004"] });
  },

  // canon:8a58kc — Places and offices
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "an office says where it comes from and how it stands; an administrator confirms a list, or corrects one to another":
    async (s) => {
      const w = await world(s);
      const [seeded] = (await wrote(w, seedOffices, {}, w.ctx.admin)).created;
      const clerk = seeded?.office as string;
      const [named, other] = [
        await entity(w, "office", "Clerk's Office"),
        await entity(w, "office", "Clerk of Harbor"),
      ];
      const [body, unseen] = [await entity(w, "body", "Town of Harbor"), "ENT-2026-9999"];
      const held = (...offices: string[]) =>
        looked<unknown, readonly OfficeState[], string>(w, officesAsHeld, { offices });
      const none = { seeded: null, latest: null, readAs: null };
      assert.deepEqual(await held(named, clerk), [
        { office: named, ...none },
        { office: clerk, ...none, seeded },
      ]);
      const refused = await act(w, confirmOffices, { offices: [named, body, unseen] }, w.ctx.admin);
      assert.deepEqual(refused.ok ? null : [refused.code, refused.items], ["entity_refused", [body, unseen]]);
      assert.deepEqual((await held(named))[0]?.latest, null, "all or none");
      refusedWith(await act(w, confirmOffices, { offices: [named] }), "not_an_administrator");
      refusedWith(await act(w, officesAsHeld, { offices: Array(201).fill(named) }), "arguments_malformed");
      const correct = (office: string, to: string, ctx = w.ctx.admin) => act(w, correctOffice, { office, to }, ctx);
      refusedWith(await correct(named, clerk, w.ctx.ann), "not_an_administrator");
      const [state] = await wrote(w, confirmOffices, { offices: [named, named] }, w.ctx.admin);
      assert.deepEqual([state?.latest?.correctedTo, state?.latest?.by, state?.readAs], [null, "ada", null]);
      w.clock.advance(1000);
      const again = await wrote(w, confirmOffices, { offices: [named] }, w.ctx.admin);
      assert.deepEqual(again, [state], "one confirmed already is left as it is");
      value(await correct(other, named));
      const corrected = value(await correct(named, clerk)).written;
      assert.deepEqual([corrected.latest?.correctedTo, corrected.readAs], [clerk, clerk]);
      const [first] = await held(other);
      assert.deepEqual([first?.latest?.correctedTo, first?.readAs], [named, clerk], "read as the last one leads to");
      const readAs = (office: unknown) => officeReadAs(w.organisations, office as EntityId);
      assert.deepEqual([other, named, clerk].map(readAs), [clerk, clerk, clerk], "one never corrected is read itself");
      const field = async (asked: ReturnType<typeof correct>) => {
        const answer = await asked;
        return answer.ok ? null : [answer.code, answer.facts];
      };
      const about = (end: string) => ["entity_refused", [{ name: "field", value: end }]];
      assert.deepEqual(await field(correct(body, clerk)), about("office"));
      for (const [from, to] of [
        [clerk, body],
        [clerk, clerk],
        [clerk, other],
      ] as const)
        assert.deepEqual(await field(correct(from, to)), about("to"));
      await wrote(w, confirmOffices, { offices: [named] }, w.ctx.admin);
      assert.deepEqual(
        (await held(other, named)).map(({ readAs }) => readAs),
        [named, null],
      );
    },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "every office read in an office's place is told in order, one for each act that made it read as another": async (
    s,
  ) => {
    const w = await world(s);
    const named = async (label: string) => (await entity(w, "office", label)) as EntityId;
    const [first, second, third] = [await named("Clerk's Office"), await named("Clerk"), await named("Town Clerk")];
    const confirm = (...offices: EntityId[]) => wrote(w, confirmOffices, { offices }, w.ctx.admin);
    const correct = (office: EntityId, to: EntityId) => wrote(w, correctOffice, { office, to }, w.ctx.admin);
    const read = () => officesReadFor(w.organisations, first);
    await confirm(first, second);
    assert.deepEqual(read(), [first], "a first confirmation changes nothing");
    await correct(third, first);
    await confirm(third);
    await correct(first, second);
    await confirm(first);
    assert.deepEqual(read(), [first, second, first]);
    await correct(first, second);
    await confirm(second);
    await correct(second, third);
    assert.deepEqual(
      read(),
      [first, second, first, second, third],
      "and one that its corrections lead to is corrected",
    );
    assert.deepEqual(officesReadFor(w.organisations, second), [second, third]);
    await confirm(second, first);
    assert.deepEqual(read(), [first, second, first, second, third, first], "both confirmed at once is one act");

    // Of two read alike, one act moves both where it is on the office that both lead to.
    const last = lastOfficeAct(w.organisations);
    await correct(first, second);
    await correct(second, third);
    const since = (office: EntityId) => officeReadings(w.organisations, office).filter(({ act }) => act > last);
    const [one = assert.fail(), other = assert.fail()] = since(first);
    assert.deepEqual([one.office, other.office, since(second)], [second, third, [other]]);
    assert.deepEqual([one.act, other.act], [last + 1, lastOfficeAct(w.organisations)]);

    // All three read as the last now, whichever is asked about; one confirmed again is read by itself.
    const alike = (office: EntityId) => [...officesReadAlike(w.organisations, office)].sort();
    for (const office of [first, second, third]) assert.deepEqual(alike(office), [first, second, third].sort());
    await confirm(second);
    assert.deepEqual([alike(first), alike(third)], [[first, second].sort(), [third]]);
  },

  // canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
  "two seedings at once create each office once, each entry claimed before its entity is made": async (s) => {
    const w = await world(s);
    const both = await Promise.all([wrote(w, seedOffices, {}, w.ctx.admin), wrote(w, seedOffices, {}, w.ctx.admin)]);
    const created = both.flatMap((one) => one.created);
    assert.equal(created.length, 2, "each office once");
    assert.equal(new Set(created.map((one) => one.rule.entry)).size, 2);
    assert.deepEqual(await wrote(w, seedOffices, {}, w.ctx.admin), { created: [], held: 2 });
  },
});
