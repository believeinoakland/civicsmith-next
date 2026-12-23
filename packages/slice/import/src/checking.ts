// The consumer that checks editions: the open checker recreates each finding from the files held, pausing between its
// steps and going on in a later run where it stood; and what it answered is written in one commit, with all that
// follows of it.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CaseCheck,
  type CheckProgress,
  checkCaseFile,
  type KeysTaken,
  openCaseFile,
} from "@civicsmith/tool-case-checker";
import type { CheckItem, CheckList, EditionShown, NotCome, PublisherShown } from "../contract.ts";
import { settleAcceptances } from "./acceptances.ts";
import { checkedOf, type Edition, editionOf, importedOf } from "./editions.ts";
import { FilesDown, Trouble } from "./files.ts";
import { settleFiling } from "./filing.ts";
import { findingsHeld, markOf, marksOf } from "./findings.ts";
import { type Beneath, gapsHeld, gapsOf } from "./gaps.ts";
import { type KeysRead, keysOf, rekey, shownBy, uncompared } from "./keys.ts";
import { DAY_MS, IMPORT_LIMITS, MINUTE_MS, RETRY_MS, RUN_MS } from "./limits.ts";
import { tellingOf } from "./moves.ts";
import { originalsOf, partsOf } from "./opening.ts";
import { type ImportState, runIn } from "./state.ts";
import { BRINGING, CHECK_ITEM, CHECKED, CHECKING, EDITION, FILE, FINDING_CHECKED, FINDING_GAP, GAP } from "./tables.ts";
import { keepDone, moved, tell } from "./telling.ts";
import { clearOf, keepPieces, keepProgress, progressOf } from "./texts.ts";
import { json, written } from "./values.ts";

/** The most steps of a check one run makes: the platform's clock stands still while a step awaits nothing. */
const STEPS_MOST = 200;
export const CHECK_LISTS: readonly CheckList[] = ["signatures", "differs", "missing", "otherCopies", "restsOn"];

/** The next edition to check: of those due, the one that has waited longest. One never checked is due though nothing
 *  under way says so, as in a team's copy put back. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function dueNext(state: ImportState): { readonly edition: string; readonly due: number } | null {
  const row = state.row(
    sql`SELECT edition, due, since FROM ${CHECKING} UNION ALL SELECT edition, 0, 0 FROM ${EDITION} WHERE edition NOT IN (SELECT edition FROM ${CHECKED}) AND edition NOT IN (SELECT edition FROM ${CHECKING}) ORDER BY due, since LIMIT 1`,
  );
  return row === null ? null : { edition: String(row.edition), due: Number(row.due) };
}
export function checkDue(state: ImportState): Instant | null {
  const next = dueNext(state);
  return next === null ? null : instantAt(Math.max(next.due, 0), "millisecond");
}

export async function checkOn(state: ImportState, ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let isAny = false;
  while (state.now() < until) {
    const next = dueNext(state);
    if (next === null || next.due > state.now()) break;
    const taken = await state.claimed(`check:${next.edition}`, () => checkOne(state, ctx, next.edition, until));
    if (taken !== null)
      state.write(ctx, (tx) =>
        runIn(tx, sql`UPDATE ${CHECKING} SET due = ${taken.heldUntil} WHERE edition = ${next.edition}`),
      );
    isAny = true;
  }
  return { endedRows: isAny };
}

const checkingRow = (state: ImportState, edition: string): Row | null =>
  state.row(sql`SELECT * FROM ${CHECKING} WHERE edition = ${edition}`);

async function checkOne(state: ImportState, ctx: CallContext, id: string, until: number): Promise<void> {
  const edition = editionOf(state, id);
  if (edition === null) {
    state.write(ctx, (tx) => clearOf(tx, CHECKING, id));
    return;
  }
  if (checkingRow(state, id) === null)
    state.write(ctx, (tx) =>
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${CHECKING} (edition, since, asked, tries, due) VALUES (${id}, ${state.now()}, 1, 0, ${state.now()})`,
      ),
    );
  const row = checkingRow(state, id) as Row;
  const asked = Number(row.asked);
  /** Writes where the check still is of what stood when it began. */
  const settle = (work: (tx: Transaction) => void) =>
    state.write(ctx, (tx) => {
      if (Number(checkingRow(state, id)?.asked) === asked && editionOf(state, id) !== null) work(tx);
    });
  const later = (milliseconds: number) =>
    settle((tx) =>
      runIn(
        tx,
        sql`UPDATE ${CHECKING} SET tries = tries + 1, due = ${state.now() + milliseconds} WHERE edition = ${id}`,
      ),
    );
  try {
    const came = await runCheck(state, edition, until);
    if (came === "lost") return later(DAY_MS);
    if (came.state === "paused")
      return settle((tx) => {
        keepProgress(tx, id, came.progress);
        // What pauses goes behind what has waited as long.
        runIn(tx, sql`UPDATE ${CHECKING} SET due = ${state.now()}, since = ${state.now()} WHERE edition = ${id}`);
      });
    settle((tx) => keepCheck(state, tx, ctx, edition, came.check, came.keys));
  } catch (error) {
    if (!(error instanceof FilesDown)) throw error;
    later(Math.min(RETRY_MS * 2 ** Math.min(Number(row.tries), 6), 60 * MINUTE_MS));
  }
}

