// What a package does once a document it read something from is expunged, or stays while its file gives way. Its rows lie in another scope than the
// document, so they can't go in the transaction that removes it: the record's own feed of cascades tells of the
// deletion, on the one scheduler alarm, which every removal leaves at hand. What the package tells of it is told at
// once, whatever stands in the way of the rows, and then the rows go by an expunging of their own, on the ground and by
// the member that the record's history of the document states.
//
// What becomes of what a package that follows files read out of a document whose file gives way:
//   stands               the file gives way                    -> old, not marked: `passageStands` hides it at once
//   old, not marked      a firing reads the cascade            -> old, marked, by `held`; or stands, where nothing is held
//   old, marked          no hold stops the act                 -> stands, of the copy: what is old goes, the mark last
//                        a hold stops the act                  -> old, waits: what no hold stops has gone
//   old, waits           a day later                           -> as from "old, marked"
//   stands, of the copy  the file gives way again              -> old, not marked, up to a later instant
//   any                  the document is expunged              -> document gone, whose end takes the marks of its files
// A mark reaches all up to its own instant, so also what an earlier one waits with. Of one document, the marks of files
// are run in their order and before its own. A purge of the document moves none of this: the cascade, the record's word
// on when the file gave way, and the marks all outlive it.
import { canonicalJson, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CascadePosition,
  type CascadeSetOff,
  cascadesSetOff,
  originalsOf,
  purgedBundle,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import {
  append,
  askHoldOf,
  declareTable,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Migration,
  type OneBundle,
  type PackageName,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  tombstones,
  transact,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type {
  DespiteHold,
  DocumentWent,
  ExpungedDocument,
  ExpungedTables,
  FileWent,
  OnceExpunged,
} from "../contract.ts";
import { accept } from "./outcome.ts";

/** How many cascades one read of the feed takes. */
const PAGE = 500;

/** How long after a hold kept a document's rows removing them is tried again. */
const AGAIN = 86_400_000;

/** What went of a document: the whole of it, or its file. */
type Went = DocumentWent | FileWent;
const keyOf = (one: Went): string => canonicalJson(one.went === "file" ? [one.document, one.until] : [one.document]);

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`passages: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

const rowsOf = (outcome: Outcome<readonly Row[], string>): readonly Row[] => must(outcome, "a statement");
const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

export function declareExpungedTables(): ExpungedTables {
  const table = (
    name: string,
    exportClass: "exported" | "never",
    purge: "clear" | "exempt",
    bundleColumn: string | null,
    key: readonly string[],
    ...statements: readonly Migration["statements"][]
  ): TableDeclaration =>
    must(
      declareTable({
        ...{ name, mode: "mutable", key, purge, exportClass, bundleColumn },
        migrations: statements.map((one, at) => ({ step: at + 1, statements: one })),
      }),
      `the table ${name}`,
    );
  return Object.freeze({
    read: table("deletions_read", "never", "clear", null, [], (t) => [
      sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, position INTEGER NOT NULL)`,
    ]),
    // A purge of the document takes what the record tells of its expunging, and not what was read out of it elsewhere.
    gone: table(
      "gone_document",
      "exported",
      "exempt",
      "document",
      [],
      (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, again_at TEXT NOT NULL)`],
      (t) => [sql`ALTER TABLE ${t} ADD COLUMN ground TEXT`, sql`ALTER TABLE ${t} ADD COLUMN expunged_by TEXT`],
    ),
    // What is still to be taken out here, which leaves in no copy: one put back marks again by what the record tells it.
    gaveWay: table("gave_way", "never", "exempt", "document", ["document", "until"], (t) => [
      sql`CREATE TABLE ${t} (document TEXT NOT NULL, until TEXT NOT NULL, again_at TEXT NOT NULL, ground TEXT NOT NULL, expunged_by TEXT NOT NULL, PRIMARY KEY (document, until))`,
    ]),
    // The act stands nowhere in it, so it travels, and what is told here is told in a copy put back.
    notes: table("removed_note", "exported", "clear", "of", ["of", "field", "read_in", "seen_by", "until"], (t) => [
      sql`CREATE TABLE ${t} (of TEXT NOT NULL, field TEXT NOT NULL, read_in TEXT NOT NULL, seen_by TEXT NOT NULL, until TEXT NOT NULL, PRIMARY KEY (of, field, read_in, seen_by, until))`,
    ]),
  });
}

/** What a cascade tells of that this package follows: a document deleted; and, where it follows files, each file that
 *  gave way of the document whose standing changed, with the act it followed. */
function wentBy(given: OnceExpunged, cascades: readonly CascadeSetOff[]) {
  const deleted = new Set(cascades.flatMap(({ event }) => (event.cause === "gated_deletion" ? [event.source] : [])));
  const changed = new Set(cascades.flatMap(({ event }) => (event.cause === "source_status" ? [event.source] : [])));
  const files = (given.files ? [...changed] : []).flatMap((document) =>
    originalsOf(given.record, document).gone.map(({ at, ground, by }) => ({
      ...({ document, went: "file", until: at } as const),
      ...{ ground, by },
    })),
  );
  return { documents: [...deleted].map((document) => ({ document, went: "document" }) as const), files };
}
/** Of what went, what the package holds anything of. */
function heldOf(given: OnceExpunged, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  if (asked.length === 0) return [];
  if (given.files) return given.held(tx, ctx, asked);
  const held = given.held(tx, ctx, asked.map(documentOf));
  return held.map((document) => ({ document, went: "document" }) as const);
}
const documentOf = ({ document }: Went): Id<string> => document;

/** Reads the feed on from where it was read to, and marks each document deleted since, and each file that gave way, of
 *  which the package holds anything, telling first what that takes, a page of the feed a transaction. What a purge since
 *  takes is told as any purge's is. */
// canon:tnxf4b — The removal of cited material is never silent
function readDeletions(given: OnceExpunged, ctx: CallContext): void {
  const { read: position, gone, gaveWay } = given.tables;
  for (;;) {
    const [row] = rowsOf(read(given.store, sql`SELECT position FROM ${position}`));
    const after = row === undefined ? null : (Number(row.position) as CascadePosition);
    const { cascades, next } = must(
      cascadesSetOff(given.record, ctx, "corpus", after, PAGE),
      "the corpus's feed of cascades",
    );
    if (cascades.length === 0 || next === null) return;
    const { documents, files } = wentBy(given, cascades);
    must(
      transact(given.store, { producedBy: given.producedBy, actor: ctx.caller }, (tx) => {
        const marked = new Set(marksHeld(given, (statement) => runIn(tx, statement)).map(({ went }) => keyOf(went)));
        const asked = [...files.map(({ ground: _, by: _by, ...went }) => went), ...documents];
        const held = heldOf(
          given,
          tx,
          ctx,
          asked.filter((one) => !marked.has(keyOf(one))),
        );
        const told = held.filter(({ document }) => !purgedBundle(given.record, document));
        if (told.length > 0) {
          if (given.files) given.marks?.(tx, ctx, told);
          else given.marks?.(tx, ctx, told.map(documentOf));
        }
        const now = instantAt(given.clock.now(), "millisecond");
        const found = new Set(held.map(keyOf));
        for (const { document } of documents.filter((one) => found.has(keyOf(one))))
          runIn(tx, sql`INSERT INTO ${gone} (document, again_at) VALUES (${document}, ${now}) ON CONFLICT DO NOTHING`);
        for (const { document, until, ground, by } of files.filter((one) => found.has(keyOf(one))))
          runIn(
            tx,
            sql`INSERT INTO ${gaveWay} (document, until, again_at, ground, expunged_by) VALUES (${document}, ${until}, ${now}, ${canonicalJson(ground)}, ${by}) ON CONFLICT DO NOTHING`,
          );
        runIn(
          tx,
          sql`INSERT INTO ${position} (one, position) VALUES (1, ${next}) ON CONFLICT (one) DO UPDATE SET position = excluded.position`,
        );
        return accept(true);
      }),
      "the marking of expunged documents",
    );
    if (cascades.length < PAGE) return;
  }
}

/** A mark, as it is held: what went, by which act, which the record may not have told yet of a document, and when its
 *  removal is tried again. */
type Mark = { readonly went: Went; readonly act: Act | null; readonly againAt: string };

/** The marks held, those of files first, of each document in the order its files gave way. A package that follows no
 *  files needn't have their table. */
function marksHeld(given: OnceExpunged, rows: (statement: Statement) => readonly Row[]): readonly Mark[] {
  const { gone, gaveWay } = given.tables;
  const files = given.files ? rows(sql`SELECT * FROM ${gaveWay}`) : [];
  const actOf = ({ ground, expunged_by: by }: Row): Act | null =>
    ground === null ? null : { ground: JSON.parse(String(ground)) as ExpungeGround, by: String(by) as Act["by"] };
  const of = (row: Row) => ({
    document: String(row.document) as Id<string>,
    rest: { act: actOf(row), againAt: String(row.again_at) },
  });
  return [
    ...files
      .map((row): Mark & { readonly went: FileWent } => {
        const { document, rest } = of(row);
        return { went: { document, went: "file", until: String(row.until) as Instant }, ...rest };
      })
      .sort((one, other) => Date.parse(one.went.until) - Date.parse(other.went.until)),
    ...rows(sql`SELECT * FROM ${gone} ORDER BY document`).map((row): Mark => {
      const { document, rest } = of(row);
      return { went: { document, went: "document" }, ...rest };
    }),
  ];
}

/** The ground and the member of a document's expunging. */
type Act = Pick<ExpungedDocument, "ground" | "by">;

/** Keeps with each mark by which act its document was expunged, as soon as the record tells it: of one deleted and not
 *  expunged yet it tells none. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function keepActs(given: OnceExpunged, ctx: CallContext): void {
  const { gone } = given.tables;
  const acts = rowsOf(read(given.store, sql`SELECT document FROM ${gone} WHERE ground IS NULL`)).flatMap((row) => {
    const document = String(row.document) as Id<string>;
    const act = wholeExpunging(given.record, document);
    return act === null ? [] : [{ document, act }];
  });
  if (acts.length === 0) return;
  must(
    transact(given.store, { producedBy: given.producedBy, actor: ctx.caller }, (tx) => {
      for (const { document, act } of acts)
        runIn(
          tx,
          sql`UPDATE ${gone} SET ground = ${JSON.stringify(act.ground)}, expunged_by = ${act.by} WHERE document = ${document}`,
        );
      return accept(true);
    }),
    "the acts by which documents were expunged",
  );
}

/** Expunges the document's rows of a table, and adds again those that were read out of the file that stands, where only
 *  an earlier one went. A table no row of which goes is left as it is, so that no tombstone tells of a removal there was
 *  not. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeRows(
  given: OnceExpunged,
  tx: Transaction,
  table: TableDeclaration,
  went: Went,
  act: Act,
  hold: HoldAnswer,
) {
  const { bundleColumn: column } = table;
  if (column === null) throw new TypeError(`passages: ${table.name} names no document of a row`);
  const stays = given.files && went.went === "file" ? given.stays(tx, table, went) : [];
  if (stays.some((row) => row[column] !== went.document))
    throw new TypeError(`passages: a row of ${table.name} that stays is of another document`);
  if (stays.length > 0) {
    const [held] = runIn(tx, built([`SELECT count(*) AS n FROM `, ` WHERE ${column} = `, ""], [table, went.document]));
    if (Number(held?.n) === stays.length) return;
  }
  const done = expunge(tx, table, { [column]: went.document }, act.ground, act.by, hold);
  if (!done.ok && done.code !== "nothing_to_expunge") must(done, "an expunging of a document's rows");
  for (const row of stays) addAgain(tx, table, row);
}
/** Adds a row again that was expunged, each column as it is given. */
export function addAgain(tx: Transaction, table: TableDeclaration, { write_order: order, ...row }: Row): void {
  if (table.mode === "append-only") {
    must(append(tx, table, row), `a row of ${table.name} again`);
    return;
  }
  const whole = Object.entries(order === undefined ? row : { ...row, write_order: order });
  const names = whole.map(([name]) => name).join(", ");
  const between = whole.slice(1).map(() => ", ");
  runIn(tx, built(["INSERT INTO ", ` (${names}) VALUES (`, ...between, ")"], [table, ...whole.map(([, one]) => one)]));
}
/** A statement whose columns are those that the table's own declaration or its rows name. */
const built = (text: readonly string[], parts: Parameters<typeof sql>[1][]): Statement =>
  sql(Object.assign([...text], { raw: [...text] }) as unknown as TemplateStringsArray, ...parts);

/** Removes what the package holds of one document expunged, or of a file that gave way: first what goes by another hold
 *  than the document's, each by
 *  its own, then the document's rows and the mark. What a hold stops leaves the mark, to be tried again a day later, as
 *  where the record doesn't tell the ground yet; whatever no hold stops goes all the same. No hold can be asked of a
 *  document that is purged, so it goes by the hold's answer for the whole store. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function remove(given: OnceExpunged, ctx: CallContext, { went, act }: Mark): Promise<void> {
  const { gone, gaveWay } = given.tables;
  const { document } = went;
  // Where the act is known, the asking says which removal it follows, and goes the way that one went.
  const saying = act === null ? {} : { ground: act.ground.ground, follows: document };
  const over = <T>(asked: WholeStore | OneBundle, work: (tx: Transaction, hold: HoldAnswer) => T): Promise<T> =>
    askHoldOf(given.store, { over: asked, ...saying }, (hold) =>
      must(
        transact(given.store, { producedBy: given.producedBy, actor: ctx.caller }, (tx) => accept(work(tx, hold))),
        "the removal of what is held of an expunged document",
      ),
    );
  const stopped = ({ ground }: Act, hold: HoldAnswer): boolean =>
    ground.ground === "confidential" && hold.stands !== false;
  let waits = act === null;
  if (act !== null)
    for (const one of (given.files ? given.elsewhere?.(went) : given.elsewhere?.(document)) ?? []) {
      const isDone = await over(one.over, (tx, hold) => {
        if (stopped(act, hold)) return false;
        one.remove(tx, ctx, { ...went, ...act, hold });
        return true;
      });
      waits ||= !isDone;
    }
  const own = purgedBundle(given.record, document)
    ? ({ form: "whole" } as const)
    : ({ form: "bundle", bundle: document } as const);
  await over(own, (tx, hold) => {
    if (act !== null && !stopped(act, hold)) {
      given.remove(tx, ctx, { ...went, ...act, hold });
      for (const table of given.under) takeRows(given, tx, table, went, act, hold);
      if (!waits) {
        // What an earlier file left waiting went with this one, and with the document all of them.
        const reached = marksHeld(given, (statement) => runIn(tx, statement)).filter(
          (one) =>
            one.went.document === document &&
            (went.went === "document" ||
              (one.went.went === "file" && Date.parse(one.went.until) <= Date.parse(went.until))),
        );
        const marks = reached.map((one): readonly [TableDeclaration, Row] =>
          one.went.went === "file" ? [gaveWay, { document, until: one.went.until }] : [gone, { document }],
        );
        for (const [table, key] of marks) {
          must(expunge(tx, table, key, act.ground, act.by, hold), "an expunging of a mark");
        }
        return;
      }
    }
    // A purge of the whole store leaves a mark of nothing.
    if (act === null && heldOf(given, tx, ctx, [went]).length === 0) {
      runIn(tx, sql`DELETE FROM ${gone} WHERE document = ${document}`);
      return;
    }
    const again = instantAt(given.clock.now() + AGAIN, "millisecond");
    runIn(
      tx,
      went.went === "file"
        ? sql`UPDATE ${gaveWay} SET again_at = ${again} WHERE document = ${document} AND until = ${went.until}`
        : sql`UPDATE ${gone} SET again_at = ${again} WHERE document = ${document}`,
    );
  });
}

// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function whenExpunged(given: OnceExpunged): ConsumerSpec {
  const marks = () => marksHeld(given, (statement) => rowsOf(read(given.store, statement)));
  return {
    name: given.name,
    phase: given.phase,
    wake: () => {
      const [first] = marks()
        .map(({ againAt }) => againAt)
        .sort();
      return first === undefined ? null : (first as Instant);
    },
    // A wake can't read the feed, which needs a call's context.
    due: () => "every_firing",
    run: async (ctx) => {
      readDeletions(given, ctx);
      keepActs(given, ctx);
      const now = instantAt(given.clock.now(), "millisecond");
      for (const mark of marks()) if (mark.againAt <= now) await remove(given, ctx, mark);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** The most expungings one read of the feed answers, and the most tombstones it takes from storage at a time. */
const FEED_MAX = 1000;

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const despiteHold = <P extends number>(
  store: PackageStore,
  owner: PackageName,
  tables: readonly TableDeclaration[],
  after: P | null,
  limit: number,
) => despiteHoldWithWords(store, owner, tables, [], after, limit);
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function despiteHoldWithWords<P extends number>(
  store: PackageStore,
  owner: PackageName,
  tables: readonly TableDeclaration[],
  words: readonly TableDeclaration[],
  after: P | null,
  limit: number,
): { readonly expunged: readonly DespiteHold<P>[]; readonly next: P | null } {
  const names = new Set<string>(tables.map(({ name }) => name));
  const wholly = new Set<string>(words.map(({ name }) => name));
  const most = Number.isInteger(limit) ? Math.min(limit, FEED_MAX) : 0;
  const expunged: DespiteHold<P>[] = [];
  for (let from: number = after ?? 0; expunged.length < most; ) {
    const page = tombstones(store, from, FEED_MAX);
    if (page.tombstones.length === 0) break;
    for (const [at, { owner: by, table, ground, hold, ...left }] of page.tombstones.entries()) {
      const isNamed = names.has(table) || (wholly.has(table) && hold.over.form === "whole");
      if (by !== owner || !isNamed || hold.stands === false || ground.ground === "confidential") continue;
      // The store gives the position after a page, so a tombstone's own is that after a page ending with it.
      const position = tombstones(store, from, at + 1).next as P;
      const answered = hold.stands === null ? "unknown" : "in_place";
      const over = hold.over.form === "bundle" ? hold.over.bundle : null;
      expunged.push({ position, over, ground: ground.ground, by: left.by, at: left.at, hold: answered });
      if (expunged.length === most) break;
    }
    from = page.next;
  }
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
