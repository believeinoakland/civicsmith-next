// The end of a reading: the kind judged over the whole, its reader run, and what that found landed and told in the log.
import { formatRows } from "@civicsmith/found-formats";
import { languageWords } from "@civicsmith/found-jurisdictions";
import type { Stretch } from "@civicsmith/found-recognisers";
import { stateContentHash } from "@civicsmith/intake-capture";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { appendLook, type LookGiven } from "@civicsmith/slice-looks";
import type * as C from "../../contract.ts";
import { isUnreadFor } from "../body.ts";
import { contactsIn } from "../contacts.ts";
import { coverageAt } from "../coverage.ts";
import { documentRow, lookStands, readingRow } from "../documents.ts";
import { mayLand } from "../landing.ts";
import {
  type ContentRow,
  clearNames,
  contentRow,
  contentStanding,
  landNames,
  type NameFound,
  type NameStretch,
  putContent,
  putFactsFound,
  type WordsAt,
} from "../names.ts";
import { WHOLE } from "../places.ts";
import { type Held, owe } from "../queue.ts";
import type { State } from "../state.ts";
import type { BodyOf, UnitOrder } from "../units.ts";
import { accept, BATCH_BYTES, BATCH_UNITS, bytesIn, KIND_CHARACTERS, must, refuse, STEP_TRIES } from "../values.ts";
import {
  givenUp,
  isOlder,
  type JudgedKind,
  judge,
  jurisdictionOf,
  profileRefused,
  sourceOf,
  WITHOUT_PDF_WORKER,
} from "./judging.ts";
import { cleaner, type Facts, type Found, type Kind, type Read, type Thing } from "./kind.ts";
import { digestsOf, hasMachineText, type Source, unitAt } from "./source.ts";

/** What the end of a reading keeps of its kind: the row to write, the digest to state of the document, and what is said of
 *  the reader's run in the log. */
export type KindRead = {
  readonly row: ContentRow;
  readonly digest: { readonly of: "text" | "dataset"; readonly digest: Sha256Hex } | null;
  readonly names: number;
  /** Whether the reader found anything, a name or a fact of the document whole. */
  readonly found: boolean;
  readonly bound: { readonly bound: C.TextLookBound; readonly limit: number } | null;
};

/** Runs a kind's reader. Whatever it throws, the document's text stands, and only its content was not read. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export async function readBy(state: State, kind: Kind, source: Source): Promise<Read> {
  if (kind.read === null) return { ok: false, why: "no_reader" };
  const isCut = kind.takes === null ? source.own.isCut : source.file?.isCut === true || source.own.isCut;
  if (isCut && !kind.readsPart) return { ok: false, why: "reader_failed" };
  if (kind.takes === "markup" && source.markup === null) return { ok: false, why: "reader_failed" };
  try {
    return await kind.read(source, jurisdictionOf(state));
  } catch {
    return { ok: false, why: "reader_failed" };
  }
}
/** Whether a reader was given the first part alone of what it takes. */
export const wasCut = (kind: Kind | null, source: Source): boolean =>
  source.own.isCut || (kind?.takes === "markup" && source.file?.isCut === true);

/** How far a reader that was cut was given the text, which nothing says where its file was cut. */
const throughOf = ({ file, own }: Source): UnitOrder | "unknown" =>
  file?.isCut === true ? "unknown" : (own.through ?? "unknown");

/** Why nothing was read of a document whose kind nobody told. */
function whyUnread(state: State, { profile, broke }: JudgedKind): C.ContentUnread {
  const { why } = profile.kind;
  if (why === "no_text" || why === "text_undetermined") return why;
  if (broke) return "reader_failed";
  return languageWords(state.given.view()).ok ? "no_reader" : "words_lacking";
}

/** Judges the kind again over the whole body, runs the kind's reader over it, and lands what it names in batches of its
 *  own under the body's next run, each asking `mayLand` as every landing does. It alone writes `ofPart`: the body has
 *  text missing that is no picture's (`coverageAt`), or is more than the reader takes. `null` where the claim or
 *  the use was lost, and the reading stops where it stands: nothing is moved here, and whoever called stands down, naming
 *  the step (`standDown`). `unreachable` where the document's file can't be got for now: the try failed, and another may
 *  pass. It may be run again after a stop, and then comes to the same.
 *  `reading/` calls it once the last piece landed, as a step with tries of its own, before the transaction that ends
 *  the reading; `end` says that the step was spent, and gives the reader as failed without running it. */
