// The consumer that files a case's documents with capture, one after another, as they came in that case; that removes
// from here what was expunged there; and that removes the files nothing names any longer.

import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { admitImported } from "@civicsmith/intake-gathering";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ImportedEdition } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type Edition,
  editionAsked,
  editionOf,
  editionRead,
  importedOf,
  isChecking,
  refOf,
  shownOf,
} from "./editions.ts";
import { dropDue, dropOne, FilesDown, mayDrop, storedFile, streamed } from "./files.ts";
import { doneOn } from "./flags.ts";
import { bearing, digestsOf, keepFiled, markGone } from "./gone.ts";
import { drawn } from "./ids.ts";
import { queueCheck, REMOVED } from "./keeping.ts";
import { DAY_MS, RETRY_MS, RUN_MS, RUN_PIECES } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { actRefused, type ImportState, runIn, setReached } from "./state.ts";
import { COMING, EDITION, FILE, FILED, FILING, GONE, GONE_FILE, HELD, MATERIAL } from "./tables.ts";
import { keepDone, keepUnderHold, moved } from "./telling.ts";
import { keepWords } from "./texts.ts";
import { json, textOrNull, wordsOf, written } from "./values.ts";

// ---- filing ----

/** A document of an edition that is to be filed: its file came whole, and none was filed of it. */
type ToFile = { readonly edition: Edition; readonly row: Row; readonly due: number };
/** The document of an edition to file next, `null` where none is left. One that was expunged is not filed again. */
const toFile = (state: ImportState, edition: string): Row | null =>
  state.row(
    sql`SELECT m.*, h.sha AS held, h.bytes, h.got, h.bringing, h.by_actor, coalesce(t.due, 0) AS due, coalesce(t.tries, 0) AS tries
      FROM ${MATERIAL} m
      JOIN ${HELD} h ON h.edition = m.edition AND (h.path = m.path OR (m.path IS NULL AND h.listed = 0 AND h.sha = m.sha))
      LEFT JOIN ${FILE} f ON f.edition = m.edition AND f.path = m.path
      LEFT JOIN ${FILING} t ON t.edition = m.edition AND t.n = m.n
      WHERE m.edition = ${edition} AND m.document IS NULL AND (f.sha IS NULL OR f.sha = h.sha) AND t.cause IS NULL
        AND NOT EXISTS (SELECT 1 FROM ${GONE_FILE} g WHERE g.sha IN (m.sha, h.sha))
      ORDER BY due, m.n LIMIT 1`,
  );
/** The next document to file, of the editions whose filing is under way and whose member is still here. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
function nextToFile(state: ImportState): ToFile | null {
  const editions = state.rows(sql`SELECT * FROM ${EDITION} WHERE filing = 'waits' ORDER BY n`).map(editionRead);
  let first: ToFile | null = null;
  for (const edition of editions) {
    if (!state.given.activeMember(edition.filedBy)) continue;
    const row = toFile(state, edition.id);
    if (row === null) return { edition, row: {}, due: 0 };
    const due = Number(row.due);
    if (first === null || due < first.due) first = { edition, row, due };
    if (due <= state.now()) break;
  }
  return first;
}
/** Says, once an edition is checked, whether what is left of its documents is filed by itself: only while it is shown
 *  to be its team's, or where a member's own act has them filed. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
export function settleFiling(state: ImportState, tx: Transaction, id: string, isShown: boolean): void {
  const edition = editionOf(state, id);
  if (edition === null) return;
  const isFiled = isShown || edition.isFiledByAct;
  if (!isFiled && toFile(state, id) === null) return;
  const filing = isFiled ? "waits" : "held_back";
  runIn(tx, sql`UPDATE ${EDITION} SET filing = ${filing} WHERE edition = ${id}`);
}

/** Files one document, or marks the edition as filed where none is left. */
async function fileNext(state: ImportState, ctx: CallContext): Promise<boolean> {
  const next = nextToFile(state);
  if (next === null || next.due > state.now()) return false;
  const { edition, row } = next;
  if (row.n === undefined) {
    state.write(ctx, (tx) =>
      runIn(tx, sql`UPDATE ${EDITION} SET filing = 'done' WHERE edition = ${edition.id} AND filing = 'waits'`),
    );
    return true;
  }
  const taken = await state.claimed(`file:${edition.id}:${row.n}`, () => fileOne(state, ctx, edition, row));
  if (taken !== null)
    state.write(ctx, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${FILING} (edition, n, tries, due) VALUES (${edition.id}, ${row.n ?? null}, 0, ${taken.heldUntil}) ON CONFLICT (edition, n) DO UPDATE SET due = excluded.due`,
      ),
    );
  return true;
}
async function fileOne(state: ImportState, ctx: CallContext, edition: Edition, row: Row): Promise<void> {
  const imported = importedOf(state, edition.imported);
  const [n, bytes] = [Number(row.n), Number(row.bytes)];
  const again = (cause: C.NotCome | null, wait: number): void =>
    state.write(ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${FILING} (edition, n, tries, due, cause) VALUES (${edition.id}, ${n}, 1, ${state.now() + wait}, ${cause === null ? null : written(cause)}) ON CONFLICT (edition, n) DO UPDATE SET tries = tries + 1, due = excluded.due, cause = excluded.cause`,
      );
    });
  const got = textOrNull(row.got);
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  const observed: ImportedEdition = {
    route: "imported",
    locator: { locator: "address", address: got ?? edition.address },
    fetch:
      got === null
        ? null
        : {
            retrievedFrom: got,
            onBehalfOf: String(row.by_actor) as Actor,
            directedBy: { directed: "act", kind: "import", act: String(row.bringing) as Id<string> },
            signedInAs: null,
          },
    publisher: imported?.team ?? "",
    publisherShown: shownOf(state, edition.id) === "shown",
    edition: edition.document,
  };
  const file = streamed(storedFile(state, String(row.held) as Sha256Hex), bytes);
  let filed: Awaited<ReturnType<typeof admitImported>>;
  try {
    const letter = textOrNull<"A" | "B" | "C">(row.letter);
    filed = await admitImported(
      state.given.gathering,
      ctx,
      observed,
      file,
      textOrNull(row.title),
      null,
      letter,
      edition.filedBy,
    );
  } catch (error) {
    if (!(error instanceof FilesDown)) throw error;
    return again(null, RETRY_MS);
  }
  if (filed.ok) {
    const { document } = filed.value;
    state.write(ctx, (tx) => {
      // Gone from here meanwhile, the document stays capture's own, and is told of by the expunging that removed it.
      runIn(tx, sql`UPDATE ${MATERIAL} SET document = ${document} WHERE edition = ${edition.id} AND n = ${n}`);
      keepFiled(tx, document, edition.id, n);
      runIn(tx, sql`DELETE FROM ${FILING} WHERE edition = ${edition.id} AND n = ${n}`);
    });
    return;
  }
  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  if (filed.code.startsWith("over_limit_")) again({ why: "file_over_limit" }, DAY_MS);
  else again(null, filed.code === "files_unavailable" ? RETRY_MS : DAY_MS);
}

