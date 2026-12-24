// Removing words for good: they go wherever they show, what was done stays, and a hold is asked first.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { account, CONFIDENTIAL, dated, MINE, said, TIPS, UNLAWFUL, world } from "./support.ts";

const SECRET = "Marigold Fenwick";
type What = Parameters<typeof wrap>[0];
const wrap = (
  what: readonly (
    | { readonly act: string }
    | { readonly entry: string }
    | { readonly pressure: string }
    | { readonly proposal: string }
  )[],
  ground: { readonly ground: "confidential" } | { readonly ground: "unlawful_to_hold" } = UNLAWFUL,
) => ({
  what,
  ground,
  reason: "It names somebody it must not.",
});

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what an act wrote goes from the action, its history and every version the record keeps, and that it was done stays":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action, name } = await w.begin(office, { name: said(`About ${SECRET}`), asks: said("The lease.") });
      const { seen } = await w.shown(action);
      await w.done("ann", C.changeAction, {
        action,
        seen,
        change: { set: "asks", asks: said("The lease and its annex.") },
      });
      // The same words under another act go with them.
      const now = (await w.shown(action)).seen;
      await w.done("ann", C.changeAction, {
        action,
        seen: now,
        change: { set: "stake", stake: said(`About ${SECRET}`) },
      });
      assert.ok(w.keeps(SECRET).length > 1);
      await w.done("bo", C.expungeFromAction, wrap([{ act: name.act }]));
      assert.deepEqual(w.keeps(SECRET), []);
      const shown = await w.shown(action);
      assert.deepEqual(
        [shown.name.words, shown.stake?.words, shown.asks?.words],
        [null, null, "The lease and its annex."],
      );
      const acts = await w.history(action);
      assert.deepEqual(
        acts.map(({ did, by }) => [did, by]),
        [
          ["started", "ann"],
          ["changed", "ann"],
          ["changed", "ann"],
          ["expunged", "bo"],
        ],
      );
      assert.equal(await w.refused("bo", C.expungeFromAction, wrap([{ act: name.act }])), "nothing_there");
      // It can be named anew.
      await w.done("ann", C.changeAction, {
        action,
        seen: shown.seen,
        change: { set: "name", name: said("The lease") },
      });
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an entry's quoted words and names go together, and that it was sent or came, and when, stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    const sent = await w.send(action, {
      by: `Handed to ${SECRET}`,
      held: account(`I gave it to ${SECRET} myself.`),
      receipt: {
        at: "2026-12-21T16:00:00Z",
        how: "served",
        means: "By hand",
        on: SECRET,
        held: account("She signed."),
      },
    });
    const { entry } = await w.reply(action, {
      decided: { outcome: "denied", officeSays: `Ask ${SECRET}`, status: null, exemptions: null, noneExists: false },
    });
    await w.done("ann", C.expungeFromAction, wrap([{ entry: sent.entry }, { entry }]));
    assert.deepEqual(w.keeps(SECRET), []);
    const [first, second] = await w.entries(action);
    assert.deepEqual(
      [first?.expunged, first?.by, first?.receipt?.on, first?.at, first?.is],
      [true, null, null, sent.at, "sent"],
    );
    assert.deepEqual([second?.decided?.outcome, second?.decided?.officeSays], ["denied", null]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold the confidential ground waits, the others go on and say so, and a hold's own words stay while it stands":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action, name } = await w.begin(office, { project: TIPS });
      const mine = await w.begin(office, { project: MINE });
      const held = await w.hold({ project: TIPS }, "bo");
      const code = (what: What, ground: Parameters<typeof wrap>[1]) =>
        w.refused("ann", C.expungeFromAction, wrap(what, ground));
      assert.equal(await code([{ act: name.act }], CONFIDENTIAL), "hold_in_place");
      assert.equal(await code([{ act: held.why.act }], CONFIDENTIAL), "hold_in_place");
      // Of several, none goes where one may not.
      assert.equal(await code([{ act: mine.name.act }, { act: name.act }], CONFIDENTIAL), "hold_in_place");
      assert.equal((await w.shown(mine.action)).name.words, "The harbour lease");
      assert.equal(await code([{ act: mine.name.act }], CONFIDENTIAL), "accepted");
      // What stands on no project waits while any hold stands in the team.
      const record = {
        project: null,
        on: "2026-12-20",
        pressure: { kind: "other", note: said("Rude.") },
        held: account("By phone."),
      } as const;
      const { pressure } = await w.done("ann", C.recordPressure, record);
      assert.equal(await code([{ pressure }], CONFIDENTIAL), "hold_in_place");
      assert.equal(await code([{ act: name.act }], UNLAWFUL), "accepted");
      const { removed } = C.actionsExpungedUnderHold(w.actions, null, 10);
      assert.deepEqual(
        removed.map(({ project, ground, hold }) => [project, ground, hold]),
        [[TIPS, "unlawful_to_hold", "in_place"]],
      );
      assert.equal((await w.shown(action)).name.words, null);
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "only what the member sees is theirs to remove, on a ground the profiles know": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const hidden = await w.begin(office, { project: MINE });
    assert.equal(await w.refused("bo", C.expungeFromAction, wrap([{ act: hidden.name.act }])), "nothing_there");
    const { name } = await w.begin(office);
    const demand = { ground: "lawful_demand", demandKind: "a_whim", demand: "No. 4" } as const;
    const asked = { what: [{ act: name.act }], ground: demand, reason: "They asked." };
    assert.equal(await w.refused("ann", C.expungeFromAction, asked), "demand_kind_unlisted");
  },

  // canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a purge of an action clears all that stands on it": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office, { name: said(SECRET) });
    const { clock } = await w.date(action, dated("2026-12-30"));
    await w.done("ann", C.remindMe, { clock, on: "2026-12-28" });
    await w.done("ann", C.recordPromise, { action, kind: "anonymity", says: said("We keep her name.") });
    await w.reply(action, { pressure: { kind: "other", note: said("Rude.") } });
    const purged = await w.cleared({ form: "bundle", bundle: action as never });
    assert.ok(purged.ok);
    assert.deepEqual([w.keeps(SECRET), w.keeps(action).filter((name) => name.includes("slice_action"))], [[], []]);
  },
});
