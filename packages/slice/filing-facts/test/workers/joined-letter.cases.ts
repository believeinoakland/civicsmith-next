// The day of an act in the letter of a member who withdrew its event, as recorded by mistake, once who sees that event by a
// hidden paper joined it to another that the member sees: it isn't known still, and the other's day isn't given for it.
import assert from "node:assert/strict";
import { askForDate, attest, holdEvent, holdEventFound, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { blanksGiven, sightOn } from "../../contract.ts";
import { factsOf, opened, world } from "./world.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });

/** What bo's letter says of the day of an act, before and after he withdrew its event and ann joined that and another that he
 *  sees; `isOwnKept` says whether the act's event keeps its id. */
async function dayTold(w: World, isOwnKept: boolean): Promise<void> {
  const one = await oneOfEach(w);
  const { document } = await bring(w, "The harbour master let a lease.");
  const its = { document, extent: paragraph(0) };
  const more = { where: null, concerns: [one.office], within: null, status: "scheduled", kind: "discretion" };
  const { id: act } = await w.done("ann", holdEventFound, {
    ...{ ...more, passage: its, directness: "direct" },
    date: { passage: its, kind: "issued", value: day("2026-05-01"), method: "read" },
  } as never);
  const determination = await judged(
    w,
    {
      ...{ project: one.project, event: act as string, office: one.office, rule: one.rule },
      shownBy: [await passage(w, document, 0)],
      findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
    },
    "unclear",
  );
  const rests = [{ on: { determination }, as: "rests_on" }] as never;
  const action = await opened(w, one.office, { tier: "file_freely", rests });
  const filled = async (who: Who) => {
    const eyes = sightOn(factsOf(w), await w.as(who), action) ?? assert.fail("the action is seen");
    const blank = blanksGiven(eyes, new Map(), () => "undetermined").find(({ name }) => name === "act_day");
    return blank?.value ?? (blank !== undefined && "why" in blank && blank.why);
  };
  assert.equal(await filled("bo"), "2026-05-01");

  const paper = await bring(w, "Our other project has it on 2026-05-01.", { limitedTo: [DUES] });
  const hidden = { document: paper.document, extent: paragraph(0) };
  const read = { passage: hidden, kind: "meeting", value: day("2026-05-01"), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  await w.done("ann", attest, { event: act, attestation: { datedFact, passage: hidden } } as never);
  const testimony = { basis: "I was there.", date: day("2026-05-09") };
  const { id: other } = await w.done("ann", holdEvent, { ...more, attestation: { testimony } } as never);
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: act, reason: "It was never done." });
  assert.equal(await filled("bo"), "undetermined");
  await w.pass(SECOND);
  const [keep, absorb] = isOwnKept ? [act, other] : [other, act];
  await w.done("ann", mergeEvents, { keep, absorb, reason: "They are one lease." });
  await w.pass(SECOND);
  assert.equal(await filled("bo"), "undetermined");
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the day of an act that was withdrawn for a member fills no blank for them once its event was joined to another": (
    state,
    env,
  ) => dayTold(world(state, env), false),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "nor where the act's event is the one that kept its id": (state, env) => dayTold(world(state, env), true),
});
