import assert from "node:assert/strict";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { recordWithdrawal } from "@civicsmith/intake-sources";
import { fileToDocket, readFiling, sendToDocket } from "@civicsmith/slice-docket";
import { publishedEdition, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DUES, MINUTE, project, SECOND, STRANGER, TIPS, type World } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { archived } from "@civicsmith/world/intake-fetch";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { keyOf, newKey, sign } from "@civicsmith/world/keys";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { concluded, draws } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  docketOwes,
  enterCourtOrder,
  type ListingAsked,
  type OrderAsked,
  placeEntry,
  placings,
  prepareEntry,
  withdrawEditions,
} from "../../contract.ts";
import {
  aCase,
  files,
  inPublic,
  itemsOf,
  kindsOf,
  places,
  response,
  sent,
  signs,
  stands,
  withdrawal,
} from "./signing.ts";
import { world } from "./world.ts";

const CONTACT = "clerk@port.example.org";
/** What somebody sends to the docket, as the subject, filed by a member and through its safety check. */
async function comes(w: World, of: string, over: object = {}) {
  const letter = { case: of, edition: 1, as: "subject", name: "The Port Board" } as const;
  const sending = { ...letter, handed: { text: "We disagree." }, contact: CONTACT };
  const { receipt } = await w.done(STRANGER, sendToDocket, sending);
  const weighing = { classification: "fact", criticality: "supporting" } as const;
  const rests = { item: receipt, stated: { evidence: "document", letter: "B", weighing } } as const;
  const { filing } = await w.done("dee", fileToDocket, { states: response(of, over) as never, rests });
  await w.settle();
  return { receipt, filing };
}
const due = async (w: World, who = "ann") => (await itemsOf(w, who, "docket-2")).map(({ summary }) => summary.code);

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "an entry is public by an owner's signature over exactly its text, once, and names no member": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const { receipt, filing } = await comes(w, one.case);
    const asked = { place: "filing", filing } as const;
    assert.deepEqual([await due(w), await due(w, "bo")], [["response_owed"], []]);

    const signed = await signs(w, asked);
    const { statement } = signed.prepared;
    const isRefused = (over: object, by = "ann") => w.refused(by, placeEntry, { ...sent(signed), ...over });
    assert.equal(await isRefused({ text: signed.text.replace("A letter", "a letter") }), "entry_differs");
    assert.equal(await isRefused({ asked: { place: "receipt", filing, reason: "Why." } }), "receipt_not_fitting");
    assert.equal(await isRefused({}, "bo"), "not_an_owner");
    const other = await sign(await newKey(), NS_DOCKET, bytesOf(statement));
    assert.match(await isRefused({ signature: other }), /^(key_not_accepted|signature_refused)$/);
    const elsewhere = await sign(await keyOf(w, "ann"), "bio-ratify", bytesOf(statement));
    assert.equal(await isRefused({ signature: elsewhere }), "signature_refused");
    assert.deepEqual([inPublic(w, one.case), (await stands(w, filing)).is], [[], "to_place"]);

    const placed = await w.done("ann", placeEntry, sent(signed));
    assert.deepEqual(await w.done("ann", placeEntry, sent(signed)), placed);
    const [entry, ...more] = inPublic(w, one.case);
    assert.deepEqual(more, []);
    assert.ok(entry !== undefined && "text" in entry.says);
    assert.equal(entry.says.text, signed.text);
    assert.doesNotMatch(entry.says.text, /\b(ann|bo|cy|dee)\b/i);
    for (const kept of [CONTACT, receipt, filing, one.about.project]) assert.ok(!entry.says.text.includes(kept));
    assert.deepEqual(await due(w), []);
    assert.deepEqual(await stands(w, filing), { is: "placed", entry: 1, takenBackBy: null });

    await places(w, { place: "take_back", case: one.case, entry: 1, reason: "It is another's." });
    assert.deepEqual(await due(w), ["response_owed"]);
    // No entry is dated before the last one.
    const again = await signs(w, asked);
    const early = again.text.replace(/"date":"[^"]+"/, '"date":"2026-12-21"');
    assert.notEqual(early, again.text);
    assert.equal(await w.refused("ann", placeEntry, { ...sent(again), text: early }), "entry_differs");
    await places(w, asked);
    assert.deepEqual(kindsOf(w, one.case), ["response", "take_back", "response"]);
    const page = { case: one.case, after: null, limit: 1 };
    const newest = await w.done("cy", placings, page);
    const older = await w.done("cy", placings, { ...page, after: newest.next, limit: 5 });
    assert.deepEqual(
      [...newest.items, ...older.items].map((its) => [its.entry, its.by, its.filing, its.stands.is]),
      [
        [3, "ann", filing, "placed"],
        [2, "ann", null, "placed"],
        [1, "ann", filing, "placed"],
      ],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "the same signed entry sent twice at once is placed once, and answered so both times": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const letter = await bring(w, "We disagree.\n");
    const filing = await files(w, response(one.case), letter.document);
    const twice = async <T>(send: () => Promise<T>) => {
      const [first, second] = await Promise.all([send(), send()]);
      assert.deepEqual(first, second);
    };
    const listing = sent(await signs(w, { place: "filing", filing }));
    await twice(() => w.done("ann", placeEntry, listing));
    const withdraws = sent(await signs(w, withdrawal(one.case)));
    await twice(() => w.done("ann", withdrawEditions, withdraws));
    assert.deepEqual(kindsOf(w, one.case), ["response", "withdrawal"]);
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "a response its sender withdrew after it was signed for isn't placed, and its item offers to close it alone": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const { filing } = await comes(w, one.case);
    const early = await signs(w, { place: "filing", filing });
    await w.pass(MINUTE);
    const { document } = await w.done("ann", readFiling, { filing });
    const source = await givenBySomeone(w, String(document), "dee");
    const given = new Date(w.clock.now()).toISOString();
    const evidence = { words: "They wrote to us.", cites: null };
    await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
    assert.equal(await w.refused("ann", placeEntry, sent(early)), "filing_barred");
    const [item] = await itemsOf(w, "ann", "docket-2");
    const door = Array.isArray(item?.door) ? item.door : [];
    assert.deepEqual(
      [item?.summary.code, door.map(({ op }) => String(op.name))],
      ["response_withdrawn", ["decline_filing"]],
    );
    assert.deepEqual(inPublic(w, one.case), []);
  },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  "a receipt says that a letter came, and a reaction is public as its archive copy, never as the article itself":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const { filing } = await comes(w, one.case, { namesPrivatePerson: true });
      await places(w, { place: "receipt", filing, reason: "It names somebody in no public role." });
      assert.equal((await stands(w, filing)).is, "received");

      const address = "https://post.example.org/lease";
      const page = await capture(w, address, "Nobody voted, the Post has learned.\n");
      const copy = await archived(w, address, page.bytes);
      const words = "The Post says that nobody voted.";
      const from = { who: "other", name: "The Harbor Post" };
      const stated = response(one.case, { kind: "reaction", from, origin: null, summary: { words, drafted: null } });
      const { inPlaceOf, homeDetails, ...reaction } = stated as unknown as Record<string, unknown>;
      const listed = await files(w, reaction as never, page.document);
      assert.deepEqual(await due(w), ["listing_chosen"]);
      await places(w, { place: "filing", filing: listed });
      const entry = inPublic(w, one.case)[1];
      const body = entry !== undefined && "entry" in entry.says ? entry.says.entry.body : assert.fail("it is public");
      assert.ok(body.kind === "reaction");
      const { archived: at, carried, origin } = body.captured;
      assert.deepEqual([body.shelf, body.summary, at, carried, origin], ["reactions", words, copy, false, address]);
      assert.deepEqual(await due(w), []);
    },

  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  "a withdrawal stands once and is never lifted, in a counsel matter too": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const counsel = w.here.projects.get(TIPS) ?? assert.fail("the project is there");
    counsel.counsel = true;
    const signed = await signs(w, withdrawal(one.case));
    assert.deepEqual(signed.prepared.told.stamps, [{ case: one.case, edition: 1 }]);
    assert.equal(await w.refused("bo", withdrawEditions, sent(signed)), "not_an_owner");
    const placed = await w.done("ann", withdrawEditions, sent(signed));
    assert.deepEqual(await w.done("ann", withdrawEditions, sent(signed)), placed);
    assert.equal(inPublic(w, one.case).length, 1);
    const lifts = { place: "take_back", case: one.case, entry: 1, reason: "We stand by it." } as const;
    assert.equal(await w.refused("ann", prepareEntry, lifts), "entry_final");
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  "an order a member filed holds from its entry on, though its copy can't go, and a later one ends its hold": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const paper = await bring(w, "It is ordered that the title be sealed.\n");
    await limit(w, paper.document, [TIPS]);
    const its = { kind: "court_order", case: one.case, edition: 1, reason: "It came by courier." };
    const states = { ...its, received: "2026-12-22", origin: null, printed: null } as never;
    const { filing } = await w.done("ann", fileToDocket, { states, rests: { document: paper.document, came: null } });
    const [item] = await itemsOf(w, "ann", "docket-2");
    const door = Array.isArray(item?.door) ? item.door : [];
    assert.deepEqual(
      [item?.summary.code, door.map(({ op }) => String(op.name))],
      ["order_to_enter", ["enter_court_order"]],
    );
    const order: OrderAsked = {
      place: "court_order",
      case: one.case,
      editions: 1,
      document: paper.document,
      origin: "The county court",
      carries: false,
      printed: null,
      order: { effect: "seal", parts: [{ part: "field", edition: 1, at: "title" }] },
      says: "A court ordered part of it sealed.",
      drafted: null,
      filing,
    };
    await w.done("ann", enterCourtOrder, sent(await signs(w, order)));
    assert.deepEqual([await stands(w, filing), await due(w)], [{ is: "placed", entry: 1, takenBackBy: null }, []]);
    const named = async (who: string) =>
      (await w.done(who, placings, { case: one.case, after: null, limit: 1 })).items.map((placing) => placing.filing);
    assert.deepEqual([await named("ann"), await named("dee")], [[filing], [null]]);
    const shown = () => {
      const read = publishedEdition(publicationOf(w), { case: one.case, edition: 1 });
      return read.ok ? read.value.document.shown : assert.fail("it is published");
    };
    assert.equal(shown(), "in_part");
    const later = await capture(w, "https://example.org/order", "The seal is lifted.\n");
    const ends: OrderAsked = {
      ...order,
      document: later.document,
      origin: null,
      carries: true,
      printed: { is: "none" },
      order: { effect: "unseal", order: 1, parts: null },
      says: "The seal was lifted.",
      filing: null,
    };
    await w.done("ann", enterCourtOrder, sent(await signs(w, ends)));
    const { says } = inPublic(w, one.case)[1] ?? assert.fail("it is public");
    const body = "entry" in says ? says.entry.body : assert.fail("nothing withholds it");
    assert.ok(body.kind === "court_order" && body.captured.carried);
    const file = await readPublishedFile(publicationOf(w), body.captured.sha256, { offset: 0, length: 100 });
    assert.deepEqual(file.ok && file.value.bytes, later.bytes);
    assert.equal(shown(), "whole");
  },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "one entry answers every conflict that was unseen as it was signed, for each owner, until it is taken back": async (
    s,
    env,
  ) => {
    const projects = { [TIPS]: project(["ann", "bo"], ["cy"]), [DUES]: project(["ann"], ["dee"], { hidden: true }) };
    const w = world(s, env, { projects });
    const one = await aCase(w);
    const { question } = one.about;
    const hidden = async (words: string, claim: string) => {
      const other = await concluded(w, words, claim, one.paper.document);
      await draws(w, DUES, other.question, other);
      await w.pass(SECOND);
      const about = { claim: { question, version: "first" } };
      return conflict(w, about, { conclusion: { question: other.question, project: DUES } });
    };
    const owed = async (who: string) =>
      (await w.done(who, docketOwes, { case: null, after: null, limit: 50 })).items.flatMap((its) =>
        its.owes === "contradiction" ? [its.candidate] : [],
      );
    const answers = (candidate: string | null): ListingAsked => ({
      place: "disclosure",
      case: one.case,
      edition: 1,
      says: "It rests on a disputed point.",
      drafted: null,
      document: null,
      answers: { finding: question, candidate },
    });
    const first = await hidden("Who voted?", "The Board voted in May");
    const second = await hidden("When did it meet?", "It met and voted in June");
    const items = await itemsOf(w, "bo", "docket-2");
    assert.deepEqual([items.map(({ summary }) => summary.code), await due(w, "cy")], [["contradiction_found"], []]);
    assert.ok(![first, second].some((id) => JSON.stringify(items).includes(id)));

    await w.pass(SECOND);
    await places(w, answers(null), "bo");
    assert.deepEqual([await owed("bo"), await owed("ann")], [[], []]);
    await w.pass(SECOND);
    const third = await hidden("Who signed it?", "The clerk signed after the vote");
    assert.deepEqual([await owed("bo"), await owed("ann")], [[null], [third]]);
    await places(w, answers(third));
    assert.deepEqual([await owed("bo"), await owed("ann")], [[], []]);
    assert.equal(await w.refused("bo", prepareEntry, answers(null)), "nothing_owed");
    await places(w, { place: "take_back", case: one.case, entry: 1, reason: "It named the wrong finding." });
    assert.deepEqual(new Set(await owed("ann")), new Set([first, second]));
  },
});
