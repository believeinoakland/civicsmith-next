// The copy that goes in place of a file a member supplied, for a document the team adds to a docket itself.
import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-capture";
import { recordGiver } from "@civicsmith/intake-sources";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { caseFilePath } from "@civicsmith/slice-case-document";
import { markPhoto } from "@civicsmith/slice-content";
import { type EntryCapture, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINUTE, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  beforeDeletion,
  DOCKET_PACKAGE,
  deleteForCause,
  enterCourtOrder,
  expungeFromDocket,
  type FilingStated,
  type OrderAsked,
  placeEntry,
  placings,
  prepareEntry,
  readFiling,
} from "../../contract.ts";
import type { State } from "../../src/state.ts";
import { stillOpen } from "../../src/still.ts";
import { aCase, files, inPublic, places, response, sent, signs, stands } from "./signing.ts";
import { world } from "./world.ts";

/** A small picture, whose file names who took it. */
const PHOTO = Uint8Array.from(
  atob(
    [
      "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",
      "FhNITNlr1MEAAAAASUVORK5CYII=",
    ].join(""),
  ),
  (one) => one.charCodeAt(0),
);
/** A file a member took from a public counter, so that nobody stands behind it. */
async function takes(w: World, file: string | Uint8Array, name: string) {
  const brought = await bring(w, file, { name });
  const arrived = arrivedAt(w, brought.document);
  await w.done("ann", recordGiver, {
    document: brought.document,
    arrived,
    giver: "no_one",
    reason: "It lay at the counter.",
  });
  await w.settle();
  return brought;
}
const outcome = (of: string): FilingStated =>
  ({
    kind: "outcome",
    case: of,
    edition: 1,
    reason: "It came.",
    outcome: "success",
    on: "2026-12-22",
    says: "The lease was put to a vote.",
    drafted: null,
    origin: "The counter",
    printed: { is: "none" },
  }) as unknown as FilingStated;
const capturedIn = (text: string): EntryCapture => JSON.parse(text).body.captured;
const read = async (w: World, file: Sha256Hex) => {
  const found = await readPublishedFile(publicationOf(w), file, { offset: 0, length: 100_000 });
  return found.ok ? found.value.bytes : null;
};
/** Has the call that signed an entry cut off once its placing is written, before any of its file is carried. */
function cutsOff(state: State): void {
  const whole = state.transact;
  state.transact = ((...args: Parameters<typeof whole>) => {
    Reflect.deleteProperty(state, "transact");
    whole.apply(state, args);
    throw new Error("cut off");
  }) as typeof whole;
}

