// The names of the files in an archive that wasn't public, which go out with it: a member is shown them, and a file that was
// cut from it goes without it until they looked.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, type World } from "@civicsmith/world";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { archived } from "./archived.ts";
import { finding, lookThrough, on, pinned } from "./support.ts";
import { world } from "./world.ts";

const NAMES = ["a.txt", "letters/Kim Lee, 12 Elm Street.txt"] as const;
/** The archive that goes with a file, or why none does. */
async function container(w: World, draft: string, document: string) {
  const one = (await pinned(w, draft)).materials.find(({ material }) => material === document);
  if (one === undefined || !("travels" in one) || one.travels.as !== "whole" || one.travels.is !== "document")
    return assert.fail(JSON.stringify(one));
  const { container: its } = one.travels;
  return its === null ? null : its.travels ? its.capture : its.why;
}

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "an archive that wasn't public goes with a file cut from it only once a member was shown the names in it and found no home among them":
    async (state, env) => {
      const w = world(state, env);
      const files = [
        [NAMES[0], bytesOf("The Board approved the lease.")],
        [NAMES[1], bytesOf("The clerk read the lease aloud.")],
      ] as const;
      const archive = await archived(w, "files", files, "?access_token=x1");
      const [cut = "", beside = ""] = archive.cut;
      const draft = await draftOn(w, [{ question: await finding(w, [cut]) }]);
      for (const document of [cut, beside]) await lookThrough(w, draft, document);
      assert.equal(await container(w, draft, cut), "holds_unlooked_through");
      const { holds } = await w.done("ann", C.homeDetails, { ...on(draft), document: archive.document });
      assert.deepEqual(holds, { names: NAMES, whole: true });
      assert.equal((await w.done("ann", C.homeDetails, { ...on(draft), document: cut })).holds, null);
      await lookThrough(w, draft, archive.document);
      assert.equal(await container(w, draft, cut), archive.capture);
    },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "the names in an archive that was public need nobody's look": async (state, env) => {
    const w = world(state, env);
    const archive = await archived(w, "files", [[NAMES[1], bytesOf("The Board approved the lease.")]]);
    const [cut = ""] = archive.cut;
    const draft = await draftOn(w, [{ question: await finding(w, [cut]) }]);
    assert.equal(await container(w, draft, cut), archive.capture);
  },
});
