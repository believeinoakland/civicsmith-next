// The two lanes of the Timeline: what they did and what we did, each in order; where the dates don't settle the order of
// two, that and what would; what has no date, apart; and the dates that documents state.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { Timeline, TimelineItem } from "@civicsmith/substrate-time";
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
  type Reading,
  type RemovedFrom,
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
  daysOf,
  documentName,
  doubtsByDay,
  dueDateOf,
  entityNamed,
  exploreFrom,
  findInDocument,
  gapless,
  gradeByDay,
  inLine,
  marked,
  moneyAt,
  note,
  placeSaid,
  removedSaid,
  timelineOf,
  today,
  UNTOLD,
  wordFor,
} from "./parts.ts";
import { whenIt } from "./person-events.ts";
import { linksBeneath, linksUnread } from "./timeline-links.ts";
import {
  aloneIn,
  becameOf,
  type DatedRead,
  eventSaid,
  type FactAsked,
  isTurnedRound,
  type Known,
  type KnownEvents,
  knownIn,
  LINE_MOST,
  type LineAsked,
  type Memory,
  MOST,
  type Reads,
  recorded,
  shownBy,
  type TimelineView,
} from "./timeline-page.ts";

type Line = NonNullable<Reads["line"]>;

export const heldKey = (document: string): string => `held ${document}`;
export const orderKey = (a: string, b: string): string => `order ${a} ${b}`;

/** The first day a date may be, for where an item stands; blank where it is open. */
const startOf = ({ when }: TimelineItem): string => (when === null ? "" : (daysOf(when.value)?.[0] ?? ""));
/** Whether the dates of two may leave open which came first: the days they may be meet, and no time of day tells. */
function mayBeOpen({ when: a }: TimelineItem, { when: b }: TimelineItem): boolean {
  if (a === null || b === null) return false;
  const [one, other] = [daysOf(a.value), daysOf(b.value)];
  if (one === null || other === null) return true;
  if (one[0] > other[1] || other[0] > one[1]) return false;
  const isTimed = [a, b].every(({ precision }) => precision === "minute" || precision === "second");
  return !isTimed || a.zone !== b.zone || a.value.slice(0, 16) === b.value.slice(0, 16);
}
type Pair = readonly [TimelineItem, TimelineItem];
const ORDERS = 20;
/** Of what they did, each two events whose dates may leave open which came first: those standing next to each other, up
 *  to so many, are asked about and told each by itself; every other pair is counted, at the one of the two whose date
 *  says less. */
// canon:tqqcs0 — The member sees the order worked out from the dates
export function ordersOf(items: readonly TimelineItem[]): {
  readonly asked: readonly Pair[];
  readonly others: ReadonlyMap<string, number>;
} {
  const events = items.filter(({ source, when }) => source === "time" && when !== null);
  const asked: Pair[] = [];
  const others = new Map<string, number>();
  const isWider = (one: TimelineItem, other: TimelineItem): boolean => {
    const [[first, last], [from, to]] = [daysOf(one.when?.value ?? ""), daysOf(other.when?.value ?? "")].map(
      (days) => days ?? ["", "9999"],
    ) as [readonly [string, string], readonly [string, string]];
    return first < from || (first === from && last >= to);
  };
  events.forEach((one, nth) => {
    events.slice(nth + 1).forEach((other, next) => {
      if (!mayBeOpen(one, other)) return;
      if (next === 0 && asked.length < ORDERS) return asked.push([one, other]);
      const { id } = isWider(one, other) ? one : other;
      others.set(id, (others.get(id) ?? 0) + 1);
    });
  });
  return { asked, others };
}

