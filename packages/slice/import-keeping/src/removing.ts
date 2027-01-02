// Removing what may not be held: an edition whole, one document alone, or a publisher's words. What was expunged where it
// is filed goes from here in the same way. That it was done stays, by whom, when and on what ground.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  fileGoes,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import type { ImportId, WordsExpunged } from "../contract.ts";
import { queueCheck } from "./checks.ts";
import { type Edition, editionRead } from "./editions.ts";
import { mayDrop } from "./files.ts";
import { bearing, digestsOf, documentAt, formsOf, markGone, REMOVED, type Removed } from "./gone.ts";
import { DAY_MS } from "./limits.ts";
import { endHolding } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { keepUnsaid, saidKeys } from "./saying.ts";
import { type HeldState, runIn, setReached } from "./state.ts";
import {
  CHECKING,
  EDITION,
  FILE,
  FILED,
  FILING,
  GONE,
  GONE_EDITION,
  HELD,
  LISTED_REASON,
  MATERIAL,
  MOVE,
  MOVE_WORDS,
  OF_ONE,
  PROGRESS,
  SAYS,
  UNSAID,
  UNSAID_ENTRY,
} from "./tables.ts";
import { clearOf } from "./texts.ts";
import { json, textOrNull, written } from "./values.ts";

export type NotRemoved = GroundIncomplete | HoldInPlace | HoldUnknown;
/** One removing: on what ground, by whom, and what was answered of the hold over it. */
export type Act = {
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: HoldAnswer;
};
/** Why nothing goes, judged before anything is written; `null` where it may. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function refusedBy({ ground, hold }: Pick<Act, "ground" | "hold">): NotRemoved | null {
  const named =
    ground.ground === "court_order"
      ? [ground.order]
      : ground.ground === "lawful_demand"
        ? [ground.demandKind, ground.demand]
        : [];
  if (named.some((one) => one.trim() === "")) return "ground_incomplete";
  if (ground.ground !== "confidential" || hold.stands === false) return null;
  return hold.stands === null ? "hold_unknown" : "hold_in_place";
}
/** Removes rows, each leaving its tombstone, and answers whether there were any. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function gone(tx: Transaction, { ground, by, hold }: Act, table: TableDeclaration, key: Row): boolean {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok) return true;
  if (left.code === "nothing_to_expunge") return false;
  throw new TypeError(`import-keeping: an expunging was refused (${left.code})`);
}
/** Lets files go with the thing they were held for: its own, which are it and nothing else, and those it has beside
 *  others, as an edition its documents, or a document the container it came in. */
function letFilesGo(
  state: HeldState,
  tx: Transaction,
  of: string,
  { own, beside }: { readonly own: readonly string[]; readonly beside: readonly string[] },
): void {
  for (const [digests, isWhole] of [
    [own, true],
    [beside, false],
  ] as const) {
    for (const digest of new Set(digests)) fileGoes(tx, { digest: digest as Sha256Hex, of, isWhole });
    mayDrop(state, tx, digests);
  }
}
/** What stands in the place of words removed. */
const unsaid = ({ by, at, ground }: Act): WordsExpunged => ({ expungedBy: by, at, ground: ground.ground });

// ---- an edition whole ----

