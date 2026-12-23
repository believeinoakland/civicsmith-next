// The words at a place: its pieces put together as one text, what each stretch of it is, and their digest, however long
// they are and with no more of them held at once than are kept.
import type { UnitKind } from "@civicsmith/found-formats";
import type { Extent } from "@civicsmith/found-passages";
import type { PassagePart } from "@civicsmith/intake-acquisition";
import { type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import type { WordStretch } from "../contract.ts";
import { isWider, keyOf } from "./places.ts";
import { utf8 } from "./platform.ts";
import { bit, headOf, isSet, json, KEPT_WORDS_MAX, written } from "./values.ts";

/** One piece of a text, wherever it came from. */
export type Part = Pick<PassagePart, "says" | "text" | "hidden" | "machineRead"> & {
  readonly kind: UnitKind | null;
  readonly place: Extent;
};

/** The words of a place, put together: how many characters there are; their digest, `null` where there are none; the
 *  first of them, as many as are kept, with what each stretch is; and what holds of them all. */
export interface Gathered {
  readonly characters: number;
  readonly digest: Sha256Hex | null;
  readonly head: string;
  readonly stretches: readonly WordStretch[];
  /** The one kind of part they are, or `null` where there are several or it is not known. */
  readonly part: UnitKind | null;
  readonly hidden: boolean;
  readonly machineRead: boolean;
  /** The form a person reads of the one unit that is the place itself, `null` where no unit is just that place. */
  readonly ref: string | null;
  /** Whether any of them are of a part wider than the place. */
  readonly wider: boolean;
}

type Loose = { readonly run?: number; readonly element?: string };

/** What tells a run of a long element from the others of it: the element, and which run it is. */
function runOf(place: Extent): { readonly element: string; readonly run: number } | null {
  const { ref: _, ...rest } = place;
  const { run, element, ...where } = rest as Loose;
  if (run !== undefined) return { element: written(where), run };
  const [, base, part] = element?.match(/^(.*), part (\d+)$/) ?? [];
  if (element === undefined) return null;
  return { element: written({ ...where, element: base ?? element }), run: part === undefined ? 1 : Number(part) };
}

/** What stands between two pieces that follow each other: nothing between two runs of one element, whose texts joined
 *  are the element's, and else a line's end. */
function between(before: Extent | null, place: Extent): "" | "\n" {
  if (before === null) return "";
  const [one, other] = [runOf(before), runOf(place)];
  return one !== null && other !== null && one.element === other.element && other.run > one.run ? "" : "\n";
}

/** The pieces, each with what stands before it. */
export function* joined(parts: Iterable<Part>): Generator<{ readonly before: "" | "\n"; readonly part: Part }> {
  let last: Extent | null = null;
  for (const part of parts) {
    yield { before: between(last, part.place), part };
    last = part.place;
  }
}

const alike = (one: WordStretch, part: Part): boolean =>
  one.part === part.kind &&
  one.says === part.says &&
  one.hidden === part.hidden &&
  one.machineRead === part.machineRead;

/** Puts the pieces of a place together, given one after another. A stretch holds what stands after it up to the next, so
 *  that together they cover all the words. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export class Gatherer {
  readonly #place: Extent;
  readonly #most: number;
  readonly #hash = startSha256();
  readonly #kinds = new Set<UnitKind | null>();
  readonly #head: string[] = [];
  readonly #stretches: WordStretch[] = [];
  #characters = 0;
  #kept = 0;
  #count = 0;
  #isFull = false;
  #hidden = false;
  #machineRead = false;
  #wider = false;
  #last: Extent | null = null;

  constructor(place: Extent, most: number = KEPT_WORDS_MAX) {
    this.#place = place;
    this.#most = most;
  }

  add(part: Part): void {
    const before = between(this.#last, part.place);
    this.#last = part.place;
    this.#count += 1;
    this.#kinds.add(part.kind);
    this.#hidden ||= part.hidden;
    this.#machineRead ||= part.machineRead;
    this.#wider ||= isWider(this.#place, part.place);
    this.#hash.update(utf8(before + part.text));
    this.#characters += before.length + part.text.length;
    if (!this.#isFull) this.#keep(before, part);
  }

  #keep(before: "" | "\n", part: Part): void {
    const all = before + part.text;
    const text = headOf(all, this.#most - this.#kept);
    // Once a character is left out nothing after it is of these words, however short.
    this.#isFull = text.length < all.length;
    if (text === "") return;
    this.#head.push(text);
    const stretches = this.#stretches;
    const last = stretches.at(-1);
    const begins = this.#kept + (last === undefined ? 0 : before.length);
    this.#kept += text.length;
    if (last !== undefined && (alike(last, part) || text.length <= before.length))
      stretches[stretches.length - 1] = { ...last, to: this.#kept };
    else {
      if (last !== undefined) stretches[stretches.length - 1] = { ...last, to: begins };
      const { kind, says, hidden, machineRead } = part;
      stretches.push({ from: begins, to: this.#kept, part: kind, says, hidden, machineRead });
    }
  }

  all(): Gathered {
    const [part = null] = this.#kinds;
    const only = this.#count === 1 ? this.#last : null;
    return {
      characters: this.#characters,
      digest: this.#characters === 0 ? null : this.#hash.digest(),
      head: this.#head.join(""),
      stretches: this.#stretches,
      part: this.#kinds.size === 1 ? part : null,
      hidden: this.#hidden,
      machineRead: this.#machineRead,
      ref: only !== null && keyOf(only) === keyOf(this.#place) ? only.ref : null,
      wider: this.#wider,
    };
  }
}

export function gather(parts: Iterable<Part>, place: Extent, most: number = KEPT_WORDS_MAX): Gathered {
  const gatherer = new Gatherer(place, most);
  for (const part of parts) gatherer.add(part);
  return gatherer.all();
}

/** One text of one kind, as `gather` puts pieces together. */
export const gatherOne = (text: string, place: Extent, kind: UnitKind | null): Gathered =>
  gather([{ kind, says: "document", place, text, hidden: false, machineRead: false }], place);

// ---- stretches as a row keeps them ----

type Stored = readonly [to: number, part: UnitKind | null, envelope: 0 | 1, hidden: 0 | 1, machine: 0 | 1];

export const storedStretches = (stretches: readonly WordStretch[]): string =>
  written(
    stretches.map(
      (one): Stored => [one.to, one.part, bit(one.says === "envelope"), bit(one.hidden), bit(one.machineRead)],
    ),
  );

export function stretchesFrom(row: unknown): readonly WordStretch[] {
  let from = 0;
  return json<readonly Stored[]>(row).map(([to, part, envelope, hidden, machine]) => {
    const stretch: WordStretch = {
      from,
      to,
      part,
      says: isSet(envelope) ? "envelope" : "document",
      hidden: isSet(hidden),
      machineRead: isSet(machine),
    };
    from = to;
    return stretch;
  });
}

/** The words and their stretches, cut to so many characters. */
export function cutTo(
  words: string,
  stretches: readonly WordStretch[],
  most: number,
): { readonly words: string; readonly stretches: readonly WordStretch[] } {
  const head = headOf(words, most);
  if (head.length === words.length) return { words, stretches };
  return {
    words: head,
    stretches: stretches
      .filter(({ from }) => from < head.length)
      .map((one) => (one.to > head.length ? { ...one, to: head.length } : one)),
  };
}

// ---- a quotation ----

const spaced = (text: string): string => text.replace(/\s+/gu, " ");

/** Looks for words in a text given piece after piece, letter for letter but for its spacing. No more of the text is held
 *  at once than the words may stand across. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
export class QuoteFinder {
  readonly #wanted: string;
  #held = "";
  #last: Extent | null = null;
  #isFound = false;

  constructor(quote: string) {
    this.#wanted = spaced(quote).trim();
  }

  add({ place, text }: Part): void {
    if (this.#isFound || this.#wanted === "") return;
    const held = spaced(this.#held + between(this.#last, place) + text);
    this.#last = place;
    this.#isFound = held.includes(this.#wanted);
    this.#held = held.slice(Math.max(0, held.length - this.#wanted.length));
  }

  get isFound(): boolean {
    return this.#isFound;
  }
}
