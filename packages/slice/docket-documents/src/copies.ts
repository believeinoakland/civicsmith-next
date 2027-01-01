// Which copy of a document would go. It may have to be waited for, so it is asked first; all else is judged in one turn,
// after the last wait, what stands in documents of a standard that is sold among it, asked once for all judged together.
import type { InformationId } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Carried, carry } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { printsOf } from "./contacts.ts";
import { textsIn } from "./sold.ts";
import { goesAsCarried, Known, type Prints, State } from "./state.ts";

/** How a document would travel on a docket now. What of a home stands in it is said beside it (`printedBar` of `bars.ts`), so it is
 *  asked of as if there were nothing to cover. */
export async function copyOf(state: State, ctx: CallContext, document: InformationId): Promise<Carried | null> {
  const [carried = null] = await carry(state.given.renditions, ctx, [document], () => [], "docket");
  return carried;
}

export const copiesFor: typeof C.copiesFor = async (documents, ctx, select, among, looks = true) => {
  const state = State.of(documents);
  const copies = new Map<string, Carried | null>();
  let prints: Prints = new Map();
  for (;;) {
    const selected = select();
    const all = among(selected);
    const asked = new Set(
      all.flatMap(({ as, document }) => (goesAsCarried(as) && !copies.has(document) ? [document] : [])),
    );
    const before = prints;
    if (looks) prints = await printsOf(state, ctx, all, before);
    if (asked.size === 0 && prints === before)
      return { selected, known: new Known(copies, textsIn(state, copies, all), prints).handle() };
    await Promise.all([...asked].map(async (one) => copies.set(one, await copyOf(state, ctx, one))));
  }
};
