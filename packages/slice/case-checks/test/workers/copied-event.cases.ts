// What a copy for review gives of an event that several papers tell, where nobody looked through one of them.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { askForDate, holdEventFound, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { composed, drafted, finding } from "./support.ts";
import { checksOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a copy for review gives no event of which a paper nobody looked through says that it was canceled": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
    const minutes = await capture(w, "https://port.example.gov/minutes", "The Harbor Board met on May 2, 2026.");
    const note = await bring(w, "The meeting of May 2 was called off.");
    const passage = { document: minutes.document, extent: paragraph(0) };
    const when = { value: "2026-05-02", precision: "day", zone: "America/Los_Angeles" };
    const { id: datedFact } = await w.done("ann", askForDate, {
      passage,
      kind: "meeting",
      value: when,
      method: "read",
    });
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage, date: datedFact, directness: "direct" },
      ...{ where: null, concerns: [entity], within: null },
    });
    const rests = [minutes, note].map(({ document }) => ({ document, place: paragraph(0) }));
    const question = await finding(w, rests, { about: [{ entity }] });
    const draft = await drafted(w, [question], [minutes.document]);
    const composer = composerOf(checksOf(w) as unknown as State);
    const told = async () => {
      const made = await composed(w, draft);
      const { evidence } = value(await composer.compose(await w.as("ann"), made.asked.draft));
      const [case_, copy] = [made.evidence.facts, evidence.facts].map(({ timeline }) =>
        timeline?.theyDid.map(({ what }) => what),
      );
      return { case_, copy, undrawn: evidence.undrawn.includes("timeline") };
    };
    const met = "A meeting, concerning Harbor Board.";
    assert.deepEqual(await told(), { case_: [met], copy: [met], undrawn: false });

    // The day is the minutes' still; that it was canceled stands in the note alone.
    const attestation = { datedFact, passage: { document: note.document, extent: paragraph(0) } };
    await w.done("ann", setStatus, { event, status: "canceled", attestation });
    const canceled = "A meeting, concerning Harbor Board, canceled.";
    assert.deepEqual(await told(), { case_: [canceled], copy: undefined, undrawn: true });
  },
});
