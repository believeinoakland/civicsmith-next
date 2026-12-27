// An office asked about, widened to every office read as the same one: once, in the query's tree, before any lane is
// asked. Each judge then takes the condition as it stands, and what is found says of its office what was recorded.
import type { FieldCondition, QueryLeaf, Tree } from "@civicsmith/found-query";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Call } from "./call.ts";

/** A query's tree, each condition that a field is an id counting the offices read as that one too. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function widened(call: Call, tree: Tree<QueryLeaf>): Tree<QueryLeaf> {
  if (tree.op === "and" || tree.op === "or") return { op: tree.op, of: tree.of.map((one) => widened(call, one)) };
  if (tree.op === "not") return { op: "not", of: widened(call, tree.of) };
  if (tree.op !== "field" || tree.on.is !== "=") return tree;
  const { field, value } = tree.on;
  if (call.words.read.fields.find(({ name }) => name === field)?.holds !== "id") return tree;
  const or = call.state.given.readAlike(String(value) as EntityId).filter((one) => one !== value);
  return or.length === 0 ? tree : { op: "field", on: { ...tree.on, or } };
}

/** Every id that a condition counts as the one asked. */
export const idsAsked = ({ value, or = [] }: Extract<FieldCondition, { is: "=" }>): readonly string[] => [
  String(value),
  ...or,
];
