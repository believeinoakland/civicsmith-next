// Where a document's text stands, and its reading, as a call that sees it is told. Everything is worked out from the rows
// at each call, and the acts that ask for a reading answer by it inside their own transaction.
import type { Counters } from "@civicsmith/found-reading";
import { heldDocuments } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { aboutOf, pagesOwed, pagesReadable } from "../body.ts";
import { restsOnWorse } from "../calibrating/index.ts";
import { chainOf, type DocumentRow, documentRow, type ReadingRow, readingLong, readingRow } from "../documents.ts";
import { readersNewer } from "../kinds/index.ts";
import { contentStanding } from "../names.ts";
import { picturesOwed } from "../pictures.ts";
import { capAt, WHOLE } from "../places.ts";
import { stalledOf } from "../queue.ts";
import { progressOf, requestOf, workOf } from "../requests.ts";
import { type HeldText, phaseOf, type Standing, standing, textHeld } from "../standing.ts";
import { State } from "../state.ts";
import { UNIT, UNREAD } from "../tables.ts";
import { type BodyOf, readingByMachine } from "../units.ts";
import { ACQUISITION_PAGE_MAX, plain } from "../values.ts";

type Seen = Exclude<Standing, { readonly is: "unknown" }>;

/** What of a document its state promises to be there. */
function there<T>(value: T | null, what: string): T {
  if (value === null) throw new TypeError(`acquisition: a document read has no ${what}`);
  return value;
}

const laterOf = (one: Instant, other: Instant): Instant => (Date.parse(one) > Date.parse(other) ? one : other);

/** Where the text of a document a call sees stands, by `phaseOf` for one in use. Its `since`, while it waits, is the
 *  request's where one is open and was made since, else the instant it came into use; `stalled` is of the work `workOf` names. `textShown`
 *  and `textStatesOf` both take it. */
export function textStateOf(state: State, one: Seen): C.TextState {
  if (one.is === "no_capture") return { text: "no_capture" };
  if (one.is === "held") {
    const { why, since, limit, next } = one;
    return { text: "held", why, since, limit, next };
  }
  const { document } = one;
  const phase = phaseOf(state, document);
  if (phase === "register") return { text: "register_rows" };
  const stalled = () => stalledOf(state, document, workOf(state, document));
  if (phase === "waiting")
    return {
      text: "waiting",
      since: laterOf(requestOf(state, document)?.asked.at ?? one.since, one.since),
      stalled: stalled(),
    };
  const row = there(documentRow(state, document), "row");
  if (phase === "read") {
    const { picturesUnread, onlyPictures, overLimit } = row;
    return { text: "read", complete: there(row.complete, "judgment"), picturesUnread, onlyPictures, overLimit };
  }
  const reading = there(readingRow(state, there(row.reading, "reading")), "reading");
  if (phase === "not_read") return { text: "not_read", why: there(reading.why, "reason") };
  return { text: "reading", began: reading.began, progress: progressOf(state, document), stalled: stalled() };
}

/** The request to read a document again that is not finished, as it is shown of one in use. */
export function againOf(state: State, document: string): C.Again | null {
  const request = requestOf(state, document);
  if (request === null) return null;
  const { what, asked } = request;
  const stalled = stalledOf(state, document, workOf(state, document));
  return { ...asked, what, progress: progressOf(state, document), stalled };
}

/** Why a document's text could be read better, in the order `TextRepair` names them: by `pagesReadable`, `picturesOwed`,
 *  `readersNewer` and `restsOnWorse`. None for one out of use, not captured, waiting, being read for the first time or a
 *  register's; of one refused whole, which has no body, `readers_newer` alone. */
export function betterOf(state: State, one: Standing): readonly C.TextRepair[] {
  if (one.is !== "in_use") return [];
  const { document } = one;
  const phase = phaseOf(state, document);
  if (phase !== "read" && phase !== "not_read") return [];
  const held = textHeld(state, document);
  const repairs: readonly (readonly [C.TextRepair, () => boolean])[] = [
    ["pages_now_readable", () => held.ok && pagesReadable(state, held.value).length > 0],
    ["pictures_now_readable", () => held.ok && picturesOwed(state, held.value)],
    ["readers_newer", () => readersNewer(state, document)],
    ["calibration_worse", () => held.ok && restsOnWorse(state, document)],
  ];
  return repairs.filter(([, isSo]) => isSo()).map(([code]) => code);
}

