// Why an act fell short, as members state it: while a norm reads that it wasn't followed, to whom that may be told, and in
// what a search reads.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { newDraftId } from "@civicsmith/kernel-work";
import { leaveOut } from "@civicsmith/slice-norm-answers";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import {
  beginDetermination,
  breachStands,
  determinationsChangedAfter,
  expungeFromDeterminations,
  reevaluate,
  stateCause,
  supersede,
} from "../../contract.ts";
import { bylaw, finding, looked, says, seenBy } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const WORDS = "Nobody told the clerk of the contract.";
const isSearched = async (w: World, id: string) =>
  value(readBundle(w.reader, await w.as("ann"), id as never)).body.includes(WORDS);
/** The bylaw broken, a determination of it, and what states its cause. */
async function broken(w: World, given: Parameters<typeof bylaw>[2] = {}) {
  const its = await bylaw(w, "£72,000", given);
  const { determination: id } = await w.done("ann", beginDetermination, { project: TIPS, ...its.asked });
  const cause = { says: says(WORDS), shownBy: [{ question: its.found.question }] };
  const stating = (given: object = {}) => ({ determination: id, cause, reason: says("The clerk said so."), ...given });
  const seen = async (who: Who) => {
    const { cause: said, causesSaid, withheld } = await seenBy(w, id, who);
    return [said?.says.words ?? null, causesSaid.length, withheld];
  };
  return { ...its, id: String(id), cause, stating, seen };
}

