// A certificate that two members say an office handed over, and whose own day is pointed at, or changed, only then: where it
// was written later than the day they say, their words count for nothing, and count again once its day is put right.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { agreeHanded, normStatement, sayHanded, takeBackHanded } from "../../contract.ts";
import { begun, type Lays, laid, laying, questionOf, read, whyOf } from "./support.ts";
import { answersOf, world } from "./world.ts";

// Its last paragraph gives its own day, and its first another.
const CERTIFIED = "Copied on 12 March 2026.\n\nI certify:\n\nNo vote was taken.\n\nDated 10 March 2026.";
const [COPIED, DATED] = [0, 3];
const FROM = "the Town Clerk's office";
const ON = "2026-03-11";
const FALLEN = { why: "before_its_day", day: "2026-03-12" };

/** The certificate laid as what the keeper wrote, its own day given by one of its paragraphs. */
const keeping = async (w: World, document: string, dated: number): Promise<Lays> => {
  const lays = await laying(w, document, "clerks_certificate", 2, [1]);
  return { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, dated) } } as never as Lays;
};
async function begin(w: World, dated: number) {
  const { of, contract: paper } = await begun(w);
  await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
  await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
  const { document } = await bring(w, CERTIFIED);
  const points = async (at: number) => laid(w, of, "approved_first", await keeping(w, document, at));
  await points(dated);
  const shown = async (who: "ann" | "bo" = "ann") =>
    questionOf(await read(w, of, who), "approved_first")?.laid.find(({ is }) => is === "stands")?.handed ?? null;
  const named = async () => ({ ...of, document: String(document), word: String((await shown())?.said?.act) });
  const why = async () => whyOf(await read(w, of), "approved_first");
  return { of, points, shown, named, why, say: { ...of, document: String(document), from: FROM, on: ON } };
}

export const Cases = casesObject({
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "two members' words fall as the paper is found to be of a later day, say so, and count again once its day is put right":
    async (state, env) => {
      const w = world(state, env);
      const { of, points, shown, named, why, say } = await begin(w, DATED);
      await w.done("ann", sayHanded, say);
      await w.done("bo", agreeHanded, await named());
      const ann = await w.as("ann");
      const told = () => {
        const out = normStatement(answersOf(w), ann, of, () => true);
        return out.ok
          ? out.value.states.from.answers.flatMap(({ keeper }) => keeper.map(({ of: its }) => its.had))
          : out.code;
      };
      const handed = { handed: { from: FROM, on: ON, agreed: true } };
      assert.deepEqual([await why(), (await shown())?.cannotBe, told()], [[], null, [handed]]);

      await points(COPIED);
      const fallen = await shown();
      assert.deepEqual([await why(), fallen?.cannotBe, told()], [["handing_unsaid"], FALLEN, ["otherwise"]]);
      assert.deepEqual([fallen?.said?.on, fallen?.agreed?.by], [ON, "bo"], "the words stand, and are shown");

      await points(DATED);
      assert.deepEqual([await why(), (await shown())?.cannotBe, told()], [[], null, [handed]]);
    },

  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a word of a day before the paper's own is neither taken nor agreed to, and the refusal names both days": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { points, shown, named, why, say } = await begin(w, DATED);
    await w.done("ann", sayHanded, say);
    await points(COPIED);
    const days = [
      { name: "value", value: ON },
      { name: "earliest", value: "2026-03-12" },
    ];
    const agreed = await w.ask("bo", agreeHanded, await named());
    assert.ok(!agreed.ok);
    assert.deepEqual([agreed.code, agreed.facts], ["handed_day_refused", days]);
    assert.deepEqual([(await shown("bo"))?.cannotBe, (await shown("bo"))?.mayAgree], [FALLEN, false]);

    await w.done("ann", takeBackHanded, await named());
    const said = await w.ask("ann", sayHanded, say);
    assert.ok(!said.ok);
    assert.deepEqual([said.code, said.facts], ["handed_day_refused", [{ name: "field", code: "on" }, ...days]]);
    assert.equal((await shown())?.said, null);

    await points(DATED);
    await w.done("ann", sayHanded, say);
    assert.equal((await shown("bo"))?.mayAgree, true);
    await w.done("bo", agreeHanded, await named());
    assert.deepEqual(await why(), []);
  },
});
