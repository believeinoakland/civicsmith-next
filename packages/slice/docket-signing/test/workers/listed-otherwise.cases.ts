// A filing that is listed again once its entry was taken back: what the new entry says otherwise of contesting its edition.
import assert from "node:assert/strict";
import { readFiling, restateFiling } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { bodyOf, letterFiled, placed, prepared } from "./support.ts";
import { world } from "./world.ts";

const HOUR = 3_600_000;

export const Cases = casesObject({
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  "an owner is told before they sign which entry listed it last, where the two differ in whether it contests the edition":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const received = w.today();
      const { filing } = await letterFiled(w, of);
      const listing = { place: "filing", filing } as const;
      const before = async () => (await prepared(w, listing)).told.before;
      const states = (contests: boolean) =>
        ({
          kind: "response",
          case: of,
          edition: 1,
          reason: "They wrote to us.",
          inPlaceOf: null,
          homeDetails: "none",
          from: { who: "subject", name: "Dana Whitfield" },
          received,
          origin: "a letter by post",
          contests,
          namesPrivatePerson: false,
          where: { on: "public" },
        }) as const;
      const restated = async (contests: boolean) => {
        const { seen } = await w.done("ann", readFiling, { filing });
        const why = "We read it again.";
        await w.done("ann", restateFiling, { filing, seen, states: states(contests), why, copy: null });
      };
      const takenBack = async (entry: number) => {
        w.clock.advance(HOUR);
        await placed(w, { place: "take_back", case: of, entry, reason: "It was listed as what it isn't." });
      };
      assert.equal(await before(), null, "it was never listed");

      assert.equal((await placed(w, listing)).entry, 1);
      await takenBack(1);
      assert.equal(await before(), null, "the new entry says the same");
      await restated(false);
      const again = await prepared(w, listing);
      assert.deepEqual(again.told.before, { entry: 1, contests: true });
      assert.equal(bodyOf(again, "response").filedAs, undefined);

      assert.equal((await placed(w, listing)).entry, 3);
      await takenBack(3);
      await restated(true);
      assert.deepEqual(
        await before(),
        { entry: 3, contests: false },
        "the last one that listed it, and no earlier one",
      );
    },
});
