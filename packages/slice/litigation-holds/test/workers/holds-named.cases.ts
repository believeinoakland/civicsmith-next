// By what name whoever is told of a hold is told it, and who is told none.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, id, MINE, member, SECOND, TIPS, type Who } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { LITIGATION_HOLDS_PACKAGE } from "../../contract.ts";
import { action, goneOf, placed, release, world } from "./world.ts";

const PEOPLE = { ann: member({ administers: true }), bo: member({ administers: true }), cy: member(), dee: member() };

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "whoever may see a hold is told what it is on and under which project, and anybody else neither": async (
    state,
    env,
  ) => {
    const w = world(state, env, { members: PEOPLE });
    const office = await entity(w, "office", "Harbour Master");
    const hidden = await action(w, office, MINE);
    const paper = await bring(w, "The lease was signed.\n");
    const about = { project: TIPS, question: await opened(w, "Was it signed?"), papers: [paper] as const };
    const { case: of } = await published(w, about);
    const onAction = await placed(w, { action: hidden });
    const onCase = await placed(w, { case: of, project: TIPS }, null, "ann", ["dee"]);
    await placed(w, { project: DUES }, null, "cy");
    w.clock.advance(SECOND);
    for (const over of [hidden, DUES])
      goneOf(w).push({
        ...{ over: id(over), project: null, ground: "unlawful_to_hold", by: "cy" as never, hold: "in_place" },
        at: at(w.clock.now()) as never,
      });
    await w.settle();
    await w.settle();
    await release(w, onCase);

    const told = async (who: Who) =>
      (await w.items(who, LITIGATION_HOLDS_PACKAGE)).map((one) => [
        one.summary.code,
        one.subject.title,
        one.case,
        one.summary.values.on,
      ]);
    const under = (project: string) => ({ kind: "project", id: project });
    const anns = await told("ann");
    assert.ok(
      anns.some(
        ([code, title, its, on]) =>
          code === "removed_under_hold" &&
          title === "The lease of the pier" &&
          on === "action" &&
          JSON.stringify(its) === JSON.stringify(under(MINE)),
      ),
    );
    const title = anns.find(([code]) => code === "hold_released")?.[1];
    assert.ok(typeof title === "string" && title !== "", "a published case is named by its title");
    assert.deepEqual(
      (await told("cy")).filter(([code]) => code === "removed_under_hold"),
      [["removed_under_hold", null, under(DUES), "project"]],
    );
    // Bo administers and sees neither thing: that it happened, and nothing of what the hold is on.
    const bos = (await w.items("bo", LITIGATION_HOLDS_PACKAGE)).filter(
      ({ summary, subject }) => summary.code === "removed_under_hold" && subject.kind === "removal",
    );
    assert.ok(bos.length > 0);
    for (const one of bos)
      assert.deepEqual([one.subject.title, one.case, "on" in one.summary.values], [null, null, false]);
    const all = JSON.stringify(await w.items("bo", LITIGATION_HOLDS_PACKAGE));
    for (const secret of [hidden, onAction, MINE, "The lease of the pier"]) assert.equal(all.includes(secret), false);
    // Whoever was only asked to keep things isn't told what the hold is on.
    const [over] = await w.items("dee", LITIGATION_HOLDS_PACKAGE);
    assert.deepEqual(
      [over?.summary.code, over?.subject.title, over?.case, over !== undefined && "on" in over.summary.values],
      ["dispute_over", null, null, false],
    );
  },
});
