// Which text lies in a document. The one answer to whether a place in it lies in a text kept inside the team: read at
// once from the norms held, whoever asks. Whoever gives a document's words asks it, and keeps them from a caller that is
// no member. And whose texts a document holds, by which a case knows what of it may be published, wherever the text came
// from again (`marks.ts`).
import { type Extent, extentRelation, type Rect } from "@civicsmith/found-passages";
import { type Id, parseSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { digestOf, isLike, isNearlyAll, runsIn, type Sample, sampleOf } from "./likeness.ts";
import { fileOf, type Key, keyOf, lettersAt, type Marks, marksOf, meet, namedTexts, tieOf } from "./marks.ts";
import { heldText, holdsKept, kindOf, textKept, textKnown } from "./norms.ts";
import { canonical, json, text, within } from "./shapes.ts";
import { madeAt, NO_SIGHT, NormsState } from "./state.ts";
import { NORM, PLACE_UNDETERMINED } from "./tables.ts";

/** A passage as it keeps its document: at its place, or the document whole where that place isn't known. */
type Kept = CitedPassage | { readonly whole: string };

/** Whether a passage of a norm's text says where in its document it lies: not of a document since expunged, of which the
 *  id alone is left (`src/expunged.ts`), nor of one whose file gave way since, in whose copy the words may stand elsewhere. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const placedIn =
  (state: NormsState, norm: Row) =>
  (one: CitedPassage): boolean =>
    state.stands(one, madeAt(norm));

/** The norm that corrects one, or `null`; one whose declaration was purged isn't taken for a correction. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
function correctionOf(state: NormsState, norm: Row): Row | null {
  const [next] = state.rows(
    sql`SELECT id, kind, held_state, held, detail, corrects, declared_at FROM ${NORM} WHERE supersedes = ${text(norm.id)}`,
  );
  if (next === undefined || Number(next.corrects) !== 1 || !bundleHeld(state.record, text(next.id) as Id<string>))
    return null;
  return next;
}

/** The passages of a norm's text, each as it keeps its document. */
function passagesOf(state: NormsState, norm: Row): readonly Kept[] {
  const [row] = state.rows(sql`SELECT passages FROM ${PLACE_UNDETERMINED} WHERE subject = ${text(norm.id)}`);
  const unplaced = new Set(
    row === undefined
      ? []
      : json<C.PlaceUndetermined>(row.passages).map(({ document, extent }) => canonical({ document, extent })),
  );
  const isPlaced = placedIn(state, norm);
  return (heldText(norm) ?? []).map((one) =>
    isPlaced(one) && !unplaced.has(canonical(one)) ? one : { whole: one.document },
  );
}

const documentOf = (one: Kept): string => ("whole" in one ? one.whole : one.document);

/** Whether two passages may share something. */
const touch = (one: Kept, other: Kept): boolean =>
  documentOf(one) === documentOf(other) &&
  ("whole" in one ||
    "whole" in other ||
    !standApart(one.extent as unknown as Extent, other.extent as unknown as Extent));

/** What a norm whose text is kept keeps. One that is corrected keeps nothing, since the correction and every other norm
 *  answer for what they keep themselves; but where nobody knows whether the correction's text is to be kept, what it
 *  still names stays, and so does all of it once a passage of the correction's was expunged, or read in a file that gave
 *  way, which then tells no longer all that it names. A correction of a norm that only came after this one says nothing of this one. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function passagesKept(state: NormsState, norm: Row): readonly Kept[] {
  const passages = passagesOf(state, norm);
  const correction = correctionOf(state, norm);
  if (correction === null || !(heldText(correction) ?? []).every(placedIn(state, correction))) return passages;
  const named = textKept(state, correction) === null ? passagesOf(state, correction) : [];
  return passages.filter((one) => named.some((other) => touch(one, other)));
}

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const keptTexts: typeof C.keptTexts = (norms) => {
  const state = NormsState.of(norms).serve();
  const kinds = [...state.kinds].flatMap(([kind, { registration }]) => (registration.textKeptInTeam ? [kind] : []));
  const rows = state.rows(
    sql`SELECT id, kind, held_state, held, detail, declared_at FROM ${NORM} WHERE kind IN (SELECT value FROM json_each(${JSON.stringify(kinds)})) AND held_state = 'text'`,
  );
  const places = new Map<string, Extent[] | "whole">();
  for (const row of rows) {
    if (!holdsKept(state, row)) continue;
    for (const one of passagesKept(state, row)) {
      const document = documentOf(one);
      const held = places.get(document) ?? [];
      if ("whole" in one || held === "whole") places.set(document, "whole");
      else places.set(document, [...held, one.extent as unknown as Extent]);
    }
  }
  if (places.size === 0) return null;
  return (document) => {
    const kept = places.get(document);
    if (kept === undefined) return null;
    return (place) => kept === "whole" || kept.some((one) => !standApart(one, place));
  };
};

/** What the norms that supersede one, the next first, hold as their text. */
function* after(
  state: NormsState,
  norm: Row,
): Generator<{ readonly id: string; readonly text: readonly CitedPassage[] }> {
  for (let id: unknown = norm.id; ; ) {
    const [next] = state.rows(sql`SELECT id, held, declared_at FROM ${NORM} WHERE supersedes = ${text(id)}`);
    if (next === undefined) return;
    yield { id: text(next.id), text: (heldText(next) ?? []).filter(placedIn(state, next)) };
    id = next.id;
  }
}

/** A norm in a document of its text, with what it names there, and what it is cited by, the same for each entry of one
 *  text. */
type Lying = Omit<C.TextIn, "by" | "whole"> & { readonly places: readonly Extent[] | null; readonly cited: string };
/** Whether a norm names a document whole: as that, or by places that have all of its text, where nothing of it stands
 *  unread and no picture has words that nobody names. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isAll(state: NormsState, document: string, { places }: Lying): boolean {
  if (places === null) return false;
  if (places.some(({ kind }) => kind === "document")) return true;
  const digest = digestOf(lettersAt(state, document, places) ?? []);
  if (digest === null || state.texts?.isAllText(document as DocumentId) !== true) return false;
  return digest === digestOf(lettersAt(state, document, null) ?? []);
}

/** Whether the call is told of a document expunged, and of a norm whose bundle was purged, since the row stays: the
 *  scheduler's. */
// canon:8ghvb1 — Undetermined is a first-class answer
const toldOfGone = (ctx: CallContext): boolean => ctx.class === "scheduler";
/** The documents that norms' texts lie in, each with the norms that name it and what tells their texts again. */
function sourcesOf(state: NormsState, ctx: CallContext, key: Key) {
  const rows = state.rows(
    sql`SELECT id, kind, citation, issuer, held_state, held, detail, declared_at FROM ${NORM} WHERE held_state = 'text' ORDER BY coalesce(place, write_order)`,
  );
  const isWhole = toldOfGone(ctx);
  const isTold = (id: string) => state.sees(ctx, id) || (isWhole && !state.sees(NO_SIGHT, id));
  const lies = new Map<string, Lying[]>();
  for (const row of rows) {
    const id = text(row.id) as C.NormId;
    if (!isTold(id) || !textKnown(state, ctx, row)) continue;
    // Of a text that is kept a correction alone answers, by its own access, whatever of its text was expunged since; and
    // of any other whichever later norm of its line holds it.
    // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
    // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
    const kept = textKept(state, row);
    const correction = kept === true ? correctionOf(state, row) : null;
    const isCorrected = correction !== null && state.sees(ctx, text(correction.id));
    const later = kept === true ? [] : [...after(state, row)].filter((one) => state.sees(ctx, one.id));
    const passages = heldText(row) ?? [];
    const cited = canonical([row.kind, row.citation, row.issuer]);
    const isPlaced = placedIn(state, row);
    const own = passages.filter((one) => !isPlaced(one) || !later.some((next) => within(one, next.text)));
    for (const document of new Set(passages.map((one) => one.document))) {
      if (!isTold(document)) continue;
      const here = passages.filter((one) => one.document === document);
      const places = here.every(isPlaced) ? here.map(({ extent }) => extent as unknown as Extent) : null;
      const stands = !isCorrected && own.some((one) => one.document === document);
      lies.set(document, [...(lies.get(document) ?? []), { id, kind: kindOf(row), kept, stands, places, cited }]);
    }
  }
  return [...lies].map(([document, held]) => ({
    document,
    isGone: isWhole && !state.sees(NO_SIGHT, document),
    held: held.map((norm) => ({
      ...norm,
      named:
        isWhole && norm.kept !== false ? namedTexts(state, key, document, { norm: norm.id, places: norm.places }) : [],
    })),
    marks: marksOf(state, ctx, key, document, true),
    file: held.some((norm) => norm.kept === false) ? fileOf(state, ctx, key, document) : null,
  }));
}
type Source = ReturnType<typeof sourcesOf>[number];
/** How a document stands to each that a norm's text lies in, by its marks. */
const tiesOf = (sources: readonly Source[], one: string, marks: Marks) =>
  sources.map((source) => ({
    ...source,
    tie: source.document === one ? ("document" as const) : tieOf(marks, source.marks),
  }));
/** What somebody declared to be free is that and not another's: of these numbers of runs, those that lie in what the free
 *  norms name in these documents. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
const freeRuns = (
  state: NormsState,
  key: Key,
  sources: readonly Pick<Source, "document" | "held">[],
  among: ReadonlySet<number>,
): ReadonlySet<number> =>
  new Set(
    sources.flatMap(({ document, held }) =>
      held.flatMap(({ kept, stands, places }) =>
        stands && kept === false
          ? [...runsIn((places === null ? null : lettersAt(state, document, places)) ?? [], key.seal, among)]
          : [],
      ),
    ),
  );

/** What a document has of the norms' texts: the runs of theirs that its words have, its letters where any of those was
 *  looked for, and each norm and document of which it reads as all that is named there, though no run of it is kept. */
type Has = {
  readonly marks: Marks;
  readonly tied: ReturnType<typeof tiesOf>;
  readonly letters: readonly string[] | null;
  readonly found: ReadonlySet<number>;
  readonly all: ReadonlySet<string>;
};
const EMPTY: ReadonlySet<number> = new Set();
const lyingAt = (id: string, document: string): string => `${id} ${document}`;

/** The norms' texts as one turn reads them: each norm's own once, and once what each document asked of has of them. */
class Reading {
  readonly #state: NormsState;
  readonly #ctx: CallContext;
  readonly #key: Key;
  readonly #sources: readonly Source[];
  readonly #runs: ReadonlySet<number>;
  readonly #withText: boolean;
  readonly #has = new Map<string, Has>();
  readonly #naming = new Map<Lying, boolean>();
  readonly #parts = new Map<string, readonly number[]>();
  #free: ReadonlySet<number> | null = null;
  #kept: readonly Shared[] | null = null;
  constructor(state: NormsState, ctx: CallContext) {
    [this.#state, this.#ctx, this.#key] = [state, ctx, keyOf(state)];
    this.#sources = sourcesOf(state, ctx, this.#key);
    this.#runs = new Set(
      this.#sources.flatMap(({ held }) => held.flatMap(({ named }) => named.flatMap(({ sample }) => [...sample.runs]))),
    );
    this.#withText = this.#sources.some(({ marks }) => marks.text.size > 0);
  }

  #hasOf(one: string): Has {
    const before = this.#has.get(one);
    if (before !== undefined) return before;
    const marks = marksOf(this.#state, this.#ctx, this.#key, one, this.#withText);
    const tied = tiesOf(this.#sources, one, marks);
    const letters = this.#runs.size === 0 || parseSha256(one).ok ? null : lettersAt(this.#state, one, null);
    const all = tied.flatMap(({ document, held, tie, marks: theirs }) =>
      held.flatMap(({ id, named }) =>
        tie === "document" ||
        meet(marks.text, theirs.text) ||
        meet(marks.text, new Set(named.map(({ digest }) => digest)))
          ? [lyingAt(id, document)]
          : [],
      ),
    );
    const found = letters === null ? EMPTY : runsIn(letters, this.#key.seal, this.#runs);
    const has = { marks, tied, letters, found, all: new Set(all) };
    this.#has.set(one, has);
    return has;
  }
  /** Whether a norm names a document whole. */
  #namesAll(document: string, norm: Lying): boolean {
    const is = this.#naming.get(norm) ?? isAll(this.#state, document, norm);
    this.#naming.set(norm, is);
    return is;
  }
  /** Of the runs kept, those that lie in a text somebody declared to be free, as in a law that a standard repeats: whoever
   *  has them, and from whatever file, has them of that. */
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  #freeOfAll(): ReadonlySet<number> {
    this.#free ??= freeRuns(this.#state, this.#key, this.#sources, this.#runs);
    return this.#free;
  }

  told(asked: readonly string[]): ReadonlyMap<string, readonly C.TextIn[]> {
    const [state, sources] = [this.#state, this.#sources];
    const isWhole = toldOfGone(this.#ctx);
    // Where a norm's document is gone, or the file that it was read in, and nothing kept of its text can be read, any
    // document may hold that, until another entry of the same text says that it is free, or names a document whole by which it is known again.
    // canon:8ghvb1 — Undetermined is a first-class answer
    const isUntold = (isGone: boolean, { kept, named, places }: Source["held"][number]) =>
      (isGone || (isWhole && places === null)) && kept !== false && named.length === 0;
    const unread = new Set(
      sources.flatMap(({ held, isGone }) => held.flatMap((norm) => (isUntold(isGone, norm) ? [norm.cited] : []))),
    );
    const untold = new Set(
      [...unread].filter(
        (cited) =>
          !sources.some(({ document, held, isGone, marks }) =>
            held.some((norm) => {
              if (norm.cited !== cited || !norm.stands) return false;
              if (norm.kept === false) return true;
              return isGone ? norm.named.some(({ digest }) => marks.text.has(digest)) : this.#namesAll(document, norm);
            }),
          ),
      ),
    );
    /** Whether a free norm names a document whole. */
    const isFreeWhole = ({ document, held }: Source): boolean =>
      held.some((norm) => norm.stands && norm.kept === false && this.#namesAll(document, norm));
    /** In how many documents a norm's text lies. */
    const lyingIn = (id: C.NormId) => sources.filter(({ held }) => held.some((norm) => norm.id === id)).length;
    const told = new Map<string, readonly C.TextIn[]>();
    for (const one of sources.length === 0 ? [] : new Set(asked)) {
      const { marks, tied, letters, found } = this.#hasOf(one);
      const sample = letters === null || found.size === 0 ? null : sampleOf(letters, this.#key.seal);
      // Of its own runs those are free too that lie in a free text of the same file.
      const near = tied.filter(({ tie }) => tie !== null && tie !== "address");
      const isFree =
        sample === null
          ? EMPTY
          : new Set([...this.#freeOfAll(), ...freeRuns(state, this.#key, near, new Set(sample.runs))]);
      // Said to be free whole: a free norm names all of this document, or of one it is a copy of or reads the same as.
      const isSaidFree = tied.some(
        (source) =>
          (source.tie === "document" ||
            (source.file !== null && marks.made.has(source.file)) ||
            meet(marks.text, source.marks.text)) &&
          isFreeWhole(source),
      );
      const all = tied.flatMap(({ document, held, tie, isGone, marks: theirs }) =>
        held.flatMap((one): readonly C.TextIn[] => {
          const { named, places: _, cited, ...norm } = one;
          const isRead = tie === "text" || meet(marks.text, new Set(named.map(({ digest }) => digest)));
          const isLikely = () => sample !== null && named.some((of) => isLike(of.sample, sample, found, isFree));
          const any = isUntold(isGone, one) && untold.has(cited) ? "undetermined" : null;
          const by =
            tie === "document" ? tie : isRead ? "text" : isLikely() ? "likeness" : isSaidFree ? null : (tie ?? any);
          if (by === null) return [];
          // Nor is it said of one that is gone what in it the other matches, or whether anything does.
          // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
          if (isGone) return [{ ...norm, by: by === "document" ? by : "undetermined", whole: null }];
          if (!isWhole) return [{ ...norm, by, whole: null }];
          if (norm.kept === false)
            return [{ ...norm, by, whole: by === "document" ? this.#namesAll(document, one) : null }];
          // By its bytes, its origin or its address alone a file says nothing of how much of the text is in it still.
          const digests = new Set(named.map(({ digest }) => digest));
          const its = named.map((of) => of.sample).find(({ runs }) => runs.size > 0);
          const isIn =
            by === "document" || meet(marks.text, theirs.text) || meet(marks.text, digests)
              ? true
              : by === "address" || letters === null || its === undefined
                ? null
                : isNearlyAll(its, found, isFree);
          // Whether some passages are a whole standard, nothing says.
          return [{ ...norm, by, whole: isIn === true && !this.#namesAll(document, one) ? null : isIn }];
        }),
      );
      // Of a text that lies in several documents a whole copy has each of them.
      const isEach = (id: C.NormId) => all.filter((norm) => norm.id === id && norm.whole).length === lyingIn(id);
      const isPart = ({ id, kept, whole }: C.TextIn) => whole === true && kept !== false && !isEach(id);
      if (all.length > 0)
        told.set(
          one,
          all.map((norm) => (isPart(norm) ? { ...norm, whole: null } : norm)),
        );
    }
    return told;
  }

  /** Each norm whose text may be kept inside the team, with where that lies and what is kept of it that is its own. */
  #shared(): readonly Shared[] {
    if (this.#kept !== null) return this.#kept;
    const { kinds } = this.#state;
    const isKept = ({ kind, kept, stands }: Lying) =>
      stands && kept !== false && (kinds.get(kind)?.registration.textKeptInTeam ?? null) !== null;
    const ids = new Set(this.#sources.flatMap(({ held }) => held.filter(isKept).map(({ id }) => id)));
    this.#kept = [...ids].map((id) => {
      const lies = this.#sources.flatMap(({ document, isGone, held }) =>
        held
          .filter((norm) => norm.id === id)
          .map((norm) => ({
            at: lyingAt(id, document),
            its: norm.named.map(({ sample }) => sample).find((sample) => sample.runs.size > 0) ?? null,
            // Of some passages, or of a document that is gone, no more is said than that it may be so.
            isTold: () => !isGone && this.#namesAll(document, norm),
          })),
      );
      const free = this.#freeOfAll();
      const its = new Set(lies.flatMap(({ its: one }) => [...(one?.runs ?? [])].filter((run) => !free.has(run))));
      return { id, lies, its };
    });
    return this.#kept;
  }
  /** What a document has of a norm's own text, by its runs. */
  #partOf(one: string, { id, its }: Shared): readonly number[] {
    const key = `${id} ${one}`;
    const part = this.#parts.get(key) ?? [...this.#hasOf(one).found].filter((run) => its.has(run));
    this.#parts.set(key, part);
    return part;
  }

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  together(out: readonly string[], going: readonly string[]): ReadonlyMap<C.NormId, C.TextShared> {
    const told = new Map<C.NormId, C.TextShared>();
    const reads = (one: string) => this.#hasOf(one);
    if (!going.some((one) => reads(one).found.size > 0 || reads(one).all.size > 0)) return told;
    for (const norm of this.#shared()) {
      const { id, lies } = norm;
      const has = (one: string) =>
        this.#partOf(one, norm).length > 0 || lies.some(({ at, its }) => its === null && reads(one).all.has(at));
      const ours = going.filter(has);
      if (ours.length === 0) continue;
      const among = out.filter(has);
      const gathered = (files: readonly string[]) => ({
        runs: new Set(files.flatMap((one) => this.#partOf(one, norm))),
        all: new Set(files.flatMap((one) => [...reads(one).all])),
      });
      type Gathered = ReturnType<typeof gathered>;
      const [before, now] = [gathered(among), gathered([...among, ...ours])];
      const added = [...now.runs].filter((run) => !before.runs.has(run)).length;
      // A text of which no run is kept is added as a whole.
      const isNew = lies.some((one) => one.its === null && now.all.has(one.at) && !before.all.has(one.at));
      if (added === 0 && !isNew) continue;
      // Of a text that lies in several documents a whole copy has each of them.
      const share = ({ runs, all }: Gathered): boolean | null => {
        const each = lies.map((one) =>
          one.its === null ? all.has(one.at) : isNearlyAll(one.its, runs, this.#freeOfAll()),
        );
        return each.every((is) => is === true) ? true : each.every((is) => is === false) ? false : null;
      };
      const all = share(now);
      const whole = all === true && !lies.every(({ isTold }) => isTold()) ? null : all;
      told.set(id, { adds: added, whole, brings: all === true && share(before) !== true, among });
    }
    return told;
  }
}
type Shared = {
  readonly id: C.NormId;
  readonly lies: readonly { readonly at: string; readonly its: Sample | null; readonly isTold: () => boolean }[];
  readonly its: ReadonlySet<number>;
};

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const normsByDocument: typeof C.normsByDocument = (norms, ctx, asked) =>
  new Reading(NormsState.of(norms).serve(), ctx).told(asked);

export const textsTogether: typeof C.textsTogether = (norms, ctx) => {
  const reading = new Reading(NormsState.of(norms).serve(), ctx);
  return { told: (asked) => reading.told(asked), together: (out, going) => reading.together(out, going) };
};

// ---- whether two places stand apart ----

/** What of a document a place is on, and what part of that: of a picture on a page, that page and its rectangle there; of
 *  an item beside the text, the place it hangs at. `null` where nothing says what else of the document it is near. */
type Spot = { readonly on: string; readonly of: string; readonly area: Rect | null };
function spotOf(place: Extent): Spot | null {
  switch (place.kind) {
    case "pdf-page":
      return { on: "page", of: String(place.page), area: place.rect ?? null };
    case "image":
      return place.page === undefined ? null : { on: "page", of: String(place.page), area: place.rect ?? null };
    case "sheet-cell":
      return { on: "sheet", of: place.sheet.trim(), area: cellsOf(place.cell) };
    case "sheet-range":
      return { on: "sheet", of: place.sheet.trim(), area: cellsOf(place.range) };
    case "slide-shape":
      return { on: "slide", of: String(place.slide), area: null };
    case "doc-para":
      return { on: "paragraph", of: String(place.para), area: null };
    case "doc-table":
      return { on: "table", of: String(place.table), area: null };
    case "envelope":
      return place.at === null ? null : spotOf(place.at);
    default:
      return null;
  }
}

/** Whether two places of one document are known to share nothing. `extentRelation` tells of one inside another alone, and
 *  says of two that overlap what it says of two apart. */
function standApart(one: Extent, other: Extent): boolean {
  if (extentRelation(one, other) !== "disjoint") return false;
  const [a, b] = [spotOf(one), spotOf(other)];
  // Nothing says which paragraphs a table holds, or where a part beside the text hangs.
  if (a === null || b === null || a.on !== b.on) return false;
  if (a.of !== b.of) return true;
  // A part of a page by its rectangle and a run of it can't be told apart; two runs, two shapes or two cells can.
  if (a.area === null && b.area === null) return one.kind === other.kind;
  return a.area !== null && b.area !== null && !overlap(a.area, b.area);
}

/** The cells a range names as a rectangle, whose far edges are past the last. */
function cellsOf(range: string): Rect {
  const at = range
    .replaceAll("$", "")
    .toUpperCase()
    .split(":")
    .map((cell) => {
      const [, letters = "", row = ""] = /^([A-Z]+)(\d+)$/.exec(cell.trim()) ?? [];
      return { column: [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0), row: Number(row) };
    });
  const [columns, rows] = [at.map(({ column }) => column), at.map(({ row }) => row)];
  return [Math.min(...columns), Math.min(...rows), Math.max(...columns) + 1, Math.max(...rows) + 1];
}

/** Whether two rectangles, each by any two opposite corners, share more than an edge. */
const overlap = (a: Rect, b: Rect): boolean =>
  ([0, 1] as const).every((axis) => {
    const [from, to] = [axis, (axis + 2) as 2 | 3];
    return (
      Math.max(Math.min(a[from], a[to]), Math.min(b[from], b[to])) <
      Math.min(Math.max(a[from], a[to]), Math.max(b[from], b[to]))
    );
  });
