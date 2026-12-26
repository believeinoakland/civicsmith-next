// What a package does once a document it read something from is expunged. Its rows lie in another scope than the
// document, so they can't go in the transaction that removes it: the record's own feed of cascades tells of the
// deletion, on the one scheduler alarm, which every removal leaves at hand. What the package tells of it is told at
// once, whatever stands in the way of the rows, and then the rows go by an expunging of their own, on the ground and by
// the member that the record's history of the document states.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, type CascadePosition, cascadesSetOff, purgedBundle } from "@civicsmith/kernel-record";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import {
  askHold,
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
import type { DespiteHold, ExpungedDocument, ExpungedTables, OnceExpunged } from "../contract.ts";
import { accept } from "./outcome.ts";

/** How many cascades one read of the feed takes. */
const PAGE = 500;

/** How long after a hold kept a document's rows removing them is tried again. */
const AGAIN = 86_400_000;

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
    ...statements: readonly Migration["statements"][]
  ): TableDeclaration =>
    must(
      declareTable({
        ...{ name, mode: "mutable", key: [], purge, exportClass, bundleColumn },
        migrations: statements.map((one, at) => ({ step: at + 1, statements: one })),
      }),
      `the table ${name}`,
    );
  return Object.freeze({
    read: table("deletions_read", "never", "clear", null, (t) => [
      sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, position INTEGER NOT NULL)`,
    ]),
    // A purge of the document takes what the record tells of its expunging, and not what was read out of it elsewhere.
    gone: table(
      "gone_document",
      "exported",
      "exempt",
      "document",
      (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, again_at TEXT NOT NULL)`],
      (t) => [sql`ALTER TABLE ${t} ADD COLUMN ground TEXT`, sql`ALTER TABLE ${t} ADD COLUMN expunged_by TEXT`],
    ),
  });
}

/** Reads the feed on from where it was read to, and marks each document deleted since of which the package holds
 *  anything, telling first what that takes, a page of the feed a transaction. What a purge since takes is told as any
 *  purge's is. */
