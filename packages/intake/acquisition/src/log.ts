// What acquisition tells the log of looks: every attempt at a document's text and its indexing, every run of a kind's
// reader, and every attempt to resolve a name; and what it answers the log's frontier. All of it is the system's own,
// made in the consumers' calls.
import type { PageRecord } from "@civicsmith/found-reading";
import { holdersOf } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { compareInstants, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  appendLook,
  type CaptureSubject,
  type FrontierSource,
  type KnownSubject,
  LOOKS_PAGE_MAX,
  type LookBound,
  type LookGiven,
  type LookResult,
  type LookSubject,
  type ReferenceSubject,
  type RepairReader,
  registerFrontierSource,
  registerRepairReader,
  type SubjectAsked,
} from "@civicsmith/slice-looks";
import type { Acquiring, TextLookBound, TextLookDetail, TextLookStands } from "../contract.ts";
import { better } from "./better.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type ContentHeld, currentReading, documentRow, type ReadingRow } from "./rows.ts";
import { inUse, sees } from "./sight.ts";
import { AcquisitionState, runIn } from "./state.ts";
import { DOCUMENT, NAMED, PAGE, READING } from "./tables.ts";
import { ACQUISITION_PAGE_MAX, foreign, json, position, readPosition, STEP_TRIES } from "./values.ts";

const logged = (
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  look: Omit<LookGiven, "at" | "governed" | "change">,
) =>
  must(
    appendLook(state.given.looks, tx, ctx, { at: state.instant(), governed: false, change: null, ...look }),
    "a look of acquisition's own",
  );

const detail = (code: TextLookDetail, values: Readonly<Record<string, string | number | null>>) => ({
  code: foreign(code),
  values: Object.fromEntries(
    Object.entries(values).map(([name, value]) => [name, typeof value === "string" ? foreign(value) : value]),
  ),
});

const bound = (code: TextLookBound, limit: number): LookBound => ({ bound: foreign(code), limit });

/** How a capture stands by a reading of it. */
// canon:arfq6z — What each level's looks record
const standsBy = ({ state, left }: ReadingRow): TextLookStands => {
  if (state === "refused") return "no_text_possible";
  if (left?.complete === "none") return "holds_no_text";
  return left?.complete === "whole" ? "whole" : "part";
};

/** What stopped a reading short, where a limit or a step given up on did. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
function boundOf({ why, left }: ReadingRow): LookBound | null {
  if (why?.why === "refused" && why.refusal.code === "over-limit")
    return bound("document_over_limit", Math.max(1, why.refusal.limit));
  return left?.rest === true || why?.why === "reader-ended" || why?.why === "reader-failed"
    ? bound("step_tries", STEP_TRIES)
    : null;
}

/** The state of a look by how the capture stands after it: a document that holds no text was read, and has none. */
const LOOKED = {
  whole: "present",
  part: "partial",
  holds_no_text: "looked_absent",
  no_text_possible: "looked_indeterminate",
} as const satisfies Readonly<Record<TextLookStands, string>>;

/** Gives the log an attempt at a document's text, whole, of some pages or of `pictures`, and the indexing that landed
 *  with it. */
export function lookAtText(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  reading: ReadingRow,
  pictures: number | null,
): void {
  const { document } = reading;
  const capture = documentRow(state, document)?.capture;
  if (capture === undefined) return;
  const stands = standsBy(reading);
  const subject: CaptureSubject = { kind: "capture", capture };
  const pages = runIn(tx, sql`SELECT record FROM ${PAGE} WHERE reading = ${reading.reading}`);
  const unread = pages.filter(({ record }) => json<PageRecord>(record).unread !== null).length;
  const counted = pages.length === 0 ? {} : { read: pages.length - unread, unread };
  const looked = LOOKED[stands];
  const common: Pick<LookGiven, "level" | "subject" | "state" | "condition" | "result"> = {
    level: "content",
    subject,
    state: looked,
    condition: stands === "no_text_possible" ? "text_undetermined" : null,
    result: looked === "present" ? { kind: "capture", capture } : null,
  };
  logged(state, tx, ctx, {
    ...common,
    authority: { kind: "extraction", document },
    bound: boundOf(reading),
    detail: detail("text_tried", { stands, ...counted, ...(pictures === null ? {} : { pictures }) }),
  });
  if (stands === "no_text_possible") return;
  logged(state, tx, ctx, {
    ...common,
    authority: { kind: "derivation", from: [document] },
    bound: null,
    detail: detail("text_indexed", { stands }),
  });
}

