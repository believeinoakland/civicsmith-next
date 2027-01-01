// What a document is called in words that leave the team. Who gave it, and by which arrivals it may be called anything, is
// judged where a case and the docket ask it (`intake/sources`), and nothing here judges it again.
import { attributionOf } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { privateSite } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { type State, sessionRefused } from "./state.ts";
import { accept, refuse } from "./values.ts";

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function calledOut(state: State, ctx: CallContext, document: string): C.CalledOutside {
  const { sources } = state.given;
  const told = sources === undefined ? null : attributionOf(sources, ctx, document as Id<string>, "public");
  const { name, address } = told?.ok ? told.value.called : { name: null, address: null };
  const site = address === null ? null : privateSite(address);
  // A private link may name no site, and then nothing of it is given.
  return { document, name: name?.trim() || null, address: (site ?? address) || null, linkKept: Boolean(site) };
}
export async function calledOutsideRun(state: State, ctx: CallContext, { documents }: ArgsOf<typeof C.calledOutside>) {
  const session = sessionRefused(ctx);
  return session === null ? accept(documents.map((one) => calledOut(state, ctx, one))) : refuse(session);
}
