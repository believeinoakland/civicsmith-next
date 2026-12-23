// What one lane is asked: a query's tree turned into the ways a thing of that lane can meet it, each a list of parts
// that must all hold, asked of the thing itself or of one document it rests on.
import type { FieldCondition, QueryLeaf, Tree, Words as WordTree } from "@civicsmith/found-query";
import type { Lane } from "../contract.ts";
import { DOCUMENT_TYPE } from "./reading.ts";
import { partsIn, termsOf } from "./tokens.ts";
import { PARTS_MAX, WAYS_MAX } from "./values.ts";
import type { Words } from "./vocabulary.ts";

/** Whose condition a part is, where only its owner can judge it: a lane whose records are asked. */
export type OwnedBy = Lane;

/** One part of what is asked. `own`: asked of the thing itself. `document`: of a document it rests on, by the owner
 *  named where there is one. `name` is the part as a query writes it. `not` says that it must fail. */
export type Asked =
  | { readonly of: "own"; readonly by: "words"; readonly words: WordTree }
  | {
      readonly of: "own" | "document";
      readonly by: "field";
      readonly name: string;
      /** The condition, on the field by its name in its lane; `null` that an arm selects anything. */
      readonly on: FieldCondition | null;
      readonly owner: OwnedBy | null;
      /** The other parts asked of a document by the same owner, which one record of its meets together with this. */
      readonly beside: readonly FieldAsked[];
      readonly not: boolean;
    };
export type FieldAsked = Extract<Asked, { by: "field" }>;
/** One way of meeting what is asked: every part of it holds. */
export type Way = readonly Asked[];

export type Plan =
  | { readonly asks: true; readonly ways: readonly Way[] }
  | { readonly asks: false; readonly why: "asks_elsewhere" | "nothing_asked" };

/** The query is met in more ways than are asked for. */
export const TOO_LARGE = "query_too_large" as const;

type Leaf = Exclude<Asked, { by: "words" }> | WordTree | boolean;
const isWords = (leaf: Leaf): leaf is WordTree => typeof leaf === "object" && "op" in leaf;

const TEAM_OWN = ["name", "type", "state", "changed", "about", "project", "awaits_review"];
/** Fields only an item of the team's has, whatever it rests on. */
const TEAM_ALONE = ["project", "awaits_review"];

/** A leaf as one lane is asked it: of its own things, of a document, or true or false of everything there. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
function leafIn(words: Words, lane: Lane, leaf: QueryLeaf): Leaf {
  if (leaf.op === "words") {
    // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
    return leaf.of === "text" && lane !== "team" ? false : leaf.match;
  }
  const rests = lane !== "subjects";
  if (leaf.op === "arm") {
    const name = leaf.on === null ? leaf.arm : `${leaf.arm}:${leaf.on.field}`;
    const asked = { by: "field", name, on: leaf.on, beside: [], not: false } as const;
    if (leaf.arm === "passage") {
      if (lane !== "passages") return false;
      return leaf.on?.field === "words" && leaf.on.is === "matching"
        ? leaf.on.match
        : { ...asked, of: "own", owner: null };
    }
    if (lane === "content") return { ...asked, of: "own", owner: "content" };
    return rests ? { ...asked, of: "document", owner: "content" } : false;
  }
  const { on } = leaf;
  const { field: name } = on;
  const asked = { by: "field", name, beside: [], not: false } as const;
  const [first = "", ...more] = name.split(".");
  if (more.length > 0) {
    const within = { ...on, field: more.join(".") };
    if (!words.dimensions.has(first)) return lane === "team" ? { ...asked, on, of: "own", owner: null } : false;
    const owner = first as Lane;
    if (lane === owner) return { ...asked, on: within, of: "own", owner };
    return rests ? { ...asked, on: within, of: "document", owner } : false;
  }
  const isRecords = words.dimensions.has(lane);
  if (name === "type" && on.is === "=") {
    const types = isRecords
      ? words.dimensions.get(lane)?.recordTypes
      : lane === "team"
        ? words.lanes.find((one) => one.lane === "team")?.types
        : null;
    if (types !== null && types !== undefined && !types.some((one) => one === on.value)) return false;
    if (types === null && lane !== "content" && on.value !== DOCUMENT_TYPE) return false;
  }
  if (lane === "team" && TEAM_OWN.includes(name)) return { ...asked, on, of: "own", owner: null };
  if (TEAM_ALONE.includes(name)) return false;
  if (isRecords && (name === "type" || name === "about")) return { ...asked, on, of: "own", owner: null };
  return rests ? { ...asked, on, of: "document", owner: null } : false;
}

/** The words a tree is, where every leaf of it is words this lane's things hold; `null` where some is not. */
function wordsIn(tree: Tree<Leaf>): WordTree | null {
  if (typeof tree === "boolean") return null;
  if ("by" in tree) return null;
  if (tree.op === "not") {
    const of = wordsIn(tree.of as Tree<Leaf>);
    return of === null ? null : { op: "not", of };
  }
  if (tree.op === "and" || tree.op === "or") {
    const of = (tree.of as readonly Tree<Leaf>[]).map(wordsIn);
    return of.includes(null) ? null : { op: tree.op, of: of as readonly WordTree[] };
  }
  return tree as WordTree;
}

