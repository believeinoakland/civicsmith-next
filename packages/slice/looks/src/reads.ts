// The reads of the log a package asks through the handle: one look, the looks under an authority, how subjects stand,
// and what can be said of a capture's text. Each is answered as though a look the call may not see were not recorded.
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  CaptureSubject,
  Look,
  LookAuthority,
  LookId,
  Looks,
  LooksPage,
  LookUnknown,
  PositionMalformed,
  SubjectAsked,
  SubjectLooked,
  SubjectNotLooked,
  TextState,
} from "../contract.ts";
import { authorityOf } from "./check.ts";
import { LOOKS_PAGE_MAX } from "./declare.ts";
import { openedOf, readMissing } from "./missing.ts";
import { accept, refuse } from "./outcome.ts";
import { lookOf, looksAt, rowOf, standingAt } from "./rows.ts";
import { keyOf, matchOf, pageLimit } from "./shapes.ts";
import { homesNow, Viewer } from "./sight.ts";
import { LooksState } from "./state.ts";
import { LEAD_LOOK, LOOK, LOOK_FOUND, LOOK_WORDS, SEEN } from "./tables.ts";

/** How many rows a page reads at a time. */
const BATCH = 100;

export function readLook(looks: Looks, ctx: CallContext, look: LookId): Outcome<Look, LookUnknown> {
  const state = LooksState.of(looks);
  const row = rowOf(state, look);
  const seen = row === null ? null : lookOf(new Viewer(state, ctx), row);
  return seen === null ? refuse("look_unknown") : accept(seen);
}

/** A page filled with what a reader answers that the call may see: one more is looked for, so that `next` is `null`
 *  when nothing the call may see follows. */
export function pageOf<T>(
  items: Iterable<T>,
  limit: number,
  positionOf: (item: T) => string,
): { readonly items: readonly T[]; readonly next: string | null } {
  const held: T[] = [];
  for (const item of items) {
    if (held.length === limit) return { items: held, next: positionOf(held[limit - 1] as T) };
    held.push(item);
  }
  return { items: held, next: null };
}

/** The looks under an authority after a row, by when they were made. */
export function* under(viewer: Viewer, authority: LookAuthority, after: Row | null): Generator<Look> {
  const key = keyOf(authority);
  let [ms, order] =
    after === null ? [Number.MIN_SAFE_INTEGER, 0] : [Number(after.ms), Number(after.first_order ?? after.write_order)];
  for (;;) {
    const rows =
      authority.kind === "lead"
        ? viewer.state.rows(
            sql`SELECT l.* FROM ${LEAD_LOOK} AS l WHERE l.authority_key = ${key} AND (l.ms, coalesce(l.first_order, l.write_order)) > (${ms}, ${order}) ORDER BY l.ms, coalesce(l.first_order, l.write_order) LIMIT ${BATCH}`,
          )
        : viewer.state.rows(
            sql`SELECT l.*, s.revisits, s.last_seen, w.words, w.source, f.address AS found, f.source AS found_source FROM ${LOOK} AS l LEFT JOIN ${SEEN} AS s ON s.look = l.id LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE l.authority_key = ${key} AND (l.ms, coalesce(l.first_order, l.write_order)) > (${ms}, ${order}) ORDER BY l.ms, coalesce(l.first_order, l.write_order) LIMIT ${BATCH}`,
          );
    for (const row of rows) {
      const look = lookOf(viewer, row);
      if (look !== null) yield look;
      [ms, order] = [Number(row.ms), Number(row.first_order ?? row.write_order)];
    }
    if (rows.length < BATCH) return;
  }
}

/** The row a position under an authority names: the look answered last. One the call may not see is no position. */
export function positionUnder(viewer: Viewer, authority: LookAuthority, after: string): Row | null {
  const row = rowOf(viewer.state, after);
  return row !== null && row.authority_key === keyOf(authority) && lookOf(viewer, row) !== null ? row : null;
}