export async function readKind(
  state: State,
  ctx: CallContext,
  held: Held,
  of: BodyOf,
  end: boolean,
): Promise<KindRead | "unreachable" | null> {
  const before = contentRow(state, of);
  if (!mayLand(state, ctx, held).may) return null;
  const run = (before?.run ?? 0) + 1;
  const profile = before?.profile ?? profileRefused(state, { why: "format-undetermined", detail: "" }, null);
  const digest = digestsOf(state, of, profile.format.format).own;
  const { others } = coverageAt(state, of, WHOLE, true).missing;
  // What an attempt that was cut off landed under this run goes first, since this one may name fewer.
  for (;;) {
    const cleared = lands(state, ctx, held, (tx) => clearNames(state, tx, of, run, BATCH_UNITS));
    if (cleared === null) return null;
    if (!cleared) break;
  }
  if (end) {
    const content = { type: profile.kind.type, why: "reader_failed", ofPart: others, factsMachineRead: false } as const;
    const row = { profile, content, run, madeBy: givenUp() };
    return { row, digest, names: 0, found: false, bound: { bound: "step_tries", limit: STEP_TRIES } };
  }

  const source = await sourceOf(state, ctx, of, profile.format.format);
  if (source === null || source === "unreachable") return source;
  const judged = await judge(state, source, profile.format);
  const { kind, madeBy } = judged;
  const read: Read = kind === null ? { ok: false, why: whyUnread(state, judged) } : await readBy(state, kind, source);
  const isCut = wasCut(kind, source);
  const bound = isCut ? ({ bound: "text_given_in_part", limit: KIND_CHARACTERS } as const) : null;
  const found = read.ok && kind !== null ? foundIn(state, kind, read.reading, source) : null;
  const why = read.ok ? (found === null ? "reader_failed" : null) : read.why;
  const content = {
    ...{ type: kind?.type.key ?? null, why, ofPart: others || isCut },
    factsMachineRead: found !== null && hasMachineText(source.own),
    ...(isCut ? { through: throughOf(source) } : {}),
  };
  const row: ContentRow = { profile: judged.profile, content, run, madeBy };
  const names = found?.names ?? [];
  let landed = 0;
  for (const batch of batches(names)) {
    const from = landed;
    if (lands(state, ctx, held, (tx) => landNames(state, tx, { ...of, run }, from, batch) ?? true) === null)
      return null;
    landed += batch.length;
  }
  const facts = found?.facts ?? {};
  if (lands(state, ctx, held, (tx) => putFactsFound(state, tx, of, run, facts) ?? true) === null) return null;
  return { row, digest, names: names.length, found: names.length > 0 || saysAnything(facts), bound };
}
/** Whether any fact holds more than that nothing was found. */
const saysAnything = (facts: Facts): boolean =>
  Object.values(facts).some((one) => {
    if (one === null || one === false || one === 0 || one === "") return false;
    return typeof one !== "object" || Object.keys(one).length > 0;
  });

/** Writes one batch where it still may land; `null`, writing nothing, where it may not. */
function lands<T>(state: State, ctx: CallContext, held: Held, write: (tx: Transaction) => T): T | null {
  const done = state.transact(null, (tx) =>
    mayLand(state, ctx, held).may ? accept(write(tx)) : refuse("may_not_land"),
  );
  return done.ok ? done.value : null;
}
function* batches(names: readonly NameFound[]): Generator<readonly NameFound[]> {
  let batch: NameFound[] = [];
  let bytes = 0;
  for (const one of names) {
    const size = bytesIn(JSON.stringify(one));
    if (batch.length > 0 && (batch.length >= BATCH_UNITS || bytes + size > BATCH_BYTES)) {
      yield batch;
      batch = [];
      bytes = 0;
    }
    batch.push(one);
    bytes += size;
  }
  if (batch.length > 0) yield batch;
}

// ---- what a reader found, as it is kept ----

type Kept = { readonly names: readonly NameFound[]; readonly facts: Facts };
/** What a reading tells, without telephone numbers and streets, each thing with its places and whether a machine read any
 *  of it from a picture. `null` where the reading can't be told, which is the reader's failure too. */
