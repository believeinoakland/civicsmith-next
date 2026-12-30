// A duty with a limit, an award whose amount is over it, and the documents behind the occurrence that sets running.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, occurrenceAt, occurrencesOf } from "@civicsmith/substrate-obligations";
import { holdEvent } from "@civicsmith/substrate-time";
import { value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import * as C from "../../contract.ts";
import { evidenceOf } from "./world.ts";

const PARAGRAPH = { kind: "doc-para", ref: "¶1", para: 0 } as const;

/** Declares the duty and holds the award. `amount` holds one more amount in a paper of its own, and `behind` answers the
 *  documents of the amounts and limits behind the occurrence, as a member is told them. */
export async function overTheLimit(w: World) {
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
  return { ordinance, limit, larger, award, amount, obligation, occurrence, behind };
}
