// The reads of facts.
import assert from "node:assert/strict";
import { setTeamFiscalYear } from "@civicsmith/kernel-instance";
import type { CallContext } from "@civicsmith/kernel-ops";
import { addAlias } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  factLabelsOf,
  factOf,
  factsFromPassage,
  factsListed,
  factsOfParty,
  moneyMoved,
  moneyOf,
  withdrawFact,
} from "../../contract.ts";
import {
  act,
  day,
  document,
  entity,
  fact,
  looked,
  onPage,
  party,
  refusedWith,
  value,
  whole,
  world,
  wrote,
  ZONE,
} from "./support.ts";

export const Cases = casesObject({
  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "every standing fact the call sees is listed in the order of its id, a page at a time": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const held: string[] = [];
    for (let n = 0; n < 5; n += 1) held.push(await fact(w, doc));
    await wrote(w, withdrawFact, { fact: held.pop() as string, reason: "a duplicate" });
    const hidden = await fact(w, document(w, true));
    const all = (ctx: CallContext): readonly string[] => {
      const ids: string[] = [];
      let after: string | null = null;
      do {
        const page: { readonly items: readonly { readonly id: string }[]; readonly next: string | null } = value(
          factsListed(w.money, ctx, after, 2),
        );
        assert.ok(page.items.length <= 2);
        ids.push(...page.items.map((one) => one.id));
        after = page.next;
      } while (after !== null);
      return ids;
    };
    assert.deepEqual(all(w.ctx.ann), [...held, hidden].sort());
    assert.deepEqual(all(w.ctx.bo), [...held].sort());
    refusedWith(factsListed(w.money, w.ctx.ann, "ENT-2026-0001", 2), "position_malformed");
    for (const limit of [0, 1001, 1.5])
      refusedWith(factsListed(w.money, w.ctx.ann, null, limit), "arguments_malformed");
  },

  // canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
  "an entity's facts are those naming it as a party or among what they concern, oldest period first, never a total":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const general = await entity(w, "fund", "General Fund");
      const contract = await entity(w, "contract", "Paving contract");
      const late = await fact(w, doc, { payer: party(city), period: day("2026-05-01") });
      const early = await fact(w, doc, { payer: party(city, { fund: general }), period: day("2026-01-01") });
      const concerned = await fact(w, doc, { concerns: [contract], period: day("2026-02-01") });
      await fact(w, doc);
      const page = await looked(w, moneyOf, {
        entity: city,
        period: null,
        kinds: null,
        phases: null,
        withdrawn: false,
        after: null,
        limit: 500,
      });
      assert.deepEqual(
        page.items.map((one) => one.id),
        [early, late],
      );
      assert.equal(page.next, null);
      assert.equal("total" in page, false);
      const byFund = await looked(w, moneyOf, {
        entity: general,
        period: null,
        kinds: null,
        phases: null,
        withdrawn: false,
        after: null,
        limit: 10,
      });
      assert.deepEqual(
        byFund.items.map((one) => one.id),
        [early],
      );
      const byConcern = await looked(w, moneyOf, {
        entity: contract,
        period: null,
        kinds: null,
        phases: null,
        withdrawn: false,
        after: null,
        limit: 10,
      });
      assert.deepEqual(
        byConcern.items.map((one) => one.id),
        [concerned],
      );
    },

  "an entity's facts filter by an overlapping period, kinds and phases, list withdrawn ones only when asked, and page":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const ask = (more: Record<string, unknown>) => ({
        entity: city,
        period: null,
        kinds: null,
        phases: null,
        withdrawn: false,
        after: null,
        limit: 500,
        ...more,
      });
      const march = await fact(w, doc, { payer: party(city), period: day("2026-03-01") });
      const budget = await fact(w, doc, {
        payer: party(city),
        phase: "adopted",
        stage: null,
        basis: "budgetary",
        period: { period: { value: "2026", precision: "edtf", zone: ZONE }, fiscal: null },
      });
      const revenue = await fact(w, doc, {
        payer: party(city),
        kind: "revenue",
        stage: "collected",
        period: day("2027-01-05"),
      });
      const ids = async (more: Record<string, unknown>) =>
        (await looked(w, moneyOf, ask(more))).items.map((one) => one.id);
      assert.deepEqual(await ids({ period: day("2026-03-01") }), [budget, march]);
      assert.deepEqual(await ids({ kinds: ["revenue"] }), [revenue]);
      assert.deepEqual(await ids({ phases: ["adopted"] }), [budget]);
      await wrote(w, withdrawFact, { fact: march, reason: "a duplicate" });
      assert.deepEqual(await ids({}), [budget, revenue]);
      assert.deepEqual(await ids({ withdrawn: true }), [budget, march, revenue]);
      const first = await looked(w, moneyOf, ask({ withdrawn: true, limit: 2 }));
      assert.deepEqual(
        first.items.map((one) => one.id),
        [budget, march],
      );
      const second = await looked(w, moneyOf, ask({ withdrawn: true, limit: 2, after: first.next }));
      assert.deepEqual([second.items.map((one) => one.id), second.next], [[revenue], null]);
      refusedWith(await act(w, moneyOf, ask({ kinds: ["loan"] })), "vocabulary_unknown");
      refusedWith(await act(w, moneyOf, ask({ phases: ["final"] })), "vocabulary_unknown");
      refusedWith(
        await act(w, moneyOf, ask({ period: { period: { value: "x", precision: "day", zone: ZONE } } })),
        "period_malformed",
      );
      refusedWith(await act(w, moneyOf, ask({ entity: "ENT-2026-9999" })), "entity_unknown");
      refusedWith(await act(w, moneyOf, ask({ after: "nowhere" })), "position_malformed");
      refusedWith(await act(w, moneyOf, ask({ limit: 501 })), "arguments_malformed");
    },

  // canon:m6svhy — A money fact follows its source's visibility
  "what a short name is made of is answered for each id in the order given, one hidden and one not held told alike":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const fund = await entity(w, "fund", "General Fund");
      const one = await fact(w, doc, { payer: party(city, { asWritten: "the Town" }), payee: { stated: true, fund } });
      const written = await fact(w, doc, {
        payer: { stated: true, asWritten: "Acme Paving" },
        payee: { stated: true, identifier: { space: "vendor", value: "V-100" } },
      });
      const hidden = await fact(w, document(w, true));
      await wrote(w, withdrawFact, { fact: written, reason: "a typo" });
      const axes = {
        figure: "$1,000.00",
        currency: "USD",
        kind: "payment",
        phase: "actual",
        stage: "paid",
        standing: "undetermined",
        inText: { amount: null, period: null },
      };
      const at = { period: day("2026-03-01") };
      assert.deepEqual(
        await looked(w, factLabelsOf, { ids: [written, city, hidden, "MNY-2026-9999", "no id", one] }, w.ctx.bo),
        [
          {
            id: written,
            label: {
              ...axes,
              ...at,
              payer: { stated: true, asWritten: "Acme Paving" },
              payee: { stated: true, asWritten: "V-100" },
              withdrawn: true,
            },
          },
          ...[city, hidden, "MNY-2026-9999", "no id"].map((id) => ({ id, label: null })),
          {
            id: one,
            label: {
              ...axes,
              ...at,
              payer: { stated: true, entity: city },
              payee: { stated: true, entity: fund },
              withdrawn: false,
            },
          },
        ],
      );
      refusedWith(await act(w, factLabelsOf, { ids: Array.from({ length: 501 }, () => one) }), "arguments_malformed");
    },

  // canon:m6svhy — A money fact follows its source's visibility
  "every read answers only the facts the call may see, and counts nothing withheld": async (s) => {
    const w = await world(s);
    const open = document(w);
    const hidden = document(w, true);
    const city = await entity(w, "body", "Town of Harbor");
    const seen = await fact(w, open, { payer: party(city) });
    const unseen = await fact(w, hidden, { payer: party(city) });
    const ask = { entity: city, period: null, kinds: null, phases: null, withdrawn: false, after: null, limit: 1 };
    const bo = await looked(w, moneyOf, ask, w.ctx.bo);
    assert.deepEqual([bo.items.map((one) => one.id), bo.next], [[seen], null]);
    assert.deepEqual(
      value(factsOfParty(w.money, w.ctx.bo, city, "payer", null, 10)).facts.map((one) => one.id),
      [seen],
    );
    refusedWith(factOf(w.money, w.ctx.bo, unseen), "fact_unknown");
    refusedWith(await act(w, factsFromPassage, { passage: whole(hidden), limit: 10 }, w.ctx.bo), "passage_unknown");
  },

  "the facts read from a passage: the whole document, or the same extent, standing only, with whether more were held":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const one = await fact(w, doc, { source: { passage: onPage(doc, 1) } });
      const two = await fact(w, doc, { source: { passage: onPage(doc, 2) } });
      const gone = await fact(w, doc, { source: { passage: onPage(doc, 2) } });
      await wrote(w, withdrawFact, { fact: gone, reason: "a duplicate" });
      // Facts are listed by id, which is opaque: the first of the two standing facts is the one listed.
      assert.deepEqual(await looked(w, factsFromPassage, { passage: whole(doc), limit: 1 }), {
        facts: [one, two].sort().slice(0, 1),
        more: true,
      });
      assert.deepEqual(await looked(w, factsFromPassage, { passage: onPage(doc, 2), limit: 10 }), {
        facts: [two],
        more: false,
      });
      refusedWith(await act(w, factsFromPassage, { passage: { document: doc }, limit: 10 }), "arguments_malformed");
      refusedWith(await act(w, factsFromPassage, { passage: whole("DOC-2026-9999"), limit: 10 }), "passage_unknown");
    },

  // canon:ttn97y — Money a person gave or received is a money fact with that person as payer or payee
  "a party's facts for the packages above: by side, by period, standing, oldest period first": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const person = await entity(w, "person", "Pat Doe");
    const gave = await fact(w, doc, { kind: "contribution", payer: party(person), period: day("2026-04-01") });
    const got = await fact(w, doc, { kind: "contribution", payee: party(person), period: day("2026-01-01") });
    assert.deepEqual(
      value(factsOfParty(w.money, w.ctx.ann, person, "either", null, 10)).facts.map((one) => one.id),
      [got, gave],
    );
    assert.deepEqual(
      value(factsOfParty(w.money, w.ctx.ann, person, "payer", null, 10)).facts.map((one) => one.id),
      [gave],
    );
    const april = { period: { value: "2026-04", precision: "edtf", zone: ZONE }, fiscal: null } as never;
    assert.deepEqual(value(factsOfParty(w.money, w.ctx.ann, person, "either", april, 1)), {
      facts: [value(factOf(w.money, w.ctx.ann, gave))],
      more: false,
    });
    assert.equal(value(factsOfParty(w.money, w.ctx.ann, person, "either", null, 1)).more, true);
    const rest = value(factsOfParty(w.money, w.ctx.ann, person, "either", null, 1, got as never));
    assert.deepEqual([rest.facts.map((one) => one.id), rest.more], [[gave], false]);
    refusedWith(factsOfParty(w.money, w.ctx.ann, person, "payer", null, 1, got as never), "arguments_malformed");
    refusedWith(factsOfParty(w.money, w.ctx.ann, person, "either", null, 0), "arguments_malformed");
    refusedWith(factsOfParty(w.money, w.ctx.ann, "ENT-2026-9999" as never, "either", null, 1), "entity_unknown");
    refusedWith(factOf(w.money, w.ctx.ann, 7), "arguments_malformed");
  },

  // canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a fact whose period is undetermined is listed under every period asked, until its year is stated": async (s) => {
    const port = { role: "Port Clerk", body: "Port of Harbor", level: "county", elected: false, basis: "TEST" };
    const w = await world(s, {
      profile: (h) => ({
        ...h,
        counterparties: [...h.counterparties, port],
        fiscal_year: [...h.fiscal_year, { ...h.fiscal_year[0], body: "Port of Harbor", start: "10-01" }],
      }),
    });
    const doc = document(w);
    const city = await entity(w, "body", "Town of Harbor");
    const label = { period: null, fiscal: { label: "FY2026", body: null } };
    const placed = await fact(w, doc, { payer: party(city) });
    const one = await fact(w, doc, { payer: party(city), period: label });
    const two = await fact(w, doc, { payer: party(city), period: label });
    const listed = async (period: unknown) =>
      (
        await looked(w, moneyOf, {
          entity: city,
          period,
          kinds: null,
          phases: null,
          withdrawn: false,
          after: null,
          limit: 10,
        })
      ).items.map((item) => [item.id, item.period.period?.value ?? null]);
    const unplaced = [one, two].sort().map((id) => [id, null]);
    assert.deepEqual(await listed(day("2026-03-01")), [[placed, "2026-03-01"], ...unplaced]);
    assert.deepEqual(await listed(day("2027-08-01")), unplaced);
    refusedWith(
      await act(w, moneyOf, {
        entity: city,
        period: label,
        kinds: null,
        phases: null,
        withdrawn: false,
        after: null,
        limit: 10,
      }),
      "period_malformed",
    );
    value(await act(w, setTeamFiscalYear, { fiscalYear: { start: "01-01", namedBy: "start" } }, w.ctx.admin));
    assert.deepEqual(await listed(day("2027-08-01")), []);
    const rendered = value(factsListed(w.money, w.ctx.ann, null, 10)).items;
    assert.deepEqual(
      new Map(rendered.map((item) => [item.id, item.period.period?.value])).get(one as never),
      "2026-01-01/2026-12-31",
    );

    // A body's year is found by its names, so one added places its facts, and what turns on them has moved.
    const named = await entity(w, "body", "The Port");
    await fact(w, doc, { payer: party(named), period: { period: null, fiscal: { label: "FY2026", body: named } } });
    const moved = () => moneyMoved(w.money, () => w.ctx.scheduler);
    const before = moved();
    assert.equal(moved(), before);
    await wrote(w, addAlias, { entity: named, alias: "Port of Harbor" });
    assert.notEqual(moved(), before);
  },
});
