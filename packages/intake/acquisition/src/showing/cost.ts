// That a member was shown what an act would take, as a value to give back with it.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import type { State } from "../state.ts";
import { digestOf, plain } from "../values.ts";

/** A digest of what was shown, to this caller, for this act. It holds nothing sealed, so it tells nothing and there is
 *  nothing in it to read; whoever judges the act forms it anew and compares. How long a thing would take is no part of
 *  it, since that changes with every page this copy measures. In a transaction it is given that transaction. */
export const costSeen = (
  state: State,
  ctx: CallContext,
  op: "read_again" | "transcribe_pages",
  shown: JsonValue,
  tx: Transaction | null = null,
): C.CostSeen =>
  digestOf(`${state.secret(tx)}\ncost\n${op}\n${canonicalJson(plain([ctx.caller, shown]))}`) as C.CostSeen;
