// A case that rests on a duty with limits: the documents of the amounts by which its event set the duty running.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, occurrenceAt, occurrencesOf } from "@civicsmith/substrate-obligations";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { draftOn } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { reachOf } from "./support.ts";
import { evidenceOf, world } from "./world.ts";

const PARAGRAPH = { kind: "doc-para", ref: "¶1", para: 0 } as const;

export const Cases = casesObject({
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "a case that rests on a duty with limits takes in the papers of its event's amount and of the limit, and waits where one can't be told of":
    async (state, env) => {
      const w = world(state, env);
      const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
      const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port", aliases: [] });
      const { document: ordinance } = await bring(w, "Harbour Ordinance 9: every award over the limit is posted.");
      const cites = { document: ordinance, extent: PARAGRAPH };
      const { id: norm } = await w.done("ann", declareNorm, {
        ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: port }, basis: null },
        held: { state: "text", text: [cites] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        ...{ supersedes: null, reason: "It binds the port.", inquiry: null, restrictedTo: null, detail: null },
      });
      const amount = async (
        figure: string,
        concerns: readonly string[],
        given: NonNullable<Parameters<typeof bring>[2]> = {},
      ) => {
        const { document } = await bring(w, `The sum is ${figure}.`, given);
        const { fact } = await w.done("ann", recordFact, {
          ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
          ...{ basis: "budgetary", period: { period: day("2026-11-01") }, debtPart: null, balanceClass: null },
          ...{ payer: { stated: false }, payee: { stated: false }, buys: null, concerns, inquiry: null },
          ...{ source: { passage: { document, extent: PARAGRAPH } }, method: "typed" },
        });
        return { document, fact };
      };
      const limit = await amount("$50,000", []);
      const of = { kind: "allocation", phase: "adopted", stage: null };
      const onlyWhere = { from: { limit: limit.fact, including: false }, upTo: null, of };
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "every award",
        fields: {
          ...{ modality: "duty", obligor: port, obligee: null, actingFor: null },
          performance: { act: "Post the award", moneyFacts: [], reaches: [] },
          source: { kind: "norm", norm, path: null },
          ...{ commitsTo: null, trigger: { kind: "event", eventKind: "award", entity: port, onlyWhere } },
          due: { basis: "window", date: null },
          ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
          ...{ delegation: null, reviews: null, focus: null },
        },
      });
      const { id: award } = await w.done("ann", holdEvent, {
        ...{ kind: "award", status: "scheduled", where: null, concerns: [port], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-01") } },
      });
      const larger = await amount("$60,000", [award]);

      const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
      const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
      const occurrence = occurrences[0]?.key ?? assert.fail("no occurrence");
      const behind = async (who: "ann" | "bo") => {
        const ctx = await w.as(who);
        const read = value(await occurrenceAt(obligationsOf(w), ctx, { obligation, occurrence, asOf }));
        return C.amountsBehind(evidenceOf(w), ctx, read)?.toSorted() ?? null;
      };
      const both = [limit.document, larger.document].sort();
      assert.deepEqual([await behind("ann"), await behind("bo")], [both, both]);

      const question = await opened(w, "Was the award posted?");
      await cited(w, question, { target: { kind: "occurrence", obligation, occurrence } });
      await accepted(w, question, "It was not");
      await concludedFor(w, TIPS, question);
      const draft = await draftOn(w, [{ question }]);
      const reached = async (who: "ann" | "bo") => {
        const { withheld, unread, materials } = await reachOf(w, draft, who);
        return [withheld, unread, materials.map(({ material }) => String(material)).sort()];
      };
      const whole = [false, [], [ordinance, ...both].sort()];
      assert.deepEqual([await reached("ann"), await reached("bo")], [whole, whole]);

      // Another amount of the same award, in a paper that bo may not see, may leave it outside.
      w.clock.advance(1000);
      await amount("$40,000", [award], { limitedTo: [MINE] });
      const [withheld] = await reached("bo");
      assert.equal(withheld, true);
    },
});
