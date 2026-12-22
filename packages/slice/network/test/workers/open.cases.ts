// What is opened when a project publishes: only the lines its text names, checked as a stranger checks them.
import assert from "node:assert/strict";
import { fire } from "@civicsmith/kernel-scheduler";
import { parseStoreName, purge, registerHoldCheck } from "@civicsmith/kernel-store";
import { checkOpening, OPENING_LINES, type Opening, readOpening } from "@civicsmith/slice-seal-format";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armWeeklySeal,
  NETWORK_PACKAGE,
  NETWORK_READINGS,
  OPENINGS_PAGE_BYTES,
  type OpeningMade,
  type OpeningPosition,
  openingsAfter,
} from "../../contract.ts";
import { publish, seal } from "./editions.ts";
import {
  create,
  DAY,
  DREDGING,
  dropDerived,
  HIDDEN,
  health,
  iso,
  LEASE,
  mondayAfter,
  recordsSealed,
  revise,
  run,
  value,
  WEEK,
  type World,
  weeksOf,
  world,
} from "./support.ts";

/** Every opening made, read and checked as a stranger would. */
function opened(w: World): readonly Opening[] {
  const items: OpeningMade[] = [];
  let page = openingsAfter(w.network, null, 100);
  for (; page.items.length > 0; page = openingsAfter(w.network, page.next, 100)) items.push(...page.items);
  return items.map((one) => {
    const opening = value(readOpening(one.text));
    assert.deepEqual(checkOpening(opening), []);
    assert.deepEqual([opening.case, opening.edition, opening.week], [one.case, one.edition, one.week]);
    return opening;
  });
}
const linesOf = (opening: Opening | undefined) =>
  (opening?.work ?? []).map(({ record, as }) => `${as} ${record}`).sort();
const summary = (all: readonly Opening[]) => all.map((one) => `${one.case} ${one.edition} ${one.week}`);
async function arm(w: World): Promise<void> {
  await armWeeklySeal(w.network);
  await run(w);
}