/** Removes an edition: its text, its files, its check, all it states, and what its text said had changed in it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export function dropEdition(state: HeldState, tx: Transaction, edition: Edition, act: Act): void {
  const { id, imported, number, manifest } = edition;
  const digests = state.rows(sql`SELECT sha FROM ${HELD} WHERE edition = ${id}`).map((row) => String(row.sha));
  const moves = state.rows(
    sql`SELECT n FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${number} AND verified_by = 'signed_text'`,
  );
  for (const { n } of moves) dropWords(tx, imported, Number(n), act);
  for (const table of OF_ONE) gone(tx, act, table, { edition: id });
  for (const table of [CHECKING, PROGRESS, FILING]) clearOf(tx, table, id);
  letFilesGo(state, tx, id, { own: [manifest], beside: digests });
  runIn(
    tx,
    sql`INSERT INTO ${GONE_EDITION} (edition, imported, number, by_actor, at, ground) VALUES (${id}, ${imported}, ${number}, ${act.by}, ${act.at}, ${act.ground.ground})`,
  );
}

// ---- a publisher's words ----

/** Removes what a move says, answering whether it said anything. */
function dropWords(tx: Transaction, imported: string, move: number, act: Act): boolean {
  if (!gone(tx, act, MOVE_WORDS, { move, imported })) return false;
  runIn(tx, sql`UPDATE ${MOVE} SET gone = ${written(unsaid(act))} WHERE n = ${move}`);
  return true;
}
/** Removes what the moves drawn from an entry say, and the reason the publisher's pages list for it; answers whether any
 *  of it was held. The entry is known from then on as one whose words are not kept. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function dropEntry(state: HeldState, tx: Transaction, imported: ImportId, entry: number, act: Act): boolean {
  const moves = state.rows(sql`SELECT n FROM ${MOVE} WHERE imported = ${imported} AND entry = ${entry} ORDER BY n`);
  const said = moves.map(({ n }) => dropWords(tx, imported, Number(n), act));
  const isListed = gone(tx, act, LISTED_REASON, { imported, entry });
  if (!isListed && !said.includes(true)) return false;
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${UNSAID_ENTRY} (imported, entry, by_actor, at, ground) VALUES (${imported}, ${entry}, ${act.by}, ${act.at}, ${act.ground.ground})`,
  );
  return true;
}
/** Removes what a publisher's page says of itself, answering whether anything of it was held. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function dropSaid(state: HeldState, tx: Transaction, imported: ImportId, act: Act): boolean {
  const row = state.row(sql`SELECT * FROM ${SAYS} WHERE imported = ${imported}`);
  const said = row === null ? [] : saidKeys(json(row.identity), json(row.stake));
  if (row === null || said.length === 0) return false;
  gone(tx, act, SAYS, { imported });
  for (const words of said)
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${UNSAID} (imported, words, by_actor, at, ground) VALUES (${imported}, ${words}, ${act.by}, ${act.at}, ${act.ground.ground})`,
    );
  // Last, since it tells of it.
  keepUnsaid(state, tx, imported, row, unsaid(act), act.by);
  return true;
}

// ---- one document ----

/** An edition that holds files of a document, with those files: its `own`, and the containers it came in with others. */
type Holding = {
  readonly edition: Edition;
  readonly paths: readonly string[];
  readonly own: readonly string[];
  readonly beside: readonly string[];
};
const isContainer = (path: string): boolean => readCaseFilePath(path)?.is === "container";
/** The editions that hold a file by one of a document's digests, whatever else came in it and wherever the case lists
 *  it. */
function holding(state: HeldState, digests: ReadonlySet<string>): readonly Holding[] {
  const which = JSON.stringify([...digests]);
  return state
    .rows(
      sql`SELECT * FROM ${EDITION} WHERE edition IN (SELECT edition FROM ${HELD} WHERE sha IN (SELECT value FROM json_each(${which})) UNION SELECT edition FROM ${MATERIAL} WHERE sha IN (SELECT value FROM json_each(${which}))) ORDER BY n`,
    )
    .flatMap((row) => {
      const edition = editionRead(row);
      const files = state
        .rows(sql`SELECT path, sha FROM ${HELD} WHERE edition = ${edition.id} ORDER BY path`)
        .map(({ path, sha }) => ({ path: String(path), sha: String(sha) }))
        .filter(({ path, sha }) => bearing(path, sha).some((one) => digests.has(one)));
      const shaOf = (isOwn: boolean) => files.filter((one) => isContainer(one.path) !== isOwn).map(({ sha }) => sha);
      return files.length === 0
        ? []
        : [{ edition, paths: files.map(({ path }) => path), own: shaOf(true), beside: shaOf(false) }];
    });
}
/** Removes a document, known by an id and by its digests, from every edition that holds a file of it and from whatever is
 *  being brought in; has each such edition checked again; and tells of each. Answers whether anything of it was held. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
function dropForms(
  state: HeldState,
  tx: Transaction,
  document: string,
  digests: ReadonlySet<string>,
  act: Act,
  isHere: boolean,
): boolean {
  const lost = holding(state, digests);
  const coming = endHolding(tx, digests);
  if (lost.length === 0 && coming.length === 0) return false;
  // What a file being brought in holds besides isn't known for certain.
  letFilesGo(state, tx, document, { own: [], beside: coming });
  const { by, at, ground } = act;
  markGone(state, tx, digests, { by, at, ground, isHere });
  const removed: Removed = { by: isHere ? by : null, at, ground: ground.ground };
  for (const { edition, paths, own: itsOwn, beside } of lost) {
    const { id } = edition;
    for (const path of paths) {
      gone(tx, act, HELD, { edition: id, path });
      runIn(tx, sql`UPDATE ${FILE} SET cause = ${REMOVED} WHERE edition = ${id} AND path = ${path}`);
    }
    // A document says so where its own file went, or, its file not being here, its text or what it came in.
    const own = paths.flatMap((path) => documentAt(path) ?? []).filter((one) => digests.has(one));
    runIn(
      tx,
      sql`UPDATE ${MATERIAL} SET removed = ${written(removed)} WHERE edition = ${id} AND (coalesce(path, sha) IN (SELECT value FROM json_each(${JSON.stringify(paths)})) OR sha IN (SELECT value FROM json_each(${JSON.stringify(own)})))`,
    );
    letFilesGo(state, tx, document, { own: itsOwn, beside });
    queueCheck(state, tx, id);
  }
  for (const { edition } of lost)
    state.tell(tx, {
      imported: edition.imported,
      by,
      happened: "document_gone",
      edition: edition.id,
      here: isHere,
      ground: ground.ground,
      answer: act.hold,
    });
  return true;
}
/** Removes from here a document or observation that an edition states, answering whether anything of it was held. What
 *  capture filed of it stays capture's. */
