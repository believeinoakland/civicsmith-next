// What a member's part of a team's copy holds of the inbox, and what becomes of it in a new Civicsmith, where the parts
// are opened one after another.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { ExpungeGround, LockedRow } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answersHeld,
  cutInReasons,
  discardItems,
  expungedUnderHold,
  expungeItem,
  gatekeeper,
  inboxLocked,
  itemsChanged,
  itemsKnown,
  makeSender,
  pullItem,
  recordAnswerItem,
  returnItem,
  type SourceId,
  senderBySecret,
  senderOf,
  setGatekeeper,
  takeAnswer,
  waitingFile,
} from "../../contract.ts";
import {
  at,
  DAY,
  KEY,
  kept,
  MINUTE,
  moved,
  refusedWith,
  SECRET,
  STATED,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const OTHER = "another secret, as long as that";
/** The key of another installation, which begins with a mark of byte order: it is to come back exactly. */
const ELSEWHERE = "\u{FEFF}the key of another installation, long enough";
/** Whom each sender is told to be one with, and what that is where all of them are one. */
const sameAs = (w: World, senders: readonly SourceId[]) => senders.map((one) => senderOf(w.inbox, one)?.same);
const oneOf = (senders: readonly SourceId[]) => senders.map((one) => senders.filter((other) => other !== one));
const discard = (w: World, item: string, reason = "nothing in it") =>
  w.done("bo", discardItems, { items: [item], reason });
const remove = (w: World, item: string, ground: ExpungeGround = UNLAWFUL) =>
  w.done("bo", expungeItem, { item, ground, reason: "found out" });

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  "each part holds what its member may see and no word of the rest, and brings that back to whoever saw it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.done("adm", setGatekeeper, { on: true });
    const open = await w.knocked("a memo", { note: "page two", contact: "ask for Sam", secret: { own: SECRET } });
    const limited = await w.knocked("a list", { note: "for you alone", secret: { own: SECRET } });
    await w.pulled("ann", limited.receipt, [TIPS], TIPS);
    const other = await w.knocked("a scrap");
    w.clock.advance(MINUTE);
    await discard(w, other.receipt);
    const stated = w.write((tx) => makeSender(w.inbox, tx));
    w.here.seers.set(stated, ["ann"]);
    const source = (await w.sourceBy(open.receipt)) as SourceId;
    const about = "entry-1" as never;
    w.here.seers.set(about, ["ann"]);
    value(takeAnswer(w.answers, await w.as("operator"), [{ source, to: { confirm: about }, answer: "consent" }]));
    const [answer] = (await w.items("ann", { kind: "answer" })).map(({ item }) => item);
    const seen = { ann: await w.items("ann"), cy: await w.items("cy") };
    for (const who of ["ann", "cy"] as const)
      assert.deepEqual(inboxLocked(w.inbox).seen(await w.as(who)), await w.part(who), "away or not, the same");
    for (const who of ["run", "scheduler", "operator"] as const)
      assert.deepEqual(inboxLocked(w.inbox).seen(await w.as(who)), []);

    const { w: back, parts } = await moved(w, ["ann", "cy"]);
    const { ann, cy } = parts;
    for (const trace of [limited.receipt, "for you alone", stated, String(answer)])
      assert.deepEqual([JSON.stringify(cy).includes(trace), JSON.stringify(ann).includes(trace)], [false, true], trace);
    for (const row of cy)
      assert.deepEqual(
        ann.find(({ table, key }) => table === row.table && key === row.key),
        row,
      );
    // Until a part is opened nothing says that there was any.
    assert.equal((await back.done("cy", gatekeeper, {})).on, true, "that travels in every copy");
    assert.deepEqual(await back.items("ann"), []);
    assert.deepEqual(senderBySecret(back.inbox, SECRET), []);
    back.here.seers.set(stated, ["ann"]).set(about, ["ann"]);
    const stayed = (items: typeof seen.ann) =>
      items.map((one) => ({ ...one, fileStayed: one.file !== null && one.document === null }));
    assert.equal(back.putBack(cy), 0);
    assert.deepEqual(await back.items("ann"), stayed(seen.cy));
    assert.equal(back.putBack(ann), 0);
    assert.deepEqual(await back.items("ann"), stayed(seen.ann));
    assert.deepEqual(await back.items("cy"), stayed(seen.cy));
    assert.equal(senderOf(back.inbox, stated)?.source, stated);
    assert.deepEqual(senderBySecret(back.inbox, SECRET), [source]);
    assert.equal(itemsKnown(back.inbox, { item: limited.receipt })[0]?.filed?.by, "ann");
    // The file that waited can be neither looked at nor pulled.
    refusedWith(waitingFile(back.inbox, await back.as("bo"), open.receipt), "item_standing");
    const pull = { item: open.receipt, stated: STATED, reason: "worth reading" };
    refusedWith(await back.ask("bo", pullItem, pull), "item_standing");
    // Opened again it comes to the same, and what can't be read is left out and counted.
    const { next } = itemsChanged(back.inbox, null, 99);
    const before = kept(back);
    assert.equal(back.putBack([...cy, ...ann]), 0);
    const [first] = cy as [LockedRow];
    assert.equal(
      back.putBack([
        { ...first, row: { ...first.row, more: 1 } },
        { ...first, table: "another" },
      ]),
      2,
    );
    assert.equal(kept(back), before);
    assert.deepEqual(itemsChanged(back.inbox, next, 99).changed, []);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  "what was returned, expunged, cleared or cut back here stays so when the next part is opened": async (state, env) => {
    const w = await world(state, env);
    const PAGE = "https://people.example.com/search?name=Rosa+Diaz";
    const CUT = "https://people.example.com/search";
    const [returned, expunged, cleared, reason] = [
      (await w.knocked("one")).receipt,
      (await w.knocked("two", { note: "from my desk" })).receipt,
      (await w.knocked("three", { note: "worth nothing" })).receipt,
      (await w.knocked("four")).receipt,
    ];
    const pulled = (await w.knocked("five", { note: "from the harbor" })).receipt;
    const document = await w.pulled("bo", pulled);
    await discard(w, returned);
    await discard(w, reason, PAGE);
    const { w: back, parts } = await moved(w, ["ann", "bo", "cy"]);
    // Two items come only with the second part, as those do that the first part's member can't see.
    const without = parts.ann.filter(({ key }) => key !== reason && key !== pulled);
    assert.equal(back.putBack(without), 0);
    await back.done("bo", returnItem, { item: returned, reason: "I read it again" });
    await remove(back, expunged);
    await discard(back, cleared);
    await back.wait(3 * DAY);
    back.write((tx) => cutInReasons(back.inbox, tx, PAGE, CUT));
    await back.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "found out" });
    assert.equal(back.putBack(parts.bo), 0);
    assert.equal((await back.itemOf("cy", reason)).handled?.reason, CUT);
    assert.equal(kept(back).includes(PAGE), false);
    const gone = await back.itemOf("cy", pulled);
    assert.deepEqual([gone.status, gone.words, gone.expunged?.by], ["expunged", null, "ann"]);
    await back.wait(5 * DAY);
    assert.equal(back.putBack(parts.cy), 0);
    await back.settle();
    const now = await back.items("cy");
    assert.deepEqual(
      now.map(({ item, status }) => [item, status]).sort(),
      [
        [returned, "new"],
        [expunged, "expunged"],
        [pulled, "expunged"],
      ].sort(),
    );
    for (const words of ["from my desk", "worth nothing", "from the harbor"])
      assert.equal(kept(back).includes(words), false, words);
    // Of what was put back and cleared since, a further copy says that it was, so that no part of the first brings it.
    const { w: further, parts: later } = await moved(back, ["ann"]);
    assert.equal(further.putBack(later.ann), 0);
    assert.equal(further.putBack(parts.ann), 0);
    assert.deepEqual((await further.items("ann")).map(({ item }) => item).sort(), [returned, expunged, pulled].sort());
    assert.equal((await further.itemOf("ann", returned)).status, "new");
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  // canon:e7sb3z — A source with no account consents by presenting their secret
  // canon:t0cxsk — No secret is ever written into the record
  "a withdrawal that waited holds again once its part is opened, a source is known by their secret there under any key, and senders of one secret are told as the same":
    async (state, env) => {
      const w = await world(state, env);
      const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
      const other = await w.knocked("a card", { secret: { own: OTHER } });
      const source = (await w.sourceBy(receipt)) as SourceId;
      const withdrawal = { source, to: "everything", answer: "withdraw" } as const;
      value(takeAnswer(w.answers, await w.as("operator"), [withdrawal]));
      const sentAt = at(w.clock.now());
      const { w: back, parts } = await moved(w, ["ann"]);
      const there = await back.knocked("a list", { secret: { own: SECRET } });
      const meanwhile = (await back.sourceBy(there.receipt)) as SourceId;
      assert.notEqual(meanwhile, source);
      assert.equal(back.putBack(parts.ann), 0);
      assert.deepEqual(
        answersHeld(back.answers, null).map(({ item: _, ...each }) => each),
        [{ ...withdrawal, first: sentAt, last: sentAt, waits: true, opened: at(back.clock.now()) }],
      );
      assert.deepEqual(senderBySecret(back.inbox, SECRET), [meanwhile, source]);
      assert.deepEqual(
        [senderOf(back.inbox, source)?.same, senderOf(back.inbox, meanwhile)?.same],
        [[meanwhile], [source]],
      );
      assert.deepEqual(
        itemsKnown(back.inbox, { source }).map(({ item }) => item),
        [receipt, answersHeld(back.answers, null)[0]?.item, there.receipt],
      );
      // What the secret says is said by both, and counts as one answer.
      const both = senderBySecret(back.inbox, SECRET).map((one) => ({ ...withdrawal, source: one }));
      value(takeAnswer(back.answers, await back.as("operator"), both));
      assert.equal(answersHeld(back.answers, null).length, 2);
      // Under another key nobody from before is known, and a secret makes a new sender, until the part is opened.
      const named = senderOf(back.inbox, source)?.pseudonym;
      const { w: elsewhere, parts: later } = await moved(back, ["ann"], { secretKey: ELSEWHERE });
      const early = await elsewhere.knocked("a scrap", { secret: { own: SECRET } });
      const third = (await elsewhere.sourceBy(early.receipt)) as SourceId;
      const all = [third, meanwhile, source];
      assert.deepEqual(senderBySecret(elsewhere.inbox, SECRET), [third]);
      assert.equal(elsewhere.putBack(later.ann), 0);
      assert.deepEqual(senderBySecret(elsewhere.inbox, SECRET), all);
      const known = senderOf(elsewhere.inbox, source);
      assert.deepEqual([known?.pseudonym, known?.answers, known?.same], [named, true, [meanwhile]]);
      // Whoever comes back is told the name they had, and once the secret came again all of them are one.
      const again = await elsewhere.knocked("a letter", { secret: { own: OTHER } });
      assert.equal(again.pseudonym, other.pseudonym);
      const { next } = itemsChanged(elsewhere.inbox, null, 99);
      assert.equal((await elsewhere.knocked("a map", { secret: { own: SECRET } })).pseudonym, early.pseudonym);
      assert.deepEqual(sameAs(elsewhere, all), oneOf(all));
      // Each of them now has the items of all, that of the knock which showed it among them.
      const theirs = itemsKnown(elsewhere.inbox, { source }).map(({ item }) => item);
      assert.deepEqual(
        itemsChanged(elsewhere.inbox, next, 99)
          .changed.map(({ item }) => item)
          .sort(),
        theirs.sort(),
      );
      const before = kept(elsewhere);
      assert.equal(before.includes(KEY), false, "the earlier key stands sealed");
      assert.equal(elsewhere.putBack(later.ann), 0);
      assert.equal(kept(elsewhere), before);
      // A second move carries both keys, and an answer that is taken for several shows that they are one.
      const { w: further, parts: last } = await moved(elsewhere, ["ann"], {
        secretKey: "the key of a third installation, long enough",
      });
      const late = (await further.sourceBy(
        (
          await further.knocked("a note", { secret: { own: SECRET } })
        ).receipt,
      )) as SourceId;
      const altered = last.ann.map((one) =>
        one.row.key === KEY ? { ...one, row: { ...one.row, key: `${KEY}, altered` } } : one,
      );
      assert.equal(further.putBack(altered), 1);
      assert.deepEqual(senderBySecret(further.inbox, OTHER), []);
      assert.equal(further.putBack(last.ann), 0);
      assert.equal(senderBySecret(further.inbox, OTHER).length, 1);
      const every = senderBySecret(further.inbox, SECRET);
      assert.deepEqual(every, [late, ...all]);
      const answer = every.map((one) => ({ ...withdrawal, source: one }));
      value(takeAnswer(further.answers, await further.as("operator"), answer));
      assert.deepEqual(sameAs(further, every), oneOf(every));
      // Where the installation's own key was replaced the earlier ones are lost with it, until a part brings them again.
      const replaced = await world(state, env, {
        startedAt: further.clock.now(),
        secretKey: "a key in place of the third one, long enough",
      });
      assert.deepEqual(senderBySecret(replaced.inbox, OTHER), []);
      assert.equal(replaced.putBack(last.ann), 0);
      assert.equal(senderBySecret(replaced.inbox, OTHER).length, 1);
    },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  // canon:e7sb3z — A source with no account consents by presenting their secret
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "senders of one secret are one in whatever order parts and the secret come, each of whom is told of, and stay known where the key of one digest is lost":
    async (state, env) => {
      const w = await world(state, env);
      const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
      const one = (await w.sourceBy(receipt)) as SourceId;
      const { w: between, parts } = await moved(w, ["ann"]);
      const { receipt: list } = await between.knocked("a list", { secret: { own: SECRET } });
      const two = (await between.sourceBy(list)) as SourceId;
      const { next } = itemsChanged(between.inbox, null, 99);
      assert.equal(between.putBack(parts.ann), 0);
      const told = itemsChanged(between.inbox, next, 99).changed.map(({ item }) => item);
      assert.equal(told.includes(list as (typeof told)[number]), true, "whoever was here is told of too");

      const { w: back, parts: both } = await moved(between, ["ann"], { secretKey: ELSEWHERE });
      const { receipt: scrap } = await back.knocked("a scrap", { secret: { own: SECRET } });
      const three = (await back.sourceBy(scrap)) as SourceId;
      // One member's part has the one of them, and another's the other.
      const without = (source: SourceId, item: string) =>
        both.ann.filter(({ key, row }) => key !== source && key !== item && row.item !== item);
      assert.equal(back.putBack(without(two, list)), 0);
      await back.knocked("a card", { secret: { own: SECRET } });
      assert.equal(back.putBack(without(one, receipt)), 0);
      const all = [three, one, two];
      assert.deepEqual(sameAs(back, all), oneOf(all));

      const last = await back.part("ann");
      const replaced = await world(state, env, {
        startedAt: back.clock.now(),
        secretKey: "a key in place of that one, long enough",
      });
      assert.deepEqual(senderBySecret(replaced.inbox, SECRET), []);
      assert.equal(replaced.putBack(both.ann), 0);
      assert.deepEqual(senderBySecret(replaced.inbox, SECRET), all);
      assert.equal(senderOf(replaced.inbox, one)?.answers, true);
      // And so in a further installation, by the part of whoever sees them.
      const { w: further } = await moved(replaced, [], { secretKey: "the key of a further one, long enough" });
      assert.equal(further.putBack(last), 0);
      assert.deepEqual(sameAs(further, all), oneOf(all));
      assert.equal(senderBySecret(further.inbox, SECRET).length, all.length);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what was removed is told on to whoever holds the bytes yet, and its reason stays with who gave it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a list");
    await w.pulled("bo", receipt, [TIPS]);
    const document = await w.bring("cy", "a list");
    w.here.hold = true;
    await remove(w, receipt, { ground: "court_order", order: "24-1181" });
    const told = async (from: World) =>
      (await from.notices("cy")).map(({ subject, detail, raised }) => [subject.id, detail.code, raised?.at]);
    const before = await told(w);
    assert.deepEqual(
      before.map(([subject, code]) => [subject, code]),
      [[document, "court_order"]],
    );
    const { w: back, parts } = await moved(w, ["ann", "bo", "cy"]);
    assert.equal(JSON.stringify(parts.bo).includes("found out"), true);
    assert.equal(JSON.stringify(parts.ann).includes("found out"), false);
    // Cy may see neither the item nor what the order is.
    for (const trace of [receipt, "24-1181", "found out"])
      assert.equal(JSON.stringify(parts.cy).includes(trace), false, trace);
    // The name stands in quotes, since an id drawn by chance may hold its two letters.
    assert.doesNotMatch(JSON.stringify(parts.cy), /"bo\\?"/);
    assert.deepEqual(await told(back), []);
    assert.equal(back.putBack(parts.cy), 0);
    assert.deepEqual(await told(back), before);
    assert.equal(back.putBack(parts.ann), 0);
    assert.deepEqual(expungedUnderHold(back.inbox, null, 9).expunged, []);
    // Whoever keeps the holds has read on, of another, before the part comes that says that one stood.
    back.here.hold = true;
    await remove(back, (await back.knocked("a scrap")).receipt);
    const { next } = expungedUnderHold(back.inbox, null, 9);
    assert.equal(back.putBack(parts.bo), 0);
    assert.equal(back.putBack(parts.cy), 0);
    assert.deepEqual(
      expungedUnderHold(back.inbox, next, 9).expunged.map(({ ground, by, hold }) => [ground, by, hold]),
      [["court_order", "bo", "in_place"]],
    );
    assert.deepEqual(await told(back), before);
    assert.equal(itemsKnown(back.inbox, { item: receipt })[0]?.gone, true);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "no part brings back an item expunged in the copy between, though its member could see it once and is told no more":
    async (state, env) => {
      const w = await world(state, env);
      const links = Array.from({ length: 12 }, (_, at) => `https://a${at}.example.com/x`).join("\n");
      const { receipt } = await w.knocked(links, { note: "from my desk", contact: "ask for Sam" });
      const document = await w.pulled("bo", receipt);
      const { w: between, parts } = await moved(w, ["bo", "cy"]);
      assert.equal(between.putBack(parts.bo), 0);
      await between.limited("bo", document, [TIPS]);
      await remove(between, receipt);
      const later = { bo: await between.part("bo"), cy: await between.part("cy") };
      const row = later.bo.find(({ table }) => table === "item")?.row;
      assert.deepEqual([row?.item, row?.links_only], [receipt, 0], "nothing says what it was");
      // Cy, who sees it no longer, learns that one was, and neither which nor whose act it was.
      assert.deepEqual(
        later.cy.map(({ table, row }) => [table, JSON.stringify(row).includes(receipt)]),
        [
          ["source", false],
          ["gone", false],
        ],
      );
      const copy = between.copy();
      for (const order of [
        [parts.cy, later.cy, later.bo],
        [later.bo, parts.cy, later.cy],
        [later.cy, later.bo, parts.cy],
      ]) {
        const { w: further } = await moved(between, [], {}, copy);
        for (const part of order) {
          assert.equal(further.putBack(part), 0);
          if (part !== order[0]) assert.equal(kept(further).includes("from my desk"), false);
        }
        const { status, words, expunged } = await further.itemOf("bo", receipt);
        assert.deepEqual([status, words, expunged?.by], ["expunged", null, "bo"]);
      }
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a later copy's part undoes neither an expunging here nor a withdrawal sent here since, and a cut in it holds":
    async (state, env) => {
      const w = await world(state, env);
      const PAGE = "https://people.example.com/search?name=Rosa+Diaz";
      const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
      const source = (await w.sourceBy(receipt)) as SourceId;
      const withdrawal = { source, to: "everything", answer: "withdraw" } as const;
      value(takeAnswer(w.answers, await w.as("operator"), [withdrawal]));
      const item = answersHeld(w.answers, null)[0]?.item ?? assert.fail("none waits");
      const [set, reason] = [(await w.knocked("a scrap")).receipt, (await w.knocked("a list")).receipt];
      await discard(w, set);
      const { w: between, parts } = await moved(w, ["ann"]);
      assert.equal(between.putBack(parts.ann), 0);
      await discard(between, reason, PAGE);
      const early = await between.part("ann");
      between.clock.advance(MINUTE);
      const ctx = await between.as("ann");
      between.write((tx) => {
        value(recordAnswerItem(between.answers, tx, ctx, item, "read"));
        cutInReasons(between.inbox, tx, PAGE, "https://people.example.com/search");
      });
      await between.wait(6 * DAY + 23 * 60 * MINUTE);
      const { w: back, parts: late } = await moved(between, ["bo"]);
      assert.equal(back.putBack(early), 0);
      await remove(back, set);
      value(takeAnswer(back.answers, await back.as("operator"), [withdrawal]));
      const counted = inboxLocked(back.inbox).expungings();
      const cleared = {
        item: set,
        kind: "knock",
        about: null,
        source: null,
        answer_to: null,
        at: at(back.clock.now()),
      };
      const sender = early.find(({ key }) => key === set)?.row.source ?? null;
      const more = { table: "cleared", key: set, row: { ...cleared, source: sender } };
      assert.equal(back.putBack([...late.bo.filter(({ key }) => key !== set), more]), 0);
      assert.equal(inboxLocked(back.inbox).expungings(), counted);
      assert.equal((await back.itemOf("ann", set)).status, "expunged");
      assert.deepEqual(
        answersHeld(back.answers, null).map((one) => [one.item, one.waits]),
        [[item, true]],
      );
      assert.equal(kept(back).includes("Rosa"), false);
    },

  // canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
  "the gatekeeper leaves a file alone whose like stayed behind in a team's copy": async (state, env) => {
    const w = await world(state, env);
    await w.knocked("the only one there is");
    const { w: back, parts } = await moved(w, ["ann"]);
    assert.equal(back.putBack(parts.ann), 0);
    await back.done("adm", setGatekeeper, { on: true });
    const { receipt } = await back.knocked("the only one there is");
    await back.settle();
    assert.equal((await back.itemOf("ann", receipt)).status, "new");
  },

  // canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a later copy's part governs over an earlier one's, but for what was done here since; what was pulled stays so":
    async (state, env) => {
      const w = await world(state, env);
      const [filed, set, emptied] = [
        (await w.knocked("one")).receipt,
        (await w.knocked("two")).receipt,
        (await w.knocked("three", { note: "from my desk" })).receipt,
      ];
      const early = await w.part("bo");
      const counted = inboxLocked(w.inbox).expungings();
      w.clock.advance(MINUTE);
      const document = await w.pulled("bo", filed);
      await discard(w, set);
      await remove(w, emptied);
      assert.equal(inboxLocked(w.inbox).expungings(), counted + 1);
      const { w: back, parts } = await moved(w, ["bo"]);
      assert.equal(back.putBack(early), 0);
      const stand = async () => {
        const items = await Promise.all([filed, set, emptied].map((item) => back.itemOf("cy", item)));
        return items.map(({ status, handled, document }) => [status, handled?.act, document]);
      };
      assert.deepEqual(await stand(), Array(3).fill(["new", undefined, null]));
      await discard(back, filed);
      assert.equal(back.putBack(parts.bo), 0);
      const now = [
        ["handled", "pulled", document],
        ["discarded", "discarded", null],
        ["expunged", undefined, null],
      ];
      assert.deepEqual(await stand(), now);
      assert.equal(kept(back).includes("from my desk"), false);
      assert.equal(back.putBack(early), 0);
      assert.deepEqual(await stand(), now);
    },
});