export function foundIn(state: State, kind: Kind, reading: unknown, source: Source): Kept | null {
  let told: Found;
  try {
    told = kind.told(reading, source, jurisdictionOf(state));
  } catch {
    return null;
  }
  const contacts = contactsIn(state);
  const clean = cleaner(contacts, source.origin.address);
  const places = placesOf(told.things, source);
  const names = told.things.map((one, i): NameFound => {
    clean.leftOut();
    const key = clean.key(one.key);
    const label = one.label === null ? null : clean.text(one.label);
    const facts = clean.value(one.facts) as Facts;
    const line = kind.mayName ? lineOf(source, one) : null;
    const inLine = line === null ? null : contacts(line);
    // Some readers leave a number out by themselves and say nothing of it.
    const left = [
      ...clean.leftOut(),
      ...(inLine?.phone === true ? ["phone"] : []),
      ...(inLine?.street === true ? ["street_address"] : []),
    ];
    return {
      ...{ kind: one.kind, key, label: label === "" ? null : label, facts: withLeftOut(facts, left) },
      places: places[i]?.places ?? [],
      machineRead: places[i]?.machineRead ?? false,
      ...(one.stretches === undefined ? {} : { stretches: one.stretches.map((each) => stretchIn(source, each)) }),
      ...(one.label === null || label === one.label ? {} : uncutIn(source, one.label, places[i]?.units ?? [])),
    };
  });
  const facts = clean.value(told.facts) as Facts;
  return { names, facts: withLeftOut(facts, [...(told.leftOut ?? []), ...clean.leftOut()]) };
}
/** The line that a thing was read from, by its label; `null` where that can't be told. */
function lineOf({ own }: Source, { units, label }: Thing): string | null {
  const [unit] = units ?? [];
  if (unit === undefined || label === null) return null;
  const lines = own.text.slice(own.from[unit], own.to[unit]).split("\n");
  return lines.find((line) => line.includes(label)) ?? (lines.length === 1 ? (lines[0] ?? null) : null);
}
/** Where a label stands in the text as its reader gave it, in one of the units it was read in or running over it; nothing
 *  where it doesn't stand there word for word. */
function uncutIn({ own }: Source, label: string, units: readonly number[]): Pick<NameFound, "uncut"> {
  for (const one of units) {
    const from = Math.max(0, (own.from[one] ?? 0) - label.length);
    const found = own.text.slice(from, (own.to[one] ?? 0) + label.length).indexOf(label);
    const first = found < 0 ? null : unitAt(own, from + found);
    if (first === null) continue;
    const [begins, ends] = [from + found, from + found + label.length];
    const uncut: WordsAt[number][] = [];
    for (let i = first; (own.from[i] ?? ends) < ends; i += 1) {
      const [unit, start, end] = [own.units[i]?.unit, own.from[i] ?? 0, own.to[i] ?? 0];
      if (unit !== undefined) uncut.push({ unit, from: Math.max(0, begins - start), to: Math.min(ends, end) - start });
    }
    return { uncut };
  }
  return {};
}
/** A stretch by the units its lines begin in, since those keep their numbers for as long as the text stands. */
function stretchIn({ own }: Source, { opens, keyed, ends }: Stretch): NameStretch {
  const at = (offset: number): NameStretch["keyed"] => {
    const i = unitAt(own, offset);
    const unit = i === null ? undefined : own.units[i];
    return i === null || unit === undefined ? null : { unit: unit.unit, at: offset - (own.from[i] ?? 0) };
  };
  return {
    opens: opens === null ? null : at(opens),
    keyed: at(keyed),
    ...(ends === undefined ? {} : { ends: at(ends) }),
  };
}
const withLeftOut = (facts: Facts, left: readonly string[]): Facts =>
  left.length === 0 ? facts : { ...facts, leftOut: [...new Set(left)] };

/** The most characters searched, all things together, for where those stand that their reader places nowhere. */
const SEARCHED_MOST = 200_000_000;
/** Where each thing was read. One its reader places nowhere is where its label stands word for word, if in one unit alone.
 *  A machine read of it what it read of any unit from where the thing begins up to where the next does, since no reader
 *  says from which line it has a fact; of a thing placed nowhere, what it read of the whole. */
