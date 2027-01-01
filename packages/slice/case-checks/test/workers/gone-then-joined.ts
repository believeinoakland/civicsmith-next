// For the cases on what a case makes of an event's id that a draft keeps, once every paper of the project's own on that event is removed or
// withdrawn of it, and a member who sees another paper on it joins it to an event that the case tells of.
import assert from "node:assert/strict";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { askForDate, attest, holdEvent, holdEventFound, mergeEvents } from "@civicsmith/substrate-time";
import type { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { mayShowCited, seesCited } from "../../src/copied.ts";
import type { State } from "../../src/state.ts";
import { composed, drafted, finding, type Id, judged, pause, worded, written } from "./support.ts";
import { checksOf, world } from "./world.ts";

const ON = { value: "2026-05-02", precision: "day", zone: "America/Los_Angeles" };
const dated = (document: string) => {
  const passage = { document, extent: paragraph(0) };
  return { passage, date: { passage, kind: "meeting", value: ON, method: "read" } };
};
/** A meeting of a body on that day, as the first paragraph of a document states it. */
async function meetingIn(w: World, document: string, about: string): Promise<Id<string>> {
  const { passage, date } = dated(document);
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "meeting", status: "scheduled", passage, date, directness: "direct" },
    ...{ where: null, concerns: [about], within: null },
  } as never);
  return id;
}

type Args = Parameters<Parameters<typeof casesObject>[0][string]>;
/** The case of a draft that leaves out an event whose one paper, or one bare word, `goes`, before and after the event is
 *  joined to another, or that one into it. */
export async function leftOutThenJoined(
  state: Args[0],
  env: Args[1],
  goes: (w: World, of: { readonly note: Id<string>; readonly gone: Id<string> }) => Promise<unknown>,
  { isKept = false, byWord = false }: { readonly isKept?: boolean; readonly byWord?: boolean } = {},
): Promise<void> {
  const w = world(state, env);
  const { entity: board } = await w.done("ann", createEntity, {
    ...{ kind: "office", label: "Harbor Board", aliases: [] },
  });
  const { document } = await capture(w, "https://port.example.gov/minutes", "The Harbor Board met on May 2, 2026.");
  const met = await meetingIn(w, document, board);
  const { document: note } = await bring(w, "The Board met on May 2, 2026, by my notes.");
  const attestation = { testimony: { basis: "The clerk told me of it.", date: ON } };
  const gone = byWord
    ? ((
        await w.done("ann", holdEvent, {
          ...{ kind: "meeting", status: "scheduled", where: null, concerns: [board], within: null },
          attestation,
        } as never)
      ).id as Id<string>)
    : await meetingIn(w, note, board);
  const question = await finding(w, [{ document, place: paragraph(0) }], { about: [{ entity: board }] as never });
  const draft = await drafted(w, [question], [document]);
  await written(w, draft, { timeline_out: [{ event: gone }] });
  const { document: theirs } = await bring(w, "The Board met on May 2, 2026, as I was told.", {
    limitedTo: [DUES],
  });
  const { passage, date } = dated(theirs);
  const { id: datedFact } = await w.done("ann", askForDate, date as never);
  await w.pass(SECOND);
  await w.done("ann", attest, { event: gone, attestation: { datedFact, passage } } as never);
  await w.settle();

  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const told = async (who: Who) => {
    await pause();
    await w.pass(SECOND);
    const made = await composed(w, draft, { as }, who, worded(question));
    const { notices } = await judged(w, made, who);
    const events = notices.flatMap((one) => (one.notice === "timeline_events" ? one.events : []));
    return [events.map(({ event, stands }) => [event, stands]), made.evidence.facts.timeline?.theyDid.length];
  };
  const cites: readonly DraftCite[] = [{ to: "timeline", occurrence: gone }];
  const checks = checksOf(w) as unknown as State;
  const sees = async (who: Who) => seesCited(checks, await w.as(who), TIPS, cites);
  assert.deepEqual(await sees("bo"), [true]);

  await goes(w, { note, gone });
  await w.settle();
  const before = [await told("bo"), await sees("bo"), mayShowCited(checks, TIPS, cites)];
  assert.deepEqual(before, [[[[met, "in"]], 1], [false], [false]]);
  await w.pass(SECOND);
  await w.done("ann", mergeEvents, {
    ...(isKept ? { keep: gone, absorb: met } : { keep: met, absorb: gone }),
    reason: "They are one meeting.",
  });
  await w.settle();
  assert.deepEqual([await told("bo"), await sees("bo"), mayShowCited(checks, TIPS, cites)], before);
  // Whoever sees the other paper still prepares the same case.
  assert.equal((await told("ann"))[1], 1);
  assert.deepEqual(await sees("ann"), [true]);
}
