// Who comes to a plan, and what is removed from one for good.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-actions";
import {
  expungeFromPlan,
  PLAN_TEAM_TEXTS,
  PLAN_TYPES,
  PLANS_PACKAGE,
  type PlanId,
  planAt,
  plansExpungedUnderHold,
} from "../../contract.ts";
import { opened, plansOf, world } from "./world.ts";

async function questioned(w: World): Promise<string> {
  const { document } = await bring(w, "The office publishes each lease.\n");
  return (await concluded(w, "Was the lease published?", "It was not.", document)).question;
}
/** How a call comes to a plan: how it reads it and why it may not act, or the refusal. */
async function comes(w: World, who: Who, plan: string) {
  const at = planAt(plansOf(w), await w.as(who), plan);
  return at.ok ? [at.value.reads, at.value.acts.may ? true : at.value.acts.why] : at.code;
}
/** What a search is told of a plan. */
async function searched(w: World, plan: PlanId) {
  const held = readBundle(w.holds(PLANS_PACKAGE).record(PLAN_TYPES), await w.as("ann"), plan);
  assert.ok(held.ok);
  return PLAN_TEAM_TEXTS[0]?.read(held.value)?.title;
}
const confidential = { ground: "confidential" } as const;

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "a plan is come to as its project's thinking is, and as nothing by whoever may not see that": async (state, env) => {
    const w = world(state, env);
    const question = await questioned(w);
    const { plan } = await opened(w, "ann", { project: TIPS, title: "Leases in public", question });
    assert.deepEqual(await comes(w, "bo", plan), ["sees", true]);
    assert.deepEqual(await comes(w, aiIn(TIPS), plan), ["sees", "not_a_session"]);
    assert.deepEqual(await comes(w, { away: "bo" }, plan), ["sees", "not_a_session"]);
    assert.equal(await comes(w, aiIn(DUES), plan), "plan_unknown");
    assert.equal(await comes(w, "cy", plan), "plan_unknown");
    assert.equal(await comes(w, "cy", "PLAN-2026-zzzzzzzzzzzzzzzz"), "plan_unknown");
    aboveOf(w).opened.set(TIPS, "team");
    assert.deepEqual(await comes(w, "cy", plan), ["opened", "not_a_participant"]);
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips);
    tips.counsel = true;
    assert.equal(await comes(w, "cy", plan), "plan_unknown");
    const everybodys = await opened(w, "dee", { project: null, title: "Nobody's plan", question });
    assert.deepEqual(await comes(w, "cy", everybodys.plan), ["sees", true]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "words expunged are gone from every table, from the record and from a search, and a hold stops the confidential ground alone":
    async (state, env) => {
      const w = world(state, env);
      const question = await questioned(w);
      const first = await opened(w, "ann", { project: TIPS, title: "The clerk's own name", question });
      const other = await opened(w, "ann", { project: DUES, title: "A plan of another project", question });
      const what = [{ act: first.act }];
      const reason = "It names somebody who is no party to it.";
      const ask = { what, ground: confidential, reason };
      assert.equal(await searched(w, first.plan), "The clerk's own name");
      assert.equal(await w.refused("cy", expungeFromPlan, ask), "nothing_there");
      assert.equal(await w.refused("bo", expungeFromPlan, ask, { password: null }), "password_required");
      assert.equal(
        await w.refused("bo", expungeFromPlan, { ...ask, reason: "https://paid.example/a" }),
        "text_malformed",
      );
      const demand = { ground: "lawful_demand", demandKind: "whim", demand: "A letter" } as const;
      assert.equal(await w.refused("bo", expungeFromPlan, { ...ask, ground: demand }), "demand_kind_unlisted");

      w.here.hold = first.plan;
      const both = { ...ask, what: [{ act: other.act }, { act: first.act }] };
      assert.equal(await w.refused("ann", expungeFromPlan, both), "hold_in_place");
      assert.equal(await searched(w, other.plan), "A plan of another project");
      assert.deepEqual(plansExpungedUnderHold(plansOf(w), null, 10), { removed: [], next: null });
      await w.done("bo", expungeFromPlan, { ...ask, ground: { ground: "unlawful_to_hold" } });
      assert.deepEqual(w.keeps(PLANS_PACKAGE, "The clerk"), []);
      assert.deepEqual(
        state.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
          .toArray()
          .map(({ name }) => String(name))
          .filter((table) => !table.startsWith("_cf"))
          .filter((table) =>
            state.storage.sql
              .exec(`SELECT * FROM "${table}"`)
              .toArray()
              .some((row) => JSON.stringify(row).includes("The clerk's own name")),
          ),
        [],
      );
      assert.equal(await searched(w, first.plan), null);
      const told = plansExpungedUnderHold(plansOf(w), null, 10);
      assert.deepEqual(
        told.removed.map(({ over, project, ground, by, hold }) => ({ over, project, ground, by, hold })),
        [{ over: first.plan, project: TIPS, ground: "unlawful_to_hold", by: "bo", hold: "in_place" }],
      );
      assert.deepEqual(plansExpungedUnderHold(plansOf(w), told.next, 10), { removed: [], next: told.next });
      // Repeated after a stop, it passes over what is gone and goes on with the rest.
      await w.done("ann", expungeFromPlan, both);
      assert.equal(await searched(w, other.plan), null);
      assert.equal(plansExpungedUnderHold(plansOf(w), told.next, 10).removed.length, 0);
    },
});
