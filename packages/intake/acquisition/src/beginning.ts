// The beginning of a reading: what it is for, what it starts from, and what the ladder is told of the file.
import { beginReading, type ReadingPurpose } from "@civicsmith/found-reading";
import { transportOf } from "@civicsmith/intake-capture";
import { type BodyBegun, beginBody, giveUpBody, heldForReading } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { howHeld } from "./following.ts";
import { type Beside, saveLadder } from "./saved.ts";
import type { HeldFile } from "./source.ts";
import { done, runIn, type State } from "./state.ts";
import { stopWork } from "./stopping.ts";
import { WORK } from "./tables.ts";
import { accept, must } from "./values.ts";
import { type Came, inWork, type Run } from "./work.ts";
import { workersOf } from "./workers.ts";

export const besideOf = (reads: Beside["reads"], state: State): Beside => ({
  reads,
  detected: null,
  judged: null,
  checked: false,
  spent: false,
  pdf: "unopened",
  silent: [],
  took: 0,
  hasPdf: state.given.pdf !== null,
  transcribed: null,
  isCut: false,
});

/** Begins the reading that the work is for, in one commit with its row and the ladder's first state. One whose saved
 *  state no longer reads is begun again in its own place. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export function begin(state: State, ctx: CallContext, run: Run, facts: HeldFile): Came | "goes" {
  const { document, work } = run;
  const { build, landing } = state.given;
  const held = howHeld(state, ctx, document);
  if (held === "register_rows") return "landing_over";
  const pages = work.what === "pages" || work.what === "transcription" ? (work.wants as readonly number[]) : null;
  // Its text was cleared, or answers as cleared, since the pages were asked for.
  if (pages !== null && held === "waiting") return "landing_over";
  const reads = pages !== null ? "pages" : held === "read" ? "whole" : "first";
  const before = heldForReading(landing, document, pages ?? []);
  const purpose: ReadingPurpose =
    pages === null || before === null
      ? { read: "whole", held: before }
      : { read: work.what === "pages" ? "ocr-pages" : "transcribe-pages", pages, held: before };
  const [type, charset] = typeOf(facts.mediaType);
  const input = {
    capture: facts.capture as never,
    size: facts.bytes,
    declaredType: type,
    charset,
    conversion: conversionOf(state, ctx, document),
    build,
    workers: workersOf(state),
    // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
    confidenceFloor: null,
    purpose,
  };
  const began = beginReading(input);
  if (!began.ok) {
    if (work.asked !== null) return stopShort(state, ctx, run, { reads, capture: facts.capture }, began.code);
    throw new Error(`acquisition: a first reading does not begin (${began.code})`);
  }
  const beside = besideOf(reads, state);
  const kept = inWork(state, ctx, run, (tx) => {
    const begun = { reads, capture: facts.capture, build, asked: work.asked, again: run.reading } as const;
    const body = beginBody(landing, tx, ctx, document, begun);
    if (!body.ok) return body;
    const now = state.now();
    runIn(
      tx,
      sql`UPDATE ${WORK} SET reading = ${body.value}, began = COALESCE(began, ${now}), paced_at = ${now}, paced_read = 0, progress_of = ${pages === null ? null : "pages"}, progress_read = 0, progress_total = ${pages?.length ?? null} WHERE document = ${document}`,
    );
    saveLadder(tx, document, began.state, beside);
    return accept(body.value);
  });
  if (!kept.ok) {
    const { code } = kept;
    if (code === "work_lost" || code === "document_unknown" || code === "document_not_in_use") return code;
    throw new Error(`acquisition: a reading does not begin (${code})`);
  }
  run.reading = kept.value;
  run.at = { ladder: began.state, beside };
  return "goes";
}

/** The type a file came with, and the encoding stated beside it, each `null` where none is. */
function typeOf(stated: string | null): readonly [string | null, string | null] {
  const [type = "", ...more] = (stated ?? "").split(";");
  const [, charset] = /^\s*charset\s*=\s*"?([^"\s]+)"?\s*$/i.exec(more.find((one) => /charset/i.test(one)) ?? "") ?? [];
  return [type.trim() === "" ? null : type.trim(), charset ?? null];
}
/** The conversion a capture is the result of: what Google Drive made of the document as it was asked. */
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
export function conversionOf(state: State, ctx: CallContext, document: Id<string>) {
  const fetched = transportOf(state.given.capturing, ctx, document);
  const through = fetched.ok ? fetched.value.at(0)?.through : undefined;
  return through?.route === "drive" && through.format !== null
    ? ({ step: "convert", engine: "google-drive", format: through.format } as const)
    : null;
}

/** Ends what a member asked for that can't be begun any more, as an attempt that gave nothing, whose account is kept, and
 *  tells them. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
function stopShort(
  state: State,
  ctx: CallContext,
  run: Run,
  { capture, reads }: Pick<BodyBegun, "capture" | "reads">,
  code: string,
): Came {
  const { document, work } = run;
  const { build, landing } = state.given;
  const stopped = inWork(state, ctx, run, (tx) => {
    const begun = { reads, capture, build, asked: work.asked, again: run.reading };
    const body = beginBody(landing, tx, ctx, document, begun);
    if (!body.ok) return body;
    must(giveUpBody(landing, tx, document, body.value, { why: "reader-failed", code }, null), "a reading's giving up");
    stopWork(state, tx, ctx, document);
    return done;
  });
  if (stopped.ok) return "ended";
  switch (stopped.code) {
    case "work_lost":
    case "document_unknown":
    case "document_not_in_use":
      return stopped.code;
    default:
      return "landing_over";
  }
}
