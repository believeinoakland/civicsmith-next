// Which of the replies recorded may have come after a letter, and that one is recorded of a date that passed: read off the
// letters at each read, and kept nowhere. Whether a reply brought what was due is told by no rule: a member says so.
import { bounds, type When } from "@civicsmith/found-civil-time";
import type { EntryId, EntryShown } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { theDay } from "./days.ts";
import type { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";

/** The first moment an entry may have happened, and the first one after it; without end where that isn't known. */
function spanOf({ at }: EntryShown): { readonly from: number; readonly to: number } {
  const covers = bounds(at as When);
  const { earliest, latest } = "refused" in covers ? { earliest: null, latest: null } : covers;
  return {
    from: earliest === null ? Number.NEGATIVE_INFINITY : Date.parse(earliest),
    to: latest === null ? Number.POSITIVE_INFINITY : Date.parse(latest),
  };
}
/** Whether it is a reply that stands: from the addressee, or from anybody who may write for them. What a paper quotes
 *  somebody else as saying is none. */
const isReply = ({ is, stands, came, saidBy }: EntryShown): boolean =>
  is === "received" &&
  stands &&
  !(came === "found_elsewhere" && saidBy !== null && typeof saidBy === "object" && "other" in saidBy);

/** The contract's rule: which replies come after a letter. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export function repliesAfter(entries: readonly EntryShown[], sending: EntryId | null): readonly EntryShown[] {
  const sent = entries.find(({ entry }) => entry === sending);
  const replies = entries.filter((one) => isReply(one) && one !== sent);
  if (sent === undefined) return replies;
  const from = spanOf(sent);
  return replies.filter((one) => {
    if (one.answers === sent.entry) return true;
    const came = spanOf(one);
    const isSameSpan = came.from === from.from && came.to === from.to && Number.isFinite(came.to - came.from);
    return isSameSpan ? entries.indexOf(one) > entries.indexOf(sent) : came.to > from.from;
  });
}

/** The contract's `replied`, of a date that stands so. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
export function repliedTo(eyes: Eyes, date: HeldClock, stands: C.ClockStands): C.ClockShown["replied"] {
  if (stands !== "overdue" || date.owedBy === "us") return null;
  const entries = eyes.entries(date.action);
  // The letter that carries the date, and the one that states it, are no answer to it.
  const letters = [date.entry, date.said];
  const after = letters.map((letter) => new Set(repliesAfter(entries, letter)));
  const counted = entries.filter((one) => !letters.includes(one.entry) && after.every((replies) => replies.has(one)));
  if (counted.length === 0) return null;
  const days = counted.map(({ at }) => theDay(at as When));
  // One whose day isn't known may be later than the last whose day is.
  return { on: days.includes(null) ? null : (days.sort().at(-1) ?? null) };
}
