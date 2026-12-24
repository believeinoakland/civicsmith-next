// What a member presses, types, chooses and picks: acts, fields and tables. Each is drawn by the shell once it knows who
// is asking and what the member has done with it, so here it is only said what it is.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type {
  ActOptions,
  FieldOptions,
  OpRef,
  TableOptions,
  ToKeep,
  View,
  ViewPart,
  WireNature,
} from "../../contract.ts";
import { type AnyActOptions, element, made, parts } from "../view.ts";

export const act = <A, T extends JsonValue, C extends string, N extends WireNature>(
  op: OpRef<A, T, C, N>,
  options: ActOptions<A, T, C, N>,
): View => made({ is: "act", op: op.name, options: options as unknown as AnyActOptions });

export const field = (options: FieldOptions): View => made({ is: "field", options });

// canon:be8w1b — A table's rows are acted on where they are
export const table = <Row>(options: TableOptions<Row>): View =>
  made({ is: "table", options: options as unknown as TableOptions<unknown> });

/** The fields in which Enter means that what stands in them is ready. */
const LINES = "input:not([type=file], [type=radio], [type=checkbox])";
/** What Safari gives the Enter that ends a word being composed, which it sends once the composing is over. */
const COMPOSED = 229;
export const form = (...given: readonly ViewPart[]): View =>
  made(
    element("form", { class: "mk-stack" }, given.flatMap(parts), {
      on: {
        submit: (event) => event.preventDefault(),
        keydown: (event, at) => {
          const { key, target, isComposing, keyCode } = event as KeyboardEvent;
          if (key !== "Enter" || isComposing || keyCode === COMPOSED || !(target as Element).matches(LINES)) return;
          event.preventDefault();
          at.querySelector<HTMLButtonElement>("button[data-act][data-tone=primary]")?.click();
        },
      },
    }),
  );

export const toKeep = (given: ToKeep): View => made({ is: "keep", given });
