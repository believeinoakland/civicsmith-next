// The team's four areas at a glance: what needs the member in each, and what the packages count of it.

import { codeWord } from "@civicsmith/edge-words";
import {
  area,
  called,
  layout,
  link,
  list,
  meter,
  moment,
  type Phrase,
  quiet,
  type Reading,
  said,
  section,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { type HomeView, invitedTo, isWhole, waiting } from "./home-seen.ts";
import type { Answer } from "./ops.ts";
import { joined, space } from "./parts.ts";

type Area = "investigation" | "action" | "members" | "administration";
/** Whether the feed or an area's own reads could not be had, so that what is shown of it may lack something. */
const failed = (...readings: readonly (Reading<unknown> | undefined)[]): boolean =>
  readings.some((one) => one?.is === "refused" || one?.is === "unreached");
const valueOf = <T>(reading: Reading<T> | undefined): T | null => (reading?.is === "read" ? reading.value : null);

// ---- which area an item is of ----

/** The kinds of item of each area but Investigation, which holds every other: what an investigation gathers and what it
 *  comes to. */
// canon:cfgkyx — Four areas: Investigation, Action, Members, Administration
const KINDS: Readonly<Record<Exclude<Area, "investigation">, readonly string[]>> = {
  action: [
    "action_basis_moved",
    "action_date_passed",
    "action_date_reminder",
    "action_dates_left",
    "action_source_ended",
    "approved_told_otherwise",
    "approved_unsent",
    "determination_outcome_moved",
    "determination_undetermined",
    "escalation_stage_proposed",
    "handed_agreement_wanted",
    "hold_told",
    "hold_unsaid",
    "locked_copies_told",
    "locked_copies_wanted",
    "own_lawyers_file",
    "packet_small_count",
  ],
  members: [
    "access_given",
    "administrator_ended",
    "ballot_open",
    "cover_given",
    "expertise_declared",
    "join_asked",
    "key_pending",
    "project_invited",
    "project_ownerless",
  ],
  administration: [
    "ai_account_stopped",
    "ai_account_to_reconnect",
    "ai_gateway_name_needed",
    "ai_warning_to_accept",
    "browser_not_seen_before",
    "choose_passphrase",
    "copy_left_behind",
    "domain_no_longer_shown",
    "engine_worse",
    "export_begun",
    "first_in_named",
    "leads_left_out",
    "place_held_now",
    "removed_bytes_held",
    "removed_file_held",
    "security_level_high",
    "security_tool_in_trouble",
    "signing_key_approved",
    "stayed_out_of_copy",
  ],
};
const areaOf = (kind: string): Area =>
  (["action", "members", "administration"] as const).find((one) => KINDS[one].includes(kind)) ?? "investigation";

/** Whether everything of an area that waits was read: the feed gave all it holds, and every source that raises something of
 *  the area answered. */
function isWholeOf(page: Answer<"readFeed">, of: Area): boolean {
  if (isWhole(page)) return true;
  const silent = page.sources.filter(({ failure }) => failure !== null);
  // Where no source is said to have failed, which kinds are missing isn't known.
  return (
    page.next === null && silent.length > 0 && !silent.some(({ kinds }) => kinds.some((one) => areaOf(one) === of))
  );
}
/** What needs the member in an area: how many things that wait for them are of it, an invitation to a project among them; or
 *  only that some are, or that it can't be told whether any is, where not everything of it was read. `null` where nothing
 *  does; `undefined`, which says nothing of it, while that is being read, and where nothing of this area is known to be
 *  missing but the feed lacks something. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
function needsIn(view: HomeView, of: Area): View | null | undefined {
  const { feed, own } = view.readings;
  if (feed.is === "waiting" || (of === "members" && own.is === "waiting")) return undefined;
  if (feed.is !== "read" || (of === "members" && own.is !== "read")) return said("screen.home.needs-untold");
  const invited = of === "members" && own.is === "read" ? invitedTo(own.value.given).length : 0;
  const count = waiting(feed.value, view).you.filter(({ kind }) => areaOf(kind) === of).length + invited;
  if (count > 0)
    return isWholeOf(feed.value, of)
      ? said({ key: "screen.home.need-you", values: { count } })
      : said("screen.home.some-need-you");
  if (isWhole(feed.value)) return null;
  return isWholeOf(feed.value, of) ? undefined : said("screen.home.needs-untold");
}

// ---- the readings ----

type Shown = {
  readonly to?: string;
  readonly readings?: readonly { readonly value: number | View; readonly words: View }[];
  /** What else is known, a line each; and how much of a limit is used, with the way to all of the use. */
  readonly body?: readonly View[];
  readonly meters?: readonly View[];
  readonly isMissing: boolean;
};
const counted = (value: number, words: Phrase) => ({ value, words: said(words) });

/** What an investigation holds and came to: the documents the member may see, and the case published last. */
function investigation({ readings: { documents, cases } }: HomeView): Shown {
  const held = valueOf(documents);
  const newest = valueOf(cases)?.cases[0];
  return {
    to: "/app/projects",
    isMissing: failed(documents, cases),
    ...(held !== null && {
      readings: [
        counted(held.total, "screen.home.documents"),
        counted(held.awaitingReview, "screen.home.documents-unlooked"),
      ],
    }),
    ...(newest !== undefined && {
      body: [
        together(
          said("screen.home.newest-case"),
          space,
          link(`/public/cases/${encodeURIComponent(newest.case)}`, called(newest.title)),
          called(", "),
          moment(newest.publishedAt),
        ),
      ],
    }),
  };
}

