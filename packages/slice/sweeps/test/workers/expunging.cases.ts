// Expunging the words of a real sweep and of a proposal: what goes of the rows here, and what stays in their place. Who may, and what a litigation hold does, is proven in `slice/standing-acts`.
import assert from "node:assert/strict";
import { bundleHistory } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { namedRequests } from "@civicsmith/slice-operations";
import {
  type ActEntry,
  actHistory,
  expungeStandingWords,
  type StandingWordsItem,
} from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStanding,
  changeSweep,
  declineStanding,
  openStandingProposals,
  proposeStanding,
  ratifySweep,
  type StandingProposal,
  sweepRuns,
  sweeps,
} from "../../contract.ts";
import { draft } from "./acts.ts";
import { type CallerName, DAY, id, linksPage, page, request, SITE, sweep, TIPS, type World, world } from "./support.ts";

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
});
