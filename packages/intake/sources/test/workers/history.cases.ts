// What is known of a source: its entries and who sees each, what stands, how far it is known, who read what, and what is
// flagged where that changes.
import assert from "node:assert/strict";
import { discardItems } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  consents,
  detailReads,
  givenBy,
  readDetail,
  recordConsent,
  recordDisclosure,
  recordWithdrawal,
  type SourceEntry,
  sayKnowsSource,
  source,
  sourceReader,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  DAY,
  DUES,
  id,
  kept,
  MINUTE,
  refusedWith,
  SECRET,
  TIPS,
  WORDS,
  type World,
  world,
} from "./support.ts";

const told = (w: World, who: CallerName, one: string) => w.done(who, source, { source: one });
const entriesOf = async (w: World, who: CallerName, one: string): Promise<readonly SourceEntry[]> =>
  (await told(w, who, one)).history;
const read = (w: World, who: CallerName, one: string, entry: string) => w.ask(who, readDetail, { source: one, entry });
const NAME = { kind: "name", value: "Rosa Diaz" } as const;
const JOB = { kind: "attribute", attribute: "occupation", value: "an accountant" } as const;
const HOSTILE = { how: "hostile", claimedBy: "a rival paper", claimedOn: "2026-12-01" } as const;
/** A source by one open knock. */
const someone = async (w: World, given: object = {}) => w.sourceBy((await w.knocked("a memo", given)).receipt);

