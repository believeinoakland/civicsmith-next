// What a look at a watched address found, in words, wherever it is told.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { Follow } from "@civicsmith/slice-following";
import type { Look, Watch } from "@civicsmith/slice-operations";
import type { PauseNow } from "@civicsmith/slice-standing-acts";
import {
  called,
  identifier,
  layout,
  list,
  moment,
  row,
  said,
  strong,
  tag,
  together,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { documentAt } from "./parts.ts";

const space = called(" ");

/** The words of a code that another package gave the look, where the list has some. */
function because(code: string): View | null {
  const key =
    foreignCodeWord("@civicsmith/slice-operations" as never, code) ??
    foreignCodeWord("@civicsmith/intake-fetch" as never, code);
  return key === null ? null : said(key);
}
const op = (code: Parameters<typeof codeWord<"operations">>[1]): View => said(codeWord("operations", code));

/** What a look found, as a sentence or two. */
export function foundWords({ found }: Pick<Look, "found">): View {
  switch (found.found) {
    case "first":
      return op(found.found);
    case "unchanged":
      return together(op(found.found), called(", "), op(found.by));
    case "changed":
      return found.judged === "undetermined" ? said("screen.watched.differs") : op(found.judged);
    case "waiting":
      return together(op(found.found), space, op(found.for));
    case "indeterminate":
      return together(op(found.found), space, because(found.why));
    case "removed":
      return together(
        op(found.found),
        called(". "),
        said(found.confirmed ? "screen.watched.gone-twice" : "screen.watched.gone-once"),
      );
    case "not_followed":
      return together(op(found.found), space, because(found.why));
    case "refused":
    case "unreachable":
      return together(said(codeWord("operations.found-unreachable.found", found.found)), space, because(found.reason));
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    case "held_back":
      return together(
        said("screen.watched.held-back"),
        space,
        said("screen.intake.asked-again-from"),
        space,
        moment(found.until),
        called("."),
      );
    case "not_taken":
    case "not_sent":
      return together(op(found.found), space, because(found.why));
  }
}

/** What the last look found, where it brought nothing that can be read: why the address isn't being read. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export function unreadWhy(last: Look | null): View | null {
  switch (last?.found.found) {
    case "refused":
    case "unreachable":
    case "held_back":
    case "not_followed":
    case "not_taken":
    case "not_sent":
      return foundWords(last);
    case "indeterminate":
      // Of these two something was read, and only the comparing failed.
      return last.found.why === "version_removed" || last.found.why === "other_address" ? null : foundWords(last);
    default:
      return null;
  }
}

type Nothing = NonNullable<NonNullable<Follow["failing"]>["other"]>;
/** Why the last reading brought nothing, and where its address led. */
const whyNothing = ({ why, leadsTo }: Nothing): View =>
  together(
    space,
    said(codeWord("following", why)),
    leadsTo === null ? null : together(space, said("screen.watched.moved-to"), space, identifier(leadsTo)),
  );
/** Whether the reason is the team's own doing, and says nothing of the source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const isOurs = ({ why }: Nothing): boolean => why === "held_by_our_pacing" || why === "stopped_here";

/** How many looks in a row brought nothing that can be read, and since when; those the team's own Civicsmith held back
 *  or broke off are counted apart. Of a follow it says beside each count why the latest of them did; of a watched
 *  address the last look says it (`unreadWhy`). */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function failingTold(failing: Watch["failing"] | Follow["failing"]): View | null {
  if (failing === null || (failing.times === 0 && failing.heldBack === 0)) return null;
  const { times, since, heldBack } = failing;
  const from = together(space, moment(since), called("."));
  const held = together(space, said("screen.watched.failing-held-means"));
  const reasons = "why" in failing ? [failing, failing.other] : [];
  const why = (ours: boolean): readonly View[] =>
    reasons.flatMap((one) => (one !== null && isOurs(one) === ours ? [whyNothing(one)] : []));
  if (times === 0)
    return together(
      said({ key: "screen.watched.failing-held-alone", values: { count: heldBack } }),
      from,
      held,
      ...why(true),
    );
  return together(
    said({ key: "screen.watched.failing", values: { count: times } }),
    from,
    ...why(false),
    heldBack === 0
      ? null
      : together(space, said({ key: "screen.watched.failing-held", values: { count: heldBack } }), held),
    ...why(true),
  );
}

/** One look: when it was, why it was made, what it found, and what of the page it could not tell. */
export function lookRow(seen: Look, index: number): View {
  return row({
    key: `${seen.at} ${index}`,
    mark: withIcon(seen.flagged ? "changed" : "search"),
    words: strong(foundWords(seen)),
    beneath: [
      moment(seen.at),
      said(codeWord("operations.look.because", seen.because)),
      seen.route === "archive" ? said("screen.watched.by-archive") : null,
      seen.document === null || !seen.isNew ? null : documentAt(seen.document),
      seen.movedTo === null ? null : together(said("screen.watched.moved-to"), space, identifier(seen.movedTo)),
    ],
    // canon:tk9pk1 — Watched addresses
    says: seen.rendered ? said("screen.watched.rendered") : null,
  });
}

/** That the team's Civicsmith fetches nothing by itself now, wherever looks are told. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export function pausedNow(paused: PauseNow): View | null {
  if (paused === null) return null;
  if (paused === "pause_unread") return turnedAway(op(paused));
  return turnedAway(
    strong(said("screen.watched.is-paused")),
    space,
    said({ key: "screen.watched.paused-by", values: { member: paused.by } }),
    called(", "),
    moment(paused.at),
    called(". "),
    paused.reason === null ? null : [written(paused.reason), space],
    said("screen.watched.while-paused"),
  );
}

type Run = { readonly next: string | null; readonly overdue: boolean; readonly due: boolean } & (
  | { readonly runs: true }
  | { readonly runs: false; readonly why: readonly string[] }
);
/** When something is looked at next, whether that has come, and why it isn't looked at where it is not. */
export const turnOf = (running: Run): readonly (View | null)[] => [
  running.overdue
    ? tag("screen.watched.overdue", { as: "attention", means: "screen.watched.overdue-means" })
    : running.due
      ? tag("screen.watched.due", { as: "strong" })
      : running.next === null
        ? null
        : together(said("screen.watched.next"), space, moment(running.next)),
  ...(running.runs
    ? []
    : running.why.map((why) => {
        const key =
          foreignCodeWord("@civicsmith/slice-operations" as never, why) ??
          foreignCodeWord("@civicsmith/slice-following" as never, why);
        return key === null ? said("screen.watched.not-running") : said(key);
      })),
];

/** Addresses, a line for each. */
export const addressList = (all: readonly string[]): View =>
  all.length === 1 && all[0] !== undefined
    ? identifier(all[0])
    : layout("small", list(all.map((one) => identifier(one))));
