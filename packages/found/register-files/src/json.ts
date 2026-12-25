// Where a record of JSON ends, and which of a text's lists is one of records. All that is carried is plain data.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { FieldParted, RecordParted } from "../contract.ts";
import { type JsonMeets, type JsonPlace, JsonTokens, type TokenState } from "./json-tokens.ts";
import { RECORD_CHARS_MAX } from "./limits.ts";

/** An element longer than a record may be, whose text is not held: where it begins and ends, and the place after it. */
type Long = { readonly from: number; readonly to: number; readonly line: number; readonly place: JsonPlace };

/** A list met while it isn't known which one the records are: where it begins, past its bracket; whether it may be the
 *  one, will do, or isn't; how many elements ended in it, and which of them were too long. */
type Met = {
  readonly at: number;
  readonly place: JsonPlace;
  may: "be" | "do" | "not";
  elements: number;
  readonly long: Long[];
};

/** What is open around a place: a list, or an object, and whether that is an element of a list; and where it begins. */
type Open = { readonly list: Met | null; readonly isElement: boolean; readonly from: number; readonly line: number };

/** A part of the text that is held. */
type Held = { readonly from: number; readonly text: string };

/** The record in which it was told which list the records are, where that is too long, and the place reached in it. */
type Within = {
  readonly from: number;
  readonly line: number;
  readonly depth: number;
  readonly at: number;
  readonly place: JsonPlace;
};

/** A list or an object of the record that is being read. */
type Part =
  | { readonly isList: true; readonly items: JsonValue[] }
  | { readonly isList: false; name: string; readonly entries: [string, JsonValue][] };

type Seeking = {
  readonly kind: "seeking";
  /** What is open, the text itself first, as the list of the values that stand in it one after another. */
  readonly open: Open[];
  /** The line on which the value of the text itself that is being read began. */
  outerLine: number;
  /** Whether one of the text's own values is a record that will do, and whether a list was met that is empty. */
  hasRecord: boolean;
  hasEmpty: boolean;
  /** The first list met that will do. */
  found: Met | null;
  /** What is held of the text. */
  held: readonly Held[];
  within: Within | null;
};

/** Where a list of records can be read on from: between two of them, or past the list's end. */
export type RecordsPlace = { readonly tokens: JsonPlace; readonly isOver: boolean };

type Reading = {
  readonly kind: "reading";
  // The record being read: how much is open in it, its parts from the outermost in, `null` once it is too long, and where
  // it began.
  within: number;
  parts: Part[] | null;
  from: number;
  line: number;
  /** The place after the last record, or past the list after the last thing that ended. */
  begun: { readonly at: number; readonly place: RecordsPlace };
};

type State = { readonly how: Seeking | Reading; readonly tokens: TokenState };

const readingFrom = (at: number, place: RecordsPlace): Reading => ({
  kind: "reading",
  within: 0,
  parts: null,
  from: at,
  line: place.tokens.line,
  begun: { at, place },
});

/** Reads the records of one list of a text: the first whose records have a field, or the first that has any.
 *
 *  The text itself is a list too, of the values that stand in it one after another, a record to a line. It is that where
 *  another value follows its first, or where it is a record alone and holds no list of records, nor an empty one, which
 *  is an answer that lists nothing. An object with a line's end within it is no record to a line.
 *
 *  Which list it is may show only further on: of two, the outer comes first, and a source leaves a field out where it is
 *  empty. So the text of the lists that may be the one is held, and is read again once that is known. An element that is
 *  too long for a record is not held, only where it stands; a list that is in the midst of one stands back for a list
 *  after it that will do. A list whose other elements are together as long as a record may be, and that shows no record
 *  with the field in them, isn't the one. */
export class JsonRecords implements JsonMeets {
  readonly #having: string | null;
  readonly #give: (record: RecordParted) => void;
  #tokens: JsonTokens;
  #how: Seeking | Reading;
  #isKnown = false;

