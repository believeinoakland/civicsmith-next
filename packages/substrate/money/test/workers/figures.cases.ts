// How settled a fact's source says its figure is, what members say of facts that may state one figure, and the order of a
// figure's states.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  type FactStanding,
  factLabelsOf,
  moneyMoved,
  moneyOf,
  openMoneyProposals,
  proposeToMoney,
  readFact,
  recordFact,
  sayWhetherSame,
  stateStanding,
  statesOf,
  withdrawFact,
  writeFactsFromTable,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  fact,
  factArgs,
  hex,
  inquiry,
  looked,
  onPage,
  party,
  refusedWith,
  supplier,
  type World,
  whole,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const undetermined = (why: "not_stated" | "not_read" | "row_says_other"): FactStanding => ({
  standing: "undetermined",
  why,
});

/** A member's word on facts, with a reason. */
const say = (w: World, same: boolean, ...facts: readonly string[]) =>
  act(w, sayWhetherSame, { facts, same, reason: "Both name the March invoice." });
const said = (w: World, same: boolean, ...facts: readonly string[]) =>
  wrote(w, sayWhetherSame, { facts, same, reason: "Both name the March invoice." });

/** What is told of facts: the states of each one's figure, the facts said to be another, and those that may be one. */
function told(w: World, facts: readonly string[], ctx = w.ctx.ann) {
  const { held, unsaid, unseen } = statesOf(w.money, ctx, facts as readonly Id<string>[]);
  return {
    states: held.map((one) => (one === null ? null : one.states.map((state) => state.fact).sort())),
    others: held.map((one) => one?.others ?? null),
    unsaid: unsaid.map((group) => [...group]),
    unseen,
  };
}

/** A document that states the day it was issued on. */
async function issued(w: World, day: string | null, restricted = false): Promise<string> {
  const doc = document(w, restricted);
  if (day !== null)
    await wrote(w, recordDatedFacts, {
      document: doc,
      requestedBy: inquiry(w, true, [doc]),
      facts: [{ passage: onPage(doc), kind: "issued", value: day, method: "a member's reading", grade: "B" }],
    });
  return doc;
}

const sorted = (...ids: readonly string[]) => [...ids].sort();

