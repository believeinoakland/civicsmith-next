import assert from "node:assert/strict";
import {
  approveRedaction,
  arrivalsOf,
  beginUpload,
  expungeDocument,
  holdersOf,
  type InformationId,
  putUploadPart,
  redactDocument,
} from "@civicsmith/intake-capture";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { markPhoto } from "@civicsmith/slice-content";
import { type EntryCapture, readDocketEntry } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, MINUTE, TIPS, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring, capture, capturingOf, limit } from "@civicsmith/world/intake-capture";
import { archived } from "@civicsmith/world/intake-fetch";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  type DeletionAsked,
  type EntryAsked,
  type ListingAsked,
  type OrderAsked,
  prepareEntry,
} from "../../contract.ts";
import { packed } from "./packed.ts";
import { PHOTO, takes } from "./photo.ts";
import { aCase, files, prepares, response } from "./signing.ts";
import { world } from "./world.ts";

const capturedIn = (text: string): EntryCapture => JSON.parse(text).body.captured;
const refused = (w: World, asked: EntryAsked, by = "ann") => w.refused(by, prepareEntry, asked);
type Disclosing = Extract<ListingAsked, { place: "disclosure" }>;
const disclosure = (of: string, document: Disclosing["document"], over: Partial<Disclosing> = {}): Disclosing => ({
  place: "disclosure",
  case: of,
  edition: 1,
  says: "A second lease came to light.",
  drafted: null,
  document,
  answers: null,
  ...over,
});
const orderOn = (of: string, document: string, over: Partial<OrderAsked> = {}): OrderAsked => ({
  place: "court_order",
  case: of,
  editions: 1,
  document,
  origin: "The county court",
  carries: false,
  printed: null,
  order: { effect: "seal", parts: [{ part: "field", edition: 1, at: "title" }] },
  says: "A court ordered part of it sealed.",
  drafted: null,
  filing: null,
  ...over,
});
const naming = (...materials: Sha256Hex[]) =>
  ({ effect: "seal", parts: materials.map((material) => ({ part: "material", material })) }) as never;
/** The copy that a member made of a document, with something left out, approved for the team, or to stay as limited
 *  as that document. */
