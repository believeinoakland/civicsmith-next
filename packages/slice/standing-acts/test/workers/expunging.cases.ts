// Expunging the words members wrote: what goes, what stays in its place, who may, and what a litigation hold does.
import assert from "node:assert/strict";
import { type BundleView, bundleHistory, readBundle } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActEntry,
  type ActUptake,
  actHistory,
  actRunning,
  actSeen,
  actsInOrder,
  expungeStandingWords,
  type FrequencySet,
  fetchingPauses,
  noteOn,
  OPERATIONS_TEAM_TEXTS,
  pauseFetching,
  resumeFetching,
  reviseAct,
  type StandingAct,
  type StandingWordsItem,
  standingWordsExpungedUnderHold,
  stopAct,
  takeOverAct,
} from "../../contract.ts";
import {
  type CallerName,
  DAY,
  DUES,
  FIELDS,
  HUSH,
  holding,
  id,
  MINUTE,
  SITE,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n";

const expunge = (w: World, item: StandingWordsItem, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.done(who, expungeStandingWords, { item, ground });
const refused = (w: World, item: StandingWordsItem, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.refused(who, expungeStandingWords, { item, ground });
const GONE = { expunged: true, remains: null };

const history = async (w: World, act: string, after: string | null = null, limit = 50, who: CallerName = "ann") =>
  await w.done(who, actHistory, { act, after, limit });
const did = (items: readonly ActEntry[]) => items.map((one) => one.did);
const seen = async (w: World, act: string): Promise<StandingAct> =>
  actSeen(w.acts, await w.as("ann"), act) ?? assert.fail("the act is not seen");

const versionsOf = async (w: World, act: string): Promise<number> => {
  const read = bundleHistory(w.aboveRecord, await w.as("ann"), id(act), 0, 50);
  return read.ok ? read.value.revisions.length : assert.fail(read.code);
};

/** A request taken up from a proposal of a project's or of none, as proposed by a machine. */
const takenUp = async (w: World, name: string, of: typeof TIPS | null = TIPS): Promise<StandingAct> => {
  const from: ActUptake = {
    from: { proposal: name as never, uptake: "as_proposed", machine: true },
    machine: ["title", "description"],
  };
  const fields = { title: "Whistlejack's budget", description: "As Whistlejack gave it." };
  const act = await w.make("ann", "request", { project: TIPS, fields, from });
  w.propose(name, of, act.act, "Whistlejack said so.");
  return act;
};

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what a request said, why it was stopped and what it was taken up from go; that it all was done stays, and it runs on":
    async (state, env) => {
      const w = await world(state, env);
      const { act } = await takenUp(w, "one");
      await w.settle();
      await w.done("ann", stopAct, { act, reason: "Whistlejack asked us to." });
      value(await w.go("ann", "request", act));
      const { next } = await history(w, act, null, 2);
      const was = await seen(w, act);

      const instead = { title: "The budget", description: null };
      assert.deepEqual(await expunge(w, { act, instead }), GONE);
      assert.deepEqual(holding(w, "Whistlejack"), []);
      assert.equal(await versionsOf(w, act), 1);
      const now = await seen(w, act);
      assert.notEqual(now.version, was.version);
      assert.deepEqual(now, {
        ...was,
        version: now.version,
        fields: { ...FIELDS.request, ...instead },
        called: "The budget",
      });
      assert.deepEqual(w.moves.at(-1), [act, "changed", "standing"]);

      const { items } = await history(w, act);
      assert.deepEqual(did(items), ["words_expunged", "set_going", "stopped", "made"]);
      const [gone, , stopped] = items;
      assert.ok(gone?.did === "words_expunged" && stopped?.did === "stopped");
      assert.deepEqual([gone.what, gone.ground, gone.by], ["earlier", "unlawful_to_hold", "bo"]);
      assert.deepEqual([stopped.reason, stopped.by], [null, "ann"]);
      // A position given before the expunging goes on from where it was.
      assert.deepEqual(did((await history(w, act, next)).items), ["made"]);

      // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
      const held = readBundle(w.aboveRecord, await w.as("ann"), id(act));
      assert.ok(held.ok);
      const told = OPERATIONS_TEAM_TEXTS.find(({ type }) => type === held.value.type)?.read(held.value);
      assert.deepEqual(told?.parts, [{ part: "title", text: "The budget", machineWritten: false }]);
      assert.equal(await refused(w, { act, instead: null }), "nothing_to_expunge");
    },
  "an address that may not be held is first changed, and what the act was goes": async (state, env) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "request", { fields: { addresses: [`${SITE}/whistlejack.txt`] } });
    assert.equal(await refused(w, { act, instead: null }), "nothing_to_expunge");
    const change = { fields: FIELDS.request, version: null, from: null, behind: "caller" } as const;
    value(await w.through("ann", (tx, ctx) => reviseAct(w.holds.request, tx, ctx, act, change)));
    await expunge(w, { act, instead: null }, { ground: "court_order", order: "No. 24-117" });
    assert.deepEqual(holding(w, "whistlejack"), []);
    assert.deepEqual(did((await history(w, act)).items), ["words_expunged", "changed", "made"]);
  },
  "a watch's own words for its frequency go, and the frequency stays": async (state, env) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "watch", { project: TIPS, words: "Whistlejack posts daily." });
    const why = { reason: "own_words", words: "Whistlejack posts daily." } as const;
    const set: FrequencySet = { frequency: "daily", why, by: "ann" as never, at: "2026-12-22T09:30:00.000Z" as never };
    const ctx = await w.as("ann");
    w.did((tx) => noteOn(w.holds.watch, tx, ctx, act, { did: "frequency_set", set }));
    const title = await w.ask("bo", expungeStandingWords, {
      item: { act, instead: { title: "The minutes", description: null } },
      ground: UNLAWFUL,
    });
    assert.deepEqual(!title.ok && [title.code, title.facts], [
      "fields_refused",
      [
        { name: "field", value: "title" },
        { name: "reason", code: "malformed" },
      ],
    ]);
    assert.deepEqual(await expunge(w, { act, instead: null }), GONE);
    assert.deepEqual(holding(w, "Whistlejack"), []);
    const entry = (await history(w, act)).items.find((one) => one.did === "frequency_set");
    assert.deepEqual(entry?.did === "frequency_set" && entry.set, { ...set, why: { ...why, words: "" } });
    // A watch has no words a search finds, and says so of its type.
    const type = OPERATIONS_TEAM_TEXTS.find((one) => String(one.type) === "watch");
    assert.equal(type?.read({} as BundleView), null);
  },
  "a sweep given another title is still in force behind whoever it was": async (state, env) => {
    const w = await world(state, env);
    const force = await w.inForce({ fields: { title: "Whistlejack's agendas" } });
    const { act } = force;
    const lines = { title: "Two\nlines", description: null };
    assert.equal(await refused(w, { act, instead: lines }), "fields_refused");
    assert.equal(await refused(w, { act, instead: { title: "Agendas", description: "All." } }), "fields_refused");
    await expunge(w, { act, instead: { title: "Agendas", description: null } });
    assert.deepEqual(holding(w, "Whistlejack"), []);
    const now = await seen(w, act);
    assert.deepEqual([now.state, now.set, now.behind], ["in_force", force.set, force.behind]);
  },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the whole of an act of any kind goes, what it says now and its addresses with it, and its history alone says what was done":
    async (state, env) => {
      const w = await world(state, env);
      const address = `${SITE}/whistlejack.txt`;
      const request = await takenUp(w, "one");
      const watch = await w.make("bo", "watch", { project: TIPS, fields: { address } });
      const sweep = await w.inForce({ fields: { title: "Whistlejack's agendas", pages: [address] } });
      const loose = await w.make("ann", "watch", { fields: { address } });
      await w.settle();
      await w.done("ann", stopAct, { act: loose.act, reason: "Whistlejack asked us to." });
      w.turns.length = 0;
      const all = [request, watch, sweep, loose];
      for (const { act } of all) assert.deepEqual(await expunge(w, { whole: act }), GONE);
      for (const word of ["Whistlejack", "whistlejack"]) assert.deepEqual(holding(w, word), []);

      const ctx = await w.as("ann");
      const kinds = ["watch", "request", "sweep"] as const;
      const list = { kinds, project: null, among: null, order: "newest", after: null, limit: 9 } as const;
      assert.deepEqual(value(actsInOrder(w.acts, ctx, list, ({ act }) => act)).items, []);
      for (const { act, kind } of all) {
        const { items } = await history(w, act);
        assert.deepEqual(did(items).slice(0, 2), ["words_expunged", "stopped"], kind);
        const [gone, stopped] = items;
        assert.ok(gone?.did === "words_expunged" && stopped?.did === "stopped");
        assert.deepEqual([gone.what, gone.by, stopped.reason], ["whole", "bo", null]);
        assert.equal(readBundle(w.aboveRecord, ctx, act).ok, false);
        assert.equal(await versionsOf(w, act), 0);
        assert.equal(await w.refused("ann", stopAct, { act, reason: null }), "act_unknown");
        assert.equal(await w.refused("ann", takeOverAct, { act }), "act_unknown");
        assert.equal(await refused(w, { whole: act }), "act_unknown");
        assert.equal(await refused(w, { act, instead: null }), "act_unknown");
      }
      assert.deepEqual(actRunning(w.acts, watch).runs, false);
      for (const name of ["act_paused", "act_stopped_with_document", "look_owed"])
        assert.deepEqual(await w.items("ann", name), [], name);
      await w.pass(3 * DAY);
      assert.deepEqual(w.turns, []);
    },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the history of an act expunged whole is read by who could see it, by its project and its document, until that is removed":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const { act } = await w.make("ann", "watch", { over: document });
      const own = await w.make("ann", "watch", { project: TIPS });
      await w.limit("ann", document, [TIPS]);
      assert.equal(await refused(w, { whole: act }, UNLAWFUL, "cy"), "act_unknown");
      await expunge(w, { whole: act });
      await expunge(w, { whole: own.act });
      const reads = (who: CallerName, name: string) => w.refused(who, actHistory, { act: name, after: null, limit: 1 });
      assert.deepEqual([await reads("bo", act), await reads("cy", act)], ["accepted", "act_unknown"]);
      assert.deepEqual([await reads("bo", own.act), await reads("cy", own.act)], ["accepted", "act_unknown"]);
      await w.expungeDocument(document);
      assert.equal(await reads("cy", act), "accepted");
    },
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "words that another package holds go by its hand, the act that may still say them is named, and what is left goes when asked again":
    async (state, env) => {
      const w = await world(state, env);
      w.propose("open", TIPS, null, "Whistlejack said so.");
      assert.equal(await refused(w, { proposal: "open" }, UNLAWFUL, "cy"), "nothing_to_expunge");
      assert.equal(await refused(w, { proposal: "none" }), "nothing_to_expunge");
      assert.equal(
        await refused(w, { declined: MINUTES, project: HUSH }),
        "nothing_to_expunge",
        "none holds that sort",
      );
      assert.deepEqual(await expunge(w, { proposal: "open" }), GONE);
      const { act } = await takenUp(w, "taken");
      assert.deepEqual(await expunge(w, { proposal: "taken" }), { expunged: true, remains: act });
      assert.deepEqual(holding(w, "Whistlejack said so"), []);
      // One taken up while the hold is asked names the act it became.
      w.propose("late", null, null, "Whistlejack said so.");
      w.here.asked = async () => {
        w.here.asked = null;
        w.propose("late", null, act, "Whistlejack said so.");
      };
      assert.equal((await expunge(w, { proposal: "late" })).remains, act);

      // What a call cut short left of an act expunged is taken by the same act asked again, with no word of it more.
      await expunge(w, { whole: act });
      w.propose("left", TIPS, act, "Whistlejack said so.");
      const before = (await history(w, act)).items;
      assert.deepEqual(await expunge(w, { whole: act }), GONE);
      assert.deepEqual([holding(w, "Whistlejack"), (await history(w, act)).items], [[], before]);
      assert.equal(await refused(w, { whole: act }), "act_unknown");
    },
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "why fetching was paused goes, and the pause says on what ground": async (state, env) => {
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
    assert.deepEqual(holding(w, "Whistlejack"), []);
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold keeps what is confidential, each asked of what it stands on; the other grounds go on, told of once each with what that was":
    async (state, env) => {
      const w = await world(state, env);
      const feed = (after: Parameters<typeof standingWordsExpungedUnderHold>[1] = null, limit = 9) =>
        standingWordsExpungedUnderHold(w.acts, after, limit);
      const { act } = await takenUp(w, "one");
      const item = { act, instead: { title: "The budget", description: null } };
      const bars = async (over: string, what: StandingWordsItem) => {
        const answers: string[] = [];
        for (const stands of [true, null]) {
          w.here.holds.set(over, stands);
          answers.push(await refused(w, what, CONFIDENTIAL));
        }
        w.here.holds.clear();
        assert.deepEqual(answers, ["hold_in_place", "hold_unknown"], over);
      };
      for (const what of [item, { whole: act }]) {
        await bars(act, what);
        // The proposal it was taken up from goes with its project, and nothing goes where that can't.
        await bars(TIPS, what);
      }
      assert.deepEqual(did((await history(w, act)).items), ["made"]);
      assert.equal((await seen(w, act)).state, "standing");
      w.propose("loose", null, null, "Whistlejack said so.");
      await bars("whole", { proposal: "loose" });
      const { at } = await w.done("ada", pauseFetching, { reason: "Whistlejack was traced." });
      await bars("whole", { pausedAt: at });
      assert.deepEqual(feed(), { expunged: [], next: null });

      w.here.hold = true;
      await expunge(w, item);
      w.here.hold = null;
      await expunge(w, { pausedAt: at }, { ground: "court_order", order: "No. 24-117" });
      w.here.hold = false;
      await expunge(w, { proposal: "loose" }, CONFIDENTIAL);
      const { expunged, next } = feed();
      assert.deepEqual(
        expunged.map(({ project, over, ground, by, hold }) => [project, over, ground, by, hold]),
        [
          [TIPS, act, "unlawful_to_hold", "bo", "in_place"],
          [null, null, "court_order", "bo", "unknown"],
        ],
      );
      assert.deepEqual(feed(feed(null, 1).next).expunged, expunged.slice(1));
      assert.deepEqual(feed(next), { expunged: [], next });

      // An act of another project than its proposal's is told under each that a hold stood on; one of no project says
      // which it was.
      const told = async (from: typeof next, what: (name: string) => StandingWordsItem) => {
        const taken = await takenUp(w, "other", DUES);
        await expunge(w, what(taken.act));
        return feed(from).expunged.map(({ project, over }) => [project, over === taken.act ? "act" : over]);
      };
      const earlier = (name: string) => ({ act: name, instead: item.instead });
      w.here.holds.set(DUES, true);
      assert.deepEqual(await told(next, earlier), [[DUES, DUES]]);
      w.here.hold = true;
      assert.deepEqual(await told(feed().next, (whole) => ({ whole })), [
        [TIPS, "act"],
        [DUES, DUES],
      ]);
      const last = feed().next;
      const { act: loose } = await w.make("ann", "watch");
      await expunge(w, { whole: loose });
      assert.deepEqual(
        feed(last).expunged.map(({ project, over }) => [project, over]),
        [[null, loose]],
      );
    },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "only a member who contributes and sees the words expunges them, on a ground that is whole": async (state, env) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "request", { project: DUES });
    await w.done("ann", stopAct, { act, reason: "Whistlejack asked us to." });
    const demand = (demandKind: string) => ({ ground: "lawful_demand", demandKind, demand: "Of 3 May" }) as const;
    for (const item of [{ act, instead: null }, { whole: act }]) {
      assert.equal(await refused(w, item, UNLAWFUL, "bo"), "act_unknown");
      assert.equal(await refused(w, item, UNLAWFUL, "run"), "assistant_fenced");
      assert.equal(await refused(w, item, UNLAWFUL, "away"), "session_required");
      w.here.idle.add("cy");
      assert.equal(await refused(w, item, UNLAWFUL, "cy"), "capability_missing");
      w.here.idle.clear();
      assert.equal(await refused(w, item, { ground: "court_order", order: " " }, "cy"), "ground_incomplete");
      assert.equal(await refused(w, item, demand("a letter"), "cy"), "demand_kind_unlisted");
    }
    assert.notDeepEqual(holding(w, "Whistlejack"), []);
    assert.deepEqual(did((await history(w, act)).items), ["stopped", "made"], "a refusal undoes all of it");
    await expunge(w, { act, instead: null }, demand("subpoena"), "cy");
    assert.deepEqual(holding(w, "Whistlejack"), []);
  },
});
