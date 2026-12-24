// Beginning a reading, or beginning it again where its saved state no longer reads: what is asked of the machine, and
// the body its units land in.
import { beginReading, localReader, type ReadingInput, type ReadingState } from "@civicsmith/found-reading";
import type { CallContext } from "@civicsmith/kernel-ops";
import { isHalfTranscribed } from "../body.ts";
import { bytesOf } from "../bytes.ts";
import {
  addReading,
  chainOf,
  changeReading,
  type DocumentRow,
  documentRow,
  hasEnded,
  lastPast,
  newBody,
  standingText,
} from "../documents.ts";
import { mayLand, standDown } from "../landing.ts";
import { finish, goOn, type Held, isOwed, owe, putOff } from "../queue.ts";
import { ladderRow, requestItems, requestOf, WORK_OF } from "../requests.ts";
import type { HeldText } from "../standing.ts";
import type { State } from "../state.ts";
import { accept } from "../values.ts";
import { conversionOf, declaredOf, fileOf, yieldNow } from "./file.ts";
import { heldReading } from "./held.ts";
import type { Owed, Run } from "./run.ts";
import { type Begun, carriedNothing, type Found, type Input, putLadder, readied, savedOf } from "./saved.ts";

/** What a turn still owes; `null` where it owes nothing or may not, and the row is moved then already. */
export function owedOf(state: State, ctx: CallContext, held: Held): Owed | null {
  const found = state.transact(null, (tx) => {
    const may = mayLand(state, ctx, held);
    if (!may.may) {
      standDown(state, tx, held, may.why);
      return accept<Owed | null>(null);
    }
    const row = documentRow(state, held.document);
    const isFirst = held.kind === "first";
    const request = isFirst ? null : requestOf(state, held.document);
    const isEnded = hasEnded(row);
    const isDue = isFirst ? !isEnded : request !== null && WORK_OF[request.what] === held.kind;
    if (row === null || !isDue) {
      finish(state, tx, held);
      return accept<Owed | null>(null);
    }
    // A request waits for the first reading, whose end wakes it; and both wait where it is being judged whether the bytes
    // are those captured, whose end wakes them.
    const isBehind = !isFirst && !isEnded && ladderRow(state, held.document) === null;
    if ((isBehind && isOwed(state, held.document, "first")) || bytesOf(state, held.document).doubted) {
      putOff(state, tx, held, null);
      return accept<Owed | null>(null);
    }
    return accept<Owed | null>({ row, request });
  });
  return found.ok ? found.value : null;
}

/** The text whose pages a reading keeps: the one that stands, or as much of a first one as had landed. */
const textOf = (row: DocumentRow): HeldText | null => {
  const text = standingText(row);
  return text && { document: row.document, row, ...text };
};

/** The reading a turn goes on with. `ended` says that the machine has nothing to be asked, by a code, that of one given
 *  up among them, or by `null` where every page asked for was done before the state was lost; `null` that nothing may
 *  land. */
export function runOf(
  state: State,
  ctx: CallContext,
  held: Held,
  until: number,
  owed: Owed,
): Run | { readonly ended: string | null } | null {
  const { row } = owed;
  const declared = declaredOf(state, ctx, row.document);
  // Out of sight or without its bytes meanwhile: what is due then is told by asking anew.
  if (declared === null) return leave(state, ctx, held);
  const found = savedOf(state, held.document, row.capture);
  if (found !== null && found.carried.stopped !== null) return { ended: found.carried.stopped };
  const { machine } = found ?? {};
  const ladder =
    found !== null && machine !== null && machine !== undefined
      ? { ...found, machine }
      : begun(state, ctx, held, owed, found, declared);
  if (ladder === null || "ended" in ladder) return ladder;
  const file = fileOf(state, ctx, row.document, declared.size);
  const reader = localReader(file, { yieldNow });
  return { ...owed, state, ctx, held, until, ladder, file, reader, pdf: null, openedAt: state.now(), open: null };
}
function leave(state: State, ctx: CallContext, held: Held): null {
  state.transact(null, (tx) => {
    const may = mayLand(state, ctx, held);
    if (may.may) throw new TypeError("acquisition: a document to be read has no file");
    standDown(state, tx, held, may.why);
    return accept(true);
  });
  return null;
}

