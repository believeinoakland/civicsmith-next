// The words of `substrate/traverse`'s codes.

import type * as Traverse from "@civicsmith/substrate-traverse";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  At<Traverse.Presented, "presented"> | At<Traverse.Presented, "letter"> | At<Traverse.Truncation, "bound">
>;

export const traverse = vocabulary<Met>()({
  graded: "Graded",
  declared: "Declared by a member",
  hunch: "Hunch",
  D: "D",
  nodes: "There are too many to show them all.",
  fanout: "One step leads to too many others to show them all.",
});