  constructor(having: string | null, from: State | RecordsPlace | null, give: (record: RecordParted) => void) {
    this.#having = having;
    this.#give = give;
    if (from === null) {
      this.#tokens = new JsonTokens(this, null);
      const text: Met = { at: 0, place: this.#tokens.place, may: "be", elements: 0, long: [] };
      this.#how = {
        kind: "seeking",
        open: [{ list: text, isElement: false, from: 0, line: 1 }],
        outerLine: 1,
        hasRecord: false,
        hasEmpty: false,
        found: null,
        held: [],
        within: null,
      };
    } else if ("how" in from) {
      this.#tokens = new JsonTokens(this, from.tokens);
      this.#how = from.how;
    } else {
      this.#tokens = new JsonTokens(this, { at: 0, ...from.tokens });
      this.#how = readingFrom(0, from);
    }
  }

  /** All that is carried. */
  get state(): State {
    return { how: this.#how, tokens: this.#tokens.state };
  }

  /** Where the list can be read on from, `null` while it isn't known which one it is. */
  get begun(): Reading["begun"] | null {
    return this.#how.kind === "reading" ? this.#how.begun : null;
  }

  /** The place before which no list can begin that the records will be read from, while it isn't known which it is. */
  get soughtFrom(): number {
    const how = this.#how;
    if (how.kind === "reading") return how.begun.at;
    return undecided(how)[0]?.list.at ?? how.found?.at ?? this.#tokens.state.at;
  }

  get isBroken(): boolean {
    return this.#tokens.state.isBroken;
  }

  push(slice: string): void {
    const from = this.#tokens.state.at;
    this.#tokens.push(slice);
    const how = this.#how;
    if (how.kind !== "seeking") return;
    const held = [...how.held, { from, text: slice }];
    if (this.#isKnown || !this.#isSought(how, this.#tokens.state.at)) this.#readAgain(how, held);
    else
      how.held = this.#needed(how).flatMap(([at, to]) => (to > at ? [{ from: at, text: textOf(held, at, to) }] : []));
  }

  /** Ends the text, and says whether it ended whole. */
  end(): boolean {
    const isWhole = this.#tokens.end();
    const how = this.#how;
    if (how.kind !== "seeking") return isWhole;
    const text = how.open[0]?.list;
    const isRecordAlone = text?.may === "be" && how.hasRecord && !(text.elements < 2 && how.hasEmpty);
    how.found ??= isRecordAlone ? text : null;
    if (how.found === null) return isWhole;
    this.#readAgain(how, how.held);
    return this.#tokens.end();
  }

  /** Reads the list found, from its beginning, as far as the text is given. */
  #readAgain({ found, within }: Seeking, held: readonly Held[]): void {
    if (found === null) return;
    const end = this.#tokens.state.at;
    const reading = readingFrom(found.at, { tokens: found.place, isOver: false });
    this.#how = reading;
    const goTo = (at: number, place: JsonPlace): void => {
      this.#tokens = new JsonTokens(this, { at, ...place });
    };
    goTo(found.at, found.place);
    for (const { from, to, line, place } of found.long) {
      this.#tokens.push(textOf(held, this.#tokens.state.at, from));
      goTo(to, place);
      this.#ended(reading, to, to - from, line, () => []);
    }
    if (within !== null) {
      this.#tokens.push(textOf(held, this.#tokens.state.at, within.from));
      goTo(within.at, within.place);
      Object.assign(reading, { within: within.depth, parts: null, from: within.from, line: within.line });
    }
    this.#tokens.push(textOf(held, this.#tokens.state.at, end));
  }

  // ---- which list ----

  /** Where the element begins that a list is in the midst of, or `null` between two. */
  #elementOf(how: Seeking, depth: number, isInValue: boolean): number | null {
    return how.open[depth + 1]?.from ?? (depth === how.open.length - 1 && isInValue ? this.#tokens.state.from : null);
  }

  /** The parts of the text that may be read again: of each list that may be the one, or will do, all but the elements
   *  that are too long. */
  #needed(how: Seeking): readonly (readonly [number, number])[] {
    const at = this.#tokens.state.at;
    const parts: (readonly [number, number])[] = [];
    const lists = undecided(how).map(({ list, depth }) => ({
      list,
      element: this.#elementOf(how, depth, this.#isInValue),
    }));
    if (how.found !== null) lists.push({ list: how.found, element: null });
    for (const { list, element } of lists) {
      let from = list.at;
      for (const long of list.long) {
        parts.push([from, long.from]);
        from = long.to;
      }
      const isLong = element !== null && at - element > RECORD_CHARS_MAX;
      parts.push([from, isLong ? element : at]);
      // All that begins after this one stands within it.
      if (!isLong) break;
    }
    return parts;
  }

