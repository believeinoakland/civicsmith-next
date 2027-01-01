// The Timeline: what happened to the things its address names, in order, theirs and the team's in two lanes; one of them
// followed through a flow of steps; or such a flow by itself.

import type { HeldDocument } from "@civicsmith/intake-review";
import type { Timeline } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  fold,
  heading,
  layout,
  look,
  type Screen,
  said,
  section,
  state,
  taken,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { chooseWhom, lookForSource, lookForWhom, NOWHERE } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  atTimes,
  bundled,
  entitiesOf,
  entityThing,
  inLine,
  named,
  namedWith,
  note,
  placeZone,
  timelineOf,
} from "./parts.ts";
import { recordingOn } from "./timeline-forms.ts";
import { datedOn, factsKey, heldKey, lanesOn, orderKey, ordersOf, wentKey } from "./timeline-lanes.ts";
import { askLinks } from "./timeline-links.ts";
import { flowKey, flowsOn, matterOn } from "./timeline-matter.ts";
import { askApartOf, askOfEvent, askWordsBehind, concernedApart, correctedIn } from "./timeline-named.ts";
import { askNear } from "./timeline-near.ts";
import { ownOn } from "./timeline-own.ts";
import {
  aloneIn,
  askEventsOf,
  askGoes,
  askHappened,
  type DatedRead,
  eventSaid,
  eventsOn,
  type FactAsked,
  type FlowAsked,
  isEvent,
  isTurnedRound,
  knownAt,
  type LineAsked,
  type Memory,
  MOST,
  type Reads,
  restsOnDocuments,
  shownBy,
  type TimelineView,
} from "./timeline-page.ts";
import { opensFlow, writing } from "./timeline-steps.ts";
import { withdrawnPage } from "./timeline-withdrawn.ts";

/** The flows on a page of them, and the most documents looked in for dates, over all that the timeline is of. */
const FLOWS = 25;
/** As many of the progressions declared as the op gives at once. */
const PROGRESSIONS = 200;
const DOCUMENTS = 10;

const askHeld = (document: string): Ask<{ readonly held: HeldDocument }> =>
  taken(look(OPS.heldDocument, { document }), (held) => ({ held }));

const lineOf = (over: readonly string[], { from, until, most }: Memory): Ask<Timeline> =>
  look(OPS.timeline, {
    over,
    from: from === "" ? null : from,
    to: until === "" ? null : until,
    limit: most,
  });
/** The timeline, with the documents it cites and the order of each two events whose dates may leave it open. */
const askLine = (over: readonly string[], memory: Memory): Ask<NonNullable<Reads["line"]>> =>
  bundled(lineOf(over, memory), ({ whatTheyDid, whatWeDid }) =>
    Object.fromEntries([
      ...[...new Set([...whatTheyDid, ...whatWeDid].flatMap(({ cites }) => cites.map(({ document }) => document)))].map(
        (document) => [heldKey(document), askHeld(document) as Ask<LineAsked>] as const,
      ),
      ...ordersOf(whatTheyDid).asked.map(
        ([one, other]) =>
          [
            orderKey(one.id, other.id),
            taken(look(OPS.sequence, { a: one.id, b: other.id }), (order): LineAsked => ({ order })),
          ] as const,
      ),
    ]),
  );

const askDated = (entity: string, limit: number): Ask<DatedRead> =>
  bundled(look(OPS.concerns, { entity, after: null, limit }), ({ items }) =>
    Object.fromEntries(
      [...new Set(items.map(({ document }) => document))].flatMap(
        (document): readonly (readonly [string, Ask<FactAsked>])[] => [
          [heldKey(document), askHeld(document)],
          [factsKey(document), taken(look(OPS.datedFactsFor, { document }), (facts): FactAsked => ({ facts }))],
          [wentKey(document), taken(look(OPS.datesRemoved, { document }), (removed): FactAsked => ({ removed }))],
        ],
      ),
    ),
  );