const mapped = (tree: Tree<QueryLeaf>, leaf: (one: QueryLeaf) => Leaf): Tree<Leaf> => {
  switch (tree.op) {
    case "and":
    case "or":
      return { op: tree.op, of: tree.of.map((one) => mapped(one, leaf)) };
    case "not":
      return { op: "not", of: mapped(tree.of, leaf) };
    default:
      return leaf(tree);
  }
};

/** The ways a tree is met, or fails to be met where `not`; `null` where there are too many. */
function waysOf(tree: Tree<Leaf>, not: boolean): readonly Way[] | null {
  if (typeof tree === "boolean") return tree !== not ? [[]] : [];
  if ("by" in tree) return [[{ ...tree, not: tree.not !== not }]];
  const words = wordsIn(tree);
  if (words !== null) return [[{ of: "own", by: "words", words: not ? { op: "not", of: words } : words }]];
  if (tree.op === "not") return waysOf(tree.of as Tree<Leaf>, !not);
  if (tree.op !== "and" && tree.op !== "or") return null;
  const each: (readonly Way[])[] = [];
  for (const one of tree.of as readonly Tree<Leaf>[]) {
    const ways = waysOf(one, not);
    if (ways === null) return null;
    each.push(ways);
  }
  // As many ways as the query has parts are no more than its parts; only parts met in several ways each multiply.
  const isAny = (tree.op === "or") !== not;
  if (isAny) return each.flat();
  let made: readonly Way[] = [[]];
  for (const ways of each) {
    const isMultiplied = made.length > 1 && ways.length > 1;
    made = made.flatMap((way) => ways.map((one) => [...way, ...one]));
    if (isMultiplied && made.length > WAYS_MAX) return null;
  }
  return made;
}

/** A way with its words put together, so that they are asked at once, and what one owner is asked of a document. */
function together(way: Way): Way {
  const words = way.flatMap((one) => (one.by === "words" ? [one.words] : []));
  const [only] = words;
  const all: Asked[] =
    only === undefined ? [] : [{ of: "own", by: "words", words: words.length === 1 ? only : { op: "and", of: words } }];
  for (const one of way) {
    if (one.by === "words") continue;
    const n = all.findIndex(
      (held) =>
        held.by === "field" &&
        held.of === "document" &&
        one.of === "document" &&
        held.owner !== null &&
        held.owner === one.owner,
    );
    const held = all[n];
    if (held?.by === "field") all[n] = { ...held, beside: [...held.beside, one] };
    else all.push(one);
  }
  return all;
}

/** Whether a way asks for something of the lane's own things, and does not only leave something out of them. */
const wantsOwn = (way: Way): boolean =>
  way.some((one) => one.of === "own" && (one.by === "words" ? termsOf(one.words).length > 0 : !one.not));

/** What a lane is asked by a query, or why it is not. */
export function planFor(
  words: Words,
  lane: Lane,
  tree: Tree<QueryLeaf> | null,
  onDays: boolean,
): Plan | typeof TOO_LARGE {
  if (tree === null) return { asks: false, why: "nothing_asked" };
  // canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
  if (onDays && !words.dimensions.has(lane)) return { asks: false, why: "asks_elsewhere" };
  const ways = waysOf(
    mapped(tree, (leaf) => leafIn(words, lane, leaf)),
    false,
  );
  if (ways === null) return TOO_LARGE;
  if (ways.length === 0) return { asks: false, why: "asks_elsewhere" };
  // A field alone selects no one passage, and no one subject.
  const asked = lane === "passages" || lane === "subjects" ? ways.filter(wantsOwn) : ways;
  if (asked.length === 0) return { asks: false, why: "nothing_asked" };
  return { asks: true, ways: asked.map(together) };
}

const leavesOf = (tree: Tree<QueryLeaf>): readonly QueryLeaf[] =>
  tree.op === "and" || tree.op === "or" ? tree.of.flatMap(leavesOf) : tree.op === "not" ? leavesOf(tree.of) : [tree];

/** Whether a query has more parts than one statement carries. */
// canon:3qjs2b — A query needing more arms than one statement allows is refused, with the reason
export const isTooLarge = (tree: Tree<QueryLeaf> | null): boolean =>
  tree !== null &&
  leavesOf(tree).reduce((n, leaf) => {
    const match = leaf.op === "words" ? leaf.match : leaf.on?.is === "matching" ? leaf.on.match : null;
    return n + (match === null ? 1 : partsIn(match));
  }, 0) > PARTS_MAX;

/** Whether an `OR` or an exclusion takes in a condition only its owner can judge. */
export function joinsOwned(words: Words, tree: Tree<QueryLeaf> | null): boolean {
  if (tree === null) return false;
  const isOwned = (leaf: QueryLeaf): boolean =>
    (leaf.op === "arm" && leaf.arm === "content") ||
    (leaf.op === "field" && words.dimensions.has(leaf.on.field.split(".")[0] ?? ""));
  if (tree.op === "and") return tree.of.some((one) => joinsOwned(words, one));
  return (tree.op === "or" || tree.op === "not") && leavesOf(tree).some(isOwned);
}
