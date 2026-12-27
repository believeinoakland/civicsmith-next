// What a package read out of a document whose file gives way while the document stays, walked through every state that the
// table at the head of `src/expunged.ts` names.
import assert from "node:assert/strict";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  bindRecordPackage,
  cascade,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  type LargeFile,
  type Promoted,
  readBundle,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import { parsePhase } from "@civicsmith/kernel-scheduler";
import {
  append,
  askHold,
  bindPackage,
  declareTable,
  type ExpungeGround,
  expunge,
  type PackageDeclaration,
  parseStoreName,
  purge,
  type Row,
  read,
  registerHoldCheck,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  tombstones,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type DocumentWent,
  declareExpungedTables,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  passageStands,
  whenExpunged,
} from "../../contract.ts";
import { attribution, inTx, large, pkg, value, world, writeNote } from "./support.ts";

const DAY = 86_400_000;
const COLUMNS = "(id TEXT NOT NULL, document TEXT NOT NULL, made_at TEXT NOT NULL)";
/** Rows of a document, one table of each mode; and rows of no document's own, which go by the whole store's hold. */
const table = (name: string, mode: "append-only" | "mutable", key: string, bundleColumn: string | null) =>
  value(
    declareTable({
      ...{ name, mode, key: [key], bundleColumn, purge: "clear", exportClass: "never" },
      migrations: [
        {
          step: 1,
          statements: (t) => [
            sql(Object.assign(["CREATE TABLE ", ` ${COLUMNS}`], { raw: [] }) as unknown as TemplateStringsArray, t),
          ],
        },
      ],
    }),
  );
const FACT = table("fact", "append-only", "id", "document");
const LINK = table("link", "mutable", "id", "document");
const CAPTION = table("caption", "append-only", "id", null);
const TABLES = [FACT, LINK, CAPTION];
const FOLLOWED = declareExpungedTables();

const COURT: ExpungeGround = { ground: "court_order", order: "Order 14" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };

