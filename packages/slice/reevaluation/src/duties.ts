// The duties that legs name, and when what was recorded of each changed, for anybody. That a duty stands otherwise, or is
// none any more, is told to each by their own sight and with their own day (`slice/question-reading`), and the consumer,
// which sees everything, may read neither. So a question lies in the lists at every such instant, whoever is told of it,
// and one that is new is told above without a word of what it is: where to look, and no more.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { BasisHeld } from "@civicsmith/slice-question-reading";
import { changesAt, transitionsFor } from "@civicsmith/substrate-obligations";
import type { State } from "./state.ts";
import { isAfter, must } from "./values.ts";

type Duty = Extract<LegTarget, { readonly kind: "occurrence" }>;
/** The duty a leg names, `null` where it names something else. */
export const dutyOf = (target: LegTarget): Duty | null => (target.kind === "occurrence" ? target : null);

/** Every instant at which a change was recorded of a duty that a question rests on. */
export function dutyMoves({ given }: State, bases: readonly BasisHeld[]): readonly Instant[] {
  const duties = bases.flatMap(({ legs }) => legs.flatMap(({ target }) => dutyOf(target) ?? []));
  const each = new Map(duties.map((one) => [`${one.obligation} ${one.occurrence}`, one]));
  return [...each.values()].flatMap(({ obligation, occurrence }) =>
    changesAt(given.obligations, obligation, occurrence),
  );
}
/** Whether one of them came after the last look at the question, or with it. */
export const isNewDutyMove = (moves: readonly Instant[], looked: Instant | null): boolean =>
  looked !== null && moves.some((one) => !isAfter(looked, one));

const CHANGES = 500;
/** Whether a call is told of the change recorded of a duty at an instant. One of a duty held no more is told as the leg is:
 *  so is that it went. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function isToldOfChange(
  { given }: State,
  ctx: CallContext,
  { obligation, occurrence }: Duty,
  since: Instant | null,
): Promise<boolean> {
  let after: string | null = null;
  do {
    const asked = { obligation, occurrence, knownOn: null, after, limit: CHANGES };
    const read: Awaited<ReturnType<typeof transitionsFor>> = await transitionsFor(given.obligations, ctx, asked);
    if (!read.ok && read.code === "obligation_unknown") return true;
    const page = must(read, "the changes of a duty");
    if (since !== null && page.items.some(({ at }) => at === since)) return true;
    after = page.next;
  } while (after !== null);
  return false;
}