export const Cases = casesObject({
  // canon:nh6ewp — The published form of an obligation-against-act finding
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a cause is stated while a norm wasn't followed, and what was said of it before can go for good": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { id, stating, seen, contracted, certified, edition, asked, act } = await broken(w);
    const refused = (given: object = {}) => w.refused("ann", stateCause, stating(given) as never);
    const standing = () => breachStands(determinationsOf(w), id as never)?.is;
    await contracted();
    assert.deepEqual([await refused(), standing()], ["cause_of_no_breach", "no_breach"]);
    await certified();
    await w.settle();
    assert.equal(standing(), "live");
    assert.equal(await refused({ cause: { says: says(WORDS), shownBy: [] } }), "cause_unshown");
    const accusing = says("The city broke the bylaw since nobody told it.");
    assert.equal(await refused({ cause: { ...stating().cause, says: accusing } }), "words_accuse");
    assert.equal(await refused({ reason: accusing }), "words_accuse");
    await w.done("ann", stateCause, stating());
    await w.done("bo", stateCause, stating({ cause: { ...stating().cause, says: says(`${WORDS} Nor the mayor.`) } }));
    assert.deepEqual(await seen("bo"), [`${WORDS} Nor the mayor.`, 2, false]);
    assert.equal(await isSearched(w, id), true);
    const { changes } = determinationsChangedAfter(determinationsOf(w), null, 100);
    assert.equal(changes.filter(({ did }) => did === "cause").length, 2);

    // While it reads undetermined nothing fell short for it to explain.
    const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
    await entered(w, edition, withdrawal, null);
    await w.settle();
    assert.deepEqual([await seen("ann"), await isSearched(w, id)], [[null, 2, false], false]);
    assert.deepEqual([await refused(), standing()], ["cause_of_no_breach", "undetermined"]);
    const next = await finding(w, "Was the tenant told?");
    const anew = { from: "published", ...(await next.publish()), finding: next.question } as const;
    assert.equal((await looked(w, id, [anew])).ok, true);
    await w.settle();
    assert.deepEqual([(await seen("ann"))[0], await isSearched(w, id)], [`${WORDS} Nor the mayor.`, true]);

    // An outcome that moved hides it too, and no page gives what was said then: each act of it is told still.
    const [first] = (await seenBy(w, id)).norms.flatMap(({ answers }) =>
      answers.filter(({ question }) => question === "approved_first").flatMap(({ laid }) => laid),
    );
    await w.done("ann", leaveOut, {
      ...{ ...act, question: "approved_first", what: { laid: first?.laid }, why: "another_act", shownBy: [] },
      says: says("It is of another contract."),
    } as never);
    await w.settle();
    assert.deepEqual([await seen("ann"), await isSearched(w, id)], [[null, 2, false], false]);
    await w.done("ann", stateCause, { determination: id, cause: null, reason: says("It proved nothing.") });
    const [said, , back] = (await seenBy(w, id)).causesSaid;
    assert.ok(said !== undefined && back !== undefined);
    const removing = { what: [{ act: said }], ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." };
    await w.done("ann", expungeFromDeterminations, removing as never);
    assert.equal((await seenBy(w, id)).causesSaid.includes(said), false);

    // What a purge took is gone for everybody, and keeps the rest from being removed by nobody.
    const { shownBy } = asked.act;
    await w.purge(String(shownBy[0]?.document));
    await w.settle();
    const left = (await seenBy(w, id)).causesSaid;
    assert.ok(left.length > 0);
    const rest = { ...removing, what: left.map((one) => ({ act: one })) };
    await w.done("ann", expungeFromDeterminations, rest as never);
    assert.deepEqual((await seenBy(w, id)).causesSaid, []);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a cause is told to whoever sees one of a paper's projects, and searched while no paper is limited to another too":
    async (state, env) => {
      const w = world(state, env);
      const { id, stating, seen, contracted, certified, act, paper, lays, signed } = await broken(w, { only: [TIPS] });
      await contracted();
      await certified();
      await w.settle();
      await w.done("ann", stateCause, stating());
      const told = [WORDS, 1, false];
      assert.deepEqual([await isSearched(w, id), await seen("bo")], [true, told]);

      // Another paper that says the same and moves no outcome. The assistant sees none that is limited to a project
      // whose material is kept from AI too, and a search is one for all.
      const same = await bring(w, "Signed on 3 March 2026.\n\nThe total price is £72,000.\n\nA second print.");
      await limit(w, same.document, [TIPS, DUES]);
      await w.settle();
      const { next: after } = determinationsChangedAfter(determinationsOf(w), null, 100);
      const { norm } = await lays("over_limit", same.document, 1, signed);
      await w.settle();
      const { changes } = determinationsChangedAfter(determinationsOf(w), after, 100);
      assert.deepEqual([...new Set(changes.map(({ did }) => did))], ["answered"]);
      assert.deepEqual([await isSearched(w, id), await seen("bo")], [false, told]);
      const its = norm.answers
        .find(({ question }) => question === "over_limit")
        ?.laid.find(({ documents }) => documents.some(({ document }) => document === same.document));
      await w.done("ann", leaveOut, {
        ...{ ...act, question: "over_limit", what: { laid: its?.laid }, why: "another_act", shownBy: [] },
        says: says("It is of another contract."),
      } as never);
      await w.settle();
      assert.equal(await isSearched(w, id), true);

      // Limited to the project alone, whoever sees the one sees the other.
      await limit(w, paper, [TIPS]);
      await w.settle();
      assert.deepEqual([await isSearched(w, id), await seen("bo")], [true, told]);
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a norm limited to another project too keeps the cause from a search, and from no page": async (state, env) => {
    const w = world(state, env);
    const { id, stating, seen, contracted, certified } = await broken(w, { only: [TIPS, DUES] });
    await contracted();
    await certified();
    await w.settle();
    await w.done("ann", stateCause, stating());
    await w.settle();
    assert.deepEqual([await isSearched(w, id), await seen("bo")], [false, [WORDS, 1, false]]);
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a reason takes no mark of a machine's draft, and a cause does": async (state, env) => {
    const w = world(state, env);
    const { id: determination, stating, contracted, certified, asked, cause } = await broken(w);
    await contracted();
    await certified();
    await w.settle();
    const marked = (words: string) => ({ words: words, drafted: { draft: newDraftId(w.randomness), edited: true } });
    const reason = marked("The clerk said so.") as never;
    const refused = [
      await w.refused("ann", supersede, { determination, by: asked, reason }),
      await w.refused("ann", reevaluate, { determination, seen: "x", findings: null, reason }),
      await w.refused("ann", stateCause, stating({ reason }) as never),
    ];
    assert.deepEqual([...new Set(refused)], ["arguments_malformed"]);
    await w.done("ann", stateCause, stating({ cause: { ...cause, says: marked(WORDS) } }));
  },
});