type Went = DocumentWent | FileWent;
const isOld = (went: Went, row: Row): boolean =>
  row.document === went.document && (went.went === "document" || String(row.made_at) <= went.until);

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what was read out of a file that gave way is hidden at once and goes by the act it followed, and what was read out of the copy stays":
    async (s) => {
      let now = Date.UTC(2026, 11, 21, 9, 30);
      const clock = { now: () => now };
      const w = await world(s, clock);
      let isHeld = false;
      let covered: Id<string> | null = null;
      value(registerHoldCheck(w.store, async (over) => (over.form === "whole" ? isHeld : over.bundle === covered)));
      const operation = value(declareMechanicalOperation(w.notes, "take_passage", ["last_updated"]));
      const FACTS: PackageDeclaration<"meaning"> = {
        ...{ name: pkg("substrate-facts"), scope: "meaning", idKinds: [], dependsOn: [] },
        tables: [...TABLES, FOLLOWED.read, FOLLOWED.gone, FOLLOWED.gaveWay],
      };
      const store = value(bindPackage(w.store, FACTS));
      const record = value(bindRecordPackage(w.record, w.stores.meaning, FACTS, []));
      const rows = (statement: Statement) => value(read(store, statement));
      const write = (statement: Statement) => value(inTx(store, (tx) => run(tx, statement)));

      const add = (of: TableDeclaration, row: Row) => value(inTx(store, (tx) => append(tx, of, row)));

      const told: string[] = [];
      const oldIn = (tx: Transaction, of: TableDeclaration, went: Went) =>
        value(run(tx, sql`SELECT * FROM ${of}`)).filter((row) => isOld(went, row));
      const consumer = whenExpunged({
        ...{ store, record, clock, producedBy: attribution().producedBy, tables: FOLLOWED },
        files: true,
        name: "facts-expunged",
        phase: value(parsePhase(30)),
        held: (tx, _ctx, went) => went.filter((one) => TABLES.some((of) => oldIn(tx, of, one).length > 0)),
        marks: (_tx, _ctx, went) => void told.push(...went.map((one) => `${one.document} ${one.went}`)),
        remove: () => {},
        under: [FACT, LINK],
        stays: (tx, of, went) =>
          value(run(tx, sql`SELECT * FROM ${of} WHERE document = ${went.document}`)).filter((row) => !isOld(went, row)),
        elsewhere: () => [
          {
            over: { form: "whole" },
            remove: (tx: Transaction, _ctx, went: ExpungedDocument) => {
              for (const { id } of oldIn(tx, CAPTION, went))
                value(expunge(tx, CAPTION, { id: String(id) }, went.ground, went.by, went.hold));
            },
          },
        ],
      });
      const fire = async () => {
        now += 1000;
        await consumer.run(w.ctx.scheduler, instantAt(now, "millisecond"));
      };
      const wake = () => consumer.wake(instantAt(now, "millisecond"));

      const made = new Map<string, Instant>();
      /** Something of each kind, made now of a document. */
      const make = (id: string, document: Id<string>) => {
        now += 1000;
        const at = instantAt(now, "millisecond");
        made.set(id, at);
        for (const of of [FACT, CAPTION]) add(of, { id, document, made_at: at });
        write(sql`INSERT INTO ${LINK} (id, document, made_at) VALUES (${id}, ${document}, ${at})`);
      };
      const held = (document: Id<string>) =>
        TABLES.map((of) =>
          rows(sql`SELECT id FROM ${of} WHERE document = ${document} ORDER BY id`)
            .map(({ id }) => id)
            .join(),
        );
      const marks = () => rows(sql`SELECT document, ground FROM ${FOLLOWED.gaveWay} ORDER BY until`).length;
      const stands = (document: Id<string>, id: string) =>
        passageStands(
          record,
          { document, extent: { kind: "page", page: 1 } as never },
          made.get(id) ?? assert.fail("never made"),
        );

      const expunging = async ({ bundle, version }: Pick<Promoted, "bundle" | "version">, ground: ExpungeGround) => {
        now += 1000;
        value(
          inTx(w.notesStore, (tx) =>
            deleteBundle(w.notes, tx, w.ctx.ann, { bundle, base: version, reason: "It may not be held." }),
          ),
        );
        value(
          await askHold(w.notesStore, { form: "bundle", bundle }, (hold) =>
            inTx(w.notesStore, (tx) =>
              expungeHistory(w.notes, tx, w.ctx.ann, { bundle, versions: "every", ground, hold }),
            ),
          ),
        );
        return bundle;
      };
      const [court, confidence] = [
        await expunging(value(writeNote(w)) as Promoted, COURT),
        await expunging(value(writeNote(w)) as Promoted, CONFIDENTIAL),
      ];
      let files = 0;
      const letter = () => {
        const sent = large("letter.pdf", `letter ${++files}`);
        return value(writeNote(w, { files: [sent], capture: "letter.pdf" })) as Promoted;
      };
      const givesWay = async (bundle: Id<string>, follows: Id<string>) => {
        now += 1000;
        value(
          await askHold(w.notesStore, { form: "bundle", bundle }, (hold) =>
            inTx(w.notesStore, (tx) => {
              const file = large("letter.txt", `copy ${++files}`) as LargeFile;
              const done = replaceOriginal(w.notes, tx, w.ctx.scheduler, { bundle, follows, file, operation, hold });
              value(cascade(w.notes, tx, w.ctx.scheduler, { cause: "source_status", source: bundle }));
              return done;
            }),
          ),
        );
      };

      // It gives way: hidden before any firing. What no hold stops goes at the first, the rest waits and is told once.
      const { bundle: first } = letter();
      make("old", first);
      assert.equal(stands(first, "old"), true);
      await fire();
      assert.deepEqual([held(first), marks(), wake()], [["old", "old", "old"], 0, null]);
      isHeld = true;
      await givesWay(first, confidence);
      make("of the copy", first);
      assert.deepEqual([stands(first, "old"), stands(first, "of the copy")], [false, true]);
      assert.equal(passageStands(record, { document: first }, made.get("of the copy") as Instant), false, "emptied");
      assert.deepEqual(held(first), Array(3).fill("of the copy,old"));
      told.length = 0;
      await fire();
      const waiting = ["of the copy", "of the copy", "of the copy,old"];
      assert.deepEqual([held(first), marks(), told], [waiting, 1, [`${first} file`]]);
      assert.equal(wake(), instantAt(now + DAY, "millisecond"));
      await fire();
      now += DAY;
      await fire();
      assert.deepEqual([held(first), marks(), told.length], [waiting, 1, 1], "asked again each day, and told once");

      // A copy put back holds neither the place in the feed nor the marks, and makes them again.
      for (const of of [FOLLOWED.read, FOLLOWED.gaveWay]) write(sql`DELETE FROM ${of}`);
      await fire();
      assert.deepEqual([held(first), marks()], [waiting, 1]);

      // It gives way again, by an act that no hold stops, which takes also what the first left waiting.
      await givesWay(first, court);
      make("of the second copy", first);
      assert.equal(stands(first, "of the copy"), false);
      await fire();
      assert.deepEqual([held(first), marks(), wake()], [Array(3).fill("of the second copy"), 0, null]);

      // One that waits goes a day later, once the hold has ended.
      const { bundle: second } = letter();
      make("second", second);
      await givesWay(second, confidence);
      await fire();
      isHeld = false;
      await fire();
      assert.deepEqual([held(second), marks()], [["", "", "second"], 1]);
      now += DAY;
      await fire();
      assert.deepEqual([held(second), marks()], [["", "", ""], 0]);

      // Of one that nothing was read out of before, there is nothing to mark.
      const { bundle: third } = letter();
      await givesWay(third, confidence);
      make("third", third);
      told.length = 0;
      await fire();
      assert.deepEqual([held(third), marks(), told], [Array(3).fill("third"), 0, []]);

      // The document's own expunging takes what was read out of every file, and the marks of those.
      isHeld = true;
      const { bundle: fourth } = letter();
      make("fourth", fourth);
      await givesWay(fourth, confidence);
      make("of its copy", fourth);
      await fire();
      assert.equal(marks(), 1);
      const { version } = value(readBundle(w.notes, w.ctx.ann, fourth));
      await expunging({ bundle: fourth, version }, COURT);
      await fire();
      assert.deepEqual([held(fourth), marks()], [["", "", ""], 0]);

      // A purge of the letter before the package first hears of it leaves what tells that its file gave way, and when.
      isHeld = false;
      const { bundle: fifth } = letter();
      make("fifth", fifth);
      await givesWay(fifth, court);
      make("of the purged copy", fifth);
      value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: fifth }));
      assert.equal(stands(fifth, "fifth"), false);
      await fire();
      assert.deepEqual([held(fifth), marks()], [["", "", "of the purged copy"], 0]);

      // A hold placed on the letter once its file gave way, and before the rows go, is told of though they go.
      const { bundle: sixth } = letter();
      make("sixth", sixth);
      await givesWay(sixth, court);
      covered = sixth;
      await fire();
      assert.deepEqual([held(sixth), marks()], [["", "", ""], 0]);
      const despite = despiteHold(store, FACTS.name, [CAPTION, FOLLOWED.gaveWay], null, 100).expunged;
      assert.deepEqual(
        despite.filter(({ over }) => over !== null).map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[sixth, "court_order", "ann", "in_place"]],
      );

      const acts = tombstones(store, 0, 1000).tombstones.map(({ table: of, ground, by }) => [of, ground.ground, by]);
      assert.ok(acts.length > 0 && acts.every(([, , by]) => by === "ann"), "each by the member whose act it followed");
      assert.deepEqual(
        [...new Set(acts.filter(([of]) => of === "caption").map(([, ground]) => ground))],
        ["court_order", "confidential"],
      );
    },
});
