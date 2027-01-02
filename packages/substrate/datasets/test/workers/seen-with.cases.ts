// A duty's source is in force beside another version of it, which a project alone sees with the letter that dates it. The
// version is released to the team, and the letter isn't.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { releasePolicy } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { countedThrough, datasetsOutside, freezeOccurrences, readTable } from "../../contract.ts";
import { act, attested, captured, day, entity, event, looked, PROJECT_A, page, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a table that says a duty's source was in force is shown to who sees another version with its day, and to who sees neither, and not to who sees that version alone":
    async (s) => {
      const w = await world(s);
      const [open, letter] = [captured(w), captured(w, true)];
      const stated = (on: string, document: string) => ({ stated: true, date: day(on), cites: page(document) });
      const version = (period: object, restrictedTo: readonly string[] | null) =>
        wrote(w, declareNorm, {
          ...{
            citation: "HSO 4/21",
            kind: "policy",
            issuer: { name: "Port Ellery Selectboard" },
            period,
            restrictedTo,
          },
          ...{
            held: { state: "text", text: [page(open)] },
            basis: null,
            supersedes: null,
            inquiry: null,
            detail: null,
          },
          copy: { declared: "official", saysOfItself: [], currentThrough: null },
          reason: "The selectboard governs the town under it.",
        });
      const first = await version({ start: stated("2020-01-01", open), end: stated("2099-12-31", open) }, null);
      const second = await version({ start: stated("2030-01-01", letter), end: { stated: false } }, [PROJECT_A]);

      const office = await entity(w);
      const none = { commitsTo: null, enforcer: null, observers: [], matter: null, reported: [], delegation: null };
      const fields = {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, ...none, reviews: null, focus: null },
        ...{ performance: { act: "post the award", moneyFacts: [], reaches: [] }, exceptions: [] },
        source: { kind: "norm", norm: first.id, path: null },
        trigger: { kind: "event", eventKind: "award", entity: office },
        due: { basis: "window", date: day("2026-02-28") },
      };
      const { obligation } = await wrote(w, declareObligation, { fields, clause: "§ 2: shall post each award" });
      await attested(w, (await event(w, "award", null, [office])).id, "2026-02-02");
      const asked = { asOf: "2026-03-09T16:00:00Z", from: "2026-01-01", to: "2026-03-08", classBy: null, focus: null };
      const freeze = async (ctx: CallContext) =>
        (await wrote(w, freezeOccurrences, { ...asked, obligation }, ctx)).table.key;
      const covered = async (table: string, ctx: CallContext) => {
        const read = await looked(w, readTable, { table, after: null, limit: 50 }, ctx);
        return read.rows.items.map(({ cells }) => cells[read.table.header.indexOf("covered")]);
      };
      const key = await freeze(w.ctx.ann);
      assert.deepEqual([await covered(key, w.ctx.ann), await covered(key, w.ctx.bo)], [["yes"], ["yes"]]);

      // What is told of it before something is limited, and to packages above, names the letter, and never the version.
      const noneHidden = () => ({ hidden: false, lastHidden: null });
      const goes = (what: string) =>
        datasetsOutside(
          w.datasets,
          noneHidden,
          () => (id) => (id === what ? "goes" : "apart"),
        )({
          ...{ documents: [], within: [PROJECT_A], projects: [PROJECT_A] },
        })({ table: key }).includes("goes");
      assert.deepEqual([goes(letter), goes(second.id)], [true, false]);
      const through = new Set<string>(
        countedThrough(w.datasets, key)
          .flat()
          .flatMap(({ stated }) => stated.flat(2)),
      );
      assert.deepEqual([through.has(letter), [...through].some((id) => id.includes(second.id))], [true, false]);

      await wrote(w, releasePolicy, { policy: second.id, reason: "The order was published." }, w.ctx.ada);
      assert.deepEqual(await covered(key, w.ctx.ann), ["yes"]);
      const his = await act(w, readTable, { table: key, after: null, limit: 1 }, w.ctx.bo);
      assert.deepEqual([his.ok, !his.ok && his.code], [false, "table_unknown"]);
      assert.deepEqual(await covered(await freeze(w.ctx.bo), w.ctx.bo), ["not_told"]);
    },
});