/** What the page is about, by name: things the registry holds, or an event by what and when it was. */
function aboutWhat(view: TimelineView, things: readonly string[]): ViewPart {
  const subjects = atTimes(view.readings.subjects);
  const labels = subjects?.is === "read" ? subjects.value : [];
  return inLine(
    ...things.map((id): ViewPart => {
      const event = knownAt(view, id);
      if (event !== undefined) return eventSaid(event);
      const label = labels.find((one) => one.id === id);
      return label === undefined || label.label === null || label.kind === null
        ? null
        : entityThing({
            id: label.id as Parameters<typeof entityThing>[0]["id"],
            label: label.label,
            kind: label.kind,
          });
    }),
  );
}

/** Which of the things named are none that the record holds, or none for this member to see: the two are told alike. */
function absentOf({ readings }: TimelineView, things: readonly string[]): readonly string[] {
  const subjects = atTimes(readings.subjects);
  return things.filter((id) => {
    if (!isEvent(id)) return subjects?.is === "read" && subjects.value.find((one) => one.id === id)?.kind === null;
    const event = atTimes(readings[`about-${id}`]);
    return event?.is === "refused" && event.refusal.code === "event_unknown";
  });
}

/** Choosing what the timeline is of, or adding another thing to it. */
// canon:ncvm6t — The member opens the timeline for a project, person, proceeding or contract
const choosing = ({ memory, remember, readings, go }: TimelineView, things: readonly string[]): View =>
  chooseWhom({
    key: "another",
    label: things.length === 0 ? "screen.timeline.whose" : "screen.timeline.and-whose",
    help: "screen.timeline.whose-help",
    stands: memory.another,
    change: (another) => {
      if (another.chosen === null) return remember({ another });
      remember({ another: NOWHERE });
      go(timelineOf([...things, another.chosen.id]));
    },
    found: atTimes(readings.another),
    kinds: null,
    but: null,
  });