function placesOf(
  things: readonly Thing[],
  { own }: Source,
): readonly {
  readonly places: C.Named["places"];
  readonly machineRead: boolean;
  readonly units: readonly number[];
}[] {
  const isMachine = hasMachineText(own);
  let searched = 0;
  const standing = (label: string | null): readonly number[] => {
    if (label === null || label.trim() === "" || searched > SEARCHED_MOST) return [];
    searched += own.text.length;
    const in_: number[] = [];
    for (let at = own.text.indexOf(label); at >= 0; ) {
      const unit = unitHolding(own, at, at + label.length);
      if (unit !== null) in_.push(unit);
      if (unit === null || in_.length > 1) return [];
      at = own.text.indexOf(label, own.to[unit] ?? own.text.length);
    }
    return in_;
  };
  const units = things.map(({ units: read, label }) => read ?? standing(label));
  const firsts = [...new Set(units.flatMap(([first]) => (first === undefined ? [] : [first])))].sort((a, b) => a - b);
  const nextAfter = new Map(firsts.map((first, i) => [first, firsts[i + 1] ?? own.units.length]));
  // How many units before each were read by a machine, so that a stretch is judged at once.
  const read: number[] = [0];
  if (isMachine) for (const one of own.units) read.push((read.at(-1) ?? 0) + (one.machineRead ? 1 : 0));
  return units.map((some) => {
    const [first, ...others] = some;
    const places = some.flatMap((unit) => own.units[unit]?.place ?? []);
    const distinct = new Map(places.map((place) => [JSON.stringify(place), place]));
    const stretch = first === undefined ? isMachine : (read[nextAfter.get(first) ?? first] ?? 0) > (read[first] ?? 0);
    const machineRead = isMachine && (stretch || others.some((unit) => own.units[unit]?.machineRead === true));
    return { places: [...distinct.values()], machineRead, units: some };
  });
}
/** The unit that holds a stretch of the text whole, `null` for one that runs over several. */
function unitHolding({ from, to }: Source["own"], start: number, end: number): number | null {
  let low = 0;
  let high = from.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if ((from[middle] ?? 0) <= start) low = middle;
    else high = middle - 1;
  }
  return (from[low] ?? 0) <= start && end <= (to[low] ?? 0) ? low : null;
}

// ---- in the transaction that ends the reading ----

/** Keeps what `readKind` answered, in the transaction that ends the reading, once `judgeComplete` has judged it: the row,
 *  the digest stated to capture, the look at the level of meaning (`lookStands`), and the clearing owed of the names of
 *  the run before. */
export function kindEnded(state: State, tx: Transaction, ctx: CallContext, of: BodyOf, read: KindRead): void {
  const { document, body } = of;
  const before = contentRow(state, of)?.run ?? 0;
  putContent(tx, of, read.row);
  if (before > 0 && before !== read.row.run)
    owe(state, tx, { document, kind: "clearing", about: `names:${body}:${before}` });
  if (read.digest !== null)
    must(stateContentHash(state.given.capturing, tx, ctx, document, read.digest), "a document's content hash");
  const row = documentRow(state, document);
  if (row === null) throw new TypeError("acquisition: a kind was read of a document not taken up");
  must(appendLook(state.given.looks, tx, ctx, lookOf(state, row, read)), "a look at what a document names");
}
/** One look for each run of a reader. That there is no reader, that it failed or that nothing could be read is a look
 *  that couldn't tell; only a reader that was given the whole and found nothing says that nothing is there. */
// canon:arfq6z — What each level's looks record
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
function lookOf(state: State, row: NonNullable<ReturnType<typeof documentRow>>, read: KindRead): LookGiven {
  const { content } = read.row;
  const why = content?.why ?? null;
  const isPart = content?.ofPart === true;
  const lookState =
    why !== null
      ? "looked_indeterminate"
      : read.found
        ? isPart
          ? "partial"
          : "present"
        : isPart
          ? "looked_indeterminate"
          : "looked_absent";
  const names = lookState === "present" || lookState === "partial";
  return {
    ...{ at: state.instant(), level: "meaning", authority: { kind: "extraction", document: row.document } },
    ...{ subject: { kind: "capture", capture: row.capture }, state: lookState, governed: false },
    condition: why as LookGiven["condition"],
    bound: read.bound as LookGiven["bound"],
    result: names ? { kind: "capture", capture: row.capture } : null,
    change: null,
    detail: { code: "content_read", values: { stands: lookStands(row) } } as unknown as LookGiven["detail"],
  };
}

/** Whether this copy's readers would judge or read a document otherwise than it was: made by earlier versions, or refused,
 *  or its rest left unread, for want of a reader that is here now. */
export function readersNewer(state: State, document: string): boolean {
  const row = documentRow(state, document);
  const held = row === null ? null : contentStanding(state, row);
  if (row === null || held === null) return false;
  if (row.state !== "not_read") {
    const { body } = row;
    const isShort = body !== null && isUnreadFor(state, { document: row.document, body }, "no-pdf-worker");
    return isOlder(held) || (state.given.pdf !== null && isShort);
  }
  const why = row.reading === null ? null : (readingRow(state, row.reading)?.why ?? null);
  if (why?.why === "encrypted")
    return state.given.pdf !== null && held.madeBy?.pdf_worker === WITHOUT_PDF_WORKER.pdf_worker;
  if (why?.why !== "no-reader") return false;
  return formatRows.some(({ format, readBy }) => String(format) === String(why.format) && readBy !== null);
}
