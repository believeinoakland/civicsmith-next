import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { cascade, type RecordHold } from "@civicsmith/kernel-record";
import { type PackageStore, transact } from "@civicsmith/kernel-store";
import { concludeQuestion } from "@civicsmith/slice-citing";
import { readCandidate, type SideAsked } from "@civicsmith/slice-contradiction";
import { sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { drawingsOf, readQuestion } from "@civicsmith/slice-question-reading";
import { REEVALUATION_PACKAGE } from "@civicsmith/slice-reevaluation";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import {
  conclude,
  drawOn,
  findingsUnderLens,
  lookedAgain,
  PROJECT_STANCES_PACKAGE,
  projectChangedAfter,
  projectStancesRebuild,
  readStance,
  setStance,
  stanceFlags,
  standOn,
  withdrawConclusion,
} from "../../contract.ts";
import {
  asideForAll,
  CLAIM,
  concludedOn,
  concluding,
  expungeVersion,
  last,
  on,
  PAGE,
  question,
  resting,
  restingOnLimited,
} from "./support.ts";
import { aboveOf, joiningOf, stancesOf, world } from "./world.ts";

const reason = "We read it again.";
/** What `slice/inquiry` was told the project makes of a question. */
const drawing = async (w: World, its: string) => {
  const { items } = await w.done("ann", drawingsOf, { question: its, after: null, limit: 10 });
  return items.find(({ project }) => project === TIPS)?.drawing ?? null;
};
const items = (w: World, who = "ann") => w.items(who, PROJECT_STANCES_PACKAGE);

export const Cases = casesObject({
  // canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:psnfrw — Work product
  "after each act the question, the lens and whoever takes part are told how the stance stands": async (state, env) => {
    const w = world(state, env);
    const { question: beneath } = await question(w);
    const { question: its } = await resting(w, beneath);
    const products = findingsUnderLens(stancesOf(w));
    const told = async () => {
      await w.settle();
      const now = await drawing(w, its);
      const stands = now === null ? null : [now.stands?.version ?? null, now.concluded?.claim ?? null];
      return [stands, products.page(null, 10).products.length, (await items(w)).length];
    };
    const was = () => last(w, its);
    const claim = "The Board broke its own rules";

    await w.done("ann", drawOn, on(its));
    assert.deepEqual(await told(), [[null, null], 0, 0]);
    await w.done("ann", standOn, { ...on(its), version: "first", reason, was: await was() });
    assert.deepEqual(await told(), [["first", null], 0, 0]);
    // What moved under a version stood on is no conclusion's to look at again, until one stands on it.
    await asideForAll(w, beneath, true);
    assert.deepEqual(await told(), [["first", null], 0, 0]);
    const { stance } = await w.done("ann", conclude, concluding(its, await was()));
    assert.deepEqual(await told(), [["first", claim], 1, 1]);

    const [item] = await items(w, "bo");
    const { lookAgain } = await w.done("bo", readStance, { ...on(its), ...PAGE });
    const [cause] = lookAgain.causes;
    assert.ok(cause?.is === "finding" && item !== undefined);
    assert.deepEqual(
      [item.summary.code, item.subject.id, item.case],
      ["finding_moved", its, { kind: "project", id: TIPS }],
    );
    assert.deepEqual(item.instances, [{ kind: "cause", id: cause.cause.cause, title: null }]);
    assert.deepEqual(item.raised, { at: cause.cause.since });
    assert.deepEqual(item.addressed, [
      { to: "member", member: "ann" },
      { to: "member", member: "bo" },
    ]);
    assert.deepEqual([await items(w, "dee"), await items(w, "cy")], [[], []]);

    const note = { words: "It holds.", drafted: null };
    await w.done("bo", lookedAgain, { ...on(its), note, seen: lookAgain.stamp, was: stance.act });
    assert.deepEqual(await told(), [["first", claim], 2, 0]);
    const [first, second] = products.page(null, 10).products;
    assert.deepEqual([first?.remakes, second?.remakes, second?.member], [null, first?.id, "bo"]);
    assert.equal(products.sees(await w.as("bo"), first?.id ?? ""), true);
    await w.done("ann", withdrawConclusion, { ...on(its), reason, was: await was() });
    assert.deepEqual(await told(), [["first", null], 0, 0]);
    assert.equal(products.read(first?.id ?? ""), null);
    await w.done("ann", setStance, { ...on(its), to: "left", reason, was: await was() });
    assert.deepEqual(await told(), [null, 0, 0]);
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a page of findings goes on after what each project had, though another's came in the same instant": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const products = findingsUnderLens(stancesOf(w));
    const one = await concludedOn(w, its);
    const first = products.page(null, 10);
    assert.deepEqual(
      first.products.map(({ id }) => id),
      [one.act],
    );
    const { stance } = await w.done("ann", drawOn, on(its, DUES));
    const there = { ...concluding(its, stance.act), project: DUES };
    const { stance: elsewhere } = await w.done("ann", conclude, there);
    const next = products.page(first.next, 10);
    assert.deepEqual(
      next.products.map(({ id, since }) => [id, since]),
      [[elsewhere.act, one.conclusion?.at]],
    );
    assert.deepEqual(products.page(next.next, 10), { products: [], next: null });
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a claim expunged where it is held is told anew without it": async (state, env) => {
    const w = world(state, env);
    const { question: its, digest } = await question(w);
    await concludedOn(w, its);
    await w.settle();
    assert.equal((await drawing(w, its))?.concluded?.claim, CLAIM);
    await expungeVersion(w, its);
    await w.settle();
    const now = await drawing(w, its);
    assert.deepEqual([now?.stands, now?.concluded?.claim], [{ version: digest, digest }, null]);
    assert.deepEqual(
      (await items(w)).map(({ summary, raised }) => [summary.code, raised.at]),
      [["version_moved", null]],
    );
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:tg3dnr — A project's states
  "an item is there for whom its cause is, and of a closed project only where a published case rests on it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const { document } = await restingOnLimited(w, its);
    const { stance } = await w.done("ann", drawOn, on(its));
    await w.done("ann", conclude, concluding(its, stance.act, { version: "second", limited: true }));
    await w.settle();
    const ground = { ground: "confidential" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "She asked us." });
    await w.settle();
    // What went is a cause for ann alone. The record's flag is left out here: that it tells bo too that something moved is
    // a flaw of `slice/question-keeping`, whose notice stands.
    const whose = async (who: string) =>
      (await items(w, who)).map(({ instances }) => instances.filter(({ id }) => id !== "flagged").length);
    const found = async () => [await whose("ann"), (await whose("bo")).filter((many) => many > 0)];
    assert.deepEqual(await found(), [[1], []]);
    const { lookAgain } = await w.done("bo", readStance, { ...on(its), ...PAGE });
    assert.deepEqual([lookAgain.causes.filter(({ is }) => is !== "flagged"), lookAgain.withheld], [[], true]);

    aboveOf(w).closed.add(TIPS);
    assert.deepEqual(await whose("ann"), []);
    const words = "The minutes of the Port Board, on another matter.";
    const paper = { document: (await bring(w, words)).document, bytes: new TextEncoder().encode(words) };
    await published(w, { project: TIPS, question: its, papers: [paper] });
    assert.deepEqual(await found(), [[1], []]);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  "what one member settled is still an item for another, whom it was told under another name": async (state, env) => {
    const w = world(state, env);
    const says = { stated: { capture: null, connection: "D" }, note: "It says so of this very matter." } as const;
    const concludedIn = async (words: string, project?: typeof MINE) => {
      const { document } = await bring(w, `The minutes, on this: ${words}`);
      const its = await opened(w, words, project === undefined ? {} : { project });
      await cited(w, its, { document, place: null }, says);
      await accepted(w, its, `${words} At noon.`);
      const { seen } = await w.done("ann", readQuestion, { question: its });
      const falsifier = { stated: "Minutes that say otherwise" };
      await w.done("ann", concludeQuestion, {
        question: its,
        seen,
        version: "first",
        falsifier,
        drafted: null,
      } as never);
      return { claim: { question: its, version: "first" } } as SideAsked & { claim: { question: string } };
    };
    const wrong = await concludedIn("When was the vote?");
    const hidden = await concludedIn("When did it meet?", MINE);
    const { question: above } = await resting(w, wrong.claim.question);
    await concludedOn(w, above);
    await w.done("ann", drawOn, on(wrong.claim.question));
    await w.settle();
    const candidate = await conflict(w, wrong, hidden);
    const { a } = await w.done("ann", readCandidate, { candidate });
    const side = JSON.stringify(a.side).includes(wrong.claim.question) ? "a" : "b";
    await w.done("ann", sayOneIsWrong, { candidate, wrong: side, reason });
    await w.settle();
    assert.deepEqual([(await items(w)).length, (await items(w, "bo")).length], [1, 1]);
    const { stance, lookAgain } = await w.done("ann", readStance, { ...on(above), ...PAGE });
    const note = { words: "It holds.", drafted: null };
    await w.done("ann", lookedAgain, { ...on(above), note, seen: lookAgain.stamp, was: stance.act });
    await w.settle();
    const { lookAgain: bos } = await w.done("bo", readStance, { ...on(above), ...PAGE });
    assert.deepEqual(
      bos.causes.map((one) => (one.is === "finding" ? one.cause.why : one.is)),
      ["found_wrong_unseen"],
    );
    assert.deepEqual([(await items(w)).length, (await items(w, "bo")).length], [0, 1]);
  },

  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a cascade set off in the team's record flags each stance that cites its source": async (state, env) => {
    const w = world(state, env);
    const { question: its } = await question(w);
    const other = (await opened(w, "What did the dredging cost?")) as string;
    await concludedOn(w, its);
    const { stance } = await w.done("ann", drawOn, on(other));
    await w.settle();
    const { store, record } = w.holds(REEVALUATION_PACKAGE);
    const ctx = await w.as("ann");
    await w.pass(SECOND);
    for (const source of [its, other])
      transact(
        store as unknown as PackageStore,
        { producedBy: { component: REEVALUATION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller },
        (tx) => {
          value(cascade(record() as RecordHold, tx, ctx, { cause: "source_status", source } as never));
          return { ok: true, value: true } as const;
        },
      );
    await w.settle();
    const { flags } = stanceFlags(joiningOf(w), ctx, TIPS, null, 10);
    assert.deepEqual(
      flags.map(({ on, moved }) => [on, moved.map(({ source }) => source)]),
      [[stance.stance, [other]]],
    );
    assert.deepEqual(
      (await items(w)).map(({ subject, summary }) => [subject.id, summary.code]),
      [[its, "flagged"]],
    );
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back has every act in its place, and tells every drawing anew": async (state, env) => {
    const w = world(state, env);
    const { question: beneath } = await question(w);
    const { question: its } = await resting(w, beneath);
    await w.settle();
    await w.pass(SECOND);
    await concludedOn(w, its);
    await w.done("ann", drawOn, on(beneath));
    await asideForAll(w, beneath, true);
    await w.settle();
    const stances = stancesOf(w);
    const feed = () => projectChangedAfter(stances, TIPS, null, 100);
    const [before, had] = [feed(), await items(w)];
    assert.equal(had.length, 1);
    const { tables, rebuild } = projectStancesRebuild(stances);
    // From the start twice over, as after a stop, it comes to the same.
    for (const _ of [1, 2]) {
      let after: string | null = null;
      do after = rebuild(after);
      while (after !== null);
    }
    assert.equal(tables.length, 1);
    assert.deepEqual(feed(), before);
    assert.deepEqual(
      before.changes.map(({ did }) => did),
      ["drawn_on", "concluded", "drawn_on"],
    );
    await w.settle();
    assert.deepEqual(await items(w), had);
    assert.equal((await drawing(w, its))?.stands?.version, "first");
    const { seen } = await w.done("ann", readQuestion, { question: its });
    assert.equal(await w.refused("ann", setQuestionAside, { question: its, seen, reason, to: "deferred" }), "drawn_on");
    const { stance } = await w.done("ann", withdrawConclusion, { ...on(its), reason, was: await last(w, its) });
    const [next] = projectChangedAfter(stances, TIPS, before.next, 10).changes;
    assert.deepEqual([next?.did, next?.question, stance.state], ["withdrawn", its, "open"]);
  },
});
