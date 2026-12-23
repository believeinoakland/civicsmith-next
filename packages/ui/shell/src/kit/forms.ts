// What a member presses, types, chooses and picks: acts, fields and tables. Each is drawn by the shell once it knows who
// is asking and what the member has done with it, so here it is only said what it is.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ActOptions, FieldOptions, OpRef, TableOptions, View, WireNature } from "../../contract.ts";
import { type AnyActOptions, made } from "../view.ts";

export const act = <A, T extends JsonValue, C extends string, N extends WireNature>(
  op: OpRef<A, T, C, N>,
  options: ActOptions<A, T, C, N>,
): View => made({ is: "act", op: op.name, options: options as unknown as AnyActOptions });

export const field = (options: FieldOptions): View => made({ is: "field", options });

// canon:be8w1b — A table's rows are acted on where they are
export const table = <Row>(options: TableOptions<Row>): View =>
  made({ is: "table", options: options as unknown as TableOptions<unknown> });
