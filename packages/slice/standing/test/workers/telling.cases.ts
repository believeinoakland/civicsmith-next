// What a question's member is told in their queue and in what turned up, and how much of it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type StandingNews, standingNews, startStanding, stopStanding } from "../../contract.ts";
import { asks, findIn, idsIn, newsOf, now, searchFor } from "./asks.ts";
import { DAY, DUES, TIPS, world } from "./support.ts";

const team = searchFor("marina", { lanes: ["team"] });

export const Cases = casesObject({
  // canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
  "something turned up is one item for each news, to its member alone, under the project it is over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const over = { kind: "project", item: DUES } as const;
    const { question } = await asks(w, { ask: team, over });
    for (const title of ["The marina", "The marina fee", "The marina gate"]) await w.note({ title });
    const theirs = await w.note({ title: "The marina", project: DUES });
    await w.pass(DAY);
    const [item, ...others] = await w.items("ann");
    assert.ok(item !== undefined && others.length === 0);
    const [news] = await newsOf(w);
    assert.equal(item.id, `standing-1:${news?.news}`);
    assert.deepEqual([item.kind.class, item.kind.setAside, item.kind.machineWork], ["noticed", false, false]);
    assert.deepEqual(item.subject, { kind: "standing_question", id: question, title: "Did the marina fee change?" });
    assert.deepEqual(item.case, { kind: "project", id: DUES });
    assert.deepEqual(item.summary, { code: "turned_up", values: { things: 4 } });
    assert.deepEqual(item.addressed, [{ to: "member", member: "ann" }]);
    assert.deepEqual(item.raised, { at: news?.at });
    // Out of the project, its member is told of what they still see, and not that there is a project.
    w.here.projects.set("ann", [TIPS]);
    const [left] = await w.items("ann");
    assert.deepEqual([left?.case, left?.summary.values], [null, { things: 3 }]);
    assert.ok(!idsIn((await newsOf(w))[0] as StandingNews).includes(String(theirs)));
  },

  // canon:m3nb22 — A count is a disclosure
  "news of which its member may see nothing any more is in no answer and no count": async (state, env) => {
    const w = await world(state, env);
    await asks(w, { ask: team });
    await w.note({ title: "The marina", project: DUES });
    await w.pass(DAY);
    assert.equal((await w.items("ann")).length, 1);
    w.here.projects.set("ann", [TIPS]);
    assert.deepEqual([await newsOf(w), await w.items("ann")], [[], []]);
  },

  "what turned up is read a page at a time, the last first": async (state, env) => {
    const w = await world(state, env);
    const both = [await asks(w, { ask: team }), await asks(w, { ask: searchFor("marina") })];
    for (let n = 0; n < 3; n++) {
      await w.note({ title: `The marina ${n}` });
      await w.pass(DAY);
    }
    const all = await newsOf(w);
    assert.equal(all.length, 6);
    assert.deepEqual(
      all.map(({ at }) => at),
      all
        .map(({ at }) => at)
        .sort()
        .reverse(),
    );
    const read: StandingNews[] = [];
    let after: string | null = null;
    do {
      const page: { readonly items: readonly StandingNews[]; readonly next: string | null } = await w.done(
        "ann",
        standingNews,
        { question: null, after, limit: 4 },
      );
      read.push(...page.items);
      after = page.next;
    } while (after !== null);
    assert.deepEqual(read, all);
    assert.equal((await newsOf(w, both[0]?.question)).length, 3);
  },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "a question whose search cannot be made asks for its member, and stops asking once it can or has ended": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const within = { in: "focus", project: DUES } as const;
    const asked = await asks(w, { words: null, ask: searchFor("marina", { within }) });
    w.here.projects.set("ann", [TIPS]);
    await w.pass(DAY);
    const [item, ...others] = await w.items("ann");
    assert.ok(item !== undefined && others.length === 0);
    assert.deepEqual([item.kind.name, item.kind.class], ["standing_needs", "status"]);
    assert.deepEqual(item.summary, { code: "not_looked", values: { why: "project_unknown" } });
    assert.equal(item.subject.title, null);
    await w.pass(DAY);
    assert.deepEqual(
      (await w.items("ann")).map(({ id: same }) => same),
      [item.id],
      "the same trouble is the same item",
    );
    w.here.projects.set("ann", [TIPS, DUES]);
    await w.pass(DAY);
    assert.deepEqual(await w.items("ann"), []);
    w.here.projects.set("ann", [TIPS]);
    await w.pass(DAY);
    const [again] = await w.items("ann");
    assert.notEqual(again?.id, item.id);
    await w.done("ann", stopStanding, { question: asked.question });
    assert.deepEqual(await w.items("ann"), []);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a thing undetermined in what was asked turns up, marked": async (state, env) => {
    const w = await world(state, env);
    await asks(w, { ask: searchFor("note.priority:high", { lanes: ["team"] }) });
    await w.note({ title: "One", priority: "undetermined" });
    await w.note({ title: "Two", priority: "high" });
    await w.pass(DAY);
    const [news] = await newsOf(w);
    assert.deepEqual(news?.things.map(({ undetermined }) => undetermined).sort(), [false, true]);
  },

  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  "a look is whole only where the text of what the record holds was looked at": async (state, env) => {
    const w = await world(state, env);
    await w.read("The marina fee is $40.\n");
    await w.manyNamed(1, () => "A ledger kept on paper");
    const wholeOf = async (ask: Parameters<typeof asks>[1]) => {
      const { look } = await asks(w, ask);
      return look?.looked === true && look.whole;
    };
    assert.equal(await wholeOf({ ask: searchFor("marina") }), true, "no bytes of the ledger are held");
    const waiting = await w.bring("ann", "The marina opens.\n");
    assert.equal(await wholeOf({ ask: searchFor("marina") }), false);
    assert.equal(await wholeOf({ ask: findIn([waiting], "money") }), false);
    assert.equal(await wholeOf({ ask: searchFor("") }), false, "nothing was asked, so nothing was looked at");
  },

  "a second start is refused, naming who refused it": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(startStanding(w.standingStart), {
      ok: false,
      code: "registration_refused",
      package: "@civicsmith/intake-capture",
      packageCode: "document_forgetter_registered",
    });
    assert.equal((await now(w, await asks(w))).state.state, "running");
  },
});
