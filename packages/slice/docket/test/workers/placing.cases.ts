import assert from "node:assert/strict";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { answerAsSource, knock, pullItem, recordWithdrawal } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, STRANGER, TIPS } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { archived } from "@civicsmith/world/intake-fetch";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { keyOf, newKey, sign } from "@civicsmith/world/keys";
import {
  declineFiling,
  docketOwes,
  fileToDocket,
  type ListingAsked,
  placeEntry,
  placings,
  prepareEntry,
  readFiling,
  restateFiling,
  sendToDocket,
} from "../../contract.ts";
import { aCase, files, inPublic, itemsOf, kindsOf, places, response, sent, signs, stands } from "./signing.ts";
import { world } from "./world.ts";

const CONTACT = "clerk@port.example.org";
const STATED = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;

export const Cases = casesObject({
  "an entry is public by an owner's signature over exactly its text, once, and names no member": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const { receipt } = await w.done(STRANGER, sendToDocket, {
      case: one.case,
      edition: 1,
      as: "subject",
      name: "The Port Board",
      handed: { text: "We disagree." },
      contact: CONTACT,
    });
    const rests = { item: receipt, stated: STATED };
    const { filing } = await w.done("dee", fileToDocket, { states: response(one.case) as never, rests });
    const asked = { place: "filing", filing } as const;
    assert.equal(await w.refused("bo", prepareEntry, asked), "not_an_owner");
    // Its file has yet to be checked.
    assert.equal(await w.refused("ann", prepareEntry, asked), "filing_barred");
    await w.settle();
    const due = async () => (await itemsOf(w, "ann", "docket-2")).map(({ summary }) => summary.code);
    assert.deepEqual([await due(), await itemsOf(w, "bo", "docket-2")], [["response_owed"], []]);

    const signed = await signs(w, asked);
    const { told, statement } = signed.prepared;
    assert.deepEqual(
      [told.final, told.copy],
      [false, { signedIn: false, supplied: true, cleaned: null, printed: null }],
    );
    const isRefused = (over: object, by = "ann") => w.refused(by, placeEntry, { ...sent(signed), ...over });
    assert.equal(await isRefused({ text: signed.text.replace("A letter", "a letter") }), "entry_differs");
    assert.equal(await isRefused({ asked: { place: "receipt", filing, reason: "Why." } }), "receipt_not_fitting");
    assert.equal(await isRefused({}, "bo"), "not_an_owner");
    const other = await sign(await newKey(), NS_DOCKET, bytesOf(statement));
    assert.match(await isRefused({ signature: other }), /^(key_not_accepted|signature_refused)$/);
    const elsewhere = await sign(await keyOf(w, "ann"), "bio-ratify", bytesOf(statement));
    assert.equal(await isRefused({ signature: elsewhere }), "signature_refused");
    assert.deepEqual(inPublic(w, one.case), []);

    const placed = await w.done("ann", placeEntry, sent(signed));
    assert.deepEqual(await w.done("ann", placeEntry, sent(signed)), placed);
    const [entry, ...more] = inPublic(w, one.case);
    assert.deepEqual(more, []);
    assert.ok(entry !== undefined && "text" in entry.says);
    assert.equal(entry.says.text, signed.text);
    assert.doesNotMatch(entry.says.text, /\b(ann|bo|cy|dee)\b/i);
    for (const kept of [CONTACT, receipt, filing, one.about.project]) assert.ok(!entry.says.text.includes(kept));
    assert.deepEqual(await due(), []);
    assert.deepEqual(await stands(w, filing), { is: "placed", entry: 1, takenBackBy: null });
    assert.equal(await w.refused("ann", prepareEntry, asked), "filing_settled");
    const page = { case: one.case, after: null, limit: 1 };
    const { items, next } = await w.done("cy", placings, page);
    assert.deepEqual([items[0]?.by, items[0]?.stands.is, next], ["ann", "placed", null]);

    await places(w, { place: "take_back", case: one.case, entry: 1, reason: "It is another's." });
    const owed = await w.done("ann", docketOwes, page);
    assert.deepEqual(
      owed.items.map((due) => due.owes === "filing" && due.filing),
      [filing],
    );
    assert.deepEqual(await due(), ["response_owed"]);
    // No entry is dated before the last one.
    const again = await signs(w, asked);
    const early = again.text.replace(/"date":"[^"]+"/, '"date":"2026-12-21"');
    assert.notEqual(early, again.text);
    assert.equal(await w.refused("ann", placeEntry, { ...sent(again), text: early }), "entry_differs");
    await places(w, asked);
    assert.deepEqual(kindsOf(w, one.case), ["response", "take_back", "response"]);
    const newest = await w.done("cy", placings, page);
    const older = await w.done("cy", placings, { ...page, after: newest.next, limit: 5 });
    assert.deepEqual(
      [...newest.items, ...older.items].map((its) => its.entry),
      [3, 2, 1],
    );
  },

  "what tells of a private person or a home is public in no entry; a receipt says that it came": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const letter = await bring(w, "Jo of the third floor saw it all.\n");
    for (const over of [{ namesPrivatePerson: true }, { homeDetails: "not_to_show" }] as const) {
      const from = { who: "other", name: `Sender ${Object.keys(over)[0]}` };
      const filing = await files(w, response(one.case, { ...over, from }), letter.document);
      assert.equal(await w.refused("ann", prepareEntry, { place: "filing", filing }), "filing_barred");
      const reason = "It names somebody in no public role.";
      const { prepared } = await signs(w, { place: "receipt", filing, reason });
      assert.doesNotMatch(prepared.text, /sha256|A letter to the team/);
      await places(w, { place: "receipt", filing, reason });
      assert.equal((await stands(w, filing)).is, "received");
    }
    const unasked = await files(w, response(one.case, { homeDetails: "own_unasked" }), letter.document);
    assert.equal(await w.refused("ann", prepareEntry, { place: "filing", filing: unasked }), "filing_barred");
    assert.equal(
      await w.refused("ann", prepareEntry, { place: "receipt", filing: unasked, reason: "Why." }),
      "receipt_not_fitting",
    );

    // A letter somebody gave names nobody who may be shown; a page on the web came from nobody.
    const page = await capture(w, "https://example.org/lease", "A second lease.\n");
    const disclosure = (over: object, printed: unknown = { is: "none" }): ListingAsked =>
      ({
        place: "disclosure",
        case: one.case,
        edition: 1,
        says: "A second lease came to light.",
        drafted: null,
        document: { document: page.document, origin: null, printed },
        answers: null,
        ...over,
      }) as ListingAsked;
    const code = (asked: ListingAsked) => w.refused("ann", prepareEntry, asked);
    for (const printed of [null, { is: "to_cover" }, { is: "covered" }])
      assert.equal(await code(disclosure({}, printed)), "document_barred");
    const says = "It was signed at 12 Harbor Street.";
    const { contacts } = (await signs(w, disclosure({ says }))).prepared.told;
    assert.deepEqual(contacts, {
      found: [{ is: "street_address", in: "says", words: "12 Harbor Street." }],
      readsStreets: true,
    });
    const given = { document: letter.document, origin: "The clerk", printed: { is: "none" } };
    assert.equal(await code(disclosure({ document: given })), "document_barred");
    const closed = await bring(w, "For you alone.\n");
    await limit(w, closed.document, [TIPS]);
    const limited = { document: closed.document, origin: "The clerk", printed: { is: "none" } };
    assert.equal(await code(disclosure({ document: limited })), "document_barred");
    const { told } = (await signs(w, disclosure({}, { is: "left_visible", reason: "It is the harm itself." })))
      .prepared;
    assert.deepEqual(told.copy?.printed, { is: "left_visible", reason: "It is the harm itself." });
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a response whose sender's withdrawal waits is neither listed nor told of as received": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const secret = "the heron stood in the reeds until morning";
    const material = { text: "We disagree." };
    const { receipt } = await w.done(STRANGER, knock, { material, note: null, contact: null, secret: { own: secret } });
    const { filed } = await w.done("ann", pullItem, {
      item: receipt,
      stated: { ...STATED, purpose: { question: null, project: null }, limitedTo: null } as never,
      reason: "It answers the case.",
    });
    await w.settle();
    const filing = await files(w, response(one.case, { namesPrivatePerson: true }), filed.document);
    const bars = async () => (await w.done("ann", readFiling, { filing })).bars;
    assert.deepEqual(await bars(), ["names_private_person"]);
    const asked = { place: "receipt", filing, reason: "It names a private person." } as const;
    const early = await signs(w, asked);
    await w.done(STRANGER, answerAsSource, { secret, ask: null, answer: "withdraw" });
    assert.deepEqual(await bars(), ["source_protected", "names_private_person"]);
    assert.equal(await w.refused("ann", prepareEntry, asked), "filing_barred");
    assert.equal(await w.refused("ann", placeEntry, sent(early)), "filing_barred");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a response its sender withdrew is closed by an owner, unsaid in public, and is owed anew when sent again": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const sends = async (as: string, who: string, text: string) => {
      const name = as === "subject" ? "The Port Board" : "A neighbor";
      const letter = { case: one.case, edition: 1, as, name, handed: { text }, contact: null };
      const { receipt } = await w.done(STRANGER, sendToDocket, letter as never);
      const states = response(one.case, { from: { who: as, name }, namesPrivatePerson: who === "receipt" });
      return { rests: { item: receipt, stated: STATED }, states: states as never };
    };
    const read = (filing: string) => w.done("ann", readFiling, { filing });
    const declines = async (filing: string) => ({
      filing,
      seen: (await read(filing)).seen,
      because: "withdrawn" as const,
      reason: "They wrote to take it back.",
    });
    const due = async () => (await itemsOf(w, "ann", "docket-2")).map(({ summary }) => summary.code);

    const { filing } = await w.done("dee", fileToDocket, await sends("subject", "whole", "We disagree."));
    const { filing: named } = await w.done("dee", fileToDocket, await sends("other", "receipt", "Jo saw it all."));
    await w.settle();
    const asked = { place: "filing", filing } as const;
    const receipt = { place: "receipt", filing: named, reason: "It names a private person." } as const;
    const early = await signs(w, asked);
    assert.equal(await w.refused("ann", declineFiling, await declines(filing)), "must_be_listed");
    w.clock.advance(60_000);
    for (const its of [filing, named]) {
      const { document } = await read(its);
      const source = await givenBySomeone(w, String(document), "dee");
      const given = new Date(w.clock.now()).toISOString();
      const evidence = { words: "They wrote to us.", cites: null };
      await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
    }
    const { bars, owed } = await read(filing);
    assert.deepEqual([bars, owed], [["sender_withdrew"], true]);
    assert.deepEqual(await due(), ["response_withdrawn", "response_withdrawn"]);
    const [item] = await itemsOf(w, "ann", "docket-2");
    const door = Array.isArray(item?.door) ? item.door : [];
    assert.deepEqual(
      door.map(({ op }) => String(op.name)),
      ["decline_filing"],
    );
    assert.equal(await w.refused("ann", prepareEntry, asked), "filing_barred");
    assert.equal(await w.refused("ann", placeEntry, sent(early)), "filing_barred");
    assert.equal(await w.refused("ann", prepareEntry, receipt), "filing_barred");

    // The same words sent again, before the first is closed and after.
    w.clock.advance(60_000);
    const { filing: second } = await w.done("dee", fileToDocket, await sends("subject", "whole", "We disagree."));
    assert.deepEqual([(await read(second)).bars, (await read(filing)).bars], [[], ["sender_withdrew"]]);
    assert.equal(await w.refused("dee", declineFiling, await declines(filing)), "not_an_owner");
    for (const its of [filing, named]) await w.done("ann", declineFiling, await declines(its));
    const { stands: closed, history, owed: isOwed } = await read(filing);
    assert.ok(closed.is === "declined" && closed.because === "withdrawn" && closed.reason !== null);
    assert.deepEqual([history.map(({ did }) => did), isOwed], [["filed", "declined"], false]);
    assert.deepEqual([await due(), inPublic(w, one.case)], [["response_owed"], []]);
    const { filing: third } = await w.done("dee", fileToDocket, await sends("other", "whole", "Jo saw it all."));
    assert.deepEqual((await read(third)).bars, []);

    await places(w, { place: "filing", filing: second });
    assert.deepEqual([await due(), kindsOf(w, one.case)], [["listing_chosen"], ["response"]]);
  },

  "a reaction is public as its archive copy and the team's words, and never as the article itself": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const address = "https://post.example.org/lease";
    const page = await capture(w, address, "Nobody voted, the Post has learned.\n");
    const words = "The Post says that nobody voted.";
    const from = { who: "other", name: "The Harbor Post" };
    const reaction = (summary: string | null) => {
      const stated = response(one.case, { kind: "reaction", from, origin: null });
      const { inPlaceOf, homeDetails, ...both } = stated as unknown as Record<string, unknown>;
      return { ...both, summary: summary === null ? null : { words: summary, drafted: null } } as never;
    };
    const filing = await files(w, reaction(null), page.document);
    const read = () => w.done("ann", readFiling, { filing });
    const before = await read();
    assert.deepEqual([...before.bars].sort(), ["archive_copy_missing", "summary_missing"]);
    const asked = { place: "filing", filing } as const;
    assert.equal(await w.refused("ann", prepareEntry, asked), "filing_barred");
    const written = { filing, seen: before.seen, states: reaction(words), why: "I read it.", copy: null };
    await w.done("dee", restateFiling, written);
    assert.deepEqual((await read()).bars, ["archive_copy_missing"]);
    const copy = await archived(w, address, page.bytes);
    const now = await read();
    assert.deepEqual([now.bars, now.archived, now.owed], [[], copy, false]);
    const chosen = async () => (await itemsOf(w, "ann", "docket-2")).map(({ summary }) => summary.code);
    assert.deepEqual(await chosen(), ["listing_chosen"]);
    const { prepared } = await signs(w, asked);
    assert.equal(prepared.told.copy, null);
    await places(w, asked);
    const [entry] = inPublic(w, one.case);
    const body = entry !== undefined && "entry" in entry.says ? entry.says.entry.body : assert.fail("it is public");
    assert.ok(body.kind === "reaction");
    const { archived: at, carried, origin } = body.captured;
    assert.deepEqual([body.shelf, body.summary, at, carried, origin], ["reactions", words, copy, false, address]);
    assert.deepEqual(await chosen(), []);
  },

  "a newer edition is quoted once, a grant ends once, and a counsel matter lists nothing more": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    await published(w, one.about, { of: one.case });
    const newer = { place: "new_edition", case: one.case, newer: 2 } as const;
    const { prepared } = await signs(w, newer);
    assert.deepEqual(JSON.parse(prepared.text).body.whatChanged, ["We added a paper."]);
    await places(w, newer);
    assert.equal(await w.refused("ann", prepareEntry, newer), "nothing_owed");
    await places(w, { place: "take_back", case: one.case, entry: 1, reason: "It was listed early." });

    const reason = "They speak for the tenants.";
    const granted = { place: "standing_granted", case: one.case, edition: 1, holder: "The Tenants", reason } as const;
    assert.equal((await signs(w, granted)).prepared.told.final, true);
    await places(w, granted);
    const ends = { place: "standing_withdrawn", case: one.case, grant: 3, reason: "They disbanded." } as const;
    assert.equal(await w.refused("ann", prepareEntry, { ...ends, grant: 2 }), "entry_unknown");
    await places(w, ends);
    assert.equal(await w.refused("ann", prepareEntry, ends), "entry_unknown");
    await places(w, newer);

    const project = w.here.projects.get(TIPS) ?? assert.fail("the project is there");
    project.counsel = true;
    assert.equal(await w.refused("ann", prepareEntry, granted), "counsel_matter");
    await places(w, { place: "take_back", case: one.case, entry: 5, reason: "It says too much." });
    assert.equal(kindsOf(w, one.case).at(-1), "take_back");
  },
});
