import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { determineAuthority, PROVENANCE_PACKAGE, recordReceipt } from "@civicsmith/kernel-provenance";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, HOUR, TIPS, value } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import {
  FEED_ITEMS,
  FEED_PACKAGE,
  forwardTask,
  putTaskAside,
  readTask,
  recentlyResolved,
  whatIAnswered,
} from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const { authorityUndetermined } = FEED_ITEMS;
/** The tasks on documents nobody has said the issuer of, in a member's feed, by id. */
const asked = async (w: FeedWorld, who: string) =>
  (await w.ofKind(who, authorityUndetermined)).map(({ id }) => id.slice(id.indexOf(":") + 1));
const [theTask, noTask] = [
  async (w: FeedWorld, who: string) => (await asked(w, who))[0] ?? assert.fail(`${who} has no task`),
  (tasks: readonly string[]) => assert.deepEqual(tasks, []),
];
const routed = async (w: FeedWorld, who: string, task: string) =>
  (await w.done(who, readTask, { task })).history
    .filter(({ did }) => did === "routed")
    .map(({ from, to, how }) => [from, to, how]);

/** Has a document's bytes come in again, with nothing that says who issued them. */
async function comesAgain(w: FeedWorld, bytes: string, document: Id<string>): Promise<void> {
  const ann = await w.as("ann");
  value(
    transact(
      w.holds(PROVENANCE_PACKAGE).store,
      { producedBy: { component: PROVENANCE_PACKAGE.name, version: "1" }, actor: ann.caller },
      (tx) =>
        recordReceipt(provenanceOf(w), tx, ann, sha256(bytes), document, "document", {
          route: "upload",
          locator: { locator: "in_hand", custody: "It was given at the counter again." },
          source: { source: "stated", giver: "a clerk" },
        }),
    ),
  );
  await w.settle();
}

