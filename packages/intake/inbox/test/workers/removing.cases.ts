// What goes: discards after their week, and what an item held; what stays of it; and who is told where something still
// holds the bytes.
import assert from "node:assert/strict";
import { heldDocument } from "@civicsmith/intake-review";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type ExpungeGround, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  discardItems,
  expungedUnderHold,
  expungeItem,
  type InboxId,
  itemsChanged,
  returnItem,
  waitingFile,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  DAY,
  HOUR,
  kept,
  MINUTE,
  refusedWith,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const remove = (w: World, item: string, ground: ExpungeGround = UNLAWFUL, who: CallerName = "bo") =>
  w.ask(who, expungeItem, { item, ground, reason: "found out" });
const discard = (w: World, ...items: readonly string[]) =>
  w.done("bo", discardItems, { items, reason: "nothing in it" });
/** Runs what drops files, once what spares a new one has ended. */
const dropped = (w: World) => w.wait(2 * HOUR);

export const Cases = casesObject({
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "what was discarded is cleared seven days on with its file, its words and its contact": async (state, env) => {
    const w = await world(state, env);
    const gone = await w.knocked("a scrap", { note: "worth nothing", contact: "ask for Sam" });
    const spared = await w.knocked("a memo");
    await discard(w, gone.receipt, spared.receipt);
    await w.done("bo", returnItem, { item: spared.receipt, reason: "it may be" });
    await w.wait(7 * DAY - MINUTE);
    assert.equal((await w.items("cy")).length, 2);
    assert.equal(await w.isHeld(gone.sha256), true);
    await w.wait(MINUTE);
    assert.deepEqual(
      (await w.items("cy")).map(({ item }) => item),
      [spared.receipt],
    );
    assert.deepEqual(w.here.forgotten, [gone.receipt]);
    await dropped(w);
    assert.equal(await w.isHeld(gone.sha256), false);
    assert.equal(await w.isHeld(spared.sha256), true);
    for (const trace of ["worth nothing", "ask for Sam", gone.sha256])
      assert.equal(kept(w).includes(trace), false, trace);
    // Only the feed names it still, by which `intake/sources` hears of it.
    const { changed } = itemsChanged(w.inbox, null, 99);
    assert.deepEqual([kept(w).split(gone.receipt).length - 1, changed.map(({ item }) => item)], [1, [gone.receipt]]);
  },

  // canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
  "nothing is cleared while a hold stands or can't be asked about, and it is once the hold is over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a scrap");
    await discard(w, receipt);
    w.here.hold = true;
    await w.wait(8 * DAY);
    assert.equal((await w.items("cy")).length, 1);
    assert.ok((w.alarm() ?? 0) > w.clock.now(), "the alarm is set for later, and not fired again and again");
    w.here.hold = null;
    await w.wait(DAY);
    assert.equal((await w.items("cy")).length, 1);
    w.here.hold = false;
    await w.wait(2 * HOUR);
    assert.deepEqual(await w.items("cy"), []);
  },

  // canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
  "a file two items hold goes only when the last of them has let it go": async (state, env) => {
    const w = await world(state, env);
    const [one, two, three] = [await w.knocked("a memo"), await w.knocked("a memo"), await w.knocked("a memo")];
    await discard(w, one.receipt);
    await w.wait(8 * DAY);
    await dropped(w);
    value(await remove(w, two.receipt));
    await dropped(w);
    assert.equal(await w.isHeld(three.sha256), true);
    assert.equal(value(waitingFile(w.inbox, await w.as("bo"), three.receipt)).capture, three.sha256);
    const document = await w.pulled("bo", three.receipt);
    await dropped(w);
    assert.equal(await w.isHeld(three.sha256), true, "the record holds it now");
    assert.equal((await w.done("bo", heldDocument, { document })).capture, three.sha256);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a file that could not be dropped is tried again until it is": async (state, env) => {
    let down = true;
    let tries = 0;
    const w = await world(state, env, {
      files: (waiting) => ({
        ...waiting,
        drop: async (digest) => {
          tries += 1;
          return down ? { ok: false, code: "files_unavailable" } : waiting.drop(digest);
        },
      }),
    });
    const { receipt, sha256: capture } = await w.knocked("a scrap");
    value(await remove(w, receipt));
    await w.settle();
    await w.wait(11 * MINUTE);
    assert.equal(tries, 2);
    down = false;
    await w.wait(11 * MINUTE);
    await dropped(w);
    assert.equal(tries, 3);
    assert.equal(await w.isHeld(capture), false);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "expunging an item takes all it held, and leaves that it came and on what ground, by whom and when": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt, sha256: capture } = await w.knocked("a list of names", {
      note: "from my desk",
      contact: "ask for Sam",
    });
    const answer = value(await remove(w, receipt));
    assert.deepEqual(answer, {
      expunged: { item: receipt },
      ground: UNLAWFUL,
      underHold: false,
      stillHeld: { items: [], documents: [] },
    });
    const left = await w.itemOf("cy", receipt);
    assert.deepEqual(
      [left.status, left.file, left.words, left.contact, left.expunged],
      ["expunged", null, null, null, { ground: UNLAWFUL, by: "bo", at: at(w.clock.now()) }],
    );
    assert.deepEqual(w.here.forgotten, [receipt]);
    const [tombstone] = tombstones(w.start.store, 0, 9).tombstones;
    assert.deepEqual([tombstone?.key, tombstone?.by, tombstone?.ground], [{ item: receipt }, "bo", UNLAWFUL]);
    refusedWith(await remove(w, receipt), "item_standing");
    refusedWith((await discard(w, receipt))[0]?.outcome ?? {}, "item_standing");
    await dropped(w);
    assert.equal(await w.isHeld(capture), false);
    for (const trace of ["from my desk", "ask for Sam", capture]) assert.equal(kept(w).includes(trace), false, trace);
    await w.wait(30 * DAY);
    assert.equal((await w.itemOf("cy", receipt)).status, "expunged");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under any hold, or where none can be asked, the confidential ground waits and the others go on and say so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const items = [await w.knocked("one"), await w.knocked("two"), await w.knocked("three")].map(
      ({ receipt }) => receipt,
    ) as [InboxId, InboxId, InboxId];
    w.here.hold = true;
    refusedWith(await remove(w, items[0], CONFIDENTIAL), "hold_in_place");
    assert.equal(value(await remove(w, items[0], { ground: "court_order", order: "24-1181" })).underHold, true);
    w.here.hold = null;
    refusedWith(await remove(w, items[1], CONFIDENTIAL), "hold_unknown");
    w.clock.advance(MINUTE);
    const demand = { ground: "lawful_demand", demandKind: "records_act_order", demand: "no. 7" } as const;
    value(await remove(w, items[2], demand));
    w.here.hold = false;
    value(await remove(w, items[1], CONFIDENTIAL));
    const { expunged, next } = expungedUnderHold(w.inbox, null, 9);
    assert.deepEqual(
      expunged.map(({ position: _, ...each }) => each),
      [
        { was: "item", ground: "court_order", by: "bo", at: at(w.clock.now() - MINUTE), hold: "in_place" },
        { was: "item", ground: "lawful_demand", by: "bo", at: at(w.clock.now()), hold: "unknown" },
      ],
    );
    assert.deepEqual(expungedUnderHold(w.inbox, next, 9), { expunged: [], next });
    assert.equal(expungedUnderHold(w.inbox, null, 1).expunged.length, 1);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what still holds an expunged item's file is told: to who removed it, and by an item to who may act on it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "a list");
    const hidden = await w.knocked("a list");
    const [one, two] = [await w.knocked("a list"), await w.knocked("a list")];
    const { expunged: _, ...told } = value(await remove(w, one.receipt));
    assert.deepEqual(told.stillHeld, {
      items: [hidden.receipt, two.receipt].sort(),
      documents: [document],
    });
    const on = "2026-12-22";
    const notices = await w.notices("adm");
    assert.deepEqual(
      notices.map(({ subject }) => `${subject.kind} ${subject.id}`).sort(),
      [hidden, two].map(({ receipt }) => `inbox_item ${receipt}`).sort(),
    );
    assert.deepEqual(
      [notices[0]?.summary, notices[0]?.detail, notices[0]?.addressed, notices[0]?.door],
      [
        { code: "removed_elsewhere", values: { on } },
        { code: "unlawful_to_hold", values: { on } },
        [{ to: "administrators" }],
        "general_resolve",
      ],
    );
    assert.equal(JSON.stringify(notices).includes(one.receipt), false);
    const [mine, ...others] = await w.notices("ann");
    assert.deepEqual(
      [mine?.subject, mine?.addressed, others.length],
      [{ kind: "document", id: document, title: "memo.txt" }, [{ to: "member", member: "ann" }], 0],
    );
    assert.deepEqual(await w.notices("bo"), []);
    assert.equal((await w.notices("ann"))[0]?.id, mine?.id, "the same whenever it is read");
    // Each goes by itself once what remained is gone, and the digest with the last of them.
    w.here.gone.add("ann");
    assert.equal((await w.notices("adm")).length, 3, "an open document's goes to the administrators once she has left");
    w.here.gone.delete("ann");
    value(await remove(w, two.receipt));
    value(await remove(w, hidden.receipt));
    assert.deepEqual(await w.notices("adm"), []);
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "found out" });
    assert.deepEqual(await w.notices("ann"), []);
    await dropped(w);
    assert.equal(kept(w).includes(sha256("a list")), false);
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a removal as confidential is told only to who could see what was removed, and a document's to the inbox too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const waits = await w.knocked("a list");
    const [limited, court] = [
      await w.bring("ann", "a list", { limitedTo: [TIPS] }),
      await w.bring("bo", "a list", { limitedTo: [TIPS] }),
    ];
    await w.done("ann", expungeDocument, { document: limited, ground: CONFIDENTIAL, reason: "promised" });
    await w.settle();
    // The administrator sees the item that waits, and not the document that went.
    assert.deepEqual(await w.notices("adm"), []);
    const order = { ground: "court_order", order: "24-1181" } as const;
    await w.done("bo", expungeDocument, { document: court, ground: order, reason: "ordered" });
    await w.settle();
    const [notice, ...others] = await w.notices("adm");
    assert.deepEqual([notice?.subject.id, notice?.detail.code, others.length], [waits.receipt, "court_order", 0]);
    assert.equal(JSON.stringify(notice).includes("24-1181"), false);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "when a document is expunged the item that brought it loses all its sender gave, a hold elsewhere or not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a list", { note: "from my desk", contact: "ask for Sam" });
    const document = await w.pulled("bo", receipt);
    await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: "promised" });
    w.here.hold = true;
    await w.settle();
    const left = await w.itemOf("cy", receipt);
    assert.deepEqual(
      [left.status, left.file, left.words, left.contact, left.handled?.act, left.expunged?.by, left.expunged?.ground],
      ["expunged", null, null, null, "pulled", "ann", CONFIDENTIAL],
    );
    assert.equal(kept(w).includes("ask for Sam"), false);
    // An item expunged after its pull leaves the document as it is.
    const second = await w.knocked("a memo", { contact: "ask for Sam" });
    const stays = await w.pulled("bo", second.receipt);
    const { stillHeld } = value(await remove(w, second.receipt));
    assert.deepEqual(stillHeld.documents, [stays]);
    assert.equal((await w.done("cy", heldDocument, { document: stays })).capture, second.sha256);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a copy started again over the same rows goes on with what was due": async (state, env) => {
    const w = await world(state, env);
    const { receipt, sha256: capture } = await w.knocked("a scrap");
    await discard(w, receipt);
    const again = await world(state, env, { startedAt: w.clock.now() + 8 * DAY });
    await again.settle();
    await dropped(again);
    assert.deepEqual(await again.items("cy"), []);
    assert.equal(await again.isHeld(capture), false);
    assert.equal(again.alarm(), null, "nothing is left to do, so no alarm is set");
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:m3nb22 — A count is a disclosure
  "what remains has one item however many were removed, on the gravest ground that may be told": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "a list");
    const [one, two, three, four] = await Promise.all(["", "", "", ""].map(() => w.knocked("a list"))).then(
      (each) => each.map(({ receipt }) => receipt) as [InboxId, InboxId, InboxId, InboxId],
    );
    const told = async (who: CallerName) =>
      (await w.notices(who)).map(({ id: key, subject, detail, summary }) => [key, subject.id, detail.code, summary]);
    value(await remove(w, one, CONFIDENTIAL));
    const first = await told("ann");
    assert.deepEqual(
      first.map(([, subject, code]) => [subject, code]),
      [[document, "confidential"]],
    );
    w.clock.advance(DAY);
    value(await remove(w, two, CONFIDENTIAL));
    assert.deepEqual(await told("ann"), first, "a second on the same ground changes nothing that is read");
    // A graver one is told anew, so that what was resolved for less comes back.
    value(await remove(w, three));
    const graver = await told("ann");
    assert.deepEqual([graver.length, graver[0]?.[2]], [1, "unlawful_to_hold"]);
    assert.notEqual(graver[0]?.[0], first[0]?.[0]);
    assert.deepEqual(
      (await told("adm")).map(([, subject, code]) => [subject, code]),
      [[four, "unlawful_to_hold"]],
    );
  },
});
