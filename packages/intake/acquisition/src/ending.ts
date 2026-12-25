// The end of a reading: the reader of its kind over the text that will be the one read, and then one commit that ends
// the text, lands what was found in it, states its digest, gives the log its looks and takes the row of work away.
import type { FormatKey } from "@civicsmith/found-formats";
import type { FinishedReading } from "@civicsmith/found-reading";
import { type ContentHash, stateContentHash } from "@civicsmith/intake-capture";
import { judgeKind, landKind, readAsKind } from "@civicsmith/intake-interpretation";
import { type BodyEnded, type BodyText, bodyText, endBody, giveUpBody } from "@civicsmith/intake-text";
import { canonicalJson, type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { settleRests } from "./calibrations.ts";
import { STEP_TRIES } from "./declare.ts";
import { noteLacks } from "./lacking.ts";
import { logReading } from "./log.ts";
import { notePace } from "./pace.ts";
import { encoded } from "./platform.ts";
import type { Beside } from "./saved.ts";
import type { State } from "./state.ts";
import { tellEnded } from "./telling.ts";
import { ENDED, isGivenUp } from "./trying.ts";
import { accept } from "./values.ts";
import { dropWork, inWork, progressIn, type Run, type Work } from "./work.ts";

/** The formats whose content is a table: what they yield is a dataset. */
const TABLES: readonly (FormatKey | null)[] = ["delimited", "xlsx", "xls", "ods"];
/** Gathers what is fed to a digest, since each feeding of a few letters costs as much as one of many. */
const CHUNK = 65_536;

/** The digest of the text read, of the document's own words in their order, an element cut for its length joined again;
 *  or of the table a delimited file or a workbook holds: each sheet's rows in their order, each cell in its column. `null`
 *  for a document without a word, of which nothing is told by a digest. Words read in a picture beside the text are no
 *  part of it. */
// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export function contentHash({ profile, units }: BodyText): ContentHash | null {
  const isTable = TABLES.includes(profile.format.format);
  const digest = startSha256();
  let held = "";
  let [sheet, hasWords] = ["", false];
  const feed = (text: string): void => {
    held += text;
    if (held.length < CHUNK) return;
    digest.update(encoded(held));
    held = "";
  };
  for (const { kind, place, says, text } of units) {
    if (says !== "document" || kind === "picture-words") continue;
    if (isTable && place.kind === "sheet-range") {
      const named = canonicalJson(((place as { readonly sheet?: string | null }).sheet ?? null) as never);
      if (named !== sheet) feed(`${hasWords ? "\n" : ""}${named}\n`);
      sheet = named;
    }
    // A run after the first of one element goes on where the one before it ended.
    const run = (place as { readonly run?: number }).run ?? 0;
    feed(run > 0 || !hasWords ? text : `\n${text}`);
    hasWords = true;
  }
  if (!hasWords) return null;
  digest.update(encoded(held));
  return { of: isTable ? "dataset" : "text", digest: digest.digest() };
}

/** Whether a reading stopped short of what it was for: refused whole, but for an archive, whose files are documents of
 *  their own; or ended with pages owed, or with its rest lost; or, asked for, not what is read now; or, asked for some
 *  pages, one of them was given no words. */
const isShort = (finished: FinishedReading | null, { pages, took }: BodyEnded, { asked, wants, what }: Work) => {
  if (finished === null || (asked !== null && !took)) return true;
  if (what === "pages" || what === "transcription")
    return pages !== null && (wants as readonly number[]).some((page) => !pages.includes(page));
  if (finished.stated !== null) return finished.stated.why !== "archive";
  return finished.owed.length > 0 || finished.cut !== null;
};

/** Ends the run's reading as the ladder says, or, for `null`, gives it up where it stands, since nobody can go on with
 *  it; and answers why it could not. Its kind's reader is left out once it has ended the program, or failed, at every
 *  try. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export async function end(
  state: State,
  ctx: CallContext,
  run: Run,
  beside: Beside,
  capture: Sha256Hex,
  finished: FinishedReading | null,
) {
  const { landing, kinds, capturing } = state.given;
  const { document, reading, work } = run;
  if (reading === null) throw new Error("acquisition: a reading ends that has not begun");
  const body = () => bodyText(landing, document, reading, finished);
  const text = body();
  if (!text.ok) return text.code;
  const isNew = text.value?.takes === true;
  // A reading given up at a landing used up the tries of that landing; its kind's reader is tried once all the same.
  const isTried = run.tries > (finished === null ? STEP_TRIES + 1 : STEP_TRIES);
  const found = text.value?.takes === true && !isTried ? await readAsKind(kinds, ctx, document, text.value) : null;
  const again = isNew ? body() : null;
  const hash = again?.ok && again.value !== null ? contentHash(again.value) : null;
  const isUnjudged = beside.judged === null && (finished === null || finished.stated !== null);
  const known = { detected: beside.detected, classify: null };
  const profile = isUnjudged ? await judgeKind(kinds, ctx, document, known, null) : null;
  const why =
    work.stalled === null || work.stalled === ENDED
      ? ({ why: "reader-ended" } as const)
      : ({ why: "reader-failed", code: work.stalled } as const);

  const ended = inWork(state, ctx, run, (tx) => {
    const came =
      finished === null
        ? giveUpBody(landing, tx, document, reading, why, profile)
        : endBody(landing, tx, ctx, document, reading, finished, profile);
    if (!came.ok) return came;
    const { took, pages, reading: held } = came.value;
    if (took) landKind(kinds, tx, ctx, document, found, pages);
    if (took && hash !== null) {
      const stated = stateContentHash(capturing, tx, ctx, document, hash);
      if (!stated.ok) return stated;
    }
    settleRests(tx, document, held);
    noteLacks(tx, document, finished, beside, came.value);
    if (finished !== null && finished.stated === null && beside.reads !== "pages") {
      const { of, read } = progressIn(tx, document);
      notePace(tx, of === "bytes" ? "byte" : "page", read, beside.took);
    }
    const spent = beside.spent || finished === null || isGivenUp(run.tries);
    logReading(state, tx, ctx, document, capture, { spent, took, pictures: null });
    tellEnded(state, tx, ctx, work, isShort(finished, came.value, work));
    dropWork(tx, document);
    return accept("ended" as const);
  });
  return ended.ok ? ended.value : ended.code;
}