export const Cases = casesObject({
  // canon:6jk15z — A task goes to an active owner of a project the document bears on, else to an administrator, else it is unassigned
  // canon:2jcqrs — The founder is never a routing target; the administrator fallback picks only an administrator who may see the subject
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a document of undetermined authority makes a task, which goes to an owner, an administrator who sees it, or nobody":
    async (state, env) => {
      const w = world(state, env);
      const [one, two] = [await bring(w, "One.\n"), await bring(w, "Two.\n")];
      const task = await theTask(w, "ann");
      assert.deepEqual(await routed(w, "bo", task), [[null, "ann", "administrator"]]);
      noTask(await asked(w, "bo"));
      assert.equal((await asked(w, "ann")).length, 2);
      assert.notEqual(one.document, two.document);

      // A later document is cited by a project whose owner is another.
      w.here.projects.get(DUES)?.owners.clear();
      w.here.projects.get(DUES)?.owners.add("cy");
      const above = w.said.above;
      w.said.above = new Proxy(above, { get: (map, name) => (name === "get" ? () => [DUES] : Reflect.get(map, name)) });
      await bring(w, "Three.\n");
      const cited = await theTask(w, "cy");
      assert.deepEqual(await routed(w, "cy", cited), [[null, "cy", "project_citing"]]);
      assert.deepEqual(await routed(w, "ann", cited), [[null, "cy", null]], "ann may not see that project");
      w.said.above = above;

      w.said.founder = "ann";
      await bring(w, "Four.\n");
      const [free] = await w.ofKind("dee", authorityUndetermined);
      assert.equal(free?.whose, "nobody_yet", "the only administrator is the founder");
    },

  // canon:1f3vh2 — Queueing is idempotent on the document and the kind of task
  // canon:pbbh3w — No queued message is dropped by a count of attempts
  "a task that can't be made is made later, once, and a document that comes again adds a line to it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.said.aboveFails = true;
    await assert.rejects(bring(w, "The lease.\n"), /a consumer threw/);
    noTask(await asked(w, "ann"));
    for (let hour = 0; hour < 12; hour += 1) await w.pass(HOUR).catch(() => {});
    w.said.aboveFails = false;
    await w.pass(HOUR);
    const task = await theTask(w, "ann");
    const document = (await w.done("ann", readTask, { task })).subject.id as Id<string>;
    await comesAgain(w, "The lease.\n", document);
    assert.deepEqual(await asked(w, "ann"), [task]);
    assert.deepEqual(
      (await w.done("ann", readTask, { task })).history.map(({ did }) => did),
      ["made", "routed", "raised_again"],
    );
  },

  // canon:k1g0x1 — Deciding an authority task records the decision and resolves the task in one transaction
  // canon:xpv23x — Who may forward, decide or resolve a task
  // canon:pzk1wd — Resolution is attributed and visible, never a deletion
  // canon:jgjdb8 — The feed carries a bounded list of to-dos recently resolved, each naming who and when
  "whoever has the task resolves it for all by determining the authority, and a refused determination leaves it open":
    async (state, env) => {
      const w = world(state, env);
      const { document, bytes } = await bring(w, "The lease.\n");
      const task = await theTask(w, "ann");
      const decide = (issuer: string) => ({
        capture: sha256(bytes),
        document,
        outcome: { status: "determined", issuer } as const,
      });
      assert.equal(await w.refused("ann", determineAuthority, decide("")), "determine_malformed");
      const refused = await w.ask("bo", determineAuthority, decide("City Clerk"));
      assert.deepEqual(refused.ok || [refused.code, refused.items], ["task_anothers", ["ann"]]);
      assert.deepEqual(await asked(w, "ann"), [task]);
      await w.done("ann", determineAuthority, decide("City Clerk"));
      noTask(await asked(w, "ann"));
      const { resolved, more } = await w.done("cy", recentlyResolved, {});
      assert.deepEqual(
        [resolved.map(({ subject, by, undecided }) => [subject.id, by, undecided]), more],
        [[[document, "ann", false]], false],
      );
      const { open, history } = await w.done("cy", readTask, { task });
      assert.deepEqual([open, history.at(-1)?.did, history.at(-1)?.by], [false, "resolved", "ann"]);
      assert.equal(await w.refused("ann", forwardTask, { task, to: "bo", note: null }), "task_resolved");
      const { answered } = await w.done("ann", whatIAnswered, { after: null, limit: 5 });
      assert.deepEqual(
        answered.map(({ did }) => did),
        ["resolved"],
      );
      await w.pass(15 * 24 * HOUR);
      assert.deepEqual((await w.done("cy", recentlyResolved, {})).resolved, []);
    },

  // canon:pzk1wd — Resolution is attributed and visible, never a deletion
  // canon:1f3vh2 — Queueing is idempotent on the document and the kind of task
  "a document that comes in again after its task was resolved gets another task, and the first stays resolved": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, bytes } = await bring(w, "The lease.\n");
    const task = await theTask(w, "ann");
    const outcome = { status: "determined", issuer: "City Clerk" } as const;
    await w.done("ann", determineAuthority, { capture: sha256(bytes), document, outcome });
    await w.settle();
    const resolved = await w.done("ann", readTask, { task });
    assert.deepEqual(
      resolved.history.map(({ did, by }) => [did, by]),
      [
        ["made", null],
        ["routed", null],
        ["resolved", "ann"],
      ],
    );
    await w.pass(HOUR);
    await comesAgain(w, "The lease.\n", document);
    assert.deepEqual(await w.done("ann", readTask, { task }), resolved);
    const [another, ...more] = await asked(w, "ann");
    assert.notEqual(another ?? task, task);
    noTask(more);
    assert.equal((await w.done("cy", recentlyResolved, {})).resolved.length, 1);
    assert.equal((await w.done("ann", whatIAnswered, { after: null, limit: 5 })).answered.length, 1);
  },

  // canon:pzk1wd — Resolution is attributed and visible, never a deletion
  "a document that comes in again before the feed has heard who determined it leaves its task resolved by them": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, bytes } = await bring(w, "The lease.\n");
    const task = await theTask(w, "ann");
    const outcome = { status: "determined", issuer: "City Clerk" } as const;
    await w.done("ann", determineAuthority, { capture: sha256(bytes), document, outcome });
    w.clock.advance(1);
    await comesAgain(w, "The lease.\n", document);
    const { open, history } = await w.done("ann", readTask, { task });
    assert.deepEqual([open, history.at(-1)?.did, history.at(-1)?.by], [false, "resolved", "ann"]);
    assert.notEqual(await theTask(w, "ann"), task);
  },

  // canon:svqks2 — Content authority is determined or undetermined, with a dated basis
  // canon:pzk1wd — Resolution is attributed and visible, never a deletion
  "a member who decides that the issuer can't be determined resolves the task, and it is raised only by another arrival":
    async (state, env) => {
      const w = world(state, env);
      const { document, bytes } = await bring(w, "The lease.\n");
      const task = await theTask(w, "ann");
      const decide = async (outcome: Parameters<typeof decision>[0]) => {
        await w.pass(HOUR);
        await w.done("ann", determineAuthority, decision(outcome));
      };
      const decision = (
        outcome:
          | { readonly status: "determined"; readonly issuer: string }
          | { readonly status: "undetermined"; readonly otherOrigins: readonly string[] },
      ) => ({ capture: sha256(bytes), document, outcome });
      const undetermined = { status: "undetermined", otherOrigins: ["the clerk or the port"] } as const;
      const stands = async () => {
        noTask(await asked(w, "ann"));
        const { open, history } = await w.done("cy", readTask, { task });
        const { resolved } = await w.done("cy", recentlyResolved, {});
        return [open, history.at(-1)?.did, history.at(-1)?.by, resolved.map(({ by, undecided }) => [by, undecided])];
      };
      const done = [false, "resolved", "ann", [["ann", false]]];
      await decide(undetermined);
      assert.deepEqual(await stands(), done, "before the feed has heard of it");
      await w.settle();
      assert.deepEqual(await stands(), done);
      await decide({ status: "determined", issuer: "City Clerk" });
      await decide(undetermined);
      await w.settle();
      assert.deepEqual(await stands(), done, "a later decision opens nothing");

      await w.pass(HOUR);
      await comesAgain(w, "The lease.\n", document);
      const [another, ...more] = await asked(w, "ann");
      assert.notEqual(another ?? task, task);
      noTask(more);
      assert.equal((await w.done("cy", readTask, { task })).open, false);
    },

  // canon:xpv23x — Who may forward, decide or resolve a task
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:gh4jxr — No answer about tasks names a document the viewer may not see, and no count reveals one
  "a forwarded task is its new holder's, with the note, and is unknown to whoever may not see its document": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "The lease.\n");
    await limit(w, document, [TIPS]);
    const task = await theTask(w, "ann");
    const pass = (to: string, note: string | null = null) => ({ task, to, note });
    assert.equal(await w.refused("cy", readTask, { task }), "task_unknown");
    assert.equal(await w.refused("cy", forwardTask, pass("cy")), "task_unknown");
    assert.equal(await w.refused("ann", forwardTask, pass("cy")), "recipient_unfit", "cy may not see it");
    assert.equal(await w.refused("ann", forwardTask, pass("nobody")), "recipient_unfit");
    const refused = await w.ask("bo", forwardTask, pass("bo"));
    assert.deepEqual(refused.ok || [refused.code, refused.items], ["task_anothers", ["ann"]]);
    await w.done("ann", forwardTask, pass("bo", "You were there."));
    const [item] = await w.ofKind("bo", authorityUndetermined);
    assert.deepEqual([item?.whose, item?.detail.values], ["mine", { from: "ann", note: "You were there." }]);
    noTask(await asked(w, "ann"));
    const { answered } = await w.done("ann", whatIAnswered, { after: null, limit: 5 });
    assert.deepEqual(
      answered.map((one) => one.did === "forwarded" && [one.subject.id, one.to]),
      [[document, "bo"]],
    );
    assert.deepEqual((await w.done("bo", whatIAnswered, { after: null, limit: 5 })).answered, []);
    await w.done("ann", forwardTask, pass("ann"));
    const [taken] = await w.ofKind("ann", authorityUndetermined);
    assert.deepEqual(
      taken?.detail.values,
      { from: null, note: null },
      "an administrator took it back; nobody passed it",
    );
  },

  // canon:hrs5c3 — A task's history is append-only, and keeps who a task was taken from
  "a task passed on while it is being routed again stays with whom it was passed to": async (state, env) => {
    const w = world(state, env);
    await bring(w, "The lease.\n");
    const task = await theTask(w, "ann");
    await w.done("ann", forwardTask, { task, to: "bo", note: null });
    const bo = w.here.members.get("bo") ?? assert.fail("bo is a member");
    bo.active = false;
    w.said.meanwhile = async () => {
      w.said.meanwhile = null;
      await w.done("ann", forwardTask, { task, to: "cy", note: null });
    };
    await w.settle();
    assert.deepEqual(await asked(w, "cy"), [task]);
    assert.deepEqual(await routed(w, "ann", task), [[null, "ann", "administrator"]]);
  },

  // canon:03rh50 — A task is never silently dropped
  // canon:hrs5c3 — A task's history is append-only, and keeps who a task was taken from
  "a task put aside undecided says so, and one whose holder left or lost sight of it is somebody's again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "The lease.\n");
    const task = await theTask(w, "ann");
    await w.done("ann", forwardTask, { task, to: "bo", note: null });
    const bo = w.here.members.get("bo") ?? assert.fail("bo is a member");
    bo.active = false;
    await w.settle();
    assert.deepEqual(await routed(w, "ann", task), [
      [null, "ann", "administrator"],
      ["bo", "ann", "administrator"],
    ]);
    bo.active = true;
    await w.done("ann", forwardTask, { task, to: "cy", note: null });
    await limit(w, document, [TIPS]);
    assert.equal((await w.ofKind("bo", authorityUndetermined))[0]?.whose, "nobody_yet", "cy sees it no more");

    await w.done("bo", putTaskAside, { task, reason: "Nobody there remembers." });
    noTask(await asked(w, "bo"));
    const { open, history } = await w.done("ann", readTask, { task });
    const last = history.at(-1);
    assert.deepEqual(
      [open, last?.did, last?.by, last?.note],
      [false, "put_aside_undecided", "bo", "Nobody there remembers."],
    );
    assert.equal((await w.done("ann", recentlyResolved, {})).resolved[0]?.undecided, true);
    assert.equal(await w.refused("ann", putTaskAside, { task, reason: "Again." }), "task_resolved");

    await w.purge(document);
    assert.equal(await w.refused("ann", readTask, { task }), "task_unknown");
    assert.deepEqual(w.keeps(FEED_PACKAGE, document), []);
    assert.deepEqual(w.keeps(FEED_PACKAGE, "Nobody there remembers."), []);
  },
});
