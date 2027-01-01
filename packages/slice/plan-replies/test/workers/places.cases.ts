// The place of the passage that a proposed option's date rests on: kept as it was read, under none of the words it was
// sent with; and a date that cites nothing where it must is refused, as is one whose passage lies outside its document.
import assert from "node:assert/strict";
import { type OptionProposal, openPlan } from "@civicsmith/slice-plans";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { optionProposals, PLAN_REPLIES_PACKAGE, proposeOption } from "../../contract.ts";
import { world, ZONE } from "./world.ts";

const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "an option that an AI proposes names a date's passage by the place's own form, and never by words that were sent":
    async (state, env) => {
      const { w } = world(state, env);
      const { question } = await oneOfEach(w);
      const title = { words: "Have the leases published", drafted: null };
      const matters = [{ about: { question, infraction: true }, arose: null }];
      const { plan } = await w.done("ann", openPlan, { project: TIPS, title, matters });
      const [matter] = plan.about;
      assert.ok(matter);
      const { document } = await bring(w, "The office will publish it on 1 March 2027.");
      const resting = (cites: unknown) => {
        const basis = {
          basis: "commitment",
          date: { value: "2027-03-01", precision: "day", zone: ZONE },
          cites,
        } as Extract<OptionProposal["states"]["dates"][number]["basis"], { readonly basis: "commitment" }>;
        return { says: "They publish it", basis };
      };
      const dated = (cites: unknown) => ({
        request: null,
        proposal: {
          plan: plan.plan,
          states: {
            ...{ summary: "Ask who signed", detail: null, category: "legal", serves: [matter.matter], to: null },
            ...{ dates: [resting(cites)], tier: "file_freely", lobbies: null, takesUp: null },
          },
          ...{ why: "Nothing was published in May.", from: [question] },
        } satisfies OptionProposal,
      });
      await w.done(aiIn(TIPS), proposeOption, dated({ document, extent: { kind: "doc-para", ref: WORDS, para: 0 } }));
      const { proposals } = await w.done("ann", optionProposals, { plan: plan.plan, run: null });
      assert.deepEqual(
        proposals.map(({ states }) => states?.states.dates),
        [[resting({ document, extent: paragraph(0) })]],
      );
      assert.deepEqual(w.keeps(PLAN_REPLIES_PACKAGE, WORDS), []);
      assert.equal(await w.refused("ann", proposeOption, dated(null)), "basis_malformed");
      const far = dated({ document, extent: paragraph(9_000) });
      assert.equal(await w.refused("ann", proposeOption, far), "basis_malformed");
    },
});
