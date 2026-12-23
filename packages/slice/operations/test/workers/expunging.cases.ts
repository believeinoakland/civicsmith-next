// The words members write on watches, requests, sweeps, pauses and proposals, expunged on the four grounds.
import assert from "node:assert/strict";
import { bundleHistory } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStanding,
  actHistory,
  changeRequest,
  changeSweep,
  declineStanding,
  declineWatch,
  draftSweep,
  expungeStandingWords,
  fetchingPauses,
  namedRequests,
  openStandingProposals,
  pauseFetching,
  plantRequest,
  proposeStanding,
  ratifySweep,
  resumeRequest,
  type StandingProposal,
  type StandingWordsItem,
  setFrequency,
  standingWordsExpungedUnderHold,
  stopAct,
  sweeps,
  watchDocument,
  watches,
} from "../../contract.ts";
import { at, type CallerName, id, page, request, SITE, sweep, TIPS, type World, world } from "./support.ts";

const SECRET = "Dana Ruiz of Harbor Lane";
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };

const expunged = (w: World, item: StandingWordsItem, ground: ExpungeGround = CONFIDENTIAL, who: CallerName = "bo") =>
  w.done(who, expungeStandingWords, { item, ground });
const refused = (w: World, item: unknown, ground: unknown = CONFIDENTIAL, who: CallerName = "bo") =>
  w.refused(who, expungeStandingWords, { item, ground } as never);
const history = async (w: World, act: string) =>
  (await w.done("ann", actHistory, { act, after: null, limit: 50 })).items;

