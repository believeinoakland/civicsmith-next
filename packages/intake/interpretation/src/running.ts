// One run at one kind of interpretation of a part: its claim, what it asks before each thing it gives another package,
// and what it writes.
import { canonicalExtent, type Extent, extentCovers } from "@civicsmith/found-passages";
import { passageParts } from "@civicsmith/intake-text";
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type Op } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type FoundHeld, foundHeld } from "./found.ts";
import { isOwnText, type UnitGiven } from "./given.ts";
import { runIn, type State, textStands, unitsAt, WHOLE } from "./state.ts";
import { DRAWN, PART_KIND } from "./tables.ts";
import { accept } from "./values.ts";

/** A package this one asks can't answer now, or refuses: tried again once the claim has run out. */
export class Unanswered extends Error {
  readonly code: string;
  constructor(code: string) {
    super(`a package refused (${code})`);
    this.code = code;
  }
}
/** The document went out of use, was read again or was cleared while a run was at it, or the run's claim ran out:
 *  nothing more of it is given or written. */
export class NotHeld extends Error {}

/** How a run ended: done; not done, with why; or to be begun once more, since what it rested on changed. */
export type Ended =
  | { readonly found: number; readonly resolved: number | null }
  | { readonly why: Extract<C.InterpretStands, { readonly stands: "not_done" }>["why"] };

export class Run {
  readonly state: State;
  readonly ctx: CallContext;
  readonly part: number;
  readonly kind: C.InterpretKind;
  readonly document: Id<string>;
  readonly place: Extent;
  /** The reading it rests on, and the instant its claim runs out, by which it is known from any later one. */
  readonly reading: string;
  readonly until: Instant;
  constructor(of: Pick<Run, "state" | "ctx" | "part" | "kind" | "document" | "place" | "reading" | "until">) {
    this.state = of.state;
    this.ctx = of.ctx;
    this.part = of.part;
    this.kind = of.kind;
    this.document = of.document;
    this.place = of.place;
    this.reading = of.reading;
    this.until = of.until;
  }

  /** Whether the document may be told of, and its text is the one the run began with. */
  isTextHeld(): boolean {
    const text = textStands(this.state, this.ctx, this.document);
    return text.ok && text.value.reading.reading === this.reading;
  }
  /** What the document's text is, as long as it is the one the run began with and the claim stands. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  text() {
    const text = textStands(this.state, this.ctx, this.document);
    const isHeld = text.ok && text.value.reading.reading === this.reading && this.state.instant() < this.until;
    if (!isHeld) throw new NotHeld();
    return text.value;
  }
  found(): FoundHeld {
    this.text();
    const found = foundHeld(this.state, this.document);
    if (found === null) throw new NotHeld();
    return found;
  }
  /** Gives another package something, having asked anew whether the document and its reading are as they were. */
  async give<A, T extends JsonValue, K extends string>(op: Op<A, T, K, "authored">, args: A): Promise<T> {
    this.text();
    const given = await call(this.state.given.ops, this.ctx, op, args);
    if (given.ok) return given.value.written;
    this.text();
    throw new Unanswered(given.code);
  }
  /** Writes what the run has so far, as long as the document, its reading and the claim are as they were. */
  write(work: (tx: Transaction) => void): void {
    this.state.transact(this.ctx, (tx) => {
      this.text();
      const [row] = runIn(
        tx,
        sql`SELECT taken_until FROM ${PART_KIND} WHERE part = ${this.part} AND kind = ${this.kind}`,
      );
      if (row?.taken_until !== this.until) throw new NotHeld();
      work(tx);
      return accept(true);
    });
  }
  /** Writes how the run ended, last of all. `may` says whether what it rests on is still so; where it is not, nothing is
   *  written, and the run is begun once more. */
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  end(ended: Ended, may: (tx: Transaction) => boolean = () => true): boolean {
    let isEnded = false;
    this.write((tx) => {
      if (!may(tx)) return;
      isEnded = true;
      const [stands, found, resolved, why] =
        "why" in ended ? ["not_done", null, null, ended.why] : ["done", ended.found, ended.resolved, null];
      runIn(
        tx,
        sql`UPDATE ${PART_KIND} SET stands = ${stands}, since = ${this.state.instant()}, tries = 0, taken_until = NULL, found = ${found}, resolved = ${resolved}, why = ${why} WHERE part = ${this.part} AND kind = ${this.kind}`,
      );
    });
    return isEnded;
  }
}

// ---- what of a part its document's reader was given ----

/** A part as the text held has it. */
export type PartRead = {
  /** Why nothing can be drawn from it, `null` where something may be. */
  readonly why: "place_gone" | "no_text" | "text_given_in_part" | C.ContentUnread | null;
  readonly found: FoundHeld;
  readonly isWhole: boolean;
  /** Whether something read at a place stands in the part. */
  readonly holds: (place: Extent) => boolean;
  /** Whether the reader of the document's kind was given all the text there is at a place. */
  readonly givenAll: (place: Extent) => boolean;
};

