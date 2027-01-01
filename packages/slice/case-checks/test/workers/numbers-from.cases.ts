// Where a case says that each published number of an act's office stands: a document is named as anything else that the
// case needn't carry, and of one that may not be named it says that it isn't, and no more.
import assert from "node:assert/strict";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { determinedOn, RULE } from "./ruled.ts";
import { choosing, composed, drafted, finding, type Id, judged, kept, worded } from "./support.ts";
import { NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const SCHEME = "port-ellery/office/number";

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "beside each number of an office a case names the document it was read in, listed or not, or says that it isn't named":
    async (state, env) => {
      const w = world(state, env);
      const { document: lease } = await capture(w, "https://port.example.gov/lease", "The lease runs for ten years.");
      const { document: register } = await capture(
        w,
        "https://port.example.gov/offices",
        "The Board has the number 12-7.",
      );
      const limited = { name: "tips.txt", limitedTo: [TIPS] };
      const { document: tip } = await bring(w, "The Board has the number 12-9 too.", limited);
      const question = await finding(w, [lease]);
      const draft = await drafted(w, [question], [lease]);

      const from = [
        ["12-7", register],
        ["12-8", lease],
        ["12-9", tip],
      ] as const;
      const numbers = from.map(([number]) => ({ scheme: SCHEME, value: number }));
      const made = determinedOn(question);
      const office = { ...made.act.named.office, numbers };
      const one = { ...made, act: { ...made.act, named: { ...made.act.named, office } } };
      const determination = one.determination as Id<string>;
      const act = { determination, event: null, from: [], zone: null, fits: null };
      const given = (documents: typeof from) => {
        const numbered = documents.map(([number, document]) => ({
          ...{ scheme: SCHEME, value: number, document: document as Id<string> },
        }));
        slotsOf(w).determined = { ...NOTHING_DETERMINED, determinations: [one], acts: [{ ...act, numbered }] };
      };
      given(from);
      const words = choosing([{ determination, norm: RULE, portion: null }], worded(question));
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const compose = async () => {
        await w.pass(SECOND);
        return composed(w, draft, { as }, "ann", words);
      };
      const case_ = await compose();
      const document = case_.document ?? assert.fail(`it has no text: ${JSON.stringify(case_.wants)}`);
      const listed = document.materials.map(({ sha256 }) => String(sha256));
      const told = (document.determinations[0]?.act.numbersFrom ?? []).map(({ value: number, paper }) => [
        number,
        paper?.is === "document" && [paper.title.includes("offices"), listed.includes(paper.sha256), paper.place],
      ]);
      assert.deepEqual(told, [
        ["12-7", [true, false, null]],
        ["12-8", [false, true, null]],
        ["12-9", false],
      ]);
      assert.ok(!JSON.stringify(document).includes("tips.txt"));

      // A case prepared says what it said while nothing changed, and no more once another document gives the number.
      const held = kept(case_);
      const isMisstated = async () =>
        (await judged(w, held)).faults.some(({ check }) => check === "determination_misstated");
      assert.equal(await isMisstated(), false);
      given([["12-7", lease], from[1], from[2]]);
      assert.equal(await isMisstated(), true);
    },
});
