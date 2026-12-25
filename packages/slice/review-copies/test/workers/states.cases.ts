// The states of a link, walked row by row: what ends one, that it then opens nothing, what becomes of the digest of its
// secret, and that what came through it while it was live is recorded all the same.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { publish } from "./editions.ts";
import { DAY, HOUR, id, TIPS, type World, world } from "./support.ts";

const PAPER = id("INFO-2026-aaaaaaaaaaaaaaaa");
const publishing = async (w: World, of?: Id<"CASE">) =>
  publish(w, { project: TIPS, question: await w.question("Was the lease put to a vote?"), papers: [PAPER] }, of);
const isDigestHeld = (state: DurableObjectState, grant: string) =>
  state.storage.sql
    .exec("SELECT * FROM project__slice_review_copies__secret")
    .toArray()
    .some((row) => row.grant_id === grant);
const ends = async (w: World, draft: string) =>
  (await w.done("bo", C.grants, { project: TIPS, draft, after: null, limit: 10 })).items.map(({ ended }) => ended?.how);

export const Cases = casesObject({
  // canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
  // canon:fef1ad — The outside reviewer
  "a link is live until the first thing that ends it, for good, and what came through it is recorded whatever that was":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await publishing(w);
      const at = async (draft: string) => ({ project: TIPS, draft, from: (await w.shown(draft)).stands });
      /** How each ends a link of a draft for the next edition of a case, and whether the digest goes in that act. */
      const ways: Readonly<Record<string, readonly [(link: C.LinkPresented, draft: string) => unknown, boolean]>> = {
        revoked: [({ grant }) => w.done("ann", C.revokeReview, { project: TIPS, grant }), false],
        draft_moved: [async (_, draft) => w.done("ann", C.setDraftCase, { ...(await at(draft)), case: null }), false],
        draft_aside: [(_, draft) => w.done("ann", C.setDraftAside, { project: TIPS, draft }), false],
        last_day_passed: [() => w.clock.advance(DAY), true],
        edition_published: [() => publishing(w, of), true],
      };
      for (const [how, [end, isKept]] of Object.entries(ways)) {
        const draft = await w.start({ case: of });
        const lastDay = how === "last_day_passed" ? new Date(w.clock.now()).toISOString().slice(0, 10) : null;
        const link = await w.link(draft, "Rosa Lind", lastDay);
        const sent = await w.send(link, { is: "comment", on: null, text: "Before it ended." });
        assert.equal(await w.refused("stranger", C.openReviewCopy, link), "accepted", how);
        await end(link, draft);
        assert.deepEqual(await ends(w, draft), [how]);
        assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown", how);
        assert.equal(isDigestHeld(state, link.grant), isKept, how);
        assert.equal((await w.record(sent)).draft, draft, how);
        // An act that would end it after leaves it as it ended, and takes the digest with it.
        await w.done("ann", C.revokeReview, { project: TIPS, grant: link.grant });
        assert.deepEqual([await ends(w, draft), isDigestHeld(state, link.grant)], [[how], false], how);
      }
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a team's copy put back every live link has ended, and no owner is wanted for it, while one made since stays":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const [link, spent] = [await w.link(draft), await w.link(draft, "Theo Marsh")];
      await w.done("ann", C.revokeReview, { project: TIPS, grant: spent.grant });
      const { rebuild } = C.reviewCopiesRebuild(w.reviewCopies);
      const whole = () => {
        let after = rebuild(null);
        while (after !== null) after = rebuild(after);
      };
      whole();
      assert.equal(await w.refused("stranger", C.openReviewCopy, link), "accepted");
      // No digest leaves with a copy, so none is there in one put back.
      state.storage.sql.exec("DELETE FROM project__slice_review_copies__secret");
      w.clock.advance(HOUR);
      whole();
      assert.deepEqual(await ends(w, draft), ["revoked", "copy_put_back"]);
      assert.equal((await w.shown(draft)).readers, 0);
      const since = await w.link(draft);
      whole();
      assert.equal(await w.refused("stranger", C.openReviewCopy, since), "accepted");
      assert.deepEqual(await ends(w, draft), [undefined, "revoked", "copy_put_back"]);
    },
});
