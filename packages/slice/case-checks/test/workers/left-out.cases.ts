// What a case says it leaves out of what the record holds against its claims, what its owners are told of that, that no
// conclusion conflicts with it, and that a case or a copy prepared before stands no more once any of it moved or went.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { LegRole } from "@civicsmith/slice-basis";
import type { LeftOutOfCase } from "@civicsmith/slice-case-document";
import {
  expungeFromQuestion,
  type ProposalsReadReader,
  sayWhetherAgainst,
  setAsideSuggestedVersion,
  suggestVersion,
  withdrawLeg,
} from "@civicsmith/slice-citing";
import { sayHowTheyDiffer } from "@civicsmith/slice-contradiction-acts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, aiIn, DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { cited, citingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { composed, drafted, finding, type Id, judged, kept, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "The Board met in May.\n\nThe lease was approved without a vote.";
const MEMO = "A vote was taken by letter.\n\nEach member answered.\n\nThe letters were counted.";
const CLAIM = "The lease was approved without a vote";
const REASON = "It is of another lease.";
const NOTHING = { rules: [], evidence: [], suggestions: [], events: [], ends: [], others: false, othersAside: false };
const ground = { ground: "unlawful_to_hold" } as const;

/** What an AI had read as it suggested, which a world has no assistant to tell: nothing but what its suggestion names. */
function readNothingMore(w: World): void {
  const { given } = citingOf(w) as unknown as { readonly given: { proposalsRead: ProposalsReadReader } };
  given.proposalsRead = (_, proposals) => proposals.map(() => ({ read: [], cut: false }));
  w.here.seesRuns = () => true;
}
const AI = aiIn(TIPS as Id<string>);
type Leg = { readonly document: string; readonly at: number; readonly note: string | null };
/** Has somebody suggest an account of a question by one passage, and answers the proposal's id. */
async function suggested(w: World, who: Who, question: string, role: LegRole, claim: string | null, leg: Leg) {
  const { document, at, note } = leg;
  const legs = [{ rests: { document, place: paragraph(at) }, role, note, limited: false }];
  const account = { question, derivedFrom: null, name: `Account ${at}`, description: "What it shows.", legs, claim };
  const { proposal } = await w.done(who, suggestVersion, { request: null, proposal: account });
  await w.pass(SECOND);
  return proposal ?? assert.fail("it was not held");
}
const aside = (w: World, proposal: string, reason: string | null = REASON) =>
  w.done("ann", setAsideSuggestedVersion, { proposal, reason });
