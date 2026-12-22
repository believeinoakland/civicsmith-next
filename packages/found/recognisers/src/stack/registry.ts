// The stack axis: a registry of the one shape, holding the built-in handlers, that says how a page was built.

import type { Identification, Page, PageContext, StackHandler, StackRegistry } from "../../contract.ts";
import { makeRegistry } from "../ladder.ts";
import { builtInHandlers, conservative } from "./handlers.ts";
import { pageFacts } from "./scan.ts";

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export function stackRegistry(): StackRegistry {
  const engine = makeRegistry<Page, StackHandler>();
  for (const h of builtInHandlers) engine.register(h);
  return {
    register: (h) => engine.register(h),
    all: () => engine.all(),
    identify(ctx: PageContext | null | undefined): Identification {
      const context: PageContext = ctx && typeof ctx === "object" ? ctx : {};
      const page: Page = { context, facts: pageFacts(context) };
      const r = engine.recognise(page);
      const handler = r.member ?? conservative;
      if (!r.matched)
        return { handler, confidence: "none", signals: [], considered: r.considered, why: "no_handler_recognised" };
      const kind = handler.kind ? handler.kind(page, r.confidence) : undefined;
      // A shell is a shell handler's match at certain and nothing less; it decides how a page is watched, never what
      // is read from it.
      const shell = handler.shell === true && r.confidence === "certain";
      return {
        handler,
        confidence: r.confidence,
        signals: r.signals,
        considered: r.considered,
        ...(kind !== undefined ? { kind } : {}),
        ...(shell ? { shell: true as const } : {}),
      };
    },
  };
}
