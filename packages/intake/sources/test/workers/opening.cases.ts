// Who opens a stored detail by what they record of its source's consent, and who is told that it was opened.
import assert from "node:assert/strict";
import type { ConsentTo, EntryId } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askConsent,
  expungeDetail,
  mayBeShown,
  recordAnswer,
  recordConsent,
  recordWithdrawal,
} from "../../contract.ts";
import { at, type CallerName, MINUTE, refusedWith, SECRET, value, WORDS, type World, world } from "./support.ts";

const show = (entry: EntryId, audience: "team" | "public" = "team"): ConsentTo => ({ detail: { entry }, audience });
const shown = async (w: World, source: string) =>
  (await w.done("cy", mayBeShown, { source, audience: "team" })).map((one) => one.value);
const agreeing = (w: World, source: string, to: ConsentTo) => ({
  source,
  to,
  given: at(w.clock.now()),
  evidence: WORDS,
});
/** What a member's queue says of each detail opened, and of which source. */
const told = async (w: World, who: CallerName) =>
  (await w.notices(who)).map(({ summary, subject, door }) => [
    summary.code,
    summary.values.by,
    subject.id,
    Array.isArray(door) ? door.map(({ op }) => String(op.name)) : door,
  ]);

export const Cases = casesObject({
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a member who may not read a detail opens it to nobody, and its other readers are told once one of them does": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const source = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const { entry } = await w.disclosed("ann", source, { readers: ["ann", "bo"] });
    refusedWith(await w.ask("cy", recordConsent, agreeing(w, source, show(entry))), "detail_withheld");
    refusedWith(await w.ask("adm", recordConsent, agreeing(w, source, show(entry, "public"))), "detail_withheld");
    assert.deepEqual(await shown(w, source), []);
    assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[], []]);

    await w.done("ann", recordConsent, agreeing(w, source, show(entry)));
    assert.deepEqual(await shown(w, source), ["Rosa Diaz"]);
    assert.deepEqual(await told(w, "bo"), [["team_may_be_told", "ann", source, ["record_withdrawal"]]]);
    assert.deepEqual([await told(w, "ann"), await told(w, "cy"), await told(w, "adm")], [[], [], []]);

    // Whoever may not read it says that it was taken back all the same, and nothing is told any more.
    w.clock.advance(MINUTE);
    const back = { source, of: show(entry), given: at(w.clock.now()), evidence: WORDS };
    await w.done("cy", recordWithdrawal, back);
    assert.deepEqual([await shown(w, source), await told(w, "bo")], [[], []]);
  },

  // canon:e7sb3z — A source with no account consents by presenting their secret
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "what a source answers by their secret opens a detail whoever records it, and each of its readers is told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const source = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const { entry } = await w.disclosed("ann", source, { readers: ["ann"] });
    const { ask } = await w.done("cy", askConsent, { source, to: show(entry, "public") });
    value(await w.atDoor("answer_as_source", { secret: SECRET, ask, answer: "consent" }, "192.0.2.50"));
    assert.deepEqual(await told(w, "ann"), []);
    const [item] = await w.items("cy", { kind: "answer" });
    await w.done("cy", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
    assert.deepEqual(await shown(w, source), ["Rosa Diaz"]);
    assert.deepEqual(await told(w, "ann"), [["public_may_be_told", "cy", source, ["record_withdrawal"]]]);
    // One that takes its place was agreed to by nobody, so nothing of the first is shown or told of.
    await w.disclosed("ann", source, { supersedes: entry, readers: ["ann"] });
    assert.deepEqual([await shown(w, source), await told(w, "ann")], [[], []]);
  },

  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "nothing is told of a detail that an agreement stopped showing, since it was removed or its claim is confirmed no more":
    async (state, env) => {
      const w = await world(state, env);
      const source = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
      const readers = ["ann", "bo"];
      const isTold = async () => (await told(w, "bo")).length;
      const { entry } = await w.disclosed("ann", source, { readers });
      await w.done("ann", recordConsent, agreeing(w, source, show(entry)));
      assert.equal(await isTold(), 1);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("cy", expungeDetail, { source, entry, ground, reason: "it was taken" });
      assert.deepEqual([await shown(w, source), await isTold()], [[], 0]);

      const revealing = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" };
      const claim = await w.disclosed("ann", source, { revealing, knownTo: "public", readers });
      await w.done("ann", recordConsent, agreeing(w, source, { confirm: claim.entry }));
      const confirmed = await w.disclosed("ann", source, { confirms: claim.entry, readers });
      await w.done("ann", recordConsent, agreeing(w, source, show(confirmed.entry)));
      assert.deepEqual([await shown(w, source), await isTold()], [["Rosa Diaz"], 1]);
      w.clock.advance(MINUTE);
      const back = { source, of: { confirm: claim.entry }, given: at(w.clock.now()), evidence: WORDS };
      await w.done("ann", recordWithdrawal, back);
      assert.deepEqual([await shown(w, source), await isTold()], [[], 0]);
    },
});
