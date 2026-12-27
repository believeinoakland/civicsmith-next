// What a member is told where something read in a letter's old file went, or in a document gone itself: who is told, of
// which one and which day, and that a thing which a hold still keeps is told as one that was removed.
import assert from "node:assert/strict";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  bindRecordPackage,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  heldAndVisible,
  type LargeFile,
  type Promoted,
  readBundle,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import {
  askHold,
  bindPackage,
  type PackageDeclaration,
  parseStoreName,
  purge,
  read,
  registerHoldCheck,
  sql,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareExpungedTables,
  type KeepsNotes,
  keepRemovedNote,
  type NotedField,
  type ReadThen,
  registerWentReader,
  removedNotes,
  wentAt,
} from "../../contract.ts";
import { inTx, large, PROJECT_A, pkg, value, world, writeNote } from "./support.ts";

const DAY = 86_400_000;
const SIDE = "the-other-side";
const FOLLOWED = declareExpungedTables();

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:m3nb22 — A count is a disclosure
  "where something read in a letter's old file went, whoever saw it is told the letter and the day, of one value until it is read again, and nobody else that anything is missing":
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
      /** What a side of a join is seen by here is the package's own to say: ann sees it, as she does the documents. */
      /** Whom the reader lets be told, on a person or an organisation, of what went from a letter. */
      let mayTell: (who: unknown, document: string) => boolean = () => assert.fail("it can't tell");
      value(registerWentReader(w.record, (who, document) => mayTell(who, document)));
      const keeps: KeepsNotes = {
        ...{ store, record, tables: FOLLOWED },
        sees: (ctx, id) => (id === SIDE ? ctx === w.ctx.ann : heldAndVisible(record, ctx, id).ok),
      };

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
      const page = (value(writeNote(w)) as Promoted).bundle;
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
      const readNow = (...readIn: readonly Id<string>[]): ReadThen => {
        now += 1000;
        return { readIn, seenBy: [], at: instantAt(now, "millisecond") as Instant };
      };
      /** The same of a thing that takes more to be seen. */
      const taking = (one: ReadThen, ...seenBy: readonly string[]): ReadThen => ({
        ...one,
        seenBy: seenBy as readonly Id<string>[],
      });
      const told = (
        field: string,
        holds: NotedField["holds"],
        rests: readonly ReadThen[],
        who = w.ctx.ann,
        about: NotedField["about"] = "other",
      ) =>
        removedNotes(keeps, who, { of: page, field }, { holds, rests, about }).map((one) => {
          assert.deepEqual(Object.keys(one), ["went", "document", "on"]);
          return one.went === "document" ? [one.document, one.on, "itself"] : [one.document, one.on];
        });
      const remove = (field: string, ...rests: readonly ReadThen[]) =>
        value(
          inTx(store, (tx) => {
            keepRemovedNote(tx, keeps, { of: page, field }, rests);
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
      assert.deepEqual(told("list", "several", everything, w.ctx.ann, "party"), [], "where nobody can tell, nothing");
      // What went from the first went on a confidence that ann alone could see: on a person bo is told nothing of it, and
      // of anything else what he is told of the letter.
      mayTell = (who, document) => who === w.ctx.ann || document !== free;
      assert.deepEqual(told("list", "several", everything, w.ctx.ann, "party"), both);
      assert.deepEqual(told("list", "several", everything, w.ctx.bo, "party"), []);
      assert.deepEqual(told("two", "one", [ofBoth]), [[free, day]], "it went with the first");
      assert.deepEqual(told("two", "one", [ofBoth], w.ctx.bo), [], "who never saw it isn't told that it is missing");
      assert.deepEqual(told("other", "one", [ofKept], w.ctx.bo), []);

      // An entry read again leaves the list's note, and fills one value; a second giving way moves the day of what it
      // takes alone.
      const fromCopy = readNow(free);
      assert.deepEqual(told("list", "several", [...everything, fromCopy]), both, "it doesn't bring the others back");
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
      assert.deepEqual(
        [marks.length, Object.keys(marks[0] ?? {})],
        [3, ["of", "field", "read_in", "seen_by", "until"]],
      );
      assert.deepEqual(told("one", "one", [readNow(free)]), [], "read again from the copy, the note goes");
      assert.throws(() => remove("Clause 4", ofFree), TypeError);

      // A letter that only decides who sees a thing takes nothing of it, and is never named.
      const [source, beside] = [letter(), letter()];
      const needing = taking(readNow(source), beside);
      const joined = taking(readNow(source), SIDE);
      const unknown = taking(readNow(source), "never-known");
      await givesWay(beside);
      assert.deepEqual(told("needing", "several", [needing]), []);
      assert.deepEqual(told("needing", "one", [ofFree, needing]), [], "it stands, and fills the field");
      const went = await givesWay(source);
      const besides = await givesWay(beside);
      assert.notEqual(besides, went);
      const kinds = [
        ["needing", needing, [[source, went]], [[source, went]]],
        // What a call is kept from by another reason than a document tells it nothing, held or removed.
        ["joined", joined, [[source, went]], []],
        ["unknown", unknown, [], []],
        ["kept", taking(needing, kept), [[source, went]], []],
      ] as const;
      for (const isRemoved of [false, true])
        for (const [field, one, toAnn, toBo] of kinds) {
          if (isRemoved) remove(field, one);
          for (const holds of ["one", "several"] as const) {
            const rests = isRemoved ? [] : [one];
            assert.deepEqual([told(field, holds, rests), told(field, holds, rests, w.ctx.bo)], [toAnn, toBo], field);
          }
        }
      const alone = { store, record, tables: FOLLOWED };
      assert.deepEqual(
        removedNotes(alone, w.ctx.ann, { of: page, field: "joined" }, { holds: "one", rests: [], about: "other" }),
        [],
      );

      // Once a letter is expunged itself, whoever could see it is told that, and of nothing before; by a row that is still
      // held and by a mark alike, of a thing dated a moment ahead of its going too.
      const expunging = async (bundle: Id<string>) => {
        now += DAY;
        await removing({ bundle, version: value(readBundle(w.notes, w.ctx.ann, bundle)).version });
        return [bundle, new Date(now).toISOString().slice(0, 10), "itself"];
      };
      const ahead = { ...ofFree, at: instantAt(now + DAY + 1, "millisecond") as Instant };
      const freeGone = await expunging(free);
      assert.deepEqual(wentAt(record, free).length, 3);
      remove("ahead", ahead);
      for (const rests of [[], everything]) {
        assert.deepEqual(told("list", "several", rests), [freeGone, [kept, later]].sort());
        assert.deepEqual(told("list", "several", rests, w.ctx.bo), [freeGone]);
      }
      assert.deepEqual([told("ahead", "one", [ahead]), told("ahead", "one", [])], [[freeGone], [freeGone]]);
      assert.deepEqual(told("one", "one", [readNow(kept)]), [], "read again elsewhere, a single value's note goes");
      // On a person, what had gone with a file on a confidence is no better told for the letter's going, and what was
      // read in the letter's last file is told by the letter's sight alone.
      mayTell = () => false;
      for (const rests of [[], everything]) assert.deepEqual(told("list", "several", rests, w.ctx.ann, "party"), []);
      for (const rests of [[], [ahead]])
        assert.deepEqual(told("ahead", "several", rests, w.ctx.bo, "party"), [freeGone]);
      // A thing that stands and is shown to nobody, what decided its sight being gone, fills no field.
      assert.deepEqual(told("one", "one", [taking(readNow(page), free)]), [freeGone]);

      // Who couldn't see it is told nothing; nor is anything left on a place that is gone, or told of one purged.
      const keptGone = await expunging(kept);
      for (const rests of [[], everything]) {
        assert.deepEqual(told("list", "several", rests), [freeGone, keptGone].sort());
        assert.deepEqual(told("list", "several", rests, w.ctx.bo), [freeGone]);
      }
      assert.deepEqual([told("kept", "several", []), told("kept", "several", [], w.ctx.bo)], [[[source, went]], []]);
      value(
        inTx(store, (tx) => {
          keepRemovedNote(tx, keeps, { of: kept, field: "list" }, everything);
          return { ok: true, value: true } as const;
        }),
      );
      assert.deepEqual(value(read(store, sql`SELECT of FROM ${FOLLOWED.notes} WHERE of = ${kept}`)), []);
      value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: free }));
      for (const rests of [[], everything]) assert.deepEqual(told("list", "several", rests), [keptGone]);
      assert.deepEqual(told("ahead", "one", [ahead]), []);
    },
});