/** Whether any row of the whole store holds the words. */
const isHeld = (w: World, words = SECRET): boolean =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf%'")
    .toArray()
    .some(({ name }) =>
      JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${String(name)}"`).toArray()).includes(words),
    );

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what a request said before and every reason written on it go, and it runs on as it says now": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(`${SITE}/budget.txt`, { type: "text/plain", body: "The budget.\n" });
    const fields = request({ description: `Asked for ${SECRET}.` });
    const planted = await w.done("ann", plantRequest, { fields, project: null });
    const act = planted.request;
    await w.done("ann", stopAct, { act, reason: `${SECRET} asked us to.` });
    const { version } = (await w.done("ann", namedRequests, page())).items[0] ?? assert.fail("it is not listed");
    await w.done("ann", changeRequest, { request: act, version, fields: request() });
    assert.ok(isHeld(w));
    assert.deepEqual(await expunged(w, { act, instead: null }), { expunged: true, remains: null });
    assert.equal(isHeld(w), false, "in no version, reason or row");
    const [now] = (await w.done("ann", namedRequests, page())).items;
    assert.deepEqual([now?.fields, now?.behind.member], [request(), "ann"]);
    const told = await history(w, act);
    assert.deepEqual(
      told.map(({ did, by }) => [did, by]),
      [
        ["words_expunged", "bo"],
        ["changed", "ann"],
        ["stopped", "ann"],
        ["made", "ann"],
      ],
    );
    assert.deepEqual(
      [told[0], told[2]],
      [
        { ...told[0], ground: "confidential" },
        { ...told[2], reason: null },
      ],
    );
    const kept = bundleHistory(w.aboveRecord, await w.as("ann"), id(act), 0, 50);
    assert.ok(kept.ok);
    assert.equal(kept.value.revisions.length, 1);
    assert.ok(kept.value.expunged.every(({ ground }) => ground.ground === "confidential"));
    assert.equal(await refused(w, { act, instead: null }), "nothing_to_expunge");
  },

  "a title and a description that may not be held give way to others, and those now said may be named again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { request: act } = await w.done("ann", plantRequest, {
      fields: request({ title: `About ${SECRET}`, description: `She is ${SECRET}.` }),
      project: null,
    });
    await expunged(w, { act, instead: { title: "The budget", description: null } });
    assert.equal(isHeld(w), false);
    const [now] = (await w.done("ann", namedRequests, page())).items;
    assert.deepEqual([now?.fields.title, now?.fields.description, now?.behind.member], ["The budget", null, "ann"]);
    for (const instead of [
      { title: " ", description: null },
      { title: "One\ntwo", description: null },
    ])
      assert.equal(await refused(w, { act, instead }), "fields_refused");
    const swept = await w.done("bo", draftSweep, { fields: sweep({ title: SECRET }), project: TIPS });
    assert.equal(
      await refused(w, { act: swept.sweep, instead: { title: "Agendas", description: "x" } }),
      "fields_refused",
      "a sweep has no description",
    );
    await expunged(w, { act: swept.sweep, instead: { title: "Agendas", description: null } });
    assert.equal(isHeld(w), false);
  },

  // canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
  "a sweep in force stays in force under another title, and a term is first changed by the sweep's own act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const drafted = await w.done("ann", draftSweep, { fields: sweep({ terms: [SECRET] }), project: TIPS });
    const changed = await w.done("ann", changeSweep, {
      sweep: drafted.sweep,
      version: drafted.version,
      fields: sweep({ title: SECRET }),
    });
    await w.done("ann", ratifySweep, { sweep: drafted.sweep, version: changed.version });
    await expunged(w, { act: drafted.sweep, instead: { title: "Agendas", description: null } });
    assert.equal(isHeld(w), false);
    const [now] = (await w.done("ann", sweeps, page())).items;
    assert.deepEqual([now?.state, now?.fields, now?.ratified?.by], ["in_force", sweep({ title: "Agendas" }), "ann"]);
  },

  "an owner's own words for a watch's frequency go, and the frequency stays": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", `${SITE}/minutes.txt`, "The council met.\n");
    const { watch } = await w.done("ann", watchDocument, {
      document,
      project: TIPS,
      page: "as_served",
      archiveSave: "team_setting",
      until: null,
    });
    const why = { reason: "own_words", words: `${SECRET} edits it.` } as const;
    await w.done("ann", setFrequency, { watch: watch.watch, frequency: "daily", why });
    assert.equal(
      await refused(w, { act: watch.watch, instead: { title: "x", description: null } }),
      "fields_refused",
      "a watch has no title",
    );
    await expunged(w, { act: watch.watch, instead: null });
    assert.equal(isHeld(w), false);
    const [now] = (await w.done("ann", watches, { ...page(), address: null, document: null })).items;
    assert.ok(JSON.stringify(now).includes('"frequency":"daily"'));
    const set = (await history(w, watch.watch)).find(({ did }) => did === "frequency_set");
    assert.ok(set?.did === "frequency_set");
    assert.deepEqual([set.set.frequency, set.set.why], ["daily", { reason: "own_words", words: "" }]);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a proposal goes whole and names the act it became, and goes with that act": async (state, env) => {
    const w = await world(state, env);
    const asking = (why: string): StandingProposal => ({
      of: "request",
      fields: request({ description: SECRET }),
      project: TIPS,
      why,
    });
    const propose = async (why = "It changes.") =>
      String((await w.done("run", proposeStanding, { request: null, proposal: asking(why) })).proposal);
    const taken = { uptake: "as_proposed" } as const;
    const [open, aside, first, second] = [await propose(SECRET), await propose(), await propose(), await propose()];
    assert.deepEqual(await expunged(w, { proposal: open }), { expunged: true, remains: null });
    assert.equal(await w.refused("bo", acceptStanding, { proposal: open as never, taken }), "proposal_unknown");
    await w.done("bo", declineStanding, { proposal: aside as never, reason: SECRET });
    await expunged(w, { proposal: aside });
    const { act } = await w.done("bo", acceptStanding, { proposal: first as never, taken });
    assert.deepEqual(await expunged(w, { proposal: first }), { expunged: true, remains: act });
    await expunged(w, { act, instead: { title: "The budget", description: null } });
    const other = await w.done("bo", acceptStanding, { proposal: second as never, taken });
    assert.ok(isHeld(w));
    await expunged(w, { act: other.act, instead: { title: "The budget", description: null } });
    assert.equal(isHeld(w), false);
    assert.deepEqual((await w.done("bo", openStandingProposals, { request: null, after: null, limit: 9 })).items, []);
  },

  "why fetching was paused, and why a document isn't to be watched, go alone": async (state, env) => {
    const w = await world(state, env);
    const paused = await w.done("ada", pauseFetching, { reason: SECRET });
    await expunged(w, { pausedAt: paused.at });
    const [pause] = (await w.done("bo", fetchingPauses, { after: null, limit: 5 })).items;
    assert.deepEqual(pause, { paused: { by: "ada", at: paused.at, reason: null }, resumed: null });
    const document = await w.fetched("ann", `${SITE}/minutes.txt`, "The council met.\n");
    await w.done("ann", declineWatch, { document, project: TIPS, reason: SECRET });
    assert.equal(await refused(w, { declined: document, project: TIPS }, CONFIDENTIAL, "cy"), "nothing_to_expunge");
    await expunged(w, { declined: document, project: TIPS });
    assert.equal(isHeld(w), false);
    for (const item of [{ pausedAt: paused.at }, { pausedAt: at(0) }, { declined: document, project: TIPS }])
      assert.equal(await refused(w, item), "nothing_to_expunge");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "every refusal is told, a hold stops the confidential ground alone, and nothing is written": async (state, env) => {
    const w = await world(state, env);
    const { request: act } = await w.done("ann", plantRequest, { fields: request({ title: SECRET }), project: TIPS });
    const item = { act, instead: { title: "The budget", description: null } };
    assert.equal(await refused(w, item, CONFIDENTIAL, "cy"), "act_unknown");
    assert.equal(await refused(w, { ...item, act: "NREQ-none" }), "act_unknown");
    assert.equal(await refused(w, { proposal: "proposal-none" }), "nothing_to_expunge");
    assert.equal(await refused(w, { act, instead: null }), "nothing_to_expunge", "it has said nothing else");
    for (const ground of [
      { ground: "court_order", order: " " },
      { ground: "lawful_demand", demandKind: "official_contact", demand: "" },
    ])
      assert.equal(await refused(w, item, ground), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "no_such_kind", demand: "A letter." };
    assert.equal(await refused(w, item, demand), "demand_kind_unlisted");
    for (const [stands, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      w.here.hold = stands;
      assert.equal(await refused(w, item), code);
    }
    assert.equal(await refused(w, item, CONFIDENTIAL, "run"), "assistant_fenced");
    for (const wrong of [{ act }, { act, instead: "x" }, { pausedAt: 7 }, { ...item, more: 1 }, "act"])
      assert.equal(
        await w.atDoor("bo", "expunge_standing_words", { item: wrong, ground: UNLAWFUL }),
        "arguments_malformed",
      );
    assert.equal(
      await w.atDoor("bo", "expunge_standing_words", { item, ground: { ground: "embarrassing" } }),
      "arguments_malformed",
    );
    w.here.idle.add("bo");
    assert.equal(await refused(w, item, UNLAWFUL), "capability_missing");
    w.here.idle.delete("bo");
    assert.ok(isHeld(w));
    w.here.hold = true;
    await expunged(w, item, UNLAWFUL);
    assert.equal(isHeld(w), false);
    const { expunged: underHold, next } = standingWordsExpungedUnderHold(w.operating, null, 10);
    assert.deepEqual(
      underHold.map(({ project, ground, by, hold }) => [project, ground, by, hold]),
      [[TIPS, "unlawful_to_hold", "bo", "in_place"]],
    );
    assert.deepEqual(standingWordsExpungedUnderHold(w.operating, next, 10), { expunged: [], next });
    const [last] = await history(w, act);
    assert.ok(last?.did === "words_expunged" && last.ground === "unlawful_to_hold");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a place in a history given before a reason went out of it names the same entry, or none, and never its end": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const planted = await w.done("ann", plantRequest, { fields: request(), project: null });
    const act = planted.request;
    const stopTwice = async (reason: string): Promise<void> => {
      await w.done("ann", stopAct, { act, reason });
      await w.done("ann", resumeRequest, { request: act });
    };
    await stopTwice(SECRET);
    // Another act's entry stands between, so the numbers of the first reason and of the last are apart.
    await w.done("ann", plantRequest, { fields: request({ addresses: [`${SITE}/b.txt`] }), project: null });
    await w.done("ann", stopAct, { act, reason: SECRET });
    const before = await history(w, act);
    const places: string[] = [];
    for (let after: string | null = null; ; ) {
      const { next }: { readonly next: string | null } = await w.done("ann", actHistory, { act, after, limit: 1 });
      if (next === null) break;
      places.push(next);
      after = next;
    }
    assert.equal(places.length, before.length - 1);
    await expunged(w, { act, instead: null });
    const refusals: number[] = [];
    for (const [i, after] of places.entries()) {
      const rest = await w.ask("ann", actHistory, { act, after, limit: 9 });
      if (rest.ok)
        assert.deepEqual(
          (rest.value as { readonly items: readonly { readonly at: string }[] }).items.map(({ at: when }) => when),
          before.slice(i + 1).map(({ at: when }) => when),
        );
      else {
        assert.equal(rest.code, "position_malformed");
        refusals.push(i);
      }
    }
    assert.deepEqual(refusals, [2], "the first reason's own place");
    assert.equal((await history(w, act)).length, before.length + 1);
  },
});
