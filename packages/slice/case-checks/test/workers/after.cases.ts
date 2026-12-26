// What follows a case: the acknowledgments and outcomes of one that was published, a reason removed for good, what a
// copy put back keeps, what a review copy may still show and its sentences cite, and what a published case owes.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { transact } from "@civicsmith/kernel-store";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { bytesOf, readyEvidence } from "@civicsmith/slice-case-evidence";
import { docketOwes } from "@civicsmith/slice-docket-signing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { recordFact, withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { DAY, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { keyOf } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { publicationOf, publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { held, publishCase } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { calculated, composed, drafted, finding, judged, kept, pause, type Rests, wants, worded } from "./support.ts";
import { checksOf, evidenceOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
const project = TIPS as Id<string>;
/** A relied-on document that nothing confirms, and that an owner says they rely on all the same; with what else the
 *  finding rests on. */
async function relied(w: World, also: (document: string) => Promise<readonly Rests[]> = async () => []) {
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  const question = await finding(w, [{ document, place: paragraph(0) }, ...(await also(document))]);
  const draft = await drafted(w, [question], [document], { role: "relied_on" });
  await w.done("ann", readyEvidence, { project: TIPS, draft, after: null });
  const want = (await composed(w, draft)).wants.find((one) => one.want === "self_attested_acknowledged");
  if (want?.want !== "self_attested_acknowledged") assert.fail("it is not wanted");
  const of = { selfAttested: document, reason: "The Board publishes nothing else." };
  await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: want.shown as string, of });
  await w.settle();
  await w.pass(SECOND);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const made = () => composed(w, draft, { as }, "ann", worded(question));
  return { document, question, draft, made };
}

