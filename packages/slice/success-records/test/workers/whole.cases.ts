// A whole case over the packages that write, check and hold one, with this package behind their slot: a rule that its owner
// puts in and one that they leave out, from the draft to the prepared case and to what ends it; and the same where a paper
// of the first may not be published.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { acknowledgeForCase, composeCase } from "@civicsmith/slice-case-checks";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import { readDraft, writeDraft } from "@civicsmith/slice-case-drafts";
import { checkHomeDetails, chooseCredit, homeDetails, readyEvidence } from "@civicsmith/slice-case-evidence";
import { checkCase, prepareCase, readPrepared } from "@civicsmith/slice-case-preparation";
import { draftFor, drawCopy, readReviewCopy } from "@civicsmith/slice-review-copies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { judged, officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import { draftOn, reviewCopiesOf } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { checkedText } from "../../../case-checks/test/workers/checked-text.ts";
import { readsOf, rulesOf } from "./given.ts";
import { day, event, laidIn, rested } from "./support.ts";
import { byHand, checksOf, wholeWorld } from "./whole-world.ts";

async function write(w: World, draft: string, words: Readonly<Record<string, unknown>>) {
  await rested();
  const { parts } = await w.done("ann", readDraft, { project: TIPS, draft });
  const puts = Object.entries(words).map(([part, one]) => ({
    ...{ part, words: one, began: null },
    over: parts[part as keyof typeof parts].stamp,
  }));
  await w.done("ann", writeDraft, { project: TIPS, draft, parts: puts } as unknown as ArgsOf<typeof writeDraft>);
}
function worded(question: string): Readonly<Record<string, unknown>> {
  const says = (text: string, as = "fact") => [{ text, cites: [{ to: "finding", question }], as, framedBy: null }];
  return {
    title: "The lease of the berth",
    addressed: { to: "The Harbor Board", for: "An answer in public" },
    area: "Harbors",
    says: says("The lease was not put to a vote."),
    why_this_subject: says("We chose it since nobody had asked.", "own_reason"),
    scope: says("It covers the one lease.", "own_reason"),
    acknowledgment: says("We could be wrong about the vote.", "opinion"),
    account: says("The lease was not put to a vote."),
    left_out: { sentences: says("We left out the rent.", "own_reason"), exclusions: [] },
    what_changed: says("We set the act beside the rule.", "own_reason"),
  };
}
const check = async (w: World, draft: string) => {
  await rested();
  return w.done("ann", checkCase, { project: TIPS, draft, opens: "closed" });
};
const ready = async (w: World, draft: string) => {
  const on = { project: TIPS, draft };
  const looked = new Set<string>();
  for (;;) {
    const { wants } = await check(w, draft);
    const papers = wants.flatMap((one) => (one.want === "home_details_check" ? [String(one.document)] : []));
    if (papers.length === 0) break;
    for (const document of papers) {
      assert.ok(!looked.has(document), "it is looked through once");
      looked.add(document);
      await rested();
      const { shown, found } = await w.done("ann", homeDetails, { ...on, document });
      const notPersonal = found.map(({ key }) => key);
      await w.done("ann", checkHomeDetails, {
        ...on,
        document,
        shown,
        notPersonal,
        marked: [],
        lists: false,
        publicAt: null,
      });
    }
  }
  await w.done("ann", readyEvidence, { ...on, after: null });
  await w.settle();
  for (const one of (await check(w, draft)).wants) {
    if (one.want === "marking_confirmed") continue;
    assert.equal(one.want, "self_attested_acknowledged", JSON.stringify(one));
    if (one.want !== "self_attested_acknowledged") continue;
    const of = { selfAttested: one.document, reason: "The clerk publishes nothing else." };
    await rested();
    await w.done("ann", acknowledgeForCase, { ...on, shown: one.shown as string, of });
  }
  const marking = (await check(w, draft)).wants.find((one) => one.want === "marking_confirmed");
  if (marking?.want !== "marking_confirmed") assert.fail("its marking isn't wanted");
  await rested();
  await w.done("ann", acknowledgeForCase, { ...on, shown: marking.shown as string, of: { marking: true } });
  await w.settle();
  await w.pass(SECOND);
};
/** A finding published before, two rules by which one act comes to opposite outcomes, and a draft of the next edition into
 *  which the one that was not followed is put. */
