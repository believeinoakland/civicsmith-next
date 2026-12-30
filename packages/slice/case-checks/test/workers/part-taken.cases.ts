// A leg on one section of a policy of which the office adopted another section alone: the case doesn't say that it binds.
import assert from "node:assert/strict";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { holdPortion } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, wants, worded } from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a leg on a section isn't said to bind an office that adopted another one alone, and is once the office adopted that one too":
    async (state, env) => {
      const w = world(state, env);
      const { entity: board } = await w.done("ann", createEntity, { kind: "office", label: "Board", aliases: [] });
      const { document } = await capture(w, "https://port.example.gov/minutes", "Item 7. The pier went unseen.");
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const stated = (on: string, by: string) => ({
        ...{ stated: true, date: { value: on, precision: "day", zone: "America/Halifax" } },
        cites: { document: by, extent: paragraph(0) },
      });
      const over = (by: string) => ({ start: stated("2019-01-01", by), end: stated("2030-12-31", by) });
      const norm = await normIn(w, code, { kind: "policy", period: over(code) });
      const passage = { document: code, extent: paragraph(1) };
      for (const path of ["1.01.2", "1.01.3"])
        await w.done("ann", holdPortion, { norm, path, passage, requires: [] } as never);
      const adopts = async (path: string) => {
        const { document: held } = await capture(w, `https://port.example.gov/${path}`, `The Board keeps to ${path}.`);
        const of = { citation: `P.E.B.L. § 40, on ${path}`, issuer: { entity: board }, period: over(held) };
        const act = await normIn(w, held, of, 1);
        await w.done("ann", recordAdoption, {
          ...{ norm, body: null, act: { norm: act }, from: { date: "2019-06-01" }, detail: null },
          ...{ takes: { whole: false, path }, cites: { document: held, extent: paragraph(0) }, reason: "It says so." },
        } as never);
      };
      await adopts("1.01.3");
      const target = { kind: "standard", norm, portion: "1.01.2" };
      const on = [{ document, place: paragraph(0) }, { target } as never];
      const question = await finding(w, on, { about: [{ entity: board }] as never });
      const inJune = { first: "2020-06-01", last: "2020-06-30", shownBy: [document] };
      slotsOf(w).offices = () => [
        { determination: "DTM-1" as never, office: board, findings: [question as QuestionId], acted: inJune },
      ];
      const draft = await drafted(w, [question], [document, code]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const made = async () => {
        await pause();
        await w.pass(SECOND);
        return composed(w, draft, { as }, "ann", worded(question));
      };
      const bindingIn = (of: C.CaseComposed) =>
        (of.evidence.facts.chain ?? assert.fail(wants(of).join())).flatMap(({ legs }) =>
          legs.flatMap((leg) => ("standard" in leg ? [leg.standard.binding.answer] : [])),
        );
      const prepared = await made();
      assert.deepEqual(bindingIn(prepared), ["undetermined"]);
      await adopts("1.01.2");
      assert.deepEqual(C.whatMoved(checksOf(w), kept(prepared), null).causes, ["standard_changed"]);
      assert.deepEqual(bindingIn(await made()), ["binds"]);
    },
});
