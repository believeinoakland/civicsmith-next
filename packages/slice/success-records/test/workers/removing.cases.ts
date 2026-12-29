// Removing for good what a member wrote here: that it goes wherever it stood, and what stays; what a hold stops; and what
// is refused.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, type World } from "@civicsmith/world";
import {
  carryOutcome,
  expungeFromSuccessRecords,
  outcomesCarried,
  readSuccess,
  recordSuccess,
  SUCCESS_RECORDS_PACKAGE,
  type SuccessPosition,
  successesExpungedUnderHold,
  withdrawCarried,
} from "../../contract.ts";
import { carrying, day, event, foundPublished, piece, recorded, says, stating } from "./support.ts";
import { ownActsOf, successesOf, world } from "./world.ts";

const SECRET = "the witness from the harbour";
const everywhere = (w: World) => [
  ...w.keeps(SUCCESS_RECORDS_PACKAGE, SECRET),
  ...w.keeps({ name: "@civicsmith/kernel-record" } as never, SECRET),
];
const going = (...acts: readonly string[]) => ({
  acts,
  ground: { ground: "unlawful_to_hold" } as const,
  reason: "It was given in confidence.",
});
const confidential = (...acts: readonly string[]) => ({
  ...going(...acts),
  ground: { ground: "confidential" } as const,
});

/** A success with a secret in every text of it, one in its place, and an outcome carried, each with it too. */
async function begun(w: World) {
  void ownActsOf(w);
  const its = { case: (await foundPublished(w)).edition.case as string };
  const shown = await piece(w, "The minutes: the lease was put to a vote.");
  const matter = { event: await event(w, day("2024-06-03")) };
  const said = says(`Told by ${SECRET}.`);
  const cause = { says: said, shownBy: [shown.given] };
  const first = await recorded(w, stating(matter, [shown.given], { says: said, sequence: said, cause }));
  const replaces = { success: first.success, why: said.words };
  const second = await recorded(w, stating(matter, [shown.given], { replaces }));
  const { carried } = await w.done("ann", carryOutcome, { ...carrying({ success: second.success }, its), says: said });
  return { its, first, second, carried };
}

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a member's words go wherever they stood, and who wrote them and when stays": async (state, env) => {
    const w = world(state, env);
    const { its, first, second, carried } = await begun(w);
    assert.notDeepEqual(everywhere(w), []);
    const act = first.says.act;
    await w.done("ann", expungeFromSuccessRecords, going(act, carried.carried));
    const { success: gone } = await w.done("bo", readSuccess, { success: first.success });
    assert.deepEqual(
      [gone.says, gone.sequence, gone.cause?.says],
      [1, 2, 3].map(() => ({ act, words: null, gone: "expunged", drafted: null })),
    );
    assert.deepEqual([gone.by, gone.at, gone.shownBy], [first.by, first.at, first.shownBy]);
    // An outcome whose words are gone is shown as that, and no edition may state it.
    const [waits] = (await w.done("ann", outcomesCarried, { case: its.case })).carried;
    assert.deepEqual([waits?.says.gone, waits?.holds, waits?.by], ["expunged", false, "ann"]);
    // Only the words that were named went.
    assert.notDeepEqual(everywhere(w), []);
    assert.equal((await w.done("ann", readSuccess, { success: second.success })).success.replaces?.why.gone, null);
    // Of one that waits no more a member is still told, so that its words can go, and nobody else.
    const again = { ...carrying({ success: second.success }, its), says: says(`Told by ${SECRET}.`) };
    const { carried: later } = await w.done("ann", carryOutcome, again);
    await w.done("ann", withdrawCarried, { carried: later.carried });
    const past = async (who: "ann" | "dee") => (await w.done(who, outcomesCarried, { case: its.case })).past;
    assert.deepEqual(
      (await past("ann")).map((one) => [one.carried, one.what, one.edition, one.says.gone]),
      [[later.carried, { success: second.success }, null, null]],
    );
    assert.deepEqual(await past("dee"), []);
    await w.done("ann", expungeFromSuccessRecords, going(later.carried));
    assert.equal((await past("ann"))[0]?.says.gone, "expunged");
    // Said again after a stop, it passes over what is gone.
    await w.done("ann", expungeFromSuccessRecords, going(act, carried.carried, second.says.act));
    assert.deepEqual(everywhere(w), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold stops the confidential ground before anything goes, and no other": async (state, env) => {
    const w = world(state, env);
    const { first, second, carried } = await begun(w);
    const acts = [first.says.act, second.says.act, carried.carried];
    // The outcome goes with its project, a hold on which stops all that was asked.
    for (const [hold, code] of [
      [TIPS, "hold_in_place"],
      [second.success, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      w.here.hold = hold;
      assert.equal(await w.refused("ann", expungeFromSuccessRecords, confidential(...acts)), code);
      assert.equal((await w.done("ann", readSuccess, { success: first.success })).success.says.gone, null);
    }
    await w.done("ann", expungeFromSuccessRecords, going(first.says.act));
    // Whoever keeps the holds is told of it, and never which words went.
    const told = (after: SuccessPosition | null) => successesExpungedUnderHold(successesOf(w), after, 10);
    const { expunged, next } = told(null);
    assert.deepEqual(
      expunged.map(({ position: _, at: __, ...one }) => one),
      [{ project: TIPS, over: first.success, ground: "unlawful_to_hold", by: "ann", hold: "unknown" }],
    );
    w.here.hold = false;
    await w.done("ann", expungeFromSuccessRecords, confidential(...acts));
    assert.deepEqual(told(next), { expunged: [], next });
    assert.deepEqual(everywhere(w), []);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "an expunging names its acts, its ground and why, by a member of the project with their password": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { first, carried } = await begun(w);
    const shown = await piece(w, "The ferry's timetable.");
    const matter = { event: await event(w, day("2024-06-03")) };
    const hidden = (await w.done("ann", recordSuccess, { ...stating(matter, [shown.given]), project: MINE })).success;
    const act = first.says.act;
    const nothing = await w.ask("bo", expungeFromSuccessRecords, going(act, hidden.says.act, "nothing"));
    assert.deepEqual(
      [nothing.ok || nothing.code, nothing.ok || nothing.items],
      ["nothing_there", [hidden.says.act, "nothing"]],
    );
    const why = (more: object, who: Parameters<typeof w.refused>[0] = "ann") =>
      w.refused(who, expungeFromSuccessRecords, { ...going(act, carried.carried), ...more } as never);
    assert.equal(await why({ reason: "https://example.org/letter was withdrawn" }), "text_malformed");
    assert.equal(await why({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    assert.equal(
      await why({ ground: { ground: "lawful_demand", demandKind: "a whim", demand: "7" } }),
      "demand_kind_unlisted",
    );
    assert.equal(await why({ acts: [] }), "arguments_malformed");
    assert.equal(await why({}, "dee"), "nothing_there");
    assert.equal(
      await w.refused("ann", expungeFromSuccessRecords, going(act), { password: null }),
      "password_required",
    );
    assert.notDeepEqual(everywhere(w), []);
  },
});
