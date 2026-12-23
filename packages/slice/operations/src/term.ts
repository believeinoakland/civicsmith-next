// A sweep's terms. A regular expression is never handed to the runtime's own, which backtracks: refusing backreferences
// and lookaround does not make `(a|a)*` or `(a+)+` linear there. It is parsed here into a machine whose live states all
// advance together over each character of the text, so its time is at most the text's length times the machine's size,
// and that size is bounded as it is built. Pure.
import type { FieldFault } from "../contract.ts";
import { STANDING_LIMITS } from "./values.ts";

/** The most states a term's machine may have, its counted repetitions written out. */
const STATES_MAX = 1000;
/** The largest count a repetition may name. */
const REPEAT_MAX = 100;

type TermFault = Extract<FieldFault, "term_unreadable" | "term_construct" | "term_too_large">;

/** The work that matching did, in states taken up, so that a caller stops in time: within one go a Worker's clock stands
 *  still. A state takes some 25 nanoseconds. */
export type Spent = { steps: number };

/** A term ready to be matched, or what is wrong with it. */
export type Term =
  | { readonly ok: true; readonly test: (text: string, spent?: Spent) => boolean }
  | { readonly ok: false; readonly fault: TermFault };

class Refused extends Error {
  readonly fault: TermFault;
  constructor(fault: TermFault) {
    super(fault);
    this.fault = fault;
  }
}
const unreadable = () => new Refused("term_unreadable");
const construct = () => new Refused("term_construct");
const tooLarge = () => new Refused("term_too_large");

type Test = (character: string) => boolean;
type Edge = "^" | "$" | "b" | "B";
type Node =
  | { readonly t: "char"; readonly test: Test }
  | { readonly t: "edge"; readonly at: Edge }
  | { readonly t: "seq" | "alt"; readonly parts: readonly Node[] }
  | { readonly t: "repeat"; readonly of: Node; readonly least: number; readonly most: number };

const lower = (c: string): string => {
  const folded = c.toLowerCase();
  return [...folded].length === 1 ? folded : c;
};
const upper = (c: string): string => {
  const folded = c.toUpperCase();
  return [...folded].length === 1 ? folded : c;
};
const isWord = (c: string | undefined): boolean => c !== undefined && /^[A-Za-z0-9_]$/.test(c);

const CLASSES: Readonly<Record<string, Test>> = {
  d: (c) => c >= "0" && c <= "9",
  w: isWord,
  s: (c) => /^\s$/u.test(c),
};
const CONTROLS: Readonly<Record<string, string>> = { n: "\n", r: "\r", t: "\t", f: "\f", v: "\v", 0: "\0" };

class Parser {
  readonly #source: readonly string[];
  #at = 0;

  constructor(source: string) {
    this.#source = [...source];
  }

  whole(): Node {
    const tree = this.#alternatives();
    if (this.#at < this.#source.length) throw unreadable();
    return tree;
  }

  #peek(ahead = 0): string | undefined {
    return this.#source[this.#at + ahead];
  }

