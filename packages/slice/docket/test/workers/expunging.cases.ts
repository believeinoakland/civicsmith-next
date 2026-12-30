// Removing for good what may not be held of a filing, what goes with it and what stays; and what the packages above read
// of what was done here.
import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value } from "@civicsmith/world-docket";
import {
  arrivalsToName,
  type DocketMoved,
  declineFiling,
  docketExpungedUnderHold,
  docketMovedAfter,
  type ExpungedPlace,
  entryMoved,
  expungeFromDocket,
  type FilingExpunged,
  fileFor,
  filingFor,
  filingsOwed,
  foreseeFiling,
  markPressure,
  mayPublish,
  pressureOf,
  readFiling,
  registerFilingExpunged,
  registerPlacings,
  restateFiling,
  takeBackFiling,
  weigh,
} from "../../contract.ts";
import { type World, world } from "./world.ts";

const DPLC = "DPLC-0000000000000001" as never;
const REASON = "It told of somebody who has no part in this.";
const unlawful = { ground: "unlawful_to_hold" } as const;
const at = (filing: string): ExpungedPlace => ({ at: "filing", filing });
type Ground = Parameters<typeof asked>[2];
const asked = (
  w: World,
  places: readonly ExpungedPlace[],
  ground: { readonly ground: string; readonly [field: string]: string } = unlawful,
  over: { readonly reason?: string; readonly who?: "ann" | "bo" | "dee" } = {},
) => w.ask(over.who ?? "ann", expungeFromDocket, { places, ground: ground as never, reason: over.reason ?? REASON });
async function expunge(
  w: World,
  places: readonly ExpungedPlace[],
  ground?: Ground,
  over?: Parameters<typeof asked>[3],
) {
  const answer = await asked(w, places, ground, over);
  return answer.ok ? "expunged" : answer.code;
}

