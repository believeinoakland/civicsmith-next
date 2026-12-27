// The reads over contracts: a page of records by kind; whether any party is recorded and what money is read over a
// contract, each through the slot the composition root fills, with fakes of the exact types; starting contracts; and
// the checks its bundle type carries at the record's gate.
import assert from "node:assert/strict";
import type { Figure } from "@civicsmith/found-calc";
import { registerDimension } from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { ForeignCode, RefusalFact } from "@civicsmith/kernel-ops";
import { judge, type Promotion } from "@civicsmith/kernel-record";
import type { AsJson } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ContractMoney,
  type ContractMoneyReader,
  contractsOfKind,
  contractValue,
  type DebtService,
  debtService,
  type MoneyChosen,
  type MoneyChosenAsked,
  type PartyReader,
  readContract,
  registerMoneyReader,
  registerPartyReader,
  startContracts,
} from "../../contract.ts";
import { act, bound, contract, contractDocument, entity, refusedWith, value, world } from "./support.ts";

const figure = (amount: string) => ({ amount, unit: "USD" }) as unknown as AsJson<Figure>;
const FACT = "MNY-2026-0001" as Id<string>;
const NATURAL: MoneyChosen = { states: null, facts: [], resolution: { by: "natural" } };
const WAITS = { facts: [FACT], leftOut: [], waitsOn: [] };
const MONEY: ContractMoney = {
  chosen: NATURAL,
  committed: { sum: figure("2000000"), facts: [FACT], leftOut: [] },
  paid: { refused: "axes_differ" as ForeignCode, ...WAITS },
  removed: [],
};
const ROWS: DebtService["rows"] = [
  {
    due: { value: "2027-01-01", precision: "day", zone: "America/Halifax" },
    principal: { sum: figure("100000"), facts: [FACT], leftOut: [] },
    interest: null,
    facts: [FACT],
  },
  {
    due: { value: "2027-07-01", precision: "day", zone: "America/Halifax" },
    principal: { refused: "axes_differ" as ForeignCode, ...WAITS },
    interest: { refused: "unit_mixed" as ForeignCode, ...WAITS },
    facts: [FACT],
  },
];
const SCHEDULE: DebtService = {
  ...{ chosen: NATURAL, removed: [], rows: ROWS },
  undated: [{ fact: FACT, why: "event_put_off" }],
};

/** A money reader answering what the case sets, and noting who asked about which contract, and what was chosen. */
function moneyReader() {
  const fake = {
    money: { ok: true, value: MONEY } as ReturnType<ContractMoneyReader["money"]>,
    schedule: { ok: true, value: SCHEDULE } as ReturnType<ContractMoneyReader["debtService"]>,
    asked: [] as string[],
    chosen: [] as (MoneyChosenAsked | null)[],
  };
  const reader: ContractMoneyReader = {
    money: (ctx, made, chosen) => {
      fake.asked.push(`${ctx.caller} ${made}`);
      fake.chosen.push(chosen);
      return fake.money;
    },
    debtService: (ctx, made, chosen) => {
      fake.asked.push(`${ctx.caller} ${made}`);
      fake.chosen.push(chosen);
      return fake.schedule;
    },
  };
  return { fake, reader };
}

