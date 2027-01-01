// Where a document's text stands, worked out as it is asked from three things: whether its file is in use, what is held
// of its text, and its row of work. Nothing of it is kept.
import { documentFacts } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { heldDocuments } from "@civicsmith/intake-review";
import { landingReady, type ReadingAsked, type TextHeld, textsHeld } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { repairsOf } from "./repairs.ts";
import { State } from "./state.ts";
import { WORK } from "./tables.ts";
import { accept, after, refuse } from "./values.ts";

const later = (one: string, other: unknown): Instant =>
  (other !== null && String(other) > one ? String(other) : one) as Instant;

/** Why a document's work, or one that has none yet, stands still, `null` for nothing but its turn. */
function stalledOf(state: State, row: Row | null): C.Stalled | null {
  const ready = landingReady(state.given.landing);
  if (ready !== true) return { code: ready, next: null };
  if (row === null || row.stalled === null) return null;
  return { code: String(row.stalled) as never, next: later(String(row.next_at), row.claimed_until) };
}
/** How far the work has come; and about when it ends, by how long what was read since the pace is measured took. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
function progressOf(state: State, row: Row, isStalled: boolean): C.Progress {
  const total = row.progress_total === null ? null : Number(row.progress_total);
  const read = Number(row.progress_read);
  const progress = { of: row.progress_of, read, total } as Omit<C.Progress, "about">;
  const since = read - Number(row.paced_read ?? 0);
  if (isStalled || total === null || row.paced_at === null || row.moved === null || since <= 0)
    return { ...progress, about: null };
  const took = Date.parse(String(row.moved)) - Date.parse(String(row.paced_at));
  if (took <= 0) return { ...progress, about: null };
  const ends = after(String(row.moved) as Instant, Math.ceil((took / since) * Math.max(total - read, 0)));
  return { ...progress, about: later(ends, state.now()) };
}

const UNKNOWN: C.Progress = { of: null, read: 0, total: null, about: null };

function againOf(state: State, row: Row | null): C.Again | null {
  if (row === null || row.asked_by === null) return null;
  const asked = { by: row.asked_by, at: row.asked_at, reason: row.asked_why } as unknown as ReadingAsked;
  const stalled = stalledOf(state, row);
  const what = String(row.what) as C.Again["what"];
  return { ...asked, what, progress: progressOf(state, row, stalled !== null), stalled };
}

function readState(held: TextHeld, row: Row | null, state: State): C.TextState {
  if (held.stands === "refused") return { text: "not_read", why: held.why ?? { why: "reader-ended" } };
  if (held.stands === "landing") {
    const stalled = stalledOf(state, row);
    const progress = row === null ? UNKNOWN : progressOf(state, row, stalled !== null);
    return { text: "reading", began: String(row?.began ?? held.reading.at) as Instant, progress, stalled };
  }
  const { complete, onlyPictures, overLimit, picturesUnread } = held;
  if (complete === null) throw new Error("acquisition: a text read to its end does not say how much of it was read");
  return { text: "read", complete, picturesUnread, onlyPictures, overLimit };
}

/** What is said of a document's text, but for its file. */
type Stands = Omit<C.TextShown, "document" | "capture" | "bytes">;

/** Where the text of each of at most 200 documents stands, in the order asked, `null` for one the call may not see and
 *  for one that is no document: of these `held`, what capture or the review holds of each in that order, is `null`. */
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
function standsOf(
  state: State,
  ctx: CallContext,
  documents: readonly Id<string>[],
  held: readonly (object | null)[],
): readonly (Stands | null)[] {
  const texts = textsHeld(state.given.text, ctx, documents);
  return documents.map((document, n): Stands | null => {
    const text = texts[n] ?? null;
    if ((held[n] ?? null) === null || text === null) return null;
    const shown = { releases: [], better: [], again: null, reading: null };
    if (text === "no_capture") return { ...shown, state: { text } };
    const use = useOf(state.given.safety, ctx, document, null);
    if (!use.ok) return null;
    const [row = null] = state.rows(sql`SELECT * FROM ${WORK} WHERE document = ${document}`);
    const again = againOf(state, row);
    if (use.value.use === "held") {
      const { limit, next, since, why } = use.value;
      // How far a request has come would tell of the text, and it stands still by the hold alone.
      const kept = again === null ? null : { ...again, progress: UNKNOWN, stalled: null };
      return { ...shown, again: kept, state: { text: "held", why, since, limit, next } };
    }
    const released = { ...shown, again, releases: use.value.releases };
    if (text === "register_rows") return { ...released, state: { text } };
    if (typeof text === "string") {
      const since = row === null ? use.value.since : (String(row.since) as Instant);
      return { ...released, state: { text: "waiting", since, stalled: stalledOf(state, row) } };
    }
    const better = repairsOf(state, ctx, document, text);
    return { ...released, better, reading: text.reading, state: readState(text, row, state) };
  });
}

/** The same of each with its file, as the record shows that to the call. */
export function standingOf(
  state: State,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly (C.TextShown | null)[] {
  const files = heldDocuments(state.given.reviewing, ctx, documents);
  return standsOf(state, ctx, documents, files).map((stands, n) => {
    const file = files[n] ?? null;
    if (stands === null || file === null) return null;
    const { document, capture, bytes } = file;
    return { document, capture, bytes, ...stands };
  });
}

export async function textOfRun(state: State, ctx: CallContext, { document }: { readonly document: string }) {
  const [shown = null] = standingOf(state, ctx, [document as Id<string>]);
  return shown === null ? refuse("document_unknown") : accept(shown);
}
export const textStatesOf: typeof C.textStatesOf = (acquiring, ctx, documents) => {
  const state = State.of(acquiring);
  return standsOf(state, ctx, documents, documentFacts(state.given.capturing, documents)).map((stands) => {
    if (stands === null) return null;
    const { again: _, ...told } = stands;
    return told;
  });
};
