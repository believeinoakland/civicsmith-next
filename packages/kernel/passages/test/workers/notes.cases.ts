// What a member is told where something read in a letter's old file went: who is told, of which letter and which day, and
// that a thing which a hold still keeps is told as one that was removed.
import assert from "node:assert/strict";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  bindRecordPackage,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  type LargeFile,
  type Promoted,
  readBundle,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import { askHold, bindPackage, type PackageDeclaration, read, registerHoldCheck, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareExpungedTables,
  keepRemovedNote,
  type NotedField,
  type ReadThen,
  removedNotes,
} from "../../contract.ts";
import { inTx, large, PROJECT_A, pkg, value, world, writeNote } from "./support.ts";

const DAY = 86_400_000;
const FOLLOWED = declareExpungedTables();

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:m3nb22 — A count is a disclosure
  "where something read in a letter's old file went, whoever saw it is told the letter and the day until it is read again, and nobody else that anything is missing":
    async (s) => {
      let now = Date.UTC(2026, 11, 20, 9);
      const w = await world(s, { now: () => now });
      value(registerHoldCheck(w.store, async () => false));
      const operation = value(declareMechanicalOperation(w.notes, "take_passage", ["last_updated"]));
      const FACTS: PackageDeclaration<"meaning"> = {
        ...{ name: pkg("substrate-facts"), scope: "meaning", idKinds: [], dependsOn: [] },
        tables: Object.values(FOLLOWED),
      };
      const store = value(bindPackage(w.store, FACTS));
      const record = value(bindRecordPackage(w.record, w.stores.meaning, FACTS, []));
      const keeps = { store, record, tables: FOLLOWED };

      const removing = async ({ bundle, version }: Pick<Promoted, "bundle" | "version">) => {
        const deletion = { bundle, base: version, reason: "It may not be held." };
        value(inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, deletion)));
        value(
          await askHold(w.notesStore, { form: "bundle", bundle }, (hold) =>
            inTx(w.notesStore, (tx) =>
              expungeHistory(w.notes, tx, w.ctx.ann, {
                ...{ bundle, versions: "every", hold },
                ground: { ground: "confidential" },
              }),
            ),
          ),
        );
        return bundle;
      };
      const follows = await removing(value(writeNote(w)) as Promoted);
      let files = 0;
      const letter = (restrictedTo?: readonly Id<string>[]) => {
        const sent = { files: [large("letter.pdf", `letter ${++files}`)], capture: "letter.pdf" };
        return (value(writeNote(w, { ...sent, ...(restrictedTo && { restrictedTo }) })) as Promoted).bundle;
      };
      /** A day later its file gives way; answers the day. */
      const givesWay = async (bundle: Id<string>): Promise<string> => {
        now += DAY;
        const file = large("letter.txt", `copy ${++files}`) as LargeFile;
        value(
          await askHold(w.notesStore, { form: "bundle", bundle }, (hold) =>
            inTx(w.notesStore, (tx) =>
              replaceOriginal(w.notes, tx, w.ctx.scheduler, { bundle, follows, file, operation, hold }),
            ),
          ),
        );
        return new Date(now).toISOString().slice(0, 10);
      };
      const readNow = (...seenBy: readonly Id<string>[]): ReadThen => {
        now += 1000;
        return { seenBy, at: instantAt(now, "millisecond") as Instant };
      };
      const told = (field: string, holds: NotedField["holds"], rests: readonly ReadThen[], who = w.ctx.ann) =>
        removedNotes(keeps, who, { of: follows, field }, { holds, rests }).map((one) => {
          assert.deepEqual(Object.keys(one), ["went", "document", "on"]);
          return [one.document, one.on];
        });
      const remove = (field: string, ...rests: readonly ReadThen[]) =>
        value(
          inTx(store, (tx) => {
            keepRemovedNote(tx, keeps, { of: follows, field }, rests);
            return { ok: true, value: true } as const;
          }),
        );

      const [free, kept] = [letter(), letter([PROJECT_A])];
      const [ofFree, again, ofKept, ofBoth] = [readNow(free), readNow(free), readNow(kept), readNow(free, kept)];
      const everything = [ofFree, again, ofKept, ofBoth];
      assert.deepEqual(told("list", "several", everything), [], "all of it stands");

      // Several letters and several entries: one note a letter, and only of what the call saw.
      const day = await givesWay(free);
      const later = await givesWay(kept);
      const both = [
        [free, day],
        [kept, later],
      ].sort();
      assert.deepEqual(told("list", "several", everything), both);
      assert.deepEqual(told("list", "several", everything, w.ctx.bo), [[free, day]]);
      assert.deepEqual(told("two", "one", [ofBoth]), [[free, day]], "it went with the first");
      assert.deepEqual(told("two", "one", [ofBoth], w.ctx.bo), [], "who never saw it isn't told that it is missing");
      assert.deepEqual(told("other", "one", [ofKept], w.ctx.bo), []);

      // What copies give stands, by the letter's own note; a second giving way moves the day of what it takes alone.
      const fromCopy = readNow(free);
      assert.deepEqual(told("list", "several", [...everything, fromCopy]), [[kept, later]]);
      assert.deepEqual(told("list", "several", [...everything, readNow()]), both, "another entry fills no gap");
      assert.deepEqual(told("one", "one", [ofFree, readNow()]), [], "anything fills a field of one value");
      assert.deepEqual(told("one", "one", [ofFree, readNow(kept)], w.ctx.bo), [[free, day]], "but what is not seen");
      const last = await givesWay(free);
      assert.deepEqual(told("list", "several", [ofFree, fromCopy]), [[free, last]]);
      assert.deepEqual(told("one", "one", [ofFree]), [[free, day]]);

      // Removed only now, whatever kept it, each is told as while it was held; and the mark holds nothing of it.
      remove("list", ...everything);
      remove("list", ...everything);
      remove("two", ofBoth);
      remove("one", ofFree, readNow(free));
      for (const who of [w.ctx.ann, w.ctx.bo]) {
        assert.deepEqual(told("list", "several", [], who), told("list", "several", everything, who));
        assert.deepEqual(told("two", "one", [], who), told("two", "one", [ofBoth], who));
        assert.deepEqual(told("one", "one", [], who), [[free, day]]);
      }
      const marks = value(read(store, sql`SELECT * FROM ${FOLLOWED.notes} WHERE field = 'list'`));
      assert.deepEqual([marks.length, Object.keys(marks[0] ?? {})], [3, ["of", "field", "seen_by", "until"]]);
      assert.deepEqual(told("one", "one", [readNow(free)]), [], "read again from the copy, the note goes");
      assert.throws(() => remove("Clause 4", ofFree), TypeError);

      // Once the letter is expunged itself, nobody is told anything here.
      await removing({ bundle: free, version: value(readBundle(w.notes, w.ctx.ann, free)).version });
      assert.deepEqual(told("list", "several", []), [[kept, later]]);
      assert.deepEqual(told("one", "one", []), []);
    },
});