export const Cases = casesObject({
  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  // canon:tnxf4b — The removal of cited material is never silent
  "a read says whether any party is recorded, through the party reader with the call's sight, and says none is recorded, with what went of who was":
    async (s) => {
      const asked: string[] = [];
      const answers = new Map<string, ReturnType<PartyReader>>();
      const reader: PartyReader = (ctx, made) => {
        asked.push(`${ctx.caller} ${made}`);
        return answers.get(made) ?? { ok: true, value: { recorded: false, removed: [] } };
      };
      const w = await world(s, (contracts) => value(registerPartyReader(contracts, reader)));
      const [some, none, refused, went] = [await contract(w), await contract(w), await contract(w), await contract(w)];
      const removed = [{ went: "passage", document: FACT, on: "2026-12-21" }] as const;
      answers.set(some, { ok: true, value: { recorded: true, removed: [] } });
      answers.set(went, { ok: true, value: { recorded: false, removed } });
      answers.set(refused, { ok: false, code: "lines_unreadable" as ForeignCode });
      const parties = async (made: string) => value(await act(w, readContract, { contract: made }, w.ctx.bo)).parties;
      assert.deepEqual(await parties(some), { parties: "recorded" });
      assert.deepEqual(await parties(none), { parties: "none_recorded", removed: [] });
      assert.deepEqual(await parties(went), { parties: "none_recorded", removed });
      assert.deepEqual(await parties(refused), { parties: "unread", refused: "lines_unreadable" });
      assert.deepEqual(asked, [`bo ${some}`, `bo ${none}`, `bo ${went}`, `bo ${refused}`]);
    },

  "each slot takes one reader, and closes once contracts has served a call": async (s) => {
    const party: PartyReader = () => ({ ok: true, value: { recorded: true, removed: [] } });
    const { reader } = moneyReader();
    await world(s, (contracts) => {
      value(registerPartyReader(contracts, party));
      refusedWith(registerPartyReader(contracts, party), "party_reader_closed");
      value(registerMoneyReader(contracts, reader));
      refusedWith(registerMoneyReader(contracts, reader), "money_reader_closed");
    });
    const w = await world(s);
    await act(w, readContract, { contract: "ENT-2026-0001" });
    refusedWith(registerPartyReader(w.contracts, party), "party_reader_closed");
    refusedWith(registerMoneyReader(w.contracts, reader), "money_reader_closed");
  },

  // canon:1wwb06 — Each fact about a contract lives in its owner's home
  // canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
  "a contract's value is read over money facts through the money reader at each call, a refused sum answered as the refusal":
    async (s) => {
      const { fake, reader } = moneyReader();
      const w = await world(s, (contracts) => value(registerMoneyReader(contracts, reader)));
      const made = await contract(w);
      assert.deepEqual(value(await act(w, contractValue, { contract: made, chosen: null }, w.ctx.bo)), MONEY);
      fake.money = { ok: true, value: { ...MONEY, committed: { sum: figure("3400000"), facts: [FACT], leftOut: [] } } };
      assert.deepEqual(value(await act(w, contractValue, { contract: made, chosen: null })).committed, {
        sum: figure("3400000"),
        facts: [FACT],
        leftOut: [],
      });
      fake.money = { ok: false, code: "facts_unreadable" as ForeignCode };
      refusedWith(await act(w, contractValue, { contract: made, chosen: null }), "facts_unreadable");
      assert.deepEqual(fake.asked, [`bo ${made}`, `ann ${made}`, `ann ${made}`]);
      refusedWith(await act(w, contractValue, { contract: await entity(w), chosen: null }), "record_absent");
      refusedWith(
        await act(w, contractValue, { contract: await entity(w, "fund", "F"), chosen: null }),
        "not_a_contract",
      );
      refusedWith(await act(w, contractValue, {}), "arguments_malformed");
    },

  // canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
  // canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
  "a debt instrument's debt-service schedule is read over its money facts, a refused side answered as the refusal; any other contract has none":
    async (s) => {
      const { fake, reader } = moneyReader();
      const w = await world(s, (contracts) => value(registerMoneyReader(contracts, reader)));
      const bond = await contract(w, "debt_instrument");
      const schedule = value(await act(w, debtService, { contract: bond, chosen: null }));
      assert.deepEqual(schedule, SCHEDULE);
      assert.deepEqual(
        schedule.rows.map((row) => [row.principal, row.interest]),
        [
          [{ sum: figure("100000"), facts: [FACT], leftOut: [] }, null],
          [
            { refused: "axes_differ", ...WAITS },
            { refused: "unit_mixed", ...WAITS },
          ],
        ],
        "a refused side is the refusal, never a figure, and a side no fact states is null",
      );
      fake.schedule = { ok: false, code: "kind_unread" as ForeignCode };
      refusedWith(await act(w, debtService, { contract: bond, chosen: null }), "kind_unread");
      refusedWith(
        await act(w, debtService, { contract: await contract(w, "grant"), chosen: null }),
        "not_a_debt_instrument",
      );
      refusedWith(await act(w, debtService, { contract: await entity(w), chosen: null }), "record_absent");
      refusedWith(await act(w, debtService, { contract: "ENT-2026-9999", chosen: null }), "not_a_contract");
    },

  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  "what is chosen for one answer goes to the money reader as it was given, and what it says of the sums comes back whole":
    async (s) => {
      const { fake, reader } = moneyReader();
      const w = await world(s, (contracts) => value(registerMoneyReader(contracts, reader)));
      const bond = await contract(w, "debt_instrument");
      const other = "MNY-2026-0002" as Id<string>;
      const chosen: MoneyChosenAsked = {
        states: { by: "standing", standing: "final" },
        facts: [other],
        resolution: { by: "asked", over: { unit: "fiscal_year", body: "Harbor" } },
      };
      const states = [FACT, other].map((fact) => ({ fact, figure: figure("5"), standing: "final" as const }));
      const settled: ContractMoney = {
        chosen: chosen as MoneyChosen,
        committed: { sum: figure("5"), facts: [other], leftOut: [{ fact: FACT, why: "other_standing" }] },
        paid: {
          refused: "states_to_choose" as ForeignCode,
          facts: [FACT, other],
          leftOut: [],
          waitsOn: [{ why: "choice_meets_several", states }],
        },
        removed: [],
      };
      fake.money = { ok: true, value: settled };
      assert.deepEqual(value(await act(w, contractValue, { contract: bond, chosen })), settled);
      await act(w, debtService, { contract: bond, chosen });
      await act(w, debtService, { contract: bond, chosen: null });
      assert.deepEqual(fake.chosen, [chosen, chosen, null]);
      const facts: readonly RefusalFact[] = [
        { name: "field", code: "standing", owner: "@civicsmith/substrate-money-sums" as never },
      ];
      fake.money = { ok: false, code: "vocabulary_unknown" as ForeignCode, facts };
      assert.deepEqual(await act(w, contractValue, { contract: bond, chosen }), {
        ok: false,
        code: "vocabulary_unknown",
        facts,
      });
    },

  "with no money reader, a contract's money is unread": async (s) => {
    const w = await world(s);
    refusedWith(await act(w, contractValue, { contract: await contract(w), chosen: null }), "money_unread");
    refusedWith(
      await act(w, debtService, { contract: await contract(w, "debt_instrument"), chosen: null }),
      "money_unread",
    );
    refusedWith(
      await act(w, debtService, { contract: await contract(w, "grant"), chosen: null }),
      "not_a_debt_instrument",
    );
  },

  "records are read a page at a time, of one kind or of every kind, in the order of their contracts": async (s) => {
    const w = await world(s);
    const made = [await contract(w, "grant"), await contract(w, "franchise"), await contract(w, "grant")];
    const page = async (kind: string | null, after: string | null, limit: number) =>
      value(await act(w, contractsOfKind, { kind, after, limit }));
    const first = await page(null, null, 2);
    assert.deepEqual([first.items.map((r) => r.contract), first.next], [made.slice(0, 2), made[1]]);
    const rest = await page(null, first.next, 2);
    assert.deepEqual([rest.items.map((r) => r.contract), rest.next], [made.slice(2), null]);
    const grants = await page("grant", null, 500);
    assert.deepEqual(
      grants.items.map((r) => [r.contract, r.kind]),
      [
        [made[0], "grant"],
        [made[2], "grant"],
      ],
    );
    refusedWith(await act(w, contractsOfKind, { kind: "lease", after: null, limit: 10 }), "kind_unknown");
    for (const limit of [0, 501, 2.5])
      refusedWith(await act(w, contractsOfKind, { kind: null, after: null, limit }), "arguments_malformed");
  },

  "starting contracts is refused where a kernel refuses a registration, naming the kernel and its code": async (s) => {
    const b = bound(s);
    value(startContracts(b.own, b.ops, b.record, b.dimension, b.entities, () => b.current.jurisdiction, b.clock));
    assert.deepEqual(
      startContracts(b.own, b.ops, b.record, b.dimension, b.entities, () => b.current.jurisdiction, b.clock),
      {
        ok: false,
        code: "registration_refused",
        kernel: "kernel/record",
        kernelCode: "check_taken",
      },
    );
    const taken = bound(s);
    value(
      registerDimension(taken.dimension, {
        recordTypes: [],
        relationshipKinds: [{ name: "other", graded: true, hubBound: 10 }],
        removed: () => [],
        neighbours: () => ({ ok: true, value: { items: [], next: null, hub: null } }),
      }),
    );
    assert.deepEqual(
      startContracts(
        taken.own,
        taken.ops,
        taken.record,
        taken.dimension,
        taken.entities,
        () => taken.current.jurisdiction,
        taken.clock,
      ),
      {
        ok: false,
        code: "registration_refused",
        kernel: "kernel/dimension",
        kernelCode: "dimension_registered",
      },
    );
    const foreign = bound(s);
    refusedWith(
      startContracts(
        foreign.own,
        foreign.caller,
        foreign.record,
        foreign.dimension,
        foreign.entities,
        () => foreign.current.jurisdiction,
        foreign.clock,
      ),
      "op_not_owned",
    );
  },

  // canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
  // canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
  "the gate refuses a contract bundle whose record is malformed, or that names a contract another bundle holds": async (
    s,
  ) => {
    const w = await world(s);
    const made = await contract(w);
    const creation = (record: object): Promotion => ({
      target: { create: "contract" as ObjectTypeName, year: 2026, slug: null },
      writer: { writer: "authored" },
      files: [
        { held: "inline", path: "bundle.md", text: contractDocument(), sha256: null },
        { held: "inline", path: "contract.json", text: JSON.stringify(record), sha256: null },
      ],
      resolves: [],
    });
    const codes = (record: object) => value(judge(w.record, w.ctx.ann, creation(record))).map((f) => f.code);
    const period = value(await act(w, readContract, { contract: made })).period;
    assert.deepEqual(codes({ contract: made, kind: "lease", period }), [
      "contract_record_malformed",
      "contract_record_twice",
    ]);
    assert.deepEqual(codes({ contract: await entity(w), kind: "grant", period }), []);
    assert.deepEqual(codes({ contract: await entity(w), kind: "grant" }), ["contract_record_malformed"]);
  },
});