export const Cases = casesObject({
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo goes as its copy once it is checked, the entry says so, and everything is still found by the photo and by the copy":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const photo = await takes(w, PHOTO, "photo.png");
      const { document } = photo;
      const filing = await files(w, outcome(one.case), document);
      const asked = { place: "filing", filing } as const;
      const bars = async () => (await w.done("ann", readFiling, { filing })).bars;
      assert.deepEqual(await bars(), ["photo_unchecked"]);
      assert.equal(await w.refused("ann", prepareEntry, asked), "filing_barred");
      await w.done("bo", markPhoto, { document, areas: [] });
      assert.deepEqual(await bars(), []);

      const early = await signs(w, asked);
      await w.done("bo", markPhoto, { document, areas: [{ box: [0, 0, 8, 8], shows: "person", reason: null }] });
      assert.equal(await w.refused("ann", placeEntry, sent(early)), "entry_differs");
      // The world's clock stands still, and what was marked in the same instant may be a change since.
      await w.pass(MINUTE);
      const signed = await signs(w, asked);
      const { sealed, copy, sha256: stated } = capturedIn(signed.text);
      const original = sha256(PHOTO);
      assert.ok(copy?.as === "photo_copy" && copy.covered && sealed && stated !== original && copy.copy !== original);
      assert.ok(!signed.text.includes(original));
      const { signedIn, supplied, cleaned } = signed.prepared.told.copy ?? assert.fail("it carries a copy");
      assert.deepEqual([signedIn, supplied, cleaned], [false, false, "photo_copy"]);

      // The consumer carries it as the call that signed it would.
      cutsOff(one.state);
      await assert.rejects(w.done("ann", placeEntry, sent(signed)));
      assert.deepEqual(inPublic(w, one.case), []);
      await w.settle();
      assert.deepEqual(await stands(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      const bytes = (await read(w, copy.copy)) ?? assert.fail("the copy is public");
      assert.ok(!new TextDecoder("latin1").decode(bytes).includes("SECRET"));
      assert.equal(await read(w, original), null);

      const project = { documents: [document], projects: [TIPS], reason: "It was given in confidence." };
      assert.equal(await w.refused("ann", limitToProjects, project), "rests_elsewhere");
      const deletes = (unlawful: string) =>
        ({
          place: "deletion",
          case: one.case,
          what: { copyOf: 1 },
          ground: { unlawful: [unlawful] },
          reason: "It may not be held.",
        }) as never;
      assert.equal(await w.refused("ann", beforeDeletion, deletes(original)), "nothing_carried");
      // Marked again, it goes with another entry as another file, which is told of too once the first is deleted.
      await w.done("bo", markPhoto, { document, areas: [{ box: [16, 16, 24, 24], shows: "person", reason: null }] });
      await w.pass(MINUTE);
      const its = { document, origin: "The counter", printed: { is: "none" } } as const;
      const disclosure = { place: "disclosure", case: one.case, edition: 1, says: "It was left out." } as const;
      const second = await signs(w, { ...disclosure, drafted: null, document: its, answers: null });
      assert.notEqual(capturedIn(second.text).copy?.copy, copy.copy);
      assert.equal(second.prepared.told.pointsToOriginal, false);
      const linked = { ...disclosure, drafted: null, document: { ...its, origin: "https://example.org/photo" } };
      assert.equal((await signs(w, { ...linked, answers: null })).prepared.told.pointsToOriginal, true);
      await w.done("ann", placeEntry, sent(second));
      const { held, goes, stays, seen } = await w.done("ann", beforeDeletion, deletes(copy.copy));
      const other = capturedIn(second.text).copy?.copy;
      const at = [{ docket: { case: one.case, entry: 2 }, as: "captured_copy" }];
      assert.deepEqual([held, goes, stays], [[document], 1, [{ file: other, at, cause: true }]]);
      await w.done("ann", deleteForCause, { ...sent(await signs(w, deletes(copy.copy))), seen });
      const still = stillOpen(one.state, await w.as("ann"));
      assert.deepEqual(
        still.map((one) => (one.about === "document" ? one.document : one.of)),
        [{ entry: 2 }, document],
      );
    },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "an order goes without a copy that isn't ready, and tells no digest of it; a file with nothing to clean goes as it is":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const photo = await takes(w, PHOTO, "order.png");
      const order: OrderAsked = {
        place: "court_order",
        case: one.case,
        editions: 1,
        document: photo.document,
        origin: "The county court",
        carries: true,
        printed: { is: "none" },
        order: { effect: "seal", parts: [{ part: "field", edition: 1, at: "title" }] },
        says: "A court ordered part of it sealed.",
        drafted: null,
        filing: null,
      };
      assert.equal(await w.refused("ann", prepareEntry, order), "document_barred");
      const signed = await signs(w, { ...order, carries: false });
      const { sealed, copy, sha256: stated } = capturedIn(signed.text);
      assert.deepEqual([sealed, copy, stated === sha256(PHOTO)], [true, null, false]);
      await w.done("ann", enterCourtOrder, sent(signed));

      const letter = await takes(w, "The vote was held.\n", "letter.txt");
      const filing = await files(w, outcome(one.case), letter.document);
      const listed = await signs(w, { place: "filing", filing });
      const its = capturedIn(listed.text);
      const digest = sha256(letter.bytes);
      assert.deepEqual(
        [its.sha256, its.sealed, its.copy],
        [digest, false, { as: "cleaned_copy", copy: digest, nothingToClean: true }],
      );
      assert.equal((await w.done("ann", placeEntry, sent(listed))).state, "placed");
      assert.deepEqual(await read(w, digest), letter.bytes);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an order that names a document by one fingerprint tells of the other, and the document isn't listed again under either":
    async (s, env) => {
      const w = world(s, env);
      const [one, two] = [await aCase(w), await aCase(w)];
      const { document } = await takes(w, PHOTO, "photo.png");
      await w.done("bo", markPhoto, { document, areas: [{ box: [0, 0, 8, 8], shows: "person", reason: null }] });
      await w.pass(MINUTE);
      const its = { document, origin: "The counter", printed: { is: "covered" } } as const;
      const said = {
        place: "disclosure",
        case: one.case,
        edition: 1,
        says: "It was left out.",
        drafted: null,
      } as const;
      const listed = await signs(w, { ...said, document: its, answers: null });
      await w.done("ann", placeEntry, sent(listed));
      const filing = await files(w, response(one.case), document);
      assert.equal((await places(w, { place: "filing", filing })).entry, 2);
      const waiting = await files(w, response(two.case), document);

      const { copy, sha256: stated } = capturedIn(listed.text);
      const original = sha256(PHOTO);
      const paper = await bring(w, "It is ordered.\n");
      const order = (...named: Sha256Hex[]): OrderAsked => ({
        place: "court_order",
        case: one.case,
        editions: 1,
        document: paper.document,
        origin: "The county court",
        carries: false,
        printed: null,
        order: { effect: "seal", parts: named.map((material) => ({ part: "material", material })) as never },
        says: "A court ordered a photo sealed.",
        drafted: null,
        filing: null,
      });
      const forms = async (...named: Sha256Hex[]) => (await signs(w, order(...named))).prepared.told.otherForms;
      const plain = { material: original, here: true, editions: [], entries: [{ case: one.case, entry: 2 }] };
      assert.deepEqual(await forms(stated), [plain]);
      assert.deepEqual(await forms(copy?.copy ?? assert.fail("a copy goes")), [plain]);
      const sealed = { ...plain, material: stated, entries: [{ case: one.case, entry: 1 }] };
      assert.deepEqual(await forms(original), [sealed]);
      assert.deepEqual(await forms(stated, original), []);
      // The edition's own document, in editions alone.
      assert.deepEqual(await forms(sha256(one.paper.bytes)), []);
      assert.equal((await signs(w, { place: "filing", filing: waiting })).prepared.told.otherForms.length, 0);
      await w.done("ann", enterCourtOrder, sent(await signs(w, order(stated))));
      const listing = { place: "filing", filing: waiting } as const;
      assert.equal(await w.refused("ann", prepareEntry, listing), "material_under_order");

      // Named by the entry that brought it as well, it is held until both orders are ended.
      const base = order(stated);
      const byEntry = { ...base, order: { effect: "seal", parts: [{ part: "entry", entry: 1 }] } } as const;
      await w.done("ann", enterCourtOrder, sent(await signs(w, byEntry)));
      const ends = async (entry: number) => {
        const ended = { ...base, order: { effect: "unseal", order: entry, parts: null } } as const;
        await w.done("ann", enterCourtOrder, sent(await signs(w, ended)));
      };
      await ends(3);
      assert.equal(await w.refused("ann", prepareEntry, listing), "material_under_order");
      await ends(4);
      assert.equal((await places(w, listing)).state, "placed");
    },

  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  "a document an order names by its file isn't listed elsewhere as its copy, nor once the edition that carried it is deleted":
    async (s, env) => {
      const w = world(s, env);
      const photo = await takes(w, PHOTO, "photo.png");
      const { document } = photo;
      const { question } = await concluded(w, "Was it put to a vote?", "It was not", document as never);
      const one = await published(w, { project: TIPS, question, papers: [{ ...photo, quoted: "a boat" }] });
      const two = await aCase(w);
      await w.done("bo", markPhoto, { document, areas: [{ box: [0, 0, 8, 8], shows: "person", reason: null }] });
      await w.pass(MINUTE);
      const path = caseFilePath({ is: "original", material: sha256(PHOTO) });
      const paper = await bring(w, "It is ordered.\n");
      const order: OrderAsked = {
        place: "court_order",
        case: one.case,
        editions: 1,
        document: paper.document,
        origin: "The county court",
        carries: false,
        printed: null,
        order: { effect: "delete", parts: [{ part: "file", edition: 1, path }] },
        says: "A court ordered a paper deleted.",
        drafted: null,
        filing: null,
      };
      const listing = {
        place: "disclosure",
        case: two.case,
        edition: 1,
        says: "It was left out.",
        drafted: null,
        document: { document, origin: "The counter", printed: { is: "covered" } },
        answers: null,
      } as const;
      assert.ok(capturedIn((await signs(w, listing)).text).sealed);
      await w.done("ann", enterCourtOrder, sent(await signs(w, order)));
      assert.equal(await w.refused("ann", prepareEntry, listing), "material_under_order");
      const deletes = {
        place: "deletion",
        case: one.case,
        what: { edition: 1 },
        ground: { courtOrder: { case: one.case, entry: 1 } },
        reason: "The court required it.",
      } as const;
      const { seen } = await w.done("ann", beforeDeletion, deletes);
      await w.done("ann", deleteForCause, { ...sent(await signs(w, deletes)), seen });
      assert.equal(await w.refused("ann", prepareEntry, listing), "material_under_order");
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "why an owner left an address visible is kept with the placing, and can be expunged before and after it is public":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const { document } = await takes(w, "She lives at 4 Elm Street.\n", "letter.txt");
      const printed = { is: "left_visible", reason: "SECRET, it is the site." } as const;
      const asked = {
        place: "disclosure",
        case: one.case,
        edition: 1,
        says: "It was left out.",
        drafted: null,
        document: { document, origin: "The counter", printed },
        answers: null,
      } as const;
      const shown = async () => {
        const { items } = await w.done("bo", placings, { case: one.case, after: null, limit: 1 });
        return items[0] ?? assert.fail("something was signed");
      };
      const expunges = async () => ({
        places: [{ at: "address_left_visible", placing: (await shown()).placing }] as const,
        ground: { ground: "unlawful_to_hold" } as const,
        reason: "It may not be held.",
      });
      const signed = await signs(w, asked);
      cutsOff(one.state);
      await assert.rejects(w.done("ann", placeEntry, sent(signed)));
      assert.deepEqual((await shown()).printed, printed);
      await w.done("bo", expungeFromDocket, await expunges());
      const { stands: how } = await shown();
      assert.deepEqual([how.is, how.is === "stopped" && how.why], ["stopped", "document_barred"]);
      assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);

      await w.done("ann", placeEntry, sent(signed));
      assert.deepEqual((await shown()).printed, printed);
      await w.done("bo", expungeFromDocket, await expunges());
      assert.deepEqual((await shown()).printed, { is: "left_visible", reason: null });
      assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);
      assert.equal(await w.refused("bo", expungeFromDocket, await expunges()), "nothing_there");
    },
});
