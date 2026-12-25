// Watches linked to the plans that set them running, and the question put once each when a plan ends: to whom, what
// answers it, and what keeps it from being asked.
import assert from "node:assert/strict";
import { watchDocument, watches } from "@civicsmith/slice-operations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answerWatchQuestion,
  dutyTold,
  type FollowSubject,
  follows,
  linkWatch,
  planWatches,
  policyWatches,
  registerPlanReader,
  registerStandingQuestions,
  stopFollow,
  unlinkWatch,
  type WatchLink,
  type WatchRef,
} from "../../contract.ts";
import {
  actor,
  at,
  type CallerName,
  DAY,
  DUES,
  duty,
  entity,
  following,
  HOUR,
  HUSH,
  id,
  type PlanHeld,
  paged,
  policy,
  SITE,
  TIPS,
  type World,
  world,
} from "./support.ts";

const [FIRST, SECOND] = [id("PLAN-1"), id("PLAN-2")];
const [M1, M2] = [id("MATTER-1"), id("MATTER-2")];
const plan = (more: Partial<PlanHeld> = {}): PlanHeld => ({
  project: TIPS,
  matters: [M1, M2],
  closed: null,
  met: () => null,
  ...more,
});
const permits: FollowSubject = { of: "dataset", address: `${SITE}/permits.csv`, key: "number" };
const ref = (follow: string): WatchRef => ({ of: "follow", id: follow });
const link = async (w: World, who: CallerName, of: string, watch: WatchRef): Promise<WatchLink> =>
  (await w.done(who, linkWatch, { plan: of, matters: null, watch })).link;
const linked = async (w: World, who: CallerName, of: string) =>
  (await w.done(who, planWatches, { plan: of, ...paged })).items;
const close = (w: World, of: string): void => {
  const held = w.here.plans.get(of);
  if (held !== undefined) held.closed = at(w.clock.now());
};