// canon:e9kx2j — Timeline
export const timeline: Screen<Reads, Memory> = {
  id: "timeline",
  at: AT.timeline,
  frame: "working",
  title: "screen.timeline.title",
  place: "projects",
  opens: ["event", "progression"],
  memory: {
    form: "",
    made: 0,
    event: "",
    pair: [],
    says: "",
    relation: "",
    role: "",
    source: NOWHERE,
    whom: NOWHERE,
    kinds: null,
    another: NOWHERE,
    participant: "",
    unmarked: false,
    turnedSame: [],
    from: "",
    until: "",
    most: MOST,
    turnedFlows: [],
    tab: "matter",
    steps: [],
    begun: 0,
  },
  asks: ({ subject, within }, memory, _me, _beside, now) => {
    const { things, flow } = shownBy(subject, within);
    const { source, whom, another, form, event, says } = memory;
    const alone = aloneIn({ things, flow });
    // Days written the wrong way round are told of, and nothing is asked for them.
    const isLined = things.length > 0 && flow === null && !isTurnedRound(memory);
    const entities = things.filter((id) => !isEvent(id));
    const [first] = entities;
    return {
      ...(entities.length > 0 && { subjects: look(OPS.labelsOf, { ids: entities }) }),
      ...Object.fromEntries(things.map((id) => [`about-${id}`, askEventsOf(id)])),
      ...(isLined && {
        line: askLine(things, memory),
        links: askLinks(lineOf(things, memory), things.filter(isEvent), alone !== null),
      }),
      ...(alone !== null && {
        own: namedWith(
          look(OPS.readEvent, { event: alone }),
          (one) => ({ entities: entitiesOf(one), documents: restsOnDocuments(one) }),
          (one) => askOfEvent(one, now),
        ),
        right: namedWith(
          look(OPS.eventPutRight, { event: alone }),
          (right) => ({
            entities: [...correctedIn(right), ...(right.withdrawn === null ? [] : entitiesOf(right.withdrawn.was))],
            events: right.parted.map(({ event: other }) => other),
          }),
          (right) => askApartOf(correctedIn(right), now),
        ),
        ...(form === "withdraw" && { goes: askGoes(alone, now) }),
        ...(form === "same" &&
          whom.chosen !== null && {
            happened: askHappened(whom.chosen.id, { kinds: null, from: null, to: null }, memory.turnedSame),
          }),
      }),
      ...(things.some(isEvent) &&
        isLined && { placed: named(lineOf(things, memory), (line) => ({ events: eventsOn(line) })) }),
      ...(form === "who" &&
        event !== "" && {
          behind: namedWith(
            look(OPS.readEvent, { event }),
            (one) => ({ documents: restsOnDocuments(one) }),
            ({ attestations }) => askWordsBehind(attestations),
          ),
        }),
      ...(form === "event" &&
        says === "document" &&
        source.chosen !== null && { near: askNear(source.chosen.passage) }),
      ...((says === "word" || says === "document") && { zone: placeZone(now) }),
      ...(entities.length > 0 &&
        flow === null && {
          flows: bundled(
            look(OPS.instancesFor, { over: entities, after: after(memory.turnedFlows), limit: FLOWS }),
            ({ items }) =>
              Object.fromEntries(
                [...new Set(items.map(({ progression }) => progression))].map((key) => [
                  flowKey(key),
                  taken(look(OPS.readProgression, { key, version: null }), (read): FlowAsked => ({ flow: read })),
                ]),
              ),
          ),
          progressions: look(OPS.progressions, { kind: null, after: null, limit: PROGRESSIONS }),
        }),
      ...(flow === null &&
        Object.fromEntries(
          entities.map((id) => [`dated-${id}`, askDated(id, Math.max(2, Math.floor(DOCUMENTS / entities.length)))]),
        )),
      ...(flow !== null && { flow: look(OPS.readProgression, { key: flow, version: null }) }),
      ...(flow !== null &&
        first !== undefined && {
          matter: named(look(OPS.readInstance, { progression: flow, entity: first }), ({ stages }) => {
            const placed = stages.flatMap((stage) => stage.placed as readonly string[]);
            return { documents: placed.filter((id) => !isEvent(id)), events: placed.filter(isEvent) };
          }),
        }),
      ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
      ...(source.chosen !== null && {
        dates: look(OPS.datedFactsFor, { document: source.chosen.passage.document }),
        datesWent: look(OPS.datesRemoved, { document: source.chosen.passage.document }),
      }),
      ...(whom.words !== "" &&
        whom.chosen === null && { whom: lookForWhom(whom.words, things.length === 0 ? memory.kinds : null, now) }),
      ...(another.words !== "" && another.chosen === null && { another: lookForWhom(another.words, null, now) }),
    } as ReturnType<Screen<Reads, Memory>["asks"]>;
  },
  draw: (view) => {
    const { things, flow } = shownBy(view.address.subject, view.address.within);
    const { memory, readings } = view;
    const definition = atTimes(readings.flow);
    if (flow !== null)
      return together(
        heading(
          "screen.timeline.purpose",
          definition?.is === "read"
            ? { thing: called(definition.value.name), card: [said("screen.timeline.flow-card")] }
            : "screen.timeline.title",
          aboutWhat(view, things),
        ),
        matterOn(view),
      );
    if (things.length === 0)
      return together(
        heading("screen.timeline.purpose", "screen.timeline.title", said("screen.timeline.says")),
        choosing(view, things),
        layout("acts", opensFlow(view, null)),
        memory.form === "flow" ? section("screen.timeline.define", writing(view, null)) : null,
      );
    const subjects = atTimes(readings.subjects);
    const absent = absentOf(view, things);
    if (absent.length === things.length)
      return (
        withdrawnPage(view) ??
        together(
          heading("screen.timeline.purpose", "screen.timeline.title"),
          note("screen.timeline.absent"),
          choosing(view, []),
        )
      );
    return together(
      heading("screen.timeline.purpose", "screen.timeline.title", aboutWhat(view, things)),
      ...concernedApart(view),
      subjects !== undefined && subjects.is !== "read" ? state(subjects, () => null) : null,
      absent.length === 0 ? null : note("screen.timeline.absent-some"),
      lanesOn(view),
      ownOn(view),
      recordingOn(view, things),
      flowsOn(view),
      layout("acts", opensFlow(view, null)),
      memory.form === "flow" ? section("screen.timeline.define", writing(view, null)) : null,
      datedOn(view),
      fold("another", "screen.timeline.and-whose", choosing(view, things)),
    );
  },
};