export const Cases = casesObject({
  // canon:gd690k — A source is held as a dated, attributed history of disclosures
  // canon:22hhnv — A disclosure says what, how and to whom, with evidence
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "an entry says what kind of thing is known, how, to whom and by whom, and never the thing": async (state, env) => {
    const w = await world(state, env);
    const who = await someone(w);
    const entry = await w.disclosed("bo", who, { readers: ["ann", "bo"] });
    assert.deepEqual(entry, {
      entry: entry.entry,
      at: at(w.clock.now()),
      by: "bo",
      revealed: { kind: "name" },
      how: "source",
      knownTo: "team",
      detail: "held",
      expunged: null,
      confirmed: true,
      readers: ["ann", "bo"],
      mayRead: true,
      supersedes: null,
      confirms: null,
      supersededBy: null,
      consented: [],
    });
    const seen = await told(w, "cy", who);
    assert.deepEqual(seen.history, [{ ...entry, mayRead: false }]);
    assert.deepEqual([seen.rung, seen.rests], ["known_to_team", [entry.entry]]);
    assert.equal(JSON.stringify(seen).includes("Rosa"), false);
  },

  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "only those named read a detail, an administrator no more than any, and each reading is written down": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const who = await someone(w);
    const { entry } = await w.disclosed("bo", who);
    const mine = await w.disclosed("bo", who, { revealed: JOB, readers: ["bo"] });
    for (const name of ["bo", "cy", "adm"] as const) refusedWith(await read(w, name, who, entry), "detail_withheld");
    const answer = await w.done("ann", readDetail, { source: who, entry });
    assert.deepEqual(answer, { entry, value: "Rosa Diaz", link: null, evidence: WORDS, claim: null });
    w.clock.advance(MINUTE);
    await w.done("bo", readDetail, { source: who, entry: mine.entry });
    const log = async (name: CallerName) =>
      (await w.done(name, detailReads, { source: who, after: null, limit: 9 })).items.map(({ of, by }) => [of, by]);
    const all = [
      [{ entry: mine.entry }, "bo"],
      [{ entry }, "ann"],
    ];
    assert.deepEqual(await log("adm"), all);
    assert.deepEqual(await log("ann"), all.slice(1));
    assert.deepEqual(await log("bo"), all.slice(0, 1));
    assert.deepEqual(await log("cy"), []);
    // One who is named reads no more once they have left the team.
    w.here.gone.add("ann");
    refusedWith(await read(w, "ann", who, entry), "not_a_session");
  },

  // canon:97pwfh — The team may record that a detail is known without storing it
  "a detail known and not stored is said to be known, and no read answers one": async (state, env) => {
    const w = await world(state, env);
    const who = await someone(w);
    const entry = await w.disclosed("ann", who, { revealed: { kind: "name", value: null } });
    assert.equal(entry.detail, "not_stored");
    assert.equal((await told(w, "bo", who)).rung, "known_to_team");
    assert.equal((await w.done("ann", readDetail, { source: who, entry: entry.entry })).value, null);
  },

  // canon:gd690k — A source is held as a dated, attributed history of disclosures
  "an entry replaces the one it names alone, two may stand together, and one replaced is not replaced again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const who = await someone(w);
    const employer = { kind: "attribute", attribute: "employer", value: "the port" };
    const first = await w.disclosed("ann", who, { revealed: employer });
    const second = await w.disclosed("ann", who, { revealed: { ...employer, value: "the library" } });
    assert.deepEqual((await told(w, "bo", who)).rests, [first.entry, second.entry]);
    const third = await w.disclosed("ann", who, { revealed: JOB, supersedes: first.entry });
    assert.equal(third.supersedes, first.entry);
    const now = await told(w, "bo", who);
    assert.deepEqual(
      now.history.map(({ supersededBy }) => supersededBy),
      [third.entry, null, null],
    );
    assert.deepEqual(now.rests, [second.entry, third.entry]);
    const again = {
      source: who,
      revealed: NAME,
      revealing: { how: "source" },
      knownTo: "team",
      publicAt: null,
    } as const;
    const rest = { evidence: WORDS, readers: ["ann"], supersedes: first.entry, confirms: null };
    refusedWith(await w.ask("ann", recordDisclosure, { ...again, ...rest }), "entry_unknown");
    // What was replaced is still read by those named for it.
    assert.equal((await w.done("ann", readDetail, { source: who, entry: first.entry })).value, "the port");
  },

  // canon:gd690k — A source is held as a dated, attributed history of disclosures
  "an entry said to be mistaken no longer says how far a source is known": async (state, env) => {
    const w = await world(state, env);
    const who = await someone(w);
    const wrong = await w.disclosed("ann", who);
    const mistake = await w.disclosed("bo", who, { revealed: { kind: "mistaken" }, supersedes: wrong.entry });
    const now = await told(w, "cy", who);
    assert.deepEqual([now.rung, now.rests, now.history[0]?.supersededBy], ["unknown", [], mistake.entry]);
  },

  // canon:k6sc1p — A source's identity is a ladder
  // canon:srvcd5 — The three ladders members see, and a closed project's
  "the ladder goes from unknown to the same knocker, partly known, known to the team and public": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const who = await someone(w, { secret: { own: SECRET } });
    const rung = async () => (await told(w, "bo", who)).rung;
    assert.equal(await rung(), "unknown");
    await w.knocked("another", { secret: { own: SECRET } });
    assert.equal(await rung(), "same_knocker");
    // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
    await w.disclosed("ann", who, { revealing: HOSTILE, knownTo: "public" });
    assert.equal(await rung(), "same_knocker");
    await w.disclosed("ann", who, { knownTo: "member" });
    assert.equal(await rung(), "partly_known");
    await w.disclosed("ann", who);
    assert.equal(await rung(), "known_to_team");
    await w.disclosed("ann", who, { knownTo: "public" });
    assert.equal(await rung(), "publicly_known");
  },

  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  "a hostile claim stays its maker's until the source agrees that it be confirmed, and again once they take that back":
    async (state, env) => {
      const w = await world(state, env);
      const who = await someone(w);
      const claim = await w.disclosed("ann", who, { revealing: HOSTILE, knownTo: "public" });
      assert.deepEqual([claim.how, claim.confirmed], ["hostile", false]);
      assert.deepEqual((await w.done("ann", readDetail, { source: who, entry: claim.entry })).claim, {
        by: "a rival paper",
        on: "2026-12-01",
      });
      const confirming = { source: who, revealed: NAME, revealing: { how: "source" }, knownTo: "team" } as const;
      const rest = { publicAt: null, evidence: WORDS, readers: ["ann"], supersedes: null, confirms: claim.entry };
      refusedWith(await w.ask("ann", recordDisclosure, { ...confirming, ...rest }), "consent_missing");
      const agreed = { source: who, to: { confirm: claim.entry }, given: at(w.clock.now()), evidence: WORDS };
      await w.done("ann", recordConsent, agreed);
      const confirmed = await w.done("ann", recordDisclosure, { ...confirming, ...rest });
      assert.deepEqual([confirmed.confirmed, confirmed.confirms], [true, claim.entry]);
      assert.equal((await told(w, "bo", who)).rung, "known_to_team");
      w.clock.advance(MINUTE);
      const back = { source: who, of: "everything", given: at(w.clock.now()), evidence: WORDS } as const;
      await w.done("ann", recordWithdrawal, back);
      const now = await told(w, "bo", who);
      assert.deepEqual([now.rung, now.history[1]?.confirmed], ["unknown", false]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what was learned through limited material stays with its readers, though the source knocks again for all": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const who = await w.sourceBy(first.receipt);
    const document = await w.pulled("ann", first.receipt, [TIPS]);
    refusedWith(await w.ask("cy", source, { source: who }), "source_unknown");
    assert.equal(sourceReader(w.sources)(await w.as("cy"), id(who)), false);
    const { entry } = await w.disclosed("bo", who);
    await w.knocked("two", { secret: { own: SECRET } });
    // Cy now sees that there is a source, and nothing of what is known of them.
    const seen = await told(w, "cy", who);
    assert.deepEqual([seen.rung, seen.rests, seen.history], ["unknown", [], []]);
    refusedWith(await read(w, "cy", who, entry), "entry_unknown");
    assert.equal((await entriesOf(w, "bo", who)).length, 1);
    // What was learned from what everyone could see is not hidden by what its recorder never saw.
    const open = await w.disclosed("cy", who, { revealed: JOB, readers: ["cy"] });
    assert.deepEqual(
      (await entriesOf(w, "adm", who)).map((one) => one.entry),
      [open.entry],
    );
    // Opening the material opens what was learned from it.
    await w.opened("ann", document);
    assert.equal((await entriesOf(w, "cy", who)).length, 2);
    assert.equal(sourceReader(w.sources)(await w.as("cy"), id(who)), true);
    for (const name of ["away", "run", "scheduler", "operator"] as const)
      assert.equal(sourceReader(w.sources)(await w.as(name), id(who)), false, name);
  },

  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "to be named to read a detail gives sight of the source and not of what it gave": async (state, env) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("one");
    const who = await w.sourceBy(receipt);
    await w.pulled("ann", receipt, [TIPS]);
    const { entry } = await w.disclosed("bo", who, { readers: ["cy"] });
    assert.equal((await w.done("cy", readDetail, { source: who, entry })).value, "Rosa Diaz");
    assert.deepEqual((await w.done("cy", givenBy, { source: who, after: null, limit: 9 })).items, []);
    assert.deepEqual(await w.items("cy"), []);
    refusedWith(await w.ask("adm", source, { source: who }), "source_unknown");
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "an entry whose replacement the caller may not see stands to them, and may be replaced by them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const open = await w.knocked("one", { secret: { own: SECRET } });
    const who = await w.sourceBy(open.receipt);
    const wrong = await w.disclosed("cy", who, { readers: ["cy"] });
    const hidden = await w.knocked("two", { secret: { own: SECRET } });
    await w.pulled("ann", hidden.receipt, [TIPS]);
    const better = await w.disclosed("bo", who, { knownTo: "public", supersedes: wrong.entry });
    assert.equal(better.supersedes, wrong.entry);
    const [standing, ...others] = await entriesOf(w, "cy", who);
    assert.deepEqual([standing?.supersededBy, others.length], [null, 0]);
    assert.equal((await told(w, "cy", who)).rung, "known_to_team");
    assert.equal((await told(w, "bo", who)).rung, "publicly_known");
    const mine = await w.disclosed("cy", who, { readers: ["cy"], supersedes: wrong.entry });
    assert.equal(mine.supersedes, wrong.entry);
  },

  // canon:54kb1a — A claim that two sources are one person does not merge them
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "a link says that there is one, with whom only to its readers, and is absent for whoever can't see the other": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [a, b] = [await w.knocked("one"), await w.knocked("two")];
    const [one, other] = [await w.sourceBy(a.receipt), await w.sourceBy(b.receipt)];
    const link = await w.disclosed("bo", one, { revealed: { kind: "link", to: other }, readers: ["cy"] });
    assert.deepEqual([link.revealed, link.detail], [{ kind: "link" }, "none"]);
    assert.equal(JSON.stringify(await told(w, "ann", one)).includes(other), false);
    const linked = await w.done("cy", readDetail, { source: one, entry: link.entry });
    assert.deepEqual([linked.link, linked.value], [other, null]);
    assert.equal((await told(w, "ann", one)).rung, "unknown");
    assert.deepEqual((await told(w, "ann", other)).history, []);
    const mistake = await w.disclosed("bo", one, { revealed: { kind: "mistaken" }, supersedes: link.entry });
    assert.equal((await entriesOf(w, "ann", one)).length, 2);
    await w.pulled("bo", b.receipt, [TIPS]);
    // Neither the link nor what was said of it is there for someone who may not see the other, a reader or not.
    assert.deepEqual(await entriesOf(w, "cy", one), []);
    refusedWith(await read(w, "cy", one, link.entry), "entry_unknown");
    assert.deepEqual(
      (await entriesOf(w, "bo", one)).map(({ entry }) => entry),
      [link.entry, mistake.entry],
    );
  },

  // canon:22hhnv — A disclosure says what, how and to whom, with evidence
  "what evidence cites reads as gone once cleared, and as not seen to a reader who may not see it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("one", { secret: { own: SECRET } });
    const who = await w.sourceBy(receipt);
    const limited = await w.bring("ann", "a letter", { limitedTo: [TIPS] });
    const scrap = await w.knocked("a scrap");
    const cite = async (cites: object | null) =>
      (await w.disclosed("bo", who, { evidence: { words: "see there", cites }, readers: ["bo", "cy"] })).entry;
    const cited = { document: await cite({ document: limited }), item: await cite({ item: scrap.receipt }) };
    const seen = async (name: CallerName, entry: string) =>
      (await w.done(name, readDetail, { source: who, entry })).evidence?.cites;
    assert.deepEqual(await seen("bo", cited.document), { document: limited });
    assert.equal(await seen("cy", cited.document), "not_seen");
    assert.deepEqual(await seen("cy", cited.item), { item: scrap.receipt });
    await w.done("bo", discardItems, { items: [scrap.receipt], reason: "nothing in it" });
    await w.wait(8 * DAY);
    const evidence = (await w.done("cy", readDetail, { source: who, entry: cited.item })).evidence;
    assert.deepEqual(evidence, { words: "see there", cites: "gone" });
  },

  // canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
  "what cites a source's documents is flagged where a member's act moves the ladder, whoever sees them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [a, b] = [
      await w.knocked("one", { secret: { own: SECRET } }),
      await w.knocked("two", { secret: { own: SECRET } }),
    ];
    const who = await w.sourceBy(a.receipt);
    const limited = await w.pulled("ann", a.receipt, [DUES]);
    const open = await w.pulled("ann", b.receipt);
    const copy = await w.redacted("ann", limited, "o");
    await w.settle();
    assert.deepEqual(await w.flagged(), []);
    // Bo sees one of the two, and all that rests on either is told.
    await w.disclosed("bo", who);
    await w.settle();
    assert.deepEqual([...(await w.flagged())].sort(), [limited, open, copy].sort());
    // Neither the same said again nor a hostile claim moves it.
    await w.disclosed("bo", who);
    await w.disclosed("bo", who, { revealing: HOSTILE, knownTo: "public" });
    await w.settle();
    assert.equal((await w.flagged()).length, 3);
    // A document said to be given by someone known is flagged by itself.
    const letter = await w.bring("bo", "a letter");
    await w.given("bo", letter, { source: who });
    await w.settle();
    assert.equal((await w.flagged()).at(-1), letter);
    const memo = await w.bring("bo", "a memo");
    await w.given("bo", memo, "someone_new");
    await w.settle();
    assert.equal((await w.flagged()).length, 4);
  },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "a purge of the whole store leaves the inbox and what is known of sources": async (state, env) => {
    const w = await world(state, env);
    const who = await someone(w, { secret: { own: SECRET } });
    await w.disclosed("ann", who);
    const before = kept(w);
    assert.equal((await w.purge()).ok, true);
    assert.equal(kept(w), before);
    assert.equal((await told(w, "ann", who)).rung, "known_to_team");
    // The file waits still, past the day in which those nothing names are removed.
    await w.wait(25 * 60 * MINUTE);
    const [item] = await w.items("ann");
    assert.ok(await w.pulled("ann", item?.item ?? ""));
  },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  "what a source gave is listed newest first, a knock with the document it became, and pages": async (state, env) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const who = await w.sourceBy(first.receipt);
    w.clock.advance(MINUTE);
    const document = await w.pulled("bo", first.receipt);
    const letter = await w.bring("bo", "a letter");
    await w.given("bo", letter, { source: who });
    w.clock.advance(MINUTE);
    const last = await w.knocked("two", { secret: { own: SECRET } });
    const page = (after: string | null, limit = 9) => w.done("cy", givenBy, { source: who, after, limit });
    const all = (await page(null)).items;
    assert.deepEqual(
      all.map(({ item, document: became }) => [item, became]),
      [
        [last.receipt, null],
        [null, letter],
        [first.receipt, document],
      ],
    );
    const one = await page(null, 1);
    const rest = await page(one.next, 9);
    assert.deepEqual([...one.items, ...rest.items], all);
    assert.equal(rest.next, null);
    refusedWith(await w.ask("cy", givenBy, { source: who, after: "3", limit: 1 }), "position_malformed");
  },

  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  // canon:m3nb22 — A count is a disclosure
  "a source whom a member only said they know is held for that member alone once their knock was cleared": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const knocks = [await w.knocked("one"), await w.knocked("two")];
    const [said, unsaid] = [await w.sourceBy(knocks[0]?.receipt ?? ""), await w.sourceBy(knocks[1]?.receipt ?? "")];
    await w.done("ann", sayKnowsSource, { source: said, knows: true });
    await w.done("bo", discardItems, { items: knocks.map(({ receipt }) => receipt), reason: "nothing in it" });
    await w.wait(8 * DAY);
    assert.equal((await told(w, "ann", said)).known, true);
    // Nobody else is answered otherwise than of one of whom nothing was said.
    for (const each of [said, unsaid]) {
      refusedWith(await w.ask("cy", source, { source: each }), "source_unknown");
      const page = { source: each, after: null, limit: 9 };
      refusedWith(await w.ask("cy", givenBy, page), "source_unknown");
      refusedWith(await w.ask("cy", consents, page), "source_unknown");
    }
  },

  "a source whose only knock was cleared is still seen where they can come back, and gone where nothing is left":
    async (state, env) => {
      const w = await world(state, env);
      const [known, unknown, told_] = [
        await w.knocked("one", { secret: { own: SECRET } }),
        await w.knocked("two"),
        await w.knocked("three"),
      ];
      const [a, b, c] = [
        await w.sourceBy(known.receipt),
        await w.sourceBy(unknown.receipt),
        await w.sourceBy(told_.receipt),
      ];
      await w.disclosed("bo", c);
      const items = [known, unknown, told_].map(({ receipt }) => receipt);
      await w.done("bo", discardItems, { items, reason: "nothing in it" });
      await w.wait(8 * DAY);
      assert.deepEqual(await w.items("ann"), []);
      assert.equal((await told(w, "cy", a)).rung, "unknown");
      assert.equal((await entriesOf(w, "cy", c)).length, 1);
      refusedWith(await w.ask("cy", source, { source: b }), "source_unknown");
      assert.equal(kept(w).includes(b), false);
      // What is recorded of them now was learned from what every member could see.
      await w.disclosed("bo", a);
      assert.equal((await entriesOf(w, "cy", a)).length, 1);
      const again = await w.knocked("four", { secret: { own: SECRET } });
      assert.equal(await w.sourceBy(again.receipt), a);
    },

  // canon:gd690k — A source is held as a dated, attributed history of disclosures
  "a source of whom only a withdrawal was recorded is held still once their knock was cleared": async (state, env) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("one");
    const who = await w.sourceBy(receipt);
    const back = { source: who, of: "everything", given: at(w.clock.now()), evidence: WORDS } as const;
    const { consent } = await w.done("ann", recordWithdrawal, back);
    await w.done("bo", discardItems, { items: [receipt], reason: "nothing in it" });
    await w.wait(8 * DAY);
    assert.deepEqual(await w.items("ann"), []);
    for (const each of ["ann", "cy"] as const) {
      const { items } = await w.done(each, consents, { source: who, after: null, limit: 9 });
      assert.deepEqual(
        items.map((one) => one.consent),
        [consent],
      );
    }
  },
});