/** Has the documents of an edition filed that is not shown to be its named team's, or whose filing stopped with the
 *  member it was done for. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export async function fileRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly at: C.ImportedAsked; readonly reason: string },
): Answer<
  { readonly at: C.ImportedRef },
  "not_a_session" | "capability_missing" | C.EditionRefused | C.NotYetChecked | C.FiledAlready | C.TextMalformed
> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof fileRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const asked = editionAsked(state, args.at);
    if (!asked.ok) return asked;
    const edition = asked.value;
    const reason = wordsOf(args.reason);
    if (reason === null) return refuse("text_malformed");
    if (isChecking(state, edition.id)) return refuse("not_yet_checked");
    const hasStopped = edition.filing === "waits" && !state.given.activeMember(edition.filedBy);
    if (edition.filing !== "held_back" && !hasStopped) return refuse("filed_already");
    const act = drawn(state.given.randomness);
    runIn(
      tx,
      sql`UPDATE ${EDITION} SET filing = 'waits', filed_by = ${ctx.caller}, filed_act = 1 WHERE edition = ${edition.id}`,
    );
    keepWords(tx, edition.id, act, "reason", reason);
    keepDone(tx, doneOn(edition), { did: "documents_filed", by: ctx.caller, at: state.instant(), act });
    return accept({ at: refOf(edition) });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

// ---- what was expunged where it is filed ----

const goneAfter = (state: ImportState, limit: number) =>
  documentsGone(state.given.withholding, state.reached("gone") as CaptureFeedPosition | null, limit);
/** Reads on in withholding's feed of documents expunged. This package lives in another scope than the act that removed
 *  one, so it hears of it here, and answers meanwhile that the document is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function hearGone(state: ImportState, ctx: CallContext): boolean {
  const { gone, next } = goneAfter(state, 50);
  if (gone.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    for (const { document, ground, by, at } of gone) {
      const digests = digestsOf(state, document);
      if (digests.size === 0) continue;
      markGone(tx, digests, { by, at, ground });
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${GONE} (document, ground, by_actor, due) VALUES (${document}, ${written(ground)}, ${by}, ${state.now()})`,
      );
    }
    setReached(tx, "gone", next);
  });
  return true;
}
/** Removes the file and the text of one expunged document from every edition that holds them, whether or not it had
 *  filed them, and from whatever is being brought in, on its ground and in its member's name; or, where a litigation
 *  hold placed since stops that, asks again a day later. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function forgetOne(state: ImportState, ctx: CallContext): Promise<boolean> {
  const row = state.row(sql`SELECT * FROM ${GONE} WHERE due <= ${state.now()} ORDER BY due LIMIT 1`);
  if (row === null) return false;
  const document = String(row.document);
  const ground = json<ExpungeGround>(row.ground);
  const by = String(row.by_actor) as Actor;
  const removed = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx) => {
      const digests = digestsOf(state, document);
      for (const id of holding(state, document, digests)) {
        const edition = editionOf(state, id);
        if (edition === null) continue;
        const files = filesOf(state, id, document, digests);
        for (const { path, sha } of files) {
          const gone = expunge(tx, HELD, { edition: id, path }, ground, by, hold);
          if (!gone.ok && gone.code !== "nothing_to_expunge") return gone;
          mayDrop(state, tx, [sha]);
          runIn(tx, sql`UPDATE ${FILE} SET cause = ${REMOVED} WHERE edition = ${id} AND path = ${path}`);
          runIn(tx, sql`UPDATE ${MATERIAL} SET removed = 1 WHERE edition = ${id} AND path IS NULL AND sha = ${path}`);
        }
        const unfiled = runIn(
          tx,
          sql`UPDATE ${MATERIAL} SET document = NULL WHERE edition = ${id} AND document = ${document} RETURNING n`,
        );
        if (files.length > 0)
          keepUnderHold(state, tx, hold, {
            imported: edition.imported,
            number: edition.number,
            ground: ground.ground,
            by,
          });
        if (files.length + unfiled.length === 0) continue;
        moved(tx, id);
        queueCheck(state, tx, id, null);
      }
      for (const coming of state.rows(sql`SELECT bringing, n, path, sha, held FROM ${COMING}`)) {
        if (!bearing(String(coming.path), String(coming.sha)).some((sha) => digests.has(sha))) continue;
        if (coming.held !== null) mayDrop(state, tx, [String(coming.held)]);
        runIn(
          tx,
          sql`UPDATE ${COMING} SET held = NULL, cause = ${REMOVED} WHERE bringing = ${coming.bringing ?? null} AND n = ${coming.n ?? null}`,
        );
      }
      runIn(tx, sql`DELETE FROM ${FILED} WHERE document = ${document}`);
      runIn(tx, sql`DELETE FROM ${GONE} WHERE document = ${document}`);
      return accept(true);
    }),
  );
  if (removed.ok) return true;
  const later = state.now() + DAY_MS;
  state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${GONE} SET due = ${later} WHERE document = ${document}`));
  return true;
}
/** The editions that filed a document, or hold a file by one of its digests. */
function holding(state: ImportState, document: string, digests: ReadonlySet<string>): ReadonlySet<string> {
  const named = [sql`SELECT edition FROM ${MATERIAL} WHERE document = ${document}`];
  for (const sha of digests)
    named.push(
      sql`SELECT edition FROM ${HELD} WHERE sha = ${sha} UNION SELECT edition FROM ${MATERIAL} WHERE sha = ${sha}`,
    );
  return new Set(named.flatMap((one) => state.rows(one)).map((row) => String(row.edition)));
}
/** The files an edition holds of a document or its text, but for those it keeps as another document that stands. */
function filesOf(state: ImportState, edition: string, document: string, digests: ReadonlySet<string>) {
  const others = new Set(
    state
      .rows(sql`SELECT sha FROM ${MATERIAL} WHERE edition = ${edition} AND document <> ${document}`)
      .map((row) => String(row.sha)),
  );
  return state
    .rows(sql`SELECT path, sha FROM ${HELD} WHERE edition = ${edition}`)
    .map((row) => ({ path: String(row.path), sha: String(row.sha) }))
    .filter(({ path, sha }) => {
      const known = bearing(path, sha);
      return known.some((one) => digests.has(one)) && !known.some((one) => others.has(one));
    });
}

// ---- the consumer ----

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function fileOn(state: ImportState, ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let pieces = 0;
  for (let isMore = true; isMore && pieces < RUN_PIECES && state.now() < until; ) {
    isMore = false;
    for (const work of [
      async () => hearGone(state, ctx),
      () => forgetOne(state, ctx),
      () => dropOne(state),
      () => fileNext(state, ctx),
    ]) {
      if (!(await work())) continue;
      isMore = true;
      pieces += 1;
    }
  }
  return { endedRows: pieces > 0 };
}
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function fileDue(state: ImportState): Instant | null {
  if (goneAfter(state, 1).gone.length > 0) return state.instant();
  const gone = state.row(sql`SELECT min(due) AS due FROM ${GONE}`)?.due;
  const dues = [nextToFile(state)?.due, gone == null ? null : Number(gone), dropDue(state)].filter(
    (due): due is number => due != null,
  );
  return dues.length === 0 ? null : instantAt(Math.max(Math.min(...dues), 0), "millisecond");
}
