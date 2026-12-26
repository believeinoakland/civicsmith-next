// What the acts on a check's parameter and a detector's version refuse and admit, by what they cite and what they are given;
// and what they keep that rests on a document about to be limited to some projects, or expunged.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  contractChecks,
  defineDetector,
  detectors,
  moneySumsExpungedUnderHold,
  parametersResting,
  stateCheckParameter,
} from "../../contract.ts";
import {
  act,
  detector,
  document,
  entity,
  expunged,
  fireOnce,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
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

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
  "a parameter keeps its value once the document it cites is expunged, and says that its source is gone to whoever could see it, until it is stated again":
    async (s) => {
      const w = await world(s);
      const cites = { passage: onPage(document(w, true), 47) };
      const contract = await entity(w, "contract", "Paving contract");
      const check = "change_orders_against_award";
      const share = (of: unknown) =>
        wrote(w, stateCheckParameter, { check, name: "share", value: "10%", cites: of, contract: null });
      await share(cites);
      await wrote(w, defineDetector, detector(cites));
      const kept = () =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_money_sums"))
          .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes("page 47"));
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
      const why = "no_award_held";
      const gone = { parameters: [[value, { sourceGone: true }]], why, gone: true };
      const untold = { parameters: [[value, null]], why, gone: undefined };
      await expunged(w, cites.passage.document, { ground: "confidential" });
      assert.deepEqual(await read(), untold);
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
      assert.equal((await read()).gone, undefined);
    },
});
