// What is told once a determination came to stand otherwise by no member's act: the note the consumer keeps, the feed
// for the packages above and the To-do; and the same once a copy is put back.
import assert from "node:assert/strict";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import {
  DETERMINATIONS_PACKAGE,
  type DeterminationsPosition,
  determinationsChangedAfter,
  determinationsOnFindings,
  determinationsRebuild,
} from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, TIPS, type Who, type World } from "@civicsmith/world";
import { adopts, judged } from "@civicsmith/world-determinations/cases";
import { breachEffectsRebuild, linkCure, outcomeStands } from "../../contract.ts";
import { begun, day, event, partOf, recorded, seenBy } from "./support.ts";
import { breachEffectsOf, determinationsOf, preparedOf, world } from "./world.ts";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
/** What the feed told since the last asking, of one determination or of every one. */
function listening(w: World) {
  let after: DeterminationsPosition | null = null;
  return (of?: string) => {
    const { changes, next } = determinationsChangedAfter(determinationsOf(w), after, 500);
    after = next;
    return changes
      .filter(({ determination, did }) => (of === undefined || determination === of) && did !== "answered")
      .map(({ did }) => did);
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
    const { its, found, edition, of } = await begun(w);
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
    const id = await judged(w, { ...of, findings: [held] }, "noncompliant");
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
    const other = await judged(w, { ...of, findings: [held], inPlaceOf: id }, "noncompliant");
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

  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  "a breach is told that its cure stands no more once the curing determination falls": async (state, env) => {
    const w = world(state, env);
    const { office, its, withdraw, of } = await begun(w);
    const id = await judged(w, of, "unclear");
    const broken = await judged(w, { ...of, inPlaceOf: id }, "noncompliant");
    const found = { ...of, event: await event(w, day("2026-09-10")) };
    const curing = await judged(w, found, "compliant");
    const linking = { breach: broken, norm: its.norm, portion: null, cure: { by: curing }, why: null };
    const { cure } = await w.done("ann", linkCure, linking);
    const heard = listening(w);
    await w.settle();
    assert.deepEqual(heard(broken), ["made", "restated", "cured"]);
    const { mark, ...stands } = outcomeStands(breachEffectsOf(w), cure.cure) ?? assert.fail("there is such a cure");
    assert.deepEqual([stands, mark === null], [{ of: [broken, curing], statement: null, stands: true }, false]);
    // Whom the rule binds bears on both acts alike: neither reads that it was broken or kept while that isn't known.
    await withdraw();
    await w.settle();
    assert.deepEqual(
      [heard(broken).sort(), (await seenBy(w, curing)).norms[0]?.reads],
      [["cure_moved", "restated"], "undetermined"],
    );
    assert.equal(outcomeStands(breachEffectsOf(w), cure.cure)?.stands, false);
    await adopts(w, its, office);
    await w.settle();
    assert.deepEqual(heard(broken).sort(), ["cure_moved", "restated"]);
    const unclear = await judged(w, { ...found, inPlaceOf: curing }, "unclear");
    await w.settle();
    assert.deepEqual(heard(broken), ["cure_moved"]);
    // In a copy put back a cure is taken as it stands then, and what moves it afterwards is told.
    for (const rebuilding of [determinationsRebuild(determinationsOf(w)), breachEffectsRebuild(breachEffectsOf(w))])
      assert.deepEqual([rebuilding.tables, rebuilding.rebuild(null)], [[], null]);
    await w.settle();
    assert.ok(!heard(broken).includes("cure_moved"));
    await judged(w, { ...found, inPlaceOf: unclear }, "compliant");
    await w.settle();
    assert.deepEqual(heard(broken), ["cure_moved"]);
  },
});