export function looksUnder(
  looks: Looks,
  ctx: CallContext,
  authority: LookAuthority,
  after: string | null,
  limit: number,
): Outcome<LooksPage<Look>, PositionMalformed> {
  const viewer = new Viewer(LooksState.of(looks), ctx);
  const read = authority.kind === "lead" ? accept(authority) : authorityOf(authority);
  // An authority that names nothing has no looks under it.
  if (!read.ok) return after === null ? accept({ items: [], next: null }) : refuse("position_malformed");
  const from = after === null ? null : positionUnder(viewer, read.value, after);
  if (after !== null && from === null) return refuse("position_malformed");
  return accept(pageOf(under(viewer, read.value, from), pageLimit(limit, LOOKS_PAGE_MAX), (look) => look.id));
}

function askedWithin(asked: readonly unknown[]): void {
  if (asked.length > LOOKS_PAGE_MAX) throw new TypeError(`looks: at most ${LOOKS_PAGE_MAX} subjects are asked at once`);
}

// canon:r6qz6p — A statement of absence names the search level it was found at
export function subjectsLooked(
  looks: Looks,
  ctx: CallContext,
  level: SearchLevel,
  asked: readonly SubjectAsked[],
): readonly (SubjectLooked | SubjectNotLooked)[] {
  askedWithin(asked);
  const state = LooksState.of(looks);
  const viewer = new Viewer(state, ctx);
  const opened = openedOf(state);
  return asked.map(({ subject, entered, trace }) => {
    const missing = readMissing(opened, entered, trace);
    // To say whether these words were looked at would tell whether they stand in the text.
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    if (subject.kind === "reference" && viewer.keeps(subject.document))
      return { looked: false, missing, membersOnly: true };
    return standingAt(viewer, level, matchOf(subject)) ?? { looked: false, missing };
  });
}

/** What a reading of a capture's text and its indexing come to together, `null` where the log holds no look of the
 *  kind. */
function textStateOf(reading: Look | null, indexing: Look | null): TextState | null {
  if (reading === null) return null;
  if (reading.state === "looked_absent") return { state: "not_indexed", why: "no_text" };
  if (reading.state === "looked_indeterminate") return { state: "not_indexed", why: reading.condition };
  if (indexing === null) return { state: "undetermined", missing: null };
  if (indexing.state === "looked_absent") return { state: "not_indexed", why: "no_text" };
  if (indexing.state === "looked_indeterminate") return { state: "not_indexed", why: indexing.condition };
  if (reading.state === "present" && indexing.state === "present") return { state: "indexed_whole" };
  return { state: "indexed_part", bound: reading.bound ?? indexing.bound };
}

/** The latest of a capture's content-level looks under an extraction, and the latest under a derivation. */
function textLooks(viewer: Viewer, subject: CaptureSubject): readonly [Look | null, Look | null] {
  let reading: Look | null = null;
  let indexing: Look | null = null;
  for (const look of looksAt(viewer, "content", matchOf(subject))) {
    if (look.authority.kind === "extraction") reading ??= look;
    if (look.authority.kind === "derivation") indexing ??= look;
    if (reading !== null && indexing !== null) break;
  }
  return [reading, indexing];
}

// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function textStates(
  looks: Looks,
  ctx: CallContext,
  asked: readonly SubjectAsked<CaptureSubject>[],
): readonly (TextState | null)[] {
  askedWithin(asked);
  const state = LooksState.of(looks);
  const viewer = new Viewer(state, ctx);
  const opened = openedOf(state);
  return asked.map(({ subject, entered, trace }) => {
    const homes = homesNow(state, subject.capture).flatMap((document) => {
      const held = heldAndVisible(state.record, ctx, document as Id<string>);
      return held.ok ? [held.value] : [];
    });
    const [first] = homes;
    if (first === undefined) return null;
    // One home held back does not keep the same bytes from being read under another the call may see.
    if (first.held === "bundle" && homes.every((home) => home.held === "bundle" && !home.inUse))
      return { state: "held", code: first.heldFor ?? "uses_unreadable" };
    const [reading, indexing] = textLooks(viewer, subject);
    const known = textStateOf(reading, indexing);
    if (known !== null) return known;
    const missing = readMissing(opened, entered, trace);
    return missing.missing === "nobody_looked" && indexing === null
      ? { state: "not_extracted" }
      : { state: "undetermined", missing };
  });
}
