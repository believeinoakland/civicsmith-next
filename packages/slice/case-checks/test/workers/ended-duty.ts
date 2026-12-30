// A finding that rests on a duty whose law had ended before it fell due, for the cases that ask what a case says of that.
import assert from "node:assert/strict";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { SECOND, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { CODE, composed, drafted, finding, normIn, worded } from "./support.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });
export const ENDED = { lastDay: "2026-11-15", exact: true } as const;
export type OnDuty = Extract<ChainFinding["legs"][number], { readonly occurrence: unknown }>;

/** A finding that rests on a duty due on 1 December, whose law ended on 15 November by the first paragraph of the paper
 *  given, `null` for the law's own; its draft, and the case composed of it as often as is asked. With `isUnlooked` the law
 *  is in a paper that wasn't public and that nobody looked through. With `until` it ends with that event instead. */
export async function begun(w: World, paper: string | null, isUnlooked = false, until: string | null = null) {
  const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port Office", aliases: [] });
  const { document: code } = isUnlooked
    ? await bring(w, CODE)
    : await capture(w, "https://port.example.gov/code", CODE);
  const bound = (on: string, document: string) => ({
    ...{ stated: true, date: day(on), cites: { document, extent: paragraph(0) } },
  });
  const end = until === null ? bound(ENDED.lastDay, paper ?? code) : { stated: true, event: until };
  const period = { start: bound("2020-01-01", code), end };
  const norm = await normIn(w, code, { period });
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "each year",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path: null },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2026-12-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const occurrence = occurrences[0]?.key ?? assert.fail("the duty has no occurrence");
  const question = await finding(w, [{ target: { kind: "occurrence", obligation, occurrence } } as never]);
  const draft = await drafted(w, [question], isUnlooked ? [] : [code]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const compose = async (more: Readonly<Record<string, unknown>> = {}, who: Who = "ann") => {
    await w.pass(SECOND);
    return composed(w, draft, { as }, who, { ...worded(question), ...more });
  };
  return { question, code, draft, target: { obligation, occurrence }, compose };
}
