// Whether facts may be summed, and reconciling two readings.
import assert from "node:assert/strict";
import { setTeamFiscalYear } from "@civicsmith/kernel-instance";
import type { EntityId } from "@civicsmith/substrate-entities";
import { readFact, stateStanding, withdrawFact } from "@civicsmith/substrate-money";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  contractChecks,
  contractMoneyReader,
  reconcile,
  type Suggested,
  type SumChosen,
  summable,
} from "../../contract.ts";
import {
  act,
  dated,
  day,
  document,
  entity,
  event,
  expunged,
  fact,
  givesWay,
  HARBOR,
  issued,
  looked,
  onPage,
  party,
  refusedWith,
  said,
  value,
  valueOf,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const NATURAL: SumChosen = { states: null, facts: [], resolution: { by: "natural" } };
type Differs = readonly { readonly axis: string; readonly values: readonly string[] }[];

/** What `summable` answers where the facts given count, are undetermined for their periods, or can't be added. */
const yes = (counted: readonly string[], transfersBetweenFunds: readonly string[] = [], chosen = NATURAL) => ({
  chosen,
  leftOut: [],
  summable: true,
  counted,
  transfersBetweenFunds,
  removed: [],
});
const unplaced = (periodUndetermined: readonly string[]) => ({
  chosen: NATURAL,
  leftOut: [],
  summable: "undetermined",
  periodUndetermined,
  waitsOn: [],
  removed: [],
});
const no = (differs: Differs, overlapping: readonly string[] = [], suggested: Suggested | null = null) => ({
  chosen: NATURAL,
  leftOut: [],
  summable: false,
  differs,
  overlapping,
  suggested,
  removed: [],
});
/** Two readings that aren't taken for one figure, since they come from one document, and of which nobody said anything. */
const APART = { figure: "undetermined", why: "told_apart" } as const;

export const Cases = casesObject({
  "whether facts may be summed, and how two readings differ, is answered to a package's housekeeping as to a member":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [a, b] = [await fact(w, doc), await fact(w, doc, { figure: "$5.00" })];
      for (const ctx of [w.ctx.ann, w.ctx.scheduler]) {
        assert.deepEqual(await looked(w, summable, { facts: [a, b], chosen: null }, ctx), yes([a, b]));
        assert.equal((await looked(w, reconcile, { a, b }, ctx)).consistent, false);
      }
    },

  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  // canon:rja616 — Transfers between funds are flagged when amounts are summed across a whole city
  "facts are summable only within one kind, phase or stage, basis, currency and period, naming each axis that differs":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const general = await entity(w, "fund", "General Fund");
      const water = await entity(w, "fund", "Water Fund");
      const a = await fact(w, doc);
      const b = await fact(w, doc, { figure: "$5.00" });
      const transfer = await fact(w, doc, {
        kind: "transfer",
        payer: party(general, { fund: general }),
        payee: party(water, { fund: water }),
      });
      assert.deepEqual(await looked(w, summable, { facts: [a, b], chosen: null }), yes([a, b]));
      assert.deepEqual(
        await looked(w, summable, { facts: [a, transfer], chosen: null }),
        no([{ axis: "kind", values: ["payment", "transfer"] }]),
      );
      const t2 = await fact(w, doc, {
        kind: "transfer",
        payer: party(general, { fund: general }),
        payee: party(water, { fund: water }),
      });
      assert.deepEqual(
        await looked(w, summable, { facts: [transfer, t2], chosen: null }),
        yes([transfer, t2], [transfer, t2]),
      );
      // Read twice, and flagged by the state that names the funds, whichever of the two counts.
      for (const _ of [1, 2]) {
        const silent = await fact(w, document(w), { kind: "transfer" });
        const naming = await fact(w, document(w), {
          kind: "transfer",
          payer: party(general, { fund: general }),
          payee: party(water, { fund: water }),
        });
        await said(w, true, [silent, naming]);
        const sum = await looked(w, summable, { facts: [naming], chosen: null });
        assert.deepEqual(sum.summable === true && [sum.counted.length, sum.transfersBetweenFunds], [
          1,
          sum.summable === true && sum.counted,
        ]);
      }
      const year = await fact(w, doc, {
        period: { period: { value: "2026-03", precision: "edtf", zone: ZONE }, fiscal: null },
      });
      const euro = await fact(w, doc, { figure: "€5", basis: "accrual" });
      assert.deepEqual(
        await looked(w, summable, { facts: [a, year, euro], chosen: null }),
        no(
          [
            { axis: "basis", values: ["cash", "accrual"] },
            { axis: "currency", values: ["USD", "EUR"] },
            { axis: "period", values: ["2026-03-01", "2026-03"] },
          ],
          [a, year, euro],
        ),
      );
      refusedWith(await act(w, summable, { facts: Array.from({ length: 501 }, () => a) }), "facts_over");
      refusedWith(await act(w, summable, { facts: [], chosen: null }), "arguments_malformed");
      refusedWith(await act(w, summable, { facts: [a, "MNY-2026-9999"], chosen: null }), "fact_unknown");
      await wrote(w, withdrawFact, { fact: b, reason: "a duplicate" });
      refusedWith(await act(w, summable, { facts: [a, b], chosen: null }), "fact_withdrawn");
    },

  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a fact whose period is undetermined is never summed or reconciled by a guess, until its year is stated": async (
    s,
  ) => {
    const port = { role: "Port Clerk", body: "Port of Harbor", level: "county", elected: false, basis: "TEST" };
    const w = await world(s, {
      profile: (h) => ({
        ...h,
        counterparties: [...h.counterparties, port],
        fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "Port of Harbor", start: "10-01" }],
      }),
    });
    const doc = document(w);
    const label = { period: null, fiscal: { label: "FY2026", body: null } };
    const placed = await fact(w, doc);
    const one = await fact(w, doc, { period: label });
    const two = await fact(w, doc, { period: label });
    const transfer = await fact(w, doc, { kind: "transfer", period: label });
    assert.deepEqual(await looked(w, summable, { facts: [one, two], chosen: null }), unplaced([one, two]));
    assert.deepEqual(await looked(w, summable, { facts: [placed, one], chosen: null }), unplaced([one]));
    assert.deepEqual(
      await looked(w, summable, { facts: [one, transfer], chosen: null }),
      no([{ axis: "kind", values: ["payment", "transfer"] }]),
    );
    assert.deepEqual(await looked(w, reconcile, { a: one, b: two }), {
      related: APART,
      removed: [],
      consistent: "undetermined",
      periodUndetermined: [one, two],
    });
    assert.deepEqual(await looked(w, reconcile, { a: placed, b: one }), {
      related: APART,
      removed: [],
      consistent: "undetermined",
      periodUndetermined: [one],
    });
    value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
    assert.deepEqual(await looked(w, summable, { facts: [one, two], chosen: null }), yes([one, two]));
    assert.deepEqual(
      await looked(w, summable, { facts: [placed, one], chosen: null }),
      no([{ axis: "period", values: ["2026-03-01", "FY2026 (2026-01-01/2026-12-31)"] }], [placed, one]),
    );
    assert.deepEqual(await looked(w, reconcile, { a: one, b: two }), { related: APART, removed: [], consistent: true });
  },

  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  "a body's fiscal year is suggested where the profiles agree on it, and not by another of its names where they disagree on one":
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
      const over = (dates: string) =>
        fact(w, document(w), {
          period: {
            period: { value: dates, precision: "edtf", zone: ZONE },
            fiscal: { label: "FY2026", body: works },
          },
        });
      const facts = [await over("2025-08"), await over("2026-02")];
      const differs = [{ axis: "period", values: ["FY2026 (2025-08)", "FY2026 (2026-02)"] }];
      assert.deepEqual(await looked(w, summable, { facts, chosen: null }), no(differs));
      w.reprofile(by("07-01"));
      const year = { start: "2025-07-01", end: "2026-06-30" };
      assert.deepEqual(
        await looked(w, summable, { facts, chosen: null }),
        no(differs, [], { over: { unit: "fiscal_year", body: "Harbor Works" }, ...year }),
      );
    },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  // canon:vg7kd8 — Amounts at different precision are not a contradiction
  // canon:n8e337 — Two readings that disagree are answered with why
  "two readings are consistent within the coarser one's precision; otherwise each dimension that differs is named":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const about = await fact(w, doc, { figure: "about $2 million" });
      const exact = await fact(w, doc, { figure: "$2,097,431" });
      assert.deepEqual(await looked(w, reconcile, { a: about, b: exact }), {
        related: APART,
        removed: [],
        consistent: true,
      });
      const rounded = await fact(w, doc, { figure: "$2.1 million", basis: "accrual", period: day("2026-04-01") });
      const other = await fact(w, doc, { figure: "$2,500,000" });
      assert.deepEqual(await looked(w, reconcile, { a: rounded, b: other }), {
        related: APART,
        removed: [],
        consistent: false,
        differs: [
          { dimension: "basis", a: "accrual", b: "cash" },
          { dimension: "period", a: "2026-04-01", b: "2026-03-01" },
          { dimension: "rounding", a: "$2.1 million", b: "$2,500,000" },
        ],
      });
      refusedWith(await act(w, reconcile, { a: about, b: "MNY-2026-9999" }), "fact_unknown");
      const read = await looked(w, readFact, { fact: exact });
      assert.equal(valueOf(read.fact.figure), "2097431");
    },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  "figures stated at the same precision that differ name the amount; rounding is named only across precisions": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const one = await fact(w, doc, { figure: "$2,000,000" });
    const two = await fact(w, doc, { figure: "$2,000,001" });
    assert.deepEqual(await looked(w, reconcile, { a: one, b: two }), {
      related: APART,
      removed: [],
      consistent: false,
      differs: [{ dimension: "amount", a: "$2,000,000", b: "$2,000,001" }],
    });
    const low = await fact(w, doc, { figure: "$2.1 million" });
    const high = await fact(w, doc, { figure: "$2.5 million" });
    assert.deepEqual(await looked(w, reconcile, { a: low, b: high }), {
      related: APART,
      removed: [],
      consistent: false,
      differs: [{ dimension: "amount", a: "$2.1 million", b: "$2.5 million" }],
    });
    const about = await fact(w, doc, { figure: "about $3 million" });
    assert.deepEqual(await looked(w, reconcile, { a: low, b: about }), {
      related: APART,
      removed: [],
      consistent: false,
      differs: [{ dimension: "rounding", a: "$2.1 million", b: "about $3 million" }],
    });
    assert.deepEqual(await looked(w, reconcile, { a: one, b: high }), {
      related: APART,
      removed: [],
      consistent: false,
      differs: [{ dimension: "rounding", a: "$2,000,000", b: "$2.5 million" }],
    });
  },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  "an approximate figure against a rounded one, or a range against a single figure, differs by rounding even where their widths match":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const reconciled = async (a: string, b: string) =>
        looked(w, reconcile, { a: await fact(w, doc, { figure: a }), b: await fact(w, doc, { figure: b }) });
      assert.deepEqual(await reconciled("about $2 million", "$4 million"), {
        related: APART,
        removed: [],
        consistent: false,
        differs: [{ dimension: "rounding", a: "about $2 million", b: "$4 million" }],
      });
      assert.deepEqual(await reconciled("$1-2 million", "$5 million"), {
        related: APART,
        removed: [],
        consistent: false,
        differs: [{ dimension: "rounding", a: "$1-2 million", b: "$5 million" }],
      });
      assert.deepEqual(await reconciled("about $2 million", "about $4 million"), {
        related: APART,
        removed: [],
        consistent: false,
        differs: [{ dimension: "amount", a: "about $2 million", b: "about $4 million" }],
      });
    },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  // canon:vg7kd8 — Amounts at different precision are not a contradiction
  // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
  "an approximate reading is consistent only within half a unit of its last stated digit; phase, stage, kind, currency and parties are named":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const vendor = await entity(w, "institution", "Acme Paving");
      const about = await fact(w, doc, { figure: "about $2 million" });
      const five = await fact(w, doc, { figure: "$5" });
      assert.deepEqual(await looked(w, reconcile, { a: about, b: five }), {
        related: APART,
        removed: [],
        consistent: false,
        differs: [{ dimension: "rounding", a: "about $2 million", b: "$5" }],
      });
      const near = await fact(w, doc, { figure: "$2,400,000" });
      assert.deepEqual(await looked(w, reconcile, { a: about, b: near }), {
        related: APART,
        removed: [],
        consistent: true,
      });
      const adopted = await fact(w, doc, { phase: "adopted", stage: null, kind: "expenditure", payee: party(vendor) });
      const euro = await fact(w, doc, { figure: "€1,000.00", stage: "encumbered" });
      assert.deepEqual(await looked(w, reconcile, { a: adopted, b: euro }), {
        related: APART,
        removed: [],
        consistent: false,
        differs: [
          { dimension: "kind", a: "expenditure", b: "payment" },
          { dimension: "phase", a: "adopted", b: "actual" },
          { dimension: "stage", a: "", b: "encumbered" },
          { dimension: "currency", a: "USD", b: "EUR" },
          { dimension: "parties", a: `not_stated > ${vendor}`, b: "not_stated > not_stated" },
        ],
      });

      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const text = document(w);
      const paidTo = (asWritten: string, figure = "$10.00") =>
        fact(w, text, { figure, payee: { stated: true, asWritten } });
      const [bay, sea, more] = [await paidTo("Bay Co."), await paidTo("Sea Co."), await paidTo("Bay Co.", "$12.00")];
      w.keptTexts.add(text);
      const parties = { dimension: "parties", a: "not_stated > Bay Co.", b: "not_stated > Sea Co." };
      const [whole, told, apart] = [
        await looked(w, reconcile, { a: bay, b: sea }),
        await looked(w, reconcile, { a: bay, b: sea }, w.ctx.assistant),
        await looked(w, reconcile, { a: more, b: sea }, w.ctx.assistant),
      ];
      assert.deepEqual(whole, { related: APART, removed: [], consistent: false, differs: [parties] });
      assert.deepEqual(told, {
        related: APART,
        removed: [],
        consistent: "undetermined",
        periodUndetermined: [],
        membersOnly: true,
      });
      const differs = [{ dimension: "amount", a: "12.00", b: "10.00" }];
      assert.deepEqual(apart, { related: APART, removed: [], consistent: false, differs, membersOnly: true });
      const paidBy = (entity: string) =>
        fact(w, text, { payer: { stated: true, entity }, payee: { stated: true, asWritten: "Bay Co." } });
      const city = await entity(w, "institution", "Harbor");
      const [one, two] = [await paidBy(vendor), await paidBy(city)];
      const byPayer = await looked(w, reconcile, { a: one, b: two }, w.ctx.assistant);
      const payers = { dimension: "parties", a: `${vendor} > undetermined`, b: `${city} > undetermined` };
      assert.deepEqual("differs" in byPayer && byPayer.differs, [payers], "the payers are told, the payee is open");
      const paid = await fact(w, doc);
      assert.deepEqual(
        await looked(w, summable, { facts: [paid, adopted], chosen: null }),
        no([
          { axis: "kind", values: ["payment", "expenditure"] },
          { axis: "phase", values: ["actual", "adopted"] },
          { axis: "stage", values: ["paid", ""] },
        ]),
      );
    },

  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  // canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
  // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
  // canon:rwz6hm — A coarser figure is never turned into finer ones
  // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
  "facts of several periods are added only over a longer one asked for or accepted; the shortest that serves is suggested, and what lies past its edge is left out and named":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const over = (value: string, more: object = {}) =>
        fact(w, doc, { period: { period: { value, precision: "edtf", zone: ZONE }, fiscal: null }, ...more });
      const by = (how: "asked" | "accepted", period: object) => ({
        states: null,
        facts: [],
        resolution: { by: how, over: period },
      });
      const sum = (facts: readonly string[], chosen: unknown = null) => looked(w, summable, { facts, chosen });
      const [january, february] = [await over("2026-01"), await over("2026-02")];
      const months = no([{ axis: "period", values: ["2026-01", "2026-02"] }], [], {
        over: { unit: "quarter" },
        start: "2026-01-01",
        end: "2026-03-31",
      });
      assert.deepEqual(await sum([january, february]), months);
      const quarter = by("accepted", { unit: "quarter" });
      assert.deepEqual(await sum([january, february], quarter), {
        ...yes([january, february]),
        chosen: quarter,
      });
      const [year, spring, may] = [await over("2026"), await over("2026-03/2026-04"), await over("2026-05-02")];
      assert.deepEqual(await sum([january, year, spring], quarter), {
        ...yes([january]),
        chosen: quarter,
        leftOut: [
          { fact: year, why: "period_coarser" },
          { fact: spring, why: "period_crosses_edge" },
        ],
      });
      const named = by("asked", { unit: "named", start: "2026-01-01", end: "2026-02-28" });
      assert.deepEqual(await sum([january, may], named), {
        ...yes([january]),
        chosen: named,
        leftOut: [{ fact: may, why: "period_outside" }],
      });
      // One asked for that the facts lie in several of, and one that would count some of them twice.
      const month = by("asked", { unit: "month" });
      assert.deepEqual(await sum([january, february], month), {
        ...months,
        chosen: month,
        differs: [{ axis: "period", values: ["2026-01-01/2026-01-31", "2026-02-01/2026-02-28"] }],
      });
      const calendar = by("asked", { unit: "year" });
      assert.deepEqual(await sum([january, year], calendar), { ...no([], [january, year]), chosen: calendar });
      // No calendar year holds these two, and the town's fiscal year does.
      const august = await over("2025-08");
      const fiscal = { start: "2025-07-01", end: "2026-06-30" };
      assert.deepEqual(
        await sum([august, february]),
        no([{ axis: "period", values: ["2025-08", "2026-02"] }], [], { over: { unit: "named", ...fiscal }, ...fiscal }),
      );
      // So does the year of whoever is not named, though the bodies of another level have another.
      w.reprofile((h) => ({
        ...h,
        fiscal_year: [
          { ...h.fiscal_year[0], body: "*", bodies: ["state", "county", "city"] },
          { level: "federal", start: "10-01", named_by: "end", label: "FY{end}", status: "researched", basis: "TEST" },
        ],
      }));
      assert.deepEqual(
        await sum([august, february]),
        no([{ axis: "period", values: ["2025-08", "2026-02"] }], [], { over: { unit: "named", ...fiscal }, ...fiscal }),
      );
      const balances = [
        await over("2026-01", { kind: "balance", stage: null, phase: "adopted" }),
        await over("2026-02", { kind: "balance", stage: null, phase: "adopted" }),
      ];
      assert.deepEqual(await sum(balances), { ...months, suggested: null });
      // Nobody has said on which day a week begins there.
      const week = by("asked", { unit: "week" });
      assert.deepEqual(await sum([january], week), {
        ...unplaced([]),
        chosen: week,
        waitsOn: [{ why: "period_asked_unread", over: { unit: "week" } }],
      });
      const badly = async (chosen: object) => act(w, summable, { facts: [january], chosen: chosen as never });
      refusedWith(await badly(by("asked", { unit: "decade" })), "vocabulary_unknown");
      refusedWith(
        await badly(by("asked", { unit: "named", start: "2026-03-01", end: "2026-02-01" })),
        "period_malformed",
      );

      // A contract's two sides: what is suggested leaves neither out.
      const contract = await entity(w, "contract", "Paving contract");
      const award = await event(w, "award", "2026-01-20", [contract]);
      const spent = { kind: "expenditure", figure: "$300", concerns: [contract] };
      const paid = [await over("2026-01", spent), await over("2026-02", spent)];
      const committed = await over("2026", { ...spent, stage: "encumbered", concerns: [award.id] });
      const check = async (chosen: unknown) => (await looked(w, contractChecks, { contract, chosen }))[0];
      const whole = { over: { unit: "year" }, start: "2026-01-01", end: "2026-12-31" };
      assert.deepEqual(await check(null), {
        check: "committed_against_paid",
        chosen: NATURAL,
        counted: [committed],
        leftOut: [],
        shareRemoved: [],
        removed: [],
        undetermined: "sum_mixed_period",
        waitsOn: [],
        suggested: whole,
      });
      const accepted = await check(by("accepted", whole.over));
      assert.deepEqual(
        [accepted?.counted, accepted !== undefined && "noticed" in accepted && accepted.noticed?.derivation],
        [[...paid.sort(), committed], "paid=USD +600;committed=USD +300;relation=higher"],
      );
    },

  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  // canon:n8e337 — Two readings that disagree are answered with why
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "two readings say how they stand: one figure, with the earlier by its source's date, two, or not said; and a standing that differs beside what else does":
    async (s) => {
      const w = await world(s);
      // Brought in the other way round than they were issued.
      const [audited, first] = [await issued(w, "2026-06-30"), await issued(w, "2026-04-15")];
      const stated = (standing: string, words: string, doc: string) => ({
        standing: { standing, words, passage: onPage(doc, 2) },
      });
      const b = await fact(w, audited, { figure: "$1,010", ...stated("final", "as audited", audited) });
      const a = await fact(w, first, stated("preliminary", "unaudited", first));
      const differs = [
        { dimension: "amount", a: "$1,000.00", b: "$1,010" },
        { dimension: "standing", a: "preliminary", b: "final" },
      ];
      const read = (one = a, other = b) => looked(w, reconcile, { a: one, b: other });
      assert.deepEqual(await read(), {
        related: { figure: "undetermined", why: "one_or_two_unsaid" },
        removed: [],
        consistent: false,
        differs,
      });
      await said(w, true, [a, b]);
      assert.deepEqual(await read(), {
        related: { figure: "one", earlier: a },
        removed: [],
        consistent: false,
        differs,
      });
      // Two equal readings are consistent, whatever their standings; a document with no date stands in no order.
      const same = await fact(w, document(w), { figure: "$1,010" });
      await said(w, true, [b, same]);
      assert.deepEqual(await read(b, same), {
        related: { figure: "one", earlier: "undetermined" },
        removed: [],
        consistent: true,
      });
      await said(w, false, [a, b]);
      assert.deepEqual((await read()).related, { figure: "two" });
      await wrote(w, withdrawFact, { fact: same, reason: "entered twice" });
      assert.deepEqual((await read(b, same)).related, { figure: "one", earlier: "undetermined" });
    },

  // canon:m6svhy — A money fact follows its source's visibility
  "a fact the call may not see is unknown to a sum and to a comparison": async (s) => {
    const w = await world(s);
    const [seen, unseen] = [await fact(w, document(w)), await fact(w, document(w, true))];
    refusedWith(await act(w, summable, { facts: [seen, unseen], chosen: null }, w.ctx.bo), "fact_unknown");
    refusedWith(await act(w, reconcile, { a: seen, b: unseen }, w.ctx.bo), "fact_unknown");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "where what a letter's old file said of a figure's standing went, a sum, a comparison and a check over it say so, to whoever sees the letter":
    async (s) => {
      const w = await world(s);
      const [report, letter, confidence] = [document(w), document(w, true), document(w)];
      await expunged(w, confidence, { ground: "confidential" });
      const standing = (is: string, doc: string) => ({ standing: is, words: is, passage: onPage(doc, 2) });
      const contract = await entity(w, "contract", "Paving contract");
      const own = await fact(w, report, { standing: standing("preliminary", report), concerns: [contract] });
      const beside = await fact(w, report, { figure: "$700" });
      await wrote(w, stateStanding, { fact: own, standing: standing("final", letter) });
      const NONE = [[], [], []];
      const read = async (ctx = w.ctx.ann) => {
        const sum = await looked(w, summable, { facts: [own], chosen: null }, ctx);
        const pair = await looked(w, reconcile, { a: own, b: beside }, ctx);
        const checks = await looked(w, contractChecks, { contract, chosen: null }, ctx);
        const paid = checks.find(({ check }) => check === "committed_against_paid");
        return [sum, pair, paid ?? assert.fail("it is checked")].map(({ removed }) =>
          removed.map((one) => one.document),
        );
      };
      assert.deepEqual([await read(), await read(w.ctx.bo)], [NONE, NONE]);
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      assert.deepEqual([await read(), await read(w.ctx.bo)], [[[letter], [letter], [letter]], NONE]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "where a contract's payment, its award or the day of its debt went with a letter's old file, its checks and its money say so":
    async (s) => {
      const w = await world(s);
      const [report, letter, gone] = [document(w), document(w), document(w)];
      await expunged(w, gone, { ground: "unlawful_to_hold" });
      const datedFact = await dated(w, letter, "2026-03-02");
      const stated = async (kind: string, contract: string) =>
        (
          await wrote(w, holdEvent, {
            ...{ kind, status: "scheduled", where: null, concerns: [contract], within: null },
            attestation: { datedFact, passage: onPage(letter) },
          })
        ).id;
      const contracts = await Promise.all(["Paving", "Dredging", "Bond"].map((name) => entity(w, "contract", name)));
      const [paving, dredging, bond] = contracts as [EntityId, EntityId, EntityId];
      const paidTo = async (name: string) => party(await entity(w, "body", name));
      await fact(w, report, { figure: "$100", concerns: [paving], payee: await paidTo("Acme") });
      await fact(w, letter, { figure: "$700", concerns: [paving], payee: await paidTo("Bolt") });
      const award = await stated("award", dredging);
      await fact(w, report, { stage: "encumbered", basis: "budgetary", figure: "$900", concerns: [award] });
      const due = await stated("meeting", bond);
      await fact(w, report, {
        ...{ kind: "debt", phase: "adopted", stage: null, debtPart: "principal" },
        ...{ figure: "$50", concerns: [bond, due] },
      });
      const { money, debtService } = contractMoneyReader(w.sums);
      const told = async () => {
        const all = [];
        for (const contract of [paving, dredging, bond]) {
          const checks = await looked(w, contractChecks, { contract, chosen: null });
          const { paid, committed, removed } = value(money(w.ctx.ann, contract, null));
          const debts = value(debtService(w.ctx.ann, contract, null));
          all.push([
            "sum" in paid && "value" in paid.sum ? paid.sum.value : null,
            "sum" in committed && "value" in committed.sum ? committed.sum.value : null,
            debts.rows.length,
            ...[checks[0]?.removed ?? [], removed, debts.removed].map((notes) => notes.map((one) => one.document)),
          ]);
        }
        return all;
      };
      assert.deepEqual(await told(), [
        ["800", null, 0, [], [], []],
        [null, "900", 0, [], [], []],
        [null, null, 1, [], [], []],
      ]);
      w.clock.advance(1000);
      await givesWay(w, letter, gone);
      assert.deepEqual(await told(), [
        ["100", null, 0, [letter], [letter], []],
        [null, null, 0, [letter], [letter], []],
        [null, null, 0, [], [], [letter]],
      ]);
    },
});
