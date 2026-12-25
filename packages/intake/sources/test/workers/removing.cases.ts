// What goes: discards after their week, what an item or a detail held, a paid result's address; what stays of each; and
// who is told where something still holds the bytes.
import assert from "node:assert/strict";
import { arrivalsOf, gradeOf } from "@civicsmith/intake-capture";
import { discardItems, expungeItem } from "@civicsmith/intake-inbox";
import { heldDocument } from "@civicsmith/intake-review";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type Instant } from "@civicsmith/kernel-grammar";
import { type ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attributionsChanged,
  expungeDetail,
  giversStated,
  markPaidResult,
  mayBeShown,
  paidMarks,
  paidReader,
  readConsentEvidence,
  readDetail,
  recordConsent,
  recordGiver,
  recordShownGenuine,
  shownGenuineStated,
  source,
} from "../../contract.ts";
import {
  actor,
  at,
  type CallerName,
  HOUR,
  id,
  kept,
  refusedWith,
  SECRET,
  value,
  WORDS,
  type World,
  world,
} from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const PAGE = "https://people.example.com/search/rosa?name=Rosa+Diaz";
const remove = (w: World, item: string, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.ask(who, expungeItem, { item, ground, reason: "found out" });
const discard = (w: World, ...items: readonly string[]) =>
  w.done("bo", discardItems, { items, reason: "nothing in it" });
/** Runs what drops files, once what spares a new one has ended. */
const dropped = (w: World) => w.wait(2 * HOUR);
const arrivedAt = (w: World, document: string): Instant =>
  arrivalsOf(w.capturing, id(document))[0]?.at ?? assert.fail("it never arrived");
const mark = (w: World, document: string, given: object = {}, who: CallerName = "ann") =>
  w.ask(who, markPaidResult, { document, arrived: arrivedAt(w, document), service: "Lookup", keep: null, ...given });

export const Cases = casesObject({
  // canon:97pwfh — The team may record that a detail is known without storing it
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "expunging a detail takes it and every evidence of it from every reader, and leaves that it was known": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo")).receipt);
    const where = { address: "https://news.example.com/who-spoke-up" };
    const { entry } = await w.disclosed("ann", one, { knownTo: "public", publicAt: where });
    const evidence = { words: "she wrote to me", cites: null };
    const to = { detail: { entry }, audience: "public" } as const;
    const { consent } = await w.done("ann", recordConsent, { source: one, to, given: at(w.clock.now()), evidence });
    await w.done("ann", readDetail, { source: one, entry });
    // Bo is no reader of it, and may remove it.
    const answer = await w.done("bo", expungeDetail, { source: one, entry, ground: CONFIDENTIAL, reason: "she asked" });
    assert.deepEqual(answer.expunged, { source: one, entry });
    const { rung, history } = await w.done("cy", source, { source: one });
    assert.deepEqual([rung, history[0]?.detail, history[0]?.expunged?.by], ["publicly_known", "expunged", "bo"]);
    assert.deepEqual(await w.done("ann", readDetail, { source: one, entry }), {
      entry,
      value: null,
      link: null,
      evidence: null,
      claim: null,
    });
    assert.equal((await w.done("ann", readConsentEvidence, { source: one, consent })).evidence, null);
    assert.deepEqual(await w.done("ann", mayBeShown, { source: one, audience: "public" }), []);
    for (const trace of ["Rosa", "she wrote", "who-spoke-up", WORDS.words])
      assert.equal(kept(w).includes(trace), false, trace);
    const again = { source: one, entry, ground: CONFIDENTIAL, reason: "she asked" };
    refusedWith(await w.ask("bo", expungeDetail, again), "entry_unknown");
  },

  // canon:54kb1a — A claim that two sources are one person does not merge them
  "a link expunged no longer says with whom, and is left to its recorder and its readers": async (state, env) => {
    const w = await world(state, env);
    const [one, other] = [
      await w.sourceBy((await w.knocked("one")).receipt),
      await w.sourceBy((await w.knocked("two")).receipt),
    ];
    const { entry } = await w.disclosed("bo", one, { revealed: { kind: "link", to: other } });
    await w.done("cy", expungeDetail, { source: one, entry, ground: UNLAWFUL, reason: "found out" });
    assert.equal((await w.done("ann", readDetail, { source: one, entry })).link, null);
    assert.deepEqual((await w.done("cy", source, { source: one })).history, []);
    assert.equal((await w.done("bo", source, { source: one })).history[0]?.detail, "expunged");
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a detail public by a held document is shown no more once that document is gone": async (state, env) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const page = await w.fetched("ann", "https://records.example.gov/staff", "staff list");
    await w.disclosed("ann", one, { knownTo: "public", publicAt: { document: page } });
    const shown = async () => (await w.done("cy", mayBeShown, { source: one, audience: "public" })).length;
    assert.equal(await shown(), 1);
    await w.done("ann", expungeDocument, { document: page, ground: UNLAWFUL, reason: "found out" });
    assert.equal(await shown(), 0);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
  "a paid result is marked by who captured it, cuts its address back, and a mark taken back restores nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", PAGE, "Rosa Diaz, 41");
    const letter = async () => {
      const grade = value(gradeOf(w.capturing, await w.as("cy"), id(document)));
      return [grade.letter, grade.lowered];
    };
    refusedWith(await mark(w, document, {}, "bo"), "not_the_capturer");
    refusedWith(await mark(w, document, { arrived: at(w.clock.now() + 1) }), "arrival_unknown");
    refusedWith(await mark(w, document, { service: " " }), "words_malformed");
    refusedWith(await mark(w, document, { service: "s".repeat(201) }), "words_malformed");
    refusedWith(await mark(w, document, { keep: "https://elsewhere.example.com/" }), "address_not_cut");
    refusedWith(await mark(w, document, { service: null, keep: "https://people.example.com/" }), "address_not_cut");
    assert.deepEqual(await w.done("cy", paidMarks, { document }), []);
    const done = value(await mark(w, document));
    const arrived = arrivedAt(w, document);
    const marked = { arrived, by: actor("ann"), service: "Lookup", at: at(w.clock.now()) };
    assert.deepEqual(done, {
      document,
      mark: marked,
      address: "https://people.example.com/search/rosa",
      wholeElsewhere: false,
    });
    // Its path tells who was searched for, so she cuts it shorter.
    const again = value(await mark(w, document, { keep: "https://people.example.com/search" }));
    assert.equal(again.address, "https://people.example.com/search");
    assert.deepEqual(await w.done("cy", paidMarks, { document }), [marked]);
    assert.equal((await w.done("cy", heldDocument, { document })).address, "https://people.example.com/search");
    // The shorter one is kept, by which a part of a team's copy opened later is cut too, and nothing of the longer.
    assert.equal(kept(w).includes("search/rosa"), false);
    // Taking it back lifts the mark and brings nothing back.
    const back = value(await mark(w, document, { service: null }));
    assert.deepEqual(back, {
      document,
      mark: null,
      address: "https://people.example.com/search",
      wholeElsewhere: false,
    });
    assert.deepEqual(await w.done("cy", paidMarks, { document }), []);
    assert.deepEqual(await letter(), ["B", false]);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is cut where a member cited it or gave it for a reason, and a sentence holding it stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo")).receipt);
    const document = await w.fetched("ann", PAGE, "Rosa Diaz, 41");
    const cited = await w.disclosed("ann", one, { evidence: { words: PAGE, cites: { address: PAGE } } });
    const sentence = { words: `I found her at ${PAGE}`, cites: null };
    const written = await w.disclosed("ann", one, { evidence: sentence });
    // A reason may end in a line break, as a pasted address does; an expunging's is kept as well.
    const [gone, set] = [await w.knocked("a list"), await w.knocked("a scrap")];
    await w.done("bo", expungeItem, { item: gone.receipt, ground: UNLAWFUL, reason: PAGE });
    await w.done("bo", discardItems, { items: [set.receipt], reason: `${PAGE}\n` });
    const letter = await w.bring("ann", "a letter");
    const arrived = arrivedAt(w, letter);
    for (const [giver, reason] of [
      [{ source: one }, `${PAGE}\r\n`],
      ["no_one", "I was wrong"],
    ] as const)
      await w.done("ann", recordGiver, { document: letter, arrived, giver, reason });
    const shown = { by: "public_copy", who: PAGE, how: "it reads the same" } as const;
    await w.done("ann", recordShownGenuine, { document: letter, shown, reason: PAGE });
    value(await mark(w, document));
    const cut = "https://people.example.com/search/rosa";
    const stated = await w.done("ann", shownGenuineStated, { document: letter, after: null, limit: 9 });
    assert.deepEqual(
      stated.items.map((one) => [one.shown, one.reason]),
      [[{ ...shown, who: cut }, cut]],
    );
    const evidenceOf = async (entry: string) => (await w.done("ann", readDetail, { source: one, entry })).evidence;
    assert.deepEqual(await evidenceOf(cited.entry), { words: cut, cites: { address: cut } });
    assert.deepEqual(await evidenceOf(written.entry), sentence);
    const { items } = await w.done("ann", giversStated, { document: letter, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ reason, source: by }) => [reason, by]),
      [
        ["I was wrong", null],
        [cut, one],
      ],
    );
    assert.equal((await w.itemOf("bo", set.receipt)).handled?.reason, cut);
    assert.equal(kept(w).split(PAGE).length - 1, 1, "it stands in the sentence alone");
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "the address cut is the one its capturer's own copy came at, not where another fetched the same bytes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo")).receipt);
    const OPEN = "https://court.example.org/filing";
    const document = await w.fetched("cy", OPEN, "a page");
    w.clock.advance(HOUR);
    assert.equal(await w.browsed("ann", PAGE, "a page", "member"), document);
    const cited = await Promise.all(
      [OPEN, PAGE].map((address) => w.disclosed("ann", one, { evidence: { words: "there", cites: { address } } })),
    );
    const own = arrivalsOf(w.capturing, id(document)).find(({ by }) => by === "ann");
    const evidenceOf = async () =>
      Promise.all(
        cited.map(async ({ entry }) => (await w.done("ann", readDetail, { source: one, entry })).evidence?.cites),
      );
    // Cut a second time it is known by what the first left.
    for (const keep of ["https://people.example.com/search/rosa", "https://people.example.com/search"]) {
      const { address } = value(await mark(w, document, { arrived: own?.at, keep }));
      assert.equal(address, keep);
      assert.deepEqual(await evidenceOf(), [{ address: OPEN }, { address: keep }]);
    }
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "the feed names each document whose attribution an address cut back changed, and no other": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", PAGE, "Rosa Diaz, 41");
    const [letter, reasoned, memo] = [
      await w.bring("ann", "a letter"),
      await w.bring("ann", "a note"),
      await w.bring("ann", "a memo"),
    ];
    const shown = { by: "public_copy", who: PAGE, how: "it reads the same" } as const;
    await w.done("ann", recordShownGenuine, { document: letter, shown, reason: "I compared them" });
    // A reason is told to no package, so its cut changes nothing of the document.
    await w.done("ann", recordShownGenuine, { document: reasoned, shown: { ...shown, who: "a reader" }, reason: PAGE });
    const one = (await w.given("ann", memo, "someone_new")) ?? "";
    await w.disclosed("ann", one, { knownTo: "public", publicAt: { address: PAGE } });
    await w.settle();
    const { next } = attributionsChanged(w.sources, null, 200);
    value(await mark(w, document));
    const { changed } = attributionsChanged(w.sources, next, 200);
    assert.deepEqual(changed.map((each) => each.document).sort(), [letter, memo].sort());
    // Marked again with nothing more to cut, nothing changed.
    const { next: after } = attributionsChanged(w.sources, null, 200);
    value(await mark(w, document));
    assert.deepEqual(attributionsChanged(w.sources, after, 200).changed, []);
    const cut = "https://people.example.com/search/rosa";
    assert.deepEqual((await w.attribution(letter)).genuine, { shown: { ...shown, who: cut }, by: "ann" });
    const [source_] = (await w.attribution(memo)).sources;
    assert.deepEqual(
      source_?.shown.map((each) => "where" in each && each.where),
      [{ address: cut }],
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while a hold stands no service can be named, and a mark can be taken back": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [
      await w.fetched("ann", PAGE, "Rosa Diaz, 41"),
      await w.fetched("ann", `${PAGE}2`, "Rosa Diaz, 42"),
    ];
    value(await mark(w, one));
    w.here.hold = true;
    refusedWith(await mark(w, two), "hold_in_place");
    w.here.hold = null;
    refusedWith(await mark(w, two), "hold_unknown");
    assert.deepEqual(await w.done("cy", paidMarks, { document: two }), []);
    assert.equal(value(await mark(w, one, { service: null })).mark, null);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
  "an arrival is a paid result where it is marked, can't be told where it came signed in, and is none else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const is = paidReader(w.sources);
    const asked = (document: string, by = "ann", when: Instant = arrivedAt(w, document)) =>
      is(id(document), { by: actor(by), at: when });
    const page = await w.fetched("ann", PAGE, "Rosa Diaz, 41");
    const signed = await w.browsed("ann", "https://people.example.com/account", "Rosa Diaz, 42", "member");
    const open = await w.browsed("ann", "https://people.example.com/open", "Rosa Diaz, 43", null);
    const given = await w.bring("ann", "a letter");
    const pulled = await w.pulled("ann", (await w.knocked("a memo")).receipt);
    assert.deepEqual(
      [page, signed, open, given, pulled].map((one) => asked(one)),
      [false, null, false, false, false],
    );
    assert.equal(asked(page, "bo"), null);
    value(await mark(w, page));
    value(await mark(w, signed));
    assert.deepEqual(
      [page, signed].map((one) => asked(one)),
      [true, true],
    );
    value(await mark(w, signed, { service: null }));
    assert.equal(asked(signed), null);
    const grade = value(gradeOf(w.capturing, await w.as("cy"), id(signed)));
    assert.deepEqual([grade.letter, grade.lowered], ["C", true]);
  },
});
