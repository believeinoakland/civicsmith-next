// Frozen tables of acts: who sees one, by what each cell and each number beside it rests on, and what goes with a
// document; what is waited for as a duty's acts are frozen; and what each column says of an act.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { deleteBundle, readBundle } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, linkUse, matchOccurrence, occurrencesOf } from "@civicsmith/substrate-obligations";
import { stateNoneOfAct, stateOfAct } from "@civicsmith/substrate-office-acts";
import { correctOffice, recordLine, setSector } from "@civicsmith/substrate-organisations";
import { recordPersonFact } from "@civicsmith/substrate-people";
import { addParticipant, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actsOfTable,
  freezeOccurrences,
  freezeUses,
  frozenStands,
  readTable,
  type TableKey,
  tablesRemoved,
} from "../../contract.ts";
import {
  act,
  actor,
  attested,
  captured,
  column,
  day,
  entity,
  event,
  expungeDocument,
  fireOnce,
  givesWay,
  heldUses,
  identifier,
  later,
  looked,
  page,
  pkg,
  refusedWith,
  table,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const EVER = { valid: { from: "2020-01-01", to: "2029-12-31", precision: "day", zone: ZONE } };
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const USES = { powers: null, office: null, from: null, to: null, classBy: null, focus: null };

/** The rows of a table by their event, each its cells by column. */
async function rowsOf(w: World, key: string) {
  const read = await looked(w, readTable, { table: key, after: null, limit: 50 });
  const named = read.rows.items.map(({ cells }) =>
    Object.fromEntries(read.table.header.map((name, i) => [name, cells[i] ?? null])),
  );
  const why = new Map(read.table.undetermined.listed.map((one) => [`${one.row} ${one.column}`, one.why]));
  return new Map(
    named.map((cells, i) => [
      String(cells.event),
      { ...cells, why: (name: string) => why.get(`${i + 1} ${name}`) } as Record<string, string | null> & {
        readonly why: (name: string) => string | undefined;
      },
    ]),
  );
}

const readBy = async (w: World, key: string, ctx: CallContext) => {
  const read = await act(w, readTable, { table: key, after: null, limit: 1 }, ctx);
  return read.ok ? "shown" : read.code;
};

/** States a part of what an office said of an act, as a document has it. */
const states = (w: World, of: object, says: object, words: string, document: string, said = "by_office") =>
  wrote(w, stateOfAct, { act: of, says, said, words, cites: page(document) });

const REASON = { part: "reason" };

/** A duty of an office on each award to it, or as given, due on 28 February 2026; under a law in force from the day
 *  given. */
async function dutyOn(w: World, office: EntityId, over: Record<string, unknown> = {}, from = "2020-01-01") {
  const document = captured(w);
  const stated = (on: string) => ({ stated: true, date: day(on), cites: page(document) });
  const law = await wrote(w, declareNorm, {
    citation: `P.E.B.L. § ${from}`,
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: [page(document)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: stated(from), end: stated("2099-12-31") },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the town under it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  });
  const none = { commitsTo: null, enforcer: null, observers: [], matter: null, reported: [], delegation: null };
  const fields = {
    ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, ...none, reviews: null, focus: null },
    performance: { act: "post the award", moneyFacts: [], reaches: [] },
    source: { kind: "norm", norm: law.id, path: null },
    trigger: { kind: "event", eventKind: "award", entity: office, onlyWhere: null },
    due: { basis: "window", date: day("2026-02-28") },
    exceptions: [{ words: "an emergency", cites: page(document) }],
    ...over,
  };
  return (await wrote(w, declareObligation, { fields, clause: "§ 4: shall post each award" })).obligation;
}

/** Records the amount that an event awards, or a limit, read from a document of its own. */
async function amount(w: World, figure: string, concerns: readonly string[], restricted = false) {
  const document = captured(w, restricted);
  const unnamed = { stated: false };
  const { fact } = await wrote(w, recordFact, {
    ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
    ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null },
    ...{ payer: unnamed, payee: unnamed, balanceClass: null, buys: null, concerns },
    ...{ source: { passage: page(document) }, method: "typed", inquiry: null },
  } as never);
  return { fact, document };
}

