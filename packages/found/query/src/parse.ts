// The grammar: tokens read into a tree, `OR` binding loosest, then `AND` and parts side by side, then `NOT`. Each
// selector is resolved against the vocabulary by `selector.ts`.
import type { ParsedQuery, QueryLeaf, Tree, Vocabulary } from "../contract.ts";
import { NESTING_MAX } from "./grammar.ts";
import { type Token, tokens } from "./lex.ts";
import { near, type Reading, readerOf, selector, term } from "./selector.ts";

type Node = Tree<QueryLeaf>;

/** Parentheses that close, open or nest wrongly are set right before the tree is read, so reading it never goes deeper
 *  than `NESTING_MAX`: one too deep is taken out with its partner, and one that closes nothing is taken out. */
function balanced(read: readonly Token[], reading: Reading): readonly Token[] {
  const out: Token[] = [];
  const open: { readonly token: Token; readonly kept: boolean }[] = [];
  let deepest: Token | null = null;
  for (const token of read) {
    if (token.k === "(") {
      const kept = open.length < NESTING_MAX;
      if (!kept) deepest ??= token;
      open.push({ token, kept });
      if (kept) out.push(token);
    } else if (token.k === ")") {
      const opened = open.pop();
      if (opened === undefined) reading.warn(token, { code: "parenthesis_unopened" });
      else if (opened.kept) out.push(token);
    } else out.push(token);
  }
  // Each of these is said once, at the first parenthesis it is about.
  const end = reading.typed.length;
  if (deepest !== null) reading.warn(deepest, { code: "nesting_deep" });
  const [unclosed] = open;
  if (unclosed !== undefined) reading.warn({ start: unclosed.token.start, end }, { code: "parenthesis_unclosed" });
  for (const { kept } of open) if (kept) out.push({ k: ")", start: end, end });
  return out;
}

const joined = (op: "and" | "or", of: readonly Node[]): Node | null => (of.length > 1 ? { op, of } : (of[0] ?? null));

// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
export function parseQuery(typed: string, vocabulary: Vocabulary, join: "all" | "any" = "all"): ParsedQuery {
  const reading = readerOf(typed, vocabulary);
  const read = balanced(tokens(typed, reading.takesWords), reading);
  let p = 0;
  const peek = (): Token | undefined => read[p];
  const unused = (token: Token): void => reading.warn(token, { code: "operator_unused" });
  /** The last run whose parts were joined by nothing but standing side by side. */
  const sideBySide: { run: Node | null } = { run: null };
  /** Whether what is being read is excluded. There parts side by side stay all wanted in the wider reading too: were any
   *  of them enough, more would be excluded. */
  let excluding = false;

  /** One part, with what excludes it: a group, a term, a proximity or a selector. */
  const part = (): Node | null => {
    const nots: Token[] = [];
    for (let token = peek(); token !== undefined; token = peek()) {
      if (token.k === "not") nots.push(token);
      else if (nots.length > 0 && (token.k === "and" || token.k === "or")) unused(token);
      else break;
      p++;
    }
    const token = peek();
    if (token === undefined || token.k === ")" || token.k === "and" || token.k === "or" || token.k === "not") {
      for (const not of nots) unused(not);
      return null;
    }
    p++;
    const excludes = nots.length % 2 === 1;
    let node: Node | null;
    if (token.k === "(") {
      const empty = peek()?.k === ")";
      const outside = excluding;
      excluding ||= excludes;
      node = anyOf();
      excluding = outside;
      const close = peek();
      p++;
      if (empty && close !== undefined) reading.warn({ start: token.start, end: close.end }, { code: "word_missing" });
    } else if (token.k === "term") node = term(reading, token, token.term);
    else if (token.k === "near") node = near(reading, token, token.field, token.near);
    else {
      // An order selects nothing, so there is nothing to exclude.
      if (token.field.toLowerCase() === "sort") for (const not of nots) unused(not);
      node = selector(reading, token, token.field, token.value);
    }
    return node !== null && excludes ? { op: "not", of: node } : node;
  };

  /** Parts side by side or joined by `AND`, up to an `OR`, a closing parenthesis or the end. */
  const allOf = (): Node | null => {
    /** The parts, those an `AND` joins together in one chain. */
    const chains: Node[][] = [];
    let and: Token | null = null;
    let first = true;
    for (let token = peek(); token !== undefined && token.k !== ")" && token.k !== "or"; token = peek()) {
      if (token.k === "and") {
        if (first || and !== null) unused(token);
        else and = token;
        p++;
        continue;
      }
      const node = part();
      if (and === null) chains.push([]);
      if (node !== null) chains.at(-1)?.push(node);
      and = null;
      first = false;
    }
    if (and !== null) unused(and);
    const parts = chains.flat();
    const wanted = chains
      .map((chain) => chain.filter((node) => node.op !== "not"))
      .map((chain) => joined("and", chain))
      .filter((node) => node !== null);
    if (wanted.length < 2 || excluding) return joined("and", parts);
    if (join === "all") {
      sideBySide.run = joined("and", parts);
      return sideBySide.run;
    }
    // What is excluded stays excluded in the wider reading: joined by `OR` it would match nearly everything.
    // canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
    return joined("and", [{ op: "or", of: wanted }, ...parts.filter((node) => node.op === "not")]);
  };

  const anyOf = (): Node | null => {
    const parts: Node[] = [];
    let or: Token | null = null;
    for (;;) {
      const before = p;
      const node = allOf();
      if (node !== null) parts.push(node);
      const token = peek();
      const empty = p === before;
      if (token?.k !== "or") {
        if (empty && or !== null) unused(or);
        return joined("or", parts);
      }
      if (empty) unused(token);
      else or = token;
      p++;
    }
  };

  const tree = anyOf();
  // canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
  const widenable = tree !== null && tree === sideBySide.run;
  return { tree, sort: reading.sort, widenable, warnings: reading.warnings };
}