async function begun(w: World, isByHand = false) {
  const paper = await bring(w, "Item 7. The lease was signed.\n\nNo vote was taken.");
  await checkedText(w, paper.document, paragraph(0));
  const question = await opened(w, "Was the lease put to a vote?");
  await cited(w, question, { document: paper.document, place: paragraph(0) });
  const claim = "The lease was not put to a vote";
  await accepted(w, question, claim);
  await rested();
  await concludedFor(w, TIPS, question);
  await w.settle();
  const edition = await published(w, { project: TIPS, question, papers: [paper], claim });
  if (isByHand) byHand.add(w);
  const office = await officeOf(w);
  const act = await event(w, day("2024-06-03"));
  const findings = [{ from: "published", ...edition, finding: question } as const];
  const shownBy = [await passage(w, (await bring(w, "The minutes: the contract was signed.")).document)];
  const judge = async (list: "contracts" | "board", outcome: "noncompliant" | "compliant", of = act) => {
    await rested();
    const rule = await ruleOf(w, list, office);
    return { id: await judged(w, { event: of, office, findings, rule, shownBy }, outcome), rule };
  };
  const [broken, kept] = [await judge("contracts", "noncompliant"), await judge("board", "compliant")];
  const draft = await draftOn(w, [{ question }], edition.case);
  const on = { project: TIPS, draft, for: "publishing" } as const;
  await write(w, draft, { ...worded(question), rules: rulesOf(w, broken.id) });
  await w.done("ann", chooseCredit, { on, credit: { level: "team" }, reason: "It is the team's." });
  await ready(w, draft);
  return { draft, judge, broken, kept, edition };
}
const caseIn = (text: string | null): CaseDocument => value(readCaseDocument(text ?? "")) as CaseDocument;

