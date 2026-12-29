// The one way to write an action: what each write comes to, what it refuses, and what is told of it.
import assert from "node:assert/strict";
import { correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  type ActionId,
  type ActionWrite,
  correspondence,
  deedsOf,
  entryOf,
  responsesOf,
  writeAction,
} from "../../contract.ts";
import { acting, day, heldOf, moved, opened, recorded, said, shown, words, world, writingOf, wrote } from "./world.ts";

type W = ReturnType<typeof world>;
/** Why a write is refused: its code, and what it tells. */
async function refused(w: W, action: ActionId, write: ActionWrite) {
  const done = await wrote(w, action, write);
  return done.ok ? "accepted" : [done.code, done.items ?? [], done.facts?.map((one) => one.code ?? one.value) ?? []];
}
const LETTER = {
  ...{ by: null, held: null, note: null, stage: null, answers: null, spokenBy: null, receipt: null },
  ...{ saidBy: null, came: null, decided: null, fee: null, pressure: null },
} as const;

export const Cases = casesObject({
  // canon:343836 — A write over a stale base is never silently applied
  "a change over what has since changed is refused; a letter, a promise or what a reply says of quoting changes nothing of that":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const action = await opened(w, office);
      const { seen } = await shown(w, action);
      const entry = await recorded(w, action, "received", "2026-05-20");
      value(await wrote(w, action, { write: "promise", kind: "anonymity", says: words("Nobody is told who called.") }));
      value(await wrote(w, action, { write: "not_quotable", entry, says: "Not for quotation." }));
      assert.equal((await shown(w, action)).seen, seen);
      const stake = { write: "says", set: "stake", says: { stake: words("The pier.") }, seen, why: null } as const;
      value(await wrote(w, action, stake));
      assert.deepEqual(await refused(w, action, stake), ["action_moved", [action], ["planned"]]);
      const move = { write: "move", to: "active", as: null, outcome: null, seen, why: words("Now.") } as const;
      assert.deepEqual(await refused(w, action, move), ["action_moved", [action], ["planned"]]);
      const now = (await shown(w, action)).seen;
      await recorded(w, action, "sent", "2026-05-21");
      assert.deepEqual(await refused(w, action, { ...move, seen: now }), ["action_moved", [action], ["active"]]);
      const layout = { write: "layout", entry, claims: [], seen: now } as const;
      assert.deepEqual(await refused(w, action, layout), ["action_moved", [action], ["active"]]);
    },
  // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
  // canon:c9dcdt — State and its transitions are legal for the type
  "whom it is addressed to stands once something is sent, but where nobody was named": async (state, env) => {
    const w = world(state, env);
    const [office, clerk] = [await entity(w, "office", "Harbour Master"), await entity(w, "office", "Town Clerk")];
    const to = { is: "office", office: clerk as never } as const;
    const action = await opened(w, office);
    const entry = await recorded(w, action, "sent", "2026-05-01");
    const { seen } = await shown(w, action);
    const readdress = { write: "says", set: "to", says: { to }, seen, why: null } as const;
    assert.deepEqual(await refused(w, action, readdress), ["addressee_fixed", [action, entry], ["active"]]);
    value(await wrote(w, action, { write: "take_back", entry, why: words("It never went.") }));
    value(await said(w, action, "to", { to }));
    const unnamed = await opened(w, office, { to: { is: "undetermined", why: words("Nobody says who keeps them.") } });
    await recorded(w, unnamed, "sent", "2026-05-01");
    value(await said(w, unnamed, "to", { to }));
    assert.deepEqual((await shown(w, unnamed)).to, { ...to, heldBy: null, holderRemoved: [] });

    const again = await said(w, action, "tier", { tier: "undetermined" }, "As before.");
    assert.equal(again.ok ? "accepted" : again.code, "nothing_changed");
    const illegal = await moved(w, unnamed, "active");
    assert.equal(illegal.ok ? "accepted" : illegal.code, "move_illegal");
  },
  // canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
  // canon:1j8n2m — A records request and its reply are one round trip
  "what a letter, a reply and a silence are refused for": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { document } = await bring(w, "We ask for every lease.");
    const [action, other] = [await opened(w, office), await opened(w, office)];
    const theirs = await recorded(w, other, "sent", "2026-05-01");
    const sent = await recorded(w, action, "sent", "2026-05-01", { held: { document: document as never } });
    const silent = { write: "entry", entry: { ...LETTER, is: "no_response", at: day("2026-06-01") } } as const;
    assert.deepEqual(await refused(w, action, silent), ["no_reply_owed", [action], ["active", "nobody_said"]]);
    value(await said(w, action, "reply_owed", { replyOwed: true }));
    const twice = {
      write: "entry",
      entry: { ...LETTER, is: "sent", at: day("2026-05-02"), held: { document } },
    } as never;
    assert.deepEqual(await refused(w, action, twice), ["entry_held", [sent, document], ["awaiting"]]);
    const reply = { ...LETTER, is: "received", at: day("2026-05-20"), saidBy: "addressee", came: "to_us" } as const;
    const across = { write: "entry", entry: { ...reply, answers: theirs } } as const;
    assert.deepEqual(await refused(w, action, across), ["entry_unknown", [theirs], ["awaiting"]]);

    value(await wrote(w, action, silent));
    const first = value(entryOf(heldOf(w), await w.as("ann"), sent));
    assert.equal(first.stands, true);
    const [said2] = await refused(w, action, silent);
    assert.equal(said2, "answered_already");
    // The silence first: both stand, and the sending reads answered.
    const came = await recorded(w, action, "received", "2026-06-05");
    const counts = await w.done("ann", responsesOf, { office, after: null, limit: 5 });
    assert.deepEqual([counts.replies, counts.waiting, counts.unanswered], [1, 1, 0]);
    assert.deepEqual(await refused(w, action, silent), ["answered_already", [came], ["active"]]);
    assert.equal((await shown(w, action)).state, "active");

    value(await wrote(w, action, { write: "take_back", entry: sent, why: words("It never went.") }));
    const receipt = { at: day("2026-05-03"), how: "received", means: null, on: null, held: { document } } as never;
    for (const write of [
      { write: "take_back", entry: sent, why: words("Again.") },
      { write: "receipt", entry: sent, receipt },
      { write: "entry", entry: { ...reply, answers: sent } },
      { write: "pressure", entry: sent, pressure: null },
    ] as const)
      assert.deepEqual(await refused(w, action, write), ["entry_unknown", [sent], ["planned"]]);
  },
  // canon:1j8n2m — A records request and its reply are one round trip
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  "a sending answers a reply, and a question arises from a silence or a sending as from a reply": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"), { replyOwed: true });
    const question = (await asked(w, "Was the silence lawful?")) as never;
    const sent = await recorded(w, action, "sent", "2026-05-01");
    const reply = await recorded(w, action, "received", "2026-05-20", { answers: sent });
    const again = await recorded(w, action, "sent", "2026-05-21", { answers: reply });
    const silence = await recorded(w, action, "no_response", "2026-06-20");
    const read = async (entry: string) => value(entryOf(heldOf(w), await w.as("ann"), entry));
    assert.deepEqual([(await read(again)).answers, (await read(silence)).answers], [reply, again]);
    const turned = { ...LETTER, is: "sent", at: day("2026-05-22"), answers: sent } as const;
    assert.equal((await refused(w, action, { write: "entry", entry: turned }))[0], "entry_unknown");
    for (const entry of [silence, again]) {
      value(await wrote(w, action, { write: "arisen", entry, arisen: { question } }));
      assert.deepEqual((await read(entry)).arisen, [{ question }]);
    }
  },
  // canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
  // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
  // canon:jz96b0 — Response
  "what is stated of an entry is read with it, and counts no more once it is taken back": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const other = await entity(w, "office", "Town Clerk");
    const claim = await asked(w, "Was the lease published?");
    const action = await opened(w, office);
    const sent = await recorded(w, action, "sent", "2026-05-01", { by: "by hand" });
    const reply = await recorded(w, action, "received", "2026-05-20", {
      decided: { outcome: "denied", officeSays: "Refused.", status: null, exemptions: null, noneExists: false },
      pressure: { kind: "stonewalling" as never, note: words("The third time.") },
    });
    const elsewhere = await recorded(w, action, "received", "2026-05-21", { saidBy: { other: other as never } });
    const receipt = { at: day("2026-05-03"), how: "served", means: "by a bailiff", on: "the clerk" } as const;
    value(
      await wrote(w, action, {
        write: "receipt",
        entry: sent,
        receipt: { ...receipt, held: { account: words("He told me.") } },
      }),
    );
    const { seen } = await shown(w, action);
    const claims = [{ claim: claim as never, bearing: "not_addressed", note: words("Not a word of it.") }] as const;
    value(await wrote(w, action, { write: "layout", entry: reply, claims, seen }));
    value(await wrote(w, action, { write: "not_quotable", entry: reply, says: "Not for quotation." }));
    value(await wrote(w, action, { write: "arisen", entry: reply, arisen: { question: claim as never } }));

    const list = async () => (await w.done("ann", correspondence, { action, after: null, limit: 9 })).items;
    const [ofSent, ofReply, ofOther] = await list();
    assert.deepEqual(
      [ofSent?.by, ofSent?.receipt?.means, ofSent?.receipt?.on],
      ["by hand", "by a bailiff", "the clerk"],
    );
    assert.equal((ofSent?.receipt?.held as { account: { words: string } }).account.words, "He told me.");
    assert.deepEqual(
      [ofReply?.answers, ofReply?.decided?.officeSays, ofReply?.notQuotable],
      [sent, "Refused.", "Not for quotation."],
    );
    assert.deepEqual(
      [ofReply?.pressure?.kind, ofReply?.claims?.[0]?.note?.words],
      ["stonewalling", "Not a word of it."],
    );
    assert.deepEqual([ofReply?.arisen, ofOther?.saidBy, ofOther?.entry], [[{ question: claim }], { other }, elsewhere]);
    // In another's words it is that office's reply, not the addressee's.
    const byClerk = await w.done("ann", responsesOf, { office: other, after: null, limit: 5 });
    assert.deepEqual(
      byClerk.items.map((one) => one.entry),
      [elsewhere],
    );

    // Corrected since, it is read as the office it really is.
    const really = await entity(w, "office", "Deputy Clerk");
    await w.done("ann", correctOffice, { office: other, to: really });
    const byDeputy = await w.done("ann", responsesOf, { office: really, after: null, limit: 5 });
    assert.deepEqual(
      byDeputy.items.map((one) => one.entry),
      [elsewhere],
    );

    value(await wrote(w, action, { write: "take_back", entry: reply, why: words("It was another matter's.") }));
    const [, taken] = await list();
    assert.deepEqual(
      [taken?.stands, taken?.pressure, taken?.takenBack?.why.words],
      [false, null, "It was another matter's."],
    );
    const byMaster = await w.done("ann", responsesOf, { office, after: null, limit: 5 });
    assert.deepEqual([byMaster.replies, byMaster.waiting], [0, 1]);
  },
  // canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "the history tells each act in the order done, with what was written; an act undone by its caller leaves nothing":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const action = await opened(w, office);
      const made = value(
        await wrote(w, action, { write: "promise", kind: "embargo", says: words("Nothing before June.") }),
      );
      const ends = { write: "promise_ended", promise: made.act, why: words("June has come.") } as const;
      value(await wrote(w, action, ends));
      assert.deepEqual(await refused(w, action, ends), ["promise_unknown", [made.act], ["planned"]]);
      value(await said(w, action, "tier", { tier: "file_with_caution" }, "The kind is new to us."));
      value(await moved(w, action, "resolved"));
      const ctx = await w.as("ann");
      const undone = acting(w, ctx, (tx) => {
        value(
          writeAction(writingOf(w), tx, ctx, action, {
            write: "entry",
            entry: { ...LETTER, is: "sent", at: day("2026-05-01") },
          }),
        );
        return { ok: false as const, code: "refused_above" };
      });
      assert.equal(undone.ok, false);

      const whole = await shown(w, action);
      assert.deepEqual(
        [whole.resolution, whole.outcome?.words, whole.move],
        ["completed", "It was carried out.", "nobody"],
      );
      assert.deepEqual(
        whole.promises.map((one) => [one.says.words, one.ended?.why.words]),
        [["Nothing before June.", "June has come."]],
      );
      const deeds = value(deedsOf(heldOf(w), ctx, action, null, 10));
      assert.deepEqual(
        deeds.map((one) => [one.did, one.what, one.wrote?.words ?? null]),
        [
          ["moved", "resolved", "So it goes on."],
          ["changed", "tier", "The kind is new to us."],
          ["promise_ended", null, "June has come."],
          ["promised", null, "Nothing before June."],
          ["started", null, null],
        ],
      );
      const third = deeds[2];
      if (third === undefined) throw new TypeError("a deed is missing");
      const earlier = value(deedsOf(heldOf(w), ctx, action, { at: third.at, act: third.act }, 1));
      assert.deepEqual(
        earlier.map((one) => one.did),
        ["promised"],
      );
    },
});
