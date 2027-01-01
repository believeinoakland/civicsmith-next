// What a case says of an event, on its timeline or as what met a duty, where a paper limited to another project dates it too:
// the day by the project's own papers, whoever composes it, with word that a record not shown disagrees where that paper
// gives another; and nothing of the kind where it gives the same.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { conclude, drawOn } from "@civicsmith/slice-project-stances";
import { drawCaseId } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { lookedAt } from "./judged-act.ts";
import { derivedOf, dutyOf, matched } from "./matched-duty.ts";
import { attested, conflicts, day, disclosed, first, saysIt, stated } from "./rules-by.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, type Rests, wants, worded } from "./support.ts";
import { world } from "./world.ts";

const board = async (w: World) =>
  (await w.done("ann", createEntity, { kind: "office", label: "Port Board", aliases: [] })).entity;
/** An event of the office that a public page states with its day. */
async function happened(w: World, kind: string, on: string, office: string) {
  const { document } = await capture(w, `https://port.example.gov/${kind}`, `The ${kind} was on ${on}.`);
  const passage = first(document);
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind, status: "scheduled", passage, directness: "direct", where: null, concerns: [office], within: null },
    date: { passage, kind: "meeting", value: day(on), method: "typed" },
  } as never);
  return { event: String(id), document };
}
/** A finding on these, and its case, composed by an owner as often as is asked. */
async function caseOn(w: World, rests: readonly Rests[], documents: readonly string[], about: readonly object[]) {
  const question = await finding(w, rests, { about: about as never });
  const draft = await drafted(w, [question], documents);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const compose = async (who: Who = "ann", words: object = {}) => {
    await pause();
    await w.pass(SECOND);
    return composed(w, draft, { as }, who, { ...worded(question), ...words });
  };
  return { question, draft, compose };
}
/** A finding on a page and, knowingly, on a paper that is limited to another project, which this project concludes on so. */
async function onLimited(w: World, page: string, paper: string, about: readonly object[]): Promise<string> {
  const question = await opened(w, "When did the Board meet?", { about: about as never });
  const limited = true;
  const legs = [
    await cited(w, question, { document: page, place: paragraph(0) }),
    await cited(w, question, { document: paper, place: paragraph(0) }, { limited }),
  ];
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", writeVersion, {
    ...{ question, seen, derivedFrom: null, name: "first", description: "the account", claim: "The Board met in May" },
    ...{ legs, grounds: [], regroupedWhy: null, drafted: null, limited },
  } as never);
  const moving = { question, version: "first", to: "accepted", reason: "It is how it stands.", limited };
  await w.done("ann", moveVersion, moving as never);
  await w.settle();
  const { stance } = await w.done("ann", drawOn, { project: TIPS, question } as never);
  await w.done("ann", conclude, {
    ...{ project: TIPS, question, version: "first", falsifier: { none: true }, falsifierDrafted: null },
    ...{ againstOffice: { against: false }, comment: null, limited, seen: null, was: stance.act },
  } as never);
  await w.settle();
  return question;
}
/** What each owner is told of a paper that gives the event another day: the same case, and one conflict, at the place given,
 *  which one acknowledges for all; and that it is void once that paper is open. `flagged` is of a finding with a leg that
 *  names the event: the record flags that one too, whoever may see the paper. */
