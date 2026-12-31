// The owners' agreement to a prepared case: who is asked, who may answer, what each is shown and told, and whose
// agreement a signature waits for.
import assert from "node:assert/strict";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { sayWhetherAgainst, suggestVersion } from "@civicsmith/slice-citing";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, MINE, member, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { checkedText } from "../../../case-checks/test/workers/checked-text.ts";
import { determinedOn } from "../../../case-checks/test/workers/ruled.ts";
import * as C from "../../contract.ts";
import {
  draftReady,
  filesOf,
  finding,
  type Id,
  MINUTES,
  pause,
  prepare,
  publish,
  readBack,
  ready,
  write,
} from "./support.ts";
import { NOTHING_DETERMINED, preparationOf, slotsOf, world } from "./world.ts";

const project = TIPS as Id<string>;
const PACKAGE = C.CASE_PREPARATION_PACKAGE;
const WORDS = "It leaves out that the Board was asked twice.";

const ownersIn = (w: World) => w.here.projects.get(TIPS)?.owners ?? assert.fail("it has no such project");
const agree = async (w: World, who: Who, preparation: string) => {
  await w.pass(SECOND);
  return w.done(who, C.agreeToCase, { project: TIPS, preparation });
};
const object = async (w: World, who: Who, preparation: string, objection = WORDS) => {
  await w.pass(SECOND);
  return w.done(who, C.withholdAgreement, { project: TIPS, preparation, objection });
};
const awaited = async (w: World, preparation: string, since: string | null = null) => {
  const looks = await C.ownersLooked(preparationOf(w), project);
  return C.ownersAwaited(preparationOf(w), project, preparation as never, since as never, looks);
};
const agreedCases = async (w: World, who = "ann") =>
  (await C.agreedCasesOf(preparationOf(w), project, who as never)).map((one) => one.preparation);
const told = ({ owners }: Pick<C.PreparedShown, "owners">) => owners.map(({ owner, stands }) => [owner, stands]);
/** What the agreement puts before a member: what is said, of whom, and whom it is addressed to. */
const itemsOf = async (w: World, who: Who) =>
  (await w.items(who, PACKAGE)).map(({ summary, addressed }) => [
    summary.code,
    summary.values.by,
    (addressed as readonly { readonly member: string }[]).map((one) => one.member),
  ]);

