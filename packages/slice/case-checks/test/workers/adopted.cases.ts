// A leg on a policy that an office adopted by an act of its own: whatever may have ended that act ends the case too.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, wants, worded } from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "a case is void once a later version is recorded of the act by which the office adopted the policy that it is measured against, by which it isn't known to bind":
    async (state, env) => {
      const w = world(state, env);
      const { entity: board } = await w.done("ann", createEntity, { kind: "office", label: "Board", aliases: [] });
      const { document } = await capture(w, "https://port.example.gov/minutes", "Item 7. The pier went unseen.");
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const stated = (on: string, by: string) => ({
        ...{ stated: true, date: { value: on, precision: "day", zone: "America/Halifax" } },
        cites: { document: by, extent: paragraph(0) },
      });
      const period = { start: stated("2019-01-01", code), end: stated("2030-12-31", code) };
      const norm = await normIn(w, code, { kind: "policy", period });
      const act = async (text: string, from: string) => {
        const { document: held } = await capture(w, `https://port.example.gov/${from}`, text);
        const of = { citation: "P.E.B.L. § 40", issuer: { entity: board } };
        const its = { start: stated(from, held), end: { stated: false } };
        return { held, id: await normIn(w, held, { ...of, period: its }, 1) };
      };
      const adopting = await act("The Board keeps the pier code.", "2019-06-01");
      await w.done("ann", recordAdoption, {
        takes: { whole: true },
        ...{ norm, body: null, act: { norm: adopting.id }, from: { date: "2019-06-01" }, detail: null },
        ...{ cites: { document: adopting.held, extent: paragraph(0) }, reason: "It says so." },
      } as never);
      const on = [{ document, place: paragraph(0) }, { target: { kind: "standard", norm, portion: null } } as never];
      const question = await finding(w, on, { about: [{ entity: board }] as never });
      const inJune = { first: "2020-06-01", last: "2020-06-30", shownBy: [document] };
      slotsOf(w).offices = () => [
        { determination: "DTM-1" as Id<string>, office: board, findings: [question as QuestionId], acted: inJune },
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
      assert.deepEqual(bindingIn(prepared), ["binds"]);
      const causes = () => C.whatMoved(checksOf(w), kept(prepared), null).causes;
      assert.deepEqual(causes(), []);
      await act("The Board keeps the pier code as revised.", "2020-03-01");
      assert.deepEqual(causes(), ["standard_changed"]);
      assert.deepEqual(bindingIn(await made()), ["undetermined"]);
    },
});
