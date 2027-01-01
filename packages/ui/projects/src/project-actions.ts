// The project's actions, its records requests among them, on Project and on its dashboard: whose move each is and its next
// date; and, on Project, the ways to start one. Each is worked on at its own page (`ui/action`).

import { codeWord, findWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  expunged,
  gap,
  layout,
  link,
  type Phrase,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { DashboardView } from "./dashboard-seen.ts";
import type { Answer } from "./ops.ts";
import { line, space, turning, wentFrom } from "./parts.ts";
import { isIn, type ProjectView, projectOf } from "./project-seen.ts";

type Listed = Answer<"actions">["items"][number];
const nameSaid = ({ words }: { readonly words: string | null }): View => (words === null ? expunged : written(words));

const OWN: Readonly<Record<string, Phrase>> = {
  records_request: "screen.action.kind-records-request",
  request_for_comment: "screen.action.kind-request-for-comment",
  other: "screen.action.kind-other",
};
/** A kind of action by its name: what the team's places call it; where they call it nothing, or not the same, the
 *  product's own word for its own; and else its key, as words. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
const kindSaid = ({ kind, label }: { readonly kind: string; readonly label: string | null }): View => {
  const own = OWN[kind];
  return label !== null ? called(label) : own === undefined ? called(kind.replaceAll("_", " ")) : said(own);
};

type Due = NonNullable<NonNullable<Listed["next"]>["due"]>;
/** Why no day can be told of a date. */
const becauseOf = ({ code, fills }: Extract<Due, { readonly undetermined: unknown }>["why"]): View => {
  const key = findWord(`civil-time.${code}`)?.key ?? null;
  return said(key === null ? "screen.due-date.because-unworded" : ({ key, values: fills } as Phrase));
};
/** Its next date: what is due, and the day; or how that stands, where it is not one settled day still to come, and why
 *  where no day can be told. How it was counted, and which law it is from, stand on the action's page; that its day isn't in
 *  the words cited for it, and that something went of what it is counted from, stand here too. */
// canon:8ghvb1 — Undetermined is a first-class answer
function nextSaid(view: Parameters<typeof wentFrom>[0], { next }: Listed): View {
  if (next === null) return said("screen.actions.no-date");
  const { says, due, stands, isDueUnfound, removed } = next;
  const at = due !== null && "due" in due && !("candidates" in due.due) ? due.due : null;
  const value = at === null ? null : typeof at === "string" ? at : String((at as { readonly value: unknown }).value);
  const isDay = value !== null && /^\d{4}-\d{2}-\d{2}/.test(value);
  if (due !== null && "undetermined" in due)
    return together(line(nameSaid(says), undetermined(becauseOf(due.why))), wentFrom(view, removed));
  return together(
    line(
      nameSaid(says),
      stands === "pending" ? null : said(codeWord("action-dates", stands)),
      isDay ? day(value.slice(0, 10)) : due === null ? gap("withheld") : said("screen.project.action-day-untold"),
    ),
    isDueUnfound === true ? layout("small", said("screen.actions.day-not-found")) : null,
    wentFrom(view, removed),
  );
}

/** One action: its name, which leads to it, its kind, whose move it is and its next date; ended ones say how. */
// canon:9egx2d — The Action dashboard
function actionRow(view: Parameters<typeof wentFrom>[0], one: Listed): View {
  const { action, name, move, resolution, state: stands, withheld } = one;
  const shown = nameSaid(name);
  return row({
    key: String(action),
    words: together(
      strong(
        thing({
          kind: "action",
          id: String(action),
          name: shown,
          card: [shown, kindSaid(one), said("screen.action.card")],
        }),
      ),
      space,
      move === "nobody"
        ? tag(codeWord("action", resolution ?? stands), { as: "plain" })
        : tag(move === "ours" ? "screen.action.our-move" : "screen.action.their-move", {
            as: move === "ours" ? "strong" : "faint",
          }),
    ),
    beneath: line(kindSaid(one), withheld ? said("screen.actions.part-withheld") : null),
    says: move === "nobody" ? null : nextSaid(view, one),
  });
}

const page = (screen: string, project: string): string => `/app/${screen}/${encodeURIComponent(project)}`;

/** The project's actions on its own page, a page at a time, with starting one for whoever takes part in it. */
// canon:e7r034 — Project
export function actionsHere(view: ProjectView): View {
  const { memory, readings, remember, address } = view;
  const project = projectOf(address);
  const isOpen = readings.work.is === "read" && readings.work.value.stage.life.is === "open";
  return section(
    "screen.project.actions",
    layout(
      "stack",
      state(readings.actions, ({ items, next }) =>
        together(
          items.length > 0
            ? layout("sheet", ...items.map((one) => actionRow(view, one)))
            : layout(
                "note",
                said(
                  memory.actionsOn.length === 0 && next === null
                    ? "screen.actions.none-in-project"
                    : "screen.actions.none-here",
                ),
              ),
          turning("actions", memory.actionsOn, next, (actionsOn) => remember({ actionsOn })),
        ),
      ),
      layout(
        "acts",
        isIn(view) && isOpen
          ? together(
              link(page("start-action", project), withIcon("add", said("screen.start-action.title")), { as: "button" }),
              link(page("request-records", project), said("screen.start-action.request-records"), { as: "button" }),
            )
          : null,
        link(page("actions", project), said("screen.project.to-actions"), { as: "button" }),
        link(page("litigation-hold", project), said("screen.hold.title"), { as: "button" }),
        link(page("brief-counsel", project), said("screen.brief-counsel.title"), { as: "button" }),
      ),
    ),
    { means: "screen.project.actions-means" },
  );
}

/** How many of the actions that go on the dashboard names. */
const NAMED = 5;
/** Whose move each action is that goes on, the project's own first; nothing where none does. That there are more than are
 *  named here, or more than were read, is said. */
// canon:27nnqt — A project's dashboard
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
export function whoseMove(view: DashboardView): View | null {
  const read: Reading<Answer<"actions">> = view.readings.actions;
  if (read.is === "waiting") return null;
  const items = read.is === "read" ? read.value.items : [];
  const going = [...items.filter(({ move }) => move === "ours"), ...items.filter(({ move }) => move === "theirs")];
  const isPart = read.is === "read" && read.value.next !== null;
  if (read.is === "read" && going.length === 0 && !isPart) return null;
  return section(
    "screen.project.actions",
    layout(
      "stack",
      going.length === 0 ? null : layout("sheet", ...going.slice(0, NAMED).map((one) => actionRow(view, one))),
      read.is !== "read"
        ? layout("small", said("screen.project-dashboard.actions-unread"))
        : going.length > NAMED || isPart
          ? layout("small", said("screen.project-dashboard.actions-more"))
          : null,
      layout("links", link(page("actions", projectOf(view.address)), said("screen.project.to-actions"))),
    ),
    { means: "screen.project-dashboard.actions-means" },
  );
}
