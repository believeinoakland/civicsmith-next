// What a look at a watched address found, in words, wherever it is told.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { Look } from "@civicsmith/slice-operations";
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