export function dropDocument(state: HeldState, tx: Transaction, edition: Edition, material: string, act: Act): boolean {
  const isStated = state.has(
    sql`SELECT 1 AS stated FROM ${MATERIAL} WHERE edition = ${edition.id} AND sha = ${material}`,
  );
  return isStated && dropForms(state, tx, material, formsOf(state, material), act, true);
}

// ---- what was expunged where it is filed ----

const FEED = "gone";
const goneThere = (state: HeldState, limit: number) =>
  documentsGone(state.given.withholding, state.reached(FEED) as CaptureFeedPosition | null, limit);
/** Reads on in withholding's feed of documents expunged. This package lives in another scope than the act that removed
 *  one, so it hears of it here, and answers from then on that the document is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function hearGone(state: HeldState, ctx: CallContext): boolean {
  const { gone: heard, next } = goneThere(state, 50);
  if (heard.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    for (const { document, ground, by, at } of heard) {
      const digests = digestsOf(state, document);
      if (digests.size === 0) continue;
      markGone(state, tx, digests, { by, at, ground, isHere: false });
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${GONE} (document, ground, by_actor, at, due) VALUES (${document}, ${written(ground)}, ${by}, ${at}, ${state.now()})`,
      );
    }
    setReached(tx, FEED, next);
  });
  return true;
}
/** Removes what is here of one document expunged where it was filed, on its ground and in its member's name: for good or
 *  into a locked copy, as the document went. Where that can't be told, as the holds can't be asked, it asks again a day
 *  later. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function forgetNext(state: HeldState, ctx: CallContext): Promise<boolean> {
  const row = state.row(sql`SELECT * FROM ${GONE} WHERE due <= ${state.now()} ORDER BY due LIMIT 1`);
  if (row === null) return false;
  const document = String(row.document) as Id<string>;
  const of = {
    ground: json<ExpungeGround>(row.ground),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
  };
  const asking = { over: { form: "whole" }, ground: of.ground.ground, follows: document } as const;
  const removed = await askHoldOf(state.given.store, asking, (hold) =>
    state.transact(ctx, (tx) => {
      const act = { ...of, hold };
      const refused = refusedBy(act);
      if (refused !== null) return refuse(refused);
      dropForms(state, tx, document, digestsOf(state, document), act, false);
      const there: Removed = { by: null, at: of.at, ground: of.ground.ground };
      runIn(
        tx,
        sql`UPDATE ${MATERIAL} SET document = NULL, removed = coalesce(removed, ${written(there)}) WHERE document = ${document}`,
      );
      runIn(tx, sql`DELETE FROM ${FILED} WHERE document = ${document}`);
      runIn(tx, sql`DELETE FROM ${GONE} WHERE document = ${document}`);
      return accept(true);
    }),
  );
  if (!removed.ok)
    state.write(ctx, (tx) =>
      runIn(tx, sql`UPDATE ${GONE} SET due = ${state.now() + DAY_MS} WHERE document = ${document}`),
    );
  return true;
}
/** When the next of these is looked at, in milliseconds since the epoch. */
export function forgetDue(state: HeldState): number | null {
  if (goneThere(state, 1).gone.length > 0) return state.now();
  const due = textOrNull(state.row(sql`SELECT min(due) AS due FROM ${GONE}`)?.due);
  return due === null ? null : Number(due);
}