export const Cases = casesObject({
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a fact's standing is its source's words with their passage, or undetermined with why, in every act and read; the latest said holds, to whoever sees its passage":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const letter = document(w, true);
      const read = async (id: string, ctx = w.ctx.ann) => (await looked(w, readFact, { fact: id }, ctx)).fact.standing;
      const stated = { standing: "preliminary", words: "unaudited", passage: onPage(doc, 2) } as const;
      const given = await fact(w, doc, { standing: stated });
      const looksFor = await fact(w, doc, { standing: { standing: "undetermined" } });
      const none = await fact(w, doc);
      assert.deepEqual(
        [await read(given), await read(looksFor), await read(none)],
        [stated, undetermined("not_stated"), undetermined("not_read")],
      );
      const labels = await looked(w, factLabelsOf, { ids: [given, none] });
      assert.deepEqual(
        labels.map((one) => one.label?.standing),
        ["preliminary", "undetermined"],
      );

      const field = (code: string) => [{ name: "field", code }];
      for (const [standing, code, facts] of [
        [{ standing: "wrong", words: "x", passage: onPage(doc) }, "vocabulary_unknown", field("standing")],
        [{ standing: "final", words: " ", passage: onPage(doc) }, "text_malformed", field("standing_words")],
        [{ standing: "final", words: "audited" }, "arguments_malformed", field("standing_passage")],
        [{ standing: "undetermined", words: "audited" }, "arguments_malformed", field("standing")],
        [
          { standing: "final", words: "Call 510-555-0123", passage: onPage(doc) },
          "phone_in_text",
          field("standing_words"),
        ],
        [
          { standing: "final", words: "audited", passage: onPage("DOC-2026-9999") },
          "passage_unknown",
          field("standing_passage"),
        ],
      ] as const) {
        const refusal = { ok: false, code, facts };
        assert.deepEqual(await act(w, recordFact, factArgs(doc, { standing })), refusal);
        assert.deepEqual(await act(w, stateStanding, { fact: none, standing }), refusal);
      }

      const later = { standing: "final", words: "as audited", passage: onPage(letter) } as const;
      assert.deepEqual(await wrote(w, stateStanding, { fact: given, standing: later }), {
        fact: given,
        standing: later,
      });
      assert.deepEqual([await read(given), await read(given, w.ctx.bo)], [later, stated]);
      const standings = async (ctx = w.ctx.ann) => (await looked(w, readFact, { fact: given }, ctx)).standings;
      assert.deepEqual(
        [(await standings()).map((one) => [one.standing, one.by]), await standings(w.ctx.bo)],
        [[[later, "ann"]], []],
      );

      // A row's own cell, else what its table says of its data as a whole, read as it stands now.
      await supplier(w, await entity(w, "institution", "Harbor Finance"), "V-100");
      const [table, binding] = [hex("a"), hex("b")];
      const bound = { by: "ann", seenBy: "all", passage: whole(doc) } as const;
      w.bindings.set(`${table}:${binding}`, bound);
      const fields = {
        amount: "$10.00",
        kind: "payment",
        phase: "actual",
        stage: "paid",
        basis: "cash",
        period: "2026-03-01",
        payer: "V-100",
        payerSpace: "vendor",
        payee: "V-100",
        payeeSpace: "vendor",
      };
      const cells = [undefined, " Final ", "", "as filed"];
      const rows = cells.map((standing, at) => ({
        row: String(at),
        fields: standing === undefined ? fields : { ...fields, standing },
      }));
      const written = await wrote(w, writeFactsFromTable, { table, binding, rows });
      const ids = written.map((one) => ("written" in one ? one.written : assert.fail("the row was written")));
      const ofRows = () => Promise.all(ids.map((id) => read(id)));
      const own = [
        { standing: "final", words: "Final", passage: null },
        undetermined("not_stated"),
        undetermined("row_says_other"),
      ];
      assert.deepEqual(await ofRows(), [undetermined("not_read"), ...own]);
      w.bindings.set(`${table}:${binding}`, { ...bound, standing: stated });
      assert.deepEqual(await ofRows(), [stated, ...own]);

      // What the assistant proposes carries it, and is held with it once taken up.
      const { period, figure, kind, phase, stage, basis } = factArgs(doc);
      const proposed = { figure, kind, phase, stage, basis, period, standing: stated, passage: onPage(doc) };
      const unread = { ...proposed, standing: { ...stated, passage: onPage("DOC-2026-9999") } };
      assert.deepEqual(await act(w, proposeToMoney, { request: null, proposal: { fact: unread } }, w.ctx.assistant), {
        ok: false,
        code: "passage_unknown",
        facts: field("standing_passage"),
      });
      const { proposal } = await looked(
        w,
        proposeToMoney,
        { request: null, proposal: { fact: proposed } },
        w.ctx.assistant,
      );
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      w.keptPlaces.set(doc, () => true);
      const [open] = (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9 }, w.ctx.assistant))
        .items;
      const words = { words: null, passage: null, membersOnly: true };
      assert.deepEqual(open?.proposal, {
        fact: { ...proposed, figure: "USD 1000.00", standing: { ...stated, ...words }, membersOnly: true },
      });
      w.keptPlaces.delete(doc);
      const taken = { uptake: "as_proposed" };
      const { made } = await wrote(w, acceptMoneyProposal, { proposal, taken, reason: "It is so." });
      assert.deepEqual(await read(made ?? ""), stated);

      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const byAssistant = () => Promise.all([given, ids[0], ids[1]].map((id) => read(id ?? "", w.ctx.assistant)));
      const [asHeld, ofRow] = [await byAssistant(), own[0]];
      assert.deepEqual(asHeld, [await read(given), stated, ofRow]);
      w.keptPlaces.set(doc, (place) => place.kind !== "pdf-page" || place.page === 2);
      const without = { standing: "preliminary", words: null, passage: null, membersOnly: true };
      assert.deepEqual((await byAssistant()).slice(1), [without, { ...without, standing: "final" }]);
      assert.deepEqual([await read(ids[0] ?? ""), await read(ids[1] ?? "")], [stated, ofRow]);
    },

  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "two facts are one figure or two as a member said last, through a third too, and else may be one payment where nothing tells them apart":
    async (s) => {
      const w = await world(s);
      const acme = await entity(w, "institution", "Acme Paving");
      const docs = [document(w), document(w), document(w)];
      const paid = (more: Record<string, unknown> = {}) => ({ payee: { stated: true, asWritten: "Acme" }, ...more });
      const [a, b, c] = [
        await fact(w, docs[0] ?? "", paid()),
        await fact(w, docs[1] ?? "", { payee: party(acme), figure: "$1,050.00", basis: "undetermined" }),
        await fact(w, docs[2] ?? "", paid({ payee: { stated: true, asWritten: "ACME." } })),
      ];
      const all = sorted(a, b, c);
      const alone = [[a], [b], [c]];
      assert.deepEqual(told(w, [a, b, c]), { states: alone, others: [[], [], []], unsaid: [all], unseen: false });
      const read = await looked(w, readFact, { fact: a });
      assert.deepEqual(read.mayBeOne, { facts: sorted(b, c), more: false });

      // What the sources state tells two apart: another row of one document, other words, another period, another payee.
      const far = [
        await fact(w, docs[0] ?? "", paid()),
        await fact(w, docs[1] ?? "", paid({ payee: { stated: true, asWritten: "Harbor Salt" } })),
      ];
      for (const other of far) assert.deepEqual(told(w, [a, other]).unsaid, []);
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const beside = async () => (await looked(w, readFact, { fact: a }, w.ctx.assistant)).mayBeOne.facts;
      assert.deepEqual(await beside(), sorted(b, c));
      w.keptPlaces.set(docs[0] ?? "", () => true);
      assert.deepEqual(await beside(), sorted(b, c, far[1] ?? ""), "no other words tell what a kept fact's are");
      w.keptPlaces.clear();
      const label = (year: number) => ({ period: null, fiscal: { label: `FY${year}`, body: null } });
      const unlike = await fact(w, docs[1] ?? "", { kind: "transfer", payee: party(acme), period: label(2026) });
      const vendor = await fact(w, docs[2] ?? "", { payee: party(await entity(w, "institution", "Salt Co")) });
      const refusal = async (...facts: readonly string[]) => {
        const answer = await say(w, true, ...facts);
        assert.equal(answer.ok, false);
        return answer.ok ? null : [answer.code, answer.items, answer.facts?.map((one) => one.code)];
      };
      assert.deepEqual(await refusal(a, unlike), ["not_one_figure", [a, unlike], ["kind", "period"]]);

      const moved = () => moneyMoved(w.money, () => w.ctx.scheduler);
      const before = moved();
      await said(w, true, a, b);
      assert.notEqual(moved(), before);
      assert.deepEqual(told(w, [a, b, c]), {
        states: [sorted(a, b), sorted(a, b), [c]],
        others: [[], [], []],
        unsaid: [all],
        unseen: false,
      });
      refusedWith(await say(w, true, b, a), "same_standing");
      // It names a payee, and what is one with it does so too.
      assert.deepEqual(await refusal(a, vendor), ["not_one_figure", [b, vendor], ["payee"]]);

      await said(w, true, b, c);
      assert.deepEqual(told(w, [a, c]), { states: [all, all], others: [[], []], unsaid: [], unseen: false });
      // The third stays with the one that it was last said to be one with.
      await said(w, false, a, b);
      assert.deepEqual(told(w, [a, b, c]), {
        states: [[a], sorted(b, c), sorted(b, c)],
        others: [sorted(b, c), [a], [a]],
        unsaid: [],
        unseen: false,
      });
      refusedWith(await say(w, false, a, c), "same_standing");
      // Of three that one act made one, two parted leave open which of them the third goes with.
      const [d, e, f] = [
        await fact(w, docs[0] ?? "", { figure: "$7" }),
        await fact(w, docs[1] ?? "", { figure: "$7" }),
        await fact(w, docs[2] ?? "", { figure: "$8" }),
      ];
      const three = sorted(d, e, f);
      await said(w, true, d, e, f);
      await said(w, false, d, e);
      assert.deepEqual(told(w, [d, e, f]), {
        states: [[d], [e], [f]],
        others: [[e], [d], []],
        unsaid: [three],
        unseen: false,
      });
      // One withdrawn is no state, and those it linked stay linked.
      await said(w, true, d, e);
      await wrote(w, withdrawFact, { fact: e, reason: "Read wrongly." });
      assert.deepEqual(told(w, [d, e, f]), {
        states: [sorted(d, f), sorted(d, f), sorted(d, f)],
        others: [[], [], []],
        unsaid: [],
        unseen: false,
      });
      refusedWith(await say(w, true, d, e), "fact_withdrawn");
      // Nor does what it stated keep apart those it linked, once another is one with them.
      const settled = (basis: string) => fact(w, document(w), { figure: "$9", basis });
      const [g, h, i, j] = [
        await settled("undetermined"),
        await settled("undetermined"),
        await settled("cash"),
        await settled("accrual"),
      ];
      await said(w, true, g, i);
      await said(w, true, i, h);
      await wrote(w, withdrawFact, { fact: i, reason: "Read wrongly." });
      await said(w, true, h, j);
      assert.deepEqual(told(w, [g]).states, [sorted(g, h, j)]);
      refusedWith(await say(w, true, d, d), "arguments_malformed");
      assert.equal((await looked(w, readFact, { fact: d })).states.said.length, 3);
    },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a figure's states stand by their documents' own dates, the later first; to a reader who can't see one, an act that names it was never made":
    async (s) => {
      const w = await world(s);
      const city = await entity(w, "body", "Town of Harbor");
      const from = (doc: string, more: Record<string, unknown> = {}) => fact(w, doc, { payer: party(city), ...more });
      const late = await from(await issued(w, "2026-09-01"));
      const undated = await from(await issued(w, null));
      const early = await from(await issued(w, "2026-04-01"));
      const month = { period: { value: "2026-02", precision: "edtf", zone: ZONE }, fiscal: null };
      const before = await from(document(w), { period: month });
      await said(w, true, late, undated, early);
      const { held } = statesOf(w.money, w.ctx.bo, [early]);
      assert.deepEqual(
        held[0]?.states.map(({ fact: id, place, laterThan }) => [id, place, laterThan]),
        [
          [late, 2, [early]],
          [early, 1, []],
          [undated, null, []],
        ],
      );
      const list = async (ctx = w.ctx.bo, after: string | null = null) =>
        looked(
          w,
          moneyOf,
          { entity: city, period: null, kinds: null, phases: null, withdrawn: false, after, limit: 2 },
          ctx,
        );
      const first = await list();
      const second = await list(w.ctx.bo, first.next);
      assert.deepEqual(
        [...first.items, ...second.items].map((one) => [one.id, one.otherStates]),
        [
          [before, []],
          [late, [early, undated]],
          [early, [late, undated]],
          [undated, [late, early]],
        ],
      );
      assert.equal(second.next, null);

      const hidden = await from(await issued(w, "2026-10-01", true));
      await said(w, true, late, hidden);
      const facts = [late, hidden] as const;
      assert.deepEqual(told(w, facts).states, [
        sorted(late, undated, early, hidden),
        sorted(late, undated, early, hidden),
      ]);
      assert.deepEqual(told(w, facts, w.ctx.bo).states, [sorted(late, undated, early), null]);
      assert.deepEqual([told(w, [early]).unseen, told(w, [early], w.ctx.bo).unseen], [false, true]);
      const shown = await looked(w, readFact, { fact: late }, w.ctx.bo);
      assert.equal(JSON.stringify(shown).includes(hidden), false);
      assert.equal(shown.states.said.length, 1);
      refusedWith(await act(w, sayWhetherSame, { facts, same: false, reason: "x" }, w.ctx.bo), "fact_unknown");

      // A state withdrawn between two pages takes none of the rest of its figure with it.
      const { next } = await list();
      await wrote(w, withdrawFact, { fact: late, reason: "Read wrongly." });
      const rest = await list(w.ctx.bo, next);
      assert.deepEqual([rest.items.map((one) => one.id).sort(), rest.next], [sorted(early, undated), null]);
    },
});
