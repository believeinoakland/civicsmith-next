import assert from "node:assert/strict";
import { oweDayEndTimestamp, requestTimestamp, retryAttestations } from "@civicsmith/intake-attestations";
import {
  arrivalsOf,
  documentsSeen,
  fileDocument,
  filesArrived,
  type InformationId,
  readyFile,
} from "@civicsmith/intake-capture";
import { keptFiles, namingOf } from "@civicsmith/intake-captured-files";
import { filesInArchive, finishUpload } from "@civicsmith/intake-gathering";
import { heldDocument, setAsideDocuments } from "@civicsmith/intake-review";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { flagOn, originalsOf } from "@civicsmith/kernel-record";
import * as storeContract from "@civicsmith/kernel-store";
import { askHold, type ExpungeGround, parsePackageName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack } from "@civicsmith/workers-test/copies";
import {
  approveRedaction,
  asItCame,
  cutPaidAddress,
  documentsGone,
  expungeDocument,
  expungedUnderHold,
  forgetAsItCame,
  MACHINE_BEGINS,
  MACHINE_ENDS,
  type PassageGoing,
  passageToldOf,
  redactDocument,
  redactionsOf,
  registerDocumentForgetter,
  registerSentLetters,
  removePassage,
} from "../../contract.ts";
import { tar, zip } from "./archive.ts";
import { NAME, nameIn, redactorOf } from "./redactor.ts";
import { actor, bytesOf, codeOf, DAY, DUES, stream, TIPS, value, type World, world } from "./world.ts";

const TEXTS = value(parsePackageName("@civicsmith/texts-stand-in"));
const WATCHES = value(parsePackageName("@civicsmith/watches-stand-in"));
const SECRET = "the secret line of a lease";
const OTHER = "a line of another paper";
const LETTER = `%PDF-1.7\nTo the clerk: ${SECRET}. And also: ${OTHER}. Yours.\n%%EOF`;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
const COURT = { ground: "court_order", order: "Order 14" } as const;

const expunge = (w: World, document: string, ground: ExpungeGround) =>
  w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
