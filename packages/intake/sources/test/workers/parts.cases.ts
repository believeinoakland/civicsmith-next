// What a member's part of a team's copy holds of sources, and what becomes of it in a new Civicsmith, where the parts are
// opened one after another.
import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { discardItems } from "@civicsmith/intake-inbox";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { LockedRow } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  arrivalsGiven,
  askConsent,
  attributionsChanged,
  type ConsentEntry,
  consents,
  detailReads,
  detailsExpungedUnderHold,
  expungeDetail,
  giversStated,
  markPaidResult,
  mayBeShown,
  readConsentEvidence,
  readDetail,
  recordConsent,
  recordGiver,
  recordShownGenuine,
  recordWithdrawal,
  sameGiver,
  sayKnowsSource,
  settleConsent,
  shownGenuineStated,
  source,
  sourcesLocked,
  withdrawalsWaiting,
  withdrawnOf,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  HOUR,
  id,
  kept,
  MINUTE,
  moved,
  refusedWith,
  SECRET,
  TIPS,
  value,
  WORDS,
  type World,
  world,
} from "./support.ts";

const ALL = { after: null, limit: 50 } as const;
const role = (value: string) => ({ kind: "attribute", attribute: "role", value }) as const;
const consentsOf = async (w: World, who: CallerName, one: string): Promise<readonly ConsentEntry[]> =>
  (await w.done(who, consents, { source: one, ...ALL })).items;
const agrees = (w: World, one: string, entry: string, audience: "team" | "public" = "public") =>
  w.done("ann", recordConsent, {
    source: one,
    to: { detail: { entry }, audience },
    given: at(w.clock.now()),
    evidence: { words: "they agreed as we met", cites: null },
  } as never) as Promise<ConsentEntry>;