function inputOf(state: State, { row, request }: Owed): Input {
  const text = textOf(row);
  const held = text && { reading: text.reading, body: text.body };
  // Of a document whose bytes had been altered (`startAnew`), the reading that was given up; `null` for any other.
  const before = lastPast(state, row.document);
  if (request === null) return { lands: "first", what: "first", pages: [], held, before };
  if (request.what === "pictures") throw new TypeError("acquisition: pictures are read by themselves");
  // One refused whole has nothing that a new reading could wait beside; nor has one begun again after that.
  if (row.state !== "read") return { lands: "first", what: request.what, pages: [], held, before };
  if (request.what === "whole")
    return { lands: "beside", what: "whole", pages: [], held, before: held?.reading ?? null };
  const pages = requestItems(state, row.document).flatMap(({ page, gave }) =>
    page === null || gave !== null ? [] : [page],
  );
  return { lands: "pages", what: request.what, pages, held, before: held?.reading ?? null };
}
function begun(
  state: State,
  ctx: CallContext,
  held: Held,
  owed: Owed,
  previous: Found | null,
  declared: NonNullable<ReturnType<typeof declaredOf>>,
): Run["ladder"] | { readonly ended: string | null } | null {
  const { row } = owed;
  const { document, capture } = row;
  const made = inputOf(state, owed);
  const input: Input = previous === null ? made : { ...made, before: previous.input.before };
  const text = textOf(row);
  const reading = text === null ? null : heldReading(state, text);
  const purpose = purposeOf(input, reading, state.given.ocr !== null);
  if (input.lands === "pages" && input.pages.length === 0) return { ended: null };
  const { pdf, ocr, build } = state.given;
  const chain = text === null ? null : chainOf(state, document, text.reading);
  const began = beginReading({
    capture: capture as string as ReadingInput["capture"],
    size: declared.size,
    declaredType: declared.type,
    charset: declared.charset,
    conversion: conversionOf(state, ctx, document, chain),
    build,
    workers: { pdf: pdf !== null, ocr: ocr !== null },
    confidenceFloor: null,
    purpose,
  });
  if (!began.ok) {
    if (began.code === "no-ocr-worker") return { ended: began.code };
    throw new TypeError(`acquisition: a reading could not begin (${began.code})`);
  }
  const ladder = put(state, ctx, held, owed, previous, input, began.state);
  return ladder && { ...ladder, machine: began.state };
}
/** Of the document whole, a page is kept as an engine or a model read it, but not one that they read and whose words
 *  landed in part, where there is an engine to read it anew. */
function purposeOf(
  input: Input,
  held: ReturnType<typeof heldReading> | null,
  hasOcr: boolean,
): ReadingInput["purpose"] {
  if (input.lands !== "pages") {
    const pages = held?.pages.filter((page) => !hasOcr || !isHalfTranscribed(page)) ?? [];
    return { read: "whole", held: held && { ...held, pages } };
  }
  if (held === null) throw new TypeError("acquisition: pages were to be read again of no text");
  return { read: input.what === "transcription" ? "transcribe-pages" : "ocr-pages", pages: input.pages, held };
}
function put(
  state: State,
  ctx: CallContext,
  held: Held,
  { row }: Owed,
  previous: Found | null,
  input: Input,
  machine: ReadingState | null,
): Found | null {
  const { document } = row;
  const ready = machine === null ? null : readied(state, held, machine);
  if (machine !== null && ready === null) return null;
  const done = state.transact(null, (tx) => {
    const may = mayLand(state, ctx, held);
    if (!may.may) {
      standDown(state, tx, held, may.why);
      return accept<Found | null>(null);
    }
    const isPages = input.lands === "pages";
    // Pages that landed under the reading's id before its state was lost keep it, and it goes on.
    const goesOn = isPages && previous !== null && previous.reading === row.reading;
    const began = previous?.began ?? state.instant();
    const body = isPages && row.body !== null ? row.body : newBody(tx, document);
    if (previous !== null && previous.reading !== row.reading)
      changeReading(state, tx, previous.reading, { stands: "failed" });
    const what = input.what;
    const reading = goesOn
      ? previous.reading
      : addReading(state, tx, { document, body, stands: "landing", what, began, build: state.given.build });
    const one: Begun = {
      document,
      reading,
      body,
      began,
      input,
      carried: { ...carriedNothing, isCutOff: previous?.carried.isCutOff === true },
      progress: { of: null, read: 0, total: null },
    };
    const ladder = putLadder(state, tx, one, ready);
    // What the lost one had landed beside, and what it was itself made of, stand no longer.
    for (const gone of new Set(isPages ? [] : [previous?.body, previous?.input.held?.body]))
      if (gone !== undefined && gone !== row.body && gone !== input.held?.body)
        owe(state, tx, { document, kind: "clearing", about: `body:${gone}` });
    return accept<Found | null>(ladder);
  });
  return done.ok ? done.value : null;
}

/** The ladder an end is told of, though its state no longer reads or it never began. */
export function ladderFor(state: State, ctx: CallContext, held: Held, owed: Owed): Found | null {
  const found = savedOf(state, held.document, owed.row.capture);
  return found ?? put(state, ctx, held, owed, null, inputOf(state, owed), null);
}

/** The turn stops of itself, with more to do. */
export const goesOn = (run: Run): void =>
  void run.state.transact(null, (tx) => {
    goOn(run.state, tx, run.held);
    return accept(true);
  });