export const Cases = casesObject({
  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  "publishing opens the weeks that relate to the case, only by the lines its text names, and nothing else is told":
    async (state, env) => {
      const w = await world(state, env);
      const question = create(w, "question", { focus: LEASE, slug: "harbor-lease" });
      const named = create(w, "paper", { by: "scheduler" });
      const unnamed = create(w, "paper", { by: "scheduler", slug: "never-published" });
      const note = create(w, "note", { cites: [question.id, named.id, unnamed.id], slug: "private-thoughts" });
      const other = create(w, "note", { in: DREDGING, cites: [named.id], slug: "other-project" });
      create(w, "note", { by: "bo", in: HIDDEN, cites: [named.id], slug: "hidden-project" });
      await mondayAfter(w, 1);
      await run(w);
      assert.deepEqual(openingsAfter(w.network, null, 100), { items: [], next: null });

      w.now.at += DAY;
      const ref = await publish(w, { project: LEASE, question: question.id, papers: [named.id] });
      assert.equal(await armWeeklySeal(w.network), iso(w.now.at));
      await run(w);
      const [opening, ...more] = opened(w);
      assert.ok(opening !== undefined && more.length === 0);
      assert.deepEqual(linesOf(opening), [`cited ${named.id}`, `cited ${question.id}`, `itself ${question.id}`]);
      const { case: of, edition, team, week, part, parts, project } = opening;
      assert.deepEqual(
        { of, edition, team, week, part, parts, project: project.project },
        { of: ref.case, edition: 1, team: "harbor-watch", week: "2026-W50", part: 1, parts: 1, project: LEASE },
      );
      const text = openingsAfter(w.network, null, 1).items[0]?.text ?? "";
      for (const hidden of [note.id, other.id, unnamed.id, DREDGING, HIDDEN, "ana", "never-published"])
        assert.ok(!text.includes(hidden), `${hidden} is told`);
      const before = openingsAfter(w.network, null, 100);
      await arm(w);
      assert.deepEqual(openingsAfter(w.network, null, 100), before, "opened once, and never changed");
    },

  "the same work never has one seal twice, and every salt, place and empty branch is drawn afresh": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const paper = create(w, "paper", { by: "scheduler" });
    for (const project of [LEASE, DREDGING]) create(w, "note", { in: project, cites: [question.id, paper.id] });
    await mondayAfter(w, 1);
    await run(w);
    for (const project of [LEASE, DREDGING]) await publish(w, { project, question: question.id, papers: [paper.id] });
    await arm(w);
    const all = opened(w);
    assert.equal(all.length, 2);
    const drawn = all.flatMap((one) => [
      one.project.root,
      one.project.salt,
      ...one.work.map((line) => line.salt),
      ...one.work.map((line) => line.place.beside[0]),
      ...one.work.map((line) => `at ${line.place.at}`),
      `at ${one.project.place.at}`,
    ]);
    assert.equal(new Set(drawn).size, drawn.length);
    assert.equal(all[0]?.root, all[1]?.root, "one seal for the team's week");
  },

  "weeks up to the one the case is published in open, that one once it is sealed, and none after": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const paper = create(w, "paper", { by: "scheduler" });
    let note = create(w, "note", { cites: [paper.id] });
    await mondayAfter(w, 1);
    await run(w);
    create(w, "note", { by: "ana" });
    await mondayAfter(w, 2);
    await run(w);
    note = revise(w, note, { cites: [paper.id] });
    const ref = await publish(w, { project: LEASE, question: question.id, papers: [paper.id] });
    const told = await armWeeklySeal(w.network);
    assert.ok(told !== null && Date.parse(told) <= w.now.at);
    const { next, held } = await run(w);
    assert.deepEqual(held, []);
    assert.equal(next, "2026-12-28T00:00:00.000Z", "the edition waits for its own week's end and nothing sooner");
    assert.deepEqual(summary(opened(w)), [`${ref.case} 1 2026-W50`], "a week with no line it names is not opened");
    // Work done after publishing, in the same week, opens too; a refusal of the timestamp holds it back.
    w.now.answering = "refused";
    await mondayAfter(w, 3);
    await run(w);
    assert.equal(opened(w).length, 1);
    w.now.answering = "good";
    w.now.at += DAY;
    await run(w);
    assert.deepEqual(summary(opened(w)), [`${ref.case} 1 2026-W50`, `${ref.case} 1 2026-W52`]);
    revise(w, note, { cites: [paper.id] });
    await mondayAfter(w, 4);
    await run(w);
    assert.equal(opened(w).length, 2);
    // A later edition is opened for by itself, though an earlier one opened the same lines.
    const again = await publish(w, { project: LEASE, question: question.id, papers: [paper.id] }, ref.case);
    assert.equal(again.edition, 2);
    await arm(w);
    assert.deepEqual(
      summary(opened(w)).slice(2),
      ["2026-W50", "2026-W52", "2026-W53"].map((week) => `${ref.case} 2 ${week}`),
    );
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a line stays closed where an order withholds every naming of its record": async (state, env) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const [unnamed, shown] = [create(w, "paper", { by: "scheduler" }), create(w, "paper", { by: "scheduler" })];
    create(w, "note", { cites: [unnamed.id, shown.id] });
    const about = { project: LEASE, question: question.id, papers: [unnamed.id, shown.id] };
    const field = (at: string) => ({ part: "field", edition: 1, at }) as const;
    const partly = await publish(w, about);
    const whole = await publish(w, { ...about, papers: [shown.id] });
    await seal(w, partly.case, [field("materials[0]"), field("chain[0].legs[0]")]);
    await seal(w, whole.case, [{ part: "edition" }]);
    await mondayAfter(w, 1);
    await run(w);
    assert.deepEqual(summary(opened(w)), [`${partly.case} 1 2026-W50`]);
    assert.deepEqual(opened(w).map(linesOf), [[`cited ${shown.id}`]]);
  },

  "a week with more lines than an opening holds has several, together whole, in one shape however much is sealed":
    async (state, env) => {
      const w = await world(state, env);
      const question = create(w, "question", { by: "scheduler" });
      const papers = Array.from({ length: OPENING_LINES + 20 }, () => create(w, "paper", { by: "scheduler" }).id);
      create(w, "note", { cites: papers });
      await mondayAfter(w, 1);
      await run(w);
      await publish(w, { project: LEASE, question: question.id, papers });
      await arm(w);
      const openings = opened(w);
      assert.deepEqual(
        openings.map(({ part, parts, work }) => [part, parts, work.length]),
        [
          [1, 2, OPENING_LINES],
          [2, 2, 20],
        ],
      );
      assert.deepEqual(openings.flatMap(linesOf).sort(), papers.map((one) => `cited ${one}`).sort());

      // A position goes on from where a page ended, and the last is given back.
      const first = openingsAfter(w.network, null, 1);
      const second = openingsAfter(w.network, first.next, 5);
      assert.deepEqual([first.items.length, second.items.length], [1, 1]);
      assert.deepEqual(openingsAfter(w.network, second.next, 5), { items: [], next: second.next });
      for (const limit of [0, -1, 1.5, Number.NaN]) {
        assert.deepEqual(openingsAfter(w.network, first.next, limit), { items: [], next: first.next });
      }
      assert.throws(() => openingsAfter(w.network, "first" as OpeningPosition, 1), TypeError);
    },

  "fewer lines go in each opening where a long name would take them past its bytes": async (state, env) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const papers = Array.from({ length: 60 }, () => create(w, "paper", { by: "scheduler" }).id);
    create(w, "note", { cites: papers });
    w.now.answering = { service: `http://${"é".repeat(220_000)}.example` };
    await mondayAfter(w, 1);
    await run(w);
    await publish(w, { project: LEASE, question: question.id, papers });
    await arm(w);
    assert.deepEqual(
      opened(w).map(({ part, parts, work }) => [part, parts, work.length]),
      [
        [1, 3, 25],
        [2, 3, 25],
        [3, 3, 10],
      ],
    );
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "a page holds no more text than it may, and every opening is reached": async (state, env) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const papers = Array.from({ length: OPENING_LINES }, () => create(w, "paper", { by: "scheduler" }).id);
    let note = create(w, "note", { cites: papers });
    await mondayAfter(w, 1);
    for (let week = 2; week < 10; week++) {
      note = revise(w, note, { cites: papers });
      await mondayAfter(w, week);
    }
    await run(w);
    await publish(w, { project: LEASE, question: question.id, papers });
    await arm(w);
    const sizes: number[] = [];
    let after: OpeningPosition | null = null;
    for (;;) {
      const page = openingsAfter(w.network, after, 1_000);
      if (page.items.length === 0) break;
      assert.ok(page.items.reduce((sum, { text }) => sum + text.length, 0) <= OPENINGS_PAGE_BYTES);
      sizes.push(page.items.length);
      after = page.next;
    }
    assert.ok(sizes.length > 1);
    assert.equal(
      sizes.reduce((sum, one) => sum + one, 0),
      w.now.asked.length,
    );
  },

  // canon:0c6kn6 — Purge
  "a purged record is never opened, and no purge clears what was": async (state, env) => {
    const w = await world(state, env);
    value(registerHoldCheck(w.store, async () => false));
    const question = create(w, "question", { by: "scheduler" });
    const [gone, kept] = [create(w, "paper", { by: "scheduler" }), create(w, "paper", { by: "scheduler" })];
    create(w, "note", { cites: [gone.id, kept.id] });
    await mondayAfter(w, 1);
    await run(w);
    const name = value(parseStoreName(w.storeName));
    value(await purge(w.store, name, { form: "bundle", bundle: gone.id }));
    await publish(w, { project: LEASE, question: question.id, papers: [gone.id, kept.id] });
    await arm(w);
    const before = openingsAfter(w.network, null, 100);
    assert.deepEqual(opened(w).map(linesOf), [[`cited ${kept.id}`]], "the rest of the tree is still checked");
    value(await purge(w.store, name, { form: "bundle", bundle: kept.id }));
    value(await purge(w.store, name, { form: "whole" }));
    assert.deepEqual(openingsAfter(w.network, null, 100), before);
  },

  // canon:0c6kn6 — Purge
  "a record purged before the weeks it was cited in are read has a line in none of them": async (state, env) => {
    const w = await world(state, env);
    value(registerHoldCheck(w.store, async () => false));
    const question = create(w, "question", { by: "scheduler" });
    const kept = create(w, "paper", { by: "scheduler" });
    const [paper, older, asked] = [
      create(w, "paper", { by: "scheduler" }),
      create(w, "note", { by: "scheduler" }),
      create(w, "question", { by: "scheduler" }),
    ];
    const gone = [paper, older, asked];
    // The purge of the question is told of in a feed read after the one that tells of this.
    create(w, "paper", { focus: LEASE, cites: [asked.id] });
    const cites = [kept.id, paper.id, older.id];
    const note = create(w, "note", { cites });
    w.now.at += WEEK;
    revise(w, note, { cites });
    const name = value(parseStoreName(w.storeName));
    for (const { id: bundle } of gone) value(await purge(w.store, name, { form: "bundle", bundle }));
    await mondayAfter(w, 2);
    await run(w);
    const sealed = recordsSealed(w);
    for (const one of gone) assert.ok(!sealed.includes(one.id), one.kind);
    assert.deepEqual(weeksOf(w, kept.id), ["2026-W50", "2026-W51"]);
    await publish(w, { project: LEASE, question: question.id, papers: [kept.id, paper.id] });
    await arm(w);
    assert.deepEqual(opened(w).map(linesOf), [[`cited ${kept.id}`], [`cited ${kept.id}`]]);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "an asking that fails leaves the sealing and the openings working, and is tried again later each time": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const paper = create(w, "paper", { by: "scheduler" });
    const note = create(w, "note", { cites: [paper.id] });
    await mondayAfter(w, 1);
    await run(w);
    revise(w, note, { cites: [paper.id] });
    await mondayAfter(w, 2);
    const ref = await publish(w, { project: LEASE, question: question.id, papers: [paper.id] });
    w.now.answering = { throws: true };
    for (const wait of [60_000, 120_000]) {
      const { threw, held, next } = await fire(w.scheduler);
      assert.deepEqual([threw, held], [["weekly-seal"], []]);
      assert.equal(next, iso(w.now.at + wait));
      assert.deepEqual(summary(opened(w)), [`${ref.case} 1 2026-W50`]);
      assert.deepEqual(health(w), { unsealed: null, untimestamped: { week: "2026-W51", why: null }, leftOut: null });
      w.now.at += wait;
    }
    w.now.answering = "good";
    await run(w);
    assert.equal(health(w).untimestamped, null);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "an opening that fails leaves the sealing and the asking working, and is tried again later each time": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const paper = create(w, "paper", { by: "scheduler" });
    const note = create(w, "note", { cites: [paper.id] });
    // No line fits an opening beside this name.
    w.now.answering = { service: `http://${"é".repeat(300_000)}.example` };
    await mondayAfter(w, 1);
    await run(w);
    w.now.answering = "good";
    revise(w, note, { cites: [paper.id] });
    await mondayAfter(w, 2);
    await publish(w, { project: LEASE, question: question.id, papers: [paper.id] });
    for (const wait of [60_000, 120_000]) {
      const { threw, held, next } = await fire(w.scheduler);
      assert.deepEqual([threw, held], [["weekly-seal"], []]);
      assert.equal(next, iso(w.now.at + wait));
      assert.deepEqual(health(w), { unsealed: null, untimestamped: null, leftOut: null });
      assert.deepEqual(weeksOf(w, paper.id), ["2026-W50", "2026-W51"]);
      w.now.at += wait;
    }
    assert.deepEqual(opened(w), []);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy made from an export seals and opens nothing a second time, and can still open what it was given": async (
    state,
    env,
  ) => {
    let w = await world(state, env);
    const question = create(w, "question", { by: "scheduler" });
    const paper = create(w, "paper", { by: "scheduler" });
    const note = create(w, "note", { cites: [paper.id] });
    const about = { project: LEASE, question: question.id, papers: [paper.id] };
    await mondayAfter(w, 1);
    await run(w);
    const ref = await publish(w, about);
    await arm(w);
    const before = openingsAfter(w.network, null, 100);
    assert.equal(before.items.length, 1);

    // The copy has every row that travels: none of a table that can be made again from others.
    const travelling = Object.keys(NETWORK_READINGS.tables);
    for (const { name, derivedFrom } of NETWORK_PACKAGE.tables)
      assert.equal(travelling.includes(name), derivedFrom.length === 0, name);
    dropDerived(w);
    w = await world(state, env, w);
    await arm(w);
    assert.equal(w.now.asked.length, 1, "no week is sealed again");
    assert.deepEqual(openingsAfter(w.network, null, 100), before);
    revise(w, note, { cites: [paper.id] });
    await publish(w, about, ref.case);
    await mondayAfter(w, 2);
    await run(w);
    assert.deepEqual(summary(opened(w)), [
      `${ref.case} 1 2026-W50`,
      `${ref.case} 1 2026-W51`,
      `${ref.case} 2 2026-W50`,
      `${ref.case} 2 2026-W51`,
    ]);
  },
});
