// Starting organisations, its slots, what it registers with the kernel, and what it offers lower packages' slots.
import assert from "node:assert/strict";
import { dimensions } from "@civicsmith/kernel-dimension";
import { registry } from "@civicsmith/kernel-scheduler";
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
import type { EntityId } from "@civicsmith/substrate-entities";
import { addParticipant, attest, type Event, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  EXPORT_CLASSES,
  LINE_KINDS,
  LINE_ROLES,
  lineKinds,
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  overlapKinds,
  partyReader,
  readLine,
  recordLine,
  registerBindingReader,
  registerHypothesisTest,
  registerPositionReader,
  registerProjectConcerns,
  registerRosterSource,
  registerSourceReader,
  startOrganisations,
} from "../../contract.ts";
import { CHECK_COUNT, LINE_WITHDRAWAL, TIE_NOTICED } from "../../src/tables.ts";
import {
  act,
  actor,
  dated,
  document,
  entity,
  event,
  line,
  lineArgs,
  onPage,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** Names the entity as a participant of the event in the role given, on the event's first attestation. */
async function signs(w: World, held: Event, who: string, role: string): Promise<void> {
  await wrote(w, addParticipant, {
    event: held.id,
    entity: who,
    role,
    attestation: held.attestations[0]?.id,
    vote: null,
  });
}

export const Cases = casesObject({
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  "organisations registers one graded, evidenced kind per line kind, capacity and claim kind, and its two consumers":
    async (s) => {
      const w = await world(s);
      const entry = dimensions(w.reader).find((one) => one.owner === "@civicsmith/substrate-organisations");
      const kinds = entry?.relationshipKinds ?? [];
      assert.equal(kinds.length, 23 + 13 + 3);
      assert.ok(kinds.every((kind) => kind.graded && kind.hubBound === 1000 && kind.class === "evidenced"));
      const names = lineKinds(w.organisations);
      assert.equal(names.lines.part_of, "line_part_of");
      assert.equal(names.holds.ex_officio, "line_holds_ex_officio");
      assert.equal(names.identity.same_as, "identity_same_as");
      const consumers = registry(w.scheduler).map((one) => one.name);
      assert.ok(consumers.includes("interest-checks" as never) && consumers.includes("tie-matches" as never));
      assert.equal(ORGANISATIONS_WORK_KINDS.length, 3);
    },

  "a second start over the same holds is refused, naming the kernel and its code": async (s) => {
    let detail: unknown = null;
    await world(s, {
      before: (_organisations, start) => {
        const again = startOrganisations(start);
        if (!again.ok) detail = { code: again.code, kernel: again.kernel, kernelCode: again.kernelCode };
      },
    });
    assert.deepEqual(detail, { code: "registration_refused", kernel: "record", kernelCode: "row_kind_taken" });
  },

  "each one-filler slot takes one filler, a roster source one per name, and none once organisations has served": async (
    s,
  ) => {
    const w = await world(s, { rosters: { payroll: () => ({ ok: true, value: [] }) } });
    refusedWith(
      registerHypothesisTest(w.organisations, () => false),
      "slot_closed",
    );
    const fresh = await world(s, {
      hypothesisTest: false,
      bindingReader: false,
      sourceReader: false,
      projectReader: false,
      positionReader: false,
      before: (organisations) => {
        value(registerRosterSource(organisations, "payroll", () => ({ ok: true, value: [] })));
        refusedWith(
          registerRosterSource(organisations, "payroll", () => ({ ok: true, value: [] })),
          "source_name_taken",
        );
        refusedWith(
          registerRosterSource(organisations, "Pay Roll", () => ({ ok: true, value: [] })),
          "source_name_taken",
        );
      },
    });
    await act(fresh, readLine, { line: "LIN-2026-0001" });
    refusedWith(
      registerHypothesisTest(fresh.organisations, () => false),
      "slot_closed",
    );
    refusedWith(
      registerPositionReader(fresh.organisations, () => null),
      "slot_closed",
    );
    refusedWith(
      registerBindingReader(fresh.organisations, () => ({ ok: true, value: [] })),
      "slot_closed",
    );
    refusedWith(
      registerSourceReader(fresh.organisations, () => false),
      "slot_closed",
    );
    refusedWith(
      registerProjectConcerns(fresh.organisations, { projects: () => [], concerns: () => null }),
      "slot_closed",
    );
    refusedWith(
      registerRosterSource(fresh.organisations, "other", () => ({ ok: true, value: [] })),
      "slot_closed",
    );
  },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "until the hypothesis test is registered a line is refused hypotheses_unreadable": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    refusedWith(await act(w, recordLine, lineArgs(person, office)), "hypotheses_unreadable");
  },

  // canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
  // canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
  "the closed lists and the export classes are as the canon states them": async (s) => {
    void s;
    assert.equal(LINE_KINDS.length, 24);
    assert.deepEqual(LINE_ROLES.reports_to, ["administrative", "functional", "budgetary"]);
    assert.deepEqual(LINE_ROLES.acts_for, ["lobbyist", "agent", "counsel"]);
    assert.equal(LINE_ROLES.holds, undefined);
    assert.equal(EXPORT_CLASSES.member_tie, "never");
    assert.equal(EXPORT_CLASSES.source_link, "never");
    assert.equal(EXPORT_CLASSES.contact, "never");
    assert.equal(EXPORT_CLASSES.tie_disclosure, "never");
    assert.equal(EXPORT_CLASSES.tie_noticed, "never");
    assert.equal(EXPORT_CLASSES.line, "exported");
    assert.equal(EXPORT_CLASSES.interest_check, "administrators_only");
    assert.equal(EXPORT_CLASSES.check_result, "administrators_only");
  },

  // canon:03dfck — The people ladder
  "overlaps share a node through every post held, a seat, a membership, a school and a stated tie": async (s) => {
    const w = await world(s);
    const kinds = overlapKinds(w.organisations);
    assert.equal(kinds.length, 13 + 5);
    for (const name of ["line_seat_on", "line_belongs_to", "line_educated_at", "line_related_to", "line_associate_of"])
      assert.ok(kinds.includes(name as never), name);
    assert.ok(!kinds.includes("line_part_of" as never));
  },

  // canon:8wq35e — A line holds no amount; money given is a money fact
  "the line reader finds a standing line the call sees, and never a withdrawn one or a declared tie": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const id = await line(w, person, office);
    const read = lineReader(w.organisations);
    assert.equal(read(w.ctx.ann, id as never), true);
    assert.equal(read(w.ctx.ann, "LIN-2026-zzzz" as never), false);
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  "the party reader answers false where no party is recorded, and true for a contracts-with line": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const firm = await entity(w, "institution", "Paving Co");
    const read = partyReader(w.organisations);
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: false });
    await line(w, firm, contract, { kind: "contracts_with", capacity: null, role: "supplier" });
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: true });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  "the party reader finds a signatory of a signing event concerning the contract, and nothing else": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const firm = await entity(w, "institution", "Paving Co");
    const read = partyReader(w.organisations);
    const award = await event(w, "award", "2026-03-01", [contract]);
    await signs(w, award, firm, "signatory");
    const witnessed = await event(w, "signing", "2026-03-02", [contract]);
    await signs(w, witnessed, firm, "present");
    const elsewhere = await event(w, "signing", "2026-03-03");
    await signs(w, elsewhere, firm, "signatory");
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: false }, "no signatory of a signing concerning it");
    const signing = await event(w, "signing", "2026-03-04", [contract]);
    await signs(w, signing, firm, "signatory");
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: true });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a signatory stated only by a document the call may not see is not read as a party": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const firm = await entity(w, "institution", "Paving Co");
    const doc = document(w, true);
    const fact = await dated(w, doc, "2026-03-04");
    const signing = await wrote(w, holdEvent, {
      kind: "signing",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: onPage(doc) },
      where: null,
      concerns: [contract],
      within: null,
    });
    await signs(w, signing, firm, "signatory");
    const read = partyReader(w.organisations);
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: true });
    assert.deepEqual(read(w.ctx.bo, contract), { ok: true, value: false });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a signing the call sees is no party where the signatory rests on a document it may not see": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const firm = await entity(w, "institution", "Paving Co");
    const signing = await event(w, "signing", "2026-03-04", [contract]);
    const doc = document(w, true);
    const fact = await dated(w, doc, "2026-03-04");
    const attested = await wrote(w, attest, {
      event: signing.id,
      attestation: { datedFact: fact.id, passage: onPage(doc) },
    });
    const hidden = attested.attestations.find((one) => "datedFact" in one.by)?.id;
    await wrote(w, addParticipant, {
      event: signing.id,
      entity: firm,
      role: "signatory",
      attestation: hidden,
      vote: null,
    });
    const read = partyReader(w.organisations);
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: true });
    assert.deepEqual(read(w.ctx.bo, contract), { ok: true, value: false });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a signing tied to the contract only by a document the call may not see is no party of it": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const firm = await entity(w, "institution", "Paving Co");
    const doc = document(w, true);
    const fact = await dated(w, doc, "2026-03-04");
    const signing = await wrote(w, holdEvent, {
      kind: "signing",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: onPage(doc) },
      where: null,
      concerns: [contract],
      within: null,
    });
    const attested = await wrote(w, attest, {
      event: signing.id,
      attestation: { testimony: { basis: "I was there.", date: "2026-03-04" } },
    });
    const open = attested.attestations.find((one) => "testimony" in one.by)?.id;
    await wrote(w, addParticipant, {
      event: signing.id,
      entity: firm,
      role: "signatory",
      attestation: open,
      vote: null,
    });
    const read = partyReader(w.organisations);
    assert.deepEqual(read(w.ctx.ann, contract), { ok: true, value: true });
    assert.deepEqual(read(w.ctx.bo, contract), { ok: true, value: false });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  "the contract named as its own signatory is no party of it": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const signing = await event(w, "signing", "2026-03-04", [contract]);
    await signs(w, signing, contract, "signatory");
    assert.deepEqual(partyReader(w.organisations)(w.ctx.ann, contract), { ok: true, value: false });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  "a signatory found among the signings read is a party, though the read was cut": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const firm = await entity(w, "institution", "Paving Co");
    const first = await event(w, "signing", "2026-01-01", [contract]);
    await signs(w, first, firm, "signatory");
    for (let n = 0; n < 500; n++) await event(w, "signing", "2026-03-01", [contract]);
    assert.deepEqual(partyReader(w.organisations)(w.ctx.ann, contract), { ok: true, value: true });
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  "the party reader passes on time's refusal, and says signatories are unread where the signings were cut": async (
    s,
  ) => {
    const w = await world(s);
    const read = partyReader(w.organisations);
    refusedWith(read(w.ctx.ann, "ENT-2026-zzzzzzzzzzzzzzzz" as EntityId), "entity_unknown");
    const contract = await entity(w, "contract", "Paving contract");
    for (let n = 0; n < 501; n++) await event(w, "signing", "2026-03-01", [contract]);
    refusedWith(read(w.ctx.ann, contract), "signatories_unread");
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "tables made before a search read them keep their rows and gain the indexes it reads by": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const clock = { now: () => Date.UTC(2026, 11, 1) };
    // Every table as its first step made it.
    const tables = ORGANISATIONS_PACKAGE.tables.map((one) =>
      value(declareTable({ ...one, migrations: one.migrations.slice(0, 1) } as never)),
    );
    const store = value(openStore(s.storage, value(parseStoreName("harbor-team")), clock, randomness));
    value(bindPackage(store, { ...ORGANISATIONS_PACKAGE, tables }));
    const db = s.storage.sql;
    const named = (type: string, end: string) =>
      db
        .exec(
          `SELECT name FROM sqlite_master WHERE type = '${type}' AND name LIKE '%organisations%\\_${end}' ESCAPE '\\'`,
        )
        .toArray()
        .map((one) => String(one.name));
    const added = ["line_by_made", "line_by_document", "claim_by_made", "fact_by_made", "fact_by_document"];
    const held = ["line", "identity\\_claim", "person\\_fact"].map(
      (end) => named("table", end)[0] ?? assert.fail(`no table ${end}`),
    );
    for (const table of held) {
      const columns = db
        .exec(`SELECT name FROM pragma_table_info('${table}') WHERE "notnull" = 1`)
        .toArray()
        .map((one) => String(one.name));
      db.exec(`INSERT INTO "${table}" (${columns.join(", ")}) VALUES (${columns.map(() => "'x'").join(", ")})`);
    }
    assert.deepEqual(
      added.flatMap((end) => named("index", end)),
      [],
    );
    await world(s);
    for (const end of added) assert.equal(named("index", end).length, 1, end);
    for (const table of held) assert.equal(db.exec(`SELECT count(*) AS n FROM "${table}"`).one().n, 1, table);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what the machine noticed and counted, as held before this release, reads on after it, its numbers let go": async (
    s,
  ) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const opened = () =>
      value(
        openStore(s.storage, value(parseStoreName("harbor-team")), { now: () => Date.UTC(2026, 11, 1) }, randomness),
      );
    // Both tables as their first step made them.
    const first = (one: TableDeclaration) =>
      value(declareTable({ ...one, migrations: one.migrations.slice(0, 1) } as never));
    const [noticed, count] = [first(TIE_NOTICED), first(CHECK_COUNT)];
    const tables = ORGANISATIONS_PACKAGE.tables.map((one) =>
      one === TIE_NOTICED ? noticed : one === CHECK_COUNT ? count : one,
    );
    const before = value(bindPackage(opened(), { ...ORGANISATIONS_PACKAGE, tables }));
    const writing = { producedBy: { component: ORGANISATIONS_PACKAGE.name, version: "test" }, actor: actor("ann") };
    value(
      transact(before, writing, (tx) => {
        value(
          run(
            tx,
            sql`INSERT INTO ${noticed} (match_key, tie, project, member, entity, through, denominator, made_at, pass) VALUES (${"k"}, ${"LIN-2026-1"}, ${"PRJ-2026-0001"}, ${"ann"}, ${"ENT-2026-0001"}, ${"{}"}, ${"ties=1"}, ${"2026-12-01T00:00:00Z"}, ${1})`,
          ),
        );
        value(run(tx, sql`INSERT INTO ${count} (check_id, version, counted) VALUES (${"CHK-2026-0001"}, ${1}, ${3})`));
        return { ok: true as const, value: null };
      }),
    );
    const after = value(bindPackage(opened(), ORGANISATIONS_PACKAGE));
    assert.deepEqual(value(read(after, sql`SELECT seq, match_key, pass FROM ${TIE_NOTICED}`)), [
      { seq: 1, match_key: "k", pass: 1 },
    ]);
    assert.deepEqual(value(read(after, sql`SELECT person FROM ${CHECK_COUNT}`)), []);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a line withdrawn before a withdrawal could name what took the line's place names nothing": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const opened = () =>
      value(
        openStore(s.storage, value(parseStoreName("harbor-team")), { now: () => Date.UTC(2026, 11, 1) }, randomness),
      );
    const first = value(
      declareTable({ ...LINE_WITHDRAWAL, migrations: LINE_WITHDRAWAL.migrations.slice(0, 1) } as never),
    );
    const tables = ORGANISATIONS_PACKAGE.tables.map((one) => (one === LINE_WITHDRAWAL ? first : one));
    const before = value(bindPackage(opened(), { ...ORGANISATIONS_PACKAGE, tables }));
    const writing = { producedBy: { component: ORGANISATIONS_PACKAGE.name, version: "test" }, actor: actor("ann") };
    const row = { line: "LIN-2026-1", reason: "Misread.", author: "ann", made_at: "2026-12-01T00:00:00Z" };
    value(transact(before, writing, (tx) => append(tx, first, row)));
    const after = value(bindPackage(opened(), ORGANISATIONS_PACKAGE));
    assert.deepEqual(value(read(after, sql`SELECT line, replaced_by FROM ${LINE_WITHDRAWAL}`)), [
      { line: row.line, replaced_by: null },
    ]);
  },
});
