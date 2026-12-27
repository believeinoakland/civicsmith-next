// What is told once a determination came to stand otherwise by no member's act: the note the consumer keeps, the feed
// for the packages above and the To-do; and the same once a copy is put back.
import assert from "node:assert/strict";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import { readCandidate } from "@civicsmith/slice-contradiction";
import { reopenCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import {
  DETERMINATIONS_PACKAGE,
  type DeterminationsPosition,
  determinationsChangedAfter,
  determinationsOnFindings,
  determinationsRebuild,
  determine,
  supersede,
} from "@civicsmith/slice-determinations";
import { flagImported } from "@civicsmith/slice-import";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { cited, concluded, draws } from "@civicsmith/world/slice-inquiry";
import { breachEffectsRebuild, linkCure, outcomeStands } from "../../contract.ts";
import { adopts, begun, day, determined, event, looked, partOf, recorded, says, seenBy } from "./support.ts";
import { theirs } from "./theirs.ts";
import { breachEffectsOf, determinationsOf, preparedOf, world } from "./world.ts";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
/** What the feed told since the last asking, of one determination or of every one. */
function listening(w: World) {
  let after: DeterminationsPosition | null = null;
  return (of?: string) => {
    const { changes, next } = determinationsChangedAfter(determinationsOf(w), after, 500);
    after = next;
    return changes.filter(({ determination }) => of === undefined || determination === of).map(({ did }) => did);
  };
}
const items = async (w: World, who: Who = "ann") =>
  (await w.items(who, DETERMINATIONS_PACKAGE)).map(({ subject, summary, addressed }) => [
    subject.id,
    summary.code,
    summary.values.causes,
    addressed,
  ]);
const to = (member: string) => [{ to: "member", member }];

export const Cases = casesObject({
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  "one on a held finding comes back by itself, and is told of as its case is published": async (state, env) => {
    const w = world(state, env);
    const { its, found, edition, breach } = await begun(w);
    const checkedAt = at(w.clock.now());
    let now: HeldState = { is: "held" };
    const moved: { readonly preparation: never; readonly at: typeof checkedAt }[] = [];
    const one = {
      preparation: "PREP-1",
      as: edition,
      finding: found.question,
      version: "1",
      role: "finding",
      checkedAt,
    };
    preparedOf(w).held = {
      findings: () => ({ held: [one as unknown as HeldFinding], untold: false }),
      stands: () => now,
      movedAfter: (_project, after) => ({ moved: moved.slice(after ?? 0), next: moved.length || after }),
    };
    const held = { from: "held", preparation: "PREP-1", finding: found.question } as const;
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...breach, findings: [held] });
    const on = () =>
      determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]).map((is) => is.standing?.is);
    const part = await recorded(w, id, partOf(its));
    const heard = listening(w);
    await w.settle();
    heard();
    assert.deepEqual(on(), [undefined], "the held case may ask this in turn");
    assert.equal(outcomeStands(breachEffectsOf(w), part.consequence)?.stands, null);
    const [waits] = determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]);
    assert.equal(waits?.mark, null);

    now = { is: "undetermined", why: "facts_unread" } as unknown as HeldState;
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [["unsettled"], [[id, "check_unread", 1, to("ann")]]]);
    now = { is: "held" };
    assert.deepEqual(await items(w), [], "it reads live at once, whether or not the consumer saw it");
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [["settled"], []]);

    // Its case is published once another has its place: both are told of.
    const by = { ...breach, findings: [held] };
    const { determination: other } = await w.done("ann", supersede, { determination: id, by, reason: says("Anew.") });
    await w.settle();
    heard();
    now = { is: "published", as: edition } as unknown as HeldState;
    moved.push({ preparation: "PREP-1" as never, at: at(w.clock.now()) });
    await w.settle();
    assert.deepEqual([heard(), on()], [["republished", "republished"], ["live"]]);
    for (const each of [id, other]) assert.equal(listening(w)(each).at(-1), "republished");
    assert.equal(outcomeStands(breachEffectsOf(w), part.consequence)?.stands, false);
    await w.pass(DAY);
    assert.deepEqual(heard(), []);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
  "a flag on another team's edition stirs what rests on a finding of ours that cites it, until one who is told looks":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, found } = await begun(w);
      const { at: edition, finding } = await theirs(w);
      assert.ok(finding.from === "accepted");
      const { from: _, ...ref } = finding;
      const target = { kind: "imported_finding", ...ref };
      await cited(w, found.question, { target } as never);
      const flags = async (issue: string) => {
        await w.done("ann", flagImported, { at: edition, finding: null, issue });
        await w.settle();
        await w.pass(MINUTE);
      };
      await flags("It misreads the minutes.");
      const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
      const both = async () => [(await seenBy(w, id)).stirred, (await seenBy(w, id, "bo")).stirred];
      assert.deepEqual(await both(), [[], []], "it stood as this was determined");
      await flags("It names another lease.");
      assert.deepEqual(await both(), [["finding_reopened"], ["finding_reopened"]]);
      assert.equal((await looked(w, id, null, "bo")).ok, true);
      assert.deepEqual(await both(), [[], []]);
    },

  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  "a side found wrong stirs what rests on it each time, for who sees one side too, and not where it stood already":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, found } = await begun(w);
      const paper = async (words: string) => (await bring(w, words)).document;
      const wrong = await concluded(w, "When was the vote?", "It was in May", await paper("The vote was in May."));
      const given = { project: MINE };
      const other = await concluded(w, "When did it meet?", "It was in June", await paper("It met in June."), given);
      await cited(w, found.question, { target: { kind: "inquiry", inquiry: wrong.question } } as never);
      await draws(w, TIPS, wrong.question);
      const side = ({ question }: { readonly question: string }) => ({ claim: { question, version: "first" } });
      const candidate = await conflict(w, side(wrong) as never, side(other) as never);
      const { a } = await w.done("ann", readCandidate, { candidate });
      const says = { candidate, wrong: JSON.stringify(a.side).includes(wrong.question) ? "a" : "b" } as const;
      const findsWrong = async () => {
        await w.done("ann", sayOneIsWrong, { ...says, reason: "The minutes say June." });
        await w.settle();
        await w.pass(MINUTE);
      };
      await findsWrong();
      const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
      const both = async () => [(await seenBy(w, id)).stirred, (await seenBy(w, id, "bo")).stirred];
      assert.deepEqual(await both(), [[], []], "it stood as this was determined");
      for (const _ of ["again", "and again"]) {
        await w.done("ann", reopenCandidate, { candidate, reason: "It isn't so sure." });
        await w.settle();
        await w.pass(MINUTE);
        assert.deepEqual(await both(), [[], []]);
        await findsWrong();
        assert.deepEqual(await both(), [["finding_reopened"], ["finding_reopened"]]);
        assert.equal((await looked(w, id, null, "bo")).ok, true);
        assert.deepEqual(await both(), [["finding_reopened"], []]);
        assert.equal((await looked(w, id)).ok, true);
        assert.deepEqual(await both(), [[], []]);
      }
    },

  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  "a breach is told that its cure stands no more once the curing determination falls": async (state, env) => {
    const w = world(state, env);
    const { office, its, withdraw, of } = await begun(w);
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "unclear" }] });
    const broken = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }], inPlaceOf: id });
    const norms = [{ ...its, outcome: "compliant" as const }];
    const found = { ...of, event: await event(w, day("2024-09-10")), norms };
    const curing = await determined(w, found);
    const linking = { breach: broken, norm: its.norm, portion: null, by: curing, why: null };
    const { cure } = await w.done("ann", linkCure, linking);
    const heard = listening(w);
    await w.settle();
    assert.deepEqual(heard(broken), ["made", "cured"]);
    const { mark, ...stands } = outcomeStands(breachEffectsOf(w), cure.cure) ?? assert.fail("there is such a cure");
    assert.deepEqual([stands, mark === null], [{ of: [broken, curing], statement: null, stands: true }, false]);
    // The breach falls with whom the norm binds; that the act kept it doesn't, and the cure stands.
    await withdraw();
    await w.settle();
    assert.deepEqual([heard(broken), (await seenBy(w, curing)).standing.is], [["unsettled"], "live"]);
    assert.equal(outcomeStands(breachEffectsOf(w), cure.cure)?.stands, false);
    await adopts(w, its, office);
    const unclear = await determined(w, { ...found, norms: [{ ...its, outcome: "unclear" }], inPlaceOf: curing });
    await w.settle();
    assert.deepEqual(heard(broken), ["cure_moved"]);
    // In a copy put back a cure is taken as it stands then, and what moves it afterwards is told.
    for (const rebuilding of [determinationsRebuild(determinationsOf(w)), breachEffectsRebuild(breachEffectsOf(w))])
      assert.deepEqual([rebuilding.tables, rebuilding.rebuild(null)], [[], null]);
    await w.settle();
    assert.ok(!heard(broken).includes("cure_moved"));
    await determined(w, { ...found, inPlaceOf: unclear });
    await w.settle();
    assert.deepEqual(heard(broken), ["cure_moved"]);
  },
});
