// Accepting what recreated, keeping it when something is raised on it, and withdrawing it; and what that is to the
// questions and cases that rest on it.
import assert from "node:assert/strict";
import { citeLeg } from "@civicsmith/slice-citing";
import type { PageSaid } from "@civicsmith/slice-import-keeping";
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
  type Key,
  LEASE,
  LEASED,
  LOCKED,
  newKey,
  type Packed,
  pack,
  pathOf,
  tampered,
  type World,
  world,
} from "./world.ts";

const lease = pathOf({ is: "original", material: LEASE });
/** An edition kept as it came from its publisher's own page. */
async function brought(w: World): Promise<{ key: Key; first: Packed; at: C.ImportedRef }> {
  const key = await newKey();
  const first = await pack(caseOf(), key);
  return { key, first, at: await w.kept(first, key) };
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

  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  "whose a finding is, and when it was last accepted, is told after its acceptance ended too": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { at } = await brought(w);
    const [first] = await w.findings(at);
    const ref = first?.ref ?? assert.fail();
    assert.equal(C.workNamed(w.importing, ref), null);
    await w.accepts(at);
    const work = await C.acceptedWork(w.importing, await w.as("ann"), ref);
    assert.ok(work.ok);
    const { team, edition, shown, says, taken, accepted } = work.value;
    const names = { team, case: work.value.case, edition, shown, says, taken, acceptedAt: accepted.at };
    assert.deepEqual(C.workNamed(w.importing, ref), names);
    await w.pass(DAY);
    await w.done("ann", C.withdrawAcceptance, { at, findings: "all", reason: "We no longer need it." });
    assert.deepEqual(C.workNamed(w.importing, ref), names);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", C.expungeImported, { at, what: { at: "edition" }, ground, reason: "It names somebody." });
    assert.equal(C.workNamed(w.importing, ref), null);
  },

  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  "what did not recreate is never accepted, and a gap must be stated in the act": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await tampered(await pack(caseOf(), key), { [lease]: "another lease" });
    const at = await w.kept(packed, key, { from: "files" });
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
    const { key, first, at } = await brought(w);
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

    assert.deepEqual(w.raised(), []);
    const second = await w.kept(await pack(caseOf({}, first.document), key), key);
    assert.equal(second.edition, 2);
    // The question that rests on the older one is flagged, by the record's own cascade.
    assert.ok(flagOf(w.reading, await w.as("ann"), question as never) !== null);
    const raised = async () => (await w.findings(at))[0]?.acceptance?.raised.map((move) => move.happened);
    assert.deepEqual(await raised(), ["new_edition"]);
    assert.equal(w.accepted(ref)?.inForce, true);
    // The later edition is another team's until somebody accepts it.
    assert.deepEqual(await stands(w, second), { [LEASED]: null, [DREDGED]: null, [LOCKED]: null });
    // It is told once to the package that puts it before members, with who accepted.
    const [told, ...others] = w.raised();
    assert.deepEqual(
      [told?.edition.edition, told?.accepted, told?.suspended, told?.unstated, told?.acceptedBy, others],
      [1, 2, 0, false, ["ann"], []],
    );
    assert.deepEqual(
      told?.moves.map(({ happened }) => happened),
      ["new_edition"],
    );
    const keep = (seen: string) => ({ at, seen, gaps: [], reason: "What changed is not what we rest on." });
    assert.equal(await w.refused("ann", C.keepAcceptance, keep(before)), "edition_moved");
    const { seen } = await w.shown(at);
    const kept = await w.done("bo", C.keepAcceptance, keep((await w.shown(at, "bo")).seen));
    assert.notEqual(kept.seen, seen);
    assert.deepEqual(await raised(), []);
    assert.equal((await w.findings(at))[0]?.acceptance?.kept[0]?.by, "bo");
    assert.deepEqual(w.raised(), []);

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

  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  "a gap that comes and goes beside a newer edition leaves what is raised of that edition the same thing": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { key, first, at } = await brought(w);
    await w.accepts(at);
    await w.kept(await pack(caseOf({}, first.document), key), key);
    const raised = () => {
      const [one] = w.raised();
      return [one?.moves.length, one?.unstated, one?.mark];
    };
    const [, , mark] = raised();
    await w.pass(DAY);
    await w.checks(at, key, [{ key: key.key, revoked: true }]);
    assert.deepEqual(raised(), [1, true, mark]);
    await w.pass(DAY);
    await w.checks(at, key, [{ key: key.key, revoked: false }]);
    assert.deepEqual(raised(), [1, false, mark]);
  },

  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an acceptance is suspended while a later check says its finding did not recreate, and a new gap is raised": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { key, at } = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const ref = held?.ref ?? assert.fail();
    await w.checks(at, key, []);
    assert.deepEqual(await stands(w, at), { [LEASED]: "suspended", [DREDGED]: "suspended", [LOCKED]: null });
    assert.deepEqual([w.accepted(ref)?.inForce, (await w.shown(at)).accepted], [false, false]);
    const [suspended] = w.raised();
    assert.deepEqual([suspended?.accepted, suspended?.suspended], [2, 2]);
    const { seen } = await w.shown(at);
    assert.equal(await w.refused("ann", C.keepAcceptance, { at, seen, gaps: [], reason: "x" }), "nothing_raised");

    await w.checks(at, key, [{ key: key.key, revoked: true }]);
    const [now] = await w.findings(at);
    assert.deepEqual([now?.acceptance?.stands.is, w.accepted(ref)?.inForce], ["in_force", true]);
    const unstated = now?.acceptance?.unstated ?? [];
    assert.ok(unstated.length > 0 && unstated.every(({ is }) => is.code === "key_revoked"));
    const [gaping] = w.raised();
    assert.deepEqual([gaping?.suspended, gaping?.unstated], [0, true]);
    assert.notEqual(gaping?.mark, suspended?.mark);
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
    await w.checks(at, key, [{ key: key.key, revoked: false }]);
    const did = w.changes().map(({ happened }) => happened);
    assert.deepEqual(
      did.filter((one) => one !== "result_moved"),
      ["accepted", "acceptance_suspended", "acceptance_resumed", "acceptance_kept"],
    );
  },

  // canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
  "a gap found by a later check is raised as of the first check that found it": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { key, at } = await brought(w);
    await w.pass(5 * DAY);
    await w.accepts(at);
    await w.pass(DAY);
    const check = async () => {
      await w.checks(at, key, [{ key: key.key, revoked: true }]);
      return (await w.shown(at)).check?.at;
    };
    const found = await check();
    const [first] = w.raised();
    assert.deepEqual([first?.unstated, first?.since], [true, found]);
    await w.pass(DAY);
    assert.notEqual(await check(), found);
    assert.deepEqual(
      w.raised().map(({ since, mark }) => [since, mark]),
      [[found, first?.mark]],
    );
  },

  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that a publisher says otherwise of itself or its stake is told of each edition, though it says as before again":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { key, first, at } = await brought(w);
      const second = await w.kept(await pack(caseOf({}, first.document), key), key);
      const { says } = await w.shown(at);
      assert.ok(says !== null && "team" in says.identity);
      const { identity, readAt } = says;
      const editions = await Promise.all([at, second].map(async (one) => (await w.shown(one)).id));
      const history = await w.history(at);
      let heard = w.changes().length;
      /** What the feed tells since it was last asked. */
      const told = () => {
        const all = w.changes();
        const since = all.slice(heard);
        heard = all.length;
        return since.map(({ happened, edition, findings }) => [happened, edition, findings]);
      };
      assert.ok(
        !w.changes().some(({ happened }) => happened === "publisher_said"),
        "a first page says nothing otherwise",
      );
      const each = editions.map((edition) => ["publisher_said", edition, null]).sort();
      const page = async (over: Parameters<typeof w.pageSays>[1]) => {
        await w.pageSays(at, { identity, ...over });
        return told().sort();
      };
      const { seen } = await w.shown(at);
      const stake = { says: "One of us, Jo Park, rents there", since: readAt };
      const before = new Date(Date.parse(readAt) - DAY).toISOString() as typeof readAt;
      assert.deepEqual(await page({}), []);
      assert.deepEqual(await page({ matterStake: stake, readAt: before }), [], "a later page said otherwise already");
      assert.deepEqual(await page({ matterStake: "stake_untold" }), []);
      assert.equal((await w.shown(at)).seen, seen);
      assert.deepEqual(await page({ matterStake: stake }), each);
      assert.notEqual((await w.shown(at)).seen, seen, "a member who accepts reads it first");
      assert.deepEqual(await page({}), each);
      assert.deepEqual(await page({ identity: { ...identity, stake: null } }), each);
      const listed = async (stamps: NonNullable<PageSaid["editions"]>[number]["standing"]["stamps"]) =>
        page({
          editions: [
            {
              edition: at.edition,
              document: first.manifest.document,
              publishedAt: readAt,
              standing: { newest: null, withdrawn: false, stamps },
            },
          ],
        });
      const gone = { ground: "unlawful_to_hold", reason: "It named a child." } as const;
      const stamp = { at: readAt, is: "document_deleted", entry: 3, material: LEASE, ...gone } as const;
      await listed([]);
      const its = each.filter(([, id]) => id === editions[0]);
      assert.deepEqual([await listed([]), await listed([stamp])], [[], its]);
      assert.deepEqual(await listed([]), its, "it lists it as whole again");
      assert.deepEqual(await w.history(at), history, "which is no act of anybody's");

      await w.done("ann", C.expungeImported, {
        at: { imported: at.imported, edition: null },
        what: { at: "publisher_says" },
        ground: { ground: "unlawful_to_hold" },
        reason: "We may not hold it.",
      } as never);
      assert.deepEqual(told().sort(), each);
      assert.deepEqual(await page({ identity: { ...identity, stake: null } }), [], "it is expunged still");
    },
});
