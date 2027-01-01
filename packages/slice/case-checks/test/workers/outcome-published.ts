// A published case that states one outcome, a success that the minutes of a board show, over a slot filled by hand.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { bytesOf, readyEvidence } from "@civicsmith/slice-case-evidence";
import { drawCaseId } from "@civicsmith/slice-publication";
import { SECOND, TIPS, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { keyOf } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf, publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { held, publishCase } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import { checkedText } from "./checked-text.ts";
import { composed, drafted, finding, wants, worded } from "./support.ts";
import { evidenceOf, NOTHING_DETERMINED, slotsOf, type world } from "./world.ts";

/** Publishes it, and gives the case's id with the slots, whose `over` is what the team stands by no longer. */
export async function outcomePublished(w: ReturnType<typeof world>) {
  const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  await checkedText(w, document, paragraph(0));
  const question = await finding(w, [{ document, place: paragraph(0) }]);
  const slots = slotsOf(w);
  slots.stating = (stated) => {
    const listed = stated.listed(document) ?? assert.fail("the minutes don't go along");
    const success = {
      ...{
        is: "success",
        success: "GAIN-2026-2k7m2p9qa3xtn6bw",
        on: "2026-04-01",
        says: "The Board approved the lease",
      },
      shownBy: [{ to: "material", material: listed.sha256 }],
      ...{ carriedBy: { level: "team" }, carriedAt: "2026-01-01T00:00:00Z" as Instant },
    };
    return { ...NOTHING_DETERMINED, carried: ["ACT-one"], outcomes: [success as never] };
  };
  const draft = await drafted(w, [question], [document], { role: "relied_on" });
  await w.done("ann", readyEvidence, { project: TIPS, draft, after: null });
  for (const one of (await composed(w, draft)).wants) {
    if (one.want !== "self_attested_acknowledged") continue;
    const of = { selfAttested: one.document, reason: "The Board publishes nothing else." };
    await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: one.shown as string, of });
  }
  await w.settle();
  await w.pass(SECOND);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const made = await composed(w, draft, { as }, "ann", worded(question));
  const { files } = made;
  const text = made.document ?? assert.fail(wants(made).join());
  assert.equal(text.outcomes.length, 1);
  const ctx = await w.as("ann");
  for (const file of files)
    held(value(await bytesOf(evidenceOf(w), ctx, file, { offset: 0, length: 10_000_000 })).bytes);
  const all = { ...publishedFamilyOf(w), clock: w.clock, team: w.team() };
  await w.pass(SECOND);
  await publishCase(all, { ctx, member: "ann" as never, key: await keyOf(w, "ann") }, text);
  return { case: text.case, slots };
}