const SOURCES: Readonly<Record<string, WordKey>> = {
  time: "screen.timeline.from-events",
  money: "screen.timeline.from-money",
  steps: "screen.timeline.from-steps",
  published: "screen.timeline.from-published",
};
const PUBLISHED: Readonly<Record<string, WordKey>> = {
  edition_published: "screen.timeline.edition-published",
  response_received: "screen.timeline.response-received",
};
/** What an item is, by its owner's word for it; or, where there is none, by where it comes from. */
export function whatItIs({ kind, source }: Pick<TimelineItem, "kind" | "source">): View {
  const own =
    source === "published"
      ? (PUBLISHED[kind] ?? wordFor("public-docket.entry-body.kind", kind.replace(/^entry_/, "")))
      : wordFor(source, kind);
  return said(own ?? SOURCES[source] ?? "screen.timeline.from-elsewhere");
}

/** Where an item comes from, for one that is no event. */
export const cameFrom = ({ source }: Pick<TimelineItem, "source">): ViewPart =>
  source === "time" ? null : said(SOURCES[source] ?? "screen.timeline.from-elsewhere");

/** A document that was asked for beside what cites it; or that it is still being read, or could not be. */
const documentIn = (more: Readonly<Record<string, Reading<LineAsked | FactAsked>>>, id: string): ViewPart => {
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

/** Who took part, each in their part, and what became of it, where that is told. */
const partsIn = ({ event, names }: Known, day: string): readonly ViewPart[] => [
  ...(names === null
    ? [event.participants.length === 0 ? null : said("screen.timeline.who-on-its-own")]
    : event.participants.map(({ role, entity, vote }) =>
        together(
          said(codeWord("time.role", role)),
          called(": "),
          entityNamed(names, entity),
          vote === null ? null : called(` (${vote})`),
        ),
      )),
  event.status === null ? null : becameOf(event, day),
];
/** A line on an event with how well it is established, and that what became of it can't be told. */
const eventMarked = (line: View, { event }: Known, day: string): View => {
  const governing = event.attestations.find(({ governs }) => governs) ?? event.attestations[0];
  return marked(
    line,
    governing,
    governing === undefined ? null : gradeByDay(governing),
    event.status === null ? becameOf(event, day) : null,
  );
};
/** What is said of an event that wasn't read whole: it stands on its day, and may have been put off. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const untoldSaid = ({ untold }: KnownEvents): View =>
  untold === "waiting" ? said("screen.timeline.event-waiting") : undetermined(said("screen.timeline.event-unread"));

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

function saysOf(
  line: Line,
  known: KnownEvents,
  item: TimelineItem,
  others: number,
  { liking, now, readings, address }: TimelineView,
): ViewPart {
  const whole = known.all.get(item.id);
  // Of an event on its own page the links stand there by themselves, each with what it rests on.
  const isAlone = aloneIn(shownBy(address.subject, address.within)) === item.id;
  const day = today(now).value;
  const documents = documentsOf(item).map((document) => documentIn(line.more, document));
  return together(
    item.source !== "time"
      ? inLine(cameFrom(item), ...documents)
      : whole !== undefined
        ? eventMarked(inLine(...partsIn(whole, day), ...documents), whole, day)
        : known.untold === "waiting"
          ? inLine(untoldSaid(known), ...documents)
          : marked(inLine(...documents), undefined, untoldSaid(known)),
    whole === undefined
      ? null
      : removedSaid([...whole.event.removed, ...whole.event.participantsRemoved], liking.language),
    others === 0
      ? null
      : layout("small", undetermined(said({ key: "screen.timeline.order-others", values: { count: String(others) } }))),
    ...(item.source !== "time" || isAlone ? [] : linksBeneath(atTimes(readings.links), known, item.id)).map((link) =>
      layout("small", link),
    ),
    item.source === "time" ? followed(item) : null,
  );
}
const nameOf = (item: TimelineItem): View =>
  item.source === "time"
    ? thing({ kind: "event", id: item.id, name: whatItIs(item), card: [] })
    : item.source === "money"
      ? link(moneyAt(item.id), whatItIs(item))
      : whatItIs(item);

/** When it was, and, where no more than a month or a year is known, that. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export function whenOf({ when }: TimelineItem, whole: Known | undefined): View {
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
export function merged(theirs: readonly TimelineItem[], ours: readonly TimelineItem[]): readonly TimelineItem[] {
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
  known: KnownEvents["all"],
  [one, other]: Pair,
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
        does: () => remember({ ...recorded(memory), form: "attest", pair: [one.id, other.id] }),
      }),
      press({
        key: `first ${one.id} ${other.id}`,
        label: "screen.timeline.cite-first",
        means: "screen.timeline.opens-form",
        // The member chooses which of the two came first: that is what they cite.
        does: () => remember({ ...recorded(memory), form: "link", relation: "precedes", pair: [one.id, other.id] }),
      }),
      document === undefined
        ? null
        : link(findInDocument(document), withIcon("search", said("screen.timeline.find-dates")), { as: "button" }),
    ),
  );
}

/** Which days are shown, where the member chose some. */
const daysShown = ({ from, until }: Memory): ViewPart =>
  from === "" && until === ""
    ? null
    : layout(
        "note",
        said("screen.timeline.days-only"),
        ...(from === "" ? [] : [gapless, said("screen.subject.from"), gapless, dateShown(from)]),
        ...(until === "" ? [] : [gapless, said("screen.subject.until"), gapless, dateShown(until)]),
      );

/** The sources of the timeline that could not be read. */
export const unreadSources = ({ refused }: Pick<Timeline, "refused">): readonly View[] =>
  refused.map(({ source }) =>
    undetermined(
      together(
        said("screen.timeline.source-unread"),
        gapless,
        said(SOURCES[source] ?? "screen.timeline.from-elsewhere"),
      ),
    ),
  );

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
  const { memory, remember, readings, liking } = view;
  const known = knownIn(view);
  // Nothing is asked for days written the wrong way round, so nothing is said to be there or not.
  if (isTurnedRound(memory)) return together(note("screen.timeline.days-turned"), covering(view));
  return together(
    daysShown(memory),
    linksUnread(atTimes(readings.links)),
    state(atTimes(readings.line) ?? { is: "waiting" }, (line) => {
      const { whatTheyDid, whatWeDid, refused, removed } = line.given;
      const placed = (items: readonly TimelineItem[]): readonly TimelineItem[] =>
        items.filter(({ when }) => when !== null);
      const nowhere = [...whatTheyDid, ...whatWeDid].filter(({ when }) => when === null);
      const both = merged(placed(whatTheyDid), placed(whatWeDid));
      const { asked, others } = ordersOf(whatTheyDid);
      const shown = (item: TimelineItem): EventShown => ({
        key: `${item.source} ${item.id} ${item.kind}`,
        when: whenOf(item, known.all.get(item.id)),
        what: strong(nameOf(item)),
        says: saysOf(line, known, item, item.source === "time" ? (others.get(item.id) ?? 0) : 0, view),
        ours: item.lane === "what_we_did",
      });
      const cut = [whatTheyDid, whatWeDid].some(({ length }) => length >= memory.most);
      const none =
        nowhere.length > 0
          ? "screen.timeline.none-dated"
          : refused.length > 0
            ? "screen.timeline.none-read"
            : memory.from !== "" || memory.until !== ""
              ? "screen.timeline.none-in-days"
              : "screen.timeline.none";
      return together(
        removedSaid(removed, liking.language),
        both.length === 0
          ? note(none)
          : lanes({
              theirs: codeWord("time", "what_they_did"),
              ours: codeWord("time", "what_we_did"),
              events: both.map(shown),
            }),
        ...unreadSources(line.given),
        !cut
          ? null
          : memory.most >= LINE_MOST
            ? note("screen.timeline.more-cut")
            : layout(
                "acts",
                press({
                  key: "more",
                  label: "screen.timeline.more",
                  means: "screen.timeline.more-means",
                  tone: "quiet",
                  does: () => remember({ most: Math.min(memory.most + MOST, LINE_MOST) }),
                }),
              ),
        ...asked.map((pair) => openOrder(view, line, known.all, pair)),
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
                    beneath: saysOf(line, known, item, 0, view),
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
export const wentKey = (document: string): string => `went ${document}`;
type Dated = {
  readonly documents: readonly string[];
  readonly more: Readonly<Record<string, Reading<FactAsked>>>;
  /** What went by which a document named it: that document's dates may be missing here. */
  readonly removed: readonly RemovedFrom[];
  readonly isCut: boolean;
};
/** What was read of the documents about everything the timeline is of, each document once. */
function datedIn({ readings }: TimelineView): Reading<Dated> | undefined {
  const each = Object.entries(readings).flatMap(([name, reading]) =>
    name.startsWith("dated-") ? [reading as Reading<DatedRead>] : [],
  );
  if (each.length === 0) return undefined;
  const read = each.flatMap((one) => (one.is === "read" ? [one.value] : []));
  if (read.length < each.length)
    return (each.find(({ is }) => is === "refused" || is === "unreached") ?? { is: "waiting" }) as Reading<never>;
  return {
    is: "read",
    value: {
      documents: [...new Set(read.flatMap(({ given }) => given.items.map(({ document }) => document)))],
      more: Object.assign({}, ...read.map(({ more }) => more)),
      removed: read.flatMap(({ given }) => given.removed),
      isCut: read.some(({ given }) => given.next !== null),
    },
  };
}
/** The dates that documents about it state and no event here rests on yet. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export function datedOn(view: TimelineView): View {
  const used = new Set(
    [...knownIn(view).all.values()].flatMap(({ event }) =>
      event.attestations.flatMap(({ by }) => ("datedFact" in by ? [by.datedFact as string] : [])),
    ),
  );
  const dated = datedIn(view);
  const drawn = ({ documents, more, removed, isCut }: Dated): View => {
    const facts = documents.flatMap((document) => {
      const reading = more[factsKey(document)];
      return reading?.is === "read" && "facts" in reading.value ? reading.value.facts : [];
    });
    // An event that such a letter alone attested is gone whole, and is told of nowhere but here.
    const went = documents.flatMap((document) => {
      const reading = more[wentKey(document)];
      return reading?.is === "read" && "removed" in reading.value ? reading.value.removed : [];
    });
    const asks = documents.flatMap((document) =>
      [factsKey, wentKey].map((key) => more[key(document)]?.is ?? "waiting"),
    );
    const open = facts.filter(({ id }) => !used.has(id));
    return together(
      removedSaid([...removed, ...went], view.liking.language),
      open.length > 0
        ? layout(
            "sheet",
            ...open.map((fact) =>
              row({
                key: fact.id,
                mark: withIcon("clock"),
                words: [strong(dayTold(fact.value)), called(" · "), said(codeWord("time", fact.kind))],
                end: gradeByDay(fact),
                beneath: [
                  documentIn(more, fact.passage.document),
                  fact.passage.extent.kind === "document" ? null : placeSaid(fact.passage.extent),
                  ...doubtsByDay(fact),
                ],
              }),
            ),
          )
        : null,
      asks.includes("waiting") ? note("screen.shell.loading") : null,
      // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
      asks.some((is) => is === "refused" || is === "unreached")
        ? note("screen.timeline.dated-unread")
        : open.length === 0 && !asks.includes("waiting")
          ? note("screen.timeline.dated-none")
          : null,
      isCut ? note("screen.timeline.dated-cut") : null,
    );
  };
  return section(
    "screen.timeline.dated",
    // Documents are looked for by whom or what they name, and an event is none of these.
    dated === undefined ? note("screen.timeline.dated-of-things") : state(dated, drawn),
    { means: "screen.timeline.dated-means" },
  );
}
