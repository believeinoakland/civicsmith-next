// What a paper that doesn't count alone tells of a law that imposes a rule: that it was repealed, followed by a later
// version or displaced. It is as not recorded; but what the papers that count tell is never passed over for it.
import assert from "node:assert/strict";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { holdPortion, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { stoodFor } from "../../contract.ts";
import { begun, day, declared, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

const reason = "It says so.";
const first = (document: string) => ({ document, extent: paragraph(0) });
const YES = { reads: "yes" };
const open = (why: string) => ({ reads: "not_known", why });

/** A rule that nothing but a law's section 4 makes bind the city; what makes further versions of that law, from the day
 *  that another paper may give; and whether the rule bound the city where the papers named don't count. */
async function imposed(w: World & Parameters<typeof answersOf>[0], citation: string, other: object = {}) {
  const { of: act } = await begun(w);
  const { document: text } = await bring(w, "A port posts its tolls at the gate.");
  const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules");
  const version = async (words: string, from: string, over: object = {}) => {
    const { document } = await bring(w, `${words}: every port keeps the harbour rules.`);
    const law = await declared(w, document, from, undefined, citation, undefined, { kind: "statute", ...over });
    await w.done("ann", holdPortion, { norm: law, path: "4", passage: first(document), requires: [] });
    return { law, document: String(document) };
  };
  const imposes = async ({ law, document }: Awaited<ReturnType<typeof version>>) =>
    w.done("ann", recordImposition, {
      ...{
        takes: { whole: true },
        norm,
        body: act.office,
        by: { norm: law, path: "4" },
        cites: first(document),
        reason,
      },
    });
  const law = await version("Harbour Act", "2010-01-01", other);
  await imposes(law);
  const stood = (of: object, kept: readonly string[]) => {
    const goes = (one: string) => !kept.includes(one);
    return stoodFor(answersOf(w), { ...act, ...of } as Parameters<typeof stoodFor>[1], goes, null);
  };
  const binds = (...kept: readonly string[]) => stood({ norm }, kept)?.binds;
  return { law: law.law, version, imposes, binds, stood };
}
/** What states a version's first day, in a paper of its own. */
async function startIn(w: World, words: string, on: string) {
  const { document } = await bring(w, words);
  return { paper: String(document), start: { stated: true, date: day(on), cites: first(document) } };
}

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a law imposes a rule still where papers that don't count alone tell of its repeal, of what replaced it and of another that displaces it, and isn't known to where one of them counts":
    async (state, env) => {
      const w = world(state, env);
      const { law, version, binds, stood } = await imposed(w, "P.E.B.L. § 31");
      assert.deepEqual(binds(), YES);
      const next = await version("Harbour Act, revised", "2026-01-01");
      assert.deepEqual([binds(), binds(next.document)], [open("in_force_undetermined"), YES]);

      const { document: annex } = await bring(w, "An annex, of the repeals and of the notice alike.");
      const { document: repeal } = await bring(w, "Section 4 of the Harbour Act is repealed from 1 February 2026.");
      const by = await declared(w, repeal, "2019-05-01", undefined, "Harbour repeals", undefined, {
        kind: "ordinance",
        also: first(annex),
      });
      const relation = {
        ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm: law, path: "4" } },
        ...{ effective: { date: "2026-02-01" }, cites: first(repeal), detail: null, reason, proposal: null },
      };
      value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
      assert.deepEqual(
        [binds(), binds(next.document), binds(repeal), binds(repeal, next.document)],
        [open("not_recorded"), open("not_recorded"), open("in_force_undetermined"), YES],
      );
      assert.deepEqual(binds(next.document, annex), open("not_recorded"), "the repeal's own letter counts");

      const { document: order } = await bring(w, "A law on the harbour: it goes before section 4.");
      const laws = { kind: "ordinance", also: first(annex) };
      const displaces = async (paper: string, citation: string, ends?: Parameters<typeof declared>[3]) => {
        const displacing = await declared(w, paper, "2010-01-01", ends, citation, undefined, laws);
        await w.done("ann", holdPortion, { norm: displacing, path: "1", passage: first(paper), requires: [] });
        const override = {
          ...{ by: { norm: displacing, path: "1" }, target: { norm: law, path: "4" } },
          ...{ until: { revision: true }, cites: first(paper), reason },
        };
        value(await writeOverride(lawsOf(w), await w.as("ann"), override as Parameters<typeof writeOverride>[2]));
      };
      await displaces(order, "Harbour notice 1");
      assert.deepEqual(
        [binds(repeal, next.document), binds(repeal, next.document, order)],
        [open("in_force_undetermined"), YES],
      );
      assert.deepEqual(binds(repeal, next.document, annex), open("in_force_undetermined"), "so does the override's");
      const section = stood({ norm: law, portion: "4" }, [repeal, next.document, annex]);
      assert.deepEqual(
        section?.by.map((one) => one.inForce),
        [{ answer: "undetermined", reason: { noVersionDecides: [law] }, version: null }],
        "and the law that overrides isn't named",
      );

      const { document: past } = await bring(w, "Until 2015 this law on the harbour goes before section 4.");
      await displaces(past, "Harbour notice 2", { on: "2015-12-31", by: past });
      assert.deepEqual(binds(repeal, next.document, order, annex), YES, "its own letter says that it was over");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "a later version that counts, and whose first day alone doesn't, leaves it open whether the law before it imposes the rule still, though it says nothing of the rule itself":
    async (state, env) => {
      const w = world(state, env);
      const { version, imposes, binds } = await imposed(w, "P.E.B.L. § 32");
      const { paper, start } = await startIn(w, "The revised act holds from 1 January 2026.", "2026-01-01");
      await imposes(await version("Harbour Act, revised", "2026-01-01", { start }));
      assert.deepEqual([binds(), binds(paper)], [YES, open("in_force_undetermined")]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "nor is it passed over where the vote that took back the law's end enacted it": async (state, env) => {
    const w = world(state, env);
    const { document: ends } = await bring(w, "Minutes of 1 June 2026: the Harbour Act is withdrawn.");
    const ending = await eventOn(w, ends, "2026-06-01");
    const { version, binds } = await imposed(w, "P.E.B.L. § 33", { end: { stated: true, event: ending } });
    const { document: minutes } = await bring(w, "Minutes of 1 July 2026: the withdrawal is reversed.");
    const back = await eventOn(w, minutes, "2026-07-01");
    const attestation = { testimony: { basis: "The minutes say so.", date: null } };
    await w.done("ann", relateEvents, { from: back, to: ending, kind: "reverses", attestation });
    const { paper, start } = await startIn(w, "The Harbour Act, anew, holds from 1 August 2026.", "2026-08-01");
    await version("Harbour Act, anew", "2026-08-01", { start, basis: { enactment: { event: back } } });
    assert.deepEqual([binds(), binds(paper)], [YES, open("in_force_undetermined")]);
  },
});
