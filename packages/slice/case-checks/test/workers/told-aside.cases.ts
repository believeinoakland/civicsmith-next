// What an owner is told of each suggestion that was set aside against a claim of the case: whether the case names it, says
// only that there was one, or says nothing of it; and, of one they may not see, nothing at all. And that every owner who
// reads a prepared case is shown what seems to be marked wrongly in it.
import assert from "node:assert/strict";
import { type ProposalsReadReader, setAsideSuggestedVersion, suggestVersion } from "@civicsmith/slice-citing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { citingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import type * as C from "../../contract.ts";
import { composed, drafted, finding, type Id, judged, kept, worded } from "./support.ts";
import { world } from "./world.ts";

const MINUTES = "The Board met in May.\n\nThe lease was approved without a vote.";
const CLAIM = "The lease was approved without a vote";
const OPINION = "The Board doesn't care about the shops.";
const AI = aiIn(TIPS as Id<string>);

/** What an AI had read as it suggested, which a world has no assistant to tell: nothing but what its suggestion names; of
 *  each in `cut`, that something it had read is missing now. */
function read(w: World, cut: ReadonlySet<string>): void {
  const { given } = citingOf(w) as unknown as { readonly given: { proposalsRead: ProposalsReadReader } };
  given.proposalsRead = (_, proposals) => proposals.map((one) => ({ read: [], cut: cut.has(one) }));
  w.here.seesRuns = () => true;
}
/** Has somebody suggest what speaks against the claim, by the first paragraph of a document, and Ann set it aside. */
async function setAside(w: World, who: Who, question: string, document: string, name: string, limited = false) {
  const leg = { rests: { document, place: paragraph(0) }, role: "cuts_against", note: null, limited } as const;
  const account = { question, derivedFrom: null, name, description: "What it shows.", legs: [leg], claim: CLAIM };
  const { proposal } = await w.done(who, suggestVersion, { request: null, proposal: account });
  await w.pass(SECOND);
  const id = proposal ?? assert.fail("it was not held");
  await w.done("ann", setAsideSuggestedVersion, { proposal: id, reason: null });
  await w.pass(SECOND);
  return id;
}
const told = ({ notices }: C.CaseJudged) => ({
  aside: notices.flatMap((one) =>
    one.notice === "suggestion_aside" ? [[one.suggestion, one.machine, one.rests, one.told]] : [],
  ),
  seems: notices.flatMap((one) => (one.notice === "marking_seems" ? one.seems : [])),
});

export const Cases = casesObject({
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:m3nb22 — A count is a disclosure
  "each owner is told what the case says of each suggestion set aside that they may see, and what seems to be marked wrongly":
    async (state, env) => {
      const w = world(state, env);
      const cut = new Set<string>();
      read(w, cut);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: memo } = await capture(w, "https://port.example.gov/memo", "A vote was taken by letter.");
      const question = await finding(w, [{ document, place: paragraph(1) }], {}, CLAIM);
      const draft = await drafted(w, [question], [document]);

      const paper = async (name: string, limitedTo: readonly Id<string>[] | null) =>
        (await bring(w, `A vote was taken, as ${name} has it.`, { name, limitedTo })).document;
      const named = await setAside(w, AI, question, memo, "By letter");
      // Nobody has looked through a paper that wasn't public, so the case can't say what was set aside.
      const given = await paper("given.txt", null);
      const unnamed = await setAside(w, "ann", question, given, "By a paper");
      // Ann sees what is limited to another project of hers, and Bo doesn't.
      const dues = await paper("dues.txt", [DUES as Id<string>]);
      const limited = await setAside(w, "ann", question, dues, "By the dues", true);
      const missing = await setAside(w, AI, question, memo, "By what went");
      cut.add(missing);

      const account = [{ text: OPINION, cites: [], as: "opinion", framedBy: null }];
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const prepared = kept(await composed(w, draft, { as }, "ann", { ...worded(question), account }));
      (w.here.projects.get(TIPS) ?? assert.fail("no project")).owners.add("bo");
      const seems = [{ at: "account[0].text", as: "opinion", says: OPINION, why: ["reads_as_fact"] }];
      const [first, second, third, fourth] = [
        [named, true, [memo], "named"],
        [unnamed, false, [given], "unnamed"],
        [limited, false, [dues], "limited"],
        [missing, true, [memo], "cut"],
      ];
      assert.deepEqual(told(await judged(w, prepared)), { aside: [first, second, third, fourth], seems });
      assert.deepEqual(told(await judged(w, prepared, "bo")), { aside: [first, second, fourth], seems });
    },
});
