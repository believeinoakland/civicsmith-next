// What somebody decided, signed, wrote or said, or took part in, in order.

import { codeWord } from "@civicsmith/edge-words";
import type { DocumentId, Page } from "@civicsmith/substrate-entities";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  day,
  layout,
  look,
  row,
  said,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  after,
  entityNamed,
  gapless,
  gradeOf,
  type Named,
  named,
  note,
  pager,
  passageNamed,
  sortOf,
  type Turned,
} from "./parts.ts";
import { type Part, turning } from "./person-page.ts";

const PAGE = 25;

/** The passage that states a happening, where a document does. */
const statedIn = ({ attestations }: Event) => {
  const governing = attestations.find(({ governs }) => governs) ?? attestations[0];
  return governing === undefined
    ? null
    : { grade: governing.grade, passage: "datedFact" in governing.by ? governing.by.passage : null };
};
const documentsOf = (event: Event): readonly DocumentId[] => {
  const passage = statedIn(event)?.passage;
  return passage == null ? [] : [passage.document];
};

export const askEvents = (entity: string, turned: Turned): Ask<Named<Page<Event>>> =>
  named(
    look(OPS.eventsFor, { entity, kinds: null, from: null, to: null, after: after(turned), limit: PAGE }),
    ({ items }) => ({
      documents: items.flatMap(documentsOf),
      entities: items.flatMap(({ where }) => (where !== null && "entity" in where ? [where.entity] : [])),
    }),
  );

// canon:w4k5bw — The member reads everything the person decided, signed, wrote or said, in order
export const eventsOn = ({ entity, more, view }: Part): View =>
  section(
    sortOf(entity.kind) === "person" ? "screen.person.events" : "screen.person.events-it",
    state(
      more.events,
      ({ given: { items, next }, names }) =>
        together(
          layout(
            "sheet",
            ...items.map((event) => {
              const stated = statedIn(event);
              const roles = event.participants.filter((one) => one.entity === entity.id);
              return row({
                key: event.id,
                mark: withIcon("timeline"),
                words: [
                  strong(said(codeWord("time", event.kind))),
                  ...roles.flatMap(({ role, vote }) => [
                    called(" · "),
                    said(codeWord("time.role", role)),
                    vote === null ? null : together(called(": "), called(vote)),
                  ]),
                ],
                end:
                  event.when === null
                    ? undetermined(said("screen.person.event-undated"))
                    : day(event.when.value.slice(0, 10)),
                beneath: [
                  event.status === null || event.status === "scheduled" ? null : said(codeWord("time", event.status)),
                  event.where === null
                    ? null
                    : "entity" in event.where
                      ? entityNamed(names, event.where.entity)
                      : called(event.where.stated),
                  stated === null
                    ? null
                    : together(
                        gradeOf(stated.grade),
                        stated.passage === null ? null : together(gapless, passageNamed(names, stated.passage)),
                      ),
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
  );
