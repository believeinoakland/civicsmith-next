// Accepting what recreated, keeping it when something is raised on it, and withdrawing it; and what that is to the
// questions and cases that rest on it.
import assert from "node:assert/strict";
import { citeLeg } from "@civicsmith/slice-citing";
import { flagOf } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  accepting,
  type CasesEnv,
  caseOf,
  citing,
  DAY,
  DREDGED,
  LEASE,
  LEASED,
  LOCKED,
  newKey,
  type Packed,
  Publisher,
  pack,
  pathOf,
  tampered,
  type World,
  world,
} from "./support.ts";

const lease = pathOf({ is: "original", material: LEASE });
/** An edition brought in from its publisher's own page. */
async function brought(w: World): Promise<{ theirs: Publisher; first: Packed; at: C.ImportedRef }> {
  const theirs = await Publisher.at(w);
  const first = await pack(caseOf(), theirs.key);
  theirs.publish(first);
  return { theirs, first, at: w.editionIn(await w.bring(theirs.casePage())) };
}
const stands = async (w: World, at: C.ImportedRef) =>
  Object.fromEntries((await w.findings(at)).map(({ ref, acceptance }) => [ref.finding, acceptance?.stands.is ?? null]));

export const Cases = casesObject({
  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  // canon:av8x9c — Accept
  // canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  "a case is accepted whole in one act, and a question may then rest on it at the strength published": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    const [first] = await w.findings(at);
    assert.ok(first !== undefined);
    const question = await w.question();
    assert.equal(await w.refused("ann", citeLeg, citing(question, first.ref)), "acceptance_absent");
    assert.equal(w.accepted(first.ref), null);

    const given = await w.accepts(at);
    assert.deepEqual(
      [
        given.counts,
        given.accepted.map((ref) => ref.finding),
        given.left.map(({ finding, why }) => [finding.finding, why]),
      ],
      [
        {
          accepted: 2,
          did_not_recreate: 0,
          gaps_unstated: 0,
          only_beneath: 1,
          accepted_already: 0,
          not_asked: 0,
        },
        [LEASED, DREDGED],
        [[LOCKED, "only_beneath"]],
      ],
    );
    assert.equal(given.seen, (await w.shown(at)).seen);
    await w.rest(question, first.ref);
    const reader = w.accepted(first.ref);
    assert.deepEqual([reader?.inForce, reader?.strength, reader?.claim], [true, first.published, first.claim]);

    const [now] = await w.findings(at, "bo");
    const { acceptance } = now ?? {};
    assert.ok(acceptance);
    assert.deepEqual(
      [acceptance.by, acceptance.checked, acceptance.reason, acceptance.credit, acceptance.gaps, acceptance.stands],
      ["ann", "We read the minutes beside the lease.", "It recreated and we need it.", "name", [], { is: "in_force" }],
    );
    // Accepting makes no finding stronger or weaker.
    assert.deepEqual([now?.published, now?.mark], [first.published, first.mark]);
    const work = await C.acceptedWork(w.importing, await w.as("ann"), first.ref);
    assert.ok(work.ok);
    assert.deepEqual(
      [work.value.team, work.value.edition, work.value.shown, work.value.missing, work.value.accepted.credit],
      ["harbor-watch", 1, "shown", [], "name"],
    );
    assert.deepEqual(work.value.says?.matterStake, "stake_none");
    assert.ok(work.value.address.startsWith("https://harbor.example.org/public/cases/"));
    assert.equal(await w.refused("ann", C.acceptImported, accepting(at, given.seen)), "nothing_accepted");
  },

  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  "what did not recreate is never accepted, and a gap must be stated in the act": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const packed = await tampered(await pack(caseOf(), await newKey()), { [lease]: "another lease" });
    const at = w.editionIn(await w.send(packed.parts));
    const { seen } = await w.shown(at);
    const base = accepting(at, seen);
    const refused = async (given: object) => {
      const answer = await w.ask("ann", C.acceptImported, { ...base, ...given });
      return answer.ok ? "accepted" : [answer.code, answer.items ?? []];
    };
    assert.deepEqual(await refused({ findings: [DREDGED, LEASED] }), ["did_not_recreate", [DREDGED]]);
    assert.deepEqual(await refused({ findings: [LOCKED] }), ["only_beneath", [LOCKED]]);
    assert.deepEqual(await refused({ findings: [LEASED] }), ["gaps_unstated", [LEASED]]);
    assert.deepEqual(await refused({ findings: ["lease"] }), ["imported_finding_unknown", ["lease"]]);
    assert.deepEqual(await refused({}), ["nothing_accepted", []]);
    assert.deepEqual(await refused({ checked: "  " }), ["text_malformed", []]);
    assert.deepEqual(await refused({ reason: "x".repeat(2001) }), ["text_malformed", []]);
    assert.deepEqual(await refused({ seen: "other" }), ["edition_moved", []]);
    assert.equal(await w.refused("run", C.acceptImported, base).then((code) => code !== "accepted"), true);
    const { items } = await w.done("ann", C.importedGaps, { at, finding: LEASED, after: null, limit: 5 });
    const [gap] = items;
    assert.ok(gap?.is.code === "publisher_not_shown");
    const says = "We called the team, who told us that it is theirs.";
    const given = await w.done("ann", C.acceptImported, { ...base, gaps: [{ gaps: [gap.gap], says }] });
    assert.deepEqual(given.counts, {
      accepted: 1,
      did_not_recreate: 1,
      gaps_unstated: 0,
      only_beneath: 1,
      accepted_already: 0,
      not_asked: 0,
    });
    const [first] = await w.findings(at);
    assert.deepEqual(first?.acceptance?.gaps, [{ missing: [gap.is], says }]);
    const work = await C.acceptedWork(w.importing, await w.as("ann"), first?.ref ?? assert.fail());
    assert.ok(work.ok);
    assert.deepEqual([work.value.shown, work.value.caveats], ["publisher_unread", [{ is: gap.is, says }]]);
  },

  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  "a newer edition brought in raises the acceptance, ends nothing, and is kept or withdrawn by an act": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first, at } = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const ref = held?.ref ?? assert.fail();
    const question = await w.question();
    await w.rest(question, ref);
    const before = (await w.shown(at)).seen;
    assert.equal(
      await w.refused("ann", C.keepAcceptance, { at, seen: before, gaps: [], reason: "Still good." }),
      "nothing_raised",
    );

    theirs.publish(await pack(caseOf({}, first.document), theirs.key));
    const second = w.editionIn(await w.bring(theirs.casePage()));
    assert.equal(second.edition, 2);
    // The question that rests on the older one is flagged, by the record's own cascade.
    assert.ok(flagOf(w.inquiries, await w.as("ann"), question as never) !== null);
    const raised = async () => (await w.findings(at))[0]?.acceptance?.raised.map((move) => move.happened);
    assert.deepEqual(await raised(), ["new_edition"]);
    assert.equal(w.accepted(ref)?.inForce, true);
    // The later edition is another team's until somebody accepts it.
    assert.deepEqual(await stands(w, second), { [LEASED]: null, [DREDGED]: null, [LOCKED]: null });
    const item = (await w.items()).find(({ kind }) => String(kind.name) === "acceptance_raised");
    assert.deepEqual(
      [item?.summary.code, item?.summary.values.newer, item?.summary.values.questions, item?.addressed],
      ["newer_edition", 2, 1, [{ to: "member", member: "ann" }]],
    );
    const keep = (seen: string) => ({ at, seen, gaps: [], reason: "What changed is not what we rest on." });
    assert.equal(await w.refused("ann", C.keepAcceptance, keep(before)), "edition_moved");
    const { seen } = await w.shown(at);
    const kept = await w.done("bo", C.keepAcceptance, keep((await w.shown(at, "bo")).seen));
    assert.notEqual(kept.seen, seen);
    assert.deepEqual(await raised(), []);
    assert.equal((await w.findings(at))[0]?.acceptance?.kept[0]?.by, "bo");
    assert.ok(!(await w.said()).some(([kind]) => kind === "acceptance_raised"));

    const withdraw = (findings: "all" | readonly string[], reason = "We no longer need it.") =>
      w.ask("cy", C.withdrawAcceptance, { at, findings, reason });
    const unknown = await withdraw([LOCKED]);
    assert.ok(!unknown.ok && unknown.code === "not_accepted" && unknown.items?.[0] === LOCKED);
    const blank = await withdraw("all", " ");
    assert.ok(!blank.ok && blank.code === "text_malformed");
    const done = await withdraw([LEASED]);
    assert.ok(done.ok && done.value.withdrawn.length === 1);
    const gone = (await w.findings(at))[0]?.acceptance?.stands;
    assert.ok(gone?.is === "withdrawn" && gone.by === "cy" && gone.reason === "We no longer need it.");
    assert.equal(w.accepted(ref)?.inForce, false);
    assert.equal((await C.acceptedWork(w.importing, await w.as("ann"), ref)).ok, false);
    assert.deepEqual(
      w.changes().map(({ happened }) => happened),
      ["accepted", "publisher_moved", "acceptance_kept", "acceptance_withdrawn"],
    );
    assert.deepEqual(
      (await w.history(at)).filter(({ did }) => did.startsWith("accept")).map(({ did, by }) => [did, by]),
      [
        ["acceptance_withdrawn", "cy"],
        ["acceptance_kept", "bo"],
        ["accepted", "ann"],
      ],
    );
  },

  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an acceptance is suspended while a later check says its finding did not recreate, and a new gap is raised": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const ref = held?.ref ?? assert.fail();
    const again = async () => {
      await w.done("ann", C.checkAgain, { at, publisher: null });
      await w.settle();
    };
    const { keys } = theirs;
    theirs.keys = [];
    theirs.refresh();
    await again();
    assert.deepEqual(await stands(w, at), { [LEASED]: "suspended", [DREDGED]: "suspended", [LOCKED]: null });
    assert.deepEqual([w.accepted(ref)?.inForce, (await w.shown(at)).accepted], [false, false]);
    assert.ok((await w.said()).some(([, code]) => code === "no_longer_recreates"));
    const { seen } = await w.shown(at);
    assert.equal(await w.refused("ann", C.keepAcceptance, { at, seen, gaps: [], reason: "x" }), "nothing_raised");

    theirs.keys = [{ key: theirs.key.key, revoked: true }];
    theirs.refresh();
    await again();
    const [now] = await w.findings(at);
    assert.deepEqual([now?.acceptance?.stands.is, w.accepted(ref)?.inForce], ["in_force", true]);
    const unstated = now?.acceptance?.unstated ?? [];
    assert.ok(unstated.length > 0 && unstated.every(({ is }) => is.code === "key_revoked"));
    assert.ok((await w.said()).some(([, code]) => code === "gap_not_stated"));
    // A case that rests on it waits for the words nobody gave yet.
    const work = await C.acceptedWork(w.importing, await w.as("ann"), ref);
    assert.ok(work.ok && work.value.caveats.length > 0 && work.value.caveats.every(({ says }) => says === null));
    const at2 = await w.shown(at);
    const keep = { at, seen: at2.seen, reason: "The key was revoked long after." };
    assert.equal(await w.refused("ann", C.keepAcceptance, { ...keep, gaps: [] }), "gaps_unstated");
    const { items } = await w.done("ann", C.importedGaps, { at, finding: null, after: null, limit: 200 });
    const says = "They told us when it was revoked.";
    await w.done("ann", C.keepAcceptance, { ...keep, gaps: [{ gaps: items.map(({ gap }) => gap), says }] });
    const stated = await C.acceptedWork(w.importing, await w.as("ann"), ref);
    assert.ok(stated.ok && stated.value.caveats.every((one) => one.says === says));
    theirs.keys = keys;
    theirs.refresh();
    await again();
    const did = w.changes().map(({ happened }) => happened);
    assert.deepEqual(
      did.filter((one) => one !== "result_moved"),
      ["accepted", "acceptance_suspended", "acceptance_resumed", "acceptance_kept"],
    );
  },

  // canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
  "a gap found by a later check is raised as of the first check that found it": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, at } = await brought(w);
    await w.pass(5 * DAY);
    await w.accepts(at);
    await w.pass(DAY);
    const check = async () => {
      await w.done("ann", C.checkAgain, { at, publisher: null });
      await w.settle();
      return (await w.shown(at)).check?.at;
    };
    theirs.keys = [{ key: theirs.key.key, revoked: true }];
    theirs.refresh();
    const found = await check();
    const raised = async () => (await w.items()).find(({ summary }) => summary.code === "gap_not_stated")?.raised.at;
    assert.equal(await raised(), found);
    await w.pass(DAY);
    assert.notEqual(await check(), found);
    assert.equal(await raised(), found);
  },
});
