// How a determination stands: what leaves it undetermined until a member looks again, what only stirs it, and who is
// told.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  acceptImported,
  importedCases,
  importedEdition,
  importedFindings,
  importFromAddress,
  withdrawAcceptance,
} from "@civicsmith/slice-import";
import { readQuestion, reopenQuestion } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type Finding, publish, withdraw } from "./editions.ts";
import { by, type CasesEnv, DAY, DUES, TIPS, type World, world } from "./support.ts";
import { Publisher } from "./theirs.ts";

const reason = by("We read it again beside the new check.");

/** Has the first project hold a case that has the finding, checked and unsigned. */
function holds(w: World, preparation: string, finding: Finding, as: EditionRef): void {
  const its = { preparation, as, finding: finding.question, version: "first", role: "relied_on" };
  const checkedAt = new Date(w.clock.now()).toISOString();
  w.here.held.push({ project: TIPS, finding: { ...its, checkedAt } as unknown as C.HeldFinding });
  w.here.stands.set(preparation, { is: "held" });
}
/** Has a held case come to stand otherwise, and lets what falls due be done. */
async function moves(w: World, preparation: string, stands: C.HeldStands): Promise<void> {
  w.here.stands.set(preparation, stands);
  const at = new Date(w.clock.now()).toISOString() as Instant;
  w.here.moved.push({ project: TIPS, preparation: preparation as Id<string>, at });
  await w.settle();
}
const looks = async (w: World, determination: string, findings: readonly C.FindingAsked[] | null = null) => {
  const { seen } = await w.shownOf(determination);
  return w.ask("bo", C.reevaluate, { determination, seen, findings, reason });
};
const did = (w: World, determination: string) =>
  w
    .fed()
    .filter(([id]) => id === determination)
    .map(([, what]) => what);

/** Brings the newest edition of another team's case in from its own page. */
async function brings(w: World, { casePage: address }: Publisher): Promise<void> {
  await w.done("ann", importFromAddress, { address, edition: null, into: "beside", again: false });
  // A host is asked no faster than its pace, so a case comes in over some minutes.
  for (let i = 0; i < 20; i += 1) await w.pass(60_000);
}
/** Another team's case brought in from its own page and accepted whole, and its one finding. */
async function accepted(w: World) {
  const theirs = await Publisher.at(w);
  await theirs.publish();
  await brings(w, theirs);
  const { imported } = (await w.done("ann", importedCases, { after: null, limit: 5 })).items[0] ?? assert.fail("none");
  const at = { imported, edition: 1 };
  const { seen } = await w.done("ann", importedEdition, at);
  const [finding] = (await w.done("ann", importedFindings, { at, after: null, limit: 9 })).items;
  const accepting = { at, seen, findings: "all", gaps: [], checked: "We read it.", reason: "We need it." } as const;
  await w.done("ann", acceptImported, { ...accepting, credit: "name" });
  assert.ok(finding !== undefined);
  return { theirs, at, ref: finding.ref };
}

