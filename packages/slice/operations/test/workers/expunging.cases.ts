// Expunging the words members wrote here: what goes, what stays in its place, who may, and what a litigation hold does.
import assert from "node:assert/strict";
import { type BundleView, bundleHistory, readBundle } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActEntry,
  acceptStanding,
  actHistory,
  changeRequest,
  changeSweep,
  declineStanding,
  declineWatch,
  expungeStandingWords,
  fetchingPauses,
  namedRequests,
  OPERATIONS_TEAM_TEXTS,
  openStandingProposals,
  pauseFetching,
  proposedWatches,
  proposeStanding,
  ratifySweep,
  resumeFetching,
  resumeRequest,
  type StandingProposal,
  type StandingWordsItem,
  setFrequency,
  standingWordsExpungedUnderHold,
  stopAct,
  sweepRuns,
  sweeps,
  watches,
} from "../../contract.ts";
import { draft, looks, plant, wanted, watchOf } from "./acts.ts";
import {
  type CallerName,
  DAY,
  DUES,
  HUSH,
  id,
  linksPage,
  MINUTE,
  page,
  request,
  SITE,
  sweep,
  TIPS,
  type World,
  world,
} from "./support.ts";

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

const propose = async (w: World, proposal: StandingProposal): Promise<WorkProposalId> =>
  (await w.done("run", proposeStanding, { request: null, proposal })).proposal ?? assert.fail("it was not held");
