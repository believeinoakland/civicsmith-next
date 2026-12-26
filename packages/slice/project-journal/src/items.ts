// What members are told: a milestone overdue, and a reminder that is due. Both are worked out under their reader's own
// sight as they are read, by the reading that `milestones` gives, so neither says what that one doesn't.
import type { Id } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemKind, registerItemProducer } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { lifeOf, PROJECTS_PAGE_MAX } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, remindMeOfMilestone, setMilestone, takeOffMilestone } from "./declare.ts";
import { eyesOf } from "./eyes.ts";
import type { MilestoneKept } from "./folds.ts";
import { Milestones } from "./milestones.ts";
import type { State } from "./state.ts";
import { accept, limitOf, must } from "./values.ts";

const common = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const milestoneOverdue: ItemKind<Exclude<C.MilestoneCode, C.ReminderCode>> = must(
  declareItemKind({
    ...common,
    name: "milestone_overdue",
    id: "project-journal-1",
    class: "status",
    says: ["overdue", "overdue_and_stuck", "overdue_unnamed", "overdue_and_stuck_unnamed"],
  }),
  "the kind of a milestone overdue",
);
const milestoneReminder: ItemKind<C.ReminderCode> = must(
  declareItemKind({
    ...common,
    name: "milestone_reminder",
    id: "project-journal-2",
    class: "to_do",
    resolves: [remindMeOfMilestone],
    says: ["reminder", "reminder_unnamed"],
  }),
  "the kind of a reminder of a milestone",
);
export const PROJECT_JOURNAL_ITEMS: typeof C.PROJECT_JOURNAL_ITEMS = Object.freeze([
  milestoneOverdue,
  milestoneReminder,
] as const);

/** What is said of one overdue, and of one whose name was expunged. */
const OVERDUE = {
  open: ["overdue", "overdue_unnamed"],
  stuck: ["overdue_and_stuck", "overdue_and_stuck_unnamed"],
} as const;

/** The later of two instants, the first being the first of a day. */
const later = <T extends string>(first: T, then: T): T => (Date.parse(then) > Date.parse(first) ? then : first);

/** What one member is told of one project they have joined, by a name of its own for each, which is its place too. */
function toldOf(state: State, ctx: CallContext, project: Id<string>): readonly Item[] {
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok || !state.given.joined(project, ctx.caller)) return [];
  const read = new Milestones(eyes.value);
  const today = state.today();
  // Nobody is told of an overdue date in a project that is closed, nor while nothing says whether it is.
  const isOpen = lifeOf(state.given.stances, project) === "open";
  const item = <Code extends C.MilestoneCode>(
    kind: ItemKind<Code>,
    [named, unnamed]: readonly [Code, Code],
    one: C.Milestone,
    rest: Pick<Item<Code>, "door" | "options" | "raised"> & { readonly of: string },
  ): Item<Code> => {
    const { of, ...told } = rest;
    const { words } = one.name;
    const { day } = one;
    const says =
      words === null ? { code: unnamed, values: { day } } : { code: named, values: { milestone: words, day } };
    return {
      kind,
      // A milestone brought from another project has its name there too, so the project is part of the key.
      key: `${project} ${one.milestone} ${of}`,
      subject: { kind: "milestone", id: one.milestone, title: words },
      instances: [],
      case: { kind: "project", id: project },
      summary: says,
      detail: says,
      basis: { rests: [{ kind: "project", id: project }], derivation: null },
      deadline: null,
      addressed: [{ to: "member", member: ctx.caller }],
      ...told,
    };
  };
  return read.inOrder().flatMap((kept: MilestoneKept): readonly Item[] => {
    const { milestone } = read.shown(kept);
    const on = { kind: "milestone", id: milestone.milestone };
    const items: Item[] = [];
    // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
    if (isOpen && milestone.looks === "overdue")
      items.push(
        item(milestoneOverdue, OVERDUE[milestone.stands === "stuck" ? "stuck" : "open"], milestone, {
          of: milestone.day,
          door: [{ op: setMilestone, on }],
          options: [{ op: takeOffMilestone, on }],
          raised: { at: later(state.within(milestone.day).until, milestone.at) },
        }),
      );
    const reminder = read.reminder(milestone.milestone);
    if (reminder !== null && reminder.on <= today)
      items.push(
        item(milestoneReminder, ["reminder", "reminder_unnamed"], milestone, {
          of: `reminder ${reminder.on}`,
          door: null,
          options: [],
          raised: { at: later(state.within(reminder.on).from, reminder.at) },
        }),
      );
    return items;
  });
}

export const registerItems = (state: State) =>
  registerItemProducer(state.given.items, {
    name: "project_journal",
    raises: PROJECT_JOURNAL_ITEMS,
    read: async (ctx, after, limit) => {
      // Each is a member's own, in their own queue: no assistant and no scheduler is told of any.
      if (ctx.class !== "interface") return accept({ items: [], next: null });
      const most = limitOf(limit, PROJECTS_PAGE_MAX);
      const all = [...state.given.everyProject()]
        .sort()
        .flatMap((project) => toldOf(state, ctx, project))
        .sort((a, b) => (a.key < b.key ? -1 : 1))
        .filter(({ key }) => after === null || key > after);
      const items = all.slice(0, most);
      return accept({ items, next: all.length > items.length ? (items.at(-1)?.key ?? null) : null });
    },
  });
