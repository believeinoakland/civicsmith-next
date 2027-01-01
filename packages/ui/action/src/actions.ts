// The Action dashboard, as a whole: how things stand at a glance, what needs the reader, and every action with whose move
// it is and its next date as a sentence.

import {
  called,
  cannotWait,
  field,
  heading,
  layout,
  link,
  type Phrase,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  strip,
  strong,
  table,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { needsYou } from "./actions-needs.ts";
import { asks, type DashboardView, type Memory, type Reads, SHOWS, type Shows } from "./actions-seen.ts";
import { AT, isUnread, line, note, projectNamed, small, turning, valueOf, wordsOf } from "./parts.ts";
import {
  actionNamed,
  addresseeSaid,
  clockSaid,
  heldBySaid,
  kindSaid,
  type Listed,
  moveSaid,
  tierSaid,
} from "./shown.ts";

// ---- what can't wait, and the numbers at a glance ----

const PASSED = {
  us: "screen.actions.passed-us",
  them: "screen.actions.passed-them",
  replied: "screen.actions.passed-them-replied",
  undetermined: "screen.actions.passed-nobody",
} as const;
/** The dates that passed and are still open, by whose they are, those of theirs with a reply recorded apart.
 *  Counted only where one read gave them all; one alone leads to its action. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
function pressing({ readings: { passed }, address }: DashboardView): View | null {
  if (isUnread(passed)) return small(said("screen.project-dashboard.pressing-unread"));
  if (passed.is !== "read" || passed.value.items.length === 0) return null;
  const here = screenAddress(AT.actions, { subject: address.subject });
  if (passed.value.next !== null) return note(said("screen.actions.passed-many"));
  return cannotWait(
    (["us", "them", "replied", "undetermined"] as const).map((whose) => {
      const [first, ...others] = passed.value.items.filter(
        ({ owedBy, replied }) => whose === (owedBy === "them" && replied !== null ? "replied" : owedBy),
      );
      return {
        count: first === undefined ? 0 : others.length + 1,
        words: said(PASSED[whose]),
        to:
          first !== undefined && others.length === 0
            ? screenAddress(AT.action, { subject: String(first.action) })
            : here,
      };
    }),
    here,
  );
}

// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
const glance = ({ readings }: DashboardView): View =>
  state(readings.glance, ({ pending, ours, theirs, replied }) =>
    strip([
      {
        label: "screen.actions.clocks",
        // The three are parts of one answer, whose dates are each somebody's or nobody's.
        value: pending.them + pending.us + pending.undetermined,
        change: line(
          ...(
            [
              ["screen.actions.clocks-us", pending.us],
              ["screen.actions.clocks-them", pending.them],
              ["screen.actions.clocks-nobody", pending.undetermined],
            ] as const
          ).map(([key, count]) => (count === 0 ? null : said({ key, values: { count } }))),
        ),
      },
      { label: "screen.action.our-move", value: ours },
      { label: "screen.action.their-move", value: theirs },
      { label: "screen.actions.replied", value: replied, change: said("screen.actions.replied-says") },
    ]),
  );

// ---- every action ----

const SHOWN: Readonly<Record<Shows, Phrase>> = {
  every: "screen.actions.show-every",
  ours: "screen.actions.show-ours",
  theirs: "screen.actions.show-theirs",
  ended: "screen.actions.show-ended",
  moved: "screen.actions.show-moved",
};
const isShows = (given: string): given is Shows => (SHOWS as readonly string[]).includes(given);

/** What comes next of an action, by how it stands, as the way to where that is done. */
const NEXT = {
  planned: ["screen.actions.next-planned", AT.startAndSend],
  active: ["screen.actions.next-active", AT.action],
  awaiting: ["screen.actions.next-awaiting", AT.action],
} as const;
const nextOf = ({ action, state: stands }: Listed): View | null =>
  stands === "resolved" || stands === "abandoned"
    ? null
    : link(screenAddress(NEXT[stands][1], { subject: String(action) }), said(NEXT[stands][0]));

/** What stands on an action beside its name: its kind, what governs a filing, and what a reader has to know of it. What is
 *  undetermined has a line of its own. */
function marks({ kind, label, tier: { governs }, confidential, basisMoved, held, withheld }: Listed): readonly View[] {
  const isTold = governs !== "undetermined";
  return [
    small(
      line(
        kindSaid({ kind, label }),
        isTold ? tierSaid(governs) : null,
        confidential ? tag("screen.actions.confidential", { means: "screen.actions.confidential-means" }) : null,
        withheld ? said("screen.actions.part-withheld") : null,
      ),
    ),
    ...(basisMoved ? [tag("screen.actions.basis-moved", { as: "attention" })] : []),
    ...(held === true ? [tag("screen.actions.under-hold", { as: "attention" })] : []),
    ...(isTold ? [] : [tierSaid(governs)]),
    ...(held === null ? [undetermined(said("screen.actions.hold-untold"))] : []),
  ];
}

// canon:9egx2d — The Action dashboard
function everyAction(view: DashboardView): View {
  const { memory, readings, remember, address } = view;
  return section(
    "screen.actions.every",
    together(
      field({
        name: "show",
        label: "screen.projects.show",
        takes: { one: SHOWS.map((value) => ({ value, words: said(SHOWN[value]) })) },
        choices: "menu",
        atOnce: {
          stands: memory.show,
          choose: (value) => remember({ show: isShows(value) ? value : "every", turned: [] }),
        },
      }),
      state(readings.all, ({ given: { items, next }, each }) => {
        const labels = each[0];
        const isFirst = memory.turned.length === 0 && next === null;
        return together(
          table({
            name: "actions",
            rows: items,
            key: ({ action }) => String(action),
            columns: [
              {
                heading: "screen.find.kind-action",
                cell: (one) => layout("stack", strong(actionNamed(one)), ...marks(one)),
                sortedBy: ({ name }) => name.words ?? "",
              },
              {
                heading: "screen.actions.column-to",
                cell: ({ to }) => layout("stack", addresseeSaid(to, labels), heldBySaid(view, to, labels)),
                undetermined: ({ to }) => (to.is === "undetermined" ? wordsOf(to.why) : null),
              },
              {
                heading: "screen.actions.column-move",
                cell: moveSaid,
                sortedBy: ({ move }) => ["ours", "theirs", "nobody"].indexOf(move),
              },
              {
                heading: "screen.actions.column-clock",
                means: "screen.actions.column-clock-means",
                cell: (one) => (one.next === null ? said("screen.actions.no-date") : clockSaid(view, one.next)),
              },
              { heading: "screen.actions.column-next", cell: nextOf },
            ],
            empty: said(
              !isFirst
                ? "screen.actions.none-here"
                : memory.show !== "every"
                  ? "screen.actions.none-such"
                  : address.subject === null
                    ? "screen.actions.none"
                    : "screen.actions.none-in-project",
            ),
          }),
          turning("actions", memory.turned, next, (turned) => remember({ turned })),
        );
      }),
    ),
    { means: "screen.actions.every-means" },
  );
}

export const actions: Screen<Reads, Memory> = {
  id: "actions",
  at: AT.actions,
  frame: "working",
  title: "screen.actions.title",
  place: "projects",
  path: ({ address, readings }) =>
    address.subject === null
      ? []
      : [
          {
            words: called(
              valueOf(readings.own)?.find(({ project }) => String(project) === address.subject)?.name ?? "…",
            ),
            to: `/app/project/${encodeURIComponent(address.subject)}`,
          },
        ],
  memory: { show: "every", turned: [], feedOn: [] },
  asks,
  draw: (view) => {
    const { address, readings } = view;
    const { subject } = address;
    return together(
      pressing(view),
      heading(
        "screen.actions.purpose",
        "screen.actions.title",
        subject === null
          ? said("screen.actions.says")
          : together(said("screen.actions.says-project"), called(" "), projectNamed(readings.own, subject)),
      ),
      glance(view),
      needsYou(view),
      everyAction(view),
      layout(
        "acts",
        link(screenAddress(AT.start, { subject }), withIcon("add", said("screen.start-action.title")), {
          as: "primary",
        }),
        link(screenAddress(AT.requestRecords, { subject }), said("screen.start-action.request-records"), {
          as: "button",
        }),
        subject === null
          ? null
          : link(screenAddress(AT.actions), said("screen.actions.all-projects"), { as: "button" }),
      ),
    );
  },
};
