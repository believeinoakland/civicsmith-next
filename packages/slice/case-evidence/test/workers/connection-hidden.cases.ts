// A connection under a finding of a case that a paper of another project undoes: it stands by the papers of the case's own
// project, whoever asks, and in a case of a project that has that paper, and once an open paper undoes it, in none. Ann
// works in both projects, Bo in the first alone.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { createEntity } from "@civicsmith/substrate-entities";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, MINE, SECOND, TIPS, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { paragraph } from "@civicsmith/world/slice-content";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import * as C from "../../contract.ts";
import { evidenceOf, world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "a connection that a paper of another project undoes stands in a case by the papers of its own": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port", aliases: [] });
    const { document: report } = await capture(w, "https://port.example/report", "Inspect every pier in 2026.");
    const place = (document: string) => ({ document, extent: paragraph(0) });
    const { obligation } = await w.done("ann", declareObligation, {
      clause: "every pier",
      fields: {
        ...{ modality: "duty", obligor: port, obligee: null, actingFor: null },
        performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
        source: { kind: "practice", statement: "It does so each year.", cites: [place(report)] },
        ...{ commitsTo: null, trigger: { kind: "date", date: day("2026-11-01") } },
        due: { basis: "window", date: day("2026-12-01") },
        ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
        ...{ delegation: null, reviews: null, focus: null },
      },
    } as never);
    const { document: visit } = await bring(w, "The piers were inspected on November 20, 2026.");
    const date = { passage: place(visit), kind: "meeting", value: day("2026-11-20"), method: "read" };
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "inspection", status: "scheduled", passage: place(visit), date, directness: "direct" },
      ...{ where: null, concerns: [port], within: null },
    } as never);
    const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
    const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
    const occurrence = occurrences[0]?.key ?? assert.fail("no occurrence");
    const match = { obligation, occurrence, event, exception: null, payment: null, reason: "It is the one visit." };
    await w.done("ann", matchOccurrence, match);
    await w.pass(SECOND);
    const { metBy } = obligationKinds(obligationsOf(w));
    const ask = { node: obligation, kinds: [metBy], at: at(w.clock.now()), after: null, limit: 10 };
    const { items } = value(neighbours(everyDimension(w), await w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never));
    const [met = assert.fail("nothing met it")] = items;
    const target = {
      ...{ kind: "derived_connection", id: met.id, relationship: metBy, from: met.from, to: met.to },
      ...met.derivation,
    } as never;
    const behind = async (who: "ann" | "bo", project: Id<string>) => {
      const read = C.connectionBehind(evidenceOf(w), await w.as(who), project, target);
      return read.ok ? read.value : read.code;
    };
    const says = async (on: string, only: Id<string> | null) => {
      const given = only === null ? {} : { limitedTo: [only] };
      const { document } = await bring(w, `The piers were inspected on ${on}.`, given);
      const passage = place(document);
      const read = { passage, kind: "meeting", value: day(on), method: "typed" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
      const attestation = String(attestations.at(-1)?.id);
      await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
      await w.settle();
    };

    const before = await behind("bo", TIPS);
    assert.ok(typeof before !== "string" && before.is === "duty_met" && before.ofProject, JSON.stringify(before));
    assert.deepEqual(await behind("ann", TIPS), before);

    // By the day as of which the connection was derived, and today, a visit of either day hadn't happened.
    await says("2027-06-01", MINE);
    assert.deepEqual([await behind("bo", TIPS), await behind("ann", TIPS)], [before, before]);
    assert.equal(await behind("ann", MINE), "connection_underived");

    await says("2027-06-02", null);
    assert.deepEqual(
      [await behind("bo", TIPS), await behind("ann", TIPS)],
      ["connection_underived", "connection_underived"],
    );
  },
});
