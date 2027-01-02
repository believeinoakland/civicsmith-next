// What a document is called in words that leave the team. Who gave it, and by which arrivals it may be called anything, is
// judged where a case and the docket ask it (`intake/sources`), and nothing here judges it again. What of a person such a
// name holds is told as a letter is approved (`details.ts`); a packet for a lawyer calls each by its name whole.
import { captureHold, documentsSeen } from "@civicsmith/intake-capture";
import { attributionOf } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sessionRefused } from "@civicsmith/slice-filing-facts";
import { privateSite } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function calledOut(state: State, ctx: CallContext, document: string): Omit<C.CalledOutside, "here"> {
  const { sources } = state.given;
  const told = sources === undefined ? null : attributionOf(sources, ctx, document as Id<string>, "public");
  if (!told?.ok) return { document, name: null, address: null, linkKept: false };
  const { called } = told.value;
  const site = called.address === null ? null : privateSite(called.address);
  // A private link may name no site, and then nothing of it is given.
  return {
    ...{ document, name: called.name?.trim() || null, address: (site ?? called.address) || null },
    linkKept: Boolean(site),
  };
}
export async function calledOutsideRun(state: State, ctx: CallContext, { documents }: ArgsOf<typeof C.calledOutside>) {
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const seen = documentsSeen(captureHold(state.given.capturing), ctx, documents as readonly Id<string>[]);
  const here = seen.map((one) => one?.name?.trim() || one?.address || one?.uncaptured?.trim() || null);
  return accept(documents.map((one, at) => ({ ...calledOut(state, ctx, one), here: here[at] ?? null })));
}
