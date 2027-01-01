// Whether the words cited for a figure have its amount and its period: asked once as it is recorded or taken up, kept with
// it, and told by every read of it, whatever becomes of its grade or of whom its words are kept from.
import assert from "node:assert/strict";
import { fire } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  attestFigure,
  type FigureInText,
  factLabelsOf,
  type MoneyFactId,
  proposeToMoney,
  readFact,
  registerFigureReader,
} from "../../contract.ts";
import {
  day,
  document,
  expungeDocument,
  fact,
  hex,
  looked,
  onPage,
  value,
  valueOf,
  type World,
  world,
  wrote,
} from "./support.ts";

const LACKS_AMOUNT: FigureInText = { amount: false, period: true };
const UNTOLD: FigureInText = { amount: null, period: null };

/** A team whose composition root gives a reader that answers the same of every figure, with what it was asked. */
async function reading(s: DurableObjectState, found: FigureInText) {
  const asked: unknown[] = [];
  const w = await world(s, {
    before: (money) =>
      value(
        registerFigureReader(money, async (_ctx, passage, { figure, period }) => {
          asked.push([passage, valueOf(figure), period.period?.value]);
          return found;
        }),
      ),
  });
  return { w, asked };
}
/** What is told of a fact by each read that tells it: itself, its short name and its figure's one state. */
async function toldOf(w: World, id: MoneyFactId, ctx = w.ctx.ann) {
  const read = await looked(w, readFact, { fact: id }, ctx);
  const [named] = await looked(w, factLabelsOf, { ids: [id] }, ctx);
  return [read.fact.inText, named?.label?.inText, read.states.states[0]?.inText];
}
/** The facts as they are held, behind money's back. */
const heldFacts = (s: DurableObjectState): string => {
  const [table] = s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%money%\\_fact' ESCAPE '\\'")
    .toArray();
  return String(table?.name);
};

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
  "what the words cited for a figure have is asked once, and told by every read, attested or kept inside the team":
    async (s) => {
      const { w, asked } = await reading(s, LACKS_AMOUNT);
      const doc = document(w);
      const id = await fact(w, doc);
      assert.deepEqual(asked, [[onPage(doc), "1000.00", "2026-03-01"]]);
      assert.deepEqual(await toldOf(w, id), [LACKS_AMOUNT, LACKS_AMOUNT, LACKS_AMOUNT]);
      const { grade } = await wrote(w, attestFigure, { fact: id }, w.ctx.bo);
      assert.deepEqual(grade.reading, { scale: "capture", letter: "B" }, "how it was taken in is another matter");
      w.keptPlaces.set(doc, () => true);
      const { assistant } = w.ctx;
      assert.equal((await looked(w, readFact, { fact: id }, assistant)).fact.membersOnly, true);
      assert.deepEqual(await toldOf(w, id, assistant), [LACKS_AMOUNT, LACKS_AMOUNT, LACKS_AMOUNT]);
      assert.equal(asked.length, 1);
    },

  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a figure taken up from a proposal is asked of its passage, and one that cites none is told nothing of it": async (
    s,
  ) => {
    const { w, asked } = await reading(s, LACKS_AMOUNT);
    const doc = document(w);
    const axes = { kind: "payment", phase: "actual", stage: "paid", basis: "cash", period: day("2026-03-01") };
    const standing = { standing: "undetermined", why: "not_read" };
    const proposal = { fact: { figure: "$71", ...axes, standing, passage: onPage(doc, 7) } };
    const open = await looked(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant);
    assert.equal(asked.length, 0, "one still open isn't asked");
    const taking = { proposal: open.proposal, taken: { uptake: "as_proposed" }, reason: "The page says so." };
    const { made } = await wrote(w, acceptMoneyProposal, taking);
    assert.ok(made !== null);
    assert.deepEqual(asked, [[onPage(doc, 7), "71", "2026-03-01"]]);
    assert.deepEqual((await looked(w, readFact, { fact: made })).fact.inText, LACKS_AMOUNT);

    const resting = await fact(w, doc, { source: { fact: made } });
    const [table, binding] = [hex("a"), hex("b")];
    w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all" });
    const ofTable = { source: { tableRow: { table, row: "2", binding } }, method: "table_binding" };
    for (const id of [resting, await fact(w, "", ofTable)])
      assert.equal("inText" in (await looked(w, readFact, { fact: id })).fact, false, id);
    assert.equal(asked.length, 1);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "of a figure recorded before it was asked it can't be told, and nothing of it stays of a document expunged": async (
    s,
  ) => {
    const { w } = await reading(s, LACKS_AMOUNT);
    const [before, gone] = [document(w), document(w)];
    const [old, lost] = [await fact(w, before), await fact(w, gone)];
    const db = s.storage.sql;
    const table = heldFacts(s);
    db.exec(`UPDATE "${table}" SET in_text = NULL WHERE id = ?`, old);
    assert.deepEqual(await toldOf(w, old), [UNTOLD, UNTOLD, UNTOLD]);
    const keptOf = () => db.exec(`SELECT in_text FROM "${table}" WHERE id = ?`, lost).one().in_text;
    assert.equal(keptOf(), JSON.stringify(LACKS_AMOUNT));
    await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
    await fire(w.scheduler);
    assert.equal(keptOf(), null);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "until something reads the texts, it can't be told of any figure": async (s) => {
    const w = await world(s);
    assert.deepEqual(await toldOf(w, await fact(w, document(w))), [UNTOLD, UNTOLD, UNTOLD]);
  },
});