async function disagrees(
  w: World,
  { question, draft, compose }: Awaited<ReturnType<typeof caseOn>>,
  {
    hidden,
    before,
    told,
    end,
    flagged = false,
  }: { hidden: string; before: C.CaseComposed; told: object; end: object; flagged?: boolean },
) {
  assert.deepEqual(lookedAt(w, kept(before)), [[...(flagged ? ["finding_moved"] : []), "conflict_moved"], false]);
  for (const [who, unseen] of [
    ["ann", false],
    ["bo", true],
  ] as const) {
    const made = await compose(who);
    assert.deepEqual(disclosed(made), [told], who);
    const its = conflicts(made).map((one) => [one.stated, one.unseen, one.end]);
    assert.deepEqual(its, [["record_not_shown", unseen, end]], who);
    alike(made, before, hidden);
  }
  const [one] = conflicts(await compose("bo"));
  const act = { project: TIPS, draft, shown: String(one?.shown) };
  await w.done("ann", C.acknowledgeForCase, { ...act, of: { conflict: String(one?.conflict), finding: question } });
  await w.settle();
  const made = await compose();
  assert.deepEqual([wants(made), disclosed(made)], [wants(before), [told]]);
  assert.deepEqual(lookedAt(w, kept(made)), [[], false]);
  await w.done("ann", openToTeam, { documents: [hidden], reason: "They let me." });
  await w.settle();
  const [causes] = lookedAt(w, kept(made));
  assert.ok((causes as readonly string[]).includes("conflict_moved"));
}
/** That a case states its chain and its timeline as it did before, and has nothing of a paper. */
function alike(made: C.CaseComposed, before: C.CaseComposed, hidden: string) {
  const stating = ({ evidence: { facts } }: C.CaseComposed) => [facts.chain, facts.timeline];
  assert.deepEqual(stating(made), stating(before));
  assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden));
}

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a paper of another project on the event that met a duty keeps no owner from the case and voids none where it gives the same day, and is one conflict at the leg where it gives another":
    async (state, env) => {
      const w = world(state, env);
      const office = await board(w);
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const duty = await dutyOf(w, office, await normIn(w, code, {}));
      const visit = await happened(w, "inspection", "2026-11-20", office);
      await matched(w, duty, visit.event);
      const target = { target: await derivedOf(w, duty, "metBy") } as never;
      const on = await caseOn(w, [target], [code, visit.document], []);
      const before = await on.compose();
      assert.deepEqual([disclosed(before), lookedAt(w, kept(before))], [[], [[], false]]);

      // Bo chose no credit for publishing, which is lacking before as after.
      const lacking = { ann: wants(before), bo: wants(await on.compose("bo")) };
      const same = await saysIt(w, visit.event, "2026-11-20", DUES);
      assert.deepEqual(lookedAt(w, kept(before)), [[], false]);
      for (const who of ["ann", "bo"] as const) {
        const made = await on.compose(who);
        assert.deepEqual([wants(made), disclosed(made)], [lacking[who], []], who);
        alike(made, before, same);
      }

      const hidden = await saysIt(w, visit.event, "2026-11-25", DUES);
      const at = { to: "leg", finding: findingKey(on.question), leg: 0 };
      const told = stated(on.question, at, "an inspection of 2026-11-20, concerning Port Board");
      await disagrees(w, on, { hidden, before, told, end: { rule: null, at: { leg: 0 } }, flagged: true });
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an event of the timeline stands there by the project's own papers for every owner, and another day of it by such a paper is one conflict, which goes with the event":
    async (state, env) => {
      const w = world(state, env);
      const office = await board(w);
      const { event, document } = await happened(w, "meeting", "2026-05-02", office);
      const on = await caseOn(w, [{ document, place: paragraph(0) }], [document], [{ entity: office }]);
      const before = await on.compose();
      const what = "A meeting, concerning Port Board.";
      assert.deepEqual(
        before.evidence.facts.timeline?.theyDid.map((one) => [one.when?.value, one.what]),
        [["2026-05-02", what]],
      );
      const same = await saysIt(w, event, "2026-05-02", DUES);
      assert.deepEqual(lookedAt(w, kept(before)), [[], false]);
      const made = await on.compose();
      assert.deepEqual(disclosed(made), []);
      alike(made, before, same);

      const hidden = await saysIt(w, event, "2026-05-09", DUES);
      const without = await on.compose("ann", { timeline_out: [{ key: "out", event }] });
      assert.deepEqual([disclosed(without), without.evidence.facts.timeline?.theyDid], [[], []]);
      const told = stated(on.question, { to: "timeline", lane: "they_did", item: 0 }, what);
      await disagrees(w, on, { hidden, before, told, end: { rule: null, at: { event } } });
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "a paper that is limited to another project and that the case carries is no record not shown, though it gives the event another day; one that it doesn't carry is":
    async (state, env) => {
      const w = world(state, env);
      const office = await board(w);
      const { event, document: page } = await happened(w, "meeting", "2026-05-02", office);
      const { document: paper } = await bring(w, "It was on 2026-05-09, as I was told.", { limitedTo: [DUES] });
      await attested(w, event, "2026-05-09", paper);
      const question = await onLimited(w, page, paper, [{ entity: office }]);
      const draft = await drafted(w, [question], [page, paper]);
      const told = async () => {
        await pause();
        await w.pass(SECOND);
        const made = await composed(w, draft);
        const days = made.evidence.facts.timeline?.theyDid.map(({ when }) => when?.value);
        return [made.evidence.facts.materials?.some((one) => one.document === paper), days, disclosed(made).length];
      };
      assert.deepEqual(await told(), [true, ["2026-05-02"], 0]);
      const { document: other } = await bring(w, "It was on 2026-05-11, I hear.", { limitedTo: [DUES] });
      await attested(w, event, "2026-05-11", other);
      await w.settle();
      assert.deepEqual(await told(), [true, ["2026-05-02"], 1]);
    },
});