// canon:tnxf4b — The removal of cited material is never silent
function readDeletions(given: OnceExpunged, ctx: CallContext): void {
  const { read: position, gone } = given.tables;
  for (;;) {
    const [row] = rowsOf(read(given.store, sql`SELECT position FROM ${position}`));
    const after = row === undefined ? null : (Number(row.position) as CascadePosition);
    const { cascades, next } = must(
      cascadesSetOff(given.record, ctx, "corpus", after, PAGE),
      "the corpus's feed of cascades",
    );
    if (cascades.length === 0 || next === null) return;
    const deleted = cascades.filter(({ event }) => event.cause === "gated_deletion").map(({ event }) => event.source);
    must(
      transact(given.store, { producedBy: given.producedBy, actor: ctx.caller }, (tx) => {
        const marked = new Set(runIn(tx, sql`SELECT document FROM ${gone}`).map(({ document }) => String(document)));
        const asked = [...new Set(deleted)].filter((document) => !marked.has(document));
        const documents = asked.length === 0 ? [] : given.held(tx, ctx, asked);
        const told = documents.filter((document) => !purgedBundle(given.record, document));
        if (told.length > 0) given.marks?.(tx, ctx, told);
        const now = instantAt(given.clock.now(), "millisecond");
        for (const document of documents)
          runIn(tx, sql`INSERT INTO ${gone} (document, again_at) VALUES (${document}, ${now}) ON CONFLICT DO NOTHING`);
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

/** The ground and the member of a document's expunging. */
type Act = Pick<ExpungedDocument, "ground" | "by">;

/** The act by which a document was expunged, as the record's history of it states: the whole of its history went last, so
 *  that is the newest thing told of it. `null` while the record doesn't tell it, or once a purge took the history. */
function actOf(given: OnceExpunged, ctx: CallContext, document: Id<string>): Act | null {
  const history = bundleHistory(given.record, ctx, document, 0, 50);
  const act = history.ok ? history.value.expunged.find(({ version }) => version === null) : undefined;
  return act === undefined ? null : { ground: act.ground, by: act.by };
}

/** Keeps with each mark by which act its document was expunged, as soon as the record tells it, so that a purge of the
 *  document later doesn't take that. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function keepActs(given: OnceExpunged, ctx: CallContext): void {
  const { gone } = given.tables;
  const acts = rowsOf(read(given.store, sql`SELECT document FROM ${gone} WHERE ground IS NULL`)).flatMap((row) => {
    const document = String(row.document) as Id<string>;
    const act = actOf(given, ctx, document);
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

/** Removes what the package holds of one document expunged: first what goes by another hold than the document's, each by
 *  its own, then the document's rows and the mark. What a hold stops leaves the mark, to be tried again a day later, as
 *  where the record doesn't tell the ground yet; whatever no hold stops goes all the same. No hold can be asked of a
 *  document that is purged, so it goes by the hold's answer for the whole store. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function remove(given: OnceExpunged, ctx: CallContext, marked: Row): Promise<void> {
  const { gone } = given.tables;
  const document = String(marked.document) as Id<string>;
  const act: Act | null =
    marked.ground === null
      ? null
      : { ground: JSON.parse(String(marked.ground)) as ExpungeGround, by: String(marked.expunged_by) as Act["by"] };
  const over = <T>(asked: WholeStore | OneBundle, work: (tx: Transaction, hold: HoldAnswer) => T): Promise<T> =>
    askHold(given.store, asked, (hold) =>
      must(
        transact(given.store, { producedBy: given.producedBy, actor: ctx.caller }, (tx) => accept(work(tx, hold))),
        "the removal of what is held of an expunged document",
      ),
    );
  const stopped = ({ ground }: Act, hold: HoldAnswer): boolean =>
    ground.ground === "confidential" && hold.stands !== false;
  let waits = act === null;
  if (act !== null)
    for (const one of given.elsewhere?.(document) ?? []) {
      const went = await over(one.over, (tx, hold) => {
        if (stopped(act, hold)) return false;
        one.remove(tx, ctx, { document, ...act, hold });
        return true;
      });
      waits ||= !went;
    }
  const own = purgedBundle(given.record, document)
    ? ({ form: "whole" } as const)
    : ({ form: "bundle", bundle: document } as const);
  await over(own, (tx, hold) => {
    if (act !== null && !stopped(act, hold)) {
      given.remove(tx, ctx, { document, ...act, hold });
      for (const table of waits ? given.under : [...given.under, gone]) {
        if (table.bundleColumn === null) throw new TypeError(`passages: ${table.name} names no document of a row`);
        const went = expunge(tx, table, { [table.bundleColumn]: document }, act.ground, act.by, hold);
        if (!went.ok && went.code !== "nothing_to_expunge") must(went, "an expunging of a document's rows");
      }
      if (!waits) return;
    }
    // A purge of the whole store leaves a mark of nothing.
    if (act === null && given.held(tx, ctx, [document]).length === 0) {
      runIn(tx, sql`DELETE FROM ${gone} WHERE document = ${document}`);
      return;
    }
    const again = instantAt(given.clock.now() + AGAIN, "millisecond");
    runIn(tx, sql`UPDATE ${gone} SET again_at = ${again} WHERE document = ${document}`);
  });
}

// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function whenExpunged(given: OnceExpunged): ConsumerSpec {
  const { gone } = given.tables;
  return {
    name: given.name,
    phase: given.phase,
    wake: () => {
      const [row] = rowsOf(read(given.store, sql`SELECT min(again_at) AS at FROM ${gone}`));
      return row === undefined || row.at === null ? null : (String(row.at) as Instant);
    },
    // A wake can't read the feed, which needs a call's context.
    due: () => "every_firing",
    run: async (ctx) => {
      readDeletions(given, ctx);
      keepActs(given, ctx);
      const now = instantAt(given.clock.now(), "millisecond");
      const due = rowsOf(
        read(
          given.store,
          sql`SELECT document, ground, expunged_by FROM ${gone} WHERE again_at <= ${now} ORDER BY document`,
        ),
      );
      for (const marked of due) await remove(given, ctx, marked);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** The most expungings one read of the feed answers, and the most tombstones it takes from storage at a time. */
const FEED_MAX = 1000;

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function despiteHold<P extends number>(
  store: PackageStore,
  owner: PackageName,
  tables: readonly TableDeclaration[],
  after: P | null,
  limit: number,
): { readonly expunged: readonly DespiteHold<P>[]; readonly next: P | null } {
  const names = new Set<string>(tables.map(({ name }) => name));
  const most = Number.isInteger(limit) ? Math.min(limit, FEED_MAX) : 0;
  const expunged: DespiteHold<P>[] = [];
  for (let from: number = after ?? 0; expunged.length < most; ) {
    const page = tombstones(store, from, FEED_MAX);
    if (page.tombstones.length === 0) break;
    for (const [at, { owner: by, table, ground, hold, ...left }] of page.tombstones.entries()) {
      if (by !== owner || !names.has(table) || hold.stands === false || ground.ground === "confidential") continue;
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