export function partRead(run: Run): PartRead {
  const { state, ctx, document, place } = run;
  const found = run.found();
  const isWhole = place.kind === "document";
  const read = passageParts(state.given.text, ctx, document, place);
  const units = read.ok ? [...(read.value as Iterable<unknown> as Iterable<UnitGiven>)] : [];
  const own = new Set(units.filter(isOwnText).map((unit) => canonicalExtent(unit.place)));
  let before: ReadonlySet<string> | null = null;
  /** The units given before the first that wasn't given whole. */
  const beforeCut = (cutAt: Extent): ReadonlySet<string> => {
    if (before !== null) return before;
    const met = new Set<string>();
    const cut = canonicalExtent(cutAt);
    for (const unit of unitsAt(state, ctx, document, WHOLE) ?? []) {
      const canonical = canonicalExtent(unit.place);
      if (canonical === cut) break;
      met.add(canonical);
    }
    before = met;
    return met;
  };
  const givenAll = (at: Extent): boolean => {
    if (!found.ofPart) return true;
    if (at.kind === "document") return false;
    const there = passageParts(state.given.text, ctx, document, at);
    // The document no longer has the place, so nothing there is missing.
    if (!there.ok) return there.code === "place_outside";
    if (there.value.read !== "whole") return false;
    const { cutAt } = found;
    return (
      cutAt === null ||
      [...(there.value as Iterable<unknown> as Iterable<UnitGiven>)].every(
        (unit) => !isOwnText(unit) || beforeCut(cutAt).has(canonicalExtent(unit.place)),
      )
    );
  };
  // A reader's things stand at a page and not at a spot on it, as the text of a table there is its page's; so a
  // rectangle holds what its page names, and not nothing.
  const isOnPage = (at: Extent): boolean =>
    place.kind === "pdf-page" &&
    place.rect !== undefined &&
    at.kind === "pdf-page" &&
    at.rect === undefined &&
    at.page === place.page;
  const why = (): PartRead["why"] => {
    if (!read.ok && read.code === "place_outside") return "place_gone";
    if (units.length === 0) return "no_text";
    // The words of a picture beside the text, and the envelope's, are given to no reader of a kind.
    if (own.size === 0) return "text_given_in_part";
    return found.why;
  };
  return {
    why: why(),
    found,
    isWhole,
    holds: (at) => isWhole || own.has(canonicalExtent(at)) || extentCovers(place, at) || isOnPage(at),
    givenAll,
  };
}

// ---- what was drawn ----

/** One thing drawn from a part, as `DRAWN` has it. */
export type Drawn = {
  readonly mark: string;
  readonly given: JsonValue;
  readonly place: Extent;
  readonly held: string;
  readonly thing: number | null;
};
/** Writes what was drawn in place of what the same thing had before; a link's several files each stand. */
export function writeDrawn(run: Run, tx: Transaction, drawn: Iterable<Drawn>): void {
  const { document, part, kind } = run;
  for (const { mark, given, place, held, thing } of drawn) {
    const only = kind === "agenda_files" ? held : null;
    runIn(
      tx,
      sql`DELETE FROM ${DRAWN} WHERE part = ${part} AND kind = ${kind} AND mark = ${mark} AND (${only} IS NULL OR held = ${only})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${DRAWN} (document, part, stated, kind, mark, given, place, held, thing, gone) VALUES (${document}, ${part}, '', ${kind}, ${mark}, ${JSON.stringify(given)}, ${JSON.stringify(place)}, ${held}, ${thing}, 0)`,
    );
  }
}
/** The most things that one call marks as no longer given. */
const MARKED = 500;
/** Has the package that holds what was drawn from the part before mark what the reading held no longer gives, but for
 *  what stood where that reading's reader was not given all the text, of which it says nothing. What another part that
 *  was interpreted from this reading still gives is no such thing. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export async function markGone(
  run: Run,
  { givenAll }: PartRead,
  isStill: (drawn: Pick<Drawn, "mark" | "place" | "held" | "thing">) => boolean,
  tell: (rows: readonly { readonly given: JsonValue; readonly held: string }[]) => Promise<unknown>,
): Promise<void> {
  const { state, part, kind, document } = run;
  const isGivenElsewhere = (mark: string): boolean =>
    state.rows(
      sql`SELECT 1 AS held FROM ${DRAWN} d JOIN ${PART_KIND} k ON k.part = d.part AND k.kind = d.kind WHERE d.document = ${document} AND d.stated = '' AND d.kind = ${kind} AND d.mark = ${mark} AND d.part <> ${part} AND d.gone = 0 AND k.stands <> 'waiting' LIMIT 1`,
    ).length > 0;
  const gone = state
    .rows(
      sql`SELECT n, mark, given, place, held, thing FROM ${DRAWN} WHERE part = ${part} AND kind = ${kind} AND gone = 0`,
    )
    .map((row: Row) => ({
      n: Number(row.n),
      mark: String(row.mark),
      given: JSON.parse(String(row.given)) as JsonValue,
      place: JSON.parse(String(row.place)) as Extent,
      held: String(row.held),
      thing: row.thing === null ? null : Number(row.thing),
    }))
    .filter((row) => !isStill(row) && givenAll(row.place) && !isGivenElsewhere(row.mark));
  for (let from = 0; from < gone.length; from += MARKED) {
    const some = gone.slice(from, from + MARKED);
    await tell(some);
    run.write((tx) => {
      for (const { n } of some) runIn(tx, sql`UPDATE ${DRAWN} SET gone = 1 WHERE n = ${n}`);
    });
  }
}