/** How the actions that the member may see stand, as `slice/action-dates` counts them. */
function action({ readings: { actions } }: HomeView): Shown {
  const all = valueOf(actions);
  return {
    to: "/app/actions",
    isMissing: failed(actions),
    ...(all !== null && {
      readings: [
        counted(all.ours, "screen.home.actions-ours"),
        counted(all.theirs, "screen.home.actions-theirs"),
        counted(all.replied, "screen.home.actions-replied"),
      ],
    }),
  };
}

/** The most members named with what they know. */
const KNOWING = 5;
/** Who is in the team, for an administrator: the roster and the invitations are theirs alone to read. */
function members({ readings: { roster, invitations } }: HomeView): Shown {
  const active = valueOf(roster)?.filter((one) => one.active) ?? [];
  const known = active.flatMap(({ member, expertise }) => expertise.map((one) => ({ member, ...one })));
  return {
    to: "/app/members",
    isMissing: failed(roster, invitations),
    readings: [
      counted(active.length, "screen.home.members-active"),
      counted(active.filter((one) => one.administrator).length, "screen.home.members-administrators"),
      counted(
        (valueOf(invitations) ?? []).filter(({ state }) => state === "open").length,
        "screen.home.members-invited",
      ),
    ],
    ...(known.length > 0 && {
      body: [
        together(
          said("screen.home.expertise"),
          space,
          joined(
            known
              .slice(0, KNOWING)
              .map(({ member, label, confirmations }) => [
                called(member),
                called(", "),
                written(label),
                space,
                quiet(
                  said(confirmations.length > 0 ? "screen.home.expertise-confirmed" : "screen.home.expertise-declared"),
                ),
              ]),
            "; ",
          ),
          known.length > KNOWING ? [space, said("screen.home.expertise-more")] : null,
        ),
      ],
    }),
  };
}

type Team = Answer<"ownersAi">["accounts"][number];
type Limit = Extract<Team, { readonly way: unknown }>["limits"][number];
type Amount = Limit["amount"];
/** An amount of use, in its unit. */
function amount(of: Amount, language: string): View {
  if (of.in !== "money")
    return said({ key: of.in === "tokens" ? "screen.home.tokens" : "screen.home.calls", values: { count: of.most } });
  const { amount: most, currency } = of.most;
  return called(new Intl.NumberFormat(language, { style: "currency", currency }).format(Number(most)));
}
const numberOf = (of: Amount): number => (of.in === "money" ? Number(of.most.amount) : of.most);

/** How much of the team's accounts is used against each limit on all of their use, for those the program tells it to: an
 *  account that has no such limit gives nothing to measure by, and one of which nothing was used nothing to show. */
// canon:rv0aqz — What reads at a glance on a dashboard
const uses = ({ readings: { ai }, liking }: HomeView): readonly View[] =>
  (valueOf(ai)?.accounts ?? []).flatMap((account) =>
    !("way" in account) || !account.on
      ? []
      : account.limits
          .filter(({ covers, counts, measurable }) => covers === "all" && counts === "everyone" && measurable)
          .filter(({ used, unstated }) => numberOf(used) > 0 || unstated !== null)
          .map((limit) =>
            meter({
              small: true,
              says: [
                called(account.name),
                called(", "),
                said(limit.per === "month" ? "screen.home.ai-month" : "screen.home.ai-day"),
                space,
                amount(limit.used, liking.language),
                space,
                said("screen.home.ai-of"),
                space,
                amount(limit.amount, liking.language),
                limit.unstated === null ? null : [called(". "), said("screen.home.ai-unstated")],
              ],
              used: numberOf(limit.used),
              limit: numberOf(limit.amount),
            }),
          ),
  );

/** What is installed and how hard the team is being tried, for an administrator. */
function administration(view: HomeView): Shown {
  const { level, parts, ai } = view.readings;
  const picture = level?.is === "read" ? level.value : undefined;
  const used = uses(view);
  const build = valueOf(parts)?.find(({ part }) => part === "main")?.build ?? null;
  return {
    to: "/app/settings",
    isMissing: failed(level, parts, view.me?.administrator === true ? ai : undefined),
    readings: [
      ...(build === null ? [] : [{ value: called(build), words: said("screen.home.release") }]),
      ...(picture === undefined
        ? []
        : [{ value: said(codeWord("credentials", picture.level)), words: said("screen.home.level") }]),
    ],
    meters:
      used.length === 0 ? [] : [...used, layout("links", link("/app/ai-providers", said("screen.ai-providers.title")))],
  };
}

// ---- the blocks ----

const AREAS: readonly (readonly [Area, Phrase, (view: HomeView) => Shown])[] = [
  ["investigation", "screen.home.area-investigation", investigation],
  ["action", "screen.home.area-action", action],
  ["members", "screen.home.area-members", members],
  ["administration", "screen.home.area-administration", administration],
];

/** Each area that has anything to show, or of which it can't be told whether it has: what needs the member in it, its
 *  readings, and what else is known of it. */
// canon:cfgkyx — Four areas: Investigation, Action, Members, Administration
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export function areas(view: HomeView): ViewPart {
  const drawn = AREAS.flatMap(([name, title, read]) => {
    const needs = needsIn(view, name);
    const { to, readings = [], body = [], meters = [], isMissing } = read(view);
    const hasReading = readings.some(({ value }) => value !== 0);
    if (!needs && !hasReading && body.length + meters.length === 0 && !isMissing) return [];
    return [
      area({
        title,
        readings,
        ...(to !== undefined && { to }),
        ...(needs !== undefined && { needs }),
        body: [
          body.length === 0 ? null : list(body),
          ...meters,
          isMissing ? layout("small", said("screen.project-dashboard.glance-unread")) : null,
        ],
      }),
    ];
  });
  return drawn.length === 0
    ? null
    : section("screen.home.areas", layout("areas", ...drawn), { means: "screen.home.areas-means" });
}
