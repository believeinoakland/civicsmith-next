// What a letter says beside Civicsmith's statement that a rule was not followed once something put that right: the
// office's undoing of its act, or a later act, in the same paragraph; nothing of the breach while the event behind it is
// withdrawn; and, of one that not everybody in the project sees, nothing but a warning to whoever sees it.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { endCure, linkCure } from "@civicsmith/slice-breach-effects";
import { rulesToldOtherwise, statementOutside } from "@civicsmith/slice-filing-facts";
import { bringEventBack, eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { arrivedAt, limit } from "@civicsmith/world/intake-capture";
import { stateInCase } from "@civicsmith/world/stated-cases";
import { timeOf } from "@civicsmith/world/substrate-time";
import { followedLater, type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { canceled } from "@civicsmith/world-determinations/cases";
import { beforeApproving, beforePreparing } from "../../contract.ts";
import { carrying, foundOf, statementsOpened } from "./cited.ts";
import { approve, OWN, prepare, readAs, refusals, revise } from "./saying.ts";
import { factsOf, opened, words, world } from "./world.ts";

const LETTER = "We write about the contract. {{statement}} Please answer us.";
const BROKEN = "the rule was not followed.";
const UNDONE = "the office undid the act. Its own document of 2026-08-04 shows it.";
/** An action that carries the statement of a breach which a case states, and a letter for it. */
async function writing(w: World) {
  const one = await oneOfEach(w);
  await statementsOpened(w, one, one.determination);
  stateInCase(w, one);
  const action = await opened(w, one.office, carrying(one, "not_followed"));
  const { text } = await prepare(w, action, LETTER);
  return { one, action, text };
}
/** Has a member link a paper of the office's own, which cancels the act, as what put the breach right. */
const linked = async (w: World, one: OneOfEach, piece: Awaited<ReturnType<typeof canceled>>["piece"]) => {
  const breach = { breach: one.determination, norm: one.norm, portion: null };
  return (await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null })).cure.cure;
};
const nobodyGave = (w: World, document: string) =>
  w.done("ann", recordGiver, {
    ...{ document, arrived: arrivedAt(w, document as never), giver: "no_one", reason: "It lay there." },
  } as never);