/** A finding that rests on the minutes, a draft of its case, and that case composed as often as is asked. */
async function begun(w: World) {
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  const { document: memo } = await capture(w, "https://port.example.gov/memo", MEMO);
  const question = await finding(w, [{ document, place: paragraph(1) }], {}, CLAIM);
  const draft = await drafted(w, [question], [document]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const compose = async () => {
    await w.pass(SECOND);
    return composed(w, draft, { as }, "ann", worded(question));
  };
  const copied = async (made: C.CaseComposed) => {
    const composer = composerOf(checksOf(w) as unknown as State);
    const { rests } = value(await composer.compose(await w.as("ann"), made.asked.draft));
    return () => composer.stands(rests);
  };
  return { document, memo, question, compose, copied };
}
/** What moved of a prepared case, asked of no caller: whether what it leaves out did, and whether something went. */
function moved(w: World, of: C.CaseKept): readonly [boolean, boolean] {
  const { causes, expunged } = C.whatMoved(checksOf(w), of, null);
  return [causes.includes("left_out_changed"), expunged];
}
const leftOut = ({ document }: C.CaseComposed): LeftOutOfCase | null =>
  document === null ? assert.fail("the case has no text") : (document.leftOut ?? null);
const told = async (w: World, of: C.CaseComposed) =>
  (await judged(w, of)).notices.flatMap((one) =>
    one.notice === "evidence_left_out" ? [[one.finding, one.of, one.from, one.named]] : [],
  );
const NAMES = new Set(["left_out_inconsistent", "left_out_misstated", "conclusion_contradicted"]);
const faults = async (w: World, of: C.CaseComposed | C.CaseKept) =>
  (await judged(w, of)).faults.filter(({ check }) => NAMES.has(check));

export const Cases = casesObject({
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a case names what was connected against its claim and what was set aside, though withdrawn since, and stands no more once either moves or goes":
    async (state, env) => {
      const w = world(state, env);
      readNothingMore(w);
      const { document, memo, question, compose, copied } = await begun(w);
      const key = findingKey(question);
      const first = await compose();
      assert.equal(leftOut(first), null);
      const before = kept(first);
      assert.deepEqual(moved(w, before), [false, false]);

      // What cuts against the claim, connected and withdrawn again, is left out by name, and each owner is told. So is a
      // document as a whole, though the case cites one paragraph of it as support.
      for (const place of [
        { document: memo, place: paragraph(0) },
        { document, place: null },
      ]) {
        const leg = await cited(w, question, place, { role: "cuts_against" });
        await w.pass(SECOND);
        assert.deepEqual(moved(w, before), [true, false]);
        await w.done("ann", withdrawLeg, { question, leg, reason: REASON });
      }
      const last = C.judgeCaseNow(checksOf(w), await w.as("ann"), before, null);
      assert.ok(last.faults.some(({ check }) => check === "left_out_misstated"));
      const second = await compose();
      const { evidence, ...rest } = leftOut(second) ?? assert.fail("it says nothing");
      assert.deepEqual(rest, { rules: [], suggestions: [], events: [], ends: [], others: false, othersAside: false });
      assert.deepEqual(
        evidence.map(({ finding: on, thing }) => [on, thing.is === "document" && thing.place === null]),
        [
          [key, false],
          [key, true],
        ],
      );
      for (const [at, name] of ["memo", "minutes"].entries())
        assert.ok(JSON.stringify(evidence[at]?.thing).includes(name), name);
      assert.deepEqual(await told(w, second), [
        [question, memo, "withdrawn", true],
        [question, document, "withdrawn", true],
      ]);
      assert.deepEqual(await faults(w, second), []);
      const held = kept(second);
      assert.deepEqual(moved(w, held), [false, false]);
      const copy = await copied(second);
      assert.equal(copy(), true);

      // An AI's suggestion against the same claim is told apart from it once it was set aside, and never as evidence.
      const note = "They were counted.";
      const proposal = await suggested(w, AI, question, "cuts_against", CLAIM, { document: memo, at: 2, note });
      await aside(w, proposal);
      assert.deepEqual(moved(w, held), [true, false]);
      const third = await compose();
      const said = leftOut(third) ?? assert.fail("it says nothing");
      assert.deepEqual(
        said.suggestions.map(({ things, ...one }) => [one, things.map(({ says }) => says)]),
        [[{ finding: key, by: "ai", claim: null, reason: REASON }, [note]]],
      );
      assert.deepEqual([said.evidence, said.othersAside], [evidence, false]);
      assert.deepEqual(
        (await faults(w, held)).map(({ check }) => check),
        ["left_out_misstated"],
      );
      const later = kept(third);
      const next = await copied(third);
      assert.equal(next(), true);

      // Its words removed for good, whatever gives them stands no more, and what only names the memo does until that goes.
      const { seen } = await w.done("ann", readQuestion, { question });
      const places = [{ at: "version", version: proposal }] as const;
      await w.done("ann", expungeFromQuestion, {
        question,
        seen,
        places,
        ground,
        reason: "It names a child.",
      });
      await w.settle();
      assert.deepEqual([next(), moved(w, later)], [false, [true, true]]);
      assert.deepEqual([copy(), moved(w, held)[1]], [true, false]);
      await w.done("ann", expungeDocument, { document: memo, ground, reason: "It names a child." });
      await w.settle();
      assert.deepEqual([copy(), moved(w, held)], [false, [true, true]]);
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  "a conclusion that something left out contradicts is refused to its owners, and so is one that rests on it, until the conflict is resolved":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: letter } = await capture(w, "https://port.example.gov/letter", "One was of pier two.");
      const beneath = await finding(w, [document], {}, CLAIM);
      const other = await finding(w, [document], {}, "It was put to a vote");
      const on = { target: { kind: "inquiry", inquiry: beneath } };
      const above = await finding(w, [on], {}, "The lease does not bind the port");
      const onThat = { target: { kind: "inquiry", inquiry: above } };
      const top = await finding(w, [onThat], {}, "The port may leave the lease");
      const conclusion = { conclusion: { question: beneath, project: TIPS } };
      const candidate = await conflict(w, conclusion, { claim: { question: other, version: "first" } });
      await w.pass(SECOND);
      const drafts: string[] = [];
      for (const one of [beneath, above, top]) drafts.push(await drafted(w, [one], [document]));
      const refused = async () => {
        await w.pass(SECOND);
        const found = [];
        for (const draft of drafts)
          for (const one of await faults(w, await composed(w, draft)))
            found.push([one.check, one.told, "finding" in one ? one.finding : null]);
        return found;
      };
      // What nobody connected against the claim is disclosed as any conflict is, and refuses nothing.
      assert.deepEqual(await refused(), []);

      // An unpublished question can't be named, so all that is said is that something was left out.
      const against = { target: { kind: "inquiry", inquiry: other } };
      await cited(w, beneath, against, { role: "cuts_against" });
      const contradicted = [beneath, above, top].map((one) => ["conclusion_contradicted", "owners", findingKey(one)]);
      assert.deepEqual(await refused(), contradicted);
      const [draft = ""] = drafts;
      assert.deepEqual((await composed(w, draft)).evidence.facts.leftOut, { ...NOTHING, others: true });

      // That a member says how the two differ, with nothing that shows it, changes nothing; what shows it does.
      const differ = (shownBy: ArgsOf<typeof sayHowTheyDiffer>["respects"][number]["shownBy"]) => {
        const respects = [{ respect: "scope", accepted: null, shownBy }] as const;
        const said = { a: "Of pier one.", b: "Of pier two." };
        return w.done("ann", sayHowTheyDiffer, { candidate, respects, words: "One was of pier two.", said });
      };
      await differ([]);
      assert.deepEqual(await refused(), contradicted);
      await differ([{ passage: { document: letter, place: paragraph(0) } }]);
      assert.deepEqual(await refused(), []);
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:m3nb22 — A count is a disclosure
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "of what isn't open to all the project a case says nothing, whoever prepares it, and of what may not be named only that something was left out":
    async (state, env) => {
      const w = world(state, env);
      readNothingMore(w);
      const { memo, question, compose } = await begun(w);
      const before = kept(await compose());

      // Ann, who prepares the case, sees a paper limited to another project of hers.
      const paper = async (limitedTo: readonly Id<string>[] | null, name: string) =>
        (await bring(w, `A vote was taken, as ${name} has it.\n\nIt was counted.`, { name, limitedTo })).document;
      const dues = await paper([DUES as Id<string>], "dues.txt");
      const against = { role: "cuts_against", limited: true } as const;
      await cited(w, question, { document: dues, place: paragraph(0) }, against);
      assert.deepEqual(moved(w, before), [false, false]);
      const silent = await compose();
      assert.deepEqual([leftOut(silent), await told(w, silent)], [null, []]);

      // One limited to this very project is open to all of it, and may not be published.
      const tips = await paper([TIPS as Id<string>], "tips.txt");
      await cited(w, question, { document: tips, place: paragraph(0) }, against);
      assert.deepEqual(moved(w, before), [true, false]);
      const flagged = await compose();
      assert.deepEqual(leftOut(flagged), { ...NOTHING, others: true });
      assert.deepEqual(await told(w, flagged), [[question, tips, "basis", false]]);

      // What a suggestion says of a paper that wasn't public, and that nobody looked through, may repeat what stands there.
      const given = await paper(null, "given.txt");
      const leg = { document: given, at: 1, note: "It was counted." };
      const proposal = await suggested(w, "ann", question, "cuts_against", CLAIM, leg);
      await aside(w, proposal);
      assert.deepEqual(leftOut(await compose()), { ...NOTHING, others: true, othersAside: true });

      // Another answer is named once an owner said that it speaks against the claim, and it was set aside.
      const claim = "A vote was taken by letter";
      const answer = await suggested(w, AI, question, "supports", claim, { document: memo, at: 0, note: null });
      const waiting = await compose();
      const prepared = kept(waiting);
      assert.deepEqual(leftOut(waiting)?.suggestions, []);
      const word = { project: TIPS, version: "first", proposal: answer, against: true };
      await w.done("ann", sayWhetherAgainst, word);
      assert.deepEqual(moved(w, prepared), [true, false]);
      assert.deepEqual(leftOut(await compose())?.suggestions, [], "one still to be decided on is told of nowhere");
      await aside(w, answer, null);
      assert.deepEqual(
        leftOut(await compose())?.suggestions.map(({ things, ...one }) => [one, things.map(({ says }) => says)]),
        [[{ finding: findingKey(question), by: "ai", claim, reason: null }, [null]]],
      );
    },
});
