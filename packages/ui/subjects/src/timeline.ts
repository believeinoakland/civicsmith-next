// The Timeline: what happened to the things its address names, in order, theirs and the team's in two lanes; one of them
// followed through a flow of steps; or such a flow by itself.

import type { HeldDocument } from "@civicsmith/intake-capture";
import type { Event } from "@civicsmith/substrate-time";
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
import { AT, atTimes, bundled, entityThing, inLine, type Named, named, timelineOf } from "./parts.ts";
import { recordingOn } from "./timeline-forms.ts";
import { datedOn, factsKey, heldKey, lanesOn, neighbors, orderKey } from "./timeline-lanes.ts";
import { flowKey, flowsOn, matterOn } from "./timeline-matter.ts";
import {
  eventSaid,
  type FactAsked,
  type FlowAsked,
  isEvent,
  knownIn,
  type LineAsked,
  type Memory,
  MOST,
  type Reads,
  shownBy,
  type TimelineView,
} from "./timeline-page.ts";
import { opensFlow, writing } from "./timeline-steps.ts";

/** The most events read whole for each thing, flows listed, and documents looked in for dates. */
const EVENTS = 200;
const FLOWS = 25;
const DOCUMENTS = 10;

const askHeld = (document: string): Ask<{ readonly held: HeldDocument }> =>
  taken(look(OPS.heldDocument, { document }), (held) => ({ held }));

/** The timeline, with the documents it cites and the order of each two events whose dates may leave it open. */
const askLine = (over: readonly string[], { from, until, most }: Memory): Ask<NonNullable<Reads["line"]>> =>
  bundled(
    look(OPS.timeline, {
      over,
      from: from === "" ? null : from,
      to: until === "" ? null : until,
      limit: most,
    }),
    ({ whatTheyDid, whatWeDid }) =>
      Object.fromEntries([
        ...[
          ...new Set([...whatTheyDid, ...whatWeDid].flatMap(({ cites }) => cites.map(({ document }) => document))),
        ].map((document) => [heldKey(document), askHeld(document) as Ask<LineAsked>] as const),
        ...neighbors(whatTheyDid).map(
          ([one, other]) =>
            [
              orderKey(one.id, other.id),
              taken(look(OPS.sequence, { a: one.id, b: other.id }), (order): LineAsked => ({ order })),
            ] as const,
        ),
      ]),
  );

/** Every event of one thing, read whole, with the names of whom and what each names. */
const askEventsOf = (id: string): Ask<Named<readonly Event[]>> =>
  named(
    isEvent(id)
      ? taken(look(OPS.readEvent, { event: id }), (event) => [event])
      : taken(
          look(OPS.eventsFor, { entity: id, kinds: null, from: null, to: null, after: null, limit: EVENTS }),
          ({ items }) => items,
        ),
    (events) => ({ entities: events.flatMap(({ participants }) => participants.map(({ entity }) => entity)) }),
  );

const askDated = (entity: string): Ask<NonNullable<Reads["dated"]>> =>
  bundled(look(OPS.concerns, { entity, after: null, limit: DOCUMENTS }), ({ items }) =>
    Object.fromEntries(
      [...new Set(items.map(({ document }) => document))].flatMap(
        (document): readonly (readonly [string, Ask<FactAsked>])[] => [
          [heldKey(document), askHeld(document)],
          [factsKey(document), taken(look(OPS.datedFactsFor, { document }), (facts): FactAsked => ({ facts }))],
        ],
      ),
    ),
  );

/** What the page is about, by name: things the registry holds, or an event by what and when it was. */
function aboutWhat(view: TimelineView, things: readonly string[]): ViewPart {
  const subjects = atTimes(view.readings.subjects);
  const known = knownIn(view);
  const labels = subjects?.is === "read" ? subjects.value : [];
  return inLine(
    ...things.map((id): ViewPart => {
      const event = known.get(id);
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

/** Choosing what the timeline is of, or adding another thing to it. */
// canon:ncvm6t — The member opens the timeline for a project, person, proceeding or contract
const choosing = ({ memory, remember, readings, go }: TimelineView, things: readonly string[]): View =>
  chooseWhom({
    key: "whom",
    label: things.length === 0 ? "screen.timeline.whose" : "screen.timeline.and-whose",
    help: "screen.timeline.whose-help",
    stands: memory.whom,
    change: (whom) => {
      if (whom.chosen === null) return remember({ whom });
      remember({ whom: NOWHERE });
      go(timelineOf([...things, whom.chosen.id]));
    },
    found: atTimes(readings.whom),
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
    says: "",
    relation: "",
    role: "",
    source: NOWHERE,
    whom: NOWHERE,
    from: "",
    until: "",
    most: MOST,
    tab: "matter",
    steps: [],
  },
  asks: ({ subject, within }, memory) => {
    const { things, flow } = shownBy(subject, within);
    const { source, whom } = memory;
    const entities = things.filter((id) => !isEvent(id));
    const [first] = entities;
    return {
      ...(entities.length > 0 && { subjects: look(OPS.labelsOf, { ids: entities }) }),
      ...Object.fromEntries(things.map((id) => [`about-${id}`, askEventsOf(id)])),
      ...(things.length > 0 && flow === null && { line: askLine(things, memory) }),
      ...(entities.length > 0 &&
        flow === null && {
          flows: bundled(look(OPS.instancesFor, { over: entities, after: null, limit: FLOWS }), ({ items }) =>
            Object.fromEntries(
              [...new Set(items.map(({ progression }) => progression))].map((key) => [
                flowKey(key),
                taken(look(OPS.readProgression, { key, version: null }), (read): FlowAsked => ({ flow: read })),
              ]),
            ),
          ),
        }),
      ...(first !== undefined && entities.length === 1 && flow === null && { dated: askDated(first) }),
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
      }),
      ...(whom.words !== "" && whom.chosen === null && { whom: lookForWhom(whom.words, null) }),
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
    return together(
      heading("screen.timeline.purpose", "screen.timeline.title", aboutWhat(view, things)),
      subjects !== undefined && subjects.is !== "read" ? state(subjects, () => null) : null,
      lanesOn(view),
      recordingOn(view, things),
      flowsOn(view),
      layout("acts", opensFlow(view, null)),
      memory.form === "flow" ? section("screen.timeline.define", writing(view, null)) : null,
      datedOn(view),
      fold("another", "screen.timeline.and-whose", choosing(view, things)),
    );
  },
};
