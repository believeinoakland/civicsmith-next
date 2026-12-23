// What is put before members, each item held by the reader to what its kind promises; and what a look says of a shell, of
// an archive's copy and of a browser never read.
import assert from "node:assert/strict";
import { heldDocument } from "@civicsmith/intake-capture";
import { looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  checkNow,
  pauseFetching,
  ratifySweep,
  setFrequency,
  takeOverAct,
  takeVersion,
  watchInvestigation,
} from "../../contract.ts";
import { looks, watchOf } from "./looking.cases.ts";
import { plant } from "./requesting.cases.ts";
import {
  type CallerName,
  DAY,
  DUES,
  from,
  HOUR,
  HUSH,
  id,
  SHELL,
  SITE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";
import { draft } from "./sweeping.cases.ts";
import { list } from "./watching.cases.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const items = async (w: World, who: CallerName, name: string) =>
  (await w.items(who)).filter(({ kind }) => String(kind.name) === name);
const ops = (one: { readonly options: readonly { readonly op: { readonly name: string } }[] } | undefined) =>
  one?.options.map(({ op }) => String(op.name));

export const Cases = casesObject({
  // canon:qahm3n — Be told a source was modified or removed
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  "a source that moved is told once for each version, to those who see the act, until its version is taken": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document, TIPS);
    await w.settle();
    assert.deepEqual(await items(w, "ann", "source_moved"), []);
    w.pages.set(MINUTES, { type: "text/plain", body: "The council met on 4 May.\n\nThe fee is 90 dollars now.\n" });
    await w.done("ann", checkNow, { act: watch });
    await w.pass(HOUR);
    await w.done("ann", checkNow, { act: watch });
    const [moved, ...more] = await items(w, "ann", "source_moved");
    assert.deepEqual(more, []);
    assert.ok(moved !== undefined && ["modified", "differs_untold"].includes(moved.summary.code));
    assert.deepEqual([moved.subject.id, moved.case], [document, { kind: "project", id: TIPS }]);
    assert.ok(moved.basis.derivation?.shown === true && moved.basis.derivation.how.code === "by_comparison");
    assert.deepEqual(ops(moved), ["compare_captures", "take_version", "looks_for"]);
    assert.deepEqual(await items(w, "cy", "source_moved"), []);
    const version = String((await looks(w, "ann", watch))[0]?.document);
    await w.done("ann", takeVersion, { act: watch, document: version });
    assert.deepEqual(await items(w, "ann", "source_moved"), []);
    w.pages.set(MINUTES, { status: 404 });
    await w.done("ann", checkNow, { act: watch });
    assert.deepEqual(await items(w, "ann", "source_moved"), [], "one not confirmed raises none");
    await w.pass(25 * HOUR);
    await w.done("ann", checkNow, { act: watch });
    const [gone] = await items(w, "ann", "source_moved");
    assert.equal(gone?.summary.code, "removed");
    assert.ok(gone?.basis.derivation?.shown === true && gone.basis.derivation.how.code === "by_two_looks");
    w.pages.set(MINUTES, { type: "text/plain", body: "The council met on 4 May.\n\nThe fee is 90 dollars now.\n" });
    await w.done("ann", checkNow, { act: watch });
    assert.deepEqual(await items(w, "ann", "source_moved"), []);
  },
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "an act nobody stands behind is its owners' to do, or anybody's where it is for no project": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const own = await watchOf(w, "bo", document, TIPS);
    const team = await watchOf(w, "bo", document);
    w.here.left.add("bo");
    const told = await items(w, "ann", "act_paused");
    assert.deepEqual(
      told.map((one) => [one.subject.id, one.summary.code, one.detail.code, one.addressed]),
      [
        [own.watch, "watch", "member_gone", [{ to: "owners", project: TIPS }]],
        [team.watch, "watch", "member_gone", "nobody_yet"],
      ],
    );
    assert.deepEqual(
      (await items(w, "cy", "act_paused")).map(({ subject }) => subject.id),
      [team.watch],
    );
    await w.done("ann", takeOverAct, { act: own.watch });
    assert.equal((await items(w, "ann", "act_paused")).length, 1);
    w.here.left.delete("bo");
    assert.deepEqual(await items(w, "ann", "act_paused"), [], "it goes by itself once the act runs");
  },
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "an act of a member whose browser was never read says so, and runs once another takes it over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const ctx = await w.as("cy");
    const stood = w.transact((tx) => watchInvestigation(w.operating, tx, ctx, DUES, [document]));
    assert.ok(stood.ok && stood.value[0] !== undefined && "watch" in stood.value[0]);
    const { watch } = stood.value[0];
    await w.wake();
    await w.settle();
    assert.deepEqual(await looks(w, "ann", watch), []);
    const [held] = (await list(w, "ann", { project: DUES })).items;
    assert.ok(held !== undefined && !held.running.runs && held.running.why.includes("browser_unread"));
    const [owed] = await items(w, "ann", "look_owed");
    assert.equal(owed?.detail.code, "browser_unread");
    assert.deepEqual(ops(owed), ["take_over_act", "check_now", "set_watch_end"]);
    await w.done("ann", takeOverAct, { act: watch });
    await w.settle();
    assert.equal((await looks(w, "ann", watch)).length, 1);
    assert.deepEqual(await items(w, "ann", "look_owed"), []);
  },
  // canon:k02as2 — A shell's match never reads "unchanged"
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  // canon:x9n757 — A shell captured in place of a document is remedied by a fresh capture filed beside it
  "a shell held has no frequency and shows no change, and is remedied by a look and by taking what it brought": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const address = `${SITE}/app`;
    const shell = await w.read(SHELL, { ...from(address), name: "app.html", mediaType: "text/html" });
    const made = await watchOf(w, "ann", shell, TIPS);
    assert.deepEqual(made.schedule, { governs: "nothing", watching: "unmonitorable" });
    assert.ok(!made.running.runs && made.running.why.includes("unwatchable") && made.running.next === null);
    const often = { watch: made.watch, frequency: "daily", why: { reason: "changes_often" } } as const;
    assert.equal(await w.refused("ann", setFrequency, often), "address_unwatchable");
    assert.equal(await w.refused("ann", setFrequency, { ...often, frequency: null }), "accepted");
    const [owed] = await items(w, "ann", "look_owed");
    assert.equal(owed?.detail.code, "unwatchable");
    w.pages.set(address, { type: "text/plain", body: TEXT });
    await w.done("ann", checkNow, { act: made.watch });
    await w.settle();
    const [look] = await looks(w, "ann", made.watch);
    assert.deepEqual([look?.found, look?.flagged], [{ found: "indeterminate", why: "shell" }, false]);
    assert.equal((await w.done("ann", heldDocument, { document: shell })).source?.status, "unwatchable");
    await w.done("ann", takeVersion, { act: made.watch, document: String(look?.document) });
    const [now] = (await list(w, "ann")).items;
    assert.equal(now?.schedule.governs, "contract");
  },
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "a source out of reach, and an archive fallback that is due, are told to those who see the act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { request } = await plant(w, "ann", { addresses: [MINUTES] }, TIPS);
    w.pages.set(MINUTES, { status: 403 });
    await w.settle();
    const [out] = await items(w, "ann", "source_out_of_reach");
    assert.deepEqual([out?.subject.id, out?.summary.code], [request, "refused"]);
    assert.deepEqual(ops(out), ["check_now", "looks_for"]);
    assert.deepEqual(await items(w, "ann", "archive_fallback_due"), []);
    w.archive(MINUTES, TEXT);
    for (let n = 0; n < 2; n += 1) {
      await w.pass(3 * HOUR);
      await w.done("ann", checkNow, { act: request });
    }
    const [due] = await items(w, "ann", "archive_fallback_due");
    assert.equal(due?.summary.code, "archive_due");
    assert.deepEqual(await items(w, "cy", "archive_fallback_due"), []);

    // An archive's copy is told as one, and never as the publisher's word.
    // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
    await w.settle();
    const [copy] = await looks(w, "ann", request);
    assert.deepEqual(
      [copy?.found.found, copy?.route, copy?.because],
      ["first", "archive", "archive_due"],
      JSON.stringify(await looks(w, "ann", request)),
    );
    await w.pass(3 * HOUR);
    const document = await w.done("ann", heldDocument, { document: String(copy?.document) });
    assert.equal(document.source, null);
    await w.done("ann", checkNow, { act: request });
    const [again] = await looks(w, "ann", request);
    assert.deepEqual([again?.found.found, again?.route], ["unchanged", "archive"]);
    assert.equal((await w.done("ann", heldDocument, { document: String(copy?.document) })).source, null);
  },
  // canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
  "each condition of a sweep is told, and what is overdue, but nothing of what is owed while fetching is paused":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(`${SITE}/council/list`, { status: 404 });
      const { sweep, version } = await draft(w, "ann");
      await w.done("ann", ratifySweep, { sweep, version });
      await w.settle();
      const told = await items(w, "bo", "sweep_condition");
      assert.deepEqual(
        told.map((one) => [one.subject.id, one.summary.code]),
        [[sweep, "pages_unreachable"]],
      );
      assert.deepEqual(ops(told[0]), ["sweep_runs", "stop_act"]);
      assert.deepEqual(await items(w, "cy", "sweep_condition"), []);
      assert.deepEqual(await items(w, "bo", "look_owed"), []);
      w.clock.advance(3 * DAY);
      const [owed] = await items(w, "bo", "look_owed");
      assert.deepEqual([owed?.summary.code, owed?.detail.code], ["sweep", "overdue"]);
      await w.done("ada", pauseFetching, { reason: null });
      assert.deepEqual(await items(w, "bo", "look_owed"), []);
      assert.deepEqual((await w.items("run")).length, 0);
    },
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "the log shows a look only to who may see the act it was made under": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "sam", document, HUSH);
    const { sweep, version } = await draft(w, "ann");
    await w.done("ann", ratifySweep, { sweep, version });
    await w.settle();
    const seen = async (who: CallerName, kind: "watch" | "sweep", act: string) => {
      const answer = looksUnder(w.looks, await w.as(who), { kind, act: id(act) }, null, 10);
      return answer.ok ? answer.value.items.length : assert.fail(answer.code);
    };
    assert.deepEqual([await seen("sam", "watch", watch), await seen("ann", "watch", watch)], [1, 0]);
    assert.deepEqual([await seen("bo", "sweep", sweep), await seen("cy", "sweep", sweep)], [1, 0]);
    await w.pass(WEEK);
  },
});
