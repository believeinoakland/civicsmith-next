// How a filing stands, walked whole; what became of its entry; and what waits for an owner.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value } from "@civicsmith/world-docket";
import { OFFICE } from "@civicsmith/world-docket/cases";
import {
  type DocketPosition,
  declineFiling,
  type EntryDid,
  entryMoved,
  type FilingId,
  type FilingNow,
  type FilingSeen,
  filingFor,
  filingsOwed,
  markPressure,
  registerPlacings,
  restateFiling,
  takeBackFiling,
} from "../../contract.ts";
import { type World, world } from "./world.ts";

const DPLC = (n: number) => `DPLC-${String(n).padStart(16, "0")}` as never;
const own = { kind: "disclosure", shelf: "listed", says: "One of us worked for the Port.", captured: null } as const;
const now = async (w: World, filing: string): Promise<FilingNow> =>
  value(filingFor(w.docket, await w.as("bo"), filing));
const moved = (w: World, filing: string, did: EntryDid): string => {
  const answer = w.above((tx) => entryMoved(w.docket, tx, filing as FilingId, did));
  return answer.ok ? "kept" : answer.code;
};
async function goesOn(w: World, filing: string, n: number, seen?: FilingSeen): Promise<string> {
  return moved(w, filing, { placing: DPLC(n), did: "going_on", seen: seen ?? (await now(w, filing)).seen });
}
const by = { by: "bo" as never, session: "s-bo" as never };

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "a filing stands in one way at a time, and each way lets only its own acts move it": async (state, env) => {
    const w = await world(state, env);
    value(registerPlacings(w.docket, () => {}));
    const stays = await w.placed(own);
    const goes = await w.placed(own);
    await w.placed({ kind: "take_back", shelf: "listed", entry: goes, reason: "It is of another case." });
    const post = await w.fetched("post", w.letter());
    let made = 0;
    const file = async () => (await w.file(w.states("disclosure"), null, "bo")).filing;
    const record = (n: number) => {
      const from = { who: "other", name: `The Post, number ${n}` } as const;
      return w.states("reaction", { from, where: { on: "record_only" } });
    };
    /** Files something, and has the public docket take it under an entry. */
    const taken = (entry: number, did: "placed" | "received" | "withdrawal_listed") => async () => {
      const filing = await file();
      const placing = DPLC(1);
      assert.equal(await goesOn(w, filing, 1), "kept");
      const its = { placing, entry, ...by };
      const day = w.today();
      const said = did === "withdrawal_listed" ? { ...its, did, day } : { ...its, did };
      assert.equal(moved(w, filing, said), "kept");
      return filing;
    };
    const declined = async () => {
      const filing = await file();
      assert.equal(await acts.decline(filing), "declined");
      return filing;
    };
    const backAgain = async () => {
      const filing = await file();
      assert.equal(await acts.take_back(filing), "taken_back");
      return filing;
    };
    const going = async () => {
      const filing = await file();
      await goesOn(w, filing, 1);
      return filing;
    };
    const acts = {
      sign: (filing: string) => goesOn(w, filing, 2),
      decline: async (filing: string) => {
        const { seen, kind } = await now(w, filing);
        const because = kind === "disclosure" ? "nothing_to_disclose" : "not_listed";
        const answer = await w.ask("bo", declineFiling, { filing, seen, because, reason: "It is nothing." } as const);
        return answer.ok ? answer.value.stands.is : answer.code;
      },
      restate: async (filing: string) => {
        const { seen, states } = await now(w, filing);
        const args = { filing, seen, states: states as never, why: "It is worded anew.", copy: null };
        const answer = await w.ask("bo", restateFiling, args);
        return answer.ok ? answer.value.stands.is : answer.code;
      },
      take_back: async (filing: string) => {
        const answer = await w.ask("bo", takeBackFiling, {
          filing,
          seen: (await now(w, filing)).seen,
          reason: "It was filed wrongly.",
        });
        return answer.ok ? answer.value.stands.is : answer.code;
      },
    };
    const NOTHING = { sign: null, decline: null, restate: null, take_back: null };
    const ALL = { sign: "kept", decline: "declined", restate: "to_place", take_back: "taken_back" };
    const rows: readonly {
      readonly is: string;
      readonly make: () => Promise<string>;
      readonly owed: boolean;
      readonly may: Readonly<Record<keyof typeof acts, string | null>>;
    }[] = [
      { is: "to_place", make: file, owed: true, may: ALL },
      {
        is: "record_only",
        make: async () => (await w.file(record(++made), w.on(post), "bo")).filing,
        owed: false,
        may: { ...NOTHING, restate: "record_only", take_back: "taken_back" },
      },
      { is: "placing", make: going, owed: true, may: NOTHING },
      { is: "placed", make: taken(stays, "placed"), owed: false, may: NOTHING },
      { is: "received", make: taken(stays, "received"), owed: false, may: NOTHING },
      { is: "withdrawal_listed", make: taken(stays, "withdrawal_listed"), owed: false, may: NOTHING },
      { is: "placed", make: taken(goes, "placed"), owed: true, may: ALL },
      { is: "received", make: taken(goes, "received"), owed: true, may: ALL },
      { is: "withdrawal_listed", make: taken(goes, "withdrawal_listed"), owed: true, may: ALL },
      { is: "declined", make: declined, owed: false, may: NOTHING },
      { is: "taken_back", make: backAgain, owed: false, may: NOTHING },
    ];
    for (const { is, make, owed, may } of rows)
      for (const act of ["sign", "decline", "restate", "take_back"] as const) {
        const filing = await make();
        const before = await now(w, filing);
        assert.deepEqual([before.stands.is, before.owed], [is, owed]);
        assert.equal(await acts[act](filing), may[act] ?? "filing_settled", `${act} of one that is ${is}`);
      }
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "an entry goes on over what its signer saw, stops without a trace on how the filing stands, and is placed once":
    async (state, env) => {
      const w = await world(state, env);
      const { filing } = await w.file(w.states("disclosure"), null, "bo");
      const first = await now(w, filing);
      assert.equal(first.endedAt, null);
      // Nothing begins that nothing could stop.
      assert.throws(() => moved(w, filing, { placing: DPLC(1), did: "going_on", seen: first.seen }));
      value(registerPlacings(w.docket, () => {}));
      assert.deepEqual(
        registerPlacings(w.docket, () => {}),
        { ok: false, code: "placings_registered" },
      );
      assert.equal(await goesOn(w, filing, 1, "another" as never), "filing_moved");
      assert.equal(await goesOn(w, filing, 1), "kept");
      assert.equal(await goesOn(w, filing, 1, first.seen), "kept");
      assert.equal(moved(w, filing, { placing: DPLC(2), did: "stopped" }), "kept");
      assert.deepEqual((await now(w, filing)).stands, { is: "placing", placing: DPLC(1) });
      assert.equal(moved(w, filing, { placing: DPLC(1), did: "stopped" }), "kept");
      const again = await now(w, filing);
      assert.deepEqual(again.stands, first.stands);
      assert.equal(await goesOn(w, filing, 3, first.seen), "filing_moved");

      assert.equal(await goesOn(w, filing, 3, again.seen), "kept");
      const placed = { placing: DPLC(3), did: "placed", entry: 1, ...by } as const;
      assert.throws(() => moved(w, filing, placed));
      assert.equal((await now(w, filing)).stands.is, "placing");
      assert.equal(await w.placed(own), 1);
      assert.equal(moved(w, filing, placed), "kept");
      assert.equal(moved(w, filing, placed), "kept");
      const { stands, endedAt } = await now(w, filing);
      assert.deepEqual(stands, { is: "placed", entry: 1, takenBackBy: null });
      const { history } = await w.shown(filing);
      assert.deepEqual(
        history.map(({ did, by: who }) => [did, who]),
        [
          ["filed", "bo"],
          ["placed", "bo"],
        ],
      );
      assert.equal(endedAt, history.at(-1)?.at);
      assert.equal(moved(w, "DFIL-2026-zzzzzzzzzzzzzzzz", { placing: DPLC(1), did: "stopped" }), "filing_unknown");
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what waits for an owner is told in the order it was filed, barred or not, and nothing of what the caller can't see":
    async (state, env) => {
      const w = await world(state, env);
      value(registerPlacings(w.docket, () => {}));
      const from = { who: "other", name: "The Harbor Post" } as const;
      const letter = await w.read(w.letter());
      const post = await w.fetched("post", w.letter());
      const hidden = await w.read(w.letter());
      const owed = (await w.file(w.states("response", { origin: "A letter", namesPrivatePerson: true }), w.on(letter)))
        .filing;
      const record = w.states("reaction", { from, where: { on: "record_only" } });
      const chosen = (await w.file(record, w.on(post))).filing;
      const unseen = (await w.file(w.states("response"), w.on(hidden))).filing;
      const going = (await w.file(w.states("disclosure"), null)).filing;
      const listed = (await w.file(w.states("disclosure"), null)).filing;
      const ended = (await w.file(w.states("disclosure"), null)).filing;
      await goesOn(w, going, 1);
      const entry = await w.placed(own);
      moved(w, listed, { placing: DPLC(2), did: "placed", entry, ...by });
      const { seen } = await now(w, ended);
      await w.done("bo", takeBackFiling, { filing: ended, seen, reason: "It is of another case." });
      await w.limit(hidden, [DUES]);
      const ctx = await w.as("bo");
      const page = (after: DocketPosition | null, limit: number, who = ctx) =>
        filingsOwed(w.docket, who, w.edition.case, after, limit);
      const names = async (who = ctx) => (await page(null, 50, who)).items.map(({ filing }) => filing);
      assert.deepEqual(await names(), [owed, going]);
      assert.deepEqual(await names(await w.as("ann")), [owed, unseen, going]);

      // Chosen for the public docket later, it waits since then; and what was taken back in public, since that.
      await w.pass(DAY);
      const anew = w.states("reaction", { from });
      const args = { filing: chosen, seen: (await now(w, chosen)).seen, states: anew as never, why: "Readers ask." };
      await w.done("ann", restateFiling, { ...args, copy: null });
      await w.placed({ kind: "take_back", shelf: "listed", entry, reason: "It was of another case." });
      const { items, next } = await page(null, 50);
      assert.equal(next, null);
      const today = w.today();
      assert.deepEqual(
        items.map((one) => [one.filing, one.from, one.owed, one.since.slice(0, 10) === today]),
        [
          [owed, OFFICE, true, false],
          [chosen, "The Harbor Post", false, true],
          [going, null, true, false],
          [listed, null, true, true],
        ],
      );
      assert.deepEqual(items[0]?.bars, ["names_private_person"]);
      const one = await page(null, 1);
      assert.deepEqual(one.items, items.slice(0, 1));
      assert.deepEqual((await page(one.next, 2)).items, items.slice(1, 3));
    },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a response stands in place of its sender's own that was listed as received, and says so to who may see that one":
    async (state, env) => {
      const w = await world(state, env);
      value(registerPlacings(w.docket, () => {}));
      const letter = await w.read(w.letter());
      const first = (await w.file(w.states("response", { namesPrivatePerson: true }), w.on(letter))).filing;
      const again = await w.fetched("again", w.letter());
      const inPlace = (over: object = {}) => w.states("response", { inPlaceOf: first, ...over });
      assert.equal(await w.filing(inPlace(), w.on(again)), "nothing_replaced");
      await goesOn(w, first, 1);
      const entry = await w.placed(own);
      moved(w, first, { placing: DPLC(1), did: "received", entry, ...by });
      const from = { who: "other", name: "Kim Lee" } as const;
      assert.equal(await w.filing(inPlace({ from }), w.on(again)), "nothing_replaced");
      const { filing } = await w.file(inPlace(), w.on(again));
      const replaces = async (who: "ann" | "dee") => {
        const { states } = await w.shown(filing, who);
        return states?.kind === "response" ? states.inPlaceOf : assert.fail("it states nothing");
      };
      assert.equal(await replaces("dee"), first);

      // Whoever may not see the first is shown none, and keeps the link by stating the same.
      await w.limit(letter, [DUES]);
      assert.equal(await replaces("dee"), null);
      assert.equal(value(filingFor(w.docket, await w.as("dee"), filing)).states?.kind, "response");
      const restate = async (who: "ann" | "dee", over: object) => {
        const { seen } = await w.shown(filing, who);
        const states = w.states("response", { inPlaceOf: null, ...over }) as never;
        const answer = await w.ask(who, restateFiling, { filing, seen, states, why: "It is worded anew.", copy: null });
        return answer.ok ? answer.value.stands.is : answer.code;
      };
      assert.equal(await restate("dee", { contests: true }), "to_place");
      assert.equal(await replaces("ann"), first);
      assert.equal(await restate("ann", { inPlaceOf: filing }), "nothing_replaced");
      assert.equal(await restate("ann", { contests: false }), "to_place");
      assert.equal(await replaces("ann"), null);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a filing whose copy was purged is seen as its document is, and tells nothing said on the copy until it is stated anew":
    async (state, env) => {
      const w = await world(state, env);
      const page = await w.fetched("minutes", w.letter());
      const printed = { is: "covered" } as const;
      const { filing } = await w.file(w.states("disclosure"), w.on(page));
      const copy = await w.redacted(page, "identity", "The page, the address left out.\n");
      const restate = async (over: string | null) => {
        const { seen } = await w.shown(filing);
        const states = w.states("disclosure", { printed }) as never;
        const args = { filing, seen, states, why: "The address is covered.", copy: over };
        const answer = await w.ask("ann", restateFiling, args);
        return answer.ok ? answer.value.stands.is : `${answer.code} ${JSON.stringify(answer)}`;
      };
      assert.equal(await restate(copy), "to_place");
      await w.purged(copy);
      const left = await w.shown(filing);
      assert.deepEqual([left.states, left.removed, left.bars], [null, null, ["document_gone"]]);
      // Nor is what was purged named to anybody.
      assert.deepEqual([left.document, value(filingFor(w.docket, await w.as("ann"), filing)).document], [null, null]);
      assert.deepEqual(
        left.history.map(({ did, reason }) => [did, reason]),
        [
          ["filed", "It answers what the case says."],
          ["restated", null],
        ],
      );
      // Other words are told, since they are said on the document that is left.
      const { pressure } = await w.done("ann", markPressure, { filing, pressure: "legal", note: "They will sue." });
      assert.equal(pressure?.note, "They will sue.");
      assert.match(await restate(null), /^document_unknown .*"copy"/);
      const another = await w.redacted(page, "identity", "The page, with the address covered.\n");
      assert.equal(await restate(another), "to_place");
      assert.equal((await w.shown(filing)).states?.kind, "disclosure");
    },
});
