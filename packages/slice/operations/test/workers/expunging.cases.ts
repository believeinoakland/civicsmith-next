// Expunging the words of real watches, requests and sweeps: what goes of each kind's own rows, and what stays in its
// place. Who may, and what a litigation hold does, is proven in `slice/standing-acts`.
import assert from "node:assert/strict";
import { requestsUnder } from "@civicsmith/intake-gathering";
import { type BundleView, bundleHistory } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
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
import {
  acceptStanding,
  changeSweep,
  declineStanding,
  declineWatch,
  looksFor,
  namedRequests,
  openStandingProposals,
  proposedWatches,
  proposeStanding,
  ratifySweep,
  type StandingProposal,
  setFrequency,
  sweepRuns,
  sweeps,
  watches,
  watchInvestigation,
} from "../../contract.ts";
import { draft, looks, plant, wanted, watchOf } from "./acts.ts";
import {
  type CallerName,
  DAY,
  everyRow,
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
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "the whole of a watch, a request and a sweep goes with every address its looks, its runs and its requests asked, and what each brought in stays":
    async (state, env) => {
      const w = await world(state, env);
      const at = (name: string) => `${SITE}/council/whistlejack-${name}`;
      const text = (body: string) => ({ type: "text/plain", body });
      const document = await w.fetched("ann", at("minutes.txt"), TEXT);
      w.pages.set(at("budget.txt"), text("The budget is adopted.\n"));
      w.pages.set(at("away.txt"), "browser absent");
      w.pages.set(at("agenda.txt"), text("The agenda of May.\n"));
      w.pages.set(at("list"), { type: "text/html", body: linksPage([at("agenda.txt"), "Agenda"]) });
      const { watch } = await watchOf(w, "ann", document, TIPS);
      const { request: asks } = await plant(w, "ann", { addresses: [at("budget.txt")] }, TIPS);
      const { request: waits } = await plant(w, "ann", { addresses: [at("away.txt")] }, TIPS);
      const { sweep: swept, version } = await draft(w, "ann", { pages: [at("list")] });
      await w.done("ann", ratifySweep, { sweep: swept, version });
      await w.settle();
      const brought = (await looks(w, "ann", asks))[0]?.document ?? assert.fail("the request brought nothing in");
      const [run] = (await w.done("ann", sweepRuns, { sweep: swept, after: null, limit: 1 })).items;
      const filed = run?.fetched[0]?.document ?? assert.fail("the sweep filed nothing");
      assert.equal((await looks(w, "ann", waits))[0]?.found.found, "waiting");

      const requests = (act: string, kind: "request" | "sweep") => {
        const page = requestsUnder(w.start.gathering, { directed: "act", kind, act: id(act) }, null, 9);
        return page.ok ? page.value.items.length : assert.fail(page.code);
      };
      for (const [act, kind] of [
        [watch, "request"],
        [asks, "request"],
        [waits, "request"],
        [swept, "sweep"],
      ] as const) {
        assert.ok(requests(act, kind) > 0);
        assert.deepEqual(await expunge(w, { whole: act }), GONE);
        assert.equal(requests(act, kind), 0);
        assert.equal(await w.refused("ann", looksFor, { act, after: null, limit: 1 }), "act_unknown");
      }
      assert.ok(!everyRow(w).includes("whistlejack"), "an address stays in a row of an act expunged whole");
      for (const one of [document, brought, filed]) assert.equal(w.sees(await w.as("ann"), one), true);

      const asked = () => w.asked.filter((address) => address.includes("whistlejack")).length;
      const made = asked();
      w.pages.set(at("away.txt"), text("What was away.\n"));
      await w.pass(2 * DAY);
      assert.equal(asked(), made, "nothing asks for them any more");

      // That the project's members ended its watch is known still, until one of them asks for another.
      const investigate = async () => {
        const ctx = await w.as("ann");
        const done = watchInvestigation(w.operating, null, ctx, TIPS, [document]);
        return done.ok ? done.value[0] : assert.fail(done.code);
      };
      assert.deepEqual(await investigate(), { document, why: "stopped_by_member" });
      const again = await watchOf(w, "bo", document, TIPS);
      assert.deepEqual([again.watch === watch, await investigate()], [false, { document, watch: again.watch }]);
    },
});
