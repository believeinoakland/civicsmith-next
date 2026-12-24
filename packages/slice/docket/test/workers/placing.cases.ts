import assert from "node:assert/strict";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, TIPS } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { keyOf, newKey, sign } from "@civicsmith/world/keys";
import { docketOwes, type ListingAsked, placeEntry, placings, prepareEntry } from "../../contract.ts";
import { aCase, files, inPublic, kindsOf, places, response, sent, signs, stands } from "./signing.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  "an entry is public by an owner's signature over exactly its text, once, and names no member": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const letter = await bring(w, "We disagree.\n");
    const filing = await files(w, response(one.case), letter.document);
    const asked = { place: "filing", filing } as const;
    assert.equal(await w.refused("bo", prepareEntry, asked), "not_an_owner");

    const signed = await signs(w, asked);
    const { told, statement } = signed.prepared;
    assert.deepEqual([told.final, told.copy], [false, { signedIn: false, supplied: true, printed: null }]);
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
    assert.doesNotMatch(entry.says.text, /\b(ann|dee)\b/i);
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
    const street = "She lives at 12 Harbor Street.";
    assert.equal(await code(disclosure({ says: street })), "text_malformed");
    assert.equal(await code(disclosure({}, { is: "left_visible", reason: street })), "text_malformed");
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
