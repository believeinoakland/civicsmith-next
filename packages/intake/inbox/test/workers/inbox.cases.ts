// The inbox as members see it: its orders and pages, what each may see of it, and what they do with an item.
import assert from "node:assert/strict";
import { observationsOf } from "@civicsmith/intake-capture";
import { heldDocument } from "@civicsmith/intake-review";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindInboxKind,
  boundOfKind,
  discardItems,
  fileItem,
  gatekeeper,
  type InboxItem,
  inbox,
  inboxItem,
  itemRecorded,
  itemsKnown,
  itemsWaiting,
  pullItem,
  receiveItem,
  returnItem,
  setGatekeeper,
  waitingFile,
} from "../../contract.ts";
import {
  actor,
  at,
  bytesOf,
  DAY,
  DUES,
  EVERYTHING,
  HOUR,
  id,
  kept,
  MINUTE,
  refusedWith,
  SECRET,
  STATED,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const discard = (w: World, ...items: readonly string[]) =>
  w.done("bo", discardItems, { items, reason: "nothing in it" });
const PULL = { stated: STATED, reason: "worth reading" } as const;
const ids = (items: readonly { readonly item: string }[]): readonly string[] => items.map(({ item }) => item);

export const Cases = casesObject({
  // canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  // canon:hpw9ba — The capturing member is never recorded as the source
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  "pulling files the material as held, from an unnamed sender, with their note and never their contact": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { note: "look at page two", contact: "ask for Sam" });
    w.clock.advance(HOUR);
    const { item, filed } = await w.done("bo", pullItem, { item: receipt, ...PULL });
    assert.deepEqual([item, filed.outcome], [receipt, "captured"]);
    const held = await w.done("cy", heldDocument, { document: filed.document });
    assert.deepEqual([held.state, held.note, held.capture], ["collected", "look at page two", sha256("a memo")]);
    const elsewhere = JSON.stringify(
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'")
        .toArray()
        .filter(({ name }) => !String(name).includes("intake_inbox"))
        .map(({ name }) => state.storage.sql.exec(`SELECT * FROM "${String(name)}"`).toArray()),
    );
    assert.equal(elsewhere.includes("ask for Sam"), false);
    assert.ok(elsewhere.includes(receipt), "the receipt is what names the sender");
    const shown = await w.itemOf("cy", receipt);
    assert.deepEqual(
      [shown.status, shown.handled, shown.document, shown.contact],
      [
        "handled",
        { act: "pulled", by: { member: "bo" }, at: at(w.clock.now()), reason: "worth reading" },
        filed.document,
        "ask for Sam",
      ],
    );
    assert.deepEqual(
      itemsKnown(w.inbox, { document: id(filed.document) }).map((one) => [one.item, one.source, one.filed?.by]),
      [[receipt, shown.source, "bo"]],
    );
    refusedWith(await w.ask("bo", pullItem, { item: receipt, ...PULL }), "item_standing");
  },

  // canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
  "a refused pull changes nothing, and what the record holds already is a second sighting": async (state, env) => {
    const w = await world(state, env);
    const held = await w.bring("ann", "a memo");
    const { receipt } = await w.knocked("a memo");
    const pull = (stated: object) =>
      w.ask("bo", pullItem, { item: receipt, stated: { ...STATED, ...stated }, reason: "worth reading" });
    refusedWith(await pull({ letter: "A" }), "letter_malformed");
    refusedWith(await pull({ purpose: { question: null, project: DUES } }), "purpose_unknown");
    refusedWith(await pull({ limitedTo: [TIPS] }), "held_openly");
    refusedWith(await pull({ limitedTo: [] }), "restriction_malformed");
    assert.equal((await w.itemOf("bo", receipt)).status, "new");
    assert.deepEqual(w.here.forgotten, []);
    const { filed } = await w.done("bo", pullItem, { item: receipt, ...PULL });
    assert.deepEqual([filed.outcome, filed.document], ["already_held", held]);
    const { items } = await w.done("bo", observationsOf, { document: held, after: null, limit: 5 });
    assert.deepEqual(
      items.map(({ route }) => route),
      ["doorbell"],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:m3nb22 — A count is a disclosure
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
  "a knock pulled for named projects is absent for everyone else, in every list": async (state, env) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const second = await w.knocked("two", { secret: { own: SECRET } });
    const document = await w.pulled("bo", first.receipt, [TIPS], TIPS);
    assert.deepEqual(ids(await w.items("cy")), [second.receipt]);
    assert.deepEqual(ids(await w.items("adm")), [second.receipt]);
    refusedWith(await w.ask("cy", inboxItem, { item: first.receipt }), "item_unknown");
    const [tried] = await w.done("cy", discardItems, { items: [first.receipt], reason: "x" });
    refusedWith(tried?.outcome ?? {}, "item_unknown");
    assert.equal((await w.itemOf("bo", first.receipt)).project, TIPS);
    // Opened to the team, it is there for everyone, its project still told only to those in it.
    await w.opened("bo", document);
    assert.deepEqual([(await w.itemOf("cy", first.receipt)).project, (await w.items("cy")).length], [null, 2]);
  },

  // canon:tgj7tp — The doorbell's inbox, as members see it
  "the inbox sorts by when, status, secret and project, either way, ties by the newest and no project last": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const receipts: string[] = [];
    for (const given of [{}, { secret: "make_one" }, {}, {}]) {
      receipts.push((await w.knocked(`tip ${receipts.length}`, given)).receipt);
      w.clock.advance(MINUTE);
    }
    const [a, b, c, d] = receipts as [string, string, string, string];
    await w.pulled("ann", a, null, DUES);
    await w.pulled("ann", c, null, TIPS);
    await discard(w, d);
    const order = async (order: string, descending = false) => ids(await w.items("ann", { order, descending }));
    assert.deepEqual(await order("received"), [a, b, c, d]);
    assert.deepEqual(await order("received", true), [d, c, b, a]);
    assert.deepEqual(await order("status"), [b, c, a, d]);
    assert.deepEqual(await order("status", true), [d, c, a, b]);
    assert.deepEqual(await order("secret"), [d, c, a, b]);
    assert.deepEqual(await order("secret", true), [b, d, c, a]);
    assert.deepEqual(await order("project"), [c, a, d, b]);
    assert.deepEqual(await order("project", true), [a, c, d, b]);
    // Someone who may not see the first project is told of none, so the item stands with those that have none.
    assert.deepEqual(ids(await w.items("bo", { order: "project" })), [c, d, b, a]);
    assert.deepEqual(ids(await w.items("ann", { status: "handled" })), [a, c]);
    assert.deepEqual(await w.items("ann", { kind: "answer" }), []);
  },

  // canon:tgj7tp — The doorbell's inbox, as members see it
  "every order pages over each item once, though one is handled between two pages": async (state, env) => {
    const w = await world(state, env);
    const all: string[] = [];
    for (let i = 0; i < 7; i += 1) all.push((await w.knocked(`tip ${i}`)).receipt);
    for (const order of ["received", "status", "secret", "project"] as const)
      for (const descending of [false, true]) {
        const seen: string[] = [];
        let after: string | null = null;
        do {
          const page: { readonly items: readonly { readonly item: string }[]; readonly next: string | null } =
            await w.done("ann", inbox, { ...EVERYTHING, order, descending, after, limit: 3 });
          seen.push(...ids(page.items));
          after = page.next;
        } while (after !== null);
        assert.deepEqual([...seen].sort(), [...all].sort(), `${order} ${descending}`);
      }
    const { items, next } = await w.done("ann", inbox, { ...EVERYTHING, limit: 3 });
    await discard(w, items[2]?.item ?? "");
    const rest = await w.done("ann", inbox, { ...EVERYTHING, after: next, limit: 9 });
    assert.equal(items.length + rest.items.length, 7);
    refusedWith(await w.ask("ann", inbox, { ...EVERYTHING, after: next, descending: true }), "position_malformed");
    refusedWith(await w.ask("ann", inbox, { ...EVERYTHING, after: "3" }), "position_malformed");
  },

  // canon:5jebps — The member reads the inbox and moves the material into the record, or discards it, with a reason
  // canon:tyc11w — Move a knock into the record, or discard it
  "a discarded item stays with who, when and why, and one returned is new again and can be pulled": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [await w.knocked("one"), await w.knocked("two")];
    const outcomes = await discard(w, one.receipt, "INBX-none", two.receipt, one.receipt);
    assert.deepEqual(
      outcomes.map(({ item, outcome }) => [item, outcome.ok ? outcome.value.clears : outcome.code]),
      [
        [one.receipt, at(w.clock.now() + 7 * DAY)],
        ["INBX-none", "item_unknown"],
        [two.receipt, at(w.clock.now() + 7 * DAY)],
        [one.receipt, "item_standing"],
      ],
    );
    const shown = await w.itemOf("cy", one.receipt);
    assert.deepEqual(
      [shown.status, shown.handled?.act, shown.handled?.by, shown.handled?.reason],
      ["discarded", "discarded", { member: "bo" }, "nothing in it"],
    );
    refusedWith(await w.ask("bo", pullItem, { item: one.receipt, ...PULL }), "item_standing");
    const back = await w.done("cy", returnItem, { item: one.receipt, reason: "I read it again" });
    assert.deepEqual([back.status, back.handled?.act, back.handled?.reason], ["new", "returned", "I read it again"]);
    refusedWith(await w.ask("cy", returnItem, { item: one.receipt, reason: "x" }), "item_standing");
    await w.pulled("cy", one.receipt);
    await w.wait(8 * DAY);
    assert.deepEqual(ids(await w.items("ann")), [one.receipt]);
  },

  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  "the file that waits is answered to a member's own session while it waits, and its view goes as it stops": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt, sha256: capture } = await w.knocked("a memo");
    const asked = async (who: Parameters<World["as"]>[0], item = receipt as string) =>
      waitingFile(w.inbox, await w.as(who), id(item));
    assert.deepEqual(value(await asked("cy")).capture, capture);
    await discard(w, receipt);
    assert.equal((await asked("cy")).ok, true);
    for (const who of ["away", "run", "scheduler", "operator"] as const) refusedWith(await asked(who), "item_unknown");
    refusedWith(await asked("cy", "INBX-none"), "item_unknown");
    await w.done("bo", returnItem, { item: receipt, reason: "again" });
    assert.deepEqual(w.here.forgotten, []);
    await w.pulled("bo", receipt, [TIPS]);
    assert.deepEqual(w.here.forgotten, [receipt]);
    refusedWith(await asked("bo"), "item_standing");
    refusedWith(await asked("cy"), "item_unknown");
  },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  // canon:p832q6 — No transaction spans two scopes
  "another package's kind of item is seen as its owner says, ended as it says, and marked recorded after its act":
    async (state, env) => {
      const w = await world(state, env);
      const comments = w.bind({
        name: "comment",
        bytesMax: 0,
        discardable: false,
        seen: (ctx, about) => {
          if (about === "broken") throw new Error("the draft can't be read");
          return ctx.caller === actor("bo");
        },
      });
      const stranger = await w.as("operator");
      const send = async (words: string | null, about = "draft 1", file: Uint8Array | null = null) =>
        receiveItem(
          comments,
          stranger,
          about,
          { words, contact: null, file: file === null ? null : { file, name: null, mediaType: null } },
          null,
        );
      const { receipt } = value(await send("page two is wrong"));
      refusedWith(await send(null), "knock_empty");
      refusedWith(await send(" "), "words_malformed");
      refusedWith(await send("x", "draft 1", bytesOf("x")), "knock_too_large");
      value(await send("hidden", "broken"));
      assert.deepEqual(await w.items("ann"), []);
      const [item, ...others] = await w.items("bo");
      assert.deepEqual(
        [others.length, item?.kind, item?.about, item?.words, item?.source],
        [0, "comment", "draft 1", "page two is wrong", null],
      );
      refusedWith((await discard(w, receipt))[0]?.outcome ?? {}, "item_standing");
      refusedWith(await w.ask("bo", pullItem, { item: receipt, ...PULL }), "item_standing");
      refusedWith(itemRecorded(comments, stranger, receipt), "not_a_session");
      refusedWith(itemRecorded(w.bind({ name: "other" }), await w.as("bo"), receipt), "item_unknown");
      value(itemRecorded(comments, await w.as("bo"), receipt));
      w.clock.advance(MINUTE);
      value(itemRecorded(comments, await w.as("ann"), receipt));
      const shown = await w.itemOf("bo", receipt);
      assert.deepEqual(
        [shown.status, shown.handled],
        ["handled", { act: "recorded", by: { member: "bo" }, at: at(w.clock.now() - MINUTE), reason: null }],
      );
      await assert.rejects(async () =>
        receiveItem(comments, await w.as("away"), "x", { words: "x", contact: null, file: null }, null),
      );
    },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:m3nb22 — A count is a disclosure
  "an owner reads what waits about one thing of its own, the newest first, without what the call may not see": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const all = { perSender: 9, inAll: 9, minutes: 60 };
    const hold = w.bind({ bounds: all, seen: (ctx, about) => about !== "case 1, 3" || ctx.caller === actor("bo") });
    const other = w.bind({ name: "other", bounds: all });
    const stranger = await w.as("operator");
    const send = async (about: string, on = hold) => {
      w.clock.advance(MINUTE);
      return value(await receiveItem(on, stranger, about, { words: "x", contact: null, file: null }, null)).receipt;
    };
    const [first, second, hidden] = [await send("case 1, 1"), await send("case 1, 2"), await send("case 1, 3")];
    const [done, last] = [await send("case 1, 4"), await send("case 1, 5")];
    await send("case 12, 1");
    await send("case 1, 1", other);
    value(itemRecorded(hold, await w.as("ann"), done));
    const read = async (who: "ann" | "bo" | "away", after: InboxItem | null, limit: number) =>
      itemsWaiting(hold, await w.as(who), "case 1,", after, limit);
    const page = await read("ann", null, 2);
    assert.deepEqual(
      page.map(({ item }) => item),
      [last, second],
    );
    assert.deepEqual(
      (await read("ann", page[1] ?? null, 2)).map(({ item }) => item),
      [first],
    );
    assert.deepEqual(
      (await read("bo", null, 9)).map(({ item }) => item),
      [last, hidden, second, first],
    );
    assert.deepEqual(await read("away", null, 9), []);
  },

  // canon:rmtktn — The consequences of a change are written before the record of the change
  "an owner's act that is done governs an item discarded meanwhile, which then is never cleared": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hold = w.bind();
    const sent = { words: "my answer", contact: null, file: null };
    const { receipt } = value(await receiveItem(hold, await w.as("operator"), "case 1", sent, null));
    await discard(w, receipt);
    value(itemRecorded(hold, await w.as("ann"), receipt));
    assert.equal((await w.itemOf("cy", receipt)).status, "handled");
    await w.wait(8 * DAY);
    assert.equal((await w.itemOf("cy", receipt)).words, "my answer");
  },

  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  // canon:3w96wr — A would-be knocker is told whenever a limit is in effect
  "each kind has its own bound, and one counted by what its owner names closes nothing else": async (state, env) => {
    const w = await world(state, env);
    const hold = w.bind();
    const ctx = await w.as("operator");
    const send = (counted: { readonly sender: string; readonly whole: string } | null) =>
      receiveItem(hold, ctx, "case 1", { words: "a reply", contact: null, file: null }, counted);
    const [link, other] = [
      { sender: "link 1", whole: "draft 1" },
      { sender: "link 2", whole: "draft 1" },
    ];
    value(await send(link));
    value(await send(link));
    refusedWith(await send(link), "bound_reached_sender");
    assert.equal(boundOfKind(hold, ctx, link).inEffect?.bound, "bound_reached_sender");
    assert.equal(boundOfKind(hold, ctx, other).inEffect, null);
    value(await send(other));
    refusedWith(await send({ sender: "link 3", whole: "draft 1" }), "bound_reached_all");
    value(await send({ sender: "link 4", whole: "draft 2" }));
    value(await send(null));
    assert.equal(boundOfKind(hold, ctx, null).inEffect, null);
    assert.deepEqual(boundOfKind(hold, ctx, null).bounds, { perSender: 2, inAll: 3, minutes: 60 });
    await w.knocked("a tip");
  },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  "the file of another kind of item is filed once for its owner, and waits until its owner's act is done": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hold = w.bind();
    const send = async (file: string | null) =>
      value(
        await receiveItem(
          hold,
          await w.as("operator"),
          "case 1",
          {
            words: "from the mayor's office",
            contact: "a telephone",
            file: file === null ? null : { file: bytesOf(file), name: "reply.txt", mediaType: null },
          },
          null,
        ),
      ).receipt;
    const receipt = await send("our reply");
    const file = async (who: Parameters<World["as"]>[0], item = receipt as string) =>
      fileItem(hold, await w.as(who), id(item), STATED);
    refusedWith(await file("away"), "not_a_session");
    w.here.idle.add("cy");
    refusedWith(await file("cy"), "capability_missing");
    refusedWith(await file("bo", (await w.knocked("a tip")).receipt), "item_unknown");
    refusedWith(await file("bo", await send(null)), "item_standing");
    const { document, arrival: named, alreadyHeld } = value(await file("bo"));
    assert.equal(alreadyHeld, false);
    assert.deepEqual(value(await file("ann")), { document, arrival: named, alreadyHeld: false });
    const held = await w.done("ann", heldDocument, { document });
    assert.deepEqual([held.note, held.name], ["from the mayor's office", "reply.txt"]);
    // It waits for its owner's own act, and can't be discarded meanwhile.
    const waiting = await w.itemOf("bo", receipt);
    assert.deepEqual([waiting.status, waiting.document], ["new", document]);
    refusedWith((await discard(w, receipt))[0]?.outcome ?? {}, "item_standing");
    value(itemRecorded(hold, await w.as("bo"), receipt));
    // It is no knock, so it has no sender and no receipt of one.
    const [known] = itemsKnown(w.inbox, { arrival: named });
    assert.deepEqual([known?.item, known?.source, known?.fingerprint, known?.filed?.by], [receipt, null, null, "bo"]);
  },

  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  "a kind is bound once, under a name and with bounds that are ones": async (state, env) => {
    const w = await world(state, env);
    const bind = (given: object) =>
      bindInboxKind(w.inbox, {
        name: "reply",
        bounds: { perSender: 1, inAll: 1, minutes: 1 },
        bytesMax: 0,
        discardable: true,
        seen: () => true,
        ...given,
      });
    for (const given of [
      { name: "Reply" },
      { name: "" },
      { bytesMax: -1 },
      { bytesMax: 1.5 },
      { bounds: { perSender: 0, inAll: 1, minutes: 1 } },
      { bounds: { perSender: 1, inAll: 1, minutes: 0 } },
    ])
      refusedWith(bind(given), "inbox_kind_malformed");
    refusedWith(bind({ name: "knock" }), "inbox_kind_taken");
    refusedWith(bind({ name: "answer" }), "inbox_kind_taken");
    value(bind({}));
    refusedWith(bind({}), "inbox_kind_taken");
  },

  // canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "the gatekeeper is off until an administrator turns it on, then discards the same again and bare addresses alone":
    async (state, env) => {
      const w = await world(state, env);
      const links = Array.from({ length: 10 }, (_, i) => `https://shop${i}.example.com/buy`).join("\n");
      const first = await w.knocked("a memo", { note: "see page two" });
      const spam = [
        await w.knocked("a memo", { note: "see page two" }),
        await w.knocked("a memo"),
        await w.knocked(links),
      ];
      const kept = [
        await w.knocked("a memo", { note: "and page three" }),
        await w.knocked("a memo", { contact: "ask for Sam" }),
        await w.knocked("a memo", { secret: "make_one" }),
        await w.knocked(`look: ${links}`),
        await w.knocked("https://records.example.gov/a"),
      ];
      await w.settle();
      assert.deepEqual(await w.done("bo", gatekeeper, {}), { on: false, by: null, at: null });
      assert.equal((await w.items("bo", { status: "new" })).length, 9);
      refusedWith(await w.ask("bo", setGatekeeper, { on: true }), "not_an_administrator");
      const on = await w.done("adm", setGatekeeper, { on: true });
      assert.deepEqual(on, { on: true, by: "adm", at: at(w.clock.now()) });
      await w.settle();
      assert.deepEqual(
        ids(await w.items("bo", { status: "new" })).toSorted(),
        [first, ...kept].map(({ receipt }) => receipt as string).toSorted(),
      );
      const reasons = await Promise.all(spam.map(async ({ receipt }) => (await w.itemOf("cy", receipt)).handled));
      assert.deepEqual(
        reasons.map((handled) => [handled?.act, handled?.by, handled?.reason]),
        ["same_again", "same_again", "only_addresses"].map((gatekeeper) => ["discarded", { gatekeeper }, null]),
      );
      // One a member returns is never discarded by it again, and it stops when it is turned off.
      await w.done("bo", returnItem, { item: spam[1]?.receipt ?? "", reason: "keep it" });
      await w.done("adm", setGatekeeper, { on: false });
      await w.done("adm", setGatekeeper, { on: true });
      await w.settle();
      assert.equal((await w.itemOf("bo", spam[1]?.receipt ?? "")).status, "new");
      await w.done("adm", setGatekeeper, { on: false });
      const late = await w.knocked("a memo");
      await w.settle();
      assert.equal((await w.itemOf("bo", late.receipt)).status, "new");
    },

  // canon:m3nb22 — A count is a disclosure
  "the gatekeeper never compares a knock with one that some members may not see": async (state, env) => {
    const w = await world(state, env);
    await w.done("adm", setGatekeeper, { on: true });
    const first = await w.knocked("a memo");
    await w.pulled("bo", first.receipt, [TIPS]);
    const again = await w.knocked("a memo");
    await w.settle();
    assert.equal((await w.itemOf("cy", again.receipt)).status, "new");
  },

  "what a pull needs is told for an item as it stands to the caller": async (state, env) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo");
    const needed = async (who: "bo" | "cy") =>
      Object.fromEntries(
        (await w.needs(who, "inbox_item", receipt)).map(({ op, refusals }) => [
          op.name,
          refusals.map(({ code }) => code),
        ]),
      );
    assert.deepEqual((await needed("bo")).pull_item, []);
    assert.deepEqual((await needed("bo")).discard_items, []);
    await w.pulled("bo", receipt, [TIPS]);
    assert.deepEqual((await needed("cy")).discard_items, ["item_unknown"]);
    w.here.idle.add("bo");
    assert.deepEqual((await needed("bo")).return_item, ["capability_missing"]);
  },

  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  "another package's item whose file can't be put leaves the alarm set for what was begun of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, {
      files: (waiting) => ({ ...waiting, put: async () => ({ ok: false, code: "files_unavailable" }) }),
    });
    const file = { file: bytesOf("a reply"), name: null, mediaType: null };
    const sent = { words: null, contact: null, file };
    assert.equal(w.alarm(), null);
    refusedWith(await receiveItem(w.bind(), await w.as("operator"), "case 1", sent, null), "files_unavailable");
    assert.equal(w.alarm(), w.clock.now());
    await w.settle();
    assert.equal(w.alarm(), null);
    assert.equal(kept(w).includes(sha256("a reply")), false);
  },
});
