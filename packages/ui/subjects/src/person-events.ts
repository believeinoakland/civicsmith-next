// What somebody decided, signed, wrote or said, or took part in, in order.

import { codeWord } from "@civicsmith/edge-words";
import type { CitedPassage, Page, Removed } from "@civicsmith/substrate-entities";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  layout,
  link,
  look,
  row,
  said,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  after,
  dateShown,
  doubtsByDay,
  entityNamed,
  gapless,
  gradeByDay,
  type Named,
  type Names,
  named,
  note,
  pager,
  passageNamed,
  removedSaid,
  sortOf,
  type Turned,
  timelineOf,
  today,
  wentIn,
} from "./parts.ts";
import { type Part, turning } from "./person-page.ts";
import { becameOf } from "./timeline-page.ts";

const PAGE = 25;

type Attested = Event["attestations"][number];
/** What states the part somebody had in an event, and what says when it was. They may be two documents. */
const statedIn = (
  event: Event,
  entity: string,
): { readonly part: readonly Attested[]; readonly when: Attested | null } => {
  const { attestations, participants } = event;
  const states = new Set(participants.filter((one) => one.entity === entity).map(({ attestation }) => attestation));
  return {
    part: attestations.filter(({ id }) => states.has(id)),
    when: attestations.find(({ governs }) => governs) ?? attestations[0] ?? null,
  };
};
const passageOf = ({ by }: Attested): CitedPassage | null => ("datedFact" in by ? by.passage : null);
const documentsOf = (event: Event, entity: string): readonly string[] => {
  const { part, when } = statedIn(event, entity);
  return [...part, ...(when === null ? [] : [when])].flatMap((one) => passageOf(one)?.document ?? []);
};

export const askEvents = (entity: string, turned: Turned): Ask<Named<Page<Event> & Removed>> =>
  named(
    look(OPS.eventsFor, { entity, kinds: null, from: null, to: null, after: after(turned), limit: PAGE }),
    ({ items }) => ({
      documents: items.flatMap((event) => documentsOf(event, entity)),
      entities: items.flatMap(({ where }) => (where !== null && "entity" in where ? [where.entity] : [])),
    }),
  );

/** One record's support for an event: how well it is established, and what it rests on, whichever that is. */
// canon:xqy2n0 — `ui/subjects`: the screens of what the record follows
function attested(names: Names, one: Attested): View {
  const { by } = one;
  const rests =
    "sourceRow" in by
      ? said({ key: "screen.subject.from-system", values: { system: by.sourceRow.system } })
      : "testimony" in by
        ? together(
            said({ key: "screen.subject.word-of", values: { member: by.testimony.author } }),
            gapless,
            written(by.testimony.basis),
          )
        : by.passage === null
          ? said("screen.person.event-by-date")
          : passageNamed(names, by.passage);
  return together(
    gradeByDay(one),
    gapless,
    rests,
    ...doubtsByDay(one)
      .filter((doubt) => doubt !== null)
      .flatMap((doubt) => [called(", "), doubt]),
  );
}
function sourcesOf(names: Names, event: Event, entity: string): readonly ViewPart[] {
  const { part, when } = statedIn(event, entity);
  const dates = when !== null && !part.some(({ id }) => id === when.id);
  return [
    ...part.map((one) =>
      dates ? together(said("screen.person.event-part-by"), gapless, attested(names, one)) : attested(names, one),
    ),
    dates
      ? part.length === 0
        ? attested(names, when)
        : together(said("screen.person.event-when-by"), gapless, attested(names, when))
      : null,
  ];
}

/** When it was; or, where it was put off and its new day isn't known, that, since the day it holds is the old one. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export const whenIt = ({ when, putOff }: Event): View =>
  putOff
    ? undetermined(said("screen.person.event-put-off"))
    : when === null
      ? undetermined(said("screen.person.event-undated"))
      : dayOf(when);
const dayOf = ({ value, precision }: NonNullable<Event["when"]>): View =>
  dateShown(precision === "edtf" ? value : value.slice(0, 10));

const TITLES = {
  person: "screen.person.events",
  organization: "screen.person.events-it",
  office: "screen.person.events-it",
  other: "screen.person.events-other",
} as const;

// canon:w4k5bw — The member reads everything the person decided, signed, wrote or said, in order
export const eventsOn = ({ entity, more, view }: Part): View =>
  section(
    TITLES[sortOf(entity.kind)],
    together(
      wentIn(more.events, ({ given }) => given.removed, view.liking.language),
      state(
        more.events,
        ({ given: { items, next }, names }) =>
          together(
            layout(
              "sheet",
              ...items.map((event) => {
                const roles = event.participants.filter((one) => one.entity === entity.id);
                return row({
                  key: event.id,
                  mark: withIcon("timeline"),
                  words: [
                    strong(link(timelineOf([event.id]), said(codeWord("time", event.kind)))),
                    ...roles.flatMap(({ role, vote }) => [
                      called(" · "),
                      said(codeWord("time.role", role)),
                      vote === null ? null : together(called(": "), called(vote)),
                    ]),
                  ],
                  end: whenIt(event),
                  beneath: [
                    // What only concerns them is not told as their act.
                    roles.length === 0
                      ? said(
                          sortOf(entity.kind) === "person"
                            ? "screen.person.event-concerns"
                            : "screen.person.event-concerns-it",
                        )
                      : null,
                    event.putOff && event.when !== null
                      ? together(said("screen.person.event-was-to-be"), gapless, dayOf(event.when))
                      : null,
                    becameOf(event, today(view.now).value),
                    event.where === null
                      ? null
                      : "entity" in event.where
                        ? entityNamed(names, event.where.entity)
                        : called(event.where.stated),
                    ...sourcesOf(names, event, entity.id),
                    removedSaid([...event.removed, ...event.participantsRemoved], view.liking.language),
                  ],
                });
              }),
            ),
            pager("events", view.memory.turned.events, next, turning(view, "events")),
          ),
        {
          none: ({ given }) => given.items.length === 0 && view.memory.turned.events.length === 0,
          empty: note("screen.person.events-none"),
        },
      ),
    ),
  );
