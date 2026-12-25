// What an obligation newly cites is asked of the record: the document's release for use, and whether it holds the
// passage; and what is held already is read and revised whatever becomes of its document.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptObligationsProposal,
  declareObligation,
  openObligationsProposals,
  proposeToObligations,
  readObligation,
  reviseObligation,
} from "../../contract.ts";
import {
  act,
  captured,
  day,
  declared,
  entity,
  fields,
  looked,
  norm,
  OUTSIDE,
  page,
  refusedWith,
  requestId,
  STATUS,
  UNCHECKED,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const CLAUSE = "§ 12(1)";

/** An obligation's fields with a citation of the document in each place that takes one. */
const PLACES: Readonly<Record<string, (document: string) => Record<string, unknown>>> = {
  "a recommendation's report": (d) => ({ source: { kind: "recommendation", cites: page(d), by: null } }),
  "practice's passage": (d) => ({ source: { kind: "practice", statement: "it replies", cites: [page(d)] } }),
  "a commitment's date": (d) => ({ due: { basis: "commitment", date: day("2026-04-01"), cites: page(d) } }),
  "the day an order states": (d) => ({
    due: { basis: "rule", statedBy: "law", norm: null, date: day("2026-04-01"), cites: page(d) },
  }),
  "an exception": (d) => ({ exceptions: [{ words: "in a storm", cites: page(d) }] }),
  "a reported status": (d) => ({ reported: [{ status: STATUS, cites: page(d) }] }),
};

async function start(w: World) {
  return { clerk: await entity(w), n: await norm(w) };
}

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
  "a declaration citing a document not released for use is refused, naming it, wherever it cites it": async (s) => {
    const w = await world(s);
    const { clerk, n } = await start(w);
    const waiting = captured(w);
    w.fakes.notInUse.add(waiting);
    const declare = (over: Record<string, unknown>) =>
      act(w, declareObligation, { fields: fields(clerk, n, over), clause: CLAUSE });
    for (const [place, over] of Object.entries({
      ...PLACES,
      "a matter": (d: string) => ({ matter: { document: d } }),
    })) {
      const refused = await declare(over(waiting));
      assert.deepEqual(
        refused,
        { ok: false, code: "document_not_in_use", items: [waiting], heldFor: "no_verdict" },
        place,
      );
    }
    w.fakes.notInUse.clear();
    for (const over of Object.values(PLACES)) value(await declare(over(waiting)));
    value(await declare({ matter: { document: waiting } }));
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until the record can say whether documents are released, or judge a passage, a new citation is refused": async (
    s,
  ) => {
    const { clerk, n } = await start(await world(s));
    const w = await world(s, { useReader: false });
    const cite = fields(clerk, n, PLACES["an exception"]?.(captured(w)));
    refusedWith(await act(w, declareObligation, { fields: cite, clause: CLAUSE }), "document_not_in_use");
    // What cites nothing captured of its own is held all the same.
    value(await act(w, declareObligation, { fields: fields(clerk, n), clause: CLAUSE }));
    const unread = await world(s, { passageReader: false });
    refusedWith(await act(unread, declareObligation, { fields: cite, clause: CLAUSE }), "passages_unreadable");
    const plain = await declared(unread, fields(clerk, n));
    refusedWith(
      await act(unread, reviseObligation, {
        obligation: plain,
        changes: { exceptions: cite.exceptions },
        reason: "it is held",
      }),
      "passages_unreadable",
    );
    // A proposal held while passages could be judged is judged again when it is taken up.
    const proposal = { fields: fields(clerk, n), clause: CLAUSE, why: "it says so", from: page(captured(w)) };
    const sent = { request: requestId(1), proposal };
    refusedWith(await act(unread, proposeToObligations, sent, unread.ctx.assistant), "passages_unreadable");
    const read = await world(s);
    const { proposal: id } = value(await act(read, proposeToObligations, sent, read.ctx.assistant));
    const again = await world(s, { passageReader: false });
    refusedWith(
      await act(again, acceptObligationsProposal, { proposal: id, taken: { uptake: "as_proposed" } }),
      "passages_unreadable",
    );
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a passage its document does not hold is refused, and one the record cannot place is admitted and said to be so":
    async (s) => {
      const w = await world(s);
      const { clerk, n } = await start(w);
      const report = captured(w);
      const cite = fields(clerk, n, PLACES["an exception"]?.(report));
      w.fakes.holds.set(report, false);
      assert.deepEqual(await act(w, declareObligation, { fields: cite, clause: CLAUSE }), {
        ok: false,
        code: "passage_unknown",
        items: [report],
        outside: OUTSIDE,
      });
      w.fakes.holds.set(report, null);
      const id = await declared(w, cite);
      const unsettled = [{ passage: page(report), ...UNCHECKED }];
      const versions = async () =>
        (await looked(w, readObligation, { obligation: id, at: "2026-03-01" })).versions.map(
          (one) => one.passagesUndetermined,
        );
      assert.deepEqual(await versions(), [unsettled]);
      // A revision that keeps the passage keeps what was said of it, and one that drops it says nothing.
      await wrote(w, reviseObligation, { obligation: id, changes: { obligee: clerk }, reason: "it is owed" });
      await wrote(w, reviseObligation, { obligation: id, changes: { exceptions: [] }, reason: "none is held" });
      assert.deepEqual(await versions(), [unsettled, unsettled, []]);
      // Told apart from a passage the record placed.
      w.fakes.holds.clear();
      const placed = await declared(w, cite);
      assert.deepEqual(
        (await looked(w, readObligation, { obligation: placed, at: "2026-03-01" })).versions[0]?.passagesUndetermined,
        [],
      );
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "what was cited before its release was withdrawn is read and kept by a revision; a new citation of it is refused":
    async (s) => {
      const w = await world(s);
      const { clerk, n } = await start(w);
      const report = captured(w);
      const id = await declared(
        w,
        fields(clerk, n, { ...PLACES["an exception"]?.(report), matter: { document: report } }),
      );
      w.fakes.notInUse.add(report);
      const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
      assert.deepEqual(read.fields.matter, { document: report });
      const revise = (changes: unknown) => act(w, reviseObligation, { obligation: id, changes, reason: "read again" });
      assert.equal(value(await revise({ obligee: clerk })).written.version, 2);
      const exceptions = (n: number) => ({ exceptions: [{ words: "in a storm", cites: page(report, n) }] });
      refusedWith(await revise(exceptions(4)), "document_not_in_use");
      assert.equal(value(await revise(exceptions(0))).written.version, 3);
    },

  // canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
  "an answer quoted and a due date's rule that the places no longer list are kept by a revision; a new one is refused":
    async (s) => {
      const w = await world(s);
      const { clerk, n } = await start(w);
      const report = captured(w);
      const quote = (at: number) => ({ status: STATUS, cites: page(report, at) });
      const id = await declared(w, fields(clerk, n, { reported: [quote(0), quote(1)] }));
      const { vocabulary, deadlines, ...view } = w.fakes.jurisdiction.view;
      assert.ok(vocabulary !== undefined && deadlines !== undefined);
      w.fakes.jurisdiction = { ...w.fakes.jurisdiction, view };
      const revise = (changes: unknown) => act(w, reviseObligation, { obligation: id, changes, reason: "read again" });
      refusedWith(await revise({ reported: [quote(0), quote(2)] }), "status_unknown", "the same status, quoted anew");
      refusedWith(await revise({ due: { basis: "rule", rule: "another", office: null } }), "rule_unknown");
      assert.equal(value(await revise({ reported: [quote(1)] })).written.version, 2);
      assert.equal(value(await revise({ obligee: clerk })).written.version, 3);
      refusedWith(await revise({ reported: [quote(0), quote(1)] }), "status_unknown", "one taken back already");
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
  "a proposal is refused where it is read from or cites a document not released, and asked again when it is taken up":
    async (s) => {
      const w = await world(s);
      const { clerk, n } = await start(w);
      const charter = captured(w);
      const cited = captured(w);
      const proposal = { fields: fields(clerk, n, PLACES["an exception"]?.(cited)), clause: CLAUSE, why: "it says so" };
      const propose = () =>
        act(
          w,
          proposeToObligations,
          { request: requestId(1), proposal: { ...proposal, from: page(charter) } },
          w.ctx.assistant,
        );
      for (const document of [charter, cited]) {
        w.fakes.notInUse.add(document);
        refusedWith(await propose(), "document_not_in_use");
        w.fakes.notInUse.clear();
        w.fakes.holds.set(document, false);
        refusedWith(await propose(), "passage_unknown");
        w.fakes.holds.clear();
      }
      const { proposal: id } = value(await propose());
      const accept = () => act(w, acceptObligationsProposal, { proposal: id, taken: { uptake: "as_proposed" } });
      for (const document of [charter, cited]) {
        w.fakes.notInUse.add(document);
        refusedWith(await accept(), "document_not_in_use");
        // Held already, it is still read as open.
        const open = await looked(w, openObligationsProposals, { request: null, after: null, limit: 10 });
        assert.deepEqual(
          open.items.map((one) => one.id),
          [id],
        );
        w.fakes.notInUse.clear();
      }
      w.fakes.holds.set(cited, null);
      const made = value(await accept()).written.obligation;
      const read = await looked(w, readObligation, { obligation: made, at: "2026-03-01" });
      assert.deepEqual(
        read.versions[0]?.passagesUndetermined.map((one) => one.passage),
        [page(cited)],
      );
    },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a passage a proposal cites or was read from that the record cannot place is said on it, and on what it is taken up as":
    async (s) => {
      const w = await world(s);
      const { clerk, n } = await start(w);
      const [charter, cited] = [captured(w), captured(w)];
      const propose = async () =>
        value(
          await act(
            w,
            proposeToObligations,
            {
              request: requestId(1),
              proposal: {
                fields: fields(clerk, n, PLACES["an exception"]?.(cited)),
                clause: CLAUSE,
                why: "it says so",
                from: page(charter),
              },
            },
            w.ctx.assistant,
          ),
        ).proposal;
      const passages = (given: readonly { readonly passage: unknown }[] | undefined) =>
        given?.map((one) => one.passage);
      const placed = await propose();
      for (const document of [charter, cited]) w.fakes.holds.set(document, null);
      const unplaced = await propose();
      const open = await looked(w, openObligationsProposals, { request: null, after: null, limit: 10 });
      assert.deepEqual(
        open.items.map((one) => [one.id, passages(one.passagesUndetermined)]),
        [
          [placed, []],
          [unplaced, [page(cited), page(charter)]],
        ],
      );
      const { obligation } = await wrote(w, acceptObligationsProposal, {
        proposal: unplaced,
        taken: { uptake: "as_proposed" },
      });
      const { versions } = await looked(w, readObligation, { obligation, at: "2026-03-01" });
      assert.deepEqual(passages(versions[0]?.passagesUndetermined), [page(cited), page(charter)]);
    },
});
