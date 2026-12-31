// What a leg says of a rule that a law alone makes bind an office, where a paper that doesn't count in the project, or that
// may not go out with the case, tells what became of that law: its repeal, what replaced it, the order that displaced its
// section, and the days of these. What doesn't count is as not recorded, and the case then says that a record not shown is in
// conflict; what counts is never passed over; and what alone gives a day leaves it open on any.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { drawCaseId } from "@civicsmith/slice-publication";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { holdPortion, writeOverride } from "@civicsmith/substrate-norms";
import { askForDate, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { lawsOf } from "@civicsmith/world/substrate-policies";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import {
  answersOf,
  bound,
  conflicts,
  day,
  disclosed,
  eventOn,
  first,
  LAST,
  office,
  reason,
  repeals,
  stated,
  theirs,
} from "./rules-by.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, wants, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a law imposes a rule still where another project's papers alone tell of its repeal and of what replaced it, or how long its copy is current, with the conflict beside it; and it isn't known to where only a paper that may not go out tells when an order or a later version began or ended, nor where a repeal's own letter counts; and a case is void once the vote at which an open later version was to begin is called off, and where only another project's paper says so for a conflict that it doesn't state":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const { document: open } = await capture(w, "https://port.example.gov/orders", "Orders 2 to 5 on the harbour.");
      const from = (document: string, start: object = bound("2019-01-01", document)) => ({
        ...{ period: { start, end: bound(LAST, document) } },
      });
      /** A law with a first section. */
      const law = async (citation: string, document: string, start?: object, over: object = {}) => {
        const paragraphs = document === code ? 3 : 1;
        const norm = await normIn(w, document, { citation, ...from(document, start), ...over }, paragraphs);
        await w.done("ann", holdPortion, { norm, path: "1", passage: first(document), requires: [] } as never);
        return norm;
      };
      /** A rule that nothing but the first section of a law makes bind the office, and that law. */
      const imposed = async (citation: string, by: string, over: object = {}) => {
        await pause();
        const norm = await normIn(w, code, { kind: "policy", citation, ...from(code) });
        const imposing = await law(by, code, undefined, over);
        await w.done("ann", recordImposition, {
          ...{ norm, body: board, by: { norm: imposing, path: "1" }, takes: { whole: true }, cites: first(code) },
          reason,
        });
        return { norm, law: imposing };
      };
      /** An event whose day a letter alone gives, which may not go out. */
      const dated = async (on: string) => {
        const { document } = await bring(w, `It is to be on ${on}, as I was told.`, { limitedTo: [TIPS] });
        return eventOn(w, document, on);
      };
      const overrides = async (by: string, target: string, until: object) => {
        const cites = first(open);
        const override = { by: { norm: by, path: "1" }, target: { norm: target, path: "1" }, until, cites, reason };
        value(await writeOverride(lawsOf(w), await w.as("ann"), override as never));
      };

      const replaced = await imposed("Harbour rules 11", "P.E.B.L. § 61");
      const repeal = await theirs(w, "Order 1", "2020-02-01");
      await repeals(w, repeal, replaced.law, "2020-02-01");
      const next = await theirs(w, "P.E.B.L. § 61", "2020-02-01");

      const displaced = await imposed("Harbour rules 12", "P.E.B.L. § 62");
      await overrides(await law("Order 2", open), displaced.law, { event: await dated("2020-01-15") });
      const awaited = await imposed("Harbour rules 13", "P.E.B.L. § 63");
      const later = { stated: true, event: await dated("2080-01-01") };
      await overrides(await law("Order 3", open, later), awaited.law, { revision: true });
      const followed = await imposed("Harbour rules 14", "P.E.B.L. § 64");
      await law("P.E.B.L. § 64", open, { stated: true, event: await dated("2080-02-01") });

      const ended = await imposed("Harbour rules 15", "P.E.B.L. § 65");
      const { document: annex } = await bring(w, "An annex to order 5.");
      const held = { state: "text", text: [first(open), first(annex)] };
      const ending = await law("Order 5", open, undefined, { held });
      await repeals(w, { norm: ending, document: open }, ended.law, "2020-02-01");
      const { document: notice } = await bring(w, "The code is current through 1 March 2020.");
      const copy = {
        declared: "codifier",
        saysOfItself: [],
        currentThrough: { date: "2020-03-01", cites: first(notice) },
      };
      const copied = await imposed("Harbour rules 16", "P.E.B.L. § 66", { copy });
      const awaiting = await imposed("Harbour rules 17", "P.E.B.L. § 67");
      const vote = await eventOn(w, open, "2080-03-01");
      await law("P.E.B.L. § 67", open, { stated: true, event: vote });
      for (const paper of [annex, notice]) await limit(w, paper, [DUES]);
      await w.settle();

      const legs = [replaced, displaced, awaited, followed, ended, copied, awaiting].map(
        ({ norm }) => ({ target: { kind: "standard", norm, portion: null } }) as never,
      );
      const question = await finding(w, legs, { about: [{ entity: board }] as never });
      const draft = await drafted(w, [question], [code]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const compose = async () => {
        await pause();
        await w.pass(SECOND);
        return composed(w, draft, { as }, "ann", worded(question));
      };
      const at = (leg: number) => ({ to: "leg", finding: findingKey(question), leg });
      const told = [stated(question, at(0), "Harbour rules 11"), stated(question, at(5), "Harbour rules 16")];
      const [BINDS, OPEN] = ["binds", "undetermined"] as const;
      const made = await compose();
      assert.deepEqual([answersOf(made), disclosed(made)], [[BINDS, OPEN, OPEN, OPEN, OPEN, BINDS, BINDS], told]);
      for (const hidden of [repeal.document, next.document, next.norm, annex, notice, DUES])
        assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden), hidden);

      for (const { conflict, shown } of conflicts(made)) {
        const of = { conflict: String(conflict), finding: question };
        await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: String(shown), of });
        await w.settle();
      }
      const again = await compose();
      assert.deepEqual(wants(again), []);
      const prepared = kept(again);
      assert.deepEqual(C.whatMoved(checksOf(w), prepared, null).causes, []);
      // By what only another project's paper says of that vote the last rule may bind no more: a conflict, and no change of
      // a standard.
      const { document: aside } = await bring(w, "It is off, on 1 March 2080.", { limitedTo: [DUES] });
      const read = { passage: first(aside), kind: "meeting", value: day("2080-03-01"), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      const byIt = { datedFact, passage: first(aside) };
      await w.done("ann", setStatus, { event: vote, status: "canceled", attestation: byIt } as never);
      await w.settle();
      const { causes, untold } = C.whatMoved(checksOf(w), prepared, null);
      assert.deepEqual([causes, untold], [["conflict_moved"], false]);
      const attestation = { testimony: { basis: "It was called off." } };
      await w.done("ann", setStatus, { event: vote, status: "canceled", attestation } as never);
      await w.settle();
      assert.ok(C.whatMoved(checksOf(w), prepared, null).causes.includes("standard_changed"));
      await w.done("ann", openToTeam, { documents: [notice], reason: "They let me." });
      await w.settle();
      assert.ok(C.whatMoved(checksOf(w), prepared, null).causes.includes("conflict_moved"));
      const opened = await compose();
      assert.deepEqual([answersOf(opened).slice(5), disclosed(opened)], [[OPEN, OPEN], told.slice(0, 1)]);
    },
});
