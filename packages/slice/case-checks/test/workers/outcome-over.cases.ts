// What a published case owes of an outcome that it states and the team stands by no longer, over a slot filled by hand.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { bytesOf, readyEvidence } from "@civicsmith/slice-case-evidence";
import { docketOwes } from "@civicsmith/slice-docket-signing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { keyOf } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf, publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { held, publishCase } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import { checkedText } from "./checked-text.ts";
import { composed, drafted, finding, wants, worded } from "./support.ts";
import { evidenceOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an owner is told that an edition states an outcome that is over, why, and that it couldn't be looked for": async (
    state,
    env,
  ) => {
    const w = world(state, env);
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

    const owed = async () => {
      const { items, untold } = await w.done("ann", docketOwes, { case: text.case, after: null, limit: 10 });
      return { late: items.flatMap((one) => (one.owes === "late" ? [one.late] : [])), untold };
    };
    assert.deepEqual(await owed(), { late: [], untold: [] });
    const determination = "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>;
    const since = "2026-06-01T00:00:00.000Z" as Instant;
    const says = "The Board took its approval back.";
    const over: C.OutcomeOver = { carried: "ACT-one", is: "undone", says, why: "link_ended", determination, since };
    slots.over = [over];
    const late = [
      {
        key: "outcome_over ACT-one",
        code: "outcome_over",
        values: { is: "undone", says, why: "link_ended", determination },
        since,
        of: "outcome_over ACT-one",
        stated: { says, reads: "over" },
      },
    ];
    assert.deepEqual(await owed(), { late, untold: [] });
    // Of how an act stood to a rule too, and by what the record leaves it at.
    const carried = `${determination} NORM-one - - not_followed 1`;
    const broken = "The Board didn't follow this rule.";
    slots.over = [{ ...over, carried, is: "breach", says: broken, why: "undetermined" }];
    const [rule, ...others] = (await owed()).late;
    assert.deepEqual([rule?.key, rule?.values["is"], others], [`outcome_over ${carried} undetermined`, "breach", []]);
    assert.deepEqual([rule?.of, rule?.stated], [`outcome_over ${carried}`, { says: broken, reads: "undetermined" }]);
    // By a document removed for good it is the same thing to say, though not every owner is told of the document.
    slots.over = [{ ...over, carried, is: "breach", says: broken, why: "document_removed" }];
    const [removed] = (await owed()).late;
    assert.deepEqual([removed?.key, removed?.stated], [rule?.key, { says: broken, reads: "removed" }]);
    slots.over = [{ ...over, carried, is: "breach", says: broken, why: "no_breach" }];
    assert.equal((await owed()).late[0]?.key, `outcome_over ${carried} no_breach`);
    // One that couldn't be looked for keeps the other from nobody.
    slots.over = [null, over];
    assert.deepEqual(await owed(), { late, untold: ["other_disclosures"] });
    slots.over = null;
    assert.deepEqual(await owed(), { late: [], untold: ["other_disclosures"] });
  },
});