/** Gives the log a run of the reader of a document's kind over its text. */
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export function lookAtContent(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  { why, ofPart }: ContentHeld,
  cutAt: number | null,
): void {
  const capture = documentRow(state, document)?.capture;
  if (capture === undefined) return;
  const read = why === null;
  logged(state, tx, ctx, {
    level: "meaning",
    authority: { kind: "extraction", document },
    subject: { kind: "capture", capture },
    state: !read ? "looked_indeterminate" : ofPart ? "partial" : "present",
    condition: why === "no_reader" ? "no_reader" : why === null ? null : "text_undetermined",
    bound: cutAt === null ? null : bound("text_given_in_part", cutAt),
    result: read && !ofPart ? { kind: "capture", capture } : null,
    detail: detail("content_read", { stands: read && !ofPart ? "whole" : "part" }),
  });
}

/** Gives the log an attempt to resolve a name a part gave: whether an entity was found, and nothing of who had it
 *  looked up. What it found is told by the passage that names it: an entity is nothing the record holds by its id, so
 *  a look naming one would be seen by nobody. */
// canon:arfq6z — What each level's looks record
export function lookAtName(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  reference: string,
  found: LookResult | null,
): void {
  logged(state, tx, ctx, {
    level: "meaning",
    authority: { kind: "derivation", from: [document] },
    subject: { kind: "reference", reference, document },
    state: found === null ? "looked_absent" : "present",
    condition: null,
    bound: null,
    result: found,
    detail: detail("name_looked_up", {}),
  });
}

// ---- the frontier ----

// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
export function captureAsked(
  acquiring: Acquiring,
  ctx: CallContext,
  captures: readonly Sha256Hex[],
): readonly SubjectAsked<CaptureSubject>[] {
  if (captures.length > LOOKS_PAGE_MAX)
    throw new RangeError("acquisition: more captures were asked of than one ask holds");
  const state = AcquisitionState.of(acquiring);
  return captures.map((capture) => askedOf(state, ctx, capture));
}

/** The documents of a capture that came into use here and that the call may see, the first first. */
const homesOf = (state: AcquisitionState, ctx: CallContext, capture: string) =>
  state
    .rows(sql`SELECT * FROM ${DOCUMENT} WHERE capture = ${capture} ORDER BY released, document`)
    .filter((row) => sees(state, ctx, String(row.document)));

/** When the record first held a capture, by the first of its documents the call may see, in use or not yet; `null` where
 *  it may see none. */
function firstHeld(state: AcquisitionState, ctx: CallContext, capture: Sha256Hex): Instant | null {
  const { capturing, reviewing } = state.given;
  const holders = holdersOf(capturing, capture).map(({ document }) => document);
  let first: Instant | null = null;
  for (let at = 0; at < holders.length; at += ACQUISITION_PAGE_MAX)
    for (const held of heldDocuments(reviewing, ctx, holders.slice(at, at + ACQUISITION_PAGE_MAX)))
      if (held !== null && (first === null || compareInstants(held.entered, first) < 0)) first = held.entered;
  return first;
}

function askedOf(state: AcquisitionState, ctx: CallContext, capture: Sha256Hex): SubjectAsked<CaptureSubject> {
  const homes = homesOf(state, ctx, capture);
  const read = homes.some(
    ({ document }) =>
      state.row(
        sql`SELECT 1 AS held FROM ${READING} WHERE document = ${document ?? null} AND state <> 'landing' LIMIT 1`,
      ) !== null,
  );
  return {
    subject: { kind: "capture", capture },
    entered: firstHeld(state, ctx, capture),
    trace: read ? "held" : "none",
  };
}

const PAGE_SCAN = 500;