const asking = (project: string | null = TIPS): StandingProposal => ({
  of: "request",
  project,
  why: "Whistlejack said so.",
  fields: request({ title: "Whistlejack's budget", description: "As Whistlejack gave it." }),
});
const takeUp = (w: World, proposal: WorkProposalId) =>
  w.done("ann", acceptStanding, { proposal, taken: { uptake: "as_proposed" } });

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what a request said, why it was stopped and what it was taken up from go; that it all was done stays, and it runs on":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(`${SITE}/budget.txt`, { type: "text/plain", body: TEXT });
      const proposal = await propose(w, asking());
      const { act } = await takeUp(w, proposal);
      await w.settle();
      await w.done("ann", stopAct, { act, reason: "Whistlejack asked us to." });
      await w.done("ann", resumeRequest, { request: act });
      const { next } = await history(w, act, null, 2);
      const was = (await w.done("ann", namedRequests, page())).items[0];
      const made = await looks(w, "ann", act);

      const instead = { title: "The budget", description: null };
      assert.deepEqual(await expunge(w, { act, instead }), GONE);
      assert.deepEqual(holding(w, "Whistlejack"), []);
      assert.equal(await versionsOf(w, act), 1);
      const now = (await w.done("ann", namedRequests, page())).items[0];
      assert.ok(was !== undefined && now !== undefined);
      assert.notEqual(now.version, was.version);
      assert.deepEqual(now, { ...was, version: now.version, fields: { ...was.fields, ...instead } });
      assert.deepEqual(await looks(w, "ann", act), made);

      const { items } = await history(w, act);
      assert.deepEqual(did(items), ["words_expunged", "set_going", "stopped", "made"]);
      const [gone, , stopped] = items;
      assert.ok(gone?.did === "words_expunged" && stopped?.did === "stopped");
      assert.deepEqual([gone.ground, gone.by], ["unlawful_to_hold", "bo"]);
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
    const { request: act, version } = await plant(w, "ann", { addresses: [`${SITE}/whistlejack.txt`] });
    assert.equal(await refused(w, { act, instead: null }), "nothing_to_expunge");
    await w.done("ann", changeRequest, { request: act, version, fields: request() });
    await expunge(w, { act, instead: null }, { ground: "court_order", order: "No. 24-117" });
    assert.deepEqual(holding(w, "whistlejack"), []);
    assert.deepEqual(did((await history(w, act)).items), ["words_expunged", "changed", "made"]);
  },
  "a watch's own words for its frequency go, and the frequency stays": async (state, env) => {
    const w = await world(state, env);
    const { watch } = await watchOf(w, "ann", await w.fetched("ann", MINUTES, TEXT), TIPS);
    const why = { reason: "own_words", words: "Whistlejack posts daily." } as const;
    await w.done("ann", setFrequency, { watch, frequency: "daily", why });
    const title = { title: "The minutes", description: null };
    assert.equal(await refused(w, { act: watch, instead: title }), "fields_refused");
    assert.deepEqual(await expunge(w, { act: watch, instead: null }), GONE);
    assert.deepEqual(holding(w, "Whistlejack"), []);
    const [now] = (await w.done("ann", watches, wanted({}))).items;
    assert.ok(now?.schedule.governs === "own");
    assert.deepEqual([now.schedule.set.frequency, now.schedule.set.why], ["daily", { ...why, words: "" }]);
    const entry = (await history(w, watch)).items.find((one) => one.did === "frequency_set");
    assert.deepEqual(entry?.did === "frequency_set" && entry.set, now.schedule.set);
    // A watch has no words a search finds, and says so of its type.
    const type = OPERATIONS_TEAM_TEXTS.find((one) => String(one.type) === "watch");
    assert.equal(type?.read({} as BundleView), null);
  },
  "a sweep given another title is still in force behind whoever it was, and its run under way is cut": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.scanning = false;
    w.pages.set(`${SITE}/council/list`, { type: "text/html", body: linksPage([MINUTES, "Minutes"]) });
    const { sweep: act, version } = await draft(w, "ann", { title: "Whistlejack's agendas" });
    const force = await w.done("ann", ratifySweep, { sweep: act, version });
    await w.settle();
    const lines = { title: "Two\nlines", description: null };
    assert.equal(await refused(w, { act, instead: lines }), "fields_refused");
    assert.equal(await refused(w, { act, instead: { title: "Agendas", description: "All." } }), "fields_refused");
    await expunge(w, { act, instead: { title: "Agendas", description: null } });
    assert.deepEqual(holding(w, "Whistlejack"), []);
    const [now] = (await w.done("ann", sweeps, page())).items;
    assert.deepEqual([now?.state, now?.ratified, now?.behind], ["in_force", force.ratified, force.behind]);
    await w.pass(DAY / 2);
    const [run] = (await w.done("ann", sweepRuns, { sweep: act, after: null, limit: 5 })).items;
    assert.equal(run?.ended?.cut, "sweep_changed");
    // What an owner alone may change of one in force stays theirs.
    const changed = { sweep: act, version: String(now?.version), fields: sweep() };
    assert.equal(await w.refused("bo", changeSweep, changed), "not_an_owner");
  },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a proposal goes whole, open, set aside or taken up, and the act that may still say it is named": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [first, second, third] = [await propose(w, asking()), await propose(w, asking()), await propose(w, asking())];
    assert.equal(await refused(w, { proposal: first }, UNLAWFUL, "cy"), "nothing_to_expunge");
    assert.equal(await refused(w, { proposal: "proposal-1" }), "nothing_to_expunge");
    assert.deepEqual(await expunge(w, { proposal: first }), GONE);
    const taking = { proposal: first, taken: { uptake: "as_proposed" } } as const;
    assert.equal(await w.refused("ann", acceptStanding, taking), "proposal_unknown");
    const open = await w.done("ann", openStandingProposals, { request: null, after: null, limit: 9 });
    assert.deepEqual(
      open.items.map((one) => one.id),
      [third, second],
    );
    await w.done("ann", declineStanding, { proposal: second, reason: "Whistlejack is a source." });
    assert.deepEqual(await expunge(w, { proposal: second }), GONE);
    const { act } = await takeUp(w, third);
    assert.deepEqual(await expunge(w, { proposal: third }), { expunged: true, remains: act });
    assert.deepEqual(holding(w, "Whistlejack said so"), []);
    assert.equal(await refused(w, { proposal: third }), "nothing_to_expunge");
    // One taken up while the hold is asked names the act it became.
    const fourth = await propose(w, asking());
    w.here.asked = async () => {
      w.here.asked = null;
      await takeUp(w, fourth);
    };
    const { remains } = await expunge(w, { proposal: fourth });
    const acts = (await w.done("ann", namedRequests, page())).items.map((one) => String(one.request));
    assert.deepEqual(
      [String(remains)],
      acts.filter((one) => one !== act),
    );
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
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold keeps what is confidential, each asked of what it stands on; the other grounds go on, told of once each":
    async (state, env) => {
      const w = await world(state, env);
      const feed = (after: Parameters<typeof standingWordsExpungedUnderHold>[1] = null, limit = 9) =>
        standingWordsExpungedUnderHold(w.operating, after, limit);
      const { act } = await takeUp(w, await propose(w, asking()));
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
      await bars(act, item);
      // The proposal it was taken up from goes with its project, and nothing goes where that can't.
      await bars(TIPS, item);
      assert.deepEqual(did((await history(w, act)).items), ["made"]);
      const loose = await propose(w, asking(null));
      await bars("whole", { proposal: loose });
      const { at } = await w.done("ada", pauseFetching, { reason: "Whistlejack was traced." });
      await bars("whole", { pausedAt: at });
      assert.deepEqual(feed(), { expunged: [], next: null });

      w.here.hold = true;
      await expunge(w, item);
      w.here.hold = null;
      await expunge(w, { pausedAt: at }, { ground: "court_order", order: "No. 24-117" });
      w.here.hold = false;
      await expunge(w, { proposal: loose }, CONFIDENTIAL);
      const { expunged, next } = feed();
      assert.deepEqual(
        expunged.map(({ project, ground, by, hold }) => [project, ground, by, hold]),
        [
          [TIPS, "unlawful_to_hold", "bo", "in_place"],
          [null, "court_order", "bo", "unknown"],
        ],
      );
      assert.deepEqual(feed(feed(null, 1).next).expunged, expunged.slice(1));
      assert.deepEqual(feed(next), { expunged: [], next });

      // An act taken up under another project than its proposal's is told under each that a hold stood on.
      const elsewhere = async () => {
        const taken = { uptake: "edited", content: asking(null) as never } as const;
        return (await w.done("ann", acceptStanding, { proposal: await propose(w, asking()), taken })).act;
      };
      const told = async (from: typeof next) => {
        await expunge(w, { act: await elsewhere(), instead: item.instead });
        return feed(from).expunged.map(({ project }) => project);
      };
      w.here.holds.set(TIPS, true);
      assert.deepEqual(await told(next), [TIPS]);
      w.here.hold = true;
      assert.deepEqual(await told(feed().next), [null, TIPS]);
    },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "only a member who contributes and sees the words expunges them, on a ground that is whole": async (state, env) => {
    const w = await world(state, env);
    const { request: act } = await plant(w, "ann", {}, DUES);
    await w.done("ann", stopAct, { act, reason: "Whistlejack asked us to." });
    const item = { act, instead: null };
    assert.equal(await refused(w, item, UNLAWFUL, "bo"), "act_unknown");
    assert.equal(await refused(w, item, UNLAWFUL, "run"), "assistant_fenced");
    assert.equal(await refused(w, item, UNLAWFUL, "away"), "session_required");
    w.here.idle.add("cy");
    assert.equal(await refused(w, item, UNLAWFUL, "cy"), "capability_missing");
    w.here.idle.clear();
    assert.equal(await refused(w, item, { ground: "court_order", order: " " }, "cy"), "ground_incomplete");
    const demand = (demandKind: string) => ({ ground: "lawful_demand", demandKind, demand: "Of 3 May" }) as const;
    assert.equal(await refused(w, item, demand("a letter"), "cy"), "demand_kind_unlisted");
    assert.equal(await refused(w, { declined: MINUTES, project: HUSH }, UNLAWFUL, "cy"), "nothing_to_expunge");
    assert.notDeepEqual(holding(w, "Whistlejack"), []);
    await expunge(w, item, demand("subpoena"), "cy");
    assert.deepEqual(holding(w, "Whistlejack"), []);
  },
});
