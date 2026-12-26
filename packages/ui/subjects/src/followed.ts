// Whether something followed is being read, told alike wherever a follow is listed: why it isn't run; that its turn is
// long past; and, of one that runs, how many looks in a row brought nothing, since when, and why.

import { codeWord } from "@civicsmith/edge-words";
import type { FollowLook, WhyNothingRead } from "@civicsmith/slice-follow-readings";
import type { Follow } from "@civicsmith/slice-following";
import {
  type Ask,
  called,
  identifier,
  look,
  moment,
  type Reading,
  said,
  tag,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { type Bundle, bundled, gapless } from "./parts.ts";

/** The latest looks of a follow, newest first. */
export type Looks = {
  readonly items: readonly Pick<FollowLook, "found" | "at">[];
  /** Whether there are earlier ones, which were not asked for. */
  readonly isCut: boolean;
};
type FollowsPage = { readonly items: readonly Follow[]; readonly next: string | null };
/** A page of follows, and the latest looks of each whose looks have to say why (`needsLooks`). */
export type FollowsRead = Bundle<FollowsPage, Readonly<Record<string, Looks>>>;

/** Whether the last looks of a follow brought nothing that can be read. */
export const isFailing = ({ failing }: Follow): boolean =>
  failing !== null && (failing.times > 0 || failing.heldBack > 0);
/** Whether the looks of a follow have to say why some of them brought nothing: `Follow.failing` says why the last
 *  reading did, so where the source or its file stood behind some and the team's own Civicsmith behind others, it leaves
 *  one of the two reasons out. */
export const needsLooks = ({ failing }: Follow): boolean =>
  failing !== null && failing.times > 0 && failing.heldBack > 0;

/** How many looks back a reason is looked for: as many as the op gives at once. */
const LOOKS = 200;
export const askLooks = ({ follow }: Follow): Ask<Looks> =>
  taken(look(OPS.followLooks, { followed: follow, reading: null, after: null, limit: LOOKS }), ({ items, next }) => ({
    items,
    isCut: next !== null,
  }));
/** Asks for a page of follows and, where one's looks have to say why they brought nothing, for those. */
export const withLooks = (follows: Ask<FollowsPage>): Ask<FollowsRead> =>
  bundled(follows, ({ items }) =>
    Object.fromEntries(items.filter(needsLooks).map((one) => [one.follow, askLooks(one)])),
  );

/** Why a look brought nothing, by the code that `Follow.failing` says it with; or `null` where it brought something, or
 *  its answer has no such code. */
function whyUnread({ found }: Looks["items"][number]): WhyNothingRead | null {
  switch (found.found) {
    case "refused":
    case "unreachable":
    case "not_taken":
      return found.found;
    case "not_followed":
      return "leads_elsewhere";
    case "held_back":
      return "held_by_our_pacing";
    case "not_sent":
      return "stopped_here";
    case "indeterminate":
      switch (found.why) {
        case "shell":
        case "not_rendered":
          return "shell_only";
        case "browser_stopped":
        case "capture_stopped":
          return "stopped_here";
        case "held_from_use":
          return found.why;
        default:
          return null;
      }
    default:
      return null;
  }
}
/** Whether a look read its source. One that sent nothing, or whose bytes wait to be settled, did not, nor does it say why
 *  the ones before it brought nothing. */
const hasReached = ({ found }: Looks["items"][number]): boolean =>
  found.found === "first" ||
  found.found === "unchanged" ||
  found.found === "changed" ||
  found.found === "removed" ||
  (found.found === "indeterminate" && (found.why === "version_removed" || found.why === "other_address"));
/** Whether a reason is a fact about the team's own copy, and says nothing of the source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const isOurs = (why: WhyNothingRead): boolean => why === "held_by_our_pacing" || why === "stopped_here";

/** The reason of the latest look that has one of the sort asked for. The looks that count go back to the last one that
 *  read the source before the first of the readings that failed: one that read it since is of a reading not settled yet,
 *  which ends nothing so far. */
function reasonOf(looks: Reading<Looks> | undefined, since: string, ours: boolean): View {
  if (looks === undefined || looks.is === "waiting") return said("screen.shell.loading");
  const { items, isCut } = looks.is === "read" ? looks.value : { items: [], isCut: false };
  const before = items.findIndex((one) => hasReached(one) && Date.parse(one.at) < Date.parse(since));
  const why = (before === -1 ? items : items.slice(0, before))
    .map(whyUnread)
    .find((one) => one !== null && isOurs(one) === ours);
  if (why) return said(codeWord("following", why));
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  return undetermined(
    said(before === -1 && isCut ? "screen.subject.follow-why-further" : "screen.subject.follow-why-untold"),
  );
}

/** How many looks in a row brought nothing that can be read, since when, and why. Those that the team's own Civicsmith
 *  held back or broke off are counted apart, with their own reason. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function failingTold(one: Follow, looks: Reading<Looks> | undefined): ViewPart {
  if (one.failing === null || !isFailing(one)) return null;
  const { times, since, heldBack, why, leadsTo } = one.failing;
  const counted = (key: "failing" | "failing-held" | "failing-held-alone", count: number): View =>
    said({ key: `screen.watched.${key}`, values: { count } });
  const from = together(gapless, moment(since), called(". "));
  const last = together(
    said(codeWord("following", why)),
    leadsTo === null ? null : together(gapless, said("screen.watched.moved-to"), gapless, identifier(leadsTo)),
  );
  const reason = (ours: boolean): View => (isOurs(why) === ours ? last : reasonOf(looks, since, ours));
  const ours = together(reason(true), gapless, said("screen.watched.failing-held-means"));
  if (times === 0) return together(counted("failing-held-alone", heldBack), from, ours);
  return together(
    counted("failing", times),
    from,
    reason(false),
    heldBack === 0 ? null : together(gapless, counted("failing-held", heldBack), gapless, ours),
  );
}

/** Why a follow isn't run, or that the turn of one that is has long passed. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const notRunTold = ({ running }: Follow): readonly ViewPart[] =>
  running.runs
    ? [
        running.overdue
          ? tag("screen.watched.overdue", { as: "attention", means: "screen.watched.overdue-means" })
          : null,
      ]
    : running.why.map((why) => said(codeWord("following", why)));