export const Cases = casesObject({
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case with one rule put in and one left out is prepared with no fault, stays held by what is no matter of its act, and ends by what is":
    async (state, env) => {
      const w = wholeWorld(state, env);
      const { draft, judge, broken, kept } = await begun(w);
      const checked = await check(w, draft);
      assert.deepEqual([checked.wants, checked.faults], [[], []]);
      await rested();
      const { preparation } = await w.done("ann", prepareCase, {
        ...{ project: TIPS, draft, opens: "closed", noUndeclaredTie: true, over: checked.over as string },
      });
      await w.pass(SECOND);
      const read = async () => {
        await rested();
        return w.done("ann", readPrepared, { project: TIPS, preparation });
      };
      const held = await read();
      assert.deepEqual(held.state, { is: "held" });
      const doc = caseIn(held.text);
      assert.deepEqual(readsOf(doc), [["not_followed"]]);
      const [rule] = doc.determinations[0]?.rules ?? [];
      const { norm, citation } = kept.rule;
      const [left] = doc.leftOut?.rules ?? [];
      assert.deepEqual([left?.at, left?.norm, left?.citedAs, doc.leftOut?.others], [0, norm, citation, false]);
      assert.ok(left?.part && rule && !("none" in rule) && rule.part);
      const page = held.text ?? "";
      assert.ok(page.includes(`Left out of this case by its owners, though it points the other way`));
      // Nothing of the rule left out is in it but its name.
      const own = new Set(doc.materials.map(({ document }) => String(document)));
      assert.equal(own.has(kept.rule.document), false);

      await judge("contracts", "compliant", await event(w, day("2024-07-01")));
      await w.settle();
      assert.deepEqual((await read()).state, { is: "held" }, "of another act");
      await judge("contracts", "noncompliant");
      await w.settle();
      const over = (await read()).state;
      assert.deepEqual([over.is, "why" in over ? over.why : []], ["void", ["determination_changed"]]);
      assert.equal(broken.id === kept.id, false);
    },

  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
  "where a paper of a rule can't be published a case differs in what it says of that rule alone, and a review copy that rested on it falls":
    async (state, env) => {
      const w = wholeWorld(state, env);
      const { draft, broken, kept, edition } = await begun(w, true);
      // Composed as of one instant each time, so that nothing differs for the hour.
      const at = new Date(w.clock.now()).toISOString() as Instant;
      const compose = async () => {
        await rested();
        const ctx = await w.as("ann");
        const { draft: whole } = value(draftFor(reviewCopiesOf(w), ctx, TIPS, draft));
        const as = { case: edition.case, edition: edition.edition + 1 };
        const { text } = value(
          await composeCase(checksOf(w), ctx, { draft: whole as never, opens: "closed", as, attested: null, at }),
        );
        return caseIn(text);
      };
      const drawn = async () => {
        await rested();
        await w.done("ann", drawCopy, { project: TIPS, draft });
      };
      const copy = async () => {
        await rested();
        return w.done("ann", readReviewCopy, { project: TIPS, draft });
      };
      /** What a rule's own papers are, that the other doesn't rest on. */
      const papersOf = (one: string, other: string) => {
        const [its, theirs] = [one, other].map((id) => laidIn(w, id).map(({ document }) => String(document)));
        return {
          both: its?.filter((id) => theirs?.includes(id)) ?? [],
          own: its?.filter((id) => !theirs?.includes(id)) ?? [],
        };
      };
      const first = await compose();
      assert.deepEqual([readsOf(first), first.leftOut?.rules.length], [[["not_followed"]], 1]);
      await drawn();
      const copied = (await copy()).copy.evidence?.facts;
      assert.deepEqual(
        [readsOf({ determinations: copied?.determinations as never }), copied?.leftOut],
        [[["not_followed"]], first.leftOut],
      );

      // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
      // Of a paper that travels as a covered copy the outcome stands while the words that it was worked out from are there.
      const { own, both } = papersOf(kept.id, broken.id);
      const [contract] = both;
      const covers = async (para: number) => {
        const of = { project: TIPS, draft, document: contract as string };
        await rested();
        const { shown } = await w.done("ann", homeDetails, of);
        const marked = [{ what: "home_address", place: { at: "extent", extent: paragraph(para) } }];
        await w.done("ann", checkHomeDetails, {
          ...of,
          shown,
          notPersonal: [],
          marked,
          lists: false,
          publicAt: null,
        } as never);
        const doc = await compose();
        const [its] = doc.determinations[0]?.rules ?? [];
        const isCovered = doc.materials.some(({ travels }) => travels.as === "covered_copy");
        return [its && "none" in its ? its.none : its?.worked.states.is, isCovered];
      };
      assert.deepEqual(await covers(1), ["held_back", false]);
      assert.deepEqual(await covers(3), ["not_followed", true]);
      const { faults } = await check(w, draft);
      const before = await compose();
      // That the member took each from a counter says how it came, so the case passes its own checks and the published
      // record is asked, which finds one thing: the fingerprint of the covered paper is sealed, and the docket of this
      // world has no record to ask of which bytes that is, as the one in `app/plane` has (`digestsOfDocuments`).
      const sealed = before.materials.flatMap((one) => ("sealed" in one && one.sealed ? [one] : []));
      assert.deepEqual(
        sealed.map(({ document }) => String(document)),
        [contract],
      );
      assert.deepEqual(
        faults.map((fault) => [fault.check, "why" in fault ? fault.why : null, fault.material]),
        [["not_publishable", "bytes_unknown", sealed[0]?.sha256]],
      );
      assert.deepEqual(before.leftOut, first.leftOut);

      // Limited to this project, a paper counts here and may not be published: the rule that was left out is named no more.
      await drawn();
      await limit(w, own[0] as string, [TIPS]);
      assert.deepEqual(await compose(), {
        ...before,
        leftOut: { rules: [], evidence: [], suggestions: [], events: [], ends: [], others: true, othersAside: false },
      });
      assert.deepEqual((await copy()).copy.evidence, null, "it rested on what may be told no more");

      // The same of the rule that was put in.
      await limit(w, contract as string, [TIPS]);
      const { leftOut, ...after } = await compose();
      const [one] = after.determinations;
      const [rule] = one?.rules ?? [];
      assert.deepEqual([leftOut, rule && "none" in rule ? rule.none : null, rule?.rows], [undefined, "held_back", []]);
      const page = JSON.stringify(after);
      assert.equal(page.includes(contract as string), false);
      // An act that only a confidential paper dates is called by no day.
      assert.deepEqual(
        [one?.act.what, one?.act.when],
        ["An act (its kind, its day and what it concerned aren't given here)", null],
      );
      const moved = Object.keys(after).filter(
        (part) => JSON.stringify(after[part as "team"]) !== JSON.stringify(before[part as "team"]),
      );
      assert.deepEqual(moved, ["determinations", "materials", "searched"]);
    },
});