/** The limits of a duty that takes in what is awarded over $50,000. */
async function overFifty(w: World, office: EntityId) {
  const { fact: limit } = await amount(w, "$50,000", []);
  const of = { kind: "allocation", phase: "adopted", stage: null };
  const onlyWhere = { from: { limit, including: false }, upTo: null, of };
  return { trigger: { kind: "event", eventKind: "award", entity: office, onlyWhere } };
}

const ASKED = { asOf: "2026-03-09T16:00:00Z", from: "2026-01-01", to: "2026-03-08", classBy: null, focus: null };

/** The key of the occurrence that an event sets running. */
async function occurrenceKey(w: World, obligation: string, of: string): Promise<string> {
  const { occurrences } = await looked(w, occurrencesOf, { obligation, asOf: ASKED.asOf, from: null, to: null });
  return occurrences.find(({ trigger }) => trigger.ref === of)?.key ?? assert.fail("it sets the duty running");
}

/** Matches an occurrence, by its event, with an event or an exception. */
async function matched(w: World, obligation: string, of: string, by: { event?: string; exception?: number }) {
  const match = { event: null, exception: null, payment: null, ...by, reason: "It answers it." };
  await wrote(w, matchOccurrence, { obligation, occurrence: await occurrenceKey(w, obligation, of), ...match });
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a table of uses is seen by who may see what states a reason, that none is stated, a line, a class and an act beside, and is kept whole with a reason that is kept":
    async (s) => {
      const w = await world(s);
      const { clerk, power } = await heldUses(w, []);
      const mara = await entity(w, "person", "Mara Quill");
      const used = async (on: string) => {
        const { id, attestations } = await event(w, "waiver", on, [clerk]);
        await wrote(w, linkUse, { obligation: power, event: id, linked: true, reason: "it cites § 12" });
        const by = { event: id, attestation: attestations[0]?.id, vote: null };
        await wrote(w, addParticipant, { ...by, entity: mara, role: "subject" });
        return { id, of: { power, event: id } };
      };
      /** One cell of the act of a day, and whether Bo, who sees every act, sees the table. */
      const told = async (on: string, name: string, over: object = {}) => {
        const frozen = await wrote(w, freezeUses, { ...USES, from: on, to: on, ...over });
        const [row] = (await rowsOf(w, frozen.table.key)).values();
        return [row?.[name] ?? null, (await readBy(w, frozen.table.key, w.ctx.bo)) === "shown"];
      };
      const [REASONED, NONE, TIED, LIVES] = ["2026-02-10", "2026-02-11", "2026-02-12", "2026-02-13"];

      const reasoned = await used(REASONED);
      assert.deepEqual(await told(REASONED, "reason_said"), ["not_looked_for", true]);
      assert.deepEqual(await told(REASONED, "covered"), ["yes", true]);
      await states(w, reasoned.of, REASON, "Hardship.", captured(w, true));
      assert.deepEqual(await told(REASONED, "reason"), ["Hardship.", false]);
      const letter = captured(w);
      await states(w, reasoned.of, REASON, "Hardship.", letter);
      assert.deepEqual(await told(REASONED, "reason"), ["Hardship.", true], "a document he sees states it too");
      w.fakes.keptIn.set(letter, () => true);
      const { key } = (await wrote(w, freezeUses, { ...USES, from: REASONED, to: REASONED })).table;
      assert.deepEqual(
        [await readBy(w, key, w.ctx.assistant), await readBy(w, key, w.ctx.bo)],
        ["not_a_session", "shown"],
      );

      const silent = await used(NONE);
      const { document } = await attested(w, silent.id, NONE, true);
      await wrote(w, stateNoneOfAct, { act: silent.of, part: "reason", document });
      assert.deepEqual(await told(NONE, "reason_said"), ["none_stated", false]);

      await used(TIED);
      assert.deepEqual(await told(TIED, "relationship"), ["none held", true]);
      await wrote(w, recordLine, {
        ...{ kind: "holds", from: mara, to: clerk, role: null, capacity: "employee", title: null, valid: EVER },
        basis: { passage: page(captured(w, true)) },
      });
      assert.deepEqual(await told(TIED, "relationship"), ["holds", false]);

      // A line to the office that this one was entered twice as is a line to it.
      const [TWICE, right] = ["2026-02-15", await entity(w)];
      const twice = await event(w, "waiver", TWICE, [clerk]);
      const ivo = await entity(w, "person", "Ivo Marsh");
      const at = { event: twice.id, attestation: twice.attestations[0]?.id, vote: null };
      await wrote(w, addParticipant, { ...at, entity: ivo, role: "subject" });
      await wrote(w, linkUse, { obligation: power, event: twice.id, linked: true, reason: "it cites § 12" });
      await wrote(w, recordLine, {
        ...{ kind: "holds", from: ivo, to: right, role: null, capacity: "employee", title: null, valid: EVER },
        basis: { passage: page(captured(w)) },
      });
      assert.deepEqual(await told(TWICE, "relationship"), ["none held", true]);
      await wrote(w, correctOffice, { office: clerk, to: right }, w.ctx.ada);
      assert.deepEqual(await told(TWICE, "relationship"), ["holds", true]);

      const other = await entity(w, "person", "Ivo Tarn");
      const lived = await event(w, "waiver", LIVES, [clerk]);
      const by = { event: lived.id, attestation: lived.attestations[0]?.id, vote: null };
      await wrote(w, addParticipant, { ...by, entity: other, role: "subject" });
      await wrote(w, linkUse, { obligation: power, event: lived.id, linked: true, reason: "it cites § 12" });
      const classBy = { by: "locality" };
      assert.deepEqual(await told(LIVES, "subject_class", { classBy }), ["not stated", true]);
      const lives = { person: other, kind: "locality", value: "Harbor Town", valid: EVER };
      await wrote(w, recordPersonFact, { ...lives, cites: page(captured(w, true)) });
      assert.deepEqual(await told(LIVES, "subject_class", { classBy }), ["Harbor Town", false]);

      const vessel = await entity(w, "institution", "Quill Marine");
      const [SECTORED, classed] = ["2026-02-14", { classBy: { by: "sector" } }];
      const done = await event(w, "waiver", SECTORED, [clerk]);
      const to = { event: done.id, attestation: done.attestations[0]?.id, vote: null };
      await wrote(w, addParticipant, { ...to, entity: vessel, role: "subject" });
      await wrote(w, linkUse, { obligation: power, event: done.id, linked: true, reason: "it cites § 12" });
      await wrote(w, setSector, { entity: vessel, sector: "company", basis: null });
      assert.deepEqual(await told(SECTORED, "subject_class", classed), ["company", true]);
      await wrote(w, setSector, { entity: vessel, sector: "nonprofit", basis: page(captured(w, true)) });
      assert.deepEqual(await told(SECTORED, "subject_class", classed), ["nonprofit", false], "the latest governs");

      // An act that nobody linked to a power is counted beside, and a hidden document states that the office did it.
      const beside = async () => {
        const { table: held } = await wrote(w, freezeUses, {
          ...USES,
          office: clerk,
          from: "2026-02-20",
          to: "2026-02-20",
        });
        const { frozen } = held;
        return [frozen?.of === "uses" && frozen.unlinked, await readBy(w, held.key, w.ctx.bo)];
      };
      // A use of the next day, as its own zone writes it, is linked all the same.
      const night = { value: "2026-02-21T02:00", precision: "minute", zone: "UTC" };
      const linked = await event(w, "waiver", night, [clerk]);
      await wrote(w, linkUse, { obligation: power, event: linked.id, linked: true, reason: "it cites § 12" });
      const unlinked = await event(w, "waiver", "2026-02-20");
      assert.deepEqual(await beside(), [0, "shown"]);
      const { attestation } = await attested(w, unlinked.id, "2026-02-20", true);
      await wrote(w, addParticipant, { event: unlinked.id, entity: clerk, role: "decider", attestation, vote: null });
      assert.deepEqual(await beside(), [1, "table_unknown"]);

      const hidden = await heldUses(w, [], true);
      refusedWith(await act(w, freezeUses, { ...USES, powers: [hidden.power] }, w.ctx.bo), "obligation_unknown");
      const empty = await wrote(w, freezeUses, { ...USES, powers: [hidden.power] });
      assert.deepEqual([empty.table.rows, await readBy(w, empty.table.key, w.ctx.bo)], [0, "table_unknown"]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:2fvj3r — Expunging
  "a duty's table is seen by who may see the amount, the match and the calculation that a state rests on, and goes with each":
    async (s) => {
      const w = await world(s);
      const office = await entity(w);
      const id = await dutyOn(w, office, await overFifty(w, office));
      const frozenOn = async (on: string) => {
        const { table: held } = await wrote(w, freezeOccurrences, { ...ASKED, obligation: id, from: on, to: on });
        const [row] = (await rowsOf(w, held.key)).values();
        return { key: held.key, told: [row?.state, row?.covered, await readBy(w, held.key, w.ctx.bo)] };
      };
      const awarded = async (on: string, restricted = false) => {
        const award = await event(w, "award", on, [office]);
        return { award: award.id, ...(await amount(w, "$60,000", [award.id], restricted)) };
      };

      await awarded("2026-02-02");
      assert.deepEqual((await frozenOn("2026-02-02")).told, ["overdue", "yes", "shown"]);
      await awarded("2026-02-03", true);
      assert.deepEqual((await frozenOn("2026-02-03")).told, ["overdue", "yes", "table_unknown"]);

      const answered = await awarded("2026-02-04");
      const posted = await event(w, "filing", null);
      const day4 = await attested(w, posted.id, "2026-02-04", true);
      await matched(w, id, answered.award, { event: posted.id });
      const met = await frozenOn("2026-02-04");
      assert.deepEqual(met.told, ["met", "yes", "table_unknown"]);

      const counted = await awarded("2026-02-05");
      const calculation = "CALC-2026-0001" as Id<string>;
      w.fakes.calculations.set(calculation, ({ caller }) => caller !== actor("bo"));
      const grade = { scale: "capture", letter: "B" } as const;
      const measured = [{ calculation, when: day("2026-02-05"), grade, current: true, meets: true }] as never;
      w.fakes.evidence.read = (_ctx, ask) => ({
        ok: true,
        value: { evidence: "trigger" in ask && ask.trigger.ref === counted.award ? measured : [], removed: [] },
      });
      const worked = await frozenOn("2026-02-05");
      assert.deepEqual(worked.told, ["met", "yes", "table_unknown"]);

      // What the match's day was read from goes, and the calculation with what it was worked out from.
      later(w, 1);
      const cells = () =>
        s.storage.sql.exec(`SELECT count(*) AS held FROM "meaning__substrate_datasets__table_row"`).one().held;
      const before = Number(cells());
      await expungeDocument(w, day4.document, UNLAWFUL);
      w.fakes.calculations.delete(calculation);
      for (const { key } of [met, worked]) assert.equal(await readBy(w, key, w.ctx.ann), "table_unknown");
      later(w, 1);
      await fireOnce(w);
      assert.equal(cells(), before - 2);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a table whose reason a letter's old file gave goes with that, and the letter says that a table went": async (s) => {
    const w = await world(s);
    const { power, events } = await heldUses(w, ["waiver"]);
    const [letter, follows] = [captured(w), captured(w)];
    await states(w, { power, event: events[0]?.id }, REASON, "Hardship.", letter);
    const { key } = (await wrote(w, freezeUses, USES)).table;
    later(w, 1);
    await expungeDocument(w, follows, UNLAWFUL);
    await givesWay(w, letter, follows, "the letter without a passage");
    const noted = async () => (await looked(w, tablesRemoved, { document: letter })).removed.length;
    for (const _ of ["before what was read goes", "after it went"]) {
      assert.deepEqual([await readBy(w, key, w.ctx.ann), await noted()], ["table_unknown", 1]);
      later(w, 1);
      await fireOnce(w);
    }
  },

  // canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "a duty's table has every dated act with how the duty stood to it, and tells the others beside, each once": async (
    s,
  ) => {
    const w = await world(s);
    const office = await entity(w);
    const id = await dutyOn(w, office, await overFifty(w, office), "2026-02-01");
    const award = async (on: string | null, figure: string | null = "$60,000") => {
      const { id: made } = await event(w, "award", on, [office]);
      if (figure !== null) await amount(w, figure, [made]);
      return made;
    };
    const early = await award("2026-01-10");
    const late = await award("2026-02-10");
    const unknown = await award("2026-02-11", null);
    const freed = await award("2026-02-12");
    await matched(w, id, freed, { exception: 0 });
    const small = await award("2026-02-13", "$40,000");
    const undated = await award(null);
    const off = await award("2026-02-14");
    const smallOff = await award("2026-02-15", "$40,000");
    const said = { testimony: { basis: "The notice says so.", date: null } };
    for (const one of [off, smallOff]) await wrote(w, setStatus, { event: one, status: "canceled", attestation: said });

    const freeze = async (over: object = {}) =>
      (await wrote(w, freezeOccurrences, { ...ASKED, obligation: id, ...over })).table;
    const held = await freeze();
    const rows = await rowsOf(w, held.key);
    assert.deepEqual(
      [...rows].map(([one, { covered, state, reason_said }]) => [one, covered, state, reason_said]),
      [
        [early, "no", null, null],
        [late, "yes", "overdue", "not_looked_for"],
        [unknown, "not_told", "undetermined", "not_looked_for"],
        [freed, "yes", "discharged", "not_looked_for"],
      ],
    );
    assert.equal(rows.get(early)?.why("state"), "not_owed");
    const { frozen } = held;
    if (frozen?.of !== "occurrences") assert.fail("it is a duty's");
    assert.deepEqual([frozen.outside, frozen.canceled, frozen.undated], [2, 1, 1], `${small} ${undated} ${off}`);

    // It is told whether the same asking would read otherwise now, and of what its rows are.
    const now = async (key: string) => (await looked(w, frozenStands, { table: key })).now;
    assert.equal(await now(held.key), "same");
    const of = value(actsOfTable(w.datasets, w.ctx.ann, held.key as TableKey));
    assert.deepEqual([of.of, of.obligations, of.acts], ["occurrences", [id], [...rows.keys()]]);
    await states(
      w,
      { obligation: id, occurrence: await occurrenceKey(w, id, late) },
      REASON,
      "The site was down.",
      captured(w),
    );
    assert.equal(await now(held.key), "differ");

    const monthly = await dutyOn(w, office, { trigger: { kind: "date", date: day("2026-02-02") } });
    refusedWith(await act(w, freezeOccurrences, { ...ASKED, obligation: monthly }), "duty_without_acts");
    refusedWith(await act(w, freezeOccurrences, { ...ASKED, obligation: id }, w.ctx.sessionless), "not_a_member");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a table never tells a state by an amount whose document went while the rest was waited for": async (s) => {
    const w = await world(s);
    const office = await entity(w);
    const id = await dutyOn(w, office, await overFifty(w, office), "2026-02-01");
    // One of the last day here, and of the next as its own zone writes it, is asked for by itself, after the others.
    const night = { value: "2026-03-09T02:00", precision: "minute", zone: "UTC" };
    const asksAgain = await event(w, "award", night, [office]);
    await amount(w, "$60,000", [asksAgain.id]);
    const award = await event(w, "award", "2026-02-10", [office]);
    const { document } = await amount(w, "$60,000", [award.id]);
    let [isAnswered, isGone] = [false, false];
    w.fakes.evidence.read = (_ctx, ask) => {
      const ref = "trigger" in ask ? ask.trigger.ref : null;
      if (ref === asksAgain.id && isAnswered && !isGone) {
        isGone = true;
        const { hold, store } = w.intake;
        const bundle = document as Id<string>;
        const base = value(readBundle(hold, w.ctx.ada, bundle)).version;
        const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: w.ctx.ada.caller };
        const gone = { bundle, base, reason: "It may not be held." };
        value(transact(store, by, (tx) => deleteBundle(hold, tx, w.ctx.ada, gone)));
      }
      if (ref === award.id) isAnswered = true;
      return { ok: true, value: { evidence: [], removed: [] } };
    };
    const held = (await wrote(w, freezeOccurrences, { ...ASKED, obligation: id })).table;
    const row = (await rowsOf(w, held.key)).get(award.id);
    assert.deepEqual([isGone, row?.covered, row?.state], [true, "not_told", "undetermined"]);
  },

  // canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
  // canon:4x1he7 — Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
  // canon:7xt021 — People of whom no group is stated are counted, as "not stated"
  // canon:7cyfr6 — The group a person belongs to is taken from a cited document, never guessed
  "a reason and a decision are the office's own before a reported one, and of two offices only where both say the same; a class is read by an identifier; none moves the grade":
    async (s) => {
      const w = await world(s);
      const [one, two] = [await heldUses(w, []), await heldUses(w, [])];
      const used = async (on: string, powers: readonly string[], number: string | null) => {
        const { id, attestations } = await event(w, "discretion", on, [one.clerk]);
        const person = await entity(w, "person", "Mara Quill");
        if (number !== null) await identifier(w, person, "vendor", number);
        const by = { event: id, attestation: attestations[0]?.id, vote: null };
        await wrote(w, addParticipant, { ...by, entity: person, role: "subject" });
        for (const obligation of powers)
          await wrote(w, linkUse, { obligation, event: id, linked: true, reason: "it cites § 12" });
        return id;
      };
      const [own, reported, same, apart] = [
        await used("2026-02-10", [one.power], "V-100"),
        await used("2026-02-11", [one.power], "V-200"),
        await used("2026-02-12", [one.power, two.power], "V-300"),
        await used("2026-02-28", [one.power, two.power], null),
      ];
      const says = (event: string, words: string, power = one.power, said = "by_office") =>
        states(w, { power, event }, REASON, words, captured(w), said);
      await says(own, "Hardship.");
      await says(own, "It was a favor.", one.power, "reported");
      await says(reported, "It was a favor.", one.power, "reported");
      for (const power of [one.power, two.power]) await says(same, "Hardship.", power);
      await says(apart, "Hardship.");
      await says(apart, "The rule is unclear.", two.power);
      const decides = (event: string, decided: string, said = "by_office") =>
        states(w, { power: one.power, event }, { part: "decision", decided }, `It is ${decided}.`, captured(w), said);
      await decides(own, "granted");
      await decides(reported, "granted");
      await decides(reported, "denied", "reported");

      const plain = await wrote(w, freezeUses, USES);
      const list = "permit,group\r\nV-100,Black\r\nV-200,White\r\nV-200,Black\r\n";
      const columns = [
        column("permit", "string", { role: "entity_key", resolves: { space: "vendor" } }),
        column("group"),
      ];
      const groups = value(await table(w, list, columns)).written.key;
      const classBy = { by: "table", table: groups, column: "group", ofPeople: true };
      refusedWith(
        await act(w, freezeUses, { ...USES, classBy: { ...classBy, ofPeople: false } }),
        "subject_class_refused",
      );
      const frozen = await wrote(w, freezeUses, { ...USES, classBy });
      const rows = await rowsOf(w, frozen.table.key);
      const cells = (id: string, ...names: readonly string[]) => names.map((name) => rows.get(id)?.[name]);
      const REASONS = ["reason_said", "reason"];
      const DECISIONS = ["decision_said", "decision"];
      assert.deepEqual(cells(apart, "month", "year"), ["2026-02", "2026"]);
      assert.deepEqual(cells(own, ...REASONS, ...DECISIONS), ["stated", "Hardship.", "stated", "granted"]);
      assert.deepEqual(cells(reported, ...REASONS, ...DECISIONS), ["reported", "It was a favor.", "stated", null]);
      assert.deepEqual(cells(same, ...REASONS), ["stated", "Hardship."]);
      assert.deepEqual([...cells(apart, ...REASONS), rows.get(apart)?.why("reason")], ["stated", null, "not_settled"]);
      assert.deepEqual(
        [own, reported, same, apart].map((id) => rows.get(id)?.subject_class),
        ["Black", null, "not stated", "not stated"],
      );
      assert.equal(rows.get(reported)?.why("subject_class"), "not_settled");
      assert.deepEqual([frozen.grade, frozen.rowGrades], [plain.grade, plain.rowGrades]);
      const alike = value(actsOfTable(w.datasets, w.ctx.ann, frozen.table.key as TableKey)).columns;
      const shown = alike.flatMap(({ column: name, called, ofPeople, namesPersons }) =>
        ofPeople || namesPersons ? [[name, called, ofPeople, namesPersons]] : [],
      );
      assert.deepEqual(shown, [
        ["subject", null, false, true],
        ["subject_class", "group", true, false],
      ]);
      refusedWith(actsOfTable(w.datasets, w.ctx.ann, groups as TableKey), "table_unknown");
    },
});