// ---- the reading ----

/** The counts and the words of what has landed, while a first reading goes on: the document's own, and none of what was
 *  read of a picture beside its text. */
function landedOf(state: State, of: BodyOf): Pick<C.ReadingHeld, "counts" | "words"> {
  const { document, body } = of;
  const units = state.row(
    sql`SELECT count(*) AS written, coalesce(sum(words), 0) AS words FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0`,
  );
  const unread = state.row(
    sql`SELECT count(*) AS skipped FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND owed = 0 AND json_extract(item, '$.of') IN ('page', 'part')`,
  );
  const counts: Counters = {
    written: Number(units?.written),
    skipped: Number(unread?.skipped),
    owed: pagesOwed(state, of).length,
    failed: 0,
  };
  return { counts, words: { read: Number(units?.words), total: null } };
}
/** Why a reading has no chain; `null` for one that goes on, of which it can't be told yet. A scan nobody read never came
 *  as far as a text, and is not told as one that holds none. */
function noChainOf(row: DocumentRow): C.NoChain | null {
  if (row.state === "reading") return null;
  return row.complete === "none" ? "no_text" : "never_read";
}
/** A document's reading as far as it has come; `null` while nothing of it is read. */
function readingHeld(state: State, document: string): C.ReadingHeld | null {
  const phase = phaseOf(state, document);
  if (phase === "register" || phase === "waiting") return null;
  const row = there(documentRow(state, document), "row");
  const reading: ReadingRow = there(readingRow(state, there(row.reading, "reading")), "reading");
  const profile = there(contentStanding(state, row), "profile").profile;
  const { ended, began, build, tier, asked } = reading;
  const text = textHeld(state, document);
  const held: HeldText | null = text.ok ? text.value : null;
  const about = held === null ? null : aboutOf(state, held);
  const chain = held === null ? null : chainOf(state, document, held.reading);
  return {
    reading: reading.reading,
    at: ended ?? began,
    build,
    profile,
    title: about?.title ?? null,
    pages: about?.pages ?? null,
    chain,
    noChain: chain === null ? noChainOf(row) : null,
    cap: held === null ? null : capAt(state, held, WHOLE),
    tier,
    machineRead: held !== null && readingByMachine(state, held),
    ...(ended === null && held !== null
      ? landedOf(state, held)
      : { counts: { ...reading.counts }, words: reading.words }),
    encoding: about?.encoding ?? null,
    dialect: about?.dialect ?? null,
    totals: about?.totals ?? null,
    compared: readingLong(state, document, reading.reading, "compared"),
    asked,
  } as C.ReadingHeld;
}

// ---- the answers ----

type StateShown = Pick<C.TextShown, "state" | "releases" | "better">;
const stateShown = (state: State, one: Seen): StateShown => ({
  state: textStateOf(state, one),
  releases: one.is === "in_use" ? (plain(one.releases) as unknown as C.TextShown["releases"]) : [],
  better: betterOf(state, one),
});

/** Where a document's text stands for a call that sees it; `null` where it may not, or none is held. The answer of
 *  `textOf`, and of the acts that ask for a reading. It awaits nothing. */
export function textShown(state: State, ctx: CallContext, document: string): C.TextShown | null {
  const one = standing(state, ctx, document);
  if (one.is === "unknown") return null;
  const [held] = heldDocuments(state.given.capturing, ctx, [one.document]);
  if (held === null || held === undefined) return null;
  const isInUse = one.is === "in_use";
  const shown: C.TextShown = {
    document: one.document,
    capture: held.capture,
    bytes: held.bytes,
    ...stateShown(state, one),
    again: isInUse && phaseOf(state, one.document) !== "register" ? againOf(state, one.document) : null,
    reading: isInUse ? readingHeld(state, one.document) : null,
  };
  return plain(shown) as unknown as C.TextShown;
}

export const textStatesOf: typeof C.textStatesOf = (acquiring, ctx, documents) => {
  if (documents.length > ACQUISITION_PAGE_MAX) throw new RangeError("acquisition: too many documents at once");
  const state = State.of(acquiring);
  return documents.map((document) => {
    const one = standing(state, ctx, document);
    return one.is === "unknown" ? null : stateShown(state, one);
  });
};