export const Cases = casesObject({
  // canon:d3dtqn — Only a member links a watch to the plan that set it running
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a member links a watch to a plan and takes the link back, each held to what they see and joined": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.plans.set(FIRST, plan());
    w.here.plans.set(SECOND, plan({ project: HUSH }));
    const { follow } = await following(w, "ann", permits, { project: TIPS });
    const given = { plan: FIRST, matters: [M1], watch: ref(follow) };
    const made = await w.done("ann", linkWatch, given);
    assert.deepEqual([made.stood, made.link.matters, made.link.asked, made.link.reliedOn], [false, [M1], null, false]);
    assert.equal((await w.done("bo", linkWatch, given)).stood, true);
    const asks = (more: object, who: CallerName = "ann") => w.refused(who, linkWatch, { ...given, ...more });
    assert.equal(await asks({ plan: "PLAN-none" }), "plan_unknown");
    assert.equal(await asks({ plan: SECOND }), "plan_unknown");
    assert.equal(await asks({ matters: ["MATTER-9"] }), "matter_unknown");
    assert.equal(await asks({ matters: [] }), "matter_unknown");
    assert.equal(await asks({ watch: ref("FOLLOW-none") }), "watch_unknown");
    assert.equal(await asks({ watch: { of: "address", id: "WATCH-none" } }), "watch_unknown");
    assert.equal(await asks({ watch: { of: "duty", id: "OBL-none" } }), "watch_unknown");
    assert.equal(await asks({ watch: { of: "question", id: "Q-none" } }), "watch_unknown");
    assert.equal(await asks({}, "ada"), "not_joined");
    assert.equal(await asks({}, "away"), "session_required");
    assert.equal(await w.refused("cy", planWatches, { plan: FIRST, ...paged }), "plan_unknown");
    assert.equal(await w.refused("ann", planWatches, { plan: FIRST, after: "x", limit: 1 }), "position_malformed");
    const name = made.link.link;
    assert.equal(await w.refused("ada", unlinkWatch, { link: name }), "not_joined");
    assert.equal(await w.refused("cy", unlinkWatch, { link: name }), "link_unknown");
    w.here.idle.add("bo");
    assert.equal(await asks({}, "bo"), "capability_missing");
    assert.equal(await w.refused("bo", unlinkWatch, { link: name }), "capability_missing");
    assert.equal((await linked(w, "ann", FIRST)).length, 1);
    await w.done("ann", unlinkWatch, { link: name });
    assert.deepEqual(await linked(w, "ann", FIRST), []);
    assert.equal(await w.refused("ann", unlinkWatch, { link: name }), "link_unknown");
    await w.done("ann", stopFollow, { follow, reason: null });
    assert.equal(await asks({}), "watch_over");
    close(w, FIRST);
    assert.equal(await asks({}), "plan_closed");
    const again = registerPlanReader(w.following, {} as never);
    assert.equal(again.ok ? "filled" : again.code, "slot_filled");
    assert.equal(registerStandingQuestions(w.following, {} as never).ok, false);
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  "once a plan ends its member is asked once, not while another plan relies on the watch, and one answer settles all due":
    async (state, env) => {
      const w = await world(state, env);
      w.here.plans.set(FIRST, plan());
      w.here.plans.set(SECOND, plan({ project: DUES }));
      const { follow } = await following(w, "ann", permits, { project: null });
      const first = await link(w, "ann", FIRST, ref(follow));
      const second = await link(w, "ann", SECOND, ref(follow));
      const answer = (who: CallerName, on: WatchLink, given: { readonly keep: string } | "stop") =>
        w.refused(who, answerWatchQuestion, { link: on.link, answer: given });
      assert.equal(await answer("ann", first, "stop"), "not_asked");
      close(w, FIRST);
      const [shown] = await linked(w, "ann", FIRST);
      assert.deepEqual([shown?.reliedOn, shown?.asked], [true, null]);
      assert.equal(await answer("ann", first, "stop"), "watch_relied_on");
      assert.equal(await answer("bo", first, "stop"), "not_asked", "it is put to whoever linked it");
      const reliant = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
        .items;
      assert.equal(reliant[0]?.reliedOn, true);
      await w.pass(DAY);
      const since = at(w.clock.now());
      Object.assign(w.here.plans.get(SECOND) ?? {}, { met: () => since });
      assert.deepEqual((await linked(w, "ann", SECOND))[0]?.asked, { since, because: "promises_met" });
      assert.equal(await answer("ann", second, { keep: "2020-01-01" }), "day_refused");
      const kept = await w.done("ann", answerWatchQuestion, { link: second.link, answer: { keep: "2027-02-01" } });
      assert.deepEqual(
        [kept.until, kept.answer?.answer, kept.answer?.by],
        ["2027-02-01", { keep: "2027-02-01" }, "ann"],
      );
      const [also] = await linked(w, "ann", FIRST);
      assert.deepEqual(also?.answer?.answer, { keep: "2027-02-01" }, "one answer settles every link due to the caller");
      assert.equal(await answer("ann", first, "stop"), "not_asked");
      assert.equal(await w.refused("ann", unlinkWatch, { link: first.link }), "link_answered");
    },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "where who linked it is gone the owners are asked, and with none of them the administrators": async (state, env) => {
    const w = await world(state, env);
    w.here.plans.set(FIRST, plan());
    const { follow } = await following(w, "bo", permits, { project: TIPS });
    const { link: name } = await link(w, "bo", FIRST, ref(follow));
    close(w, FIRST);
    const asked = (who: CallerName) => w.refused(who, answerWatchQuestion, { link: name, answer: "stop" as const });
    w.here.left.add("bo");
    assert.equal(await asked("ada"), "not_asked");
    w.here.left.add("ann");
    assert.equal(await asked("ann"), "not_asked");
    assert.equal(await asked("ada"), "accepted");
    const [ended] = await linked(w, "ada", FIRST);
    assert.deepEqual([ended?.ended, ended?.answer?.by], [true, "ada"]);
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "an address and a standing question are kept or stopped by their own owners, and a policy's watch is never asked of":
    async (state, env) => {
      const w = await world(state, env);
      w.here.plans.set(FIRST, plan());
      const document = await w.fetched("ann", `${SITE}/minutes.txt`, "The council met.");
      const given = { document, project: TIPS, page: "as_served", until: null, archiveSave: "declined" } as const;
      const { watch } = (await w.done("ann", watchDocument, given)).watch;
      w.here.questions.set("Q-1", { member: "ann", until: null, ended: false });
      assert.ok(watch !== null);
      const address = await link(w, "ann", FIRST, { of: "address", id: watch });
      const question = await link(w, "ann", FIRST, { of: "question", id: "Q-1" });
      const norm = await policy(w, document);
      await w.wake();
      await w.pass(DAY + HOUR);
      const { items } = await w.done("ann", policyWatches, { which: "all", policy: norm.id, ...paged });
      const standing = await link(w, "ann", FIRST, ref(items[0]?.watch ?? ""));
      assert.deepEqual(
        (await linked(w, "bo", FIRST)).map(({ watch: one }) => one.of),
        ["follow", "address"],
        "a member's question is shown to them alone",
      );
      close(w, FIRST);
      assert.equal(await w.refused("ann", answerWatchQuestion, { link: standing.link, answer: "stop" }), "not_asked");
      await w.done("ann", answerWatchQuestion, { link: address.link, answer: "stop" });
      const [held] = (
        await w.done("ann", watches, {
          which: "all",
          project: null,
          address: null,
          document,
          ...paged,
        })
      ).items;
      assert.equal(held?.running.runs, false);
      await w.done("ann", answerWatchQuestion, { link: question.link, answer: { keep: "2027-03-01" } });
      assert.equal(w.here.questions.get("Q-1")?.until, "2027-03-01");
    },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  // canon:m3nb22 — A count is a disclosure
  "a duty stays the team's, and only the member who answers is told of it no longer, until they link it again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.plans.set(FIRST, plan());
    w.here.plans.set(SECOND, plan());
    const norm = await policy(w, await w.fetched("ann", `${SITE}/minutes.txt`, "Every report is answered."));
    const owed = await duty(w, await entity(w, "office", "The Clerk's office"), norm.id);
    const { link: name, ended } = await link(w, "ann", FIRST, { of: "duty", id: owed });
    assert.equal(ended, false);
    const told = (member: string) => dutyTold(w.following, actor(member), owed);
    assert.equal(told("ann"), null);
    close(w, FIRST);
    const kept = await w.done("ann", answerWatchQuestion, { link: name, answer: { keep: "2027-01-10" } });
    assert.deepEqual([kept.until, kept.ended], ["2027-01-10", false]);
    assert.deepEqual([told("ann")?.until, told("bo")], ["2027-01-10", null]);
    await w.pass(HOUR);
    await link(w, "ann", SECOND, { of: "duty", id: owed });
    assert.equal(told("ann"), null, "linked again, it is told as ever");
    close(w, SECOND);
    const [again] = await linked(w, "ann", SECOND);
    await w.done("ann", answerWatchQuestion, { link: again?.link ?? "", answer: "stop" });
    assert.equal(told("ann")?.until, "2026-12-22");
  },
});
