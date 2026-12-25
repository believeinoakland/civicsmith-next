import assert from "node:assert/strict";
import type { ImportedEdition } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type Captured, type DocumentFiling, type GradeNote, gradeOf, registerPaidReader } from "../../contract.ts";
import {
  archived,
  at,
  codeOf,
  DAY,
  fetched,
  filing,
  given,
  ownBrowser,
  part,
  place,
  redacted,
  SCHEDULER,
  started,
  unpacked,
  value,
  type World,
} from "./world.ts";

const PAGE = "https://city.example.org/lease";
const noteFor = async (w: World, who: string, { document }: Pick<Captured, "document">): Promise<GradeNote> =>
  value(gradeOf(w.capturing, await w.as(who), document));
const told = ({ letter, rests, by }: GradeNote) => [letter, rests, by];

const edition = (letter: DocumentFiling["letter"]) => {
  const observed: ImportedEdition = {
    route: "imported",
    locator: place("https://other-team.example.org/case/1"),
    fetch: null,
    publisher: "Another team",
    publisherShown: true,
    edition: "a".repeat(64) as ImportedEdition["edition"],
  };
  return filing(observed, { letter });
};
const madeInPerson = (w: World) =>
  ({
    route: "in_person",
    locator: { locator: "in_hand", custody: "kept in my desk" },
    madeAt: at(w.now()),
    deviceOrSetting: "my phone, at the meeting",
    attestation: "I made it myself.",
  }) as const;

export const Cases = casesObject({
  // canon:sg21ja — Capture grades
  // canon:gz47p3 — No surface displays the top capture grade for a direct capture
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  "each way in earns its own letter, and says what it rests on and whose it is": async (state, env) => {
    const w = await started(state, env);
    const ways: readonly (readonly [DocumentFiling, readonly unknown[]])[] = [
      [fetched(w, "ann", PAGE), ["B", "fetched", null]],
      [archived(w, "ann", PAGE, w.now() - DAY), ["C", "archived", null]],
      [given(), ["B", "member", "ann"]],
      [given({ letter: "C" }), ["C", "member", "ann"]],
      [ownBrowser(PAGE), ["B", "member", "ann"]],
      [ownBrowser("http://city.example.org/lease"), ["C", "member", "ann"]],
      [filing(madeInPerson(w), { letter: "B" }), ["B", "in_person", "ann"]],
      [edition("A"), ["B", "imported", null]],
      [edition("C"), ["C", "imported", null]],
      [edition(null), ["C", "imported", null]],
      [part(null), ["B", "register_part", null]],
    ];
    for (const [index, [stated, expected]] of ways.entries()) {
      const { grade } = await w.captured("ann", `text ${index}`, stated);
      assert.deepEqual(told(grade), expected);
      assert.equal(grade.gap, "no_replayable_archive");
    }
  },

  // canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "the strongest arrival governs, a cut file goes with its archive, and a redacted copy keeps the letter it was made at":
    async (state, env) => {
      const w = await started(state, env);
      const box = await w.captured("ann", "an archive", given({ letter: "C" }));
      const inner = await w.captured(SCHEDULER, "an archive within", unpacked(box));
      const cut = await w.captured(SCHEDULER, "one", unpacked(inner));
      const copy = await w.captured("ann", "a copy", redacted(w, "ann", box));
      const kept = await w.captured("ann", "a part", part(box));
      assert.deepEqual(told(cut.grade), ["C", "container", "ann"]);
      assert.deepEqual(
        [told(copy.grade), told(kept.grade)],
        [
          ["C", "original", null],
          ["C", "register_part", null],
        ],
      );
      // What a person gave is owed a timestamp of the day's end, and so is a file of it by its archive's.
      assert.deepEqual([...cut.grade.owed].sort(), ["day_end_timestamp", "timestamp"]);

      assert.deepEqual(told((await w.again("bo", "an archive", fetched(w, "bo", PAGE))).grade), ["B", "fetched", null]);
      assert.deepEqual(told(await noteFor(w, "bo", cut)), ["B", "container", null]);
      assert.deepEqual(told(await noteFor(w, "bo", copy)), ["C", "original", null]);
      assert.deepEqual(told(await noteFor(w, "bo", kept)), ["C", "register_part", null]);
      // A weaker arrival after it changes nothing.
      assert.equal((await w.again("cy", "an archive", given({ letter: "C" }))).grade.letter, "B");
    },

  // canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a paid result lowers its own arrival alone, and what came signed in is lowered until it is said not to be paid":
    async (state, env) => {
      const w = await started(state, env);
      const member = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
      const site = { site: "city.example.org", whose: "own" } as const;
      const signedIn = await w.captured("ann", "one", fetched(w, "ann", PAGE, { fetch: member, place: site }));
      const inBrowser = await w.captured("ann", "two", ownBrowser(PAGE, "member"));
      const plain = await w.captured("ann", "three", ownBrowser(PAGE));
      const open = await w.captured("ann", "four", fetched(w, "ann", PAGE));
      const letters = async () => {
        const notes = await Promise.all([signedIn, inBrowser, plain, open].map((one) => noteFor(w, "ann", one)));
        return notes.map(({ letter, lowered }) => [letter, lowered]);
      };
      const [low, whole] = [
        ["C", true],
        ["B", false],
      ];
      assert.deepEqual(await letters(), [low, low, whole, whole]);

      const paid = new Map<string, boolean | null>([[inBrowser.document, false]]);
      const asked: { readonly document: string; readonly by: Actor }[] = [];
      const reader = (document: string, { by }: { readonly by: Actor }) => {
        asked.push({ document, by });
        return paid.get(document) ?? (document === plain.document ? true : null);
      };
      value(registerPaidReader(w.capturing, reader));
      assert.equal(codeOf(registerPaidReader(w.capturing, reader)), "paid_reader_registered");
      assert.deepEqual(await letters(), [low, whole, low, whole]);
      assert.equal(
        asked.some(({ document }) => document === open.document),
        false,
      );
      // The same bytes fetched publicly earn what a public copy earns.
      assert.deepEqual(told((await w.again("bo", "one", fetched(w, "bo", PAGE))).grade), ["B", "fetched", null]);
    },

  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  // canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
  "what is owed over a capture goes by how it came": async (state, env) => {
    const w = await started(state, env);
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE, { archiveSave: "ask" }));
    assert.deepEqual([...page.grade.owed].sort(), ["archive_save", "timestamp"]);
    const handed = await w.captured("ann", "a letter", given());
    const copy = await w.captured("ann", "a copy", redacted(w, "ann", handed));
    assert.deepEqual([...copy.grade.owed].sort(), ["day_end_timestamp", "timestamp"]);
    assert.equal(page.grade.coAttested, false);
    // Nobody gave what a member made in person.
    const made = await w.captured("ann", "a picture", filing(madeInPerson(w), { letter: "B" }));
    assert.deepEqual(made.grade.owed, ["timestamp"]);
    // Of two archives a file was cut from, the one that gives the letter gives what is owed.
    const weak = await w.captured("bo", "a weak archive", given({ letter: "C" }));
    const strong = await w.captured("ann", "a strong archive", fetched(w, "ann", PAGE, { archiveSave: "ask" }));
    await w.captured(SCHEDULER, "a file", unpacked(weak));
    const { letter, owed } = (await w.again(SCHEDULER, "a file", unpacked(strong))).grade;
    assert.deepEqual([letter, [...owed].sort()], ["B", ["archive_save", "timestamp"]]);
  },
});