/** The one statement of a letter as a member reads it, and by which codes its approval is refused. */
async function stood(w: World, text: string, who: Who = "ann") {
  const [placed] = (await readAs(w, text, who)).statements;
  assert.ok(placed !== undefined);
  return { ...placed, codes: (await refusals(w, text, who)).map(({ code }) => code) };
}

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a breach is stated with the office's undoing beside it, and not at all while the event behind that is withdrawn, until it is back or the link is ended":
    async (state, env) => {
      const w = world(state, env);
      const { one, action, text } = await writing(w);
      const first = await stood(w, text);
      assert.deepEqual([first.stands, first.codes], ["stands", []]);
      assert.ok(first.says?.includes(BROKEN) && !first.says.includes("undid"), first.says ?? "none");

      const { document, piece } = await canceled(w, { on: "2026-08-04", by: one.office });
      const cure = await linked(w, one, piece);
      // Who gave the paper isn't told, so it may not be told of outside; and the breach isn't stated without it.
      const kept = await stood(w, text);
      assert.deepEqual([kept.stands, kept.now, kept.codes], ["gone", null, ["statement_not_current"]]);
      await nobodyGave(w, document);
      const moved = await stood(w, text);
      assert.deepEqual([moved.stands, moved.codes], ["moved", ["statement_not_current"]]);
      assert.ok(moved.now?.includes(BROKEN) && moved.now.endsWith(UNDONE), moved.now ?? "none");
      assert.ok(!moved.now?.includes("the rule was followed"));

      const again = await revise(w, text, LETTER);
      const placed = await stood(w, text);
      assert.deepEqual([placed.stands, placed.says, placed.codes], ["stands", moved.now, []]);
      assert.ok(placed.from.includes(document) && again.exhibits.some((its) => its.piece.document === document));
      const of = { determination: one.determination, norm: one.norm as never, portion: null };
      const inPacket = statementOutside(factsOf(w), await w.as("bo"), of);
      assert.equal(inPacket.ok && inPacket.value.says, moved.now);

      const days = { from: "2026-08-04", to: null };
      const read = eventsConcerning(timeOf(w), await w.as("bo"), one.office as never, ["termination"], 100, days);
      const event = (read.ok ? read.value.events : []).at(-1)?.id ?? assert.fail("the paper tells of an event");
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event, reason: "It was entered by mistake." });
      for (const who of ["ann", "bo"] as const) {
        const { stands, now, codes } = await stood(w, text, who);
        assert.deepEqual([stands, now, codes], ["cure_withdrawn", null, ["statement_not_current"]], who);
        const { blanks } = await w.done(who, beforePreparing, { action, purpose: OWN });
        const statement = blanks.find(({ name }) => name === "statement");
        assert.equal(statement?.value === null && statement.why, "cure_withdrawn", who);
      }
      await w.pass(SECOND);
      await w.done("ann", bringEventBack, { event });
      assert.deepEqual([(await stood(w, text)).stands, (await stood(w, text)).codes], ["stands", []]);

      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event, reason: "It was entered by mistake." });
      await w.pass(SECOND);
      await w.done("bo", endCure, { cure, why: words("The office never wrote it.") });
      const ended = await stood(w, text);
      assert.deepEqual([ended.stands, ended.now], ["moved", first.says]);
    },

  // canon:c3fsvd — Cure
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  "a breach that a later act put right is stated with Civicsmith's whole statement of that act": async (state, env) => {
    const w = world(state, env);
    const { one, text } = await writing(w);
    const later = await followedLater(w, one);
    await statementsOpened(w, one, later);
    const { stands, now, says } = await stood(w, text);
    assert.equal(stands, "moved");
    assert.ok(says !== null && now?.startsWith(`${says} `), now ?? "none");
    const beside = now?.slice(says.length) ?? "";
    assert.ok(beside.includes("another act of the office") && !beside.includes("undid"), beside);
    assert.ok(beside.includes("2026-09-10") && beside.includes("the rule was followed."), beside);
    assert.ok(beside.includes("Not looked at: "), beside);
    // That day is the later act's: a sentence of fact says it by what was determined of that act, and not of the breach.
    const said = [["The lease was let on September 10, 2026.", "fact"]] as const;
    const [[ofBreach], [ofLater]] = [
      await foundOf(w, one.office, [{ determination: one.determination }], said),
      await foundOf(w, one.office, [{ determination: later }], said),
    ] as const;
    assert.ok(ofBreach !== undefined && ofBreach !== null && ofBreach.length > 0, "by the breach");
    assert.deepEqual(ofLater, []);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an undoing by a paper that not everyone in the project sees changes nothing in the letter, and is told before approving to whoever sees it alone":
    async (state, env) => {
      const w = world(state, env);
      const { one, action, text } = await writing(w);
      const { document, piece } = await canceled(w, { on: "2026-08-04", by: one.office });
      await nobodyGave(w, document);
      await limit(w, document, [DUES]);
      const page = async () => [await w.done("bo", beforeApproving, { text }), await readAs(w, text, "bo")];
      const was = await page();
      await linked(w, one, piece);
      assert.deepEqual(await page(), was);

      const { refusedFor, otherwise } = await w.done("ann", beforeApproving, { text });
      const told = otherwise.map(({ norm, portion, putRight }) => [norm, portion, putRight]);
      assert.deepEqual([refusedFor, told], [[], [[one.norm, null, true]]]);
      const inPacket = rulesToldOtherwise(factsOf(w), await w.as("ann"), [], action, ["statement"]);
      assert.deepEqual(inPacket, otherwise);
      const [mine, theirs] = [await approve(w, text), await approve(w, text, "bo")];
      assert.deepEqual(mine.approval.file, theirs.approval.file);
      assert.ok(!JSON.stringify(theirs).includes(document));
    },
});
