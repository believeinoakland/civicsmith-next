// Recording, withdrawing and attesting facts, and writing them from a bound table.
import assert from "node:assert/strict";
import { setTeamFiscalYear } from "@civicsmith/kernel-instance";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  attestFigure,
  BALANCE_FAMILIES,
  documentUnder,
  factsChangedAfter,
  proposeToMoney,
  readFact,
  recordFact,
  STAGE_FAMILIES,
  setFundType,
  withdrawFact,
  writeFactsFromTable,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  event,
  fact,
  factArgs,
  HARBOR,
  hex,
  inquiry,
  looked,
  onPage,
  party,
  refusedWith,
  supplier,
  value,
  valueOf,
  whole,
  world,
  wrote,
  ZONE,
} from "./support.ts";

export const Cases = casesObject({
  // canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
  // canon:zmnmcn — Every amount keeps the figure as the source printed it
  // canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
  "a fact is held with every axis and read back exactly: the figure as printed, exact and signed, with its currency":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const vendor = await entity(w, "institution", "Acme Paving");
      const id = await fact(w, doc, {
        figure: "($1,234.50)",
        payee: party(vendor, { asWritten: "ACME PAVING INC" }),
        buys: { what: "asphalt, tons", quantity: "120" },
      });
      assert.match(id, /^MNY-2026-[a-z0-9]{16}$/);
      const read = await looked(w, readFact, { fact: id });
      assert.deepEqual(read.fact.figure, {
        value: "1234.50",
        sign: "-",
        precision: "exact",
        currency: "USD",
        asRead: "($1,234.50)",
      });
      assert.deepEqual(
        [read.fact.kind, read.fact.phase, read.fact.stage, read.fact.basis, read.fact.method],
        ["payment", "actual", "paid", "cash", "typed"],
      );
      assert.deepEqual(read.fact.period, {
        period: { value: "2026-03-01", precision: "day", zone: ZONE },
        fiscal: null,
      });
      assert.deepEqual(read.fact.payer, { stated: false });
      assert.deepEqual(read.fact.payee, {
        stated: true,
        entity: vendor,
        fund: null,
        account: null,
        asWritten: "ACME PAVING INC",
        identifier: null,
      });
      assert.deepEqual(read.fact.buys, {
        what: "asphalt, tons",
        quantity: { value: "120", sign: "+", precision: "exact", asRead: "120" },
      });
      assert.deepEqual(read.fact.source, { passage: onPage(doc) });
      assert.deepEqual(
        [read.fact.by, read.fact.withdrawn, read.fact.inquiry, read.adjustments],
        ["ann", null, null, []],
      );
    },

  // canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
  "a float-looking figure stays exact, a range keeps both bounds, and a figure with no currency or with a percent is refused":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const tenth = await fact(w, doc, { figure: "USD 0.1" });
      assert.equal(valueOf((await looked(w, readFact, { fact: tenth })).fact.figure), "0.1");
      const range = await fact(w, doc, { figure: "$100-$200" });
      assert.deepEqual((await looked(w, readFact, { fact: range })).fact.figure, {
        low: "100",
        high: "200",
        sign: "+",
        precision: "range",
        currency: "USD",
        asRead: "$100-$200",
      });
      refusedWith(await act(w, recordFact, factArgs(doc, { figure: "1000" })), "figure_malformed");
      refusedWith(await act(w, recordFact, factArgs(doc, { figure: "12%" })), "figure_malformed");
      refusedWith(await act(w, recordFact, factArgs(doc, { figure: "a lot" })), "figure_malformed");
      refusedWith(await act(w, recordFact, factArgs(doc, { figure: 0.1 })), "arguments_malformed");
    },

  // canon:v97h2v — The axes are separate, and each is a closed list
  // canon:16881y — Which kinds take which stage family
  "each axis is read against its closed list, and a stage only on an actual amount and only of its kind's family":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      for (const field of ["kind", "phase", "basis", "method"])
        refusedWith(await act(w, recordFact, factArgs(doc, { [field]: "made_up" })), "vocabulary_unknown", field);
      refusedWith(await act(w, recordFact, factArgs(doc, { stage: "spent" })), "vocabulary_unknown");
      refusedWith(await act(w, recordFact, factArgs(doc, { stage: null })), "stage_mismatch");
      refusedWith(await act(w, recordFact, factArgs(doc, { phase: "adopted" })), "stage_mismatch");
      refusedWith(await act(w, recordFact, factArgs(doc, { kind: "revenue", stage: "paid" })), "stage_mismatch");
      await fact(w, doc, { kind: "revenue", stage: "collected" });
      await fact(w, doc, { kind: "gift", stage: "assessed" });
      await fact(w, doc, { phase: "adopted", stage: null, basis: "budgetary" });
      assert.deepEqual(STAGE_FAMILIES.debt, ["encumbered", "incurred", "paid"]);
      assert.deepEqual(STAGE_FAMILIES.fee_charged, ["assessed", "collected"]);
      assert.deepEqual(STAGE_FAMILIES.other, ["encumbered", "incurred", "paid", "assessed", "collected"]);
      refusedWith(await act(w, recordFact, factArgs(doc, { debtPart: "principal" })), "arguments_malformed");
      refusedWith(
        await act(w, recordFact, factArgs(doc, { kind: "debt", stage: "paid", debtPart: "both" })),
        "vocabulary_unknown",
      );
    },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal says which text or list it is about, how long and how long it may be, and what is wrong with a figure or a period":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const calc = "@civicsmith/found-calc";
      const time = "@civicsmith/found-civil-time";
      const field = (code: string) => ({ name: "field", code });
      const reason = (code: string, owner?: string) => ({
        name: "reason",
        code,
        ...(owner !== undefined && { owner }),
      });
      const record = (fields: Record<string, unknown>) => act(w, recordFact, factArgs(doc, fields));
      const fiscal = (label: string) => record({ period: { period: null, fiscal: { label, body: null } } });

      const long = ` ${"x".repeat(2001)} `;
      const past = [field("reason"), { name: "size", value: 2001 }, { name: "bound", value: 2000 }];
      const withdraw = await act(w, withdrawFact, { fact: "MNY-x", reason: long });
      assert.deepEqual(withdraw, { ok: false, code: "text_malformed", facts: past });
      const blank = { stated: true, asWritten: "  " };
      assert.deepEqual(await record({ payee: blank }), {
        ok: false,
        code: "text_malformed",
        facts: [field("payee_written")],
      });

      const told = async (outcome: Promise<object>) => (await outcome) as { readonly facts?: unknown };
      for (const [fields, why] of [
        [{ figure: "a lot" }, reason("not_a_figure", calc)],
        [{ figure: "1000" }, reason("currency_missing")],
        [{ figure: "12%" }, reason("not_money")],
      ] as const)
        assert.deepEqual((await told(record(fields))).facts, [field("figure"), why]);
      const buys = { what: "asphalt", quantity: "$5" };
      assert.deepEqual((await told(record({ buys }))).facts, [field("quantity"), reason("not_a_quantity")]);
      assert.deepEqual((await told(record({ balanceClass: "spare" }))).facts, [field("balance_class")]);

      const on = (value: string, zone = ZONE) => record({ period: { period: { value, precision: "day", zone } } });
      assert.deepEqual((await told(on("2026-02-30"))).facts, [reason("date_invalid", time)]);
      assert.deepEqual((await told(on("2026-03-01", "Nowhere/X"))).facts, [reason("zone_invalid", time)]);
      assert.deepEqual((await told(fiscal("last year"))).facts, [reason("label_yearless")]);
      assert.deepEqual((await told(record({ period: {} }))).facts, [reason("period_unstated")]);
    },

  // canon:cypkr2 — Period, of an amount
  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "a period is a date-time with its zone, or a fiscal year placed by the body's profile": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const town = await entity(w, "body", "Town of Harbor");
    const fy = await fact(w, doc, { period: { period: null, fiscal: { label: "FY2026", body: town } } });
    assert.deepEqual((await looked(w, readFact, { fact: fy })).fact.period, {
      period: { value: "2025-07-01/2026-06-30", precision: "edtf", zone: ZONE },
      fiscal: { label: "FY2026", body: town },
    });
    const both = {
      period: { value: "2025-07-01/2026-06-30", precision: "edtf", zone: ZONE },
      fiscal: { label: "FY2026", body: town },
    };
    await fact(w, doc, { period: both });
    refusedWith(
      await act(w, recordFact, factArgs(doc, { period: { ...both, period: { ...both.period, value: "2026" } } })),
      "period_malformed",
    );
    refusedWith(
      await act(w, recordFact, factArgs(doc, { period: { period: null, fiscal: { label: "FY1066x", body: town } } })),
      "period_malformed",
    );
    refusedWith(
      await act(
        w,
        recordFact,
        factArgs(doc, { period: { period: { value: "2026-02-30", precision: "day", zone: ZONE } } }),
      ),
      "period_malformed",
    );
    refusedWith(
      await act(
        w,
        recordFact,
        factArgs(doc, { period: { period: { value: "2026-02-01", precision: "day", zone: "Mars/Base" } } }),
      ),
      "period_malformed",
    );
    refusedWith(
      await act(w, recordFact, factArgs(doc, { period: { period: null, fiscal: null } })),
      "period_malformed",
    );
    refusedWith(
      await act(
        w,
        recordFact,
        factArgs(doc, { period: { period: null, fiscal: { label: "FY2026", body: "ENT-2026-9999" } } }),
      ),
      "entity_unknown",
    );
  },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "a fiscal label naming a body keeps that body's year whatever the team states; one naming no body takes the team's statement, else its jurisdiction's":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const town = await entity(w, "body", "Town of Harbor");
      const placed = async (body: string | null) =>
        (
          await looked(w, readFact, {
            fact: await fact(w, doc, { period: { period: null, fiscal: { label: "FY2026", body } } }),
          })
        ).fact.period;
      assert.deepEqual(await placed(null), {
        period: { value: "2025-07-01/2026-06-30", precision: "edtf", zone: ZONE },
        fiscal: { label: "FY2026", body: null },
      });
      value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
      assert.equal((await placed(town)).period?.value, "2025-07-01/2026-06-30");
      assert.equal((await placed(null)).period?.value, "2026-01-01/2026-12-31");
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "with no team statement, a label naming no body whose profiles' years differ is held undetermined citing each, until the team states its year":
    async (s) => {
      const port = { role: "Port Clerk", body: "Port of Harbor", level: "county", elected: false, basis: "TEST" };
      const w = await world(s, {
        profile: (h) => ({
          ...h,
          counterparties: [...h.counterparties, port],
          fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "Port of Harbor", start: "10-01" }],
        }),
      });
      const doc = document(w);
      const label = { period: { period: null, fiscal: { label: "FY2026", body: null } } };
      const held = await fact(w, doc, label);
      const other = await fact(w, doc, label);
      const fiscal = { label: "FY2026", body: null };
      assert.deepEqual((await looked(w, readFact, { fact: held })).fact.period, {
        period: null,
        fiscal,
        undetermined: {
          why: "years_differ",
          years: [
            { body: "Town of Harbor", start: "07-01", namedBy: "end", profiles: ["test-harbor"] },
            { body: "Port of Harbor", start: "10-01", namedBy: "end", profiles: ["test-harbor"] },
          ],
        },
      });
      value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
      assert.deepEqual((await looked(w, readFact, { fact: held })).fact.period, {
        period: { value: "2026-01-01/2026-12-31", precision: "edtf", zone: ZONE },
        fiscal,
      });
      assert.deepEqual((await looked(w, readFact, { fact: other })).fact.period, {
        period: { value: "2026-01-01/2026-12-31", precision: "edtf", zone: ZONE },
        fiscal,
      });
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "with no team statement, a label naming no body where the profiles give no year is held undetermined, until the team states its year":
    async (s) => {
      const w = await world(s, { profile: ({ fiscal_year: _years, ...rest }) => rest });
      const held = await fact(w, document(w), { period: { period: null, fiscal: { label: "FY2026", body: null } } });
      assert.deepEqual((await looked(w, readFact, { fact: held })).fact.period, {
        period: null,
        fiscal: { label: "FY2026", body: null },
        undetermined: { why: "year_unstated", years: [] },
      });
      refusedWith(
        await act(
          w,
          recordFact,
          factArgs(document(w), { period: { period: null, fiscal: { label: "FY", body: null } } }),
        ),
        "period_malformed",
      );
      value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
      assert.deepEqual((await looked(w, readFact, { fact: held })).fact.period, {
        period: { value: "2026-01-01/2026-12-31", precision: "edtf", zone: ZONE },
        fiscal: { label: "FY2026", body: null },
      });
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a named body takes its own profile year among several, and one the profiles hold no year for is held undetermined, even while the team states one, until its profile does":
    async (s) => {
      const port = { role: "Port Clerk", body: "Port of Harbor", level: "county", elected: false, basis: "TEST" };
      const w = await world(s, {
        profile: (h) => ({
          ...h,
          counterparties: [...h.counterparties, port],
          fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "Port of Harbor", start: "10-01" }],
        }),
      });
      const doc = document(w);
      const town = await entity(w, "body", "Town of Harbor");
      const portBody = await entity(w, "body", "Port of Harbor");
      const elsewhere = await entity(w, "body", "Somewhere Else");
      const placed = async (body: string) =>
        (
          await looked(w, readFact, {
            fact: await fact(w, doc, { period: { period: null, fiscal: { label: "FY2026", body } } }),
          })
        ).fact.period.period?.value;
      const label = (body: string) => factArgs(doc, { period: { period: null, fiscal: { label: "FY2026", body } } });
      assert.equal(await placed(portBody), "2025-10-01/2026-09-30");
      assert.equal(await placed(town), "2025-07-01/2026-06-30");
      const unread = (await wrote(w, recordFact, label(elsewhere))).fact;
      const undetermined = {
        period: null,
        fiscal: { label: "FY2026", body: elsewhere },
        undetermined: {
          why: "body_year_unstated",
          years: [
            { body: "Town of Harbor", start: "07-01", namedBy: "end", profiles: ["test-harbor"] },
            { body: "Port of Harbor", start: "10-01", namedBy: "end", profiles: ["test-harbor"] },
          ],
        },
      };
      assert.deepEqual((await looked(w, readFact, { fact: unread })).fact.period, undetermined);
      value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
      assert.equal(await placed(portBody), "2025-10-01/2026-09-30");
      assert.equal(await placed(town), "2025-07-01/2026-06-30");
      assert.deepEqual((await looked(w, readFact, { fact: unread })).fact.period, undetermined);
      w.reprofile((h) => ({
        ...h,
        counterparties: [...h.counterparties, port, { ...port, role: "Clerk", body: "Somewhere Else" }],
        fiscal_year: [
          ...h.fiscal_year,
          { ...h.fiscal_year[0], body: "Port of Harbor", start: "10-01" },
          { ...h.fiscal_year[0], body: "Somewhere Else", start: "04-01" },
        ],
      }));
      assert.deepEqual((await looked(w, readFact, { fact: unread })).fact.period, {
        period: { value: "2025-04-01/2026-03-31", precision: "edtf", zone: ZONE },
        fiscal: { label: "FY2026", body: elsewhere },
      });
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "with no team statement, a label naming no body takes every body's year, else the years the profiles hold where they agree":
    async (s) => {
      const port = { role: "Port Clerk", body: "Port of Harbor", level: "county", elected: false, basis: "TEST" };
      const placed = async (w: Awaited<ReturnType<typeof world>>) => {
        const written = await fact(w, document(w), {
          period: { period: null, fiscal: { label: "FY2026", body: null } },
        });
        return (await looked(w, readFact, { fact: written })).fact.period.period?.value;
      };
      const every = await world(s, {
        profile: (h) => ({
          ...h,
          fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "*", bodies: ["city"], start: "10-01" }],
        }),
      });
      assert.equal(await placed(every), "2025-10-01/2026-09-30");
      const agreeing = await world(s, {
        profile: (h) => ({
          ...h,
          counterparties: [...h.counterparties, port],
          fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "Port of Harbor" }],
        }),
      });
      assert.equal(await placed(agreeing), "2025-07-01/2026-06-30");
    },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a body with no year of its own takes that of the bodies of its level, and never another level's; one whose level nobody says is held undetermined":
    async (s) => {
      const office = (body: string, level: string) => ({ role: body, body, level, elected: false, basis: "TEST" });
      const w = await world(s, {
        profile: (h) => ({
          ...h,
          counterparties: [...h.counterparties, office("Harbor Works", "city"), office("Bay Board", "district")],
          fiscal_year: [
            { ...h.fiscal_year[0], body: "*", bodies: ["state", "county", "city"] },
            {
              level: "district",
              start: "10-01",
              named_by: "end",
              label: "FY{end}",
              status: "researched",
              basis: "TEST",
            },
          ],
        }),
      });
      for (const [name, expected] of [
        ["Harbor Works", "2025-07-01/2026-06-30"],
        ["Bay Board", "2025-10-01/2026-09-30"],
        ["Somewhere Else", undefined],
      ] as const) {
        const written = await fact(w, document(w), {
          period: { period: null, fiscal: { label: "FY2026", body: await entity(w, "body", name) } },
        });
        const { period } = (await looked(w, readFact, { fact: written })).fact;
        assert.equal(period.period?.value, expected, name);
        const why = "undetermined" in period ? period.undetermined.why : undefined;
        assert.equal(why, expected === undefined ? "body_year_unstated" : undefined, name);
        if ("undetermined" in period)
          assert.deepEqual(
            period.undetermined.years.map(({ body, level, start }) => [body, level, start]),
            [
              ["*", undefined, "07-01"],
              ["*", "district", "10-01"],
            ],
          );
      }
    },

  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  "a body on whose year the profiles disagree by one of its names isn't given the year of another name, and each profile's year is cited":
    async (s) => {
      const office = (body: string) => ({ role: body, body, level: "city", elected: false, basis: "TEST" });
      const by = (start: string) => (h: typeof HARBOR) => ({
        ...h,
        id: start === "07-01" ? h.id : "test-harbor-two",
        counterparties: [...h.counterparties, office("Harbor Works"), office("Old Works")],
        fiscal_year: [
          { ...h.fiscal_year[0], body: "Harbor Works", start },
          { ...h.fiscal_year[0], body: "Old Works" },
        ],
      });
      const w = await world(s);
      w.reprofile(by("07-01"), by("10-01"));
      const works = await entity(w, "body", "Harbor Works", ["Old Works"]);
      const written = await fact(w, document(w), {
        period: { period: null, fiscal: { label: "FY2026", body: works } },
      });
      const { period } = (await looked(w, readFact, { fact: written })).fact;
      assert.deepEqual("undetermined" in period && period.undetermined, {
        why: "body_year_unstated",
        years: [
          { body: "Old Works", start: "07-01", namedBy: "end", profiles: ["test-harbor", "test-harbor-two"] },
          { body: "Harbor Works", start: "07-01", namedBy: "end", profiles: ["test-harbor"] },
          { body: "Harbor Works", start: "10-01", namedBy: "end", profiles: ["test-harbor-two"] },
        ],
      });
    },

  // canon:6cneqw — A party the source does not state reads "not stated in this source"
  // canon:dnfzmn — Funds and accounts are entities with scheme identifiers; a party held only as written joins nothing
  "a side is not stated, or names an entity, a fund of kind fund, an account, words as written or an identifier":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const general = await entity(w, "fund", "General Fund");
      await fact(w, doc, { payer: party(city, { fund: general }), payee: { stated: true, asWritten: "J. Smith" } });
      refusedWith(await act(w, recordFact, factArgs(doc, { payer: party(city, { fund: city }) })), "entity_unknown");
      refusedWith(await act(w, recordFact, factArgs(doc, { payer: party("ENT-2026-9999") })), "entity_unknown");
      refusedWith(await act(w, recordFact, factArgs(doc, { payer: { stated: true } })), "arguments_malformed");
      refusedWith(
        await act(w, recordFact, factArgs(doc, { payer: { stated: false, entity: city } })),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, recordFact, factArgs(doc, { payer: { stated: true, asWritten: "  " } })),
        "text_malformed",
      );
      refusedWith(
        await act(w, recordFact, factArgs(doc, { payer: party(city, { ours: true }) })),
        "arguments_malformed",
      );
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a party's words with a telephone number or a street address are refused; a number that is its identifier is not":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const paid = (payee: object) => act(w, recordFact, factArgs(doc, { payee: { stated: true, ...payee } }));
      for (const [asWritten, code] of [
        ["J. Smith, 9 Oak Street", "street_address_in_text"],
        ["J SMITH 510-555-0100", "phone_in_text"],
      ] as const)
        refusedWith(await paid({ asWritten }), code);
      // An organization's address is no person's: in its name, or where the member says which organization it is.
      const [held, pat] = [await entity(w, "institution", "Harbor Supply"), await entity(w, "person", "Pat Lee")];
      for (const payee of [
        { asWritten: "1221 Oak Street LLC" },
        { asWritten: "1990 Oak Street Partners LP" },
        { asWritten: "Harbor Supply, 9 Oak Street, 510-555-0100", entity: held },
      ])
        assert.ok((await paid(payee)).ok, payee.asWritten);
      refusedWith(await paid({ asWritten: "P. Lee, 9 Oak Street", entity: pat }), "street_address_in_text");
      const number = "5105550100";
      assert.ok((await paid({ asWritten: number, identifier: { space: "vendor", value: number } })).ok);
    },

  // canon:bg0ks5 — A fund's balance uses the classes of its fund type's family
  // canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
  "a balance class is taken only on a balance of a fund whose type is held, from that type's family": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const general = await entity(w, "fund", "General Fund");
    const balance = { kind: "balance", phase: "actual", stage: "paid", payee: party(general, { fund: general }) };
    refusedWith(
      await act(w, recordFact, factArgs(doc, { ...balance, balanceClass: "unassigned" })),
      "balance_class_refused",
    );
    await wrote(w, setFundType, { fund: general, type: "governmental", basis: null });
    await fact(w, doc, { ...balance, balanceClass: "unassigned" });
    refusedWith(
      await act(w, recordFact, factArgs(doc, { ...balance, balanceClass: "unrestricted" })),
      "balance_class_refused",
    );
    refusedWith(
      await act(w, recordFact, factArgs(doc, { payee: party(general, { fund: general }), balanceClass: "unassigned" })),
      "balance_class_refused",
    );
    refusedWith(await act(w, recordFact, factArgs(doc, { ...balance, balanceClass: "spare" })), "vocabulary_unknown");
    assert.deepEqual(BALANCE_FAMILIES.proprietary, ["net_investment_in_capital_assets", "restricted", "unrestricted"]);
  },

  // canon:zs4t9w — A money fact never concerns an obligation; the link lives on the obligation
  // canon:7y270s — Money does not depend on the people records or on obligations
  "a fact concerns events and lines the writer may see and entities, never an obligation": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const contract = await entity(w, "contract", "Paving contract");
    const award = await event(w, "award", "2026-02-10", [contract]);
    w.lines.add("LIN-2026-0001");
    const id = await fact(w, doc, { concerns: [award.id, contract, "LIN-2026-0001", contract] });
    assert.deepEqual((await looked(w, readFact, { fact: id })).fact.concerns, [award.id, contract, "LIN-2026-0001"]);
    refusedWith(await act(w, recordFact, factArgs(doc, { concerns: ["DUT-2026-0001"] })), "concerns_obligation");
    refusedWith(await act(w, recordFact, factArgs(doc, { concerns: ["EVT-2026-9999"] })), "event_unknown");
    refusedWith(await act(w, recordFact, factArgs(doc, { concerns: ["LIN-2026-0002"] })), "line_unknown");
    refusedWith(await act(w, recordFact, factArgs(doc, { concerns: ["ENT-2026-9999"] })), "entity_unknown");
    const unread = await world(s, { lineReader: false });
    refusedWith(
      await act(unread, recordFact, factArgs(document(unread), { concerns: ["LIN-2026-0001"] })),
      "lines_unreadable",
    );
  },

  // canon:gcc1fk — Each money fact cites exactly one source
  // canon:9t1783 — A money fact's source is never a calculation
  "a fact rests on exactly one source the writer may see, never a calculation, and adjusts a fact held": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const first = await fact(w, doc);
    refusedWith(await act(w, recordFact, factArgs(doc, { source: null })), "source_not_one");
    refusedWith(
      await act(w, recordFact, factArgs(doc, { source: { passage: onPage(doc), fact: first } })),
      "source_not_one",
    );
    refusedWith(
      await act(w, recordFact, factArgs(doc, { source: { calculation: "CALC-2026-0001" } })),
      "source_not_one",
    );
    refusedWith(await act(w, recordFact, factArgs(doc, { source: { fact: "CALC-2026-0001" } })), "fact_unknown");
    refusedWith(
      await act(w, recordFact, factArgs(doc, { source: { passage: onPage(hidden) } }), w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await act(w, recordFact, factArgs(doc, { source: { passage: { document: doc } } })),
      "arguments_malformed",
    );
    refusedWith(await act(w, recordFact, factArgs(doc, { adjusts: "MNY-2026-9999" })), "fact_unknown");
    const onFact = await fact(w, doc, { source: { fact: first } });
    const adjustment = await fact(w, doc, { figure: "-$50.00", phase: "adjusted", stage: null, adjusts: first });
    const read = await looked(w, readFact, { fact: first });
    assert.deepEqual(
      read.adjustments.map((one) => one.id),
      [adjustment],
    );
    assert.equal(valueOf(read.fact.figure), "1000.00");
    assert.deepEqual((await looked(w, readFact, { fact: onFact })).fact.source, { fact: first });
  },

  // canon:m6svhy — A money fact follows its source's visibility
  "a fact follows its source's sight, and a fact resting on a fact follows that fact's": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const restricted = await fact(w, hidden);
    const onIt = await fact(w, hidden, { source: { fact: restricted } });
    refusedWith(await act(w, readFact, { fact: restricted }, w.ctx.bo), "fact_unknown");
    refusedWith(await act(w, readFact, { fact: onIt }, w.ctx.bo), "fact_unknown");
    refusedWith(await act(w, readFact, { fact: "MNY-2026-9999" }, w.ctx.bo), "fact_unknown");
    assert.equal((await looked(w, readFact, { fact: onIt })).fact.id, onIt);
  },

  // canon:ztmym0 — A fact recorded while asking an inquiry keeps that inquiry beside it, shown only to who may see the inquiry
  "the inquiry a fact was recorded while asking is kept, and shown only to who may see it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const asked = inquiry(w, true);
    const id = await fact(w, doc, { inquiry: asked });
    assert.equal((await looked(w, readFact, { fact: id })).fact.inquiry, asked);
    assert.equal((await looked(w, readFact, { fact: id }, w.ctx.bo)).fact.inquiry, null);
    refusedWith(await act(w, recordFact, factArgs(doc, { inquiry: asked }), w.ctx.bo), "inquiry_unseen");
    refusedWith(await act(w, recordFact, factArgs(doc, { inquiry: "INQ-2026-9999" })), "inquiry_unseen");
  },

  // canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
  // canon:j63jg6 — Who does what in money: the member, the system and the assistant
  "a fact naming a hypothesis anywhere is refused with its id, and only a member in their session records one": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    w.hypotheses.add("HYP-2026-0001");
    const cited = await act(w, recordFact, factArgs(doc, { concerns: ["HYP-2026-0001"] }));
    assert.deepEqual(cited.ok ? null : [cited.code, cited.items], ["hypothesis_cited", ["HYP-2026-0001"]]);
    refusedWith(
      await act(w, recordFact, factArgs(doc, { payee: { stated: true, asWritten: "HYP-2026-0001" } })),
      "hypothesis_cited",
    );
    refusedWith(await act(w, recordFact, factArgs(doc), w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, recordFact, factArgs(doc), w.ctx.assistant), "assistant_fenced");
  },

  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "a withdrawal states why, is kept with who, when and why, deletes nothing, and is refused twice": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const id = await fact(w, doc);
    refusedWith(await act(w, withdrawFact, { fact: id, reason: " " }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(await act(w, withdrawFact, { fact: id, reason: "https://paid.example/?q=paving" }), "text_malformed");
    refusedWith(await act(w, withdrawFact, { fact: "MNY-2026-9999", reason: "a typo" }), "fact_unknown");
    refusedWith(await act(w, withdrawFact, { fact: id, reason: "a typo" }, w.ctx.sessionless), "not_a_member");
    const done = await wrote(w, withdrawFact, { fact: id, reason: "a typo" });
    assert.deepEqual(done, { fact: id, withdrawn: { by: "ann", at: done.withdrawn.at, reason: "a typo" } });
    refusedWith(await act(w, withdrawFact, { fact: id, reason: "again" }), "fact_withdrawn");
    assert.deepEqual((await looked(w, readFact, { fact: id })).fact.withdrawn, done.withdrawn);
  },

  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "each fact recorded, from a table and a proposal too, and each withdrawal is told in order, after the position given":
    async (s) => {
      const w = await world(s);
      const all = () => factsChangedAfter(w.money, null, 100);
      assert.deepEqual(all(), { changes: [], next: null });
      const doc = document(w, true);
      const typed = await fact(w, doc);
      const [table, binding] = [hex("a"), hex("b")];
      w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
      await supplier(w, await entity(w, "body", "Town of Harbor"), "V-999");
      const { payer, payerSpace, ...axes } = { payer: "V-999", payerSpace: "vendor", kind: "payment", basis: "cash" };
      const fields = { ...axes, payer, payerSpace, payee: payer, payeeSpace: payerSpace, amount: "$5" };
      const [row] = await wrote(w, writeFactsFromTable, {
        table,
        binding,
        rows: [{ row: "2", fields: { ...fields, phase: "actual", stage: "paid", period: "2026-03-15" } }],
      });
      const fromTable = row !== undefined && "written" in row ? row.written : null;
      const { figure, kind, phase, stage, basis, period } = factArgs(doc);
      const standing = { standing: "undetermined", why: "not_stated" };
      const { proposal } = await looked(
        w,
        proposeToMoney,
        {
          request: null,
          proposal: { fact: { figure, kind, phase, stage, basis, period, standing, passage: onPage(doc) } },
        },
        w.ctx.assistant,
      );
      const taken = { proposal, taken: { uptake: "as_proposed" }, reason: "It is what the page says." };
      const { made } = await wrote(w, acceptMoneyProposal, taken);
      const then = new Date(w.clock.now()).toISOString();
      w.clock.advance(5);
      await wrote(w, withdrawFact, { fact: typed, reason: "a typo" });
      const { changes, next } = all();
      assert.deepEqual(
        changes.map(({ fact, did, at }) => [fact, did, at]),
        [
          [typed, "recorded", then],
          [fromTable, "recorded", then],
          [made, "recorded", then],
          [typed, "withdrawn", new Date(w.clock.now()).toISOString()],
        ],
      );
      const first = factsChangedAfter(w.money, null, 3);
      assert.deepEqual(first.changes, changes.slice(0, 3));
      assert.deepEqual(factsChangedAfter(w.money, first.next, 3), { changes: changes.slice(3), next });
      assert.deepEqual(factsChangedAfter(w.money, next, 3), { changes: [], next });
    },

  "a copy put back, which lacks what was done since it was taken, goes on past every position read before": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    await fact(w, doc);
    await fact(w, doc);
    const { next } = factsChangedAfter(w.money, null, 10);
    const db = s.storage.sql;
    const [table] = db
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%money%\\_fact' ESCAPE '\\'")
      .toArray();
    db.exec(`DELETE FROM "${table?.name}"`);
    w.clock.advance(1);
    const since = await fact(w, doc);
    assert.deepEqual(
      factsChangedAfter(w.money, next, 10).changes.map((one) => one.fact),
      [since],
    );
  },

  // canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
  // canon:m37s4m — A figure read from a scan or by a machine is marked so, and that never raises a grade
  "a typed figure enters at a single typing's grade, and a second member's attestation raises it once": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const id = await fact(w, doc);
    assert.deepEqual((await looked(w, readFact, { fact: id })).fact.grade.reading, { scale: "capture", letter: "C" });
    refusedWith(await act(w, attestFigure, { fact: id }), "attestation_refused");
    const attested = await wrote(w, attestFigure, { fact: id }, w.ctx.admin);
    assert.deepEqual(attested.grade.reading, { scale: "capture", letter: "B" });
    refusedWith(await act(w, attestFigure, { fact: id }, w.ctx.admin), "attestation_refused");
    const read = await looked(w, readFact, { fact: id });
    assert.deepEqual(
      read.fact.attestations.map((one) => one.by),
      ["ada"],
    );
    const onIt = await fact(w, doc, { source: { fact: id } });
    assert.deepEqual((await looked(w, readFact, { fact: onIt })).fact.grade.reading, { scale: "capture", letter: "B" });
    const scanned = await fact(w, doc, { method: "ocr" });
    refusedWith(await act(w, attestFigure, { fact: scanned }, w.ctx.admin), "attestation_refused");
    assert.deepEqual((await looked(w, readFact, { fact: scanned })).fact.grade.reading, {
      scale: "capture",
      letter: "C",
    });
    await wrote(w, withdrawFact, { fact: scanned, reason: "misread" });
    refusedWith(await act(w, attestFigure, { fact: scanned }, w.ctx.admin), "fact_withdrawn");
    refusedWith(await act(w, attestFigure, { fact: "MNY-2026-9999" }, w.ctx.admin), "fact_unknown");
    refusedWith(await act(w, attestFigure, { fact: id }, w.ctx.sessionless), "not_a_member");
  },

  // canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
  // canon:gt5tke — A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade, never by name alone
  "the parties' grade is apart from the reading's: an identifier the entity holds is A, a member's attribution D":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const vendor = await entity(w, "institution", "Acme Paving");
      const id = await fact(w, doc, { payee: party(vendor) });
      assert.deepEqual((await looked(w, readFact, { fact: id })).fact.grade, {
        reading: { scale: "capture", letter: "C" },
        parties: {
          from: { scale: "connection", letter: null },
          to: { scale: "testimony", letter: "D", author: "ann" },
          weaker: { scale: "connection", letter: null },
        },
      });
      const none = await fact(w, doc);
      assert.equal((await looked(w, readFact, { fact: none })).fact.grade.parties, null);
      await supplier(w, vendor, "V-100");
      const matched = await fact(w, doc, { payee: party(vendor, { identifier: { space: "vendor", value: "V-100" } }) });
      assert.deepEqual((await looked(w, readFact, { fact: matched })).fact.grade.parties?.to, {
        scale: "connection",
        letter: "A",
      });
      const named = await fact(w, doc, { payee: party(vendor, { identifier: { space: "vendor", value: "V-7" } }) });
      assert.equal((await looked(w, readFact, { fact: named })).fact.grade.parties?.to.letter, "D");
    },

  // canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
  "a bound row's funds resolve through their own identifiers onto each side, and a fund named but unresolved refuses the row":
    async (s) => {
      const w = await world(s);
      const table = hex("d");
      const binding = hex("e");
      w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
      const town = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Acme Paving");
      const sewer = await entity(w, "fund", "Sewer Fund");
      await supplier(w, town, "V-999");
      await supplier(w, vendor, "V-100");
      const valid = { valid: { from: "2000-01-01", to: "2099-12-31", precision: "day" } };
      value(await act(w, addIdentifier, { entity: sewer, space: "vendor", value: "V-2310", valid, basis: null }));
      const row = (n: string, fund: string) => ({
        row: n,
        fields: {
          amount: "10.00",
          currency: "USD",
          kind: "payment",
          phase: "actual",
          stage: "paid",
          basis: "cash",
          period: "2026-03-15",
          payer: "V-999",
          payerSpace: "vendor",
          payerFund: fund,
          payerFundSpace: "vendor",
          payee: "V-100",
          payeeSpace: "vendor",
        },
      });
      const [kept, refused] = await wrote(w, writeFactsFromTable, {
        table,
        binding,
        rows: [row("2", "V-2310"), row("3", "V-9999")],
      });
      assert.deepEqual(refused, { row: "3", refused: "binding_refused", detail: "payerFund" });
      assert.deepEqual(kept !== undefined && Object.keys(kept), ["row", "written"], JSON.stringify(kept));
      const fact = kept !== undefined && "written" in kept ? kept.written : "";
      const read = await looked(w, readFact, { fact });
      assert.deepEqual(read.fact.payer.stated ? [read.fact.payer.entity, read.fact.payer.fund] : [], [town, sewer]);
      assert.deepEqual(read.fact.payee.stated ? read.fact.payee.fund : "unstated", null);
    },

  // canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
  // canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
  // canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
  "rows of a bound table become facts attributed to the machine, only where both parties resolve, never twice": async (
    s,
  ) => {
    const w = await world(s);
    const table = hex("a");
    const binding = hex("b");
    w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
    const row = (n: string, payee: string) => ({
      row: n,
      fields: {
        amount: "1500.00",
        currency: "usd",
        kind: "payment",
        phase: "actual",
        stage: "paid",
        basis: "cash",
        period: "2026-03-15",
        payer: "V-999",
        payerSpace: "vendor",
        payee,
        payeeSpace: "vendor",
      },
    });
    const args = { table, binding, rows: [row("2", "V-100"), row("3", "V-101")] };
    assert.deepEqual(await wrote(w, writeFactsFromTable, args), [
      { row: "2", refused: "binding_refused", detail: "payer" },
      { row: "3", refused: "binding_refused", detail: "payer" },
    ]);
    const town = await entity(w, "body", "Town of Harbor");
    const vendor = await entity(w, "institution", "Acme Paving");
    await supplier(w, town, "V-999");
    await supplier(w, vendor, "V-100");
    const first = await wrote(w, writeFactsFromTable, {
      ...args,
      rows: [...args.rows, { ...row("4", "V-100"), fields: { ...row("4", "V-100").fields, kind: "loan" } }],
    });
    assert.deepEqual(
      first.map((one) => Object.keys(one)[1]),
      ["written", "refused", "refused"],
    );
    assert.deepEqual(first.slice(1), [
      { row: "3", refused: "binding_refused", detail: "payee" },
      { row: "4", refused: "vocabulary_unknown", detail: "kind" },
    ]);
    const written = "written" in first[0]! ? first[0].written : "";
    const read = await looked(w, readFact, { fact: written });
    assert.deepEqual(
      [read.fact.by, read.fact.method, valueOf(read.fact.figure), read.fact.figure.currency, read.fact.payee],
      [
        "machine:substrate-money",
        "table_binding",
        "1500.00",
        "USD",
        {
          stated: true,
          entity: vendor,
          fund: null,
          account: null,
          asWritten: "V-100",
          identifier: { space: "vendor", value: "V-100" },
        },
      ],
    );
    assert.deepEqual(read.fact.source, { tableRow: { table, row: "2", binding, use: "undetermined" } });
    const again = await wrote(w, writeFactsFromTable, { ...args, rows: [row("2", "V-100")] });
    assert.deepEqual(again, [{ row: "2", alreadyWritten: written }]);
    await wrote(w, withdrawFact, { fact: written, reason: "re-read" });
    const after = await wrote(w, writeFactsFromTable, { ...args, rows: [row("2", "V-100")] });
    assert.equal("written" in after[0]! && after[0].written !== written, true);
    refusedWith(await act(w, writeFactsFromTable, { ...args, binding: hex("c") }), "binding_refused");
    refusedWith(await act(w, writeFactsFromTable, { ...args, table: "t" }), "arguments_malformed");
    refusedWith(
      await act(w, writeFactsFromTable, { ...args, rows: [{ row: "x", fields: {} }] }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, writeFactsFromTable, { ...args, rows: Array.from({ length: 501 }, (_, i) => row(String(i), "1")) }),
      "rows_over",
    );
    const unread = await world(s, { bindingResolver: false });
    refusedWith(await act(unread, writeFactsFromTable, args), "bindings_unreadable");
    const untested = await world(s, { hypothesisTest: false });
    refusedWith(await act(untested, writeFactsFromTable, args), "hypotheses_unreadable");
    refusedWith(await act(w, writeFactsFromTable, args, w.ctx.assistant), "assistant_fenced");
    assert.deepEqual(await wrote(w, writeFactsFromTable, { ...args, rows: [] }, w.ctx.scheduler), []);
    w.hypotheses.add(table);
    refusedWith(await act(w, writeFactsFromTable, args), "hypothesis_cited");
  },

  // canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
  // canon:m6svhy — A money fact follows its source's visibility
  "a fact sourced to a table row needs the resolver, and an adopted binding the caller may see": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const source = { tableRow: { table: hex("a"), row: "7", binding: hex("b") } };
    refusedWith(await act(w, recordFact, factArgs(doc, { source })), "binding_refused");
    w.bindings.set(`${hex("a")}:${hex("b")}`, { by: "ann", seenBy: ["ann"] });
    const id = await fact(w, doc, { source, method: "table_binding" });
    assert.deepEqual((await looked(w, readFact, { fact: id })).fact.source, {
      tableRow: { ...source.tableRow, use: "undetermined" },
    });
    refusedWith(await act(w, readFact, { fact: id }, w.ctx.bo), "fact_unknown");
    // The document that it rests on in the end is told once its binding names it, to whoever sees the fact.
    const [onIt, ledger] = [await fact(w, document(w), { source: { fact: id } }), document(w)];
    const under = (ctx = w.ctx.ann) => [id, onIt].map((one) => documentUnder(w.money, ctx, one as never));
    assert.deepEqual(under(), [null, null]);
    w.bindings.set(`${hex("a")}:${hex("b")}`, { by: "ann", seenBy: ["ann"], passage: whole(ledger) });
    assert.deepEqual(
      [under(), under(w.ctx.bo)],
      [
        [ledger, ledger],
        [null, null],
      ],
    );
    const unread = await world(s, { bindingResolver: false });
    refusedWith(await act(unread, recordFact, factArgs(document(unread), { source })), "bindings_unreadable");
  },

  // canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
  // canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
  // canon:zmnmcn — Every amount keeps the figure as the source printed it
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a table's row is written once whatever binding of the table names it, a scale word reads in the row's currency, and each refused field names its code":
    async (s) => {
      const w = await world(s);
      const table = hex("a");
      w.bindings.set(`${table}:${hex("b")}`, { by: "ann", seenBy: "all" });
      w.bindings.set(`${table}:${hex("c")}`, { by: "bo", seenBy: "all" });
      const town = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Acme Paving");
      await supplier(w, town, "V-999");
      await supplier(w, vendor, "V-100");
      const row = (n: string, fields: Record<string, string> = {}) => ({
        row: n,
        fields: {
          amount: "2.1M",
          currency: "usd",
          kind: "payment",
          phase: "actual",
          stage: "paid",
          basis: "cash",
          period: "2026-03-15",
          payer: "V-999",
          payerSpace: "vendor",
          payee: "V-100",
          payeeSpace: "vendor",
          ...fields,
        },
      });
      const [first] = await wrote(w, writeFactsFromTable, { table, binding: hex("b"), rows: [row("2")] });
      const written = first !== undefined && "written" in first ? first.written : "";
      const read = await looked(w, readFact, { fact: written });
      const { figure } = read.fact;
      assert.deepEqual([valueOf(figure), figure.currency, figure.asRead], ["2100000", "USD", "2.1M"]);
      assert.deepEqual(await wrote(w, writeFactsFromTable, { table, binding: hex("c"), rows: [row("2")] }), [
        { row: "2", alreadyWritten: written },
      ]);
      assert.deepEqual(
        await wrote(w, writeFactsFromTable, {
          table,
          binding: hex("b"),
          rows: [
            row("3", { amount: "a lot" }),
            row("4", { phase: "adopted" }),
            row("5", { period: "sometime" }),
            row("6", { stage: "collected" }),
          ],
        }),
        [
          { row: "3", refused: "figure_malformed", detail: "amount" },
          { row: "4", refused: "stage_mismatch", detail: null },
          { row: "5", refused: "period_malformed", detail: "label_yearless" },
          { row: "6", refused: "stage_mismatch", detail: null },
        ],
      );
    },

  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  // canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
  "a bound row's day is refused where the jurisdiction holds no zone, as a recorded fact's is": async (s) => {
    const w = await world(s, { zone: false });
    const table = hex("a");
    w.bindings.set(`${table}:${hex("b")}`, { by: "ann", seenBy: "all" });
    const fields = { amount: "100", currency: "usd", kind: "payment", phase: "actual", stage: "paid", basis: "cash" };
    const rows = [{ row: "2", fields: { ...fields, period: "2026-03-15", payer: "V-1", payerSpace: "vendor" } }];
    assert.deepEqual(await wrote(w, writeFactsFromTable, { table, binding: hex("b"), rows }), [
      { row: "2", refused: "period_malformed", detail: "zone" },
    ]);
  },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
  "a bound row's fiscal label names no body, so it takes the team's statement, else its jurisdiction's, whoever pays":
    async (s) => {
      const w = await world(s);
      const table = hex("a");
      const binding = hex("b");
      w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
      const town = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Acme Paving");
      await supplier(w, town, "V-999");
      await supplier(w, vendor, "V-100");
      const fields = { amount: "1500.00", currency: "usd", kind: "payment", phase: "actual", stage: "paid" };
      const row = (n: string, payer: string, payee: string) => ({
        row: n,
        fields: {
          ...fields,
          basis: "cash",
          period: "FY2026",
          payer,
          payerSpace: "vendor",
          payee,
          payeeSpace: "vendor",
        },
      });
      const periods = async (rows: ReturnType<typeof row>[]) =>
        Promise.all(
          (await wrote(w, writeFactsFromTable, { table, binding, rows })).map(async (one) =>
            "written" in one ? (await looked(w, readFact, { fact: one.written })).fact.period : one,
          ),
        );
      const placed = (value: string) => ({
        period: { value, precision: "edtf", zone: ZONE },
        fiscal: { label: "FY2026", body: null },
      });
      assert.deepEqual(await periods([row("1", "V-999", "V-100"), row("2", "V-100", "V-999")]), [
        placed("2025-07-01/2026-06-30"),
        placed("2025-07-01/2026-06-30"),
      ]);
      value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
      assert.deepEqual(await periods([row("3", "V-999", "V-100"), row("4", "V-100", "V-999")]), [
        placed("2026-01-01/2026-12-31"),
        placed("2026-01-01/2026-12-31"),
      ]);
    },

  // canon:gt5tke — A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade, never by name alone
  // canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
  "a side whose identifier resolves to its entity grades A in whatever form it was written; a machine never testifies":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const town = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Acme Paving");
      await supplier(w, town, "V-999");
      await supplier(w, vendor, "V-100");
      const typed = await fact(w, doc, {
        payee: party(vendor, { identifier: { space: "vendor", value: "v100" } }),
        payer: party(town, { identifier: { space: "vendor", value: "V-100" } }),
      });
      const grade = (await looked(w, readFact, { fact: typed })).fact.grade.parties;
      assert.deepEqual(
        [grade?.to, grade?.from],
        [
          { scale: "connection", letter: "A" },
          { scale: "testimony", letter: "D", author: "ann" },
        ],
      );
      const table = hex("a");
      w.bindings.set(`${table}:${hex("b")}`, { by: "ann", seenBy: "all" });
      const fields = { amount: "100", currency: "usd", kind: "payment", phase: "actual", stage: "paid", basis: "cash" };
      const [row] = await wrote(w, writeFactsFromTable, {
        table,
        binding: hex("b"),
        rows: [
          {
            row: "2",
            fields: { ...fields, period: "2026-03-15", payer: "v999", payerSpace: "vendor", payee: "V100" },
          },
        ],
      });
      assert.ok(row !== undefined && "refused" in row && row.detail === "payee");
      const [machine] = await wrote(w, writeFactsFromTable, {
        table,
        binding: hex("b"),
        rows: [
          {
            row: "3",
            fields: {
              ...fields,
              period: "2026-03-15",
              payer: "v999",
              payerSpace: "vendor",
              payee: "V100",
              payeeSpace: "vendor",
            },
          },
        ],
      });
      const id = machine !== undefined && "written" in machine ? machine.written : "";
      const parties = (await looked(w, readFact, { fact: id })).fact.grade.parties;
      assert.deepEqual(parties, {
        from: { scale: "connection", letter: "A" },
        to: { scale: "connection", letter: "A" },
        weaker: { scale: "connection", letter: "A" },
      });
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what a fact concerns is shown only as the reader may see it: a line the line reader hides from the caller is left out":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const contract = await entity(w, "contract", "Paving contract");
      w.lines.add("LIN-2026-0001");
      w.lineSight.set("LIN-2026-0001", ["ann"]);
      const id = await fact(w, doc, { concerns: ["LIN-2026-0001", contract] });
      assert.deepEqual((await looked(w, readFact, { fact: id })).fact.concerns, ["LIN-2026-0001", contract]);
      assert.deepEqual((await looked(w, readFact, { fact: id }, w.ctx.bo)).fact.concerns, [contract]);
    },

  // canon:m6svhy — A money fact follows its source's visibility
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a fact resolves through the record only to a call that may see its root document, a restriction included, or its table's binding":
    async (s) => {
      const w = await world(s);
      const hidden = document(w, true);
      const restricted = await fact(w, hidden);
      const onIt = await fact(w, document(w), { source: { fact: restricted } });
      for (const id of [restricted, onIt]) {
        assert.equal(value(heldAndVisible(w.docs.hold, w.ctx.ann, id as never)).held, "row");
        refusedWith(heldAndVisible(w.docs.hold, w.ctx.bo, id as never), "id_unknown");
      }
      w.bindings.set(`${hex("a")}:${hex("b")}`, { by: "ann", seenBy: ["ann"] });
      const source = { tableRow: { table: hex("a"), row: "7", binding: hex("b") } };
      const fromTable = await fact(w, document(w), { source, method: "table_binding" });
      assert.equal(value(heldAndVisible(w.docs.hold, w.ctx.ann, fromTable as never)).held, "row");
      refusedWith(heldAndVisible(w.docs.hold, w.ctx.bo, fromTable as never), "id_unknown");
    },

  // canon:aj9ta0 — Every edge's target resolves
  "a held fact resolves through the record as a row of money's, and an id money holds not does not": async (s) => {
    const w = await world(s);
    const id = await fact(w, document(w));
    assert.deepEqual(value(heldAndVisible(w.docs.hold, w.ctx.ann, id as never)), {
      held: "row",
      owner: "@civicsmith/substrate-money",
    });
    refusedWith(heldAndVisible(w.docs.hold, w.ctx.ann, "MNY-2026-aaaaaaaaaaaaaaaa" as never), "id_unknown");
  },
});
