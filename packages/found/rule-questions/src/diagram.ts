// Reduced decision diagrams: what comes of things that may each be so or not, in one order of the things. Like parts are
// one object, so two diagrams are the same where they are one, and a thing stands in one only if something turns on it.
import type { Turn } from "../contract.ts";

type End = string | boolean;
type Node = { readonly end: End } | { readonly on: number; readonly yes: Node; readonly no: Node };

export type Diagram = {
  readonly yes: Node;
  readonly no: Node;
  readonly end: (e: string) => Node;
  /** A thing that may be so or not, by its place in the order. */
  readonly free: (v: number) => Node;
  /** Where `c` is so, `a`; else `b`. */
  readonly choose: (c: Node, a: Node, b: Node) => Node;
  readonly turn: (t: Turn, of: (question: string) => Node) => Node;
};

export function diagrams(): Diagram {
  const made = new Map<string, Node>();
  const ids = new Map<Node, number>();
  const one = (key: string, make: () => Node): Node => {
    const had = made.get(key);
    if (had) return had;
    const n = make();
    made.set(key, n);
    ids.set(n, ids.size);
    return n;
  };
  const end = (e: End): Node => one(`${typeof e} ${e}`, () => ({ end: e }));
  const on = (v: number, yes: Node, no: Node): Node =>
    yes === no ? yes : one(`${v} ${ids.get(yes)} ${ids.get(no)}`, () => ({ on: v, yes, no }));
  const chosen = new Map<string, Node>();
  const choose = (c: Node, a: Node, b: Node): Node => {
    if ("end" in c) return c.end === true ? a : b;
    if (a === b) return a;
    const key = `${ids.get(c)} ${ids.get(a)} ${ids.get(b)}`;
    const had = chosen.get(key);
    if (had) return had;
    const v = Math.min(...[c, a, b].map((n) => ("end" in n ? Number.POSITIVE_INFINITY : n.on)));
    const side = (n: Node, way: "yes" | "no") => ("end" in n || n.on !== v ? n : n[way]);
    const [yes, no] = (["yes", "no"] as const).map((way) => choose(side(c, way), side(a, way), side(b, way)));
    const out = on(v, yes as Node, no as Node);
    chosen.set(key, out);
    return out;
  };
  const [yes, no] = [end(true), end(false)];
  const turn = (t: Turn, of: (question: string) => Node): Node => {
    if ("question" in t) return of(t.question);
    if ("not" in t) return choose(turn(t.not, of), no, yes);
    if ("all" in t) return t.all.reduce((sum, x) => choose(sum, turn(x, of), no), yes);
    return t.any.reduce((sum, x) => choose(sum, yes, turn(x, of)), no);
  };
  return { yes, no, end, free: (v) => on(v, yes, no), choose, turn };
}

/** The things that something turns on, and the ends it can come to. */
export function within(n: Node): { readonly on: ReadonlySet<number>; readonly ends: ReadonlySet<End> } {
  const on = new Set<number>();
  const ends = new Set<End>();
  const seen = new Set<Node>();
  const walk = (x: Node) => {
    if (seen.has(x)) return;
    seen.add(x);
    if ("end" in x) ends.add(x.end);
    else {
      on.add(x.on);
      walk(x.yes);
      walk(x.no);
    }
  };
  walk(n);
  return { on, ends };
}
