// A duty and a power under a provision that was entered wrongly and withdrawn, which required what a paper limited to a
// project says. Once that paper is expunged, tables of their acts are made still; they are kept from whoever could never
// see the paper, and go with another document, not with that one.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareNorm, holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { releasePolicy } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { datasetsOutside, freezeOccurrences, freezeUses, readTable } from "../../contract.ts";
import {
  act,
  attested,
  captured,
  day,
  entity,
  event,
  expungeDocument,
  fireOnce,
  heldUses,
  later,
  looked,
  PROJECT_A,
  page,
  type World,
  world,
  wrote,
} from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const ASKED = { asOf: "2026-03-09T16:00:00Z", from: "2026-01-01", to: "2026-03-08", classBy: null, focus: null };

/** A policy that everybody sees, whose section 2 requires what a paper limited to project A says: the section as a source,
 *  its id, and that paper. */
async function released(w: World) {
  const [open, hidden] = [captured(w), captured(w, true)];
  const stated = (on: string) => ({ stated: true, date: day(on), cites: page(open) });
  const { id: norm } = await wrote(w, declareNorm, {
    citation: "HSO 4/21",
    kind: "policy",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: [page(open), page(hidden)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: stated("2020-01-01"), end: stated("2099-12-31") },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the town under it.",
    inquiry: null,
    restrictedTo: [PROJECT_A],
    detail: null,
  });
  const { id: section } = await wrote(w, holdPortion, {
    ...{ norm, path: "2", passage: page(open), requires: [page(hidden)] },
  });
  await wrote(w, releasePolicy, { policy: norm, reason: "The order was published." }, w.ctx.ada);
  return { source: { kind: "norm", norm, path: "2" }, section, hidden };
}

const readBy = async (w: World, key: string, ctx: CallContext) => {
  const read = await act(w, readTable, { table: key, after: null, limit: 1 }, ctx);
  return read.ok ? "shown" : read.code;
};
/** How the duty or the power stood to each act of a table. */
async function covered(w: World, key: string) {
  const { table, rows } = await looked(w, readTable, { table: key, after: null, limit: 50 });
  const at = table.header.indexOf("covered");
  return rows.items.map(({ cells }) => cells[at]);
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:2fvj3r — Expunging
  "acts under a provision that was withdrawn are put in a table though its limited paper is gone, for whoever could see that; and it goes with another":
    async (s) => {
      const w = await world(s);
      const { source, section, hidden } = await released(w);
      const office = await entity(w);
      const none = { commitsTo: null, enforcer: null, observers: [], matter: null, reported: [], delegation: null };
      const fields = {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, ...none, reviews: null, focus: null },
        ...{ performance: { act: "post the award", moneyFacts: [], reaches: [] }, source, exceptions: [] },
        trigger: { kind: "event", eventKind: "award", entity: office, onlyWhere: null },
        due: { basis: "window", date: day("2026-02-28") },
      };
      const { obligation } = await wrote(w, declareObligation, { fields, clause: "§ 2: shall post each award" });
      const award = await event(w, "award", null, [office]);
      const { document: minutes } = await attested(w, award.id, "2026-02-02");
      const { power } = await heldUses(w, ["waiver"], false, undefined, source);
      await wrote(w, withdrawFact, { fact: section, reason: "That is the passage of the next section." });

      const freeze = {
        duty: async (ctx = w.ctx.ann) => (await wrote(w, freezeOccurrences, { ...ASKED, obligation }, ctx)).table.key,
        power: async (ctx = w.ctx.ann) => {
          const asked = { powers: [power], office: null, from: null, to: null, classBy: null, focus: null };
          return (await wrote(w, freezeUses, asked, ctx)).table.key;
        },
      };
      const seen = async (key: string) => [await readBy(w, key, w.ctx.ann), await readBy(w, key, w.ctx.bo)];
      const [MADE, GONE] = [
        ["shown", "table_unknown"],
        ["table_unknown", "table_unknown"],
      ];
      const before = [await freeze.duty(), await freeze.power()];
      for (const key of before) assert.deepEqual(await seen(key), MADE);

      later(w, 1);
      await expungeDocument(w, hidden, UNLAWFUL);
      for (const key of before) assert.deepEqual(await seen(key), GONE, "the paper was held as these were made");

      later(w, 1);
      const [duties, uses] = [await freeze.duty(), await freeze.power()];
      const both = async () => [await seen(duties), await seen(uses)];
      assert.deepEqual([await covered(w, duties), await covered(w, uses)], [["not_told"], ["not_told"]]);
      assert.deepEqual(await both(), [MADE, MADE]);
      await fireOnce(w);
      assert.deepEqual(await both(), [MADE, MADE], "what went with the paper isn't what was made after it");
      assert.deepEqual([await covered(w, duties), await covered(w, uses)], [["not_told"], ["not_told"]]);
      const named = new Set<string>();
      const naming = () => (id: string) => {
        named.add(id);
        return "goes" as const;
      };
      const noneHidden = () => ({ hidden: false, lastHidden: null });
      datasetsOutside(w.datasets, noneHidden, naming)({ documents: [], within: [], projects: [] })({ table: uses });
      assert.ok(named.has(hidden), "whoever asks what the table is seen by hears of the paper");
      const own = await freeze.duty(w.ctx.bo);
      assert.equal(await readBy(w, own, w.ctx.bo), "shown");

      later(w, 1);
      await expungeDocument(w, minutes, UNLAWFUL);
      assert.deepEqual(await both(), [GONE, MADE]);
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual(await both(), [GONE, MADE]);
      assert.deepEqual(await covered(w, uses), ["not_told"]);
    },
});
