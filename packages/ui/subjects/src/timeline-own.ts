// What the page of one event has that no other timeline has: who took part in it, each with putting that right; what it is
// linked to, each link with what it rests on and its withdrawal; and saying what became of it.

import { codeWord } from "@civicsmith/edge-words";
import type { CascadeReach, Event, Participant, RelationRead } from "@civicsmith/substrate-time";
import {
  act,
  called,
  form,
  layout,
  type Missing,
  moment,
  press,
  row,
  said,
  section,
  state,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseWhom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { atTimes, doubtsOf, entityNamed, gapless, gradeOf, inLine, type Names, note } from "./parts.ts";
import { chooseStatus, evidence, opens } from "./timeline-forms.ts";
import { linksAt, linksRead, linkTold } from "./timeline-links.ts";
import { isTurnedRound, knownIn, recorded, restsOn, type TimelineView } from "./timeline-page.ts";

/** Whether something that rests on what was put right could not be marked to be looked at. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const isUnmarked = ({ unreached }: CascadeReach): boolean => unreached.length > 0;

// ---- who took part ----

/** Saying who it was instead of the one named now, in the same part and by the same source, with a reason. */
// canon:5hv5q1 — Add who took part and in what role: decided, signed, voted
const instead = ({ memory, remember, readings }: TimelineView, { id, entity }: Participant): View =>
  form(
    note("screen.timeline.who-correct-says"),
    chooseWhom({
      key: "whom",
      label: "screen.timeline.who",
      help: "screen.timeline.who-help",
      stands: memory.whom,
      change: (whom) => remember({ whom }),
      found: atTimes(readings.whom),
      kinds: null,
      but: entity,
    }),
    layout(
      "acts",
      act(OPS.correctParticipant, {
        key: id,
        tone: "primary",
        args: ({ reason }) =>
          memory.whom.chosen === null
            ? { missing: "screen.timeline.who-needed" }
            : { participant: id, entity: memory.whom.chosen.id, reason },
        then: ({ written: { cascade } }) => remember({ ...recorded(memory), form: "", unmarked: isUnmarked(cascade) }),
      }),
    ),
  );

/** One that took part, in which part and by what, with the way to put it right. */
function partRow(view: TimelineView, { attestations }: Event, names: Names, part: Participant): View {
  const { memory, remember } = view;
  const source = attestations.find(({ id }) => id === part.attestation);
  const isOpen = memory.form === "instead" && memory.participant === part.id;
  return row({
    key: part.id,
    mark: withIcon("subject"),
    words: together(
      said(codeWord("time.role", part.role)),
      called(": "),
      entityNamed(names, part.entity),
      part.vote === null ? null : called(` (${part.vote})`),
    ),
    ...(source !== undefined && { end: gradeOf(source.grade) }),
    beneath: [
      source === undefined ? null : inLine(restsOn(source, names), ...doubtsOf(source)),
      layout(
        "acts",
        press({
          key: `instead-${part.id}`,
          label: isOpen ? "screen.timeline.close-form" : "screen.timeline.who-correct",
          means: isOpen ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
          tone: "quiet",
          ...(!isOpen && { opens: [OPS.correctParticipant] }),
          does: () =>
            remember({
              ...recorded(memory),
              ...(isOpen ? { form: "" } : { form: "instead", participant: part.id }),
            }),
        }),
      ),
      isOpen ? instead(view, part) : null,
    ],
  });
}

// ---- what it is linked to ----

/** A link of this event, with its two grades apart, what it rests on, who recorded it and when. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
function linkRow(view: TimelineView, names: Names, event: string, link: RelationRead): View {
  const { id, assertion, ends, attestation, by, at } = link;
  return row({
    key: id,
    mark: withIcon("connection"),
    words: linkTold(knownIn(view), names, link, event),
    end: gradeOf(assertion),
    beneath: [
      inLine(restsOn(attestation, names), ...doubtsOf(attestation)),
      together(said("screen.timeline.link-ends"), gapless, gradeOf(ends.weaker)),
      together(said({ key: "screen.person.recorded-by", values: { member: by } }), gapless, moment(at)),
      act(OPS.withdrawEventRelation, {
        key: id,
        args: ({ reason }) => ({ relation: id, reason }),
        label: "screen.timeline.link-withdraw",
        tone: "quiet",
      }),
    ],
  });
}

// canon:e9kx2j — Timeline
export function ownOn(view: TimelineView): ViewPart {
  const own = atTimes(view.readings.own);
  if (own === undefined) return null;
  return together(
    view.memory.unmarked ? note("screen.timeline.unmarked") : null,
    section(
      "screen.timeline.who",
      state(
        own,
        ({ given: event, names }) =>
          layout("sheet", ...event.participants.map((part) => partRow(view, event, names, part))),
        {
          none: ({ given }) => given.participants.length === 0,
          empty: note("screen.timeline.who-none"),
        },
      ),
    ),
    // Its links are asked for with the line, and not for days written the wrong way round, which is said above.
    isTurnedRound(view.memory)
      ? null
      : section(
          "screen.timeline.links",
          state(own, ({ given: { id } }) =>
            linksRead(atTimes(view.readings.links), ({ given, names }) => {
              const links = linksAt(given, id);
              return links.length === 0
                ? note("screen.timeline.links-none")
                : layout("sheet", ...links.map((link) => linkRow(view, names, id, link)));
            }),
          ),
        ),
    became(view),
  );
}

// ---- what became of it ----

/** Saying what became of the event, by a passage or by one's own word. */
function became(view: TimelineView): View {
  const { memory, remember, readings } = view;
  const own = atTimes(readings.own);
  const rests = evidence(view);
  return together(
    layout("acts", opens(view, "became", "screen.timeline.became")),
    memory.form !== "became"
      ? null
      : subsection(
          "screen.timeline.became",
          form(
            chooseStatus(memory),
            rests.fields,
            layout(
              "acts",
              act(OPS.setStatus, {
                key: "became",
                tone: "primary",
                args: (given) => {
                  if (own?.is !== "read") return { missing: "screen.timeline.event-needed" };
                  const status = given.chosen(`status-${memory.made}`);
                  if (status === null || status === "") return { missing: "screen.timeline.status-needed" };
                  const attestation = rests.taken(given);
                  return "missing" in attestation
                    ? (attestation as Missing)
                    : { event: own.value.given.id, status, attestation };
                },
                then: ({ written: { cascade } }) => remember({ ...recorded(memory), unmarked: isUnmarked(cascade) }),
              }),
            ),
          ),
        ),
  );
}
