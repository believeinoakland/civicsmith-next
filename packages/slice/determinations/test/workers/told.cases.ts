// What is told once a determination came to stand otherwise by no member's act: the note the consumer keeps, the feed
// for the packages above and the To-do; and the same once a copy is put back.
import assert from "node:assert/strict";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import {
  DETERMINATIONS_PACKAGE,
  type DeterminationsPosition,
  determinationsChangedAfter,
  determinationsOnFindings,
  determinationsRebuild,
  determine,
  linkCure,
  outcomeStands,
  reevaluate,
  supersede,
} from "../../contract.ts";
import {
  adopts,
  begun,
  day,
  determined,
  event,
  looked,
  norm,
  partOf,
  placed,
  recorded,
  says,
  seenBy,
} from "./support.ts";
import { determinationsOf, preparedOf, world } from "./world.ts";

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
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
  "a fall is told once, to whoever looked last, until a member looks or takes its place": async (state, env) => {
    const w = world(state, env);
    await w.settle();
    const { office, its, withdraw, of } = await begun(w);
    const norms = [{ ...its, outcome: "noncompliant" as const }];
    const heard = listening(w);
    const id = await determined(w, { ...of, norms }, "bo");
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [["made"], []]);

    await withdraw();
    assert.equal((await seenBy(w, id)).standing.is, "undetermined", "no read waits for the consumer");
    assert.deepEqual([heard(), await items(w)], [[], []]);
    await w.settle();
    assert.deepEqual([heard(id), await items(w)], [["unsettled"], [[id, "norm_moved", 1, to("bo")]]]);
    assert.deepEqual(await items(w, "dee"), [], "who may not see it is told nothing");
    const [item] = await w.items("ann", DETERMINATIONS_PACKAGE);
    const doors = typeof item?.door === "string" ? [] : (item?.door ?? []);
    assert.deepEqual(
      doors.map(({ op }) => op.name),
      [reevaluate.description.name, supersede.description.name],
    );

    // Once who looked last has left, it is the owners', and with none it is nobody's yet.
    const project = w.here.projects.get(TIPS);
    project?.joined.delete("bo");
    assert.deepEqual((await items(w))[0]?.[3], [{ to: "owners", project: TIPS }]);
    project?.joined.add("bo");

    // Put back, it still waits for a look; nothing is told again, and a look ends the note.
    await adopts(w, its, office);
    await w.pass(2 * DAY);
    assert.deepEqual([heard(), (await items(w)).length], [[], 1]);
    assert.equal((await looked(w, id)).ok, true);
    assert.deepEqual([heard(), await items(w)], [["settled"], []]);

    // Another edition of what it rests on stirs and tells nobody.
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [[], []]);
    const other = await determined(w, { ...of, norms, inPlaceOf: id });
    assert.deepEqual([heard(id), await items(w)], [["superseded"], []]);
    assert.equal((await seenBy(w, other)).standing.is, "live");
  },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "whoever looked last is told of a fall whose cause they may not see, and not what it is": async (state, env) => {
    const w = world(state, env);
    const { of } = await begun(w);
    const hidden = await norm(w, "LP 202", ["2000-01-01", "2024-12-31"], null, DUES);
    const id = await determined(w, { ...of, norms: [{ ...hidden, outcome: "compliant" }] });
    assert.equal((await looked(w, id, null, "bo")).ok, true);
    await placed(w, of.event, day("2025-03-01"));
    await w.settle();
    const { standing, withheld } = await seenBy(w, id, "bo");
    assert.deepEqual([standing, withheld], [{ is: "undetermined", because: [] }, true]);
    assert.deepEqual(await items(w, "bo"), [[id, "cause_withheld", 0, to("bo")]]);
    assert.deepEqual(await items(w), [[id, "norm_moved", 1, to("bo")]]);
  },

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
    assert.equal(outcomeStands(determinationsOf(w), part.consequence)?.stands, null);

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
    assert.equal(outcomeStands(determinationsOf(w), part.consequence)?.stands, false);
    await w.pass(DAY);
    assert.deepEqual(heard(), []);
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "a piece that a newer copy no longer holds stirs a determination, and one it holds doesn't": async (state, env) => {
    const w = world(state, env);
    const { breach } = await begun(w);
    const ADDRESS = "https://port.example/minutes";
    const first = await capture(w, ADDRESS, "The lease was signed on 3 June 2024.\n\nIt was put to no vote.");
    const shownBy = [await passage(w, first.document, 0)];
    const shown = { ...breach, act: { ...breach.act, shownBy } };
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...shown });
    const stirred = async () => (await seenBy(w, id)).stirred;
    await w.pass(DAY);
    assert.deepEqual(await stirred(), []);
    await capture(w, ADDRESS, "The lease was signed on 3 June 2024.\n\nIt was put to a vote later.");
    await w.pass(DAY);
    assert.deepEqual(await stirred(), [], "the passage cited stands there");
    await capture(w, ADDRESS, "Nothing was signed that summer.\n\nThe page was moved.");
    await w.pass(DAY);
    assert.deepEqual(await stirred(), ["piece_moved"]);
    assert.equal((await looked(w, id)).ok, true);
    await w.pass(DAY);
    assert.deepEqual(await stirred(), [], "each pairing is told of once");
    // Nor is it in a copy put back, or of one made, or put in its place, once that copy was held.
    determinationsRebuild(determinationsOf(w)).rebuild(null);
    const { determination: other } = await w.done("ann", determine, { project: TIPS, ...shown });
    const by = { determination: other, by: shown, reason: says("Anew.") };
    const { determination: later } = await w.done("ann", supersede, by);
    await w.pass(DAY);
    const others = [(await seenBy(w, other)).stirred, (await seenBy(w, later)).stirred];
    assert.deepEqual([await stirred(), ...others], [[], [], []]);
    await capture(w, ADDRESS, "The page is gone.\n\nIt is kept nowhere.");
    await w.pass(DAY);
    assert.deepEqual([await stirred(), (await seenBy(w, later)).stirred], [["piece_moved"], ["piece_moved"]]);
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
    assert.deepEqual(outcomeStands(determinationsOf(w), cure.cure), {
      of: [broken, curing],
      statement: null,
      stands: true,
    });
    // The breach falls with whom the norm binds; that the act kept it doesn't, and the cure stands.
    await withdraw();
    await w.settle();
    assert.deepEqual([heard(broken), (await seenBy(w, curing)).standing.is], [["unsettled"], "live"]);
    assert.equal(outcomeStands(determinationsOf(w), cure.cure)?.stands, false);
    await adopts(w, its, office);
    await determined(w, { ...found, norms: [{ ...its, outcome: "unclear" }], inPlaceOf: curing });
    await w.settle();
    assert.deepEqual(heard(broken), ["cure_moved"]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back notes anew what reads undetermined, and counts what moved since a look by when it did": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, withdraw, of } = await begun(w);
    const norms = [{ ...its, outcome: "noncompliant" as const }];
    const [fallen, settled] = [await determined(w, { ...of, norms }), await determined(w, { ...of, norms })];
    const again = await withdraw().then(() => adopts(w, its, office));
    assert.equal((await looked(w, settled)).ok, true);
    await w.settle();
    const heard = listening(w);
    const last = Math.max(
      ...determinationsChangedAfter(determinationsOf(w), null, 500).changes.map((one) => one.position),
    );

    // What never leaves is gone, the secret among it.
    w.clock.advance(MINUTE);
    const { sql: raw } = state.storage;
    for (const { name } of DETERMINATIONS_PACKAGE.tables.filter(({ exportClass }) => exportClass === "never")) {
      const [row] = raw
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%slice_determinations%${name}`)
        .toArray();
      raw.exec(`DELETE FROM "${row?.name}"`);
    }
    const rebuilding = determinationsRebuild(determinationsOf(w));
    assert.deepEqual([rebuilding.tables, rebuilding.rebuild(null), rebuilding.rebuild(null)], [[], null, null]);
    // The consumer goes first: it waits for no read to draw what never left.
    await w.settle();
    assert.deepEqual(
      [(await seenBy(w, fallen)).standing.is, (await seenBy(w, settled)).standing.is],
      ["undetermined", "live"],
    );
    const { changes } = determinationsChangedAfter(determinationsOf(w), null, 500);
    assert.deepEqual(
      changes.map(({ determination, did }) => [determination, did]),
      [[fallen, "unsettled"]],
    );
    assert.ok(changes.every(({ position }) => position > last));
    // Once moved and once put back since the look, both told in the copy, is a fall there too.
    await again();
    await adopts(w, its, office);
    await w.settle();
    assert.deepEqual([heard(settled), (await seenBy(w, settled)).standing.is], [["unsettled"], "undetermined"]);
  },
});
