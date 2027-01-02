// The Action dashboard's second tier: what waits for this member, of actions, what was sent and what was approved, each
// with the act where it can be taken here, and else with the way to where it is.

import { itemKindWords } from "@civicsmith/edge-words";
import {
  act,
  day,
  field,
  form,
  itemClass,
  layout,
  link,
  moment,
  row,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { DashboardView } from "./actions-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, courtBefore, courtBeforeAny, daysWritten, line, small, space, turning } from "./parts.ts";

type Item = Answer<"readFeed">["items"][number];

/** The kinds of item of this area, by the package that raises them. */
const OURS: readonly string[] = [
  // `slice/action`, `slice/action-dates`
  "action_basis_moved",
  "action_date_passed",
  "action_date_reminder",
  "action_dates_left",
  // `slice/filings`
  "approved_told_otherwise",
  "approved_unsent",
  // `slice/counsel-packets`
  "packet_small_count",
  // `slice/litigation-holds`
  "hold_told",
  "hold_unsaid",
  // `slice/held-copies`
  "locked_copies_told",
  "locked_copies_wanted",
  "own_lawyers_file",
  // `slice/escalation`
  "escalation_stage_proposed",
];
const isHere = (project: string | null, { kind, homes }: Item): boolean =>
  OURS.includes(String(kind)) &&
  (project === null || homes.cases.some((one) => one.kind === "project" && String(one.id) === project));

/** The action that an item is about, as its subject or among what it rests on, or `null`. */
const actionOf = ({ subject, instances, basis }: Item): string | null =>
  [subject, ...instances, ...basis.rests].find(({ kind }) => kind === "action")?.id ?? null;

const MOVE = {
  mine: "screen.project-dashboard.move-yours",
  shared: "screen.project-dashboard.move-shared",
  nobody_yet: "screen.project-dashboard.move-nobodys",
} as const;

function wordsOf({ liking }: Pick<DashboardView, "liking">, item: Item): View {
  const words = itemKindWords({ name: item.kind, says: [] });
  const says = words?.says(item.summary.code) ?? null;
  const { subject, instances, whose, machineWork } = item;
  return together(
    says === null
      ? said(words?.name ?? "screen.project-dashboard.something")
      : said({ key: says, values: daysWritten(item.summary.values, liking.language) }),
    small(
      line(
        subject.title === null ? null : written(subject.title),
        ...instances.map(({ title }) => (title === null ? null : written(title))),
        whose === null ? null : said(MOVE[whose]),
        machineWork ? said("screen.project-dashboard.machine") : null,
      ),
    ),
  );
}

/** The kinds of item that are answered on Litigation hold. */
const ON_HOLD: readonly string[] = [
  "hold_told",
  "hold_unsaid",
  "locked_copies_told",
  "locked_copies_wanted",
  "own_lawyers_file",
];
/** The page of Litigation hold where an item is answered: that of the hold it is about, or of a hold's locked copies under way
 *  for a lawyer, or of the reader's own file for one, or one that every member is told of; or, of a legal threat, that of the
 *  action or the case it came to, or of its project; or of every hold and threat, where it has none of these. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
function holdOf(item: Item): string {
  const { subject, instances, basis, homes } = item;
  const all = [subject, ...instances, ...basis.rests, ...homes.cases];
  const on = [
    "litigation_hold",
    "locked_copies_taking",
    "own_lawyers_file",
    "lawyers_file",
    "action",
    "case",
    "project",
  ]
    .map((is) => all.find(({ kind }) => kind === is))
    .find((one) => one !== undefined);
  return screenAddress(AT.hold, { subject: on === undefined ? null : String(on.id) });
}

/** Answering a reminder: asking for it on a later day, or that it isn't needed again. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
function answering(view: DashboardView, clock: string): View {
  const name = `again-${clock}`;
  const before = courtBefore(view.readings.court, OPS.remindMe.name);
  return form(
    field({ name, label: "screen.action.remind-on", takes: "day" }),
    layout(
      "acts",
      act(OPS.remindMe, {
        key: `again-${clock}`,
        label: "screen.action.remind-again",
        args: ({ typed }) =>
          typed(name) === "" ? { missing: "screen.due-date.day-needed" } : { clock, on: typed(name) },
        ...before.after,
      }),
      act(OPS.remindMe, {
        key: `never-${clock}`,
        label: "screen.action.remind-no-more",
        tone: "quiet",
        args: () => ({ clock, on: null }),
      }),
    ),
  );
}

/** The date whose reminder an item is, or `null` for any other item. */
function remindedOf({ kind, door, options }: Item): string | null {
  if (String(kind) !== "action_date_reminder") return null;
  const leads = [...(Array.isArray(door) ? door : []), ...options];
  const on = leads.find(({ op }) => op.name === OPS.remindMe.name)?.on ?? null;
  return on === null ? null : String(on.id);
}

/** What can be done of an item here, and the way to the rest of it. */
// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
function actsOf(view: DashboardView, item: Item): View {
  const reminded = remindedOf(item);
  const isHold = ON_HOLD.includes(String(item.kind));
  const action = actionOf(item);
  // It is about the packet alone, and leads to no letter of its action.
  const packet = String(item.kind) === "packet_small_count" ? String(item.subject.id) : null;
  const isText = ["approved_told_otherwise", "approved_unsent"].includes(String(item.kind));
  return layout(
    "stack",
    reminded === null ? null : answering(view, reminded),
    packet !== null
      ? layout(
          "acts",
          link(screenAddress(AT.counsel, { subject: packet }), said("screen.actions.open-packet"), { as: "button" }),
        )
      : action === null && !isHold
        ? null
        : layout(
            "acts",
            isHold ? link(holdOf(item), said("screen.actions.open-hold"), { as: "button" }) : null,
            action === null
              ? null
              : link(
                  screenAddress(isText ? AT.startAndSend : AT.action, { subject: String(action) }),
                  said(isText ? "screen.actions.open-text" : "screen.actions.open-action"),
                  { as: "button" },
                ),
          ),
  );
}

/** What waits for the reader. That nothing does is said only once everything that could raise something has answered. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export function needsYou(view: DashboardView): View {
  const { memory, readings, remember, address } = view;
  return section(
    "screen.actions.needs",
    state(readings.feed, (feed) => {
      const here = feed.items.filter((item) => isHere(address.subject, item));
      const now = here.filter(({ snoozed }) => snoozed === null);
      const how = Object.values(feed.classes);
      const isUntold =
        how.some((one) => one !== "read" && one !== "more") ||
        (feed.next === null && how.some((one) => one === "more"));
      const isPart = feed.next !== null || memory.feedOn.length > 0;
      const putOff = here.length - now.length;
      return together(
        now.length === 0
          ? layout(
              "note",
              said(
                isUntold
                  ? "screen.project-dashboard.next-untold"
                  : isPart
                    ? "screen.actions.needs-none-so-far"
                    : "screen.actions.needs-none",
              ),
            )
          : together(
              now.some((item) => remindedOf(item) !== null) ? courtBeforeAny(readings.court, OPS.remindMe.name) : null,
              layout(
                "sheet",
                ...now.map((item) => {
                  const { deadline } = item;
                  return row({
                    key: String(item.id),
                    mark: itemClass(item.class),
                    words: wordsOf(view, item),
                    end:
                      deadline === null
                        ? null
                        : together(
                            said("screen.project-dashboard.due"),
                            space,
                            "day" in deadline ? day(deadline.day) : moment(deadline.at),
                          ),
                    says: actsOf(view, item),
                  });
                }),
              ),
            ),
        now.length > 0 && isUntold ? small(said("screen.project-dashboard.next-unread")) : null,
        putOff === 0 ? null : small(said({ key: "screen.project-dashboard.next-put-off", values: { count: putOff } })),
        feed.quieted === 0 ? null : small(said("screen.project-dashboard.next-quieted")),
        turning("feed", memory.feedOn, feed.next, (feedOn) => remember({ feedOn })),
      );
    }),
    { means: "screen.actions.needs-means" },
  );
}
