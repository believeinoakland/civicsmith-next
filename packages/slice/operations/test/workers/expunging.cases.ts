// Expunging the words of real watches and of a declining: what goes of each kind's own rows, and what stays in its
// place. Who may, and what a litigation hold does, is proven in `slice/standing-acts`.
import assert from "node:assert/strict";
import { type BundleView, bundleHistory } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type ActEntry,
  actHistory,
  expungeStandingWords,
  fetchingPauses,
  OPERATIONS_TEAM_TEXTS,
  pauseFetching,
  resumeFetching,
  type StandingWordsItem,
} from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declineWatch, proposedWatches, setFrequency, watches } from "../../contract.ts";
import { looks, wanted, watchOf } from "./acts.ts";
import { type CallerName, id, MINUTE, SITE, TIPS, type World, world } from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const MINUTES = `${SITE}/council/minutes.txt`;
const TEXT = "The council met on 4 May.\n";

const expunge = (w: World, item: StandingWordsItem, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.done(who, expungeStandingWords, { item, ground });
const refused = (w: World, item: StandingWordsItem, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.refused(who, expungeStandingWords, { item, ground });
const GONE = { expunged: true, remains: null };

const history = async (w: World, act: string, after: string | null = null, limit = 50) =>
  await w.done("ann", actHistory, { act, after, limit });
const did = (items: readonly ActEntry[]) => items.map((one) => one.did);

/** The tables, of any package, that hold a word anywhere in a row. */
const holding = (w: World, word: string): readonly string[] =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));

const versionsOf = async (w: World, act: string): Promise<number> => {
  const read = bundleHistory(w.aboveRecord, await w.as("ann"), id(act), 0, 50);
  return read.ok ? read.value.revisions.length : assert.fail(read.code);
};

export const Cases = casesObject({
  "a watch's own words for its frequency go, and the frequency stays": async (state, env) => {
    const w = await world(state, env);
    const { watch } = await watchOf(w, "ann", await w.fetched("ann", MINUTES, TEXT), TIPS);
    const why = { reason: "own_words", words: "Whistlejack posts daily." } as const;
    await w.done("ann", setFrequency, { watch, frequency: "daily", why });
    const title = { title: "The minutes", description: null };
    assert.equal(await refused(w, { act: watch, instead: title }), "fields_refused");
    await w.settle();
    const made = await looks(w, "ann", watch);
    assert.equal(made.length, 1);
    assert.deepEqual(await expunge(w, { act: watch, instead: null }), GONE);
    assert.deepEqual([holding(w, "Whistlejack"), await looks(w, "ann", watch)], [[], made]);
    const [now] = (await w.done("ann", watches, wanted({}))).items;
    assert.ok(now?.schedule.governs === "own");
    assert.deepEqual([now.schedule.set.frequency, now.schedule.set.why], ["daily", { ...why, words: "" }]);
    const entry = (await history(w, watch)).items.find((one) => one.did === "frequency_set");
    assert.deepEqual(entry?.did === "frequency_set" && entry.set, now.schedule.set);
    // A watch has no words a search finds, and says so of its type.
    const type = OPERATIONS_TEAM_TEXTS.find((one) => String(one.type) === "watch");
    assert.equal(type?.read({} as BundleView), null);
  },
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "why fetching was paused, and why a watch was declined, go; the pause says on what ground, and the declining stands":
    async (state, env) => {
      const w = await world(state, env);
      const paused = await w.done("ada", pauseFetching, { reason: "Whistlejack was traced." });
      assert.deepEqual(await expunge(w, { pausedAt: paused.at }), GONE);
      const pauses = async () => (await w.done("ann", fetchingPauses, { after: null, limit: 5 })).items;
      const told = { by: "ada", at: paused.at, reason: null, expunged: "unlawful_to_hold" };
      assert.deepEqual(await pauses(), [{ paused: told, resumed: null }]);
      assert.equal(await refused(w, { pausedAt: paused.at }), "nothing_to_expunge");
      w.clock.advance(MINUTE);
      await w.done("ada", resumeFetching, {});
      const bare = await w.done("ada", pauseFetching, { reason: null });
      assert.equal(bare.expunged, null);
      assert.equal(await refused(w, { pausedAt: bare.at }), "nothing_to_expunge");
      await w.done("ada", resumeFetching, {});

      const document = await w.fetched("ann", MINUTES, TEXT);
      w.here.objectives = [{ document, project: TIPS }];
      const proposed = async () =>
        (await w.done("ann", proposedWatches, { project: TIPS, after: null, limit: 9 })).items.length;
      assert.equal(await proposed(), 1);
      await w.done("ann", declineWatch, { document, project: TIPS, reason: "Whistlejack watches it." });
      const item = { declined: document, project: TIPS };
      assert.equal(await refused(w, item, UNLAWFUL, "cy"), "nothing_to_expunge");
      assert.deepEqual(await expunge(w, item), GONE);
      assert.equal(await proposed(), 0);
      assert.equal(await refused(w, item), "nothing_to_expunge");
      assert.deepEqual(holding(w, "Whistlejack"), []);
    },
});