export const Cases = casesObject({
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "every word of a filing goes and how it stood stays, and only what a statement needs may then be done": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const stopped: string[] = [];
    value(registerPlacings(w.docket, (_, filing) => void stopped.push(filing)));
    const document = await w.read(w.letter());
    const { filing } = await w.file(w.states("response", { contests: true }), w.on(document));
    const anew = async (states: object, why: string) => {
      const { seen } = await w.shown(filing);
      return w.done("ann", restateFiling, { filing, seen, states: states as never, why, copy: null });
    };
    await anew(w.states("response", { contests: true, origin: "A letter of theirs" }), "It says where it came from.");
    await w.done("ann", markPressure, { filing, pressure: "legal", note: "They will sue the clerk." });
    assert.equal(await expunge(w, [at(filing)]), "expunged");
    const left = await w.shown(filing, "dee");
    assert.deepEqual([left.states, left.removed?.ground, left.removed?.by], [null, unlawful, "ann"]);
    // What it is of stays, by which it is stated anew, and of what was said only what is no word of anybody's.
    const { received } = w.states("response");
    assert.deepEqual([left.case, left.edition], [w.edition.case, w.edition.edition]);
    assert.deepEqual(left.kept, { who: "subject", received, goes: "public", contests: true });
    assert.deepEqual(
      [left.stands, left.owed, left.bars, left.document],
      [{ is: "to_place" }, true, ["expunged"], document],
    );
    assert.deepEqual([left.pressure?.kind, left.pressure?.note], ["legal", null]);
    assert.deepEqual(
      left.history.map(({ did, reason }) => [did, reason]),
      [
        ["filed", null],
        ["restated", null],
        ["marked_pressure", null],
        ["expunged", REASON],
      ],
    );
    assert.deepEqual(stopped, [filing]);
    assert.equal(await expunge(w, [at(filing)]), "nothing_there");
    const ctx = await w.as("bo");
    const { items } = await filingsOwed(w.docket, ctx, w.edition.case, null, 10);
    assert.deepEqual([items[0]?.filing, items[0]?.from, items[0]?.bars], [filing, null, ["expunged"]]);

    // Its sender's withdrawal is still known, by the arrival it came by, and is then all that may be said of it.
    const { arrivals } = await w.done("ann", arrivalsToName, { document });
    const source = await w.gave(document, arrivals[0]?.at ?? "");
    await w.pass(1000);
    await w.withdrew(source);
    const { seen } = await w.shown(filing);
    const declining = { filing, seen, because: "expunged", reason: "Nothing is left to list." } as const;
    assert.equal(await w.refused("bo", declineFiling, declining), "must_be_listed");
    const may = async (as: "receipt" | "withdrawn") =>
      mayPublish(w.docket, ctx, value(await weigh(w.docket, ctx, { filing, as })));
    assert.equal((await may("withdrawn")).may, true);
    assert.deepEqual(await may("receipt"), { may: false, why: [{ bar: "sender_withdrew" }, { bar: "expunged" }] });

    // Stated anew it is a filing like any other; one whose sender withdrew nothing is declined as expunged alone.
    await anew(w.states("response"), "It is worded without the name.");
    assert.equal((await w.shown(filing)).states?.kind, "response");
    const { filing: other } = await w.file(w.states("statement"), w.on(await w.fetched("said", w.letter())));
    assert.equal(await expunge(w, [at(other)]), "expunged");
    const now = await w.shown(other);
    const still = { ...declining, filing: other, seen: now.seen };
    assert.equal(await w.refused("bo", declineFiling, { ...still, because: "redacted" }), "cause_not_so");
    const answer = await w.done("bo", declineFiling, still);
    assert.equal(answer.stands.is, "declined");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an expunging is refused whole for its ground, its reason, a hold or a place that holds nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("said", w.letter());
    const { filing } = await w.file(w.states("statement"), w.on(document));
    const second = await w.file(w.states("disclosure"), null);
    const confidential = { ground: "confidential" };
    const marks: ExpungedPlace = { at: "pressure", filing };
    assert.equal(await expunge(w, [at(filing), marks]), "nothing_there");
    assert.equal(await expunge(w, []), "arguments_malformed");
    assert.equal(await expunge(w, [at(filing)], { ground: "court_order", order: " " }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "no such kind", demand: "Letter 7" };
    assert.equal(await expunge(w, [at(filing)], demand), "demand_kind_unlisted");
    const reason = "https://news.example.org/story it was";
    assert.equal(await expunge(w, [at(filing)], unlawful, { reason }), "text_malformed");
    w.here.hold = true;
    assert.equal(await expunge(w, [at(filing)], confidential), "hold_in_place");
    w.here.hold = null;
    assert.equal(await expunge(w, [at(filing)], confidential), "hold_unknown");
    assert.notEqual((await w.shown(filing)).states, null);
    assert.deepEqual(docketExpungedUnderHold(w.docket, null, 10), { expunged: [], next: null });

    // The other grounds go on, and whoever keeps the holds reads that they did.
    assert.equal(await expunge(w, [at(filing)]), "expunged");
    w.here.hold = true;
    const order = { ground: "court_order", order: "Order 12" };
    assert.equal(await expunge(w, [at(second.filing)], order, { who: "bo" }), "expunged");
    const first = docketExpungedUnderHold(w.docket, null, 1);
    const rest = docketExpungedUnderHold(w.docket, first.next, 10);
    assert.deepEqual(
      [...first.expunged, ...rest.expunged].map(({ position: _, at: __, ...one }) => one),
      [
        { filing, project: TIPS, over: document, ground: "unlawful_to_hold", by: "ann", hold: "unknown" },
        { filing: second.filing, project: TIPS, over: null, ground: "court_order", by: "bo", hold: "in_place" },
      ],
    );

    // A mark's note goes alone, and no hold on another document keeps what was said on this one.
    w.here.hold = await w.fetched("minutes", w.letter());
    await w.done("ann", markPressure, { filing, pressure: "other", note: "They rang the clerk at home." });
    await w.limit(document, [DUES]);
    assert.equal(await expunge(w, [marks], confidential, { who: "dee" }), "nothing_there");
    assert.equal(await expunge(w, [marks], confidential), "expunged");
    assert.deepEqual([(await w.shown(filing)).pressure?.kind, (await w.shown(filing)).pressure?.note], ["other", null]);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "that a filing was expunged is told, and ends what is owed of it, though a purge took its newest words before":
    async (state, env) => {
      const w = await world(state, env);
      const page = await w.fetched("minutes", w.letter());
      const { filing } = await w.file(w.states("disclosure"), w.on(page));
      const copy = await w.redacted(page, "identity", "The minutes, the street left out.\n");
      const { seen } = await w.shown(filing);
      const states = w.states("disclosure") as never;
      await w.done("ann", restateFiling, { filing, seen, states, why: "The street is covered.", copy });
      await w.purged(copy);
      assert.equal(await expunge(w, [at(filing)]), "expunged");
      // A note that goes later on another ground doesn't say why the filing went.
      await w.done("ann", markPressure, { filing, pressure: "other", note: "They rang the clerk." });
      assert.equal(await expunge(w, [{ at: "pressure", filing }], { ground: "confidential" }), "expunged");
      const left = await w.shown(filing);
      assert.deepEqual([left.removed?.ground, left.removed?.by, left.owed], [unlawful, "ann", true]);
      assert.ok(left.bars.includes("expunged"));
      const declining = { filing, seen: left.seen, because: "expunged", reason: "Nothing is left to list." } as const;
      assert.equal((await w.done("bo", declineFiling, declining)).stands.is, "declined");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the entry under way and the suggestion go in the same commit, or nothing does": async (state, env) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const found = { by: "assistant" } as const;
    const foreseen = value(
      await foreseeFiling(w.docket, ann, { states: w.states("disclosure") as never, rests: null, found }),
    );
    const { filing } = value(w.above((tx) => fileFor(w.docket, tx, ann, foreseen)));
    // Nothing would take the suggestion it came from, so nothing goes.
    await assert.rejects(asked(w, [at(filing)]));
    assert.notEqual((await w.shown(filing)).states, null);

    const gone: Parameters<FilingExpunged>[1][] = [];
    let fails = true;
    value(
      registerFilingExpunged(w.docket, (_, one) => {
        gone.push(one);
        if (fails) throw new Error("the suggestion can't be taken");
      }),
    );
    assert.deepEqual(
      registerFilingExpunged(w.docket, () => {}),
      { ok: false, code: "filing_expunged_registered" },
    );
    value(
      registerPlacings(w.docket, (tx, one) => {
        value(entryMoved(w.docket, tx, one, { placing: DPLC, did: "stopped" }));
      }),
    );
    const going = value(filingFor(w.docket, ann, filing));
    value(w.above((tx) => entryMoved(w.docket, tx, filing, { placing: DPLC, did: "going_on", seen: going.seen })));
    await assert.rejects(asked(w, [at(filing)]));
    const still = await w.shown(filing);
    assert.deepEqual([still.stands.is, still.states === null], ["placing", false]);
    fails = false;
    assert.equal(await expunge(w, [at(filing)]), "expunged");
    const now = await w.shown(filing);
    assert.deepEqual([now.stands.is, now.states], ["to_place", null]);
    // What the hold's check answered goes along, by which alone what goes with it can be expunged.
    const { hold, ...went } = gone.at(-1) ?? assert.fail();
    assert.deepEqual(went, { filing, ground: unlawful, by: "ann", at: now.history.at(-1)?.at });
    assert.deepEqual({ ...hold }, { over: { form: "whole" }, stands: false });
  },

  // canon:3r4djs — How responses are found and placed after publication
  // canon:2ch1t7 — Pressure is evidence
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "what contests an edition and what is marked as pressure is read in order, wherever a page ends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("post", w.letter());
    const from = { who: "other", name: "The Harbor Post" } as const;
    const { filing } = await w.file(w.states("reaction", { from, contests: true }), w.on(document));
    const restate = async (contests: boolean) => {
      const { seen } = await w.shown(filing);
      const states = w.states("reaction", { from, contests }) as never;
      await w.done("ann", restateFiling, { filing, seen, states, why: "It is read anew.", copy: null });
    };
    await restate(true);
    await restate(false);
    await restate(true);
    await w.done("ann", markPressure, { filing, pressure: "legal", note: "It threatens to sue." });
    await w.done("bo", markPressure, { filing, pressure: null, note: "It was no threat." });
    await w.done("ann", markPressure, { filing, pressure: "discrediting", note: "It calls the clerk a liar." });
    await w.file(w.states("disclosure"), null);
    const { seen } = await w.shown(filing);
    await w.done("ann", takeBackFiling, { filing, seen, reason: "It is of another case." });
    const read: DocketMoved[] = [];
    for (let after: Parameters<typeof docketMovedAfter>[1] = null; ; ) {
      const { moved, next } = docketMovedAfter(w.docket, after, 1);
      if (moved.length === 0) {
        assert.equal(next, after);
        break;
      }
      read.push(...moved);
      after = next;
    }
    assert.deepEqual(docketMovedAfter(w.docket, null, 50).moved, read);
    assert.deepEqual(
      read.map((one) => (one.happened === "contests" ? one.stands : one.kind)),
      [true, false, true, "legal", null, "discrediting", false, null],
    );
    const { position: _, at: __, ...first } = read[0] as DocketMoved;
    assert.deepEqual(first, { ...w.edition, project: TIPS, filing, happened: "contests", stands: true });

    const marked = value(pressureOf(w.docket, await w.as("dee"), filing));
    assert.deepEqual([marked.case, marked.project], [w.edition.case, TIPS]);
    assert.deepEqual(
      marked.marks.map(({ kind, note, by }) => [kind, note, by]),
      [
        [null, "It is of another case.", "ann"],
        ["discrediting", "It calls the clerk a liar.", "ann"],
        [null, "It was no threat.", "bo"],
        ["legal", "It threatens to sue.", "ann"],
      ],
    );
    await w.limit(document, [DUES]);
    assert.equal(pressureOf(w.docket, await w.as("dee"), filing).ok, false);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a document isn't limited out of the sight of those who see a filing on it, until that is taken back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const given = { came: "given", from: "a neighbor", where: null } as const;
    const document = await w.read(w.letter(), { arrival: given });
    const from = { who: "other", name: "Kim Lee" } as const;
    const { filing } = await w.file(w.states("response", { from }), w.on(document));
    const limit = () =>
      w.refused("ann", limitToProjects, { documents: [document], projects: [TIPS], reason: "It came in confidence." });
    assert.equal(await limit(), "rests_elsewhere");
    const { seen } = await w.shown(filing);
    await w.done("ann", takeBackFiling, { filing, seen, reason: "It is of another case." });
    assert.equal(await limit(), "accepted");
    assert.equal(await w.refused("dee", readFiling, { filing }), "filing_unknown");
  },
});
