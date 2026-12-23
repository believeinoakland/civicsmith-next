// What following puts before members: what changed in what they follow, hold or marked, what paused, what waits for a
// copy, and what is not being read; each to whom it is addressed and to nobody else.
import assert from "node:assert/strict";
import { testify } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answerWatchQuestion,
  type FollowSubject,
  followLooks,
  follows,
  linkWatch,
  markWatched,
  stopFollow,
  takeOverFollow,
} from "../../contract.ts";
import { ANSWERED, DOCKET, docket, FILED, ORDERED } from "./pages.ts";
import {
  at,
  type CallerName,
  DAY,
  entity,
  following,
  HOUR,
  HUSH,
  linksPage,
  MINUTE,
  paged,
  policy,
  SITE,
  TIPS,
  WEEK,
  type World,
  whole,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits: FollowSubject = { of: "dataset", address: DATA, key: "number" };
const register: FollowSubject = { of: "register", address: DOCKET, about: null };
const html = (body: string) => ({ type: "text/html", body });
const csv = (body: string) => ({ type: "text/csv", body: `number,kind\n${body}` });

/** What a member is told of one kind: each item's summary, with its values and to whom it goes. */
const told = async (w: World, who: CallerName, kind: string) =>
  (await w.items(who))
    .filter((one) => String(one.kind.name) === kind)
    .map(({ summary, addressed, subject, basis, door, options }) => ({
      code: summary.code,
      values: summary.values,
      addressed,
      subject: subject.id,
      rests: basis.rests.length,
      how: basis.derivation,
      door: Array.isArray(door) ? door.map(({ op }) => String(op.name)) : door,
      options: options.map(({ op }) => String(op.name)),
    }));
/** The follow of sam's hidden project at an address. */
const followAt = async (w: World, address: string): Promise<string> =>
  (await w.done("sam", follows, { which: "all", of: null, project: null, about: null, ...paged })).items.find(
    ({ subject }) => "address" in subject && subject.address === address,
  )?.follow ?? "";
const codes = async (w: World, who: CallerName, kind: string) => (await told(w, who, kind)).map(({ code }) => code);

export const Cases = casesObject({
  // canon:dnexe7 — The member follows the court's register
  // canon:k96jgc — Following watches and captures, and never says what a change means
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  "a register's change is told to its project or, of none, to the member behind it, and a dataset's never is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DOCKET, html(docket([FILED, ANSWERED])));
    w.pages.set(DATA, csv("1,roof\n"));
    const { follow } = await following(w, "ann", register, { project: TIPS });
    await following(w, "ann", permits, { project: TIPS });
    const own = (await following(w, "cy", register)).follow;
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual(await told(w, "ann", "follow_changed"), []);
    w.pages.set(DOCKET, html(docket([FILED, ANSWERED, ORDERED])));
    w.pages.set(DATA, csv("1,deck\n"));
    await w.pass(DAY + HOUR);
    const [item, ...others] = await told(w, "bo", "follow_changed");
    assert.equal(others.length, 0);
    assert.deepEqual(
      [item?.code, item?.values, item?.subject, item?.rests],
      ["rows_changed", { address: DOCKET, added: 1, removed: 0, changed: 0, undetermined: 0 }, follow, 3],
    );
    assert.equal(item?.how?.shown, true);
    assert.deepEqual(
      (await told(w, "cy", "follow_changed")).map(({ subject }) => subject),
      [own],
    );
    w.pages.set(DATA, { status: 410 });
    await w.pass(3 * DAY);
    assert.deepEqual(await codes(w, "ann", "follow_changed"), ["rows_changed", "removed"]);
    const gone = (await told(w, "ann", "follow_changed")).at(-1);
    assert.ok(gone?.how?.shown === true && gone.how.how.code === "by_two_looks", JSON.stringify(gone?.how));
  },

  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  // canon:m3nb22 — A count is a disclosure
  "a portal that lists what the reader holds no copy of tells how many, and nothing of what they hold": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const list = `${SITE}/p/list`;
    const page = (...names: readonly string[]) =>
      html(linksPage(...names.map((name) => [`${SITE}/p/${name}`, name] as const)));
    w.pages.set(list, page("a.txt"));
    const portal: FollowSubject = { of: "policy_portal", listings: [list], under: [`${SITE}/p/`] };
    const { follow } = await following(w, "ann", portal, { project: TIPS });
    await w.wake();
    await w.pass(HOUR);
    await w.fetched("ann", `${SITE}/p/b.txt`, "The parking policy.");
    w.pages.set(list, page("a.txt", "b.txt", "c.txt"));
    await w.pass(DAY + HOUR);
    const items = await told(w, "ann", "follow_changed");
    // Its first reading listed the first, and its second two more, one of which the reader holds.
    assert.deepEqual(
      items.map(({ code, values, subject }) => [code, values, subject]),
      [
        ["newly_listed", { count: 1 }, follow],
        ["newly_listed", { count: 1 }, follow],
      ],
    );
  },

  // canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
  "a policy whose published copy reads otherwise is told to all who see it": async (state, env) => {
    const w = await world(state, env);
    const address = `${SITE}/ai.txt`;
    const document = await w.fetched("ann", address, "A purchase over $50,000 needs three written quotes.\n");
    const norm = await policy(w, document);
    await w.wake();
    await w.pass(WEEK + 2 * DAY);
    w.pages.set(address, { type: "text/plain", body: "A purchase over $75,000 needs five written quotes.\n" });
    await w.pass(WEEK);
    for (const who of ["ann", "cy", "sam"] as const) {
      const [item, ...others] = await told(w, who, "policy_changed");
      assert.deepEqual(
        [item?.code, item?.subject, item?.rests, others.length],
        ["policy_reads_otherwise", norm.id, 3, 0],
      );
    }
  },

  // canon:yjtmcf — Watch mark
  // canon:25nyjs — A watch mark is read back only to the member who set it
  // canon:yhdy2t — One check across many instances is one item with many instances
  "a marked thing that changed is one item a day, told to its member alone and to nobody twice": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", DATA, "number,kind\n1,roof\n", "text/csv");
    const body = await entity(w, "body", "The Council");
    w.here.things.set("THING-1", { title: "A question", changes: [] });
    w.pages.set(DOCKET, html(docket([FILED])));
    const docketFollow = (await following(w, "bo", register)).follow;
    await w.wake();
    await w.pass(HOUR);
    const mark = async (who: CallerName, kind: string, of: string) =>
      await w.done(who, markWatched, { item: { kind, id: of }, on: true });
    await mark("ann", "document", document);
    await mark("ann", "entity", body);
    await mark("ann", "thing", "THING-1");
    await mark("ann", "follow", docketFollow);
    await mark("bo", "follow", docketFollow);
    await w.pass(MINUTE);
    assert.deepEqual(await told(w, "ann", "marked_changed"), []);
    const change = at(w.clock.now());
    w.here.things
      .get("THING-1")
      ?.changes.push({ at: change, what: "state_moved" }, { at: change, what: "words_changed" });
    await w.pass(MINUTE);
    await w.fetched("ann", DATA, "number,kind\n1,deck\n", "text/csv");
    w.pages.set(DOCKET, html(docket([FILED, ANSWERED])));
    await w.pass(DAY + HOUR);
    const items = await told(w, "ann", "marked_changed");
    assert.deepEqual(
      items.map(({ subject, code }) => [subject, code]).sort(),
      [
        [docketFollow, "follow_changed"],
        ["THING-1", "marked_changed"],
        [document, "newer_copy"],
      ].sort(),
    );
    assert.ok(items.every(({ addressed }) => JSON.stringify(addressed).includes("ann")));
    assert.deepEqual(await told(w, "bo", "marked_changed"), [], "bo is told of it by the follow's own item");
    assert.deepEqual(await codes(w, "bo", "follow_changed"), ["rows_changed"]);
    assert.deepEqual(await told(w, "ada", "marked_changed"), []);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a follow whose member left is a To-do for its project's owners, and leaves as another takes it over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("1,roof\n"));
    const { follow } = await following(w, "bo", permits, { project: TIPS });
    assert.deepEqual(await told(w, "ann", "follow_paused"), []);
    w.here.left.add("bo");
    const [item] = await told(w, "ann", "follow_paused");
    assert.deepEqual(
      [item?.code, item?.subject, item?.addressed],
      ["follow", follow, [{ to: "owners", project: TIPS }]],
    );
    assert.deepEqual(await told(w, "cy", "follow_paused"), []);
    await w.done("ann", takeOverFollow, { followed: follow });
    assert.deepEqual(await told(w, "ann", "follow_paused"), []);
    await policy(w, await w.fetched("cy", `${SITE}/ai.txt`, "Three quotes are needed."), {}, "cy");
    await w.wake();
    await w.pass(DAY + HOUR);
    w.here.left.add("cy");
    assert.deepEqual(await codes(w, "ann", "follow_paused"), ["policy_watch"]);
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "a watch whose plan ended asks its member once, one item for all its links that are due": async (state, env) => {
    const w = await world(state, env);
    const { follow } = await following(w, "ann", permits);
    const link = async (plan: string) => {
      w.here.plans.set(plan, { project: TIPS, matters: [], closed: null, met: () => null });
      const watch = { of: "follow", id: follow } as const;
      return (await w.done("ann", linkWatch, { plan, matters: null, watch })).link.link;
    };
    const first = await link("PLAN-1");
    await link("PLAN-2");
    assert.deepEqual(await told(w, "ann", "keep_or_stop"), []);
    for (const plan of w.here.plans.values()) plan.closed = at(w.clock.now());
    const [item, ...others] = await told(w, "ann", "keep_or_stop");
    assert.deepEqual([item?.code, item?.values, item?.rests, others.length], ["plan_closed", { plans: 2 }, 2, 0]);
    assert.deepEqual(await told(w, "bo", "keep_or_stop"), []);
    await w.done("ann", answerWatchQuestion, { link: first, answer: "stop" });
    assert.deepEqual(await told(w, "ann", "keep_or_stop"), []);
  },

  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a copy that is due is told to its member alone, and what cannot be read says why": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(DATA, "down");
    const { follow } = await following(w, "ann", permits, { project: TIPS });
    const paid: FollowSubject = { of: "dataset", address: `${SITE}/paid.csv`, key: "number" };
    const fee = (await following(w, "ann", paid, { project: TIPS, settings: { access: "fee" } })).follow;
    const [due] = await told(w, "ann", "copy_due");
    assert.deepEqual([due?.code, due?.subject], ["copy_due", fee]);
    assert.deepEqual(await told(w, "bo", "copy_due"), []);
    await w.wake();
    await w.pass(2 * DAY);
    const [unread, ...others] = await told(w, "bo", "follow_unread");
    assert.deepEqual([unread?.code, unread?.subject, others.length], ["unreachable", follow, 0]);
    w.pages.set(DATA, { to: "https://elsewhere.example.org/x.csv" });
    await w.pass(2 * DAY);
    assert.deepEqual(await codes(w, "bo", "follow_unread"), ["leads_elsewhere"]);
    w.pages.set(DATA, { status: 403 });
    await w.pass(DAY);
    assert.deepEqual(await codes(w, "bo", "follow_unread"), ["refused"]);
    w.pages.set(DATA, { type: "text/csv", body: "number\n", states: 900_000_000 });
    await w.pass(DAY);
    assert.deepEqual(await codes(w, "bo", "follow_unread"), ["not_taken"]);
    w.pages.set(DATA, csv("1,roof\n"));
    await w.pass(2 * DAY);
    assert.deepEqual(await codes(w, "bo", "follow_unread"), []);
    // As though the system had not run since.
    w.clock.advance(3 * DAY);
    assert.deepEqual(await codes(w, "bo", "follow_unread"), ["overdue"]);
    await w.done("ann", stopFollow, { follow, reason: null });
  },

  // canon:yjtmcf — Watch mark
  // canon:m3nb22 — A count is a disclosure
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  "what a marked document's source did is told as it was found, whoever's follow found it and naming none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, other] = [`${SITE}/one.csv`, `${SITE}/other.csv`];
    const marked: string[] = [];
    for (const [n, address] of [DATA, one, other].entries()) {
      const document = await w.fetched("ann", address, `number,kind\n${n},roof\n`, "text/csv");
      marked.push(document);
      await w.done("ann", markWatched, { item: { kind: "document", id: document }, on: true });
      await following(w, "sam", { ...permits, address } as FollowSubject, { project: HUSH });
    }
    const [first, second, third] = marked;
    const seen = async () =>
      (await told(w, "ann", "marked_changed")).map(({ subject, code, values, how }) => [
        subject,
        code,
        how?.shown === true ? how.how.code : how?.why,
        Object.keys(values)
          .filter((name) => !["day", "changes"].includes(name))
          .join(),
      ]);
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual(await seen(), []);
    // Another version is served to a follow that ann may not see; what it found is told her like any newer copy.
    w.pages.set(DATA, csv("1,deck\n"));
    w.pages.set(one, csv("1,shed\n"));
    await w.pass(DAY);
    const [newer] = (await w.done("sam", followLooks, { followed: await followAt(w, one), reading: null, ...paged }))
      .items;
    await w.limit("sam", newer?.document ?? "", [HUSH]);
    assert.deepEqual(
      (await seen()).sort(),
      [
        [first, "newer_copy", "by_comparison", "newer_copy"],
        // The newer copy is not hers to see, and only that the source changed is told.
        [second, "source_changed", "by_comparison", "source_changed"],
      ].sort(),
    );
    w.pages.set(other, { status: 404 });
    await w.pass(2 * DAY);
    assert.deepEqual(
      (await seen()).filter(([subject]) => subject === third),
      [[third, "source_gone", "by_two_looks", "source_gone"]],
    );
    const last = await w.fetched("ann", other, "number,kind\n1,pier\n", "text/csv");
    assert.notEqual(last, third);
    const both = (await seen()).filter(([subject]) => subject === third);
    assert.deepEqual(both, [[third, "marked_changed", "found_in_several_ways", "newer_copy,source_gone"]]);
  },

  // canon:yjtmcf — Watch mark
  "a marked person or body is told of as a document names it, and a marked thing as its owner says": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const board = await entity(w, "body", "The Port Board");
    w.here.things.set("THING-1", { title: "A plan", changes: [] });
    await w.done("ann", markWatched, { item: { kind: "entity", id: board }, on: true });
    await w.done("ann", markWatched, { item: { kind: "thing", id: "THING-1" }, on: true });
    await w.pass(MINUTE);
    const document = await w.read("The Port Board met on Tuesday.");
    const passage = whole(document);
    const reference = { passage, text: "The Port Board", key: null, name: null };
    await w.done("ann", testify, { document, reference, entity: board, basis: "It is the only board of that name." });
    w.here.things.get("THING-1")?.changes.push({ at: at(w.clock.now()), what: "parts_changed" });
    const items = await told(w, "ann", "marked_changed");
    assert.deepEqual(
      items.map(({ subject, code, how, rests }) => [subject, code, how?.shown === true && how.how.code, rests]),
      [
        ["THING-1", "parts_changed", "by_the_record", 1],
        [board, "named_in", "by_the_record", 2],
      ],
    );
  },
});
