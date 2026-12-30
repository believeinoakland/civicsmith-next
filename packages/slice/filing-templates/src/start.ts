// Starting: what is registered with the record, every op provided, and the handle made; and the one slot.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { focusReader } from "./bundle.ts";
import * as D from "./declare.ts";
import { State } from "./state.ts";
import {
  readTemplateRun,
  retireTemplateRun,
  reviewTemplateRun,
  templatesRun,
  useTemplateRun,
  writeTemplateRun,
} from "./templates.ts";
import { accept, refuse } from "./values.ts";

export const startFilingTemplates: typeof C.startFilingTemplates = (start) => {
  const state = new State(start);
  const held: object = state;
  const focus = focusReader(state);
  if (!focus.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: focus.code });
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.writeTemplate, PARSE.writeTemplate, writeTemplateRun),
    provide(D.useTemplate, PARSE.useTemplate, useTemplateRun),
    provide(D.retireTemplate, PARSE.retireTemplate, retireTemplateRun),
    provide(D.reviewTemplate, PARSE.reviewTemplate, reviewTemplateRun),
    provide(D.templates, PARSE.templates, templatesRun),
    provide(D.readTemplate, PARSE.readTemplate, readTemplateRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.FilingTemplates);
};

export const registerApprovedTexts: typeof C.registerApprovedTexts = (handle, reader) => {
  const state = State.of(handle);
  if (state.texts !== null) return refuse("slot_filled");
  state.texts = reader;
  return accept(true);
};
