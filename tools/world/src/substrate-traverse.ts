import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { everyDimension } from "./kernel-dimension.ts";
import { starter, value } from "./world.ts";

export const traverseOf = starter("substrate-traverse", (w) =>
  value(startTraverse(w.holds(TRAVERSE_PACKAGE).ops, everyDimension(w))),
);