export const Cases = casesObject({
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a determination on a held case reads undetermined once its check is void, until a member looks again on a check that holds":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, finding, at, norm } = await w.scene();
      holds(w, "PREP-1", finding, { ...at, edition: 2 });
      const held = [{ from: "held", preparation: "PREP-1", finding: finding.question }] as const;
      const determination = await w.determines({ ...stated, findings: held });
      const [rest] = (await w.shownOf(determination)).rests;
      assert.deepEqual(rest?.from === "held" && [rest.preparation, rest.version, rest.role], [
        "PREP-1",
        "first",
        "relied_on",
      ]);
      const { seen } = await w.shownOf(determination);

      w.here.stands.set("PREP-1", { is: "void" });
      // It reads so at once, before anything unattended has run.
      assert.deepEqual(C.breachStands(w.determinations, determination), { is: "undetermined" });
      await moves(w, "PREP-1", { is: "void" });
      const read = await w.shownOf(determination);
      assert.deepEqual(read.standing, { is: "undetermined", because: ["check_void"], stirred: [] });
      assert.deepEqual(
        read.norms.map((one) => [one.outcome, one.determined]),
        [["undetermined", "noncompliant"]],
      );
      assert.deepEqual(await w.told("bo"), [[determination, "check_void", [{ to: "member", member: "bo" }]]]);
      assert.deepEqual(await w.told("cy"), []);
      const harm = {
        norm,
        portion: null,
        affected: { is: "class", says: by("The tenants"), entity: null },
        measure: { in: "people" },
        extent: { state: "undetermined", why: by("Nobody counted.") },
        period: { from: null, to: null },
        followsBy: null,
      } as const;
      const recorded = { determination, states: harm };
      assert.equal(await w.refused("bo", C.recordConsequence, recorded), "determination_unsettled");
      // Once the member who made it has left the project, its owners are told.
      w.here.parted.add(`${TIPS} bo`);
      assert.deepEqual(await w.told("ann"), [[determination, "check_void", [{ to: "owners", project: TIPS }]]]);
      w.here.parted.clear();

      assert.equal((await looks(w, determination)).ok || "not_held", "not_held");
      const stale = { determination, seen, findings: null, reason };
      assert.equal(await w.refused("bo", C.reevaluate, stale), "determination_moved");
      holds(w, "PREP-2", finding, { ...at, edition: 2 });
      const settled = await looks(w, determination, [{ ...held[0], preparation: "PREP-2" }]);
      assert.ok(settled.ok);
      const { standing, norms, lookedAgain } = settled.value.determination;
      assert.deepEqual([standing, norms[0]?.outcome], [{ is: "live", stirred: [] }, "noncompliant"]);
      assert.deepEqual(
        lookedAgain.map((one) => [one.by, one.why.words]),
        [["bo", reason.words]],
      );
      assert.deepEqual([await w.told("bo"), did(w, determination)], [[], ["made", "unsettled", "settled"]]);
    },

  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  "a determination on a held case moves to its edition as that is published, and reads undetermined once the edition is withdrawn":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, finding, at } = await w.scene();
      holds(w, "PREP-1", finding, at);
      const held = [{ from: "held", preparation: "PREP-1", finding: finding.question }] as const;
      const determination = await w.determines({ ...stated, findings: held });
      await moves(w, "PREP-1", { is: "published", as: at });
      const read = await w.shownOf(determination);
      const [rest] = read.rests;
      assert.deepEqual(rest?.from === "published" && [rest.at, rest.checkedAt !== null], [at, true]);
      assert.deepEqual([read.standing.is, did(w, determination)], ["live", ["made", "republished"]]);

      // A newer edition only stirs it, and one withdrawn leaves it undetermined.
      await w.pass(DAY);
      const newer = await publish(w as never, { project: TIPS, findings: [finding] }, at.case);
      const stirred = (await w.shownOf(determination)).standing;
      assert.deepEqual(stirred, { is: "live", stirred: ["newer_edition"] });
      const now = [{ from: "published", case: at.case, edition: newer.edition, finding: finding.question }] as const;
      assert.equal(await w.refused("bo", C.determine, stated), "edition_not_standing");
      assert.ok((await looks(w, determination, now)).ok);
      assert.deepEqual((await w.shownOf(determination)).standing, { is: "live", stirred: [] });
      await withdraw(w as never, newer);
      await w.settle();
      const { standing } = await w.shownOf(determination);
      assert.deepEqual(standing.is === "undetermined" && standing.because, ["edition_withdrawn"]);
      assert.deepEqual(did(w, determination), ["made", "republished", "settled", "unsettled"]);
    },

  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  "a determination whose held case could not be read stays undetermined until a member looks, who is told, and so is what rests on it":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, finding, at } = await w.scene();
      holds(w, "PREP-1", finding, at);
      const held = [{ from: "held", preparation: "PREP-1", finding: finding.question }] as const;
      const determination = await w.determines({ ...stated, findings: held });
      w.here.stands.set("PREP-1", { is: "undetermined" });
      await w.settle();
      w.here.stands.set("PREP-1", { is: "held" });
      const { standing } = await w.shownOf(determination);
      assert.deepEqual(standing.is === "undetermined" && standing.because, ["check_unread"]);
      assert.deepEqual(
        (await w.told("bo")).map(([, code]) => code),
        ["check_unread"],
      );
      // Published before anything unattended has read of it, it is told of by the look itself.
      w.here.stands.set("PREP-1", { is: "published", as: at });
      assert.ok((await looks(w, determination)).ok);
      assert.deepEqual((await w.shownOf(determination)).standing, { is: "live", stirred: [] });
      assert.deepEqual(did(w, determination), ["made", "unsettled", "republished", "settled"]);
    },

  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  "a breach is not settled again by a member who can't read when the act was": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { stated, office } = await w.scene();
    const { event } = await w.event(office, "2026-03-03", { limitedTo: [DUES] });
    const determination = await w.determines({ ...stated, act: { ...stated.act, event } }, "ann");
    const { act, norms } = await w.shownOf(determination);
    assert.deepEqual([act.event, norms[0]?.inForce, norms[0]?.binds], [null, null, null]);
    const refused = await looks(w, determination);
    assert.equal(!refused.ok && refused.code, "norm_binding_undetermined");
  },

  // canon:baeeyv — Accepted findings are read-only, marked as another team's, and never stronger than their edition
  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  "a determination on another team's finding names that team, and reads undetermined once it publishes anew or the acceptance ends":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated } = await w.scene();
      const { theirs, at, ref } = await accepted(w);
      const { imported, edition, finding } = ref;
      const findings = [{ from: "accepted", imported, edition, finding }] as const;
      const determination = await w.determines({ ...stated, findings });
      const [rest] = (await w.shownOf(determination)).rests;
      assert.ok(rest?.from === "accepted");
      assert.deepEqual([rest.finding, rest.work?.team, rest.work?.accepted.by], [ref, "harbor-watch", "ann"]);

      await theirs.publish();
      await brings(w, theirs);
      const { standing } = await w.shownOf(determination);
      assert.deepEqual(standing.is === "undetermined" && standing.because, ["source_moved"]);
      assert.deepEqual(did(w, determination), ["made", "unsettled"]);
      // The acceptance is in force still, so a member may look again and leave every outcome as it is.
      assert.ok((await looks(w, determination)).ok);
      assert.equal((await w.shownOf(determination)).standing.is, "live");

      await w.done("ann", withdrawAcceptance, { at, findings: "all", reason: "We doubt it." });
      const ended = (await w.shownOf(determination)).standing;
      assert.deepEqual(ended.is === "undetermined" && ended.because, ["acceptance_ended"]);
      const again = await looks(w, determination);
      assert.equal(again.ok || again.code, "not_accepted");
    },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "what moves under a determination is said beside it and changes no outcome, until a member has looked again": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { stated } = await w.scene();
    const { question } = await w.claims("Did they forget?", "They did.");
    await w.settled(question);
    const cause = { says: by("They forgot."), shownBy: [{ question }] };
    const determination = await w.determines({ ...stated, cause });
    const { seen } = await w.done("ann", readQuestion, { question });
    await w.done("ann", reopenQuestion, { question, seen, reason: "A letter came.", acknowledged: [] });
    const { standing, norms } = await w.shownOf(determination);
    const flagged = { is: "live", stirred: ["finding_reopened", "flagged"] };
    assert.deepEqual([standing, norms[0]?.outcome], [flagged, "noncompliant"]);
    assert.ok((await looks(w, determination)).ok);
    assert.deepEqual((await w.shownOf(determination)).standing, { is: "live", stirred: [] });
  },
});