type Came =
  | { readonly state: "checked"; readonly check: CaseCheck; readonly keys: KeysRead | null }
  | { readonly state: "paused"; readonly progress: CheckProgress };
/** Runs the checker over an edition's files until its time is up; `lost` where what opens the case is gone. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
async function runCheck(state: ImportState, edition: Edition, until: number): Promise<Came | "lost"> {
  const trouble = new Trouble();
  const parts = await partsOf(state, edition, trouble);
  if (parts === null) return "lost";
  const opened = await openCaseFile(parts, originalsOf(state, edition.id, trouble));
  trouble.check();
  if (!opened.ok) return "lost";
  const read = keysOf(state, edition.imported);
  const team = importedOf(state, edition.imported)?.team ?? "";
  const publishedKeys = uncompared(read, team) === null && read !== null ? keysTaken(read, edition) : null;
  let steps = 0;
  const pause = (): boolean => {
    steps += 1;
    return steps > 1 && (steps > STEPS_MOST || state.now() >= until);
  };
  const options = { publishedKeys, heldBytes: IMPORT_LIMITS.heldBytes, pause };
  const resume = progressOf(state, edition.id) as CheckProgress | null;
  let done = await checkCaseFile(opened.value, { ...options, resume });
  if (!done.ok) done = await checkCaseFile(opened.value, { ...options, resume: null });
  trouble.check();
  if (!done.ok) throw new TypeError("import: a check begun anew was refused");
  return done.value.state === "paused" ? done.value : { ...done.value, keys: read };
}
/** The publisher's keys as the checker takes them. One whose revocation can't be told is given as not revoked, and is
 *  listed as untold beside the check. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
const keysTaken = (read: KeysRead, edition: Edition): KeysTaken => ({
  keys: read.keys.map(({ key, revoked }) => ({ key, revoked: revoked === true })),
  afterPublication: Date.parse(read.readAt) >= Date.parse(edition.knownAt),
});

/** Writes what a check came to in place of the one before, and what follows of it. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function keepCheck(
  state: ImportState,
  tx: Transaction,
  ctx: CallContext,
  edition: Edition,
  check: CaseCheck,
  read: KeysRead | null,
): void {
  const { id } = edition;
  const team = importedOf(state, edition.imported)?.team ?? "";
  const shown = shownIn(check, edition, read, team);
  const findings = findingsHeld(state, id);
  const before = checkedOf(state, id);
  const lacked = new Map(findings.map(({ finding }) => [finding, stood(state, id, finding)]));

  const causes = new Map(
    state
      .rows(sql`SELECT path, cause FROM ${FILE} WHERE edition = ${id} AND cause IS NOT NULL`)
      .map((row) => [String(row.path), json<NotCome>(row.cause)]),
  );
  const causeOf = (path: string): NotCome => causes.get(path) ?? { why: "not_sent" };
  const facts = new Map<string, Beneath>(findings.map((one) => [one.key, one]));
  const { gaps, of } = gapsOf(check, shown, facts, causeOf);
  const at = state.instant();
  const sinceOf = new Map(
    state
      .rows(
        sql`SELECT f.finding, g.gap, f.since FROM ${FINDING_GAP} f JOIN ${GAP} g ON g.edition = f.edition AND g.n = f.n WHERE f.edition = ${id}`,
      )
      .map((row) => [`${row.finding} ${row.gap}`, String(row.since)]),
  );

  for (const table of [CHECK_ITEM, FINDING_CHECKED, GAP, FINDING_GAP]) clearOf(tx, table, id);
  for (const list of CHECK_LISTS)
    for (const [n, is] of check[list].entries()) {
      const item = (
        list === "missing"
          ? { list, is, cause: "path" in is && "code" in is && is.code === "file_missing" ? causeOf(is.path) : null }
          : { list, is }
      ) as CheckItem;
      runIn(
        tx,
        sql`INSERT INTO ${CHECK_ITEM} (edition, list, n, item) VALUES (${id}, ${list}, ${n + 1}, ${written(item)})`,
      );
    }
  const places = new Map(gaps.map(({ gap }, n) => [gap, n + 1]));
  for (const { gap, is } of gaps)
    runIn(
      tx,
      sql`INSERT INTO ${GAP} (edition, n, gap, said) VALUES (${id}, ${places.get(gap) ?? 0}, ${gap}, ${written(is)})`,
    );
  for (const one of check.findings) {
    const finding = String(one.inquiry);
    runIn(tx, sql`INSERT INTO ${FINDING_CHECKED} (edition, finding, result) VALUES (${id}, ${finding}, ${one.result})`);
    keepPieces(tx, id, `finding:${finding}`, written(one));
    for (const gap of of.get(one.finding) ?? [])
      runIn(
        tx,
        sql`INSERT INTO ${FINDING_GAP} (edition, finding, n, since) VALUES (${id}, ${finding}, ${places.get(gap) ?? 0}, ${sinceOf.get(`${finding} ${gap}`) ?? at})`,
      );
  }
  for (const [n, one] of check.calculations.entries()) keepPieces(tx, id, `check:${n + 1}`, written(one));
  const keys: NonNullable<EditionShown["check"]>["keys"] = keysSaid(read, team);
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${CHECKED} (edition, run, at, checker, not_judged, keys, shown) VALUES (${id}, ${(before?.run ?? 0) + 1}, ${at}, ${written(check.checker)}, ${written(check.notJudged)}, ${written(keys)}, ${shown})`,
  );
  moved(tx, id);
  const { imported, number } = edition;
  keepDone(tx, { imported, edition: id, number }, { did: "checked", by: null, at, said: marksOf(state, id) });
  if (before !== null) {
    const isOther = (finding: string) => lacked.get(finding as never) !== stood(state, id, finding);
    const others = findings.map(({ finding }) => finding).filter(isOther);
    if (before.shown !== shown) tell(state, tx, tellingOf(edition), "result_moved", null);
    else if (others.length > 0) tell(state, tx, tellingOf(edition), "result_moved", others);
  }
  settleAcceptances(state, tx, edition);
  settleFiling(state, tx, id, shown === "shown");
  rekey(state, tx, edition.imported, team);
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET state = 'done', touched = ${state.now()} WHERE edition = ${id} AND state = 'checking'`,
  );
  keepProgress(tx, id, null);
  clearOf(tx, CHECKING, id);
}
/** What a finding came to and lacks, as one text, so that two checks of it can be told apart. */
const stood = (state: ImportState, edition: string, finding: string): string =>
  written([markOf(state, edition, finding), gapsHeld(state, edition, finding).map(({ gap }) => gap)]);

/** Whether the edition is shown to be the named team's: by the checker's own word on the signature of its text. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
function shownIn(check: CaseCheck, edition: Edition, read: KeysRead | null, team: string): PublisherShown {
  const signature = check.signatures.find(({ over }) => over.signs === "case_document");
  return shownBy(signature?.state === "holds" ? edition.signer : null, read, team);
}
function keysSaid(read: KeysRead | null, team: string): NonNullable<EditionShown["check"]>["keys"] {
  const none = uncompared(read, team);
  if (none !== null || read === null) return { none: none ?? "publisher_unread" };
  const { readAt, address, givenBy, keys } = read;
  return {
    readAt,
    address,
    givenBy,
    revocationUntold: keys.filter(({ revoked }) => revoked === null).map(({ key }) => key),
  };
}