async function redacts(
  w: World,
  document: string,
  bytes: Uint8Array,
  name: string,
  copyTo: "team" | "as_original" = "team",
): Promise<InformationId> {
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name,
    mediaType: null,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const { redaction } = await w.done("ann", redactDocument, {
    document,
    removals: [{ place: { at: "extent", extent: paragraph(0) }, class: "other", reason: "It names a tenant." }],
    copy: { made: "by_member", upload },
  });
  await w.settle();
  const { approved } = await w.done("ann", approveRedaction, { redaction, copyTo, reason: "It may be read." });
  await w.settle();
  return approved?.document ?? assert.fail("it was approved");
}

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "a response is prepared for an owner alone, whole and with no member named, and says that its sender isn't known":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const letter = await bring(w, "We disagree.\n");
      const filing = await files(w, response(one.case), letter.document);
      const asked = { place: "filing", filing } as const;
      assert.equal(await refused(w, asked, "bo"), "not_an_owner");
      const { text, told, sha256: digest } = await prepares(w, asked);
      assert.deepEqual([(await prepares(w, asked)).text, sha256(text)], [text, digest]);
      const entry = readDocketEntry(text);
      assert.ok(entry.ok && entry.value.body.kind === "response");
      const { sha256: stated, carried, sealed } = entry.value.body.captured;
      assert.deepEqual([entry.value.date, stated, carried, sealed], ["2026-12-22", sha256(letter.bytes), true, false]);
      assert.doesNotMatch(text, /\b(ann|bo|cy|dee)\b/i);
      for (const kept of [filing, letter.document, one.about.project]) assert.ok(!text.includes(kept));
      assert.deepEqual(told.copy, { signedIn: false, supplied: true, cleaned: null, printed: null });
      assert.deepEqual([told.final, told.senderUntold, told.stamps], [false, true, []]);
    },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "what tells of a private person or a home is prepared as a receipt alone, and a document of the team's own only once looked at":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const letter = await bring(w, "Jo of the third floor saw it all.\n");
      const reason = "It names somebody in no public role.";
      for (const over of [{ namesPrivatePerson: true }, { homeDetails: "not_to_show" }] as const) {
        const from = { who: "other", name: `Sender ${Object.keys(over)[0]}` };
        const filing = await files(w, response(one.case, { ...over, from }), letter.document, "not_told");
        assert.equal(await refused(w, { place: "filing", filing }), "filing_barred");
        const { text } = await prepares(w, { place: "receipt", filing, reason });
        assert.doesNotMatch(text, /sha256|A letter to the team/);
      }
      const unasked = await files(w, response(one.case, { homeDetails: "own_unasked" }), letter.document, "not_told");
      assert.equal(await refused(w, { place: "filing", filing: unasked }), "filing_barred");
      assert.equal(await refused(w, { place: "receipt", filing: unasked, reason }), "receipt_not_fitting");

      const page = await capture(w, "https://example.org/lease", "A second lease.\n");
      const its = (printed: unknown) => ({ document: page.document, origin: null, printed }) as Disclosing["document"];
      for (const printed of [null, { is: "to_cover" }, { is: "covered" }])
        assert.equal(await refused(w, disclosure(one.case, its(printed))), "document_barred");
      const left = { is: "left_visible", reason: " It is the harm itself. " };
      assert.equal(await refused(w, disclosure(one.case, its({ ...left, reason: " " }))), "text_malformed");
      const says = "It was signed at 12 Harbor Street.";
      const { told } = await prepares(w, disclosure(one.case, its(left), { says }));
      assert.deepEqual(told.copy?.printed, { is: "left_visible", reason: "It is the harm itself." });
      assert.deepEqual(told.contacts, {
        found: [{ is: "street_address", in: "says", words: "12 Harbor Street." }],
        readsStreets: true,
      });
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo goes as the copy in which areas are covered, its own fingerprint sealed, and the owner is told where the original shows":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const { document } = await takes(w, PHOTO, "photo.png");
      const its = { document, origin: "The counter", printed: { is: "covered" } } as const;
      assert.equal(await refused(w, disclosure(one.case, its)), "document_barred");
      await w.done("bo", markPhoto, { document, areas: [{ box: [0, 0, 8, 8], shows: "person", reason: null }] });
      await w.pass(MINUTE);
      const { text, told } = await prepares(w, disclosure(one.case, its));
      const { sealed, copy, carried } = capturedIn(text);
      assert.ok(copy?.as === "photo_copy" && copy.covered && sealed && carried);
      assert.ok(!text.includes(sha256(PHOTO)));
      assert.deepEqual([told.copy?.cleaned, told.copy?.supplied, told.pointsToOriginal], ["photo_copy", false, false]);
      for (const [origin, points] of [
        ["https://example.org/photo", true],
        ["Seen at example.org/photo.", true],
        ["By mail from jo.ann.smith@example.org", false],
      ] as const) {
        const { told: linked } = await prepares(w, disclosure(one.case, { ...its, origin }));
        assert.equal(linked.pointsToOriginal, points);
      }
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:yq4kcs — Only the submitter redacts its own material
  "an owner is told where the original shows of a file cut from a redacted archive, and not of one the original held or somebody sent":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const [same, left] = [bytesOf("The lease was signed.\n"), bytesOf("The tenant is ------.\n")];
      const whole = packed({ "tenant.txt": bytesOf("The tenant is Joan Marsh.\n"), "same.txt": same });
      const { document } = await takes(w, whole, "lease.zip");
      const covered = await redacts(w, document, packed({ "tenant.txt": left, "same.txt": same }), "copy.zip");
      const archives: readonly string[] = [document, covered];
      const cut = (bytes: Uint8Array) =>
        holdersOf(capturingOf(w), sha256(bytes)).find((held) => !archives.includes(held.document))?.document ??
        assert.fail("it was cut from the archive");
      await w.pass(MINUTE);
      const origin = "https://example.org/lease.zip";
      const points = async (asked: EntryAsked) => (await prepares(w, asked)).told.pointsToOriginal;
      const of = (bytes: Uint8Array, is: "covered" | "none") =>
        points(disclosure(one.case, { document: cut(bytes), origin, printed: { is } }));
      assert.deepEqual([await of(left, "covered"), await of(same, "none")], [true, false]);
      const { document: letter } = await bring(w, left);
      assert.equal(letter, cut(left));
      const filing = await files(w, response(one.case, { origin }), letter);
      assert.equal(await points({ place: "filing", filing }), false);
      const { inPlaceOf: _, ...said } = response(one.case, { kind: "statement", origin }) as never as {
        inPlaceOf: null;
      };
      const statement = await files(w, said as never, letter);
      assert.equal(await points({ place: "filing", filing: statement }), false);
      // Neither the original's expunging nor then the copy's takes the warning away, though another archive held the file.
      await takes(w, packed({ "found.txt": left }), "found.zip");
      const kept = bytesOf("The rent is paid.\n");
      const limitedTo = [one.about.project];
      const { document: limited } = await takes(w, packed({ "kept.txt": kept }), "kept.zip", { limitedTo });
      const open = await redacts(w, limited, packed({ "kept.txt": kept, "left.txt": bytesOf("------\n") }), "open.zip");
      await w.pass(MINUTE);
      // A document of its own, apart from the limited one: nothing it says of itself leads to the original.
      const ofOpen = holdersOf(capturingOf(w), sha256(kept)).find(({ document: one }) => {
        const [first, ...more] = arrivalsOf(capturingOf(w), one);
        return first?.from === open && more.length === 0;
      })?.document;
      assert.ok(ofOpen !== undefined);
      const ofKept = () => points(disclosure(one.case, { document: ofOpen, origin, printed: { is: "none" } }));
      const expunges = async (gone: string) => {
        const removal = { document: gone, ground: { ground: "confidential" }, reason: "They asked." } as const;
        await w.done("ann", expungeDocument, removal);
        await w.pass(MINUTE);
      };
      await expunges(document);
      await expunges(limited);
      // What either original held is known while its copy is held, and no longer once that is gone: which it was isn't kept.
      assert.deepEqual([await of(left, "none"), await of(same, "none"), await ofKept()], [true, false, false]);
      await expunges(covered);
      assert.deepEqual([await of(left, "none"), await of(same, "none")], [true, true]);
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "that a redacted archive held a file never shows that its own original did, once either is expunged": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const [same, left] = [bytesOf("The lease was signed.\n"), bytesOf("The tenant is ------.\n")];
    const zip = (tenant: Uint8Array, note: string) =>
      packed({ "tenant.txt": tenant, "same.txt": same, "note.txt": bytesOf(note) });
    const limitedTo = [one.about.project];
    const tenant = bytesOf("The tenant is Joan Marsh.\n");
    const { document } = await takes(w, zip(tenant, "A note.\n"), "lease.zip", { limitedTo });
    const first = await redacts(w, document, zip(left, "A note.\n"), "first.zip", "as_original");
    await w.pass(MINUTE);
    const second = await redacts(w, first, zip(left, "------\n"), "second.zip");
    await w.pass(MINUTE);
    const points = async (bytes: Uint8Array) => {
      // The open document that was cut from the second copy, apart from the limited one of the same bytes.
      const its = holdersOf(capturingOf(w), sha256(bytes)).find(({ document: held }) =>
        arrivalsOf(capturingOf(w), held).every(({ from }) => from === second),
      );
      const document = its?.document ?? assert.fail("it was cut from the second copy");
      const origin = "https://example.org/lease.zip";
      return (await prepares(w, disclosure(one.case, { document, origin, printed: { is: "none" } }))).told
        .pointsToOriginal;
    };
    for (const [gone, ofSame] of [
      [document, false],
      [first, true],
    ] as const) {
      await w.done("ann", expungeDocument, {
        document: gone,
        ground: { ground: "confidential" },
        reason: "They asked.",
      });
      await w.pass(MINUTE);
      assert.deepEqual([await points(left), await points(same)], [true, ofSame]);
    }
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "an owner is told of a person named in where they say a document came from, and that a file with nothing to clean goes itself":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const person = await entity(w, "person", "Joan Marsh");
      const { document, bytes } = await takes(w, "A second lease.\n", "lease.txt");
      await w.pass(MINUTE);
      const its = { document, origin: "Given by Joan Marsh", printed: { is: "none" } } as const;
      const { text, told } = await prepares(w, disclosure(one.case, its));
      assert.deepEqual([capturedIn(text).sealed, capturedIn(text).sha256], [false, sha256(bytes)]);
      assert.deepEqual([told.copy?.cleaned, told.copy?.supplied], [null, true]);
      const order = await prepares(w, orderOn(one.case, document, { origin: "Served by Joan Marsh" }));
      for (const { persons } of [told, order.told])
        assert.deepEqual(
          persons.map((it) => it.person as string),
          [person],
        );
    },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "an order is prepared whatever stands against its copy, which it then says nothing of but a sealed fingerprint":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const ref = { case: one.case, edition: 1 };
      const paper = await bring(w, "It is ordered that the title be sealed.\n");
      await limit(w, paper.document, [TIPS]);
      const order = orderOn(one.case, paper.document);
      const code = (over: Partial<OrderAsked>) => refused(w, { ...order, ...over });
      assert.equal(await code({ carries: true, printed: { is: "none" } }), "document_barred");
      assert.equal(await code({ origin: null }), "text_malformed");
      assert.equal(await code({ says: "The harbor lease" }), "words_under_order");
      assert.equal(await code({ order: { effect: "seal", parts: [{ part: "entry", entry: 9 }] } }), "order_unmatched");
      const filing = await files(w, response(one.case), one.paper.document);
      assert.equal(await code({ filing }), "filing_not_fitting");
      const { text, told } = await prepares(w, order);
      const { sealed, carried, archived: at } = capturedIn(text);
      assert.deepEqual([sealed, carried, at], [true, false, null]);
      // What the copy holds could be tried against its plain digest.
      assert.ok(!text.includes(sha256(paper.bytes)));
      assert.deepEqual([told.final, told.reaches, told.copy, told.pointsToOriginal], [true, [ref], null, false]);

      const address = "https://example.org/order";
      const page = await capture(w, address, "The seal is ordered.\n");
      const held = await archived(w, address, page.bytes);
      const open = orderOn(one.case, page.document, { origin: null });
      const without = await prepares(w, open);
      assert.deepEqual([without.text.includes(held), capturedIn(without.text).origin], [false, address]);
      assert.equal(without.told.pointsToOriginal, true);
      const whole = await prepares(w, { ...open, carries: true, printed: { is: "none" } });
      assert.deepEqual([capturedIn(whole.text).sha256, capturedIn(whole.text).archived], [sha256(page.bytes), held]);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an owner is told of each edition an order reaches and of a redacted copy it doesn't, and what it names isn't brought again":
    async (s, env) => {
      const w = world(s, env);
      const [one, two] = [await aCase(w), await aCase(w)];
      const { document, bytes } = one.paper;
      const copy = await redacts(w, document, bytesOf("The Board approved the ------\n"), "copy.txt");
      const paper = await bring(w, "It is ordered.\n");
      const order = orderOn(one.case, paper.document, { order: naming(sha256(bytes)) });
      const { told } = await prepares(w, order);
      assert.deepEqual([told.copiesApart, told.copiesUntold], [[{ of: document, copy }], true]);
      // Both cases rest on the one paper.
      assert.deepEqual(new Set(told.reaches.map((at) => at.case)), new Set([one.case, two.case]));
      assert.deepEqual((await prepares(w, orderOn(one.case, paper.document))).told.copiesApart, []);

      await placed(w, one, JSON.parse((await prepares(w, order)).text).body, "ann", { brings: paper.document });
      const filing = await files(w, response(two.case), document, "not_told");
      assert.equal(await refused(w, { place: "filing", filing }), "material_under_order");
      // A later order that is itself what the first one named is complied with all the same, without its copy.
      await prepares(w, orderOn(two.case, document));

      // An order that names no document has no such copies.
      const title = { effect: "seal", parts: [{ part: "field", edition: 1, at: "title" }] } as never;
      assert.equal((await prepares(w, orderOn(one.case, paper.document, { order: title }))).told.copiesUntold, false);

      // The copy is held still once its original is gone, by which alone it could be found.
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
      const { told: since } = await prepares(w, { ...order, case: two.case });
      assert.deepEqual([since.copiesApart, since.copiesUntold], [[], true]);
    },

  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  "a deletion rests on an order that requires it or a file that is carried, and what was unlawful isn't brought again":
    async (s, env) => {
      const w = world(s, env);
      const [one, two] = [await aCase(w), await aCase(w)];
      const deletes = (ground: unknown, over: object = {}) =>
        ({
          place: "deletion",
          case: one.case,
          what: { edition: 1 },
          ground,
          reason: "It may not be held.",
          ...over,
        }) as DeletionAsked;
      const file = sha256(one.paper.bytes);
      assert.equal(await refused(w, deletes({ unlawful: [sha256("another")] })), "nothing_carried");
      const paper = await bring(w, "It is ordered.\n");
      const seals = JSON.parse((await prepares(w, orderOn(one.case, paper.document))).text).body;
      await placed(w, one, seals, "ann", { brings: paper.document });
      const byOrder = { courtOrder: { case: one.case, entry: 1 } };
      assert.equal(await refused(w, deletes(byOrder)), "order_not_fitting");
      assert.equal(await refused(w, deletes(byOrder, { what: { copyOf: 1 } })), "nothing_carried");

      const { text, told } = await prepares(w, deletes({ unlawful: [file] }));
      assert.deepEqual([text.includes(file), told.final], [false, true]);
      await placed(w, one, JSON.parse(text).body, "ann", { unlawful: [file] });
      assert.equal(await refused(w, deletes({ unlawful: [file] })), "already_deleted");
      const filing = await files(w, response(two.case), one.paper.document, "not_told");
      assert.equal(await refused(w, { place: "filing", filing }), "material_unlawful");
    },

  "a newer edition is quoted once, a grant ends once, and a counsel matter lists nothing more": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    await published(w, one.about, { of: one.case });
    const places = async (asked: EntryAsked) => placed(w, one, JSON.parse((await prepares(w, asked)).text).body, "ann");
    const newer = { place: "new_edition", case: one.case, newer: 2 } as const;
    const { text } = await prepares(w, newer);
    assert.deepEqual(JSON.parse(text).body.whatChanged, ["We added a paper."]);
    await places(newer);
    assert.equal(await refused(w, newer), "nothing_owed");

    const reason = "They speak for the tenants.";
    const granted = { place: "standing_granted", case: one.case, edition: 1, holder: "The Tenants", reason } as const;
    assert.equal((await prepares(w, granted)).told.final, true);
    await places(granted);
    const ends = { place: "standing_withdrawn", case: one.case, grant: 2, reason: "They disbanded." } as const;
    assert.equal(await refused(w, { ...ends, grant: 1 }), "entry_unknown");
    await places(ends);
    assert.equal(await refused(w, ends), "entry_unknown");

    // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
    const project = w.here.projects.get(TIPS) ?? assert.fail("the project is there");
    project.counsel = true;
    assert.equal(await refused(w, granted), "counsel_matter");
    await prepares(w, { place: "take_back", case: one.case, entry: 1, reason: "It says too much." });
    await places({ place: "withdrawal", case: one.case, editions: { through: 2 }, reason: "We misread them." });
    const again = { place: "withdrawal", case: one.case, editions: 1, reason: "We misread them." } as const;
    assert.equal(await refused(w, again), "already_withdrawn");
  },
});