  #take(): string | undefined {
    const taken = this.#source[this.#at];
    this.#at += 1;
    return taken;
  }

  #alternatives(): Node {
    const parts = [this.#sequence()];
    while (this.#peek() === "|") {
      this.#take();
      parts.push(this.#sequence());
    }
    return parts.length === 1 ? (parts[0] as Node) : { t: "alt", parts };
  }

  #sequence(): Node {
    const parts: Node[] = [];
    while (this.#peek() !== undefined && this.#peek() !== "|" && this.#peek() !== ")")
      parts.push(this.#repeated(this.#atom()));
    return { t: "seq", parts };
  }

  /** What follows an atom to repeat it, however often: `a{2}*` is read, as in the runtime's own only `a{2}` is. */
  #repeated(of: Node): Node {
    const next = this.#peek();
    let bounds: readonly [number, number];
    if (next === "*") bounds = [0, Infinity];
    else if (next === "+") bounds = [1, Infinity];
    else if (next === "?") bounds = [0, 1];
    else if (next === "{") {
      const count = /^\{(\d+)(,(\d*))?\}/.exec(this.#source.slice(this.#at, this.#at + 12).join(""));
      // A brace that opens no count stands for itself.
      if (count === null) return of;
      const least = Number(count[1]);
      const most = count[2] === undefined ? least : count[3] === "" ? Infinity : Number(count[3]);
      if (least > REPEAT_MAX || (most !== Infinity && most > REPEAT_MAX)) throw tooLarge();
      if (most < least) throw unreadable();
      bounds = [least, most];
      this.#at += count[0].length - 1;
    } else return of;
    this.#take();
    // A lazy repetition finds the same texts.
    if (this.#peek() === "?") this.#take();
    if (of.t === "edge") throw unreadable();
    return this.#repeated({ t: "repeat", of, least: bounds[0], most: bounds[1] });
  }

  #atom(): Node {
    const c = this.#take() as string;
    switch (c) {
      case "(":
        return this.#group();
      case "[":
        return { t: "char", test: this.#set() };
      case ".":
        return { t: "char", test: (x) => x !== "\n" && x !== "\r" };
      case "^":
      case "$":
        return { t: "edge", at: c };
      case "*":
      case "+":
      case "?":
        throw unreadable();
      case "\\": {
        const edge = this.#peek();
        if (edge === "b" || edge === "B") {
          this.#take();
          return { t: "edge", at: edge };
        }
        const escaped = this.#escape();
        return typeof escaped === "string" ? literal(escaped) : { t: "char", test: escaped };
      }
      default:
        return literal(c);
    }
  }

  #group(): Node {
    if (this.#peek() === "?") {
      this.#take();
      const kind = this.#take();
      if (kind === "=" || kind === "!") throw construct();
      if (kind === "<" && (this.#peek() === "=" || this.#peek() === "!")) throw construct();
      if (kind === "<") {
        while (this.#peek() !== undefined && this.#peek() !== ">") this.#take();
        if (this.#take() !== ">") throw unreadable();
      } else if (kind !== ":") throw unreadable();
    }
    const inside = this.#alternatives();
    if (this.#take() !== ")") throw unreadable();
    return inside;
  }

  #escape(): string | Test {
    const c = this.#take();
    if (c === undefined) throw unreadable();
    // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
    if (/[1-9]/.test(c) || c === "k") throw construct();
    const named = CLASSES[c.toLowerCase()];
    if (named !== undefined) return c === c.toLowerCase() ? named : (x) => !named(x);
    const control = CONTROLS[c];
    if (control !== undefined) return control;
    if (c === "x" || c === "u") {
      const length = c === "x" ? 2 : 4;
      const digits = this.#source.slice(this.#at, this.#at + length).join("");
      if (digits.length !== length || !/^[0-9a-fA-F]+$/.test(digits)) throw unreadable();
      this.#at += length;
      return String.fromCharCode(Number.parseInt(digits, 16));
    }
    if (/[A-Za-z]/.test(c)) throw unreadable();
    return c;
  }

  #set(): Test {
    const negated = this.#peek() === "^";
    if (negated) this.#take();
    const items: (string | Test | readonly [string, string])[] = [];
    for (let isFirst = true; ; isFirst = false) {
      const c = this.#take();
      if (c === undefined) throw unreadable();
      if (c === "]" && !isFirst) break;
      const low = c === "\\" ? this.#escape() : c;
      const after = this.#peek(1);
      if (typeof low !== "string" || this.#peek() !== "-" || after === undefined || after === "]") {
        items.push(low);
        continue;
      }
      this.#take();
      const next = this.#take() as string;
      const high = next === "\\" ? this.#escape() : next;
      if (typeof high !== "string" || high < low) throw unreadable();
      items.push([low, high]);
    }
    const holds = (c: string) =>
      items.some((item) =>
        typeof item === "function" ? item(c) : typeof item === "string" ? c === item : c >= item[0] && c <= item[1],
      );
    return (c) => (holds(c) || holds(lower(c)) || holds(upper(c))) !== negated;
  }
}

const literal = (character: string): Node => {
  const folded = lower(character);
  return { t: "char", test: (c) => lower(c) === folded };
};

type State =
  | { readonly op: "char"; readonly test: Test; next: number }
  | { readonly op: "edge"; readonly at: Edge; next: number }
  | { readonly op: "split"; next: number; other: number }
  | { readonly op: "found" };
/** An exit still to be led somewhere: a state, and which of its two. */
type Exit = readonly [state: number, which: "next" | "other"];
type Piece = { readonly entry: number; readonly exits: readonly Exit[] };
type Machine = { readonly states: readonly State[]; readonly start: number };

function machineOf(tree: Node): Machine {
  const states: State[] = [];
  const add = (state: State): number => {
    if (states.length >= STATES_MAX) throw tooLarge();
    states.push(state);
    return states.length - 1;
  };
  const lead = (exits: readonly Exit[], to: number) => {
    for (const [at, which] of exits) {
      const state = states[at] as { next: number; other: number };
      state[which] = to;
    }
  };
  const nothing = (): Piece => {
    const at = add({ op: "split", next: -1, other: -1 });
    return { entry: at, exits: [[at, "next"]] };
  };
  const inTurn = (pieces: Iterable<Piece>): Piece => {
    let whole: Piece | null = null as Piece | null;
    for (const piece of pieces) {
      if (whole !== null) lead(whole.exits, piece.entry);
      whole = { entry: whole?.entry ?? piece.entry, exits: piece.exits };
    }
    return whole ?? nothing();
  };
  function* repeated(node: Extract<Node, { readonly t: "repeat" }>): Generator<Piece> {
    for (let n = 0; n < node.least; n += 1) yield piece(node.of);
    if (node.most === Infinity) {
      const { entry, exits } = piece(node.of);
      const loop = add({ op: "split", next: entry, other: -1 });
      lead(exits, loop);
      yield { entry: loop, exits: [[loop, "other"]] };
      return;
    }
    for (let n = node.least; n < node.most; n += 1) {
      const { entry, exits } = piece(node.of);
      const skip = add({ op: "split", next: entry, other: -1 });
      yield { entry: skip, exits: [...exits, [skip, "other"]] };
    }
  }
  function piece(node: Node): Piece {
    if (node.t === "char") {
      const at = add({ op: "char", test: node.test, next: -1 });
      return { entry: at, exits: [[at, "next"]] };
    }
    if (node.t === "edge") {
      const at = add({ op: "edge", at: node.at, next: -1 });
      return { entry: at, exits: [[at, "next"]] };
    }
    if (node.t === "repeat") return inTurn(repeated(node));
    if (node.t === "seq") return inTurn(node.parts.map(piece));
    const [first, ...others] = node.parts.map(piece) as [Piece, ...Piece[]];
    return others.reduce<Piece>(
      (whole, one) => ({
        entry: add({ op: "split", next: whole.entry, other: one.entry }),
        exits: [...whole.exits, ...one.exits],
      }),
      first,
    );
  }
  const { entry, exits } = piece(tree);
  lead(exits, add({ op: "found" }));
  return { states, start: entry };
}

/** Whether the machine finds its term anywhere in the text. No state is taken up twice at one place. */
function finds({ states, start }: Machine, text: readonly string[], spent: Spent): boolean {
  const seen = new Int32Array(states.length).fill(-1);
  const isAt = (edge: Edge, at: number): boolean =>
    edge === "^"
      ? at === 0
      : edge === "$"
        ? at === text.length
        : (isWord(text[at - 1]) !== isWord(text[at])) === (edge === "b");
  const reach = (from: number, at: number, live: number[]): boolean => {
    const left = [from];
    for (let one = left.pop(); one !== undefined; one = left.pop()) {
      if (one < 0 || seen[one] === at) continue;
      seen[one] = at;
      spent.steps += 1;
      const state = states[one] as State;
      if (state.op === "found") return true;
      if (state.op === "split") left.push(state.other, state.next);
      else if (state.op === "char") live.push(one);
      else if (isAt(state.at, at)) left.push(state.next);
    }
    return false;
  };
  let live: number[] = [];
  for (let at = 0; ; at += 1) {
    const now: number[] = [];
    for (const one of live) if (reach((states[one] as { next: number }).next, at, now)) return true;
    if (reach(start, at, now)) return true;
    const c = text[at];
    if (c === undefined) return false;
    live = now.filter((one) => (states[one] as Extract<State, { op: "char" }>).test(c));
  }
}

/** The start of a text, as much of it as a term is matched against. */
const matched = (text: string): readonly string[] => {
  const { matchedChars } = STANDING_LIMITS;
  // No more than twice as many code units hold that many characters.
  return [...text.slice(0, 2 * matchedChars)].slice(0, matchedChars);
};

/** Whether a text is longer than a term is matched against. */
export const isCut = (text: string): boolean =>
  text.length > STANDING_LIMITS.matchedChars && [...text].length > STANDING_LIMITS.matchedChars;

/** Reads a term: between slashes a regular expression, else a literal found whatever the case. */
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export function termOf(term: string): Term {
  if (term.length < 3 || !term.startsWith("/") || !term.endsWith("/")) {
    const sought = [...term].map(lower).join("");
    return {
      ok: true,
      test: (text, spent = { steps: 0 }) => {
        const read = matched(text);
        spent.steps += read.length;
        return read.map(lower).join("").includes(sought);
      },
    };
  }
  try {
    const machine = machineOf(new Parser(term.slice(1, -1)).whole());
    return { ok: true, test: (text, spent = { steps: 0 }) => finds(machine, matched(text), spent) };
  } catch (error) {
    if (error instanceof Refused) return { ok: false, fault: error.fault };
    throw error;
  }
}
