// What becomes of a proposal once a document that it rests on is expunged, or stays while its file gives way.
import assert from "node:assert/strict";
import { type CalculationId, createCalculation } from "@civicsmith/substrate-analysis";
import { freezeSet } from "@civicsmith/substrate-datasets";
import { addParticipant } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptAnalysisProposal,
  openAnalysisProposals,
  proposeToAnalysis,
  setAsideAnalysisProposal,
} from "../../contract.ts";
import {
  act,
  attested,
  capture,
  captured,
  column,
  counting,
  entity,
  event,
  expungeDocument,
  fireOnce,
  givesWay,
  later,
  looked,
  page,
  payment,
  refusedWith,
  requestId,
  rowsOf,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./world.ts";

const CSV = "office,closed\r\nClerk,yes\r\nPorts,no\r\n";
const COLUMNS = [column("office"), column("closed")];

const documentOf = (w: World, address: string) => w.fakes.captures.get(address)?.document as string;

const propose = async (w: World, proposal: unknown): Promise<string> =>
  value(await act(w, proposeToAnalysis, { request: null, proposal }, w.ctx.assistant)).proposal;

const open = async (w: World): Promise<readonly string[]> =>
  (await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10 })).items.map(({ id }) => id);

const expunged = async (w: World, document: string): Promise<void> => {
  await expungeDocument(w, document, { ground: "unlawful_to_hold" });
  later(w, 1);
  assert.deepEqual((await fireOnce(w)).threw, []);
};

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a proposal goes with the document behind whatever it names, and of one decided only what was proposed goes": async (
    s,
  ) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const csv = value(await table(w, CSV, COLUMNS)).written;
    const typed = { types: { table: csv.key, columns: [column("office"), column("closed", "boolean")] } };
    const [waiting, taken, aside] = [await propose(w, typed), await propose(w, typed), await propose(w, typed)];
    const { made } = await wrote(w, acceptAnalysisProposal, {
      ...{ proposal: taken, taken: { uptake: "as_proposed" }, reason: "They are yes or no." },
    });
    value(await act(w, setAsideAnalysisProposal, { proposal: aside, reason: "Not needed." }));

    // A money fact, a calculation over one, and a set of a thing that no document is named with.
    const letter = captured(w);
    const paid = await payment(w, await entity(w), await entity(w), "$10.00", false, {
      source: { passage: page(letter) },
    });
    const { recipe: asked } = counting({ moneyFacts: [paid] });
    const counted = { ...asked, threshold: null, methodNote: null, evidenceOf: [], focus: null };
    const { id } = await wrote(w, createCalculation, counted);
    const over = counting({ calculation: id as CalculationId });
    const inputs = [{ name: "n", kind: "figure" }];
    const steps = [{ as: "t", op: "difference", a: "n", b: "n" }];
    const less = { recipe: { ...over.recipe, kind: "difference", recipe: { ...over.recipe.recipe, inputs, steps } } };
    const [ofFact, ofSum] = [await propose(w, counting({ moneyFacts: [paid] })), await propose(w, less)];
    const one = await event(w, "waiver", "2026-02-10");
    const stated = await attested(w, one.id, "2026-02-10");
    const taking = { event: one.id, entity: await entity(w), role: "subject", vote: null };
    const { id: part } = await wrote(w, addParticipant, { ...taking, attestation: stated.attestation });
    const { key: set } = await wrote(w, freezeSet, { query: "requests", ids: [part], focus: null });
    const ofSet = await propose(w, counting({ set }));
    assert.deepEqual(await open(w), [waiting, ofFact, ofSum, ofSet]);

    await expunged(w, stated.document);
    assert.deepEqual(await open(w), [waiting, ofFact, ofSum]);
    await expunged(w, letter);
    assert.deepEqual(await open(w), [waiting]);
    await expunged(w, csv.capture === null ? "" : documentOf(w, csv.capture));
    assert.deepEqual(await open(w), []);
    const beyond = { request: null, after: taken, limit: 10 };
    refusedWith(await act(w, openAnalysisProposals, beyond), "position_malformed");
    const rows = rowsOf(s, "proposal");
    assert.deepEqual(
      rows.map((row) => [row.id, row.taken_reason, row.set_aside === null || JSON.parse(String(row.set_aside)).reason]),
      [
        [taken, "They are yes or no.", true],
        [aside, null, null],
      ],
    );
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    const apart = await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10, aside: true });
    assert.deepEqual(apart.items, []);
    const again = { proposal: aside, taken: { uptake: "as_proposed" }, reason: "It is so." };
    refusedWith(await act(w, acceptAnalysisProposal, again), "proposal_unknown");
    const held = JSON.stringify(["proposal", "behind", "held_json"].map((name) => rowsOf(s, name)));
    for (const key of [csv.key, made as string]) assert.ok(!held.includes(key), "no key of an expunged table stays");
    assert.deepEqual([rowsOf(s, "gone_document"), rowsOf(s, "gave_way")], [[], []]);

    // The same bytes captured again bring back the table, and nothing that was proposed of it.
    assert.equal(value(await table(w, CSV, COLUMNS)).written.key, csv.key);
    assert.deepEqual(await open(w), []);
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a table proposed from a file that gave way is told to nobody from then on, goes once no hold keeps it, and one of the copy stands":
    async (s) => {
      const w = await world(s);
      w.suggesting.add("ann");
      const file = capture(w, CSV);
      const document = documentOf(w, file);
      const structure = (of: string) => ({
        structure: { capture: of, extent: { whole: "file" }, header: ["office", "closed"] },
      });
      const old = await propose(w, structure(file));
      assert.deepEqual(await open(w), [old]);
      later(w, 1);
      const other = captured(w);
      await expungeDocument(w, other, { ground: "confidential" });
      const copy = await givesWay(w, document, other, "office,closed\r\nClerk,yes\r\n");
      assert.deepEqual(await open(w), []);
      w.litigation.stands = true;
      later(w, 1);
      assert.deepEqual((await fireOnce(w)).threw, []);
      assert.deepEqual([rowsOf(s, "proposal").length, rowsOf(s, "gave_way").length], [1, 1]);
      const anew = await propose(w, structure(copy));
      w.litigation.stands = false;
      later(w, 24 * 60);
      assert.deepEqual((await fireOnce(w)).threw, []);
      assert.deepEqual([rowsOf(s, "proposal").map(({ id }) => id), rowsOf(s, "gave_way")], [[anew], []]);
      assert.deepEqual(await open(w), [anew]);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a figure of a letter that a member put in the place of what was proposed goes with the letter's file, and one of the copy stays":
    async (s) => {
      const w = await world(s);
      w.suggesting.add("ann");
      const { key } = value(await table(w, CSV, COLUMNS)).written;
      const letter = captured(w);
      const asked = {
        ...{ question: "How many?", kind: "count", period: YEAR },
        terms: { counts: "requests", population: null, definition: null, measuresOn: null },
      };
      const counts = {
        inputs: [{ name: "n", ref: { table: key } }],
        recipe: {
          ...{ method: "bio-calc/1", inputs: [{ name: "n", kind: "table" }], output: "t" },
          steps: [{ as: "t", op: "count", from: "n" }],
        },
      };
      const takesUp = async (n: number, value: string) => {
        const proposed = { request: requestId(n), proposal: { recipe: { ...asked, ...counts } } };
        const { proposal } = await looked(w, proposeToAnalysis, proposed as never, w.ctx.assistant);
        const read = { figure: { value, sign: "+", precision: "exact" }, cites: page(letter) };
        const instead = {
          ...{ ...asked, kind: "difference", inputs: [{ name: "n", ref: read }] },
          recipe: {
            ...{ method: "bio-calc/1", inputs: [{ name: "n", kind: "figure" }], output: "t" },
            steps: [{ as: "t", op: "difference", a: "n", b: "n" }],
          },
        };
        const taken = { uptake: "edited", content: { recipe: instead } };
        await wrote(w, acceptAnalysisProposal, { proposal, taken, reason: "It is so." } as never);
        return proposal as string;
      };
      const uptakes = () =>
        s.storage.sql
          .exec("SELECT holder, run FROM meaning__substrate_analysis_proposals__held_json WHERE holder LIKE '% uptake'")
          .toArray()
          .map(({ holder, run }) => [holder, /4217|5317/u.exec(String(run))?.[0] ?? null]);
      const old = await takesUp(1, "4217");
      later(w, 1);
      const other = captured(w);
      await expungeDocument(w, other, { ground: "unlawful_to_hold" });
      await givesWay(w, letter, other, "the letter without a passage");
      later(w, 1);
      const anew = await takesUp(2, "5317");
      assert.deepEqual((await fireOnce(w)).threw, []);
      assert.deepEqual(
        new Map(uptakes() as [string, string | null][]),
        new Map([
          [`${old} uptake`, null],
          [`${anew} uptake`, "5317"],
        ]),
      );
    },
});