const GONE = (day: string) => `[A passage was removed here on ${day}.]`;
/** What the document's file says now. */
async function reads(w: World, document: InformationId): Promise<string> {
  const [seen] = documentsSeen(w.captureHold, await w.as("bo"), [document]);
  const capture = seen?.capture ?? assert.fail("no file");
  return new TextDecoder().decode(value(await keptFiles(w.fileHold).read(capture, 0, 10_000)));
}

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  "a passage goes from a letter sent long before, which keeps its id, and then another; what came is told by its digest":
    async (state, env) => {
      const w = await world(state, env, { forgetters: [TEXTS, WATCHES], namesAlone: [WATCHES] });
      const forgotten: string[] = [];
      value(
        registerDocumentForgetter(w.withholding, TEXTS, (_tx, named, ground, by, _hold, goes) => {
          forgotten.push([named, ground.ground, by, goes].join(" "));
        }),
      );
      const dropped: string[] = [];
      value(registerDocumentForgetter(w.withholding, WATCHES, (_tx, named) => void dropped.push(named)));
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.sends("bo", LETTER, { name: "letter.pdf" });
      const cites = await w.citing(letter);
      const came = sha256(bytesOf(LETTER));
      await w.pass(40 * DAY);
      const scheduler = await w.as("scheduler");
      const goes = (words: PassageGoing["words"]) =>
        removePassage(w.withholding, scheduler, { document: letter, words });
      const first = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
      assert.equal(codeOf(await goes(first)), "not_expunged");
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter)), null);

      await expunge(w, lease, UNLAWFUL);
      forgotten.length = 0;
      const day = w.now().slice(0, 10);
      assert.deepEqual(value(await goes(first)), { removed: "now", came, elsewhere: [] });
      assert.deepEqual(forgotten, [`${letter} unlawful_to_hold ann file`]);
      assert.deepEqual(dropped, [lease], "one that keeps a document's name alone isn't asked while the document stays");
      const said = await reads(w, letter);
      assert.ok(said.startsWith(`This is Civicsmith's own copy of document ${letter}.`) && said.includes(came));
      assert.ok(said.endsWith(`\n\nTo the clerk: ${GONE(day)}. And also: ${OTHER}. Yours.`));
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter)), {
        ...{ came, bytes: LETTER.length, removedOn: [day], head: said.split("\n")[0] },
      });
      assert.equal(value(flagOn(w.readings.record, await w.as("ann"), cites))?.event.source, letter);
      const { files } = filesArrived(w.capturing, null, 200);
      const judged = files.filter((file) => file.document === letter).map((file) => file.capture);
      assert.deepEqual(judged, [sha256(await reads(w, letter))], "the copy is judged as a file is, and nothing else");

      await w.pass(3 * DAY);
      assert.equal(codeOf(await keptFiles(w.fileHold).read(came, 0, 10)), "file_absent");
      await expunge(w, paper, CONFIDENTIAL);
      const both = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
      const later = w.now().slice(0, 10);
      assert.equal(value(await goes(both)).removed, "now");
      const copy = await reads(w, letter);
      assert.ok(copy.endsWith(`To the clerk: ${GONE(day)}. And also: ${GONE(later)}. Yours.`));
      assert.deepEqual(value(await goes(both)), { removed: "before", came, elsewhere: [] });
      assert.equal(await reads(w, letter), copy);
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter))?.removedOn, [day, later]);

      // The bytes that were sent, shown by somebody and brought in, are told to be this letter's and stay out.
      const again = await w.done("ann", finishUpload, { upload: await w.uploaded("ann", LETTER) });
      assert.equal(again.document, letter);
      assert.equal(await reads(w, letter), copy);
      await w.pass(3 * DAY);
      assert.equal(codeOf(await keptFiles(w.fileHold).read(came, 0, 10)), "file_absent");
      const [seen] = documentsSeen(w.captureHold, await w.as("bo"), [letter]);
      assert.deepEqual([seen?.name, seen?.state, seen?.heldFrom], ["letter.pdf", "collected", null]);

      await expunge(w, letter, UNLAWFUL);
      await w.pass(10 * DAY);
      assert.equal(w.finds(came), 0);
      assert.equal(w.keeps("passage"), 0);
      const anew = await w.done("ann", finishUpload, { upload: await w.uploaded("ann", LETTER) });
      assert.notEqual(anew.document, letter);
    },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "once it turns out that nothing was sent, no plain digest of what came stays anywhere, and the same bytes are known yet, in a copy put back too":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.sends("bo", LETTER, { name: "letter.pdf" });
      const outer = await w.sends("bo", tar("letter.txt", `Of the lease: ${SECRET}`));
      await w.pass(DAY);
      const before = arrivalsOf(w.capturing, letter);
      const came = sha256(bytesOf(LETTER));
      const boxed = sha256(tar("letter.txt", `Of the lease: ${SECRET}`));
      const unsent = async (on: World, document: InformationId) =>
        forgetAsItCame(on.withholding, await on.as("scheduler"), document);
      assert.equal(codeOf(await unsent(w, letter)), "nothing_went");
      await expunge(w, lease, CONFIDENTIAL);
      const goes = async (on: World, document: InformationId, words: PassageGoing["words"]) =>
        value(await removePassage(on.withholding, await on.as("scheduler"), { document, words }));
      const first = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
      await goes(w, letter, first);
      await goes(w, outer, ["Of the lease: ", { of: lease }]);
      const day = w.now().slice(0, 10);
      await w.pass(DAY);

      w.litigation.stands = true;
      assert.equal(codeOf(await unsent(w, letter)), "hold_in_place");
      assert.ok((await reads(w, letter)).includes(came));
      w.litigation.stands = false;
      const [entry] = value(await unsent(w, outer)).elsewhere;
      assert.ok(entry !== undefined, "what was cut from it may hold the passage");
      assert.deepEqual(value(await unsent(w, letter)), { forgotten: "now", elsewhere: [] });
      assert.deepEqual(value(await unsent(w, letter)), { forgotten: "before", elsewhere: [] });
      const copy = await reads(w, letter);
      const head = copy.split("\n")[0];
      assert.ok(copy.endsWith(`To the clerk: ${GONE(day)}. And also: ${OTHER}. Yours.`));
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter)), {
        ...{ came: null, bytes: null, removedOn: [day], head },
      });
      for (const days of [9, 9, 9]) await w.pass(days * DAY);
      assert.equal(w.finds(came), 0);
      await expunge(w, entry, UNLAWFUL);
      assert.equal(w.finds(boxed), 0, "a file cut from it says what it came of until it goes itself");
      assert.deepEqual(arrivalsOf(w.capturing, letter), before, "how it came is told as before");

      assert.equal(await w.bring("ann", LETTER), letter);
      for (const days of [9, 9, 9]) await w.pass(days * DAY);
      assert.equal(await reads(w, letter), copy);
      assert.equal(w.finds(came), 0);

      const [kept, team] = [w.copy(), state.id.toString()];
      await state.storage.deleteAll();
      const back = await world(state, env, { team });
      putBack(storeContract, back.store, "@civicsmith/slice-restore", kept);
      back.letters.add(letter);
      back.wait(DAY * 30);
      assert.equal(await back.bring("ann", LETTER), letter);
      await expunge(back, paper, UNLAWFUL);
      const both = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
      const done = await goes(back, letter, both);
      for (const days of [9, 9, 9]) await back.pass(days * DAY);
      assert.deepEqual([done.removed, done.came, back.finds(came)], ["now", null, 0]);
      await expunge(back, letter, UNLAWFUL);
      assert.notEqual(await back.bring("ann", LETTER), letter);
    },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "while another document holds the very file that came, its digest is noted for that one alone, and goes with it":
    async (state, env) => {
      const w = await world(state, env);
      const lease = await w.bring("ann", SECRET);
      const beside = await w.bring("ann", LETTER, { limitedTo: [DUES] });
      const letter = await w.sends("bo", LETTER);
      await expunge(w, lease, COURT);
      const words = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
      const scheduler = await w.as("scheduler");
      value(await removePassage(w.withholding, scheduler, { document: letter, words }));
      w.litigation.stands = true;
      assert.deepEqual(value(await forgetAsItCame(w.withholding, scheduler, letter)).elsewhere, [beside]);
      const under = expungedUnderHold(w.withholding, null, 9).expunged;
      assert.deepEqual(
        under.map(({ document }) => document),
        [letter],
      );
      w.litigation.stands = false;
      assert.deepEqual(
        (await w.items("ann")).map(({ subject }) => subject?.id),
        [beside],
      );
      await expunge(w, beside, UNLAWFUL);
      for (const days of [9, 9, 9]) await w.pass(days * DAY);
      assert.equal(w.finds(sha256(bytesOf(LETTER))), 0);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "more of a document that a passage went of goes where it is said to, on a day of its own, and what a machine read keeps its notes":
    async (state, env) => {
      const w = await world(state, env);
      const lease = await w.bring("ann", SECRET);
      const letter = await w.sends("bo", LETTER);
      await expunge(w, lease, CONFIDENTIAL);
      const goes = async (words: PassageGoing["words"]) =>
        removePassage(w.withholding, await w.as("scheduler"), { document: letter, words });
      const scan = { machineRead: `A scanned page. ${MACHINE_ENDS}` } as const;
      value(await goes(["To the clerk: ", { of: lease }, `. And also: ${OTHER}. `, scan, "Yours."]));
      const day = w.now().slice(0, 10);
      const noted = `${MACHINE_BEGINS}\n\nA scanned page.\n\n${MACHINE_ENDS}`;
      assert.ok((await reads(w, letter)).endsWith(`. And also: ${OTHER}. \n\n${noted}\n\nYours.`));
      await w.pass(DAY);

      const more = (again: { readonly again?: true }) =>
        ["To the clerk: ", { of: lease }, ". And also: ", { of: lease, ...again }, ". ", scan, "Yours."] as const;
      assert.equal(value(await goes(more({}))).removed, "before", "nothing more goes unless it is said to");
      assert.ok((await reads(w, letter)).includes(OTHER));
      w.litigation.stands = true;
      assert.equal(codeOf(await goes(more({ again: true }))), "hold_in_place");
      w.litigation.stands = false;
      assert.equal(value(await goes(more({ again: true }))).removed, "now");
      const later = w.now().slice(0, 10);
      const copy = await reads(w, letter);
      assert.ok(copy.includes(`To the clerk: ${GONE(day)}. And also: ${GONE(later)}. \n\n${noted}\n\nYours.`));
      assert.deepEqual(value(asItCame(w.withholding, await w.as("bo"), letter))?.removedOn, [day, later]);
      await w.pass(DAY);
      for (const again of [{ again: true }, {}] as const)
        assert.equal(value(await goes(more(again))).removed, "before");
      assert.equal(await reads(w, letter), copy);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a hold on the letter keeps a confidential passage in it until it ends, and lets one of another ground go, told":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.sends("bo", LETTER, { limitedTo: [TIPS] });
      await expunge(w, lease, CONFIDENTIAL);
      await expunge(w, paper, UNLAWFUL);
      const scheduler = await w.as("scheduler");
      const goes = (words: PassageGoing["words"]) =>
        removePassage(w.withholding, scheduler, { document: letter, words });
      const both = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
      for (const [stands, code] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        w.litigation.stands = stands;
        assert.equal(codeOf(await goes(both)), code);
        assert.equal(await reads(w, letter), LETTER);
      }
      w.litigation.stands = true;
      value(await goes([`To the clerk: ${SECRET}. And also: `, { of: paper }, ". Yours."]));
      assert.ok((await reads(w, letter)).includes(SECRET));
      assert.deepEqual(
        expungedUnderHold(w.withholding, null, 9).expunged.map(({ document, ground, by, hold }) => [
          ...[document, ground, by, hold],
        ]),
        [[letter, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.ok(!documentsGone(w.withholding, null, 9).gone.some(({ document }) => document === letter));
      w.litigation.stands = false;
      value(await goes(both));
      assert.ok(!(await reads(w, letter)).includes(SECRET));

      // Whoever sees the letter learns what came and that a passage went, and nothing of which document it was of.
      const bo = await w.as("bo");
      const seen = documentsSeen(w.captureHold, bo, [letter])[0];
      const receipts = receiptsOf(w.provenance, bo, seen?.capture ?? assert.fail("no file"));
      assert.equal(receipts.length, 1);
      const told = JSON.stringify([seen, receipts, asItCame(w.withholding, bo, letter), await reads(w, letter)]);
      for (const word of [lease, paper, "ann"]) assert.ok(!told.includes(word), word);
      assert.equal(codeOf(asItCame(w.withholding, await w.as("cy"), letter)), "document_unknown");
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "of several acts in one call the one that no hold stops is followed, though a confidential one came first, and whoever holds the same bytes is told its ground":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const beside = await w.bring("ann", LETTER, { limitedTo: [DUES] });
      const letter = await w.sends("bo", LETTER);
      await expunge(w, lease, CONFIDENTIAL);
      await w.pass(DAY);
      await expunge(w, paper, COURT);
      const words = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
      const goes = async () =>
        value(await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words })).removed;
      const acts = () => originalsOf(w.readings.record, letter).gone.map(({ ground, by }) => [ground, by]);
      assert.equal(await goes(), "now");
      assert.deepEqual(acts(), [[COURT, "ann"]]);
      assert.equal(await goes(), "before");
      assert.equal(acts().length, 1);
      const told = async (who: "ann" | "bo") =>
        (await w.items(who)).map(({ subject, detail }) => [subject?.id, detail?.code]);
      assert.deepEqual(await told("ann"), [[beside, "court_order"]]);
      assert.deepEqual(await told("bo"), []);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "whoever holds the first bytes is told once something goes on another ground, though a passage went on a confidence first":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letters: { readonly letter: InformationId; readonly holders: readonly InformationId[] }[] = [];
      for (const n of [1, 2]) {
        const text = `${LETTER} ${n}`;
        const beside = await w.bring("ann", text, { limitedTo: [DUES] });
        const outer = await w.bring("ann", zip({ "letter.pdf": text, "notes.txt": `Notes ${n}` }));
        letters.push({ letter: await w.sends("bo", text), holders: [beside, outer].sort() });
      }
      const [one, two] = letters as [(typeof letters)[number], (typeof letters)[number]];
      await expunge(w, lease, CONFIDENTIAL);
      const goes = async (letter: InformationId, words: PassageGoing["words"]) =>
        value(await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words }));
      const first = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
      for (const { letter } of letters) await goes(letter, first);
      const told = async () =>
        (await w.items("ann")).map(({ subject, detail }) => `${subject?.id} ${detail?.code}`).sort();
      assert.deepEqual(await told(), []);

      await w.pass(DAY);
      await expunge(w, paper, COURT);
      await goes(one.letter, ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."]);
      const byCourt = one.holders.map((document) => `${document} court_order`);
      assert.deepEqual(await told(), byCourt);
      // So too once the letter goes whole.
      const { stillHeld } = await expunge(w, two.letter, UNLAWFUL);
      assert.deepEqual([...stillHeld].sort(), two.holders);
      const all = [...byCourt, ...two.holders.map((document) => `${document} unlawful_to_hold`)].sort();
      assert.deepEqual(await told(), all);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "words taken over from another letter go by the expunging of the document they were of, and no act on what stood beside them passes a hold":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.sends("bo", LETTER);
      const text = `As I wrote: ${SECRET}. Yours.`;
      const beside = await w.bring("ann", text, { limitedTo: [DUES] });
      const second = await w.sends("bo", text);
      const goes = async (document: InformationId, words: PassageGoing["words"]) =>
        removePassage(w.withholding, await w.as("scheduler"), { document, words });
      await expunge(w, lease, CONFIDENTIAL);
      value(await goes(letter, ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`]));
      w.litigation.stands = true;
      const words = ["As I wrote: ", { of: lease }, ". Yours."] as const;
      assert.equal(codeOf(await goes(second, words)), "hold_in_place");

      await expunge(w, paper, COURT);
      value(await goes(letter, ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."]));
      assert.equal(codeOf(await goes(second, words)), "hold_in_place", "the order was on what this letter never held");
      assert.equal(codeOf(await goes(second, ["As I wrote: ", { of: letter }, ". Yours."])), "not_expunged");
      assert.equal(await reads(w, second), text);

      w.litigation.stands = false;
      assert.equal(value(await goes(second, words)).removed, "now");
      const { gone } = originalsOf(w.readings.record, second);
      assert.deepEqual(
        gone.map(({ ground, by }) => [ground, by]),
        [[CONFIDENTIAL, "ann"]],
      );
      const told = (await w.items("ann")).filter(({ subject }) => subject?.id === beside);
      assert.deepEqual(told, [], "nobody is told of what was a confidence only");
    },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "nothing is taken but from a letter that the team sent, and nothing at all while nobody says which those are": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { withoutSendings: true });
    const lease = await w.bring("ann", SECRET);
    const letter = await w.sends("bo", LETTER);
    const upload = await w.bring("ann", `Notes: ${SECRET}.`);
    await expunge(w, lease, UNLAWFUL);
    const goes = async (document: InformationId) =>
      removePassage(w.withholding, await w.as("scheduler"), { document, words: ["Of ", { of: lease }] });
    for (const document of [letter, upload]) assert.equal(codeOf(await goes(document)), "not_a_sent_letter");
    const reader = (document: Id<string>) => w.letters.has(document);
    value(registerSentLetters(w.withholding, reader));
    assert.equal(codeOf(registerSentLetters(w.withholding, reader)), "sent_letters_registered");
    assert.equal(codeOf(await goes(upload)), "not_a_sent_letter");
    assert.equal(await reads(w, upload), `Notes: ${SECRET}.`);
    assert.equal(value(await goes(letter)).removed, "now");
  },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "of a copy that gives way in its turn no digest stays, but while another document holds that very file, whose holder is told yet":
    async (state, env) => {
      const w = await world(state, env);
      const third = "a third line";
      const text = `${LETTER} ${third}`;
      const sources = [await w.bring("ann", SECRET), await w.bring("ann", OTHER), await w.bring("ann", third)] as const;
      const letter = await w.sends("bo", text, { limitedTo: [TIPS] });
      /** Has the first of the passages gone, however many, and answers what else may hold them, and the copy. */
      const goes = async (many: number) => {
        const words = [SECRET, OTHER, third].flatMap((said, n) => {
          const of = sources[n];
          return [`Line ${n}: `, n < many && of !== undefined ? { of } : said];
        });
        const done = await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words });
        return { elsewhere: value(done).elsewhere, copy: await reads(w, letter) };
      };
      await expunge(w, sources[0], UNLAWFUL);
      const first = await goes(1);
      const holder = await w.bring("ann", first.copy, { limitedTo: [DUES] });
      await w.pass(DAY);
      await expunge(w, sources[1], CONFIDENTIAL);
      const second = await goes(2);
      assert.deepEqual(second.elsewhere, [holder]);
      assert.deepEqual(await w.items("ann"), []);
      await w.pass(DAY);
      await expunge(w, sources[2], COURT);
      const last = await goes(3);
      assert.deepEqual(last.elsewhere, [holder]);
      const told = (await w.items("ann")).map(({ subject, detail }) => [subject?.id, detail?.code]);
      assert.deepEqual(told, [[holder, "court_order"]]);

      // Files are cleared by the first firing, and what says that they were by the next.
      const settled = async () => {
        for (const days of [9, 1]) await w.pass(days * DAY);
      };
      await settled();
      assert.equal(w.finds(sha256(bytesOf(second.copy))), 0);
      assert.ok(w.finds(sha256(bytesOf(text))) > 0 && w.finds(sha256(bytesOf(last.copy))) > 0);
      await expunge(w, holder, UNLAWFUL);
      await settled();
      assert.equal(w.finds(sha256(bytesOf(first.copy))), 0);
      assert.deepEqual((await goes(3)).elsewhere, []);
      const again = async (words: string) =>
        w.ask("bo", finishUpload, { upload: await w.uploaded("bo", words, { limitedTo: [TIPS] }) });
      assert.notEqual(value(await again(second.copy)).document, letter, "no copy is known as the letter's");
      assert.deepEqual(await again(text), { ok: false, code: "letter_as_sent", items: [letter] });
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a letter as it was sent, brought in again for whatever readers, isn't kept by whoever may see it, and to anyone else it is any new file":
    async (state, env) => {
      const w = await world(state, env);
      const lease = await w.bring("ann", SECRET);
      const letter = await w.sends("bo", LETTER);
      const text = `As I wrote: ${SECRET}. Yours.`;
      const hidden = await w.sends("bo", text, { limitedTo: [TIPS] });
      await expunge(w, lease, UNLAWFUL);
      const scheduler = await w.as("scheduler");
      for (const [document, words] of [
        [letter, ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`]],
        [hidden, ["As I wrote: ", { of: lease }, ". Yours."]],
      ] as const)
        value(await removePassage(w.withholding, scheduler, { document, words }));

      const given = async (who: "ann" | "bo" | "cy", words: string, limitedTo: readonly Id<string>[] | null) =>
        w.ask(who, finishUpload, { upload: await w.uploaded(who, words, { limitedTo }) });
      assert.deepEqual(await given("ann", LETTER, [DUES]), { ok: false, code: "held_openly", items: [letter] });
      const refused = { ok: false, code: "letter_as_sent", items: [hidden] };
      for (const readers of [[DUES], [TIPS], null]) assert.deepEqual(await given("ann", text, readers), refused);
      assert.deepEqual(await given("bo", text, [TIPS]), refused, "nor for the member who brought it in");

      // An archive that the letter's own readers have, which is opened with nobody there.
      const box = await w.bring("ann", zip({ "letter.txt": text }), { limitedTo: [TIPS] });
      await w.pass(DAY);
      assert.deepEqual(await entriesOf(w, box), [hidden]);
      assert.equal(arrivalsOf(w.capturing, hidden).length, 1);

      const kept = value(await given("cy", text, [DUES]));
      const other = value(await given("cy", "words that nobody ever sent", [DUES]));
      const { document, arrival, capture } = other;
      assert.deepEqual({ ...kept, document, arrival, capture }, other);
      assert.notEqual(kept.document, hidden);
      assert.equal(arrivalsOf(w.capturing, hidden).length, 1);
    },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
  "the team's own copy, brought in again, is a second sighting that nothing is asked over, and whoever brings in the letter itself has a receipt of their own":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
      const letter = await w.sends("bo", LETTER);
      const goes = async (words: PassageGoing["words"]) =>
        value(await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words }));
      await expunge(w, lease, UNLAWFUL);
      await goes(["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`]);
      const copy = await reads(w, letter);
      const digest = sha256(bytesOf(copy));
      assert.equal(await w.bring("ann", copy), letter);
      assert.equal(await w.refused("ann", requestTimestamp, { capture: digest }), "teams_own_copy");
      const attesting = w.attesting;
      assert.deepEqual(value(await oweDayEndTimestamp(attesting, await w.as("ann"), digest)), { due: null });
      const { attempts, owed } = value(await retryAttestations(attesting, await w.as("ann"), digest));
      assert.deepEqual([attempts, owed], [[], []]);
      await w.pass(2 * DAY);

      await expunge(w, paper, UNLAWFUL);
      await goes(["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."]);
      for (const days of [40, 1]) await w.pass(days * DAY);
      assert.equal(w.finds(digest), 0);
      assert.equal(await w.bring("ann", LETTER), letter);
      const arrivals = arrivalsOf(w.capturing, letter);
      assert.deepEqual(
        arrivals.map(({ by, came }) => [by, came]),
        [
          ["bo", "given"],
          ["ann", "given"],
          ["ann", "given"],
        ],
      );
      const receipts = receiptsOf(w.provenance, await w.as("bo"), sha256(bytesOf(LETTER)));
      assert.deepEqual(
        receipts.map(({ by, at }) => [by, at]),
        [arrivals[0], arrivals[2]].map((one) => [one?.by, one?.at]),
      );
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "on a person, what went on a confidence is told to whoever could see the document it was of, and what went on another ground to whoever sees the letter":
    async (state, env) => {
      const w = await world(state, env);
      const [lease, paper] = [await w.bring("ann", SECRET, { limitedTo: [DUES] }), await w.bring("ann", OTHER)];
      const letter = await w.sends("bo", LETTER);
      const told = async () => {
        const until = originalsOf(w.readings.record, letter).gone.at(-1)?.at ?? assert.fail("no file gave way");
        const of = async (who: "ann" | "bo" | "cy") => passageToldOf(w.withholding, await w.as(who), letter, until);
        return [await of("ann"), await of("bo"), await of("cy")];
      };
      const goes = async (words: PassageGoing["words"]) =>
        value(await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words }));
      await expunge(w, lease, CONFIDENTIAL);
      await goes(["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`]);
      assert.deepEqual(await told(), [true, false, true]);
      await w.pass(DAY);
      await expunge(w, paper, COURT);
      await goes(["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."]);
      assert.deepEqual(await told(), [true, true, true]);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "on a person, a confidence is told to nobody once its document was purged, nor in a copy put back, whenever its passage goes":
    async (state, env) => {
      const w = await world(state, env);
      const limitedTo = [DUES];
      const [lease, paper] = [await w.bring("ann", SECRET, { limitedTo }), await w.bring("ann", OTHER, { limitedTo })];
      const letter = await w.sends("bo", LETTER);
      const told = async (on: World) => {
        const until = originalsOf(on.readings.record, letter).gone.at(-1)?.at ?? assert.fail("no file gave way");
        const of = async (who: "ann" | "bo") => passageToldOf(on.withholding, await on.as(who), letter, until);
        return [await of("ann"), await of("bo")];
      };
      const goes = async (on: World, words: PassageGoing["words"]) =>
        value(await removePassage(on.withholding, await on.as("scheduler"), { document: letter, words }));
      await expunge(w, lease, CONFIDENTIAL);
      await expunge(w, paper, CONFIDENTIAL);
      await goes(w, ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`]);
      assert.deepEqual(await told(w), [true, false]);
      for (const document of [lease, paper]) await w.purge(document);
      assert.deepEqual(await told(w), [false, false]);

      const [copy, team] = [w.copy(), state.id.toString()];
      await state.storage.deleteAll();
      const back = await world(state, env, { team });
      putBack(storeContract, back.store, "@civicsmith/slice-restore", copy);
      back.letters.add(letter);
      assert.deepEqual(await told(back), [false, false]);
      back.wait(DAY);
      await goes(back, ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."]);
      assert.deepEqual(await told(back), [false, false]);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "the place that a letter whose file gave way, or the team's copy of it, is fetched signed in at is kept with it":
    async (state, env) => {
      const w = await world(state, env);
      const lease = await w.bring("ann", SECRET);
      const letter = await w.sends("bo", LETTER);
      await expunge(w, lease, UNLAWFUL);
      const words = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
      value(await removePassage(w.withholding, await w.as("scheduler"), { document: letter, words }));
      const comes = async (words: string, site: string) => {
        const file = value(await keptFiles(w.fileHold).keep(stream(bytesOf(words)), null));
        const ready = value(await readyFile(w.captureHold, file, null));
        const address = `https://${site}/letter`;
        const fetch = { retrievedFrom: address, onBehalfOf: actor("ann"), signedInAs: "member" } as const;
        const filed = await w.inOne("ann", (tx, ctx) =>
          fileDocument(w.captureHold, tx, ctx, ready, {
            ...{ name: null, mediaType: null, note: null, evidence: "document", letter: null, weighing: null },
            ...{
              asked: null,
              member: null,
              limitedTo: null,
              heldOpenly: "refuse",
              archiveSave: "declined",
              copy: null,
            },
            purpose: { question: null, project: null },
            transport: {
              ...{ through: { route: "publisher" }, sent: [], presented: true, redirects: [], headers: [] },
              ...{ servedFrom: address, status: 200, at: w.now() },
            },
            observed: {
              ...{ route: "direct", locator: { locator: "address", address }, servedBy: site },
              ...{ fetch: { ...fetch, directedBy: { directed: "none" } }, hostAlone: true, otherOrigins: [] },
            },
            place: { site, whose: "own" },
          }),
        );
        assert.equal(value(filed).document, letter);
      };
      await comes(LETTER, "letters.example.org");
      await comes(await reads(w, letter), "copies.example.org");
      const kept = state.storage.sql.exec("SELECT * FROM corpus__intake_member_sign_ins__held_place ORDER BY site");
      assert.deepEqual(
        kept.toArray().map(({ document, member, site }) => [document, member, site]),
        ["copies.example.org", "letters.example.org"].map((site) => [letter, "ann", site]),
      );
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "each time the documents that may hold the passage yet are told, and the letter counts as none of them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [lease, paper] = [await w.bring("ann", SECRET), await w.bring("ann", OTHER)];
    const letter = await w.sends("bo", LETTER, { limitedTo: [TIPS] });
    const [before, after] = [
      await w.bring("ann", LETTER, { limitedTo: [TIPS] }),
      await w.bring("ann", LETTER, { limitedTo: [DUES] }),
    ];
    const outer = await w.bring("cy", zip({ "inner.zip": zip({ "letter.pdf": LETTER }) }), { limitedTo: [DUES] });
    await w.pass(DAY);
    const [inner] = await entriesOf(w, outer);
    const [cut] = await entriesOf(w, inner ?? assert.fail("no inner archive"));
    const came = sha256(bytesOf(LETTER));
    // A document of the same bytes that went before the letter gave way counted the letter among those that hold them.
    const first = await expunge(w, before, UNLAWFUL);
    assert.deepEqual([...first.stillHeld].sort(), [letter, after, inner, cut].sort());
    await expunge(w, lease, UNLAWFUL);
    const scheduler = await w.as("scheduler");
    const goes = async (words: PassageGoing["words"]) => {
      const { removed, elsewhere } = value(await removePassage(w.withholding, scheduler, { document: letter, words }));
      return [removed, [...elsewhere].sort()];
    };
    const holders = [after, outer, inner, cut].sort();
    const one = ["To the clerk: ", { of: lease }, `. And also: ${OTHER}. Yours.`] as const;
    assert.deepEqual(await goes(one), ["now", holders]);
    await w.pass(DAY);
    await expunge(w, paper, UNLAWFUL);
    const both = ["To the clerk: ", { of: lease }, ". And also: ", { of: paper }, ". Yours."] as const;
    assert.deepEqual(await goes(both), ["now", holders]);
    assert.deepEqual(await goes(both), ["before", holders]);

    const { stillHeld } = await expunge(w, after, UNLAWFUL);
    assert.deepEqual([...stillHeld].sort(), [cut, inner].sort());
    for (const { document, stillHeld: yet } of documentsGone(w.withholding, null, 9).gone)
      if (document === before || document === after) assert.ok(yet?.length === 2 && !yet.includes(letter), document);
    assert.deepEqual(await w.items("bo"), [], "whoever brought the letter isn't asked to remove what it holds no more");
    assert.ok(namingOf(w.fileHold, came).every(({ document }) => document !== letter));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an archive of any kind loses its files with the passage, an approved redaction stays, and an address is cut yet":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const lease = await w.bring("ann", SECRET);
      const sent = await w.sends("bo", tar("letter.txt", `Of the lease: ${SECRET}`));
      const text = `The plan is by ${NAME}, and ${SECRET}.`;
      const plan = await w.sends("bo", text);
      const found = await w.fetched("bo", "https://records.example.com/people?name=J+Doe", SECRET);
      w.letters.add(found);
      await w.pass(DAY);
      const redacted = async () => {
        const removals = [nameIn(text)];
        const copy = { made: "here", shownElsewhere: "refuse" } as const;
        return (await w.done("ann", redactDocument, { document: plan, removals, copy })).redaction;
      };
      const redaction = await redacted();
      const { approved } = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "I looked." });
      await w.pass(DAY);
      await redacted();
      const [entry] = await entriesOf(w, sent);
      await expunge(w, lease, UNLAWFUL);
      const goes = async (document: InformationId) =>
        value(await removePassage(w.withholding, await w.as("scheduler"), { document, words: ["Of ", { of: lease }] }))
          .elsewhere;

      await w.done("bo", setAsideDocuments, { documents: [sent], reason: "Not the lease." });
      assert.deepEqual(await goes(sent), [entry]);
      assert.deepEqual(await goes(sent), [entry]);
      const { setAside } = await w.done("bo", heldDocument, { document: sent });
      assert.equal(setAside?.reason, "Not the lease.", "what a member did with the letter stays");
      assert.equal(codeOf(filesInArchive(w.gathering, sent, null, 9)), "not_an_archive");

      assert.deepEqual(await goes(plan), [approved?.document]);
      const { redactions } = await w.done("bo", redactionsOf, { document: plan });
      assert.deepEqual(
        redactions.map((each) => [each.redaction, each.approved?.document]),
        [[redaction, approved?.document]],
      );

      await goes(found);
      const [arrival] = arrivalsOf(w.capturing, found);
      const bo = await w.as("bo");
      const kept = await askHold(w.readings.store, { form: "whole" }, (hold) =>
        w.inTurn(bo, (tx) =>
          cutPaidAddress(w.withholding, tx, hold, bo, found, arrival?.at ?? assert.fail("no arrival"), null),
        ),
      );
      assert.equal(value(kept).address, "https://records.example.com/people");
      assert.equal(w.finds("J+Doe"), 0);
    },
});

/** The documents that the files of an archive are held as. */
const entriesOf = async (w: World, archive: Id<string>): Promise<readonly InformationId[]> =>
  value(filesInArchive(w.gathering, archive, null, 9)).entries.items.flatMap(({ state }) =>
    "document" in state && state.document !== null ? [state.document] : [],
  );