/** The captures in use here, at a level: the record holds each and may not have looked into it. */
const heldChannel = (state: AcquisitionState): FrontierSource => ({
  page(ctx, after, limit) {
    const from = after === null ? [0] : readPosition(after, "held", 1);
    if (from === null) return refuse(foreign("position_malformed"));
    const items: KnownSubject[] = [];
    const most = Math.min(Math.max(1, Math.trunc(limit) || 1), LOOKS_PAGE_MAX);
    let at = Number(from[0]);
    for (;;) {
      const rows = state.rows(
        sql`SELECT rowid AS n, * FROM ${DOCUMENT} WHERE rowid > ${at} ORDER BY rowid LIMIT ${PAGE_SCAN}`,
      );
      for (const row of rows) {
        const document = String(row.document) as Id<string>;
        const capture = String(row.capture) as Sha256Hex;
        // The same bytes held twice are one subject, told at the first document of them the call may see and use.
        if (
          sees(state, ctx, document) &&
          inUse(state, ctx, document) &&
          String(homesOf(state, ctx, capture)[0]?.document) === document
        ) {
          if (items.length === most) return accept({ items, next: position("held", at) });
          items.push({ ...askedOf(state, ctx, capture), foundIn: document, throughHunch: false });
        }
        at = Number(row.n);
      }
      if (rows.length < PAGE_SCAN) return accept({ items, next: null });
    }
  },
  known(ctx, subjects) {
    return accept(
      subjects.map((subject) => {
        if (subject.kind !== "capture") return null;
        const home = homesOf(state, ctx, subject.capture).find(({ document }) =>
          inUse(state, ctx, String(document) as Id<string>),
        );
        return home === undefined ? null : { foundIn: String(home.document) as Id<string>, throughHunch: false };
      }),
    );
  },
});

/** The names documents' readings give, each a reference of its document: what a search of entities may look up next. */
// canon:9h9mg8 — From readings to entities
const mentionChannel = (state: AcquisitionState): FrontierSource => ({
  page(ctx, after, limit) {
    const from = after === null ? [0] : readPosition(after, "mention", 1);
    if (from === null) return refuse(foreign("position_malformed"));
    const items: KnownSubject[] = [];
    const most = Math.min(Math.max(1, Math.trunc(limit) || 1), LOOKS_PAGE_MAX);
    let at = Number(from[0]);
    for (;;) {
      const rows = state.rows(
        sql`SELECT * FROM ${NAMED} WHERE named_no > ${at} AND stated = 0 ORDER BY named_no LIMIT ${PAGE_SCAN}`,
      );
      for (const row of rows) {
        const document = String(row.document) as Id<string>;
        const reference = referenceOf(row.label ?? row.key);
        if (reference !== null && sees(state, ctx, document) && inUse(state, ctx, document)) {
          if (items.length === most) return accept({ items, next: position("mention", at) });
          items.push({ ...mentioned(state, document, reference), foundIn: document, throughHunch: false });
        }
        at = Number(row.named_no);
      }
      if (rows.length < PAGE_SCAN) return accept({ items, next: null });
    }
  },
  known(ctx, subjects) {
    return accept(
      subjects.map((subject: LookSubject) => {
        if (subject.kind !== "reference" || !sees(state, ctx, subject.document)) return null;
        const found = state.row(
          sql`SELECT 1 AS held FROM ${NAMED} WHERE document = ${subject.document} AND stated = 0 AND (label = ${subject.reference} OR (label IS NULL AND key = ${subject.reference})) LIMIT 1`,
        );
        return found === null ? null : { foundIn: subject.document, throughHunch: false };
      }),
    );
  },
});

/** The most characters of a name the log takes. */
const REFERENCE_MOST = 500;
export const referenceOf = (label: unknown): string | null => {
  const text = label === null || label === undefined ? "" : String(label);
  return text.trim() === "" || text.length > REFERENCE_MOST ? null : text;
};

const mentioned = (
  state: AcquisitionState,
  document: Id<string>,
  reference: string,
): SubjectAsked<ReferenceSubject> => ({
  subject: { kind: "reference", reference, document },
  entered: currentReading(state, document)?.ended ?? null,
  trace: "none",
});

/** Why each capture's text could be read better, the first reason alone. */
// canon:wcnrqy — The frontier is the list of the next repairs
const repairs =
  (state: AcquisitionState): RepairReader =>
  (ctx, subjects) =>
    subjects.map((subject) => {
      if (subject.kind !== "capture") return null;
      for (const home of homesOf(state, ctx, subject.capture)) {
        const document = String(home.document) as Id<string>;
        // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
        const [why] = inUse(state, ctx, document) ? better(state, ctx, document) : [];
        if (why !== undefined) return foreign(why);
      }
      return null;
    });

/** What acquisition registers with the log. */
export function lookRegistrations(state: AcquisitionState) {
  const { looks } = state.given;
  const levels: readonly LookGiven["level"][] = ["content", "meaning"];
  return [
    ...levels.map((level) => () => registerFrontierSource(looks, level, "held", heldChannel(state))),
    () => registerFrontierSource(looks, "meaning", "mention", mentionChannel(state)),
    () => registerRepairReader(looks, "content", repairs(state)),
  ];
}
