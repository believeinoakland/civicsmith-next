// The two lanes of the Timeline: what they did and what we did, each in order; where the dates don't settle the order of
// two, that and what would; what has no date, apart; and the dates that documents state.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { TimelineItem } from "@civicsmith/substrate-time";
import {
  called,
  type EventShown,
  field,
  fold,
  form,
  lanes,
  layout,
  link,
  press,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { dayTold } from "./due-working.ts";
import {
  atTimes,
  dateShown,
  documentName,
  doubtsOf,
  dueDateOf,
  entityNamed,
  exploreFrom,
  findInDocument,
  gapless,
  gradeOf,
  inLine,
  note,
  timelineOf,
  UNTOLD,
  wordFor,
} from "./parts.ts";
import { whenIt } from "./person-events.ts";
import { eventSaid, type Known, knownIn, MOST, type Reads, type TimelineView } from "./timeline-page.ts";

type Line = NonNullable<Reads["line"]>;

export const heldKey = (document: string): string => `held ${document}`;
export const orderKey = (a: string, b: string): string => `order ${a} ${b}`;

/** The first day a date may be, as far as it says; blank where it is open. */
const START = /^\d{4}(-\d{2})?(-\d{2})?/;
const startOf = ({ when }: TimelineItem): string => START.exec(when?.value ?? "")?.[0] ?? "";
/** Whether two dates settle their order by themselves: two days that aren't one. */
const settled = (a: TimelineItem, b: TimelineItem): boolean =>
  a.when?.precision !== "edtf" && b.when?.precision !== "edtf" && startOf(a) !== startOf(b);
const ORDERS = 20;
/** Each two events that stand next to each other in what they did, where their dates may leave open which came first. */
export const neighbors = (items: readonly TimelineItem[]): readonly (readonly [TimelineItem, TimelineItem])[] => {
  const events = items.filter(({ source, when }) => source === "time" && when !== null);
  return events
    .flatMap((one, nth): readonly (readonly [TimelineItem, TimelineItem])[] => {
      const next = events[nth + 1];
      return next === undefined || settled(one, next) ? [] : [[one, next]];
    })
    .slice(0, ORDERS);
};

const SOURCES: Readonly<Record<string, WordKey>> = {
  time: "screen.timeline.from-events",
  money: "screen.timeline.from-money",
  steps: "screen.timeline.from-steps",
  published: "screen.timeline.from-published",
};
const PUBLISHED: Readonly<Record<string, WordKey>> = {
  edition_published: "screen.timeline.edition-published",
  edition_deleted: "screen.timeline.edition-deleted",
  entry_withheld: "screen.timeline.entry-withheld",
  response_received: "screen.timeline.response-received",
};
/** What an item is, by its owner's word for it; or, where there is none, by where it comes from. */
export function whatItIs({ kind, source }: Pick<TimelineItem, "kind" | "source">): View {
  const own =
    source === "published"
      ? (PUBLISHED[kind] ?? wordFor("publication.entry-body.kind", kind.replace(/^entry_/, "")))
      : wordFor(source, kind);
  return said(own ?? SOURCES[source] ?? "screen.timeline.from-elsewhere");
}

/** Where an item comes from, for one that is no event. */
export const cameFrom = ({ source }: Pick<TimelineItem, "source">): ViewPart =>
  source === "time" ? null : said(SOURCES[source] ?? "screen.timeline.from-elsewhere");

const documentIn = ({ more }: Line, id: string): ViewPart => {
  const reading = more[heldKey(id)];
  if (reading?.is === "read" && "held" in reading.value)
    return thing({
      kind: "document",
      id,
      name: documentName(reading.value.held),
      card: [said("screen.subject.document-card")],
    });
  if (reading?.is === "waiting") return said(UNTOLD.waiting);
  return said(
    reading?.is === "refused" && reading.refusal.code === "document_unknown"
      ? "screen.subject.document-unseen"
      : UNTOLD.unread,
  );
};

/** Who took part, each in their part, and how well the event is established. */
const partsIn = ({ event, names }: Known): readonly ViewPart[] => {
  const governing = event.attestations.find(({ governs }) => governs) ?? event.attestations[0];
  return [
    ...event.participants.map(({ role, entity, vote }) =>
      together(
        said(codeWord("time.role", role)),
        called(": "),
        entityNamed(names, entity),
        vote === null ? null : called(` (${vote})`),
      ),
    ),
    event.status === null || event.status === "scheduled" ? null : said(codeWord("time", event.status)),
    governing === undefined ? null : gradeOf(governing.grade),
    ...(governing === undefined ? [] : doubtsOf(governing)),
  ];
};

const documentsOf = ({ cites }: TimelineItem): readonly string[] => [...new Set(cites.map(({ document }) => document))];

/** What follows from an item: the other views of it. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
const followed = ({ id }: TimelineItem): View =>
  fold(
    `follow-${id}`,
    "screen.subject.follow-from-here",
    layout(
      "links",
      link(timelineOf([id]), withIcon("timeline", said("screen.timeline.of-event"))),
      link(exploreFrom(id), withIcon("connection", said("screen.subject.connections-to"))),
      link(dueDateOf(id), withIcon("clock", said("screen.timeline.due-from-event"))),
    ),
  );

function saysOf(line: Line, known: ReadonlyMap<string, Known>, item: TimelineItem): ViewPart {
  const whole = known.get(item.id);
  return together(
    inLine(
      cameFrom(item),
      ...(whole === undefined ? [] : partsIn(whole)),
      ...documentsOf(item).map((document) => documentIn(line, document)),
    ),
    item.source === "time" ? followed(item) : null,
  );
}
const nameOf = (item: TimelineItem): View =>
  item.source === "time" ? thing({ kind: "event", id: item.id, name: whatItIs(item), card: [] }) : whatItIs(item);

/** When it was, and, where no more than a month or a year is known, that. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
function whenOf({ when }: TimelineItem, whole: Known | undefined): View {
  if (whole !== undefined && (whole.event.putOff || when === null)) return whenIt(whole.event);
  if (when === null) return undetermined(said("screen.person.event-undated"));
  if (when.precision !== "edtf") return dayTold(when);
  return inLine(
    dateShown(when.value),
    said(
      /^\d{4}-\d{2}$/.test(when.value)
        ? "screen.timeline.month-known"
        : /^\d{4}$/.test(when.value)
          ? "screen.timeline.year-known"
          : "screen.timeline.about-known",
    ),
  );
}

/** The items of both lanes in one order, each lane keeping its own. */
function merged(theirs: readonly TimelineItem[], ours: readonly TimelineItem[]): readonly TimelineItem[] {
  const [left, right] = [[...theirs], [...ours]];
  const all: TimelineItem[] = [];
  while (left[0] !== undefined || right[0] !== undefined) {
    const from =
      right[0] === undefined || (left[0] !== undefined && startOf(left[0]) <= startOf(right[0])) ? left : right;
    all.push(from.shift() as TimelineItem);
  }
  return all;
}

/** Two events whose dates don't settle which came first: whose word settles it, or that nothing does, with what would. */
// canon:tqqcs0 — The member sees the order worked out from the dates
// canon:tfvt4k — Where dates leave a pair undetermined, a standing "precedes" joining the two directly answers the order as cited
function openOrder(
  { memory, remember }: TimelineView,
  line: Line,
  known: ReadonlyMap<string, Known>,
  [one, other]: readonly [TimelineItem, TimelineItem],
): ViewPart {
  const reading = line.more[orderKey(one.id, other.id)];
  const told = (item: TimelineItem): View => {
    const whole = known.get(item.id);
    return whole === undefined ? inLine(whatItIs(item), whenOf(item, undefined)) : eventSaid(whole);
  };
  if (reading?.is !== "read" || !("order" in reading.value))
    return reading === undefined || reading.is === "waiting"
      ? null
      : layout("box", told(one), told(other), note("screen.timeline.order-unread"));
  const { order, by } = reading.value.order;
  const [first, second] = order === "after" ? [other, one] : [one, other];
  if (order !== "undetermined")
    return by === "precedes"
      ? layout("box", together(told(first), called(" → "), told(second)), note("screen.timeline.order-cited"))
      : null;
  const document = [...documentsOf(one), ...documentsOf(other)][0];
  return layout(
    "box",
    undetermined(together(said("screen.timeline.order-open"), gapless, told(one), called(" — "), told(other))),
    layout("small", said("screen.timeline.order-evidence")),
    layout(
      "acts",
      press({
        key: `date ${one.id} ${other.id}`,
        label: "screen.timeline.cite-date",
        means: "screen.timeline.opens-form",
        does: () => remember({ form: "attest", event: one.id, made: memory.made + 1 }),
      }),
      press({
        key: `first ${one.id} ${other.id}`,
        label: "screen.timeline.cite-first",
        means: "screen.timeline.opens-form",
        does: () => remember({ form: "link", relation: "precedes", event: one.id, made: memory.made + 1 }),
      }),
      document === undefined
        ? null
        : link(findInDocument(document), withIcon("search", said("screen.timeline.find-dates")), { as: "button" }),
    ),
  );
}

/** The days the timeline covers: every day until the member says otherwise. */
function covering({ memory, remember }: TimelineView): View {
  return fold(
    "days",
    "screen.timeline.days",
    form(
      field({ name: "days-from", label: "screen.subject.from", takes: "day", starts: memory.from }),
      field({ name: "days-until", label: "screen.subject.until", takes: "day", starts: memory.until }),
      layout(
        "acts",
        press({
          key: "days",
          label: "screen.timeline.days-show",
          means: "screen.timeline.days-means",
          tone: "primary",
          does: ({ typed }) => remember({ from: typed("days-from"), until: typed("days-until"), most: MOST }),
        }),
      ),
    ),
  );
}

// canon:z972r0 — The member sees "what they did" and "what we did" in two lanes, never mixed
// canon:v6yft8 — The two lanes are never interleaved as one
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
export function lanesOn(view: TimelineView): View {
  const { memory, remember, readings } = view;
  const known = knownIn(view);
  return together(
    state(atTimes(readings.line) ?? { is: "waiting" }, (line) => {
      const { whatTheyDid, whatWeDid, refused } = line.given;
      const placed = (items: readonly TimelineItem[]): readonly TimelineItem[] =>
        items.filter(({ when }) => when !== null);
      const nowhere = [...whatTheyDid, ...whatWeDid].filter(({ when }) => when === null);
      const both = merged(placed(whatTheyDid), placed(whatWeDid));
      const shown = (item: TimelineItem): EventShown => ({
        key: `${item.source} ${item.id} ${item.kind}`,
        when: whenOf(item, known.get(item.id)),
        what: strong(nameOf(item)),
        says: saysOf(line, known, item),
        ours: item.lane === "what_we_did",
      });
      const cut = [whatTheyDid, whatWeDid].some(({ length }) => length >= memory.most);
      return together(
        both.length === 0
          ? note(nowhere.length === 0 ? "screen.timeline.none" : "screen.timeline.none-dated")
          : lanes({
              theirs: codeWord("time", "what_they_did"),
              ours: codeWord("time", "what_we_did"),
              events: both.map(shown),
            }),
        ...refused.map(({ source }) =>
          undetermined(
            together(
              said("screen.timeline.source-unread"),
              gapless,
              said(SOURCES[source] ?? "screen.timeline.from-elsewhere"),
            ),
          ),
        ),
        cut
          ? layout(
              "acts",
              press({
                key: "more",
                label: "screen.timeline.more",
                means: "screen.timeline.more-means",
                tone: "quiet",
                does: () => remember({ most: memory.most + MOST }),
              }),
            )
          : null,
        ...neighbors(whatTheyDid).map((pair) => openOrder(view, line, known, pair)),
        nowhere.length === 0
          ? null
          : section(
              "screen.timeline.undated-title",
              layout(
                "sheet",
                ...nowhere.map((item) =>
                  row({
                    key: `${item.source} ${item.id} ${item.kind}`,
                    mark: withIcon("timeline"),
                    words: strong(nameOf(item)),
                    end: said("screen.timeline.undated-apart"),
                    beneath: saysOf(line, known, item),
                  }),
                ),
              ),
            ),
      );
    }),
    covering(view),
  );
}

export const factsKey = (document: string): string => `facts ${document}`;
/** The dates that documents about it state and no event here rests on yet. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export function datedOn(view: TimelineView): ViewPart {
  const dated = atTimes(view.readings.dated);
  if (dated === undefined) return null;
  const used = new Set(
    [...knownIn(view).values()].flatMap(({ event }) =>
      event.attestations.flatMap(({ by }) => ("datedFact" in by ? [by.datedFact as string] : [])),
    ),
  );
  return section(
    "screen.timeline.dated",
    state(dated, ({ given: { items, next }, more }) => {
      const documents = [...new Set(items.map(({ document }) => document))];
      const facts = documents.flatMap((document) => {
        const reading = more[factsKey(document)];
        return reading?.is === "read" && "facts" in reading.value ? reading.value.facts : [];
      });
      const asks = documents.map((document) => more[factsKey(document)]?.is ?? "waiting");
      const open = facts.filter(({ id }) => !used.has(id));
      return together(
        open.length > 0
          ? layout(
              "sheet",
              ...open.map((fact) => {
                const held = more[heldKey(fact.passage.document)];
                return row({
                  key: fact.id,
                  mark: withIcon("clock"),
                  words: [strong(dayTold(fact.value)), called(" · "), said(codeWord("time", fact.kind))],
                  end: gradeOf(fact.grade),
                  beneath: [
                    held?.is === "read" && "held" in held.value
                      ? thing({
                          kind: "document",
                          id: fact.passage.document,
                          name: documentName(held.value.held),
                          card: [said("screen.subject.document-card")],
                        })
                      : said(UNTOLD.unread),
                    fact.passage.extent.kind === "document" ? null : called(fact.passage.extent.ref),
                    ...doubtsOf(fact),
                  ],
                });
              }),
            )
          : asks.includes("waiting")
            ? note("screen.shell.loading")
            : null,
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        asks.some((is) => is === "refused" || is === "unreached")
          ? note("screen.timeline.dated-unread")
          : open.length === 0 && !asks.includes("waiting")
            ? note("screen.timeline.dated-none")
            : null,
        next === null ? null : note("screen.timeline.dated-cut"),
      );
    }),
    { means: "screen.timeline.dated-means" },
  );
}
