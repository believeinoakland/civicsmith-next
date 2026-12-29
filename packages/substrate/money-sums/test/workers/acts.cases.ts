// What the acts on a check's parameter and a detector's version refuse and admit, by what they cite and what they are given;
// and what they keep that rests on a document about to be limited to some projects, or expunged, or whose file gave way.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CheckParameter,
  contractChecks,
  defineDetector,
  detectorNoticedBy,
  detectorResults,
  detectors,
  moneySumsExpungedUnderHold,
  parametersResting,
  recordDetectorGate,
  stateCheckParameter,
} from "../../contract.ts";
import {
  act,
  detector,
  document,
  entity,
  expunged,
  fact,
  fireOnce,
  givesWay,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  party,
  value,
  valueOf,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  "two versions of a detector defined at once are each numbered": async (s) => {
    const w = await world(s);
    const cites = { passage: onPage(document(w)) };
    const { detector: id } = await wrote(w, defineDetector, detector(cites));
    const next = { ...detector(cites), detector: id };
    const made = await Promise.all([wrote(w, defineDetector, next), wrote(w, defineDetector, next)]);
    assert.deepEqual(made.map((one) => one.version).sort(), [2, 3]);
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal says which text of a detector it is about, and what is wrong with its condition": async (s) => {
    const w = await world(s);
    const calc = "@civicsmith/found-calc";
    const field = (code: string) => ({ name: "field", code });
    const reason = (code: string, owner?: string) => ({
      name: "reason",
      code,
      ...(owner !== undefined && { owner }),
    });
    const told = async (outcome: Promise<object>) => (await outcome) as { readonly facts?: unknown };
    const define = (change: object) =>
      act(w, defineDetector, { ...detector({ memberWord: "Ours to say." }), ...change });
    assert.deepEqual((await told(define({ label: "Suspicious payments" }))).facts, [
      field("label"),
      { name: "forbidden_word", value: "Suspicious" },
    ]);
    const steps = [{ op: "sum", as: "part", from: "nope", field: "amount" }, { op: "zip" }];
    const condition = { method: "bio-calc/1", inputs: [], steps, output: "part" };
    assert.deepEqual((await told(define({ condition }))).facts, [
      reason("name_undefined", calc),
      { name: "step", value: "part" },
      { name: "field", value: "from" },
      reason("recipe_invalid", calc),
      { name: "step", value: 2 },
      { name: "field", value: "op" },
    ]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a check's parameter and a detector's version that govern by a passage of the document rest on it, until another act replaces them":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const contract = await entity(w, "contract", "Paving contract");
      const check = "change_orders_against_award";
      const word = { memberWord: "The charter's limit." };
      const share = (cites: unknown, of: string | null) =>
        wrote(w, stateCheckParameter, { check, name: "share", value: "10%", cites, contract: of });
      const cites = { passage: onPage(doc) };
      await share(cites, null);
      await share(cites, contract);
      const { detector: id } = await wrote(w, defineDetector, detector(cites));
      const resting = () => {
        const reader = parametersResting(w.sums, () => w.ctx.scheduler);
        return [...(reader([doc as never], [PROJECT_A], [PROJECT_A, PROJECT_B]) ?? [])].map(String).sort();
      };
      assert.deepEqual(resting(), [contract, check, id].map(String).sort());
      await share(word, null);
      await share(word, contract);
      await wrote(w, defineDetector, { ...detector(word), detector: id });
      assert.deepEqual(resting(), []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a parameter states nothing once the document it cites is expunged, and says that its source is gone to whoever could see it, until it is stated again":
    async (s) => {
      const w = await world(s);
      const cites = { passage: onPage(document(w, true), 47) };
      const contract = await entity(w, "contract", "Paving contract");
      const check = "change_orders_against_award";
      const share = (of: unknown, value = "47.17%") =>
        wrote(w, stateCheckParameter, { check, name: "share", value, cites: of, contract: null });
      await share({ memberWord: "The charter's earlier limit." }, "10%");
      await share(cites);
      await wrote(w, defineDetector, {
        ...detector(cites),
        parameters: [{ name: "share", value: "0.4713", cites }],
      });
      const kept = (words = ["page 47", "0.4713", "0.4717"]) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_money_sums"))
          .filter((name) => {
            const rows = JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]);
            return words.some((one) => rows.includes(one));
          });
      const read = async (ctx = w.ctx.ann) => {
        const [found] = await looked(w, detectors, {}, ctx);
        const one = (await looked(w, contractChecks, { contract, chosen: null }, ctx)).find((of) => of.check === check);
        return {
          parameters: found?.parameters.map((of) => [of.value, of.cites]),
          why: one !== undefined && "undetermined" in one && one.undetermined,
          gone: one?.shareSourceGone,
        };
      };
      const [value] = (await read()).parameters?.[0] ?? [];
      const why = "no_threshold_stated";
      const gone = { parameters: [[null, { sourceGone: true }]], why, gone: true };
      const untold = { parameters: [[null, null]], why, gone: undefined };
      await expunged(w, cites.passage.document, { ground: "confidential" });
      assert.notEqual(value, null);
      assert.deepEqual(
        [await read(), await read(w.ctx.bo)],
        [gone, untold],
        "told before anything here has heard of it",
      );
      w.holds.stands = true;
      await fireOnce(w);
      assert.equal(kept().length, 2);
      assert.deepEqual([await read(), await read(w.ctx.bo)], [gone, untold], "told while a hold keeps the passage");
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      assert.deepEqual(kept(), []);
      assert.deepEqual([await read(), await read(w.ctx.bo)], [gone, untold]);
      assert.deepEqual(moneySumsExpungedUnderHold(w.sums, null, 10).expunged, []);
      await share({ memberWord: "The charter's limit." });
      const { why: next, gone: said } = await read();
      assert.deepEqual([next, said], ["no_award_held", undefined]);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a parameter read in a file that gave way states nothing at once, with what was noticed by it, and goes once no hold keeps it, while one stated from the copy stands, and is gone with the document":
    async (s) => {
      const w = await world(s);
      const [letter, confidence, unlawful] = [document(w), document(w), document(w)];
      await expunged(w, confidence, { ground: "confidential" });
      await expunged(w, unlawful, { ground: "unlawful_to_hold" });
      await fact(w, document(w), { payee: party(await entity(w, "institution", "Acme Paving")) });
      const [paving, lighting] = [
        await entity(w, "contract", "Paving contract"),
        await entity(w, "contract", "Lighting contract"),
      ];
      const check = "change_orders_against_award";
      const cites = { passage: onPage(letter, 47) };
      const share = (amount: string, contract: string | null = null) =>
        wrote(w, stateCheckParameter, { check, name: "share", value: amount, cites, contract });
      /** Reads a share in the letter's present file, for a check and for the next version of a detector, which runs. */
      const read = async (amount: string, detects: string | null) => {
        w.clock.advance(1000);
        await share(amount);
        const parameters = [{ name: "share", value: amount, cites }];
        const made = await wrote(w, defineDetector, { ...detector(cites), parameters, detector: detects });
        const gate = { detector: made.detector, version: made.version, goldSet: "g", falseAlarmRate: 0 };
        await wrote(w, recordDetectorGate, gate, w.ctx.admin);
        await fireOnce(w);
        w.clock.advance(1000);
        return made;
      };
      const lettersOf = (notes: CheckParameter["removed"] = []) => notes.map(({ document: from }) => from);
      /** The share as the detector and as a check of each contract has it, each with the letters that it is told to have
       *  gone with, and how much of what was noticed is shown. */
      const states = async () => {
        const [found] = await looked(w, detectors, {});
        const [parameter] = found?.parameters ?? [];
        const checked = async (contract: string) => {
          const all = await looked(w, contractChecks, { contract, chosen: null });
          const one = all.find((of) => of.check === check);
          const why = one !== undefined && "undetermined" in one && one.undetermined;
          return [why, one?.shareSourceGone, lettersOf(one?.shareRemoved)];
        };
        const page = { project: PROJECT_A, after: null, limit: 10 };
        const { items, undetermined } = await looked(w, detectorResults, page);
        const by = { ...page, detector: found?.id as never, version: found?.version ?? 0 };
        return {
          parameter: [valueOf(parameter?.value ?? null), parameter?.cites, lettersOf(parameter?.removed)],
          checks: [await checked(paving), await checked(lighting)],
          noticed: [items.length, value(detectorNoticedBy(w.sums, w.ctx.ann, by)).items.length],
          undetermined,
        };
      };
      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_money_sums"))
          .some((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const resting = () =>
        [...(parametersResting(w.sums, () => w.ctx.scheduler)([letter as never], [PROJECT_A], [PROJECT_A]) ?? [])]
          .length;
      const stated: readonly unknown[] = ["no_award_held", undefined, []];
      const unstated = ["no_threshold_stated", undefined, [letter]];
      const hidden = { parameter: [null, null, [letter]], checks: [unstated, unstated], noticed: [0, 0] };
      const shows = (amount: string, own = stated) => ({
        ...{ parameter: [amount, cites, []], checks: [own, stated], noticed: [1, 1], undetermined: 0 },
      });

      await share("0.4711", paving);
      const { detector: id } = await read("0.4711", null);
      assert.deepEqual([await states(), resting()], [shows("0.4711"), 3]);
      await givesWay(w, letter, confidence);
      assert.deepEqual([await states(), resting()], [{ ...hidden, undetermined: 0 }, 0]);

      // A hold keeps what was read, which states nothing all the while; the detector finds that it has no threshold.
      w.holds.stands = true;
      await fireOnce(w);
      assert.deepEqual([await states(), resting()], [{ ...hidden, undetermined: 1 }, 0]);
      assert.ok(kept("0.4711"));

      // Stated again from the copy, which gives way in its turn while the act waits: it is judged again by the last.
      w.holds.stands = false;
      let asked = 0;
      w.meanwhile.run = async () => {
        w.clock.advance(1000);
        await givesWay(w, letter, confidence);
        w.meanwhile.run = async () => void (asked += 1);
      };
      await share("0.4712");
      assert.equal(asked, 1, "the record is asked again of the file that stands");
      assert.deepEqual((await states()).checks, [unstated, stated]);
      w.holds.stands = true;
      await read("0.4712", id);
      assert.deepEqual([await states(), resting()], [shows("0.4712", unstated), 2]);

      // Once the hold has ended, what was read in the files that are gone goes, and the rest stays.
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      assert.deepEqual([kept("0.4711"), kept("0.4712")], [false, true]);
      assert.deepEqual(await states(), shows("0.4712", unstated));
      assert.deepEqual(moneySumsExpungedUnderHold(w.sums, null, 10).expunged, []);

      // An act that no hold stops takes it though one stands, and the package that keeps the holds is told.
      w.holds.stands = true;
      await givesWay(w, letter, unlawful);
      await fireOnce(w);
      assert.deepEqual([await states(), kept("0.4712")], [{ ...hidden, undetermined: 1 }, false]);
      assert.deepEqual(
        moneySumsExpungedUnderHold(w.sums, null, 10).expunged.map(({ over, ground, hold }) => [over, ground, hold]),
        [null, letter].map((over) => [over, "unlawful_to_hold", "in_place"]),
      );

      // Once the letter itself is deleted, whatever was read in it, in any of its files, says that its source is gone.
      await read("0.4713", id);
      await expunged(w, letter, { ground: "unlawful_to_hold" });
      const source = ["no_threshold_stated", true, []];
      const gone = { parameter: [null, { sourceGone: true }, []], checks: [source, source], noticed: [0, 0] };
      const { undetermined: _, ...told } = await states();
      assert.deepEqual([told, kept("0.4713")], [gone, true]);
      await fireOnce(w);
      assert.deepEqual([await states(), kept("0.4713"), kept("page 47")], [{ ...gone, undetermined: 1 }, false, false]);
    },
});
