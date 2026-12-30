// Removing for good what may not be held: what a comparison says;
// what stays in its place; who may; and what a litigation hold does.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import {
  beginDetermination,
  type ComparisonProposal,
  DETERMINATIONS_PACKAGE,
  expungeFromDeterminations,
  openComparisons,
  proposeComparison,
  setComparisonAside,
} from "../../contract.ts";
import { begun, eventOn, norm, seenBy } from "./support.ts";
import { world } from "./world.ts";

const SECRET = "Whistlejack";
/** Words that hold what may not be held, each its own. */
const told = (what: string) => ({ words: `${what}, says ${SECRET}.`, drafted: null });
type Named = { readonly act: string } | { readonly comparison: string } | { readonly comparisonsOfGone: string };
type Ground = Parameters<typeof asking>[1];
const asking = (
  what: readonly Named[],
  ground: unknown = { ground: "unlawful_to_hold" },
  reason = "It may not be held.",
) => ({ what, ground, reason }) as never;
const expunge = (w: World, what: readonly Named[], ground?: Ground, who: Who = "ann", reason?: string) =>
  w.refused(who, expungeFromDeterminations, asking(what, ground, reason));

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what a comparison says goes, whether it is open, set aside or drawn on, and that there was one stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, act, office, breach } = await begun(w);
    const rows = (breach.norms[0]?.rows ?? []).map((row) => ({ ...row, note: told("A note") }));
    const proposal: ComparisonProposal = {
      project: TIPS,
      event: act,
      office,
      norms: [
        { norm: its.norm, portion: null, found: [], rows: rows.map((row) => ({ ...row, reading: "open" as const })) },
      ],
      unanswered: [],
    };
    const sent = async () => (await w.done("bo", proposeComparison, { request: null, proposal })).proposal as string;
    const [open, aside, drawn, left] = [await sent(), await sent(), await sent(), await sent()];
    await w.done("ann", setComparisonAside, { proposal: aside, reason: `So ${SECRET} asked.` } as never);
    // One set aside and drawn on later keeps why it was set aside, which goes too.
    await w.done("ann", setComparisonAside, { proposal: drawn, reason: `${SECRET} again.` } as never);
    const { determination } = await w.done("ann", beginDetermination, { project: TIPS, ...breach, comparison: drawn });
    const named = [open, aside, drawn].map((comparison) => ({ comparison }));
    const setAside = async () =>
      (await w.done("ann", openComparisons, { after: null, limit: 10, request: null, aside: true })).map(
        ({ id }) => id,
      );
    assert.deepEqual(await setAside(), [aside, drawn]);
    assert.equal(await expunge(w, named, undefined, "dee"), "nothing_there");
    assert.equal(await expunge(w, named), "accepted");
    assert.deepEqual(
      (await w.done("ann", openComparisons, { after: null, limit: 10, request: null })).map(({ id }) => id),
      [left],
    );
    assert.deepEqual(await setAside(), []);
    assert.equal(await expunge(w, [{ comparison: left }]), "accepted");
    assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, SECRET), []);
    assert.equal(await expunge(w, [...named, { comparison: left }]), "accepted", "what is gone is passed over");
    assert.deepEqual((await seenBy(w, determination)).comparison, { proposal: drawn, machine: false, found: [] });
    assert.equal(
      await w.refused("ann", setComparisonAside, { proposal: open, reason: null } as never),
      "comparison_unknown",
    );
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the comparisons that name something since gone go at once, though nobody is shown one": async (state, env) => {
    const w = world(state, env);
    const { its, act, office, breach } = await begun(w);
    const secret = await norm(w, "LP 606", undefined, null, DUES);
    const { document } = await bring(w, "The board met on 3 June 2024.");
    const { id: met } = await eventOn(w, document, "2024-06-03");
    const rows = (breach.norms[0]?.rows ?? []).map((row) => ({ ...row, reading: "open" as const }));
    const sent = async (event: string, what: string, more: ComparisonProposal["norms"] = []) => {
      const noted = rows.map((row) => ({ ...row, note: told(what) }));
      const norms = [{ norm: its.norm, portion: null, found: [], rows: noted }, ...more];
      const proposal: ComparisonProposal = { project: TIPS, event, office, norms, unanswered: [] };
      return (await w.done("ann", proposeComparison, { request: null, proposal })).proposal as string;
    };
    const aside = await sent(met, "One");
    await w.done("ann", setComparisonAside, { proposal: aside, reason: `So ${SECRET} asked.` } as never);
    await sent(met, "Two");
    await sent(met, "Three", [{ norm: secret.norm, portion: null, found: [], rows: [] }]);
    const left = await sent(act, "Four", [{ norm: secret.norm, portion: null, found: [], rows: [] }]);
    const sweep = (who: Who) => expunge(w, [{ comparisonsOfGone: TIPS }], undefined, who);
    const kept = (...what: readonly string[]) =>
      what.map((words) => w.keeps(DETERMINATIONS_PACKAGE, `${words} ${SECRET}`).length > 0);
    // What is hidden from a member alone is not gone.
    assert.equal(await sweep("bo"), "nothing_there");
    await w.done("ann", expungeDocument, {
      ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It names a child." },
    });
    await w.settle();
    assert.equal(await expunge(w, [{ comparison: aside }]), "nothing_there");
    assert.deepEqual(kept("One, says", "Two, says", "So"), [true, true, true]);
    assert.deepEqual([await sweep("bo"), await sweep("bo")], ["accepted", "nothing_there"]);
    assert.deepEqual(kept("One, says", "Two, says", "So"), [false, false, false]);
    // The one that names a hidden thing too is there for whoever may see that.
    assert.deepEqual(kept("Three, says"), [true]);
    assert.deepEqual([await sweep("ann"), await sweep("ann")], ["accepted", "nothing_there"]);
    assert.deepEqual(kept("Three, says", "Four, says"), [false, true]);
    assert.deepEqual(
      (await w.done("ann", openComparisons, { after: null, limit: 10, request: null })).map(({ id }) => id),
      [left],
    );
  },
});
