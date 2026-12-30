// What is put before members of an act itself; what a removed document closes; and who may see an act, by its project
// and by the document its looks are judged against.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actHistory,
  actSeen,
  addressClosed,
  pauseFetching,
  reviseAct,
  reviseActUnseen,
  standingBehind,
  stopAct,
  takeOverAct,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  code,
  DAY,
  DUES,
  every,
  FIELDS,
  HOUR,
  HUSH,
  SITE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n";
const ops = (one: { readonly options: readonly { readonly op: { readonly name: string } }[] } | undefined) =>
  one?.options.map(({ op }) => String(op.name));
const told = async (w: World, name: string, ...who: readonly ("ann" | "bo" | "cy" | "sam")[]) =>
  Promise.all(who.map(async (one) => (await w.items(one, name)).map(({ subject }) => subject.id)));

export const Cases = casesObject({
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "an act nobody stands behind is its owners' to do, or anybody's where it is for no project": async (state, env) => {
    const w = await world(state, env);
    const own = await w.make("bo", "watch", { project: TIPS });
    const team = await w.make("bo", "watch");
    w.here.left.add("bo");
    assert.deepEqual(
      (await w.items("ann", "act_paused")).map((one) => [
        ...[one.subject.id, one.subject.title, one.summary.code, one.detail.code, one.addressed],
      ]),
      [
        [own.act, MINUTES, "watch", "member_gone", [{ to: "owners", project: TIPS }]],
        [team.act, MINUTES, "watch", "member_gone", "nobody_yet"],
      ],
    );
    assert.deepEqual(await told(w, "act_paused", "cy"), [[team.act]]);
    await w.done("ann", takeOverAct, { act: own.act });
    assert.deepEqual(await told(w, "act_paused", "ann"), [[team.act]]);
    w.here.left.delete("bo");
    assert.deepEqual(await told(w, "act_paused", "ann"), [[]], "it goes by itself once the act runs");
  },
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "an act of a member whose browser was never read says so, and runs once another takes it over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.unread.add("cy");
    const { act } = await w.make("cy", "watch", { project: DUES });
    await w.settle();
    assert.deepEqual(w.turns, []);
    const [owed] = await w.items("ann", "look_owed");
    assert.equal(owed?.detail.code, "browser_unread");
    assert.deepEqual(ops(owed), ["take_over_act", "stop_act"]);
    await w.done("ann", takeOverAct, { act });
    await w.settle();
    assert.deepEqual(w.turns, [[act, "ann"]]);
    assert.deepEqual(await told(w, "look_owed", "ann"), [[]]);
  },
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "what is overdue, or runs for a reason a member can end no more, is told, but nothing while fetching is paused":
    async (state, env) => {
      const w = await world(state, env);
      const sweep = await w.inForce();
      const shell = await w.make("ann", "watch", {
        project: TIPS,
        pace: { turns: "never", why: "unwatchable", ends: null },
      });
      await w.settle();
      const codes = async (who: "bo" | "cy") =>
        (await w.items(who, "look_owed")).map((one) => [one.subject.id, one.summary.code, one.detail.code]);
      assert.deepEqual(await codes("bo"), [[shell.act, "watch", "unwatchable"]]);
      w.clock.advance(3 * DAY);
      assert.deepEqual(await codes("bo"), [
        [sweep.act, "sweep", "overdue"],
        [shell.act, "watch", "unwatchable"],
      ]);
      assert.deepEqual(await codes("cy"), []);
      await w.done("ada", pauseFetching, { reason: null });
      assert.deepEqual(await codes("bo"), []);
    },
  // canon:068rfb — A watched address may be given an end date, after which it is never due
  "an act past its last day, or that has the one document it asked for, raises no item and pauses for nobody": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ends = at(w.clock.now() + DAY + HOUR);
    const watch = await w.make("bo", "watch", { project: TIPS, pace: every(24, ends) });
    const request = await w.make("bo", "request", { project: TIPS });
    const behind = async () => (await standingBehind(w.acts, "watch")("bo" as never))?.map(({ ref }) => ref);
    assert.deepEqual(await behind(), [watch.act, request.act]);
    await w.settle();
    await w.keeps(request, { pace: JSON.stringify({ turns: "never", why: "done", ends: null }) });
    await w.pass(WEEK);
    assert.equal(w.turns.filter(([act]) => act === watch.act).length, 2, "it is not looked at past its last day");
    w.here.left.add("bo");
    for (const name of ["act_paused", "look_owed"]) assert.deepEqual(await told(w, name, "ann"), [[]], name);
    assert.deepEqual(await behind(), []);
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:m3nb22 — A count is a disclosure
  "a document removed stops the acts over it, tells who is behind each, and closes its address until a member's own act opens it":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const team = await w.make("bo", "watch", { over: document });
      const hidden = await w.make("sam", "watch", { over: document, project: HUSH });
      const fields = { addresses: [`${SITE}/first.txt`, MINUTES] };
      const planted = await w.make("cy", "request", { fields, over: document, project: DUES });
      assert.equal(addressClosed(w.acts, MINUTES), false);
      await w.expungeDocument(document);
      for (const address of [MINUTES, MINUTES.replace("https", "http")])
        assert.equal(addressClosed(w.acts, address), true);
      await w.pass(2 * WEEK);
      assert.deepEqual(w.turns, []);
      const [entry] = (await w.done("sam", actHistory, { act: hidden.act, after: null, limit: 5 })).items;
      assert.ok(entry?.did === "stopped");
      assert.deepEqual([entry.by, entry.code], [null, "document_removed"]);
      assert.deepEqual(await told(w, "act_stopped_with_document", "ann", "bo", "cy", "sam"), [
        [],
        [team.act],
        [planted.act],
        [hidden.act],
      ]);

      // None is made or set going there; one that named it before may still be changed, which sets nothing going.
      assert.equal(code(await w.made("ann", "watch")), "address_closed");
      const shut = await w.go("ann", "watch", team.act);
      assert.deepEqual(!shut.ok && [shut.code, (shut as { facts?: unknown }).facts], [
        "address_closed",
        [{ name: "value", value: MINUTES }],
      ]);
      const revised = async (addresses: readonly string[]) =>
        code(
          await w.through("cy", (tx, ctx) =>
            reviseAct(w.holds.request, tx, ctx, planted.act, {
              fields: { ...FIELDS.request, addresses },
              ...{ version: null, from: null, behind: "caller" },
            }),
          ),
        );
      assert.equal(await revised([MINUTES]), "accepted");
      assert.equal(await revised([`${SITE}/first.txt`]), "accepted");
      assert.equal(await revised([MINUTES]), "address_closed");

      await w.fetched("ann", MINUTES, TEXT);
      assert.equal(addressClosed(w.acts, MINUTES), false);
      assert.equal(code(await w.go("ann", "watch", team.act)), "accepted");
    },
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an act judged against a document the call may not see answers as one not held": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { act } = await w.make("bo", "watch", { over: document });
    const sees = async (who: "bo" | "cy") => actSeen(w.acts, await w.as(who), act) !== null;
    assert.deepEqual([await sees("bo"), await sees("cy")], [true, true]);
    await w.limit("ann", document, [TIPS]);
    assert.deepEqual([await sees("bo"), await sees("cy")], [true, false]);
    assert.equal(await w.refused("cy", stopAct, { act, reason: null }), "act_unknown");
    assert.equal(await w.refused("cy", actHistory, { act, after: null, limit: 1 }), "act_unknown");
  },
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a member asks for what an act they may not see does already, and is told nothing of it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { act, fields } = await w.make("bo", "watch", { over: document });
    await w.limit("ann", document, [TIPS]);
    const change = { fields, version: null, from: null, behind: "as_it_was" } as const;
    const revised = await w.through("cy", (tx, ctx) => reviseAct(w.holds.watch, tx, ctx, act, change));
    assert.equal(code(revised), "act_unknown");
    const unseen = (who: CallerName, of: string) =>
      w.through(who, (tx, ctx) => reviseActUnseen(w.holds.watch, tx, ctx, of, change));
    assert.deepEqual(await unseen("cy", act), { ok: true, value: true });
    const [entry] = (await w.done("bo", actHistory, { act, after: null, limit: 1 })).items;
    assert.deepEqual([entry?.did, entry?.by], ["changed", "cy"]);
    assert.equal(actSeen(w.acts, await w.as("bo"), act)?.behind.member, "bo");
    // The project is asked for as ever: only the document isn't.
    const theirs = await w.make("bo", "watch", { over: document, project: TIPS });
    assert.equal(code(await unseen("cy", theirs.act)), "act_unknown");
  },
});
