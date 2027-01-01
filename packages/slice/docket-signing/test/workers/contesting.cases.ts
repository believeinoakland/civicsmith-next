// What an owner signs of a response: what kind of file goes with it, and, where the member who filed it said that it
// contests the edition, that the team filed it so.
import assert from "node:assert/strict";
import { fileToDocket } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { bodyOf, letterFiled, placed, prepared, standing } from "./support.ts";
import { world } from "./world.ts";

const CONTESTING = "The team filed this as contesting this edition.";

export const Cases = casesObject({
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
  "an entry says that the team filed a response as contesting the edition, and what kind of file it is, and is placed so":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const { filing } = await letterFiled(w, of);
      const asked = { place: "filing", filing } as const;
      const contesting = bodyOf(await prepared(w, asked), "response");
      assert.deepEqual([contesting.filedAs, contesting.captured.kind], [CONTESTING, "txt"]);
      assert.equal((await placed(w, asked)).state, "placed");
      assert.deepEqual(await standing(w, of), [[1, "filing", "placed"]]);

      // One that its member didn't file so says nothing of it, and not that it doesn't contest.
      const document = await w.read("We thank the team for the case.\n");
      const states = {
        kind: "response",
        case: of,
        edition: 1,
        reason: "They wrote to us.",
        inPlaceOf: null,
        homeDetails: "none",
        from: { who: "subject", name: "Dana Whitfield" },
        received: w.today(),
        origin: "a letter by post",
        contests: false,
        namesPrivatePerson: false,
        where: { on: "public" },
      } as const;
      const other = await w.done("ann", fileToDocket, { states, rests: { document, came: null } });
      const plain = bodyOf(await prepared(w, { place: "filing", filing: other.filing }), "response");
      assert.deepEqual(["filedAs" in plain, plain.captured.kind], [false, "txt"]);
    },
});