  get #isInValue(): boolean {
    return this.#tokens.state.within !== "between";
  }

  /** Leaves out the lists that can't be the one any longer, and says whether it is still to be found. */
  #isSought(how: Seeking, at: number, isInValue = this.#isInValue): boolean {
    const text = how.open[0]?.list;
    if (text?.may === "be" && how.open.length > 1 && this.#tokens.state.line !== how.outerLine) text.may = "not";
    // Nothing is that long before this. From the innermost out, how long the elements are that ended in those lists that something is held of.
    let size = 0;
    for (const { list, depth } of at > RECORD_CHARS_MAX ? undecided(how).toReversed() : []) {
      const element = this.#elementOf(how, depth, isInValue);
      const isLong = element !== null && at - element > RECORD_CHARS_MAX;
      if (!isLong) size = 0;
      size += list.long.reduce((sum, { from, to }) => sum - (to - from), (element ?? at) - list.at);
      if (size > RECORD_CHARS_MAX || (isLong && how.found !== null)) list.may = "not";
    }
    this.#isKnown = how.found !== null && undecided(how).length === 0;
    return !this.#isKnown;
  }

  #willDo(how: Seeking, list: Met): void {
    if (list.may !== "be") return;
    list.may = "do";
    if (how.found === null || list.at < how.found.at) how.found = list;
  }

  /** Notes that one of the text's own values begins. */
  #noteOuter(how: Seeking, text: Met, is: "list" | "object" | "other"): void {
    how.outerLine = is === "other" ? this.#tokens.state.fromLine : this.#tokens.state.line;
    if (text.elements === 0 && is === "list") text.may = "not";
    else if (text.elements > 0 && (how.hasRecord || (this.#having === null && is === "object")))
      this.#willDo(how, text);
  }

  /** Notes that an element of a list ended. */
  #noteElement(list: Met, from: number, to: number, line: number): void {
    list.elements++;
    if (list.may !== "not" && to - from > RECORD_CHARS_MAX)
      list.long.push({ from, to, line, place: this.#tokens.place });
  }

  // ---- what the tokens tell ----

  opened(isList: boolean, at: number): boolean {
    const how = this.#how;
    if (how.kind === "seeking") {
      if (!this.#isSought(how, at)) return false;
      const parent = how.open.at(-1)?.list ?? null;
      if (parent !== null && how.open.length === 1) this.#noteOuter(how, parent, isList ? "list" : "object");
      else if (parent !== null && !isList && this.#having === null) this.#willDo(how, parent);
      const list: Met | null = isList
        ? { at: at + 1, place: this.#tokens.place, may: "be", elements: 0, long: [] }
        : null;
      how.open.push({ list, isElement: parent !== null && !isList, from: at, line: this.#tokens.state.line });
      return this.#isSought(how, at);
    }
    if (this.#isPast(how, at + 1)) return true;
    if (how.within === 0) {
      how.parts = [];
      how.from = at;
      how.line = this.#tokens.state.line;
    }
    how.within++;
    if (at - how.from > RECORD_CHARS_MAX) how.parts = null;
    how.parts?.push(isList ? { isList, items: [] } : { isList, name: "", entries: [] });
    return true;
  }

  named(name: string, at: number): boolean {
    const how = this.#how;
    if (how.kind === "seeking") {
      if (!this.#isSought(how, at)) return false;
      const list = how.open.at(-2)?.list;
      const record = how.open.at(-1);
      if (name !== this.#having || !list || record?.isElement !== true) return true;
      if (how.open.length === 2) how.hasRecord = true;
      if (how.open.length > 2 || list.elements > 0) this.#willDo(how, list);
      if (how.found === list && at - record.from > RECORD_CHARS_MAX)
        how.within = { from: record.from, line: record.line, depth: 1, at, place: this.#tokens.place };
      return this.#isSought(how, at);
    }
    if (this.#isPast(how, at)) return true;
    const part = how.parts?.at(-1);
    if (part?.isList === false) part.name = name;
    return true;
  }

  valued(value: JsonValue, from: number, to: number): boolean {
    const how = this.#how;
    if (how.kind === "seeking") {
      // As it was before the value ended, wherever the text was cut.
      if (!this.#isSought(how, to, true)) return false;
      const parent = how.open.at(-1)?.list ?? null;
      if (parent === null) return true;
      if (how.open.length === 1) this.#noteOuter(how, parent, "other");
      this.#noteElement(parent, from, to, this.#tokens.state.fromLine);
      return this.#isSought(how, to);
    }
    if (this.#isPast(how, to)) return true;
    if (how.within === 0) this.#ended(how, to, to - from, this.#tokens.state.fromLine, () => [{ field: null, value }]);
    else {
      if (from - how.from > RECORD_CHARS_MAX) how.parts = null;
      add(how, value);
    }
    return true;
  }

  closed(at: number): boolean {
    const how = this.#how;
    if (how.kind === "seeking") {
      if (!this.#isSought(how, at)) return false;
      const { list: ended = null, from = at, line = 1 } = how.open.pop() ?? {};
      const parent = how.open.at(-1)?.list;
      if (ended?.may === "be") ended.may = "not";
      if (ended?.elements === 0) how.hasEmpty = true;
      if (parent) this.#noteElement(parent, from, at, line);
      if (how.open.length === 1 && ended === null && this.#having === null) how.hasRecord = true;
      return this.#isSought(how, at);
    }
    if (this.#isPast(how, at)) return true;
    if (how.within === 0) {
      how.begun = { at, place: { tokens: this.#tokens.place, isOver: true } };
      return true;
    }
    how.within--;
    const part = how.parts?.pop();
    if (how.within > 0) {
      if (part !== undefined) add(how, part.isList ? part.items : Object.fromEntries(part.entries));
      return true;
    }
    how.parts = null;
    this.#ended(how, at, at - how.from, how.line, () => fieldsOf(part));
    return true;
  }

  /** Whether the list has ended; what stands after it is only read to see that the text is whole. */
  #isPast(how: Reading, at: number): boolean {
    if (!how.begun.place.isOver) return false;
    how.begun = { at, place: { tokens: this.#tokens.place, isOver: true } };
    return true;
  }

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  #ended(how: Reading, at: number, size: number, line: number, fields: () => readonly FieldParted[]): void {
    how.begun = { at, place: { tokens: this.#tokens.place, isOver: false } };
    this.#give(size > RECORD_CHARS_MAX ? { line, over: size } : { line, fields: fields() });
  }
}

/** The lists that are open, may be the one, and stand before any that will do, from the outermost in; and at which place
 *  of what is open each stands. */
const undecided = ({ open, found }: Seeking): readonly { readonly list: Met; readonly depth: number }[] =>
  open.flatMap(({ list }, depth) =>
    list?.may === "be" && (found === null || list.at < found.at) ? [{ list, depth }] : [],
  );

/** The text from one place to another, of which the parts that aren't held are not asked for. */
function textOf(held: readonly Held[], from: number, to: number): string {
  let all = "";
  for (const one of held) {
    const [first, last] = [Math.max(from, one.from) - one.from, Math.min(to, one.from + one.text.length) - one.from];
    if (first < last) all += first === 0 && last === one.text.length ? one.text : one.text.slice(first, last);
  }
  return all;
}

function add(how: Reading, value: JsonValue): void {
  const part = how.parts?.at(-1);
  if (part === undefined) return;
  if (part.isList) part.items.push(value);
  else part.entries.push([part.name, value]);
}

/** A record's fields: an object's by their names; and of a list in the place of a record its values, which have none. */
function fieldsOf(part: Part | undefined): readonly FieldParted[] {
  if (part === undefined) throw new Error("a record within the bound was not kept");
  if (part.isList) return part.items.map((value) => ({ field: null, value }));
  return part.entries.map(([field, value]) => ({ field, value }));
}