/** Publishes a case as it was composed, with the files it would carry, and answers which edition it is. */
async function publishedAs(w: World, { document, files }: C.CaseComposed) {
  if (document === null) assert.fail("the case has no text");
  const ctx = await w.as("ann");
  for (const file of files)
    held(value(await bytesOf(evidenceOf(w), ctx, file, { offset: 0, length: 10_000_000 })).bytes);
  const all = { ...publishedFamilyOf(w), clock: w.clock, team: w.team() };
  await publishCase(all, { ctx, member: "ann" as never, key: await keyOf(w, "ann") }, document);
  return { case: document.case, edition: document.edition };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a reason removed for good counts as none, voids the case that quoted it, and is told by its ground under a hold":
    async (state, env) => {
      const w = world(state, env);
      const checking = checksOf(w);
      const { document, draft, made } = await relied(w);
      const of = kept(await made());
      const places = [{ draft, document }];
      const act = { project: TIPS, places, ground: { ground: "confidential" }, reason: "It names a child." } as const;
      const none = { ...act, places: [...places, { draft, document: "INFO-2026-aaaaaaaaaaaaaaaa" }] };
      assert.equal(await w.refused("ann", C.expungeFromChecks, none), "nothing_there");
      assert.equal(await w.refused("bo", C.expungeFromChecks, act), "not_an_owner");
      const link = { ...act, reason: "https://port.example.gov/why" };
      assert.equal(await w.refused("ann", C.expungeFromChecks, link), "text_malformed");
      w.here.hold = true;
      assert.equal(await w.refused("ann", C.expungeFromChecks, act), "hold_in_place");
      const unlawful = { ...act, ground: { ground: "unlawful_to_hold" } } as const;
      assert.deepEqual(await w.done("ann", C.expungeFromChecks, unlawful), { expunged: 1 });
      const { expunged } = C.checksExpungedUnderHold(checking, project, null, 10);
      assert.deepEqual(
        expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[TIPS, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.doesNotMatch(JSON.stringify(expunged), /child|publishes/);
      assert.deepEqual(C.whatMoved(checking, of, null).causes, ["check_fails"]);
      assert.deepEqual(
        (await judged(w, of)).faults.map(({ check }) => check),
        ["self_attested_misstated"],
      );
      assert.deepEqual(wants(await made()), ["self_attested_acknowledged"]);
    },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "a published case ends what was acknowledged for its draft, and its outcomes are told until whoever keeps them heard":
    async (state, env) => {
      const w = world(state, env);
      const checking = checksOf(w);
      const slots = slotsOf(w);
      slots.determined = { ...NOTHING_DETERMINED, carried: ["ACT-one", "ACT-two"] };
      const { draft, document, made } = await relied(w);
      const { worked } = C.acknowledgedAfter(checking, project, null, 10);
      assert.deepEqual(
        worked.map((one) => one.draft),
        [draft],
      );
      const of = kept(await made());
      const store = (checking as unknown as State).store(TIPS);
      const closed = () =>
        value(
          transact(
            store,
            { producedBy: { component: C.CASE_CHECKS_PACKAGE.name, version: "1" }, actor: "ann" as never },
            (tx) => {
              C.caseWasPublished(checking, tx, of.draft, of.as, of.pins);
              return { ok: true, value: true } as const;
            },
          ),
        );
      closed();
      slots.isAway = true;
      assert.equal(C.tellOutcomes(checking, project), false);
      slots.isAway = false;
      assert.equal(C.tellOutcomes(checking, project), true);
      assert.deepEqual(slots.published, [[TIPS, ["ACT-one", "ACT-two"], of.as]]);
      closed();
      assert.equal(C.tellOutcomes(checking, project), true);
      assert.equal(slots.published.length, 1);
      assert.deepEqual(wants(await made()), ["self_attested_acknowledged"]);
      assert.equal(C.caseStates(checking, of.pins, [document as Id<string>]), true);
      assert.equal(C.caseStates(checking, of.pins, ["INFO-2026-aaaaaaaaaaaaaaaa" as Id<string>]), false);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a copy stands, and its sentences may cite and show, while what they rest on is held and open, and no longer": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const composer = composerOf(checksOf(w) as unknown as State);
    const text = `${MINUTES}\n\nWrite to 123 Elm Street, Oakland, CA 94607.`;
    const { document } = await capture(w, "https://port.example.gov/minutes", text);
    const [question, other] = [
      await finding(w, [{ document, place: paragraph(2) }]),
      await finding(w, [document], {}, "It was put to a vote"),
    ];
    const claim = (one: string) => ({ claim: { question: one, version: "first" } });
    const contradiction = await conflict(w, claim(question), claim(other));
    await w.pass(SECOND);
    // Nobody has looked through the document yet: what it quotes is shown without the address all the same.
    const draft = await drafted(w, [question], []);
    const whole = (await composed(w, draft)).asked.draft;
    const drawn = value(await composer.compose(await w.as("ann"), whole));
    const quoted = JSON.stringify(drawn.evidence.facts.chain);
    assert.match(quoted, /street address left out/);
    assert.doesNotMatch(quoted, /Elm Street/);
    assert.equal(composer.stands(drawn.rests), true);

    const cites = [
      { to: "material", document, capture: null },
      { to: "finding", question },
      { to: "contradiction", contradiction },
      { to: "level", level: "documents" },
      { to: "material", document: "INFO-2026-aaaaaaaaaaaaaaaa", capture: null },
      { to: "timeline", occurrence: "EVT-2026-aaaaaaaaaaaaaaaa" },
    ] as unknown as readonly DraftCite[];
    const named = [true, true, true, true, false, false];
    assert.deepEqual(composer.sees(await w.as("ann"), project, cites), named);
    assert.deepEqual(composer.mayShow(project, cites), named);
    await pause();
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    });
    await w.settle();
    assert.equal(composer.stands(drawn.rests), false);
    assert.deepEqual(composer.mayShow(project, cites), [false, false, false, true, false, false]);
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a published case whose calculation was given something withdrawn since owes that, once it is known since when":
    async (state, env) => {
      const w = world(state, env);
      let fact = "";
      let calculation = "";
      const { made } = await relied(w, async (document) => {
        const party = (asWritten: string) => ({ stated: true, entity: null, fund: null, account: null, asWritten });
        ({ fact } = await w.done("ann", recordFact, {
          ...{ figure: "$1,200.00", kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
          ...{
            period: { period: { value: "2026-12-01", precision: "day", zone: "America/Los_Angeles" }, fiscal: null },
          },
          ...{ standing: null, debtPart: null, payer: party("Port Ellery"), payee: party("Harbor Tugs") },
          ...{ balanceClass: null, buys: null, concerns: [], source: { passage: { document, extent: paragraph(0) } } },
          ...{ method: "typed", inquiry: null },
        } as never));
        const steps = [{ as: "count", op: "count", from: "paid" }];
        calculation = await calculated(w, {
          inputs: [{ name: "paid", ref: { moneyFacts: [fact] } }],
          recipe: { method: "bio-calc/2", inputs: [{ name: "paid", kind: "table" }], steps, output: "count" },
        });
        return [{ target: { kind: "calculation", calculation } } as never];
      });
      const edition = await publishedAs(w, await made());
      const owed = async () => {
        const { items, untold } = await w.done("ann", docketOwes, { case: edition.case, after: null, limit: 10 });
        return { late: items.flatMap((one) => (one.owes === "late" ? [one.late] : [])), untold };
      };
      assert.deepEqual(await owed(), { late: [], untold: [] });
      await w.pass(SECOND);
      await w.done("ann", withdrawFact, { fact, reason: "It was read wrongly." });
      assert.deepEqual(await owed(), { late: [], untold: ["other_disclosures"] });
      await w.pass(DAY);
      await w.settle();
      const { late, untold } = await owed();
      assert.deepEqual(
        late.map(({ key, code, values }) => [key, code, values]),
        [[`calculation_differs ${calculation}`, "calculation_differs", { calculation }]],
      );
      assert.deepEqual(untold, []);
    },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "an acknowledgment in a team's copy put back stands while its thing does, and what is acknowledged next is told after it":
    async (state, env) => {
      const w = world(state, env);
      const { draft, document, question } = await relied(w);
      const { next } = C.acknowledgedAfter(checksOf(w), project, null, 10);
      const copy = takeCopy(kernelStore, state, w.store, C.CASE_CHECKS_PACKAGE.name);
      await state.storage.deleteAll();
      const back = world(state, env);
      putBack(kernelStore, back.store, C.CASE_CHECKS_PACKAGE.name, copy);
      rebuilt(C.caseChecksRebuild(checksOf(back)));
      await back.pass(SECOND);
      assert.deepEqual(wants(await composed(back, draft, {}, "ann", worded(question))), []);
      const claim = (one: string) => ({ claim: { question: one, version: "first" } });
      await conflict(back, claim(question), claim(await finding(back, [document], {}, "It was put to a vote")));
      const want = (await composed(back, draft)).wants.find((one) => one.want === "conflict_acknowledged");
      if (want?.want !== "conflict_acknowledged") assert.fail("it is not wanted");
      const of = { conflict: want.conflict as string, finding: want.finding as string };
      await back.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: want.shown as string, of });
      const { worked } = C.acknowledgedAfter(checksOf(back), project, next, 10);
      assert.deepEqual(
        worked.map((one) => one.draft),
        [draft],
      );
    },
});
