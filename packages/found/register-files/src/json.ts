// Where a record of JSON ends, and which of a text's lists is one of records. All that is carried is plain data.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { FieldParted, RecordParted } from "../contract.ts";
import { type JsonMeets, type JsonPlace, JsonTokens, type TokenState } from "./json-tokens.ts";
import { RECORD_CHARS_MAX } from "./limits.ts";

/** A list met while it isn't known which one the records are: where it begins, past its bracket; whether it may be the
 *  one, will do, or isn't; and how many elements ended in it. */
type Met = { readonly at: number; readonly place: JsonPlace; may: "be" | "do" | "not"; elements: number };

/** What is open around a place: a list, or an object, and whether that is an element of a list. */
type Open = { readonly list: Met | null; readonly isElement: boolean };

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
  /** The text from the first list on that may yet be the one, and where that is. */
  held: string;
  heldFrom: number;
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
 *  empty. So the text is held from the first list that may be the one, for as long as a record may be, and is read again
 *  from there once that is known. A list that shows no record with the field for so long isn't the one. */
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
      const text: Met = { at: 0, place: this.#tokens.place, may: "be", elements: 0 };
      this.#how = {
        kind: "seeking",
        open: [{ list: text, isElement: false }],
        outerLine: 1,
        hasRecord: false,
        hasEmpty: false,
        found: null,
        held: "",
        heldFrom: 0,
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

  get isBroken(): boolean {
    return this.#tokens.state.isBroken;
  }

  push(slice: string): void {
    const base = this.#tokens.state.at;
    this.#tokens.push(slice);
    const how = this.#how;
    if (how.kind !== "seeking") return;
    if (this.#isKnown || !this.#isSought(how, this.#tokens.state.at)) this.#readAgain(how, slice, base);
    else {
      const from = undecided(how)?.at ?? how.found?.at ?? this.#tokens.state.at;
      how.held = textFrom(how, from, slice, base);
      how.heldFrom = from;
    }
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
    this.#readAgain(how, "", this.#tokens.state.at);
    return this.#tokens.end();
  }

  /** Reads the list found, from its beginning. */
  #readAgain(how: Seeking, slice: string, base: number): void {
    const { found } = how;
    if (found === null) return;
    this.#how = readingFrom(found.at, { tokens: found.place, isOver: false });
    this.#tokens = new JsonTokens(this, { at: found.at, ...found.place });
    this.#tokens.push(textFrom(how, found.at, slice, base));
  }

  // ---- which list ----

  /** Leaves out the lists that can't be the one any longer, and says whether it is still to be found. */
  #isSought(how: Seeking, at: number): boolean {
    const text = how.open[0]?.list;
    if (text?.may === "be" && how.open.length > 1 && this.#tokens.state.line !== how.outerLine) text.may = "not";
    let first = undecided(how);
    while (first !== undefined && at - first.at > RECORD_CHARS_MAX) {
      first.may = "not";
      first = undecided(how);
    }
    this.#isKnown = how.found !== null && first === undefined;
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

  // ---- what the tokens tell ----

  opened(isList: boolean, at: number): boolean {
    const how = this.#how;
    if (how.kind === "seeking") {
      if (!this.#isSought(how, at)) return false;
      const parent = how.open.at(-1)?.list ?? null;
      if (parent !== null && how.open.length === 1) this.#noteOuter(how, parent, isList ? "list" : "object");
      else if (parent !== null && !isList && this.#having === null) this.#willDo(how, parent);
      const list: Met | null = isList ? { at: at + 1, place: this.#tokens.place, may: "be", elements: 0 } : null;
      how.open.push({ list, isElement: parent !== null && !isList });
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
      if (name !== this.#having || !list || how.open.at(-1)?.isElement !== true) return true;
      if (how.open.length === 2) how.hasRecord = true;
      if (how.open.length > 2 || list.elements > 0) this.#willDo(how, list);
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
      if (!this.#isSought(how, to)) return false;
      const parent = how.open.at(-1)?.list ?? null;
      if (parent === null) return true;
      if (how.open.length === 1) this.#noteOuter(how, parent, "other");
      parent.elements++;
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
      const ended = how.open.pop()?.list ?? null;
      const parent = how.open.at(-1)?.list;
      if (ended?.may === "be") ended.may = "not";
      if (ended?.elements === 0) how.hasEmpty = true;
      if (parent) parent.elements++;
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

/** The first list that is open, may be the one, and stands before any that will do. */
const undecided = ({ open, found }: Seeking): Met | undefined =>
  open.find(({ list }) => list?.may === "be" && (found === null || list.at < found.at))?.list ?? undefined;

const textFrom = ({ held, heldFrom }: Seeking, from: number, slice: string, base: number): string =>
  from >= base ? slice.slice(from - base) : (from > heldFrom ? held.slice(from - heldFrom) : held) + slice;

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