export const Cases = casesObject({
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:cg6zej — Publication ceremony
  "each owner but whoever prepared a case is asked to agree to it, and a signature waits until all of them do": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.members.set("dee", member({ administers: true }));
    const { draft } = await ready(w);
    const { preparation, owners } = await prepare(w, draft);
    // A sole owner agrees by signing, and nobody is told anything.
    assert.deepEqual(
      [owners, await awaited(w, preparation), await agreedCases(w), await itemsOf(w, "ann")],
      [[], [], [], []],
    );
    assert.equal(await awaited(w, "PREP-2026-zzzzzzzzzzzzzzzz"), null);

    const named = { project: TIPS, preparation };
    const codes = async (who: Who) => [
      await w.refused(who, C.agreeToCase, named),
      await w.refused(who, C.withholdAgreement, { ...named, objection: WORDS }),
    ];
    const both = (code: string) => [code, code];
    assert.deepEqual(await codes("bo"), both("not_an_owner"));
    assert.deepEqual(await codes("dee"), both("preparation_unknown"));
    assert.deepEqual(await codes({ unsigned: "ann" }), both("not_a_session"));
    assert.deepEqual(await codes("ann"), both("agrees_by_signing"));

    ownersIn(w).add("bo").add("cy");
    await pause();
    assert.deepEqual(told(await readBack(w, preparation)), [
      ["bo", "asked"],
      ["cy", "asked"],
    ]);
    assert.deepEqual(await awaited(w, preparation), ["bo", "cy"]);
    for (const who of ["bo", "cy"]) assert.deepEqual(await itemsOf(w, who), [["agreement_asked", "ann", ["bo", "cy"]]]);
    assert.deepEqual(await itemsOf(w, "ann"), []);
    // It is answered by either act, with the case to be read beside them.
    const [asked] = await w.items("bo", PACKAGE);
    const names = (acts: unknown) =>
      (acts as readonly { readonly op: { readonly name: string } }[]).map((one) => one.op.name);
    assert.deepEqual(
      [names(asked?.door), names(asked?.options)],
      [["agree_to_case", "withhold_agreement"], ["read_prepared"]],
    );

    assert.equal(await w.refused("cy", C.withholdAgreement, { ...named, objection: " " }), "text_malformed");
    const long = await w.ask("cy", C.withholdAgreement, { ...named, objection: "a".repeat(2001) });
    assert.deepEqual(!long.ok && long.facts, [
      { name: "field", code: "objection" },
      { name: "size", value: 2001 },
      { name: "bound", value: 2000 },
    ]);
    const { owners: after } = await agree(w, "bo", preparation);
    const [bo] = after;
    assert.deepEqual([bo?.stands, bo?.at === null, bo?.seesAll], ["agreed", false, true]);
    // The same act again changes nothing.
    assert.deepEqual((await agree(w, "bo", preparation)).owners[0]?.at, bo?.at);
    await object(w, "cy", preparation);
    assert.deepEqual(await awaited(w, preparation), ["cy"]);
    for (const who of ["ann", "bo"]) assert.deepEqual(await itemsOf(w, who), [["owner_objects", "cy", ["ann", "bo"]]]);
    assert.deepEqual(await itemsOf(w, "cy"), []);

    // Every owner reads the objection and the strengths of this very text; another member, only who hasn't agreed.
    await pause();
    const forBo = await readBack(w, preparation, "bo");
    assert.deepEqual(
      forBo.objections?.map(({ by, words }) => [by, words]),
      [["cy", WORDS]],
    );
    assert.equal(forBo.weighed?.length, 1);
    ownersIn(w).delete("bo");
    const forMember = await readBack(w, preparation, "bo");
    assert.deepEqual(told(forMember), [["cy", "objects"]]);
    assert.equal(forMember.owners[0]?.seesAll, null);
    assert.deepEqual([forMember.objections, forMember.weighed, forMember.bar], [null, null, null]);
    assert.notEqual(forMember.text, null);
    assert.deepEqual(await itemsOf(w, "bo"), []);
    ownersIn(w).add("bo");

    // The draft's words leave the text as it was agreed to, and so the agreements; an objection ends by agreeing.
    await write(w, draft, { area: "Harbors and piers" });
    await agree(w, "cy", preparation);
    assert.deepEqual(
      [await awaited(w, preparation), await agreedCases(w), await agreedCases(w, "bo")],
      [[], [preparation], []],
    );

    // One taken back stands in the way of what was signed before it, though it was given again since.
    const signedAt = new Date(w.clock.now()).toISOString();
    assert.deepEqual(await awaited(w, preparation, signedAt), []);
    await object(w, "bo", preparation);
    assert.deepEqual([await awaited(w, preparation), await agreedCases(w)], [["bo"], []]);
    await agree(w, "bo", preparation);
    assert.deepEqual([await awaited(w, preparation), await awaited(w, preparation, signedAt)], [[], ["bo"]]);
  },

  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  "who is an owner and active is asked afresh at each look, and an agreement ends with its case": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft, bytes } = await ready(w);
    ownersIn(w).add("bo");
    const first = (await prepare(w, draft)).preparation;
    await agree(w, "bo", first);
    assert.deepEqual(await awaited(w, first), []);
    // One who becomes an owner is asked, and one whose membership is inactive, or who owns no more, isn't.
    ownersIn(w).add("cy");
    assert.deepEqual(await awaited(w, first), ["cy"]);
    w.here.members.set("cy", member({ active: false }));
    assert.deepEqual(await awaited(w, first), []);
    w.here.members.set("cy", member());
    assert.deepEqual(await awaited(w, first), ["cy"]);
    ownersIn(w).delete("cy");
    ownersIn(w).delete("bo");
    assert.deepEqual(await awaited(w, first), []);
    // Whoever is back had agreed to this very text.
    ownersIn(w).add("bo");
    assert.deepEqual(await awaited(w, first), []);

    // While it can't be told whether the case is held nobody agrees to it, and an agreement can be taken back.
    slotsOf(w).moved.outward = Number.NaN;
    assert.deepEqual(await agreedCases(w), []);
    assert.deepEqual(told(await object(w, "bo", first)), [["bo", "objects"]]);
    assert.equal(await w.refused("bo", C.agreeToCase, { project: TIPS, preparation: first }), "not_held");
    slotsOf(w).moved.outward = 0;

    // Prepared again, everybody is asked anew; of the case before, who had answered is told, and no words.
    await pause();
    const second = (await prepare(w, draft)).preparation;
    assert.deepEqual(await awaited(w, second), ["bo"]);
    const before = await readBack(w, first);
    assert.deepEqual([told(before), before.owners[0]?.seesAll, before.objections], [[["bo", "objects"]], null, null]);
    for (const [op, more] of [
      [C.agreeToCase, {}],
      [C.withholdAgreement, { objection: WORDS }],
    ] as const)
      assert.equal(await w.refused("bo", op as never, { project: TIPS, preparation: first, ...more }), "not_held");

    await pause();
    await agree(w, "bo", second);
    const read = value(readCaseDocument((await readBack(w, second)).text ?? ""));
    await publish(w, read, await filesOf(w, read, bytes));
    ownersIn(w).delete("bo");
    const out = await readBack(w, second);
    assert.deepEqual([out.state.is, told(out)], ["published", [["bo", "agreed"]]]);
    ownersIn(w).add("bo");
    const late = { project: TIPS, preparation: second, objection: WORDS };
    assert.equal(await w.refused("bo", C.withholdAgreement, late), "not_held");
    assert.deepEqual([await itemsOf(w, "bo"), await itemsOf(w, "ann")], [[], []]);
  },

  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "an owner who may not see all of a case can't agree to it and can object, and who that is only one who sees it is told":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      // Its question is of a hidden project of the one who prepares it, which bo has not joined.
      const question = await opened(w, "Was the lease put to a vote?", { project: MINE });
      await checkedText(w, document, paragraph(0));
      await cited(w, question, { document, place: paragraph(0) });
      await accepted(w, question, "The lease was approved without a vote");
      await pause();
      await concludedFor(w, TIPS, question);
      await w.settle();
      const draft = await draftReady(w, question, document);
      await pause();
      const { preparation } = await prepare(w, draft);
      ownersIn(w).add("bo");
      assert.equal(await w.refused("bo", C.agreeToCase, { project: TIPS, preparation }), "case_unseen");
      const [forAnn] = (await readBack(w, preparation)).owners;
      assert.deepEqual([forAnn?.owner, forAnn?.stands, forAnn?.seesAll], ["bo", "asked", false]);
      await object(w, "bo", preparation);
      await pause();
      const forBo = await readBack(w, preparation, "bo");
      assert.deepEqual(
        [forBo.unseen, forBo.text, forBo.objections, forBo.owners[0]?.seesAll],
        [true, null, null, null],
      );
      assert.equal((await readBack(w, preparation)).objections?.[0]?.words, WORDS);
    },

  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "whether another owner may see all of a case that states a determination can't be told, and never reads as yes":
    async (state, env) => {
      const w = world(state, env);
      const { draft, question } = await ready(w);
      ownersIn(w).add("bo");
      slotsOf(w).determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question)] };
      const { preparation, owners } = await prepare(w, draft);
      assert.deepEqual([owners[0]?.stands, owners[0]?.seesAll], ["asked", null]);
      await agree(w, "bo", preparation);
      assert.deepEqual(await awaited(w, preparation), []);
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:m3nb22 — A count is a disclosure
  "nobody who may see an AI's other answer agrees, or stays agreed, until an owner decides on it, and only they learn why":
    async (state, env) => {
      const w = world(state, env);
      w.here.seesRuns = () => true;
      const { draft, question, document } = await ready(w);
      ownersIn(w).add("bo");
      const { preparation } = await prepare(w, draft);
      const named = { project: TIPS, preparation };
      const { owners: before } = await agree(w, "bo", preparation);
      const suggest = async (run: Id<string>, name: string) => {
        const legs = [
          { rests: { document, place: paragraph(1) }, role: "supports", note: null, limited: false },
        ] as const;
        const account = { question, derivedFrom: null, name, description: "What the minutes show.", legs };
        const sent = { request: null, proposal: { ...account, claim: "The lease was put to a vote" } };
        const { proposal } = await w.done(aiIn(run), suggestVersion, sent);
        await w.pass(SECOND);
        return proposal ?? assert.fail("nothing was held");
      };
      const isNone = async (who: string, proposal: string) => {
        await w.done(who, sayWhetherAgainst, { project: TIPS, version: "first", proposal, against: false });
        await pause();
      };
      const owners = async (who: Who) => (await readBack(w, preparation, who as string)).owners;

      // It comes after bo agreed: that reads as though they never had, to everybody, and says nothing of why.
      const open = await suggest(project, "Voted on");
      assert.deepEqual(await awaited(w, preparation), ["bo", "ann"]);
      assert.deepEqual(C.ownersAwaited(preparationOf(w), project, preparation, null, null), []);
      for (const who of ["ann", "bo"])
        assert.deepEqual(await owners(who), [{ owner: "bo", stands: "asked", at: null, seesAll: true }]);
      assert.deepEqual([await itemsOf(w, "bo"), await agreedCases(w)], [[["agreement_asked", "ann", ["bo"]]], []]);
      assert.equal(await w.refused("bo", C.agreeToCase, named), "suggestion_undecided");
      // One owner's word is enough, and the agreement given stands again as it was.
      await isNone("ann", open);
      assert.deepEqual([await awaited(w, preparation), await agreedCases(w)], [[], [preparation]]);
      assert.deepEqual(await owners("ann"), before);

      // One made for a hidden project that bo hasn't joined keeps ann alone waiting, and bo is told of nothing.
      const hidden = await suggest(MINE, "Voted on twice");
      assert.deepEqual(await awaited(w, preparation), ["ann"]);
      assert.deepEqual(await owners("bo"), before);
      assert.deepEqual((await agree(w, "bo", preparation)).owners, before);
      await isNone("ann", hidden);
      assert.deepEqual(await awaited(w, preparation), []);
    },

  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "what an AI suggested against a finding beneath the case's own waits for an owner too, and the case names that finding":
    async (state, env) => {
      const w = world(state, env);
      w.here.seesRuns = () => true;
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const beneath = await finding(w, document);
      const question = await finding(w, document, "The Board chose no vote", [
        { target: { kind: "inquiry", inquiry: beneath } },
      ]);
      const draft = await draftReady(w, question, document);
      const { preparation, findings, beneath: stated } = await prepare(w, draft);
      assert.deepEqual(
        [findings.map((one) => one.finding), stated],
        [[question], [{ finding: beneath, version: "first" }]],
      );
      assert.deepEqual(await awaited(w, preparation), []);
      const legs = [
        { rests: { document, place: paragraph(1) }, role: "supports", note: null, limited: false },
      ] as const;
      const account = { question: beneath, derivedFrom: null, name: "Voted on", description: "Another.", legs };
      const sent = { request: null, proposal: { ...account, claim: "The lease was put to a vote" } };
      const { proposal } = await w.done(aiIn(project), suggestVersion, sent);
      await w.pass(SECOND);
      assert.deepEqual(await awaited(w, preparation), ["ann"]);
      await w.done("ann", sayWhetherAgainst, {
        ...{ project: TIPS, version: "first", against: false },
        proposal: proposal ?? assert.fail("nothing was held"),
      });
      assert.deepEqual(await awaited(w, preparation), []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "what owners objected to is removed for good, that they did stays, and a copy put back tells who had answered":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      ownersIn(w).add("bo");
      const { preparation } = await prepare(w, draft);
      await object(w, "bo", preparation, `${WORDS} Vera Holt said so.`);
      await object(w, "bo", preparation, `${WORDS} Ask Vera Holt.`);
      const act = {
        ...{ project: TIPS, preparations: [preparation], ground: { ground: "confidential" } as const },
        reason: "It names who told us.",
      };
      w.here.hold = TIPS;
      assert.equal(await w.refused("ann", C.expungeFromPreparation, act), "hold_in_place");
      w.here.hold = false;
      assert.ok(w.keeps(PACKAGE, "Vera Holt").length > 0);
      assert.deepEqual(await w.done("ann", C.expungeFromPreparation, act), { expunged: 1 });
      assert.deepEqual(w.keeps(PACKAGE, "Vera Holt"), []);
      assert.equal(await w.refused("ann", C.expungeFromPreparation, act), "nothing_there");
      await pause();
      const read = await readBack(w, preparation);
      assert.deepEqual([told(read), read.objections?.[0]?.words], [[["bo", "objects"]], null]);
      // Prepared, objected twice, removed: each a member's work on the case.
      assert.equal(C.preparationsWorkedAfter(preparationOf(w), project, null, 10).worked.length, 4);

      const classes = new Map(PACKAGE.tables.map((one) => [one.name as string, one.exportClass]));
      assert.deepEqual([classes.get("agreement"), classes.get("agreement_words")], ["exported", "exported"]);
      const rebuild = C.casePreparationRebuild(preparationOf(w));
      for (let after: string | null = null; ; ) {
        after = rebuild.rebuild(after);
        if (after === null) break;
      }
      const back = await readBack(w, preparation);
      assert.deepEqual([back.state.is, told(back)], ["void", [["bo", "objects"]]]);
    },
});