const shownTo = async (w: World, one: string, audience: "team" | "public" = "public") =>
  (await w.done("ann", mayBeShown, { source: one, audience })).map(({ value: said, basis }) => [said, basis]);

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "each part holds what its member would be told and no word of the rest, and brings that back to whoever saw it":
    async (state, env) => {
      const w = await world(state, env);
      const open = await w.knocked("a memo", { secret: { own: SECRET } });
      const one = await w.sourceBy(open.receipt);
      const memo = await w.pulled("ann", open.receipt);
      const letter = await w.bring("bo", "a letter", { limitedTo: [TIPS] });
      const giver = (await w.given("bo", letter, "someone_new")) ?? "";
      const name = await w.disclosed("ann", one, {
        evidence: { words: "she signed it", cites: { document: letter } },
        readers: ["ann", "adm"],
      });
      const mistaken = await w.disclosed("bo", one, { revealed: role("a typist"), readers: ["bo"] });
      await w.disclosed("bo", one, { revealed: { kind: "mistaken" }, supersedes: mistaken.entry, readers: ["bo"] });
      const known = { knownTo: "public", publicAt: { address: "https://news.example.com/staff" } };
      const publicly = await w.disclosed("bo", one, {
        ...known,
        revealed: { kind: "attribute", attribute: "employer", value: "the harbor" },
        evidence: { words: "I read it there", cites: null },
        readers: ["bo"],
      });
      await w.disclosed("bo", giver, { revealed: { kind: "name", value: "Sam Reyes" }, readers: ["bo"] });
      await w.disclosed("bo", giver, { revealed: { kind: "link", to: one }, readers: ["bo"] });
      await w.done("cy", sayKnowsSource, { source: one, knows: true });
      await w.done("ann", askConsent, { source: one, to: { detail: { entry: name.entry }, audience: "public" } });
      const consent = await agrees(w, one, name.entry, "team");
      await w.done("adm", readDetail, { source: one, entry: name.entry });
      w.clock.advance(MINUTE);
      await w.done("ann", readConsentEvidence, { source: one, consent: consent.consent });

      /** Everything a member is told of both sources in a session of their own, but for the readings this makes. */
      const told = async (from: World, who: CallerName): Promise<unknown> => {
        const each = [];
        for (const of of [one, giver])
          each.push(
            await from.ask(who, source, { source: of }),
            await from.ask(who, consents, { source: of, ...ALL }),
            await from.ask(who, detailReads, { source: of, ...ALL }),
            await from.ask(who, mayBeShown, { source: of, audience: "public" }),
          );
        for (const document of [memo, letter]) each.push(await from.ask(who, giversStated, { document, ...ALL }));
        return each;
      };
      const WHO = ["cy", "bo", "adm", "ann"] as const;
      const before = new Map<CallerName, unknown>();
      for (const who of WHO) before.set(who, await told(w, who));
      const parts = {
        cy: await w.part("cy"),
        bo: await w.part("bo"),
        adm: await w.part("adm"),
        ann: await w.part("ann"),
      };
      assert.deepEqual(sourcesLocked(w.sources).seen(await w.as("ann")), parts.ann.sources, "away or not, the same");
      for (const who of ["run", "scheduler", "operator"] as const)
        assert.deepEqual(sourcesLocked(w.sources).seen(await w.as(who)), []);
      for (const [trace, ...holders] of [
        ["Rosa Diaz", "ann", "adm"],
        ["she signed it", "ann", "adm"],
        ["they agreed as we met", "ann", "adm"],
        ["Sam Reyes", "bo"],
        [giver, "ann", "bo"],
        ["a typist", "bo"],
        ["the harbor", ...WHO],
        ["I read it there", "bo"],
        ['"knows":1', "cy"],
        ["not_seen", "adm"],
      ] as const)
        for (const who of WHO)
          assert.equal(
            JSON.stringify(parts[who].sources).includes(trace),
            (holders as readonly string[]).includes(who),
            `${trace} in the part of ${who}`,
          );
      assert.equal(JSON.stringify(parts.cy).includes(letter), false);

      const back = await moved(w);
      refusedWith(await back.ask("ann", source, { source: one }), "source_unknown");
      for (const who of WHO) assert.equal(back.opens(parts[who]), 0, who);
      for (const who of WHO) assert.deepEqual(await told(back, who), before.get(who), `what ${who} is told`);
      const read = await back.done("adm", readDetail, { source: one, entry: name.entry });
      assert.deepEqual([read.value, read.evidence?.cites], ["Rosa Diaz", "not_seen"]);
      const by = await back.done("ann", readDetail, { source: one, entry: name.entry });
      assert.deepEqual(by.evidence, { words: "she signed it", cites: { document: letter } });
      assert.equal((await back.done("bo", readDetail, { source: one, entry: publicly.entry })).value, "the harbor");
      // Opened again it comes to the same, and what can't be read is left out and counted.
      const { next } = attributionsChanged(back.sources, null, 200);
      const held = kept(back);
      for (const who of WHO) assert.equal(back.opens(parts[who]), 0);
      const [first] = parts.ann.sources as readonly [LockedRow];
      const more = { ...first, row: { ...first.row, more: 1 } };
      assert.equal(
        sourcesLocked(back.sources).putBack([more, { ...first, table: "another" }], at(back.clock.now())),
        2,
      );
      assert.equal(kept(back), held);
      assert.deepEqual(attributionsChanged(back.sources, next, 200).changed, []);
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "while what an entry was learned from is in a closed part, its recorder and readers alone see the entry": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const { entry } = await w.disclosed("ann", one, { readers: ["ann"] });
    const parts = { ann: await w.part("ann"), cy: await w.part("cy") };
    const back = await moved(w);
    const seen = async (who: CallerName) =>
      (await back.done(who, source, { source: one })).history.map((each) => [each.entry, each.mayRead]);
    assert.equal(back.opens(parts.ann), 0);
    assert.deepEqual([await seen("ann"), await seen("bo")], [[[entry, true]], []]);
    assert.equal(back.opens(parts.cy), 0);
    assert.deepEqual(await seen("bo"), [[entry, false]]);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what an entry was learned from is read once its item was cleared, unread with it, and left out once it was expunged":
    async (state, env) => {
      const w = await world(state, env);
      const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
      const one = await w.sourceBy(receipt);
      const { entry } = await w.disclosed("ann", one, { readers: ["ann"] });
      const cy = await w.part("cy");
      const copy = w.copy();
      const later = (table: string) => (each: LockedRow) =>
        each.table === table ? { ...each, row: { ...each.row, more: 1 } } : each;
      const back = await moved(w, copy);
      // The entry is of a later release: with it wait who reads it and what it was learned from. The knock is back.
      assert.equal(back.opens({ ...cy, sources: cy.sources.map(later("entry")) }), 3);
      await back.done("bo", discardItems, { items: [receipt], reason: "seen before" });
      await back.wait(8 * 24 * HOUR);
      assert.deepEqual(await back.items("cy"), []);
      assert.equal(back.opens(cy), 0);
      const { history } = await back.done("cy", source, { source: one });
      assert.deepEqual(
        history.map((each) => each.entry),
        [entry],
      );

      // The item is: its words wait for it, and so does what was learned from it.
      const further = await moved(w, copy);
      assert.equal(further.opens({ ...cy, inbox: cy.inbox.map(later("item")) }), 3);
      const mark = sha256(receipt);
      assert.equal(further.opens({ inbox: [{ table: "gone", key: mark, row: { mark } }], sources: [] }), 0);
      assert.equal(further.opens(cy), 0);
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a consent or a citation put back opens what it opened where it was, and none that came on closed with a later copy":
    async (state, env) => {
      const w = await world(state, env);
      const sourced = async (secret: string) =>
        w.sourceBy((await w.knocked(`from ${secret}`, { secret: { own: secret } })).receipt);
      const [one, two] = [await sourced(SECRET), await sourced("another secret of theirs")];
      const cited = { knownTo: "public", publicAt: { address: "https://news.example.com/staff" } };
      const name = await w.disclosed("ann", one);
      await w.disclosed("ann", one, { ...cited, revealed: role("a clerk") });
      await agrees(w, one, name.entry);
      // Of the other a hostile claim that ann never sees, and a withdrawal that waits, speak against what is said here.
      const waits = await w.disclosed("ann", two, { revealed: { kind: "name", value: "Lee Park" } });
      await agrees(w, two, waits.entry);
      value(await w.atDoor("answer_as_source", { secret: "another secret of theirs", ask: null, answer: "withdraw" }));
      const early = await w.part("ann");
      const open = [
        ["Rosa Diaz", "consent"],
        ["a clerk", "already_public"],
      ];
      assert.deepEqual(await shownTo(w, one), open);
      assert.deepEqual(await shownTo(w, two), [["Lee Park", "consent"]]);

      const back = await moved(w);
      assert.equal(back.opens(early), 0);
      assert.deepEqual([await shownTo(back, one), await shownTo(back, two)], [open, []]);
      // Nobody opens it in the next, where it comes along closed, and is opened only in the one after that.
      const again = await moved(back);
      await again.bring("ann", "a memo of hers");
      await again.settle();
      const further = await moved(again);
      assert.equal(further.opens(early), 0);
      assert.deepEqual(await shownTo(further, one), []);
      await agrees(further, one, name.entry);
      assert.deepEqual(await shownTo(further, one), [["Rosa Diaz", "consent"]]);
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  "of two parts the later says what a consent opens, whichever is opened first, and what a member may not see counts":
    async (state, env) => {
      const w = await world(state, env);
      const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
      const cited = { knownTo: "public", publicAt: { address: "https://news.example.com/staff" } };
      const name = await w.disclosed("cy", one, { readers: ["ann", "cy"] });
      await w.disclosed("cy", one, { ...cited, revealed: role("a clerk"), readers: ["cy"] });
      await agrees(w, one, name.entry);
      const early = await w.part("cy");
      w.clock.advance(MINUTE);
      const letter = await w.bring("bo", "a letter", { limitedTo: [TIPS] });
      await w.done("bo", recordGiver, {
        document: letter,
        arrived: at(w.clock.now()),
        giver: { source: one },
        reason: "I met them",
      });
      // What bo learns now rests on the letter too, which cy may not see.
      await w.disclosed("bo", one, {
        revealed: role("a spy"),
        revealing: { how: "hostile", claimedBy: "the chair", claimedOn: "2026-12-01" },
        readers: ["bo"],
      });
      const now = at(w.clock.now());
      await w.done("bo", recordWithdrawal, { source: one, of: "everything", given: now, evidence: WORDS });
      const late = await w.part("cy");
      assert.equal(JSON.stringify(late).includes("hostile"), false);
      const copy = w.copy();
      for (const order of [
        [early, late],
        [late, early],
      ]) {
        const back = await moved(w, copy);
        for (const part of order) assert.equal(back.opens(part), 0);
        assert.deepEqual(await shownTo(back, one), []);
      }
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "what was expunged or cut back here stays so when the next part is opened, one that only a closed part holds too":
    async (state, env) => {
      const w = await world(state, env);
      const PAGE = "https://people.example.com/search/rosa?name=Rosa+Diaz";
      const CUT = "https://people.example.com/search";
      const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
      const page = await w.browsed("ann", PAGE, "a page", "member");
      const name = await w.disclosed("ann", one);
      const other = await w.disclosed("ann", one, {
        revealed: role("a clerk"),
        evidence: { words: "it says so there", cites: { address: PAGE } },
      });
      await agrees(w, one, name.entry);
      const parts = { ann: await w.part("ann"), cy: await w.part("cy") };
      const back = await moved(w);
      assert.equal(back.opens(parts.cy), 0);
      const counted = sourcesLocked(back.sources).expungings();
      back.here.hold = true;
      // Cy may not read it, and nothing here says what it was; it goes all the same.
      const ground = { ground: "unlawful_to_hold" } as const;
      await back.done("cy", expungeDetail, { source: one, entry: name.entry, ground, reason: "it was taken" });
      assert.equal(sourcesLocked(back.sources).expungings(), counted + 1);
      back.here.hold = false;
      const [arrival] = arrivalsOf(back.capturing, id(page));
      await back.done("ann", markPaidResult, {
        document: page,
        arrived: arrival?.at ?? at(0),
        service: "Lookup",
        keep: CUT,
      });
      assert.equal(back.opens(parts.ann), 0);
      assert.equal(kept(back).includes("Rosa"), false);
      const { evidence } = await back.done("ann", readDetail, { source: one, entry: other.entry });
      assert.deepEqual(evidence?.cites, { address: CUT });
      const { history } = await back.done("cy", source, { source: one });
      assert.deepEqual(history[0]?.expunged?.by, "cy");
      // A further copy's part says that it was, so that no part of the first brings it; the reason stays with who gave it.
      const later = { cy: await back.part("cy"), ann: await back.part("ann") };
      assert.deepEqual(
        [later.cy, later.ann].map((part) => JSON.stringify(part.sources).includes("it was taken")),
        [true, false],
      );
      const further = await moved(back);
      assert.equal(further.opens(parts.ann) + further.opens(later.ann), 0);
      assert.equal(kept(further).includes("Rosa Diaz"), false);
      // Whoever keeps the holds has read on, of another, before the part comes that says that one stood.
      const another = await further.disclosed("bo", one, { readers: ["bo"], revealed: role("a spy") });
      further.here.hold = true;
      await further.done("bo", expungeDetail, { source: one, entry: another.entry, ground, reason: "it was taken" });
      const { next } = detailsExpungedUnderHold(further.sources, null, 9);
      assert.equal(further.opens(later.cy), 0);
      const under = detailsExpungedUnderHold(further.sources, next, 9).expunged;
      assert.deepEqual(
        under.map(({ by, hold }) => [by, hold]),
        [["cy", "in_place"]],
      );
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a detail expunged in the copy between comes back with no part, and a hold keeps one that a closed part holds":
    async (state, env) => {
      const w = await world(state, env);
      const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
      const publicly = { knownTo: "public", publicAt: { address: "https://news.example.com/staff" } };
      const { entry } = await w.disclosed("ann", one, publicly);
      const parts = { ann: await w.part("ann"), cy: await w.part("cy") };
      const between = await moved(w);
      assert.equal(between.opens(parts.cy), 0);
      const of = { source: one, entry, reason: "it was taken" } as const;
      const confidential = { ...of, ground: { ground: "confidential" } } as const;
      const other = await between.disclosed("bo", one, { readers: ["bo"] });
      const later = { cy: await between.part("cy") };
      assert.equal(JSON.stringify(later.cy.sources).includes("Rosa Diaz"), true);

      const next = await moved(between);
      const without = later.cy.sources.filter(({ table }) => table !== "detail");
      assert.equal(next.opens({ ...later.cy, sources: without }), 0);
      for (const [hold, code] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        next.here.hold = hold;
        refusedWith(await next.ask("cy", expungeDetail, confidential), code);
      }
      next.here.hold = false;
      await next.done("cy", expungeDetail, confidential);
      await next.done("cy", expungeDetail, { ...confidential, entry: other.entry });
      const { sources: last } = await next.part("adm");
      assert.deepEqual(
        last.filter(({ table }) => table === "gone").map(({ row }) => JSON.stringify(row).includes(entry)),
        [false, false],
      );
      // As the part of one who sees neither the source nor the entry by then.
      const marks = { inbox: [], sources: last.filter(({ table }) => table === "gone") };
      const copy = next.copy();
      for (const order of [
        [parts.cy, marks],
        [marks, parts.cy],
        [marks, parts.ann],
      ]) {
        const back = await moved(next, copy);
        for (const part of order) assert.equal(back.opens(part), 0);
        assert.equal(kept(back).includes("Rosa Diaz"), false);
      }
    },

  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  // canon:k6sc1p — A source's identity is a ladder
  "an entry that confirms a claim its member doesn't see counts as it did, and later as the source consents": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    await w.given("bo", await w.bring("bo", "a letter", { limitedTo: [TIPS] }), { source: one });
    const revealing = { how: "hostile", claimedBy: "the chair", claimedOn: "2026-12-01" };
    const claim = await w.disclosed("bo", one, { revealing, readers: ["bo"] });
    const to = { confirm: claim.entry };
    await w.done("bo", recordConsent, { source: one, to, given: at(w.clock.now()), evidence: WORDS });
    await w.disclosed("bo", one, { confirms: claim.entry, readers: ["bo", "cy"] });
    const told = async (from: World) => {
      const { rung, history } = await from.done("cy", source, { source: one });
      return [rung, history.map(({ confirmed, confirms }) => [confirmed, confirms])];
    };
    const early = await w.part("cy");
    assert.deepEqual(await told(w), ["known_to_team", [[true, null]]]);
    w.clock.advance(MINUTE);
    await w.done("bo", recordWithdrawal, { source: one, of: to, given: at(w.clock.now()), evidence: WORDS });
    const before = await told(w);
    assert.deepEqual(before, ["unknown", [[false, null]]]);
    const late = { cy: await w.part("cy"), bo: await w.part("bo") };
    assert.equal(JSON.stringify(late.cy).includes(claim.entry), false);
    const back = await moved(w);
    assert.equal(back.opens(late.cy) + back.opens(early), 0);
    assert.deepEqual(await told(back), before);
    assert.equal(back.opens(late.bo), 0);
    assert.deepEqual(await told(back), before);
    back.clock.advance(MINUTE);
    await back.done("bo", recordConsent, { source: one, to, given: at(back.clock.now()), evidence: WORDS });
    assert.deepEqual(await told(back), ["known_to_team", [[true, null]]]);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "of a document since expunged a part says who gave it, and neither who said so nor why": async (state, env) => {
    const w = await world(state, env);
    const letter = await w.bring("ann", "a letter");
    const one = (await w.given("ann", letter, "someone_new")) ?? "";
    w.clock.advance(MINUTE);
    await w.done("ann", recordWithdrawal, { source: one, of: "everything", given: at(w.clock.now()), evidence: WORDS });
    const [arrival] = value(arrivalsGiven(w.sources, await w.as("ann"), id(letter))).arrivals;
    const of = { document: id(letter), arrival: id(arrival?.arrival ?? ""), given: null };
    await w.done("ann", expungeDocument, { document: letter, ground: { ground: "unlawful_to_hold" }, reason: "found" });
    await w.settle();
    const part = await w.part("cy");
    assert.deepEqual(
      part.sources.filter(({ table }) => table === "giver").map(({ row }) => [row.source, row.by_member, row.reason]),
      [[one, null, null]],
    );
    const back = await moved(w);
    assert.equal(back.opens(part), 0);
    assert.equal(value(withdrawnOf(back.sources, await back.as("cy"), of, "public")).withdrawn, "stands");
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "who gave a document that a purge took since is left out of a part, and not counted as unread": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const letter = await w.bring("ann", "a letter");
    await w.given("ann", letter, "someone_new");
    const part = await w.part("cy");
    assert.equal(part.sources.filter(({ table }) => table === "giver").length, 1);
    const copy = w.copy();
    const back = await moved(w, copy);
    value(await back.purge());
    assert.equal(back.opens(part), 0);
    assert.equal(kept(back).includes(letter), false);
    const again = await moved(back, copy);
    assert.equal(again.opens(part), 0);
    value(await again.purge());
    assert.equal(again.opens(part), 0, "nor where it was opened before the purge");
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address that one part has cut is cut whichever part is opened first": async (state, env) => {
    const w = await world(state, env);
    const PAGE = "https://people.example.com/search?name=Rosa+Diaz";
    const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const page = await w.browsed("ann", PAGE, "a page", "member");
    const cites = { address: PAGE };
    await w.disclosed("ann", one, { revealed: role("a clerk"), evidence: { words: PAGE, cites } });
    await w.disclosed("ann", one, { revealed: role("a judge"), knownTo: "public", publicAt: cites });
    const early = await w.part("ann");
    const [arrival] = arrivalsOf(w.capturing, id(page));
    w.clock.advance(MINUTE);
    const marked = { document: page, arrived: arrival?.at ?? at(0), service: "Lookup", keep: null };
    await w.done("ann", markPaidResult, marked);
    const late = await w.part("ann");
    const copy = w.copy();
    for (const order of [
      [early, late],
      [late, early],
    ]) {
      const back = await moved(w, copy);
      for (const part of order) assert.equal(back.opens(part), 0);
      assert.equal(kept(back).includes("Rosa"), false);
    }
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  "where a part says that another gave what was stated here, both count as its giver until a member states it again":
    async (state, env) => {
      const w = await world(state, env);
      const [letter, note] = [await w.bring("ann", "a letter"), await w.bring("ann", "a note")];
      const there = (await w.given("ann", letter, "someone_new")) ?? "";
      await w.given("ann", note, { source: there });
      w.clock.advance(HOUR);
      const took = { source: there, of: "everything", given: at(w.clock.now()), evidence: WORDS } as const;
      const withdrawal = await w.done("ann", recordWithdrawal, took);
      const part = await w.part("ann");

      const back = await moved(w);
      const here = (await back.given("ann", letter, "someone_new")) ?? "";
      const name = await back.disclosed("ann", here);
      const consent = await agrees(back, here, name.entry);
      const arrival = async () => {
        const [first] = value(arrivalsGiven(back.sources, await back.as("ann"), id(letter))).arrivals;
        return first?.arrival ?? assert.fail("it never arrived");
      };
      const asked = async () => {
        const of = { document: id(letter), arrival: id(await arrival()), given: null };
        return value(withdrawnOf(back.sources, await back.as("scheduler"), of, "public"));
      };
      assert.deepEqual(await asked(), { withdrawn: "none", day: null });
      back.clock.advance(MINUTE);
      assert.equal(back.opens(part), 0);
      assert.equal((await back.sourcesOf("ann", letter)).arrivals[0]?.source, here);
      const [doubted] = await consentsOf(back, "ann", here);
      assert.deepEqual(
        doubted?.doubts.map((doubt) => [doubt.withdrawal, doubt.source, doubt.settled]),
        [[withdrawal.consent, there, null]],
      );
      assert.deepEqual(await shownTo(back, here), []);
      assert.deepEqual(await asked(), { withdrawn: "stands", day: "2026-12-22" });
      assert.deepEqual(sameGiver(back.sources, [id(letter), id(note)]), [[letter, note]]);

      // A consent of the other ends it only once a member said that it holds.
      back.clock.advance(MINUTE);
      await agrees(back, here, name.entry);
      assert.equal((await asked()).withdrawn, "stands");
      const said = { source: here, consent: consent.consent, withdrawal: withdrawal.consent } as const;
      await back.done("ann", settleConsent, { ...said, holds: "consent", reason: "I asked them again" });
      assert.deepEqual(await asked(), { withdrawn: "ended", day: null });
      back.clock.advance(MINUTE);
      await back.given("ann", letter, { source: here });
      assert.deepEqual(await asked(), { withdrawn: "none", day: null });
      assert.deepEqual(sameGiver(back.sources, [id(letter), id(note)]), []);
    },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "one who presented the same secret under another id took back what either gave": async (state, env) => {
    const w = await world(state, env);
    const memo = await w.pulled("ann", (await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const part = await w.part("ann");
    const back = await moved(w);
    const list = await back.pulled("ann", (await back.knocked("a list", { secret: { own: SECRET } })).receipt);
    assert.equal(back.opens(part), 0);
    assert.deepEqual(sameGiver(back.sources, [id(memo), id(list)]), [[memo, list]]);
    back.clock.advance(MINUTE);
    const of = async (document: string) => {
      const [first] = value(arrivalsGiven(back.sources, await back.as("ann"), id(document))).arrivals;
      const which = { document: id(document), arrival: id(first?.arrival ?? ""), given: null };
      return value(withdrawnOf(back.sources, await back.as("ann"), which, "public")).withdrawn;
    };
    const [item] = await back.items("ann", { kind: "knock" });
    const now = at(back.clock.now());
    await back.done("ann", recordWithdrawal, {
      source: item?.source ?? "",
      of: "everything",
      given: now,
      evidence: WORDS,
    });
    assert.deepEqual([await of(memo), await of(list)], ["stands", "stands"]);
    assert.deepEqual(withdrawalsWaiting(back.sources, [id(memo), id(list)]), []);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the words that show a document genuine come back to whoever sees it, cut as here, and not once it is gone": async (
    state,
    env,
  ) => {
    const PAGE = "https://people.example.com/search/rosa-diaz-41";
    const CUT = "https://people.example.com/search/rosa";
    const w = await world(state, env);
    const page = await w.fetched("ann", PAGE, "Rosa Diaz, 41");
    const [memo, letter, slip, list] = [
      await w.bring("ann", "a memo"),
      await w.bring("ann", "a letter", { limitedTo: [TIPS] }),
      await w.bring("ann", "a slip"),
      await w.bring("ann", "a list"),
    ];
    const shown = { by: "public_copy", who: PAGE, how: "it reads the same" } as const;
    for (const document of [memo, letter, slip, list])
      await w.done("ann", recordShownGenuine, { document, shown, reason: `I compared the ${document}` });
    await w.done("ann", recordShownGenuine, { document: memo, shown: null, reason: "It was another" });
    await w.done("ann", recordShownGenuine, { document: memo, shown, reason: PAGE });

    const offered = sourcesLocked(w.sources);
    const remove = (from: World, document: string) =>
      from.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "found" });
    await w.settle();
    const counted = offered.expungings();
    await remove(w, list);
    assert.equal(offered.expungings(), counted + 1, "from the moment it is gone");
    const [ann, cy] = [await w.part("ann"), await w.part("cy")];
    const wordsIn = ({ sources }: typeof ann) =>
      sources.filter(({ table }) => table === "genuine_words").map(({ row }) => row.document);
    assert.deepEqual(wordsIn(ann).sort(), [memo, memo, memo, letter, slip].sort());
    assert.deepEqual(wordsIn(cy).sort(), [memo, memo, memo, slip].sort());
    await w.settle();
    assert.equal(offered.expungings(), counted + 1, "and as what was said of it is removed");

    const back = await moved(w);
    const told = async (who: CallerName, document: string) =>
      (await back.done(who, shownGenuineStated, { document, ...ALL })).items.map((one) => [one.shown, one.reason]);
    const closed = { by: "public_copy", who: null, how: null };
    assert.deepEqual(await told("cy", memo), [
      [closed, null],
      [null, null],
      [closed, null],
    ]);
    const [arrival] = arrivalsOf(back.capturing, id(page));
    const marked = { document: page, arrived: arrival?.at ?? at(0), service: "Lookup", keep: CUT };
    await back.done("ann", markPaidResult, marked);
    // Gone, though what was said of it is still to be removed.
    await back.settle();
    await remove(back, slip);
    const { next } = attributionsChanged(back.sources, null, 200);
    assert.equal(back.opens(cy), 0);
    const cut = { ...shown, who: CUT };
    const open = [
      [cut, CUT],
      [null, "It was another"],
      [cut, `I compared the ${memo}`],
    ];
    assert.deepEqual(await told("cy", memo), open);
    assert.deepEqual(await told("ann", letter), [[closed, null]]);
    assert.deepEqual((await back.attribution(memo)).genuine, { shown: cut, by: "ann" });
    const changed = attributionsChanged(back.sources, next, 200).changed.map(({ document }) => document);
    assert.deepEqual(changed, [memo]);
    for (const _ of ["once", "again"]) {
      assert.equal(back.opens(ann), 0);
      assert.deepEqual(await told("cy", memo), open);
      assert.deepEqual(await told("bo", letter), [[cut, `I compared the ${letter}`]]);
      assert.deepEqual(
        [`I compared the ${slip}`, `I compared the ${list}`, PAGE].map((one) => kept(back).includes(one)),
        [false, false, false],
      );
    }
    await back.settle();
    assert.equal(back.opens(ann), 0);
    assert.equal(kept(back).includes(`I compared the ${slip}`), false);
  },
});
