// Helpers shared by the tests: a vocabulary with a field of each kind and arms, a query read against it, and a tree
// written as text so that a test shows its shape at a glance.
import assert from "node:assert/strict";
import {
  createVocabulary,
  type FieldCondition,
  type FieldHolds,
  type Match,
  type ParsedQuery,
  parseQuery,
  type QueryArm,
  type QueryField,
  type QueryLeaf,
  type Tree,
  type Vocabulary,
} from "../contract.ts";

export const field = (name: string, holds: FieldHolds, values?: readonly string[], sortable = false): QueryField => ({
  name,
  holds,
  sortable,
  ...(values === undefined ? {} : { values }),
});

export const FIELDS: readonly QueryField[] = [
  field("title", "text"),
  field("created", "date", undefined, true),
  field("amount", "number", undefined, true),
  field("capture", "grade"),
  field("id", "id"),
  field("state", "closed", ["open", "closed", "Set aside"]),
  field("money.kind", "closed", ["payment"]),
];

export const ARMS: readonly QueryArm[] = [
  {
    name: "leg",
    bare: "grade",
    parts: [
      field("role", "closed", ["supports", "cuts_against"]),
      field("axis", "closed", ["capture", "connection"]),
      field("source", "closed", ["capture", "hunch"]),
      field("grade", "grade"),
      field("ground", "id"),
    ],
  },
  { name: "concerns", bare: "entity", parts: [field("entity", "id"), field("grade", "grade")] },
  { name: "passage", bare: "text", parts: [field("text", "text"), field("page", "number")] },
];

export function vocabularyOf(fields: readonly QueryField[], arms: readonly QueryArm[] = []): Vocabulary {
  const made = createVocabulary({ fields, arms });
  if (!made.ok) assert.fail(`refused with ${made.code} for ${made.name}`);
  return made.vocabulary;
}

export const VOCABULARY = vocabularyOf(FIELDS, ARMS);

export const read = (typed: string, join?: "all" | "any"): ParsedQuery => parseQuery(typed, VOCABULARY, join);

const matchText = (match: Match): string =>
  match.op === "term"
    ? `'${match.text}'${match.prefix ? "*" : ""}`
    : `near(${match.terms.map(matchText).join(" ")}, ${match.within})`;

function conditionText(on: FieldCondition): string {
  switch (on.is) {
    case "present":
      return `${on.field}?`;
    case "matching":
      return `${on.field}~${matchText(on.match)}`;
    case "between":
      return `${on.field}[${JSON.stringify(on.from)}..${JSON.stringify(on.to)}]`;
    default:
      return `${on.field}${on.is}${JSON.stringify(on.value)}`;
  }
}

/** A tree as text: `(and …)`, `(or …)`, `(not …)`; a bare term `'word'`, a prefix `'word'*`, a term of the team's own
 *  text `text~'word'`; a condition on a field `created>="2026-01-01"`, and on an arm's part `leg:role="supports"`. */
export function shown(tree: Tree<QueryLeaf> | null): string {
  if (tree === null) return "nothing";
  switch (tree.op) {
    case "and":
    case "or":
      return `(${tree.op} ${tree.of.map(shown).join(" ")})`;
    case "not":
      return `(not ${shown(tree.of)})`;
    case "words":
      return `${tree.of === "text" ? "text~" : ""}${matchText(tree.match)}`;
    case "field":
      return conditionText(tree.on);
    case "arm":
      return tree.on === null ? `${tree.arm}?` : `${tree.arm}:${conditionText(tree.on)}`;
  }
}

/** Asserts that each query reads as the tree shown, with no warning. */
export function readsAs(cases: Readonly<Record<string, string>>, join?: "all" | "any"): void {
  for (const [typed, tree] of Object.entries(cases)) {
    const query = read(typed, join);
    assert.equal(shown(query.tree), tree, typed);
    assert.deepEqual(query.warnings, [], typed);
  }
}
