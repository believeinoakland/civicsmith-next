// A member's queue: what waits for them, by the question or project it is under or in another order; what they hold back
// of it themselves; and what they answered.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { ItemClass } from "@civicsmith/kernel-notice";
import {
  type Ask,
  act,
  called,
  field,
  fold,
  heading,
  itemClass,
  layout,
  paragraph,
  press,
  row,
  type Screen,
  said,
  section,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Case, type Item, itemRow, raisedByMachine } from "./item.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, space, titled, turning } from "./parts.ts";
import { answered } from "./queue-answered.ts";
import { lessOf, muting, quieted } from "./queue-quiet.ts";
import { asks, type Memory, type Order, type QueueView, type Reads } from "./queue-seen.ts";
import { everySource, nothing, unanswered } from "./queue-sources.ts";

const CLASSES = ["to_do", "noticed", "status"] as const satisfies readonly ItemClass[];
/** The words of a kind's mark, which `edge/words` holds as fixed terms: its name, or what it means. */
const termOf = (one: ItemClass, part: "name" | "means"): WordKey => `mark.kind.${one}.${part}` as WordKey;
const ORDERS = ["usual", "raised", "due", "case", "kind"] as const satisfies readonly Order[];
/** The orders in which the items of one question or project stand together. */
const GROUPED: readonly Order[] = ["usual", "case"];

/** An item's row here, with muting it. */
const rowOf = (view: QueueView, item: Item, within: string | null): View =>
  row(itemRow(view, item, { within, less: muting(item) }));

// ---- by question and project ----

/** What stands together: the items under one question or project, those of the team's own Civicsmith, or the rest. */
type Group = { readonly under: Case | "installation" | null; readonly items: Item[] };
/** The items of a page by the nearest question or project of each that the member may see, in the order they came. */
// canon:3e8sf3 — Items are grouped by case, one standing entry per member and case
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
function groupsOf(items: readonly Item[]): readonly Group[] {
  const groups = new Map<string, Group>();
  for (const item of items) {
    const [nearest] = item.homes.cases;
    const under = nearest ?? (item.homes.installation ? "installation" : null);
    const key = under === null || under === "installation" ? String(under) : under.id;
    const group = groups.get(key) ?? { under, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}

/** The items under one question or project, with what holds them back. What is new there stays marked until the member
 *  says that they have seen it, since a list that is only drawn may never have been read. */
// canon:34498y — The entry is standing and accumulating; it notifies again only on a snooze increment or something new
function groupDrawn(view: QueueView, { under, items }: Group): View {
  const isCase = under !== null && under !== "installation";
  const within = isCase ? under.id : null;
  const raised = isCase ? raisedByMachine(under) : null;
  return section(
    isCase
      ? { thing: titled(under) ?? said("screen.queue.something") }
      : under === "installation"
        ? "screen.queue.installation"
        : "screen.queue.no-case",
    together(
      raised === null ? null : layout("small", raised),
      layout("sheet", ...items.map((item) => rowOf(view, item, within))),
      items.some((item) => item.new)
        ? layout(
            "acts",
            act(OPS.lookedAtCase, { key: within ?? String(under), tone: "quiet", args: () => ({ case: within }) }),
          )
        : null,
      isCase ? lessOf(under, items) : null,
    ),
  );
}

// ---- the list ----

/** What waits: the page as it came, less what the member put off, which stands with its undo beneath. */
function waiting(view: QueueView, page: Answer<"readFeed">): View {
  const { memory, remember } = view;
  const items = page.items.filter(({ snoozed }) => snoozed === null);
  return together(
    unanswered(page),
    items.length === 0
      ? nothing(page, memory.only, memory.turned.length === 0, page.items.length > 0)
      : GROUPED.includes(memory.order)
        ? together(...groupsOf(items).map((group) => groupDrawn(view, group)))
        : layout("sheet", ...items.map((item) => rowOf(view, item, null))),
    turning("queue", memory.turned, page.next, (turned) => remember({ turned })),
  );
}

/** What waits, or that the pages lapsed: the list has changed since the first of them was read. */
function list(view: QueueView): View {
  const { readings, memory, remember } = view;
  const { feed } = readings;
  if (feed?.is === "refused" && feed.refusal.code === "position_malformed" && memory.turned.length > 0)
    return together(
      layout("note", said("screen.queue.changed")),
      layout(
        "acts",
        press({
          label: "screen.queue.from-start",
          means: "screen.queue.from-start-means",
          tone: "primary",
          does: () => remember({ turned: [] }),
        }),
      ),
    );
  return state(asked(feed), (page) => waiting(view, page));
}

/** In which order the list stands, and which kind of it alone. */
// canon:cdawe7 — The queue's default order, re-sorting and folding
const choosing = ({ memory, remember }: QueueView): View =>
  layout(
    "acts",
    field({
      name: "order",
      label: "screen.queue.order",
      takes: { one: ORDERS.map((value) => ({ value, words: said(codeWord("feed.order", value)) })) },
      choices: "menu",
      atOnce: {
        stands: memory.order,
        choose: (value) => remember({ order: ORDERS.find((one) => one === value) ?? "usual", turned: [] }),
      },
    }),
    field({
      name: "only",
      label: "screen.queue.only",
      takes: {
        one: [
          { value: "every", words: said("screen.queue.every-kind") },
          ...CLASSES.map((value) => ({ value, words: said(termOf(value, "name")) })),
        ],
      },
      choices: "menu",
      atOnce: {
        stands: memory.only ?? "every",
        choose: (value) => remember({ only: CLASSES.find((one) => one === value) ?? null, turned: [] }),
      },
    }),
  );

/** How many items are open for the member, as the program counts them, and how the list stands. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
const howMany = ({ readings: { open }, memory }: QueueView): View =>
  together(
    state(asked(open), ({ count, whole }) =>
      said({ key: whole ? "screen.queue.count" : "screen.queue.count-least", values: { count } }),
    ),
    GROUPED.includes(memory.order) ? together(called(" · "), said("screen.queue.grouped")) : null,
  );

// canon:6mjkke — Your queue
export const queue: Screen<Reads, Memory> = {
  id: "queue",
  at: AT.queue,
  frame: "working",
  title: "screen.queue.title",
  place: "queue",
  opensPlace: true,
  memory: { shows: "waiting", order: "usual", only: null, turned: [], answersTurned: [] },
  asks: (address, memory) => asks(address, memory) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { memory, readings, remember } = view;
    if (memory.shows === "answered")
      return together(
        heading("screen.queue.purpose", "screen.queue.answered", said("screen.queue.answered-says")),
        answered(view),
        layout(
          "acts",
          press({
            label: "screen.queue.back",
            means: "screen.queue.back-means",
            icon: "back",
            does: () => remember({ shows: "waiting" }),
          }),
        ),
      );
    return together(
      heading("screen.queue.purpose", "screen.queue.title", howMany(view)),
      fold(
        "kinds",
        "screen.queue.kinds",
        together(...CLASSES.map((one) => paragraph(itemClass(one), space, said(termOf(one, "means"))))),
        { firstVisit: true },
      ),
      choosing(view),
      layout(
        "acts",
        press({
          label: "screen.queue.answered",
          means: "screen.queue.answered-means",
          icon: "accepted",
          does: () => remember({ shows: "answered" }),
        }),
      ),
      list(view),
      quieted(view),
      readings.feed?.is === "read" ? everySource(readings.feed.value) : null,
    );
  },
};
