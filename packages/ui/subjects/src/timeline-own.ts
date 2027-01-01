// What the page of one event has that no other timeline has: who took part in it, each with putting that right; what it is
// linked to, each link with what it rests on and its withdrawal; saying what became of it, or that it was recorded by mistake
// (`timeline-withdrawn.ts`), or is the same event as another (`timeline-joined.ts`); and what was put right.

import { codeWord } from "@civicsmith/edge-words";
import type { CascadeReach, Event, Participant, RelationRead } from "@civicsmith/substrate-time";
import {
  act,
  called,
  fold,
  form,
  layout,
  type Missing,
  moment,
  type Phrase,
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
  written,
} from "@civicsmith/ui-shell";
import { chooseWhom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { atTimes, entityNamed, gapless, gradeByDay, gradeOf, inLine, marked, type Names, note } from "./parts.ts";
import { chooseStatus, evidence, opens } from "./timeline-forms.ts";
import { joinedOn, joining, partedFrom } from "./timeline-joined.ts";
import { linksAt, linksRead, linkTold, orderTold } from "./timeline-links.ts";
import { apartOfCorrected, correctedIn, moreNamed, toldOfPart, type WithTold } from "./timeline-named.ts";
import { isTurnedRound, knownIn, recorded, restsOn, type TimelineView } from "./timeline-page.ts";
import { withdrawing, withdrawnInPart } from "./timeline-withdrawn.ts";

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

/** Saying that somebody took no part, once the member has read who will see their reason. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
const noPart = ({ memory, remember }: TimelineView, { id }: Participant): View =>
  form(
    note("screen.timeline.who-none-says"),
    layout(
      "acts",
      act(OPS.withdrawParticipant, {
        key: id,
        tone: "primary",
        args: ({ reason }) => ({ participant: id, reason }),
        then: ({ written: { cascade } }) => remember({ ...recorded(memory), form: "", unmarked: isUnmarked(cascade) }),
      }),
    ),
  );

/** In which part somebody is named, and who. */
const partSaid = (names: Names, { role, entity, vote }: Participant): View =>
  together(
    said(codeWord("time.role", role)),
    called(": "),
    entityNamed(names, entity),
    vote === null ? null : called(` (${vote})`),
  );

/** One that took part, in which part and by what, with what is told of them and the two ways to put it right. */
function partRow(view: TimelineView, own: WithTold<Event>, part: Participant): View {
  const {
    given: { attestations, participants },
    names,
  } = own;
  const { memory, remember } = view;
  const source = attestations.find(({ id }) => id === part.attestation);
  const isOpen = (name: "instead" | "no-part"): boolean => memory.form === name && memory.participant === part.id;
  const way = (name: "instead" | "no-part", label: Phrase, op: { readonly name: string }): View =>
    press({
      key: `${name}-${part.id}`,
      label: isOpen(name) ? "screen.timeline.close-form" : label,
      means: isOpen(name) ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
      tone: "quiet",
      ...(!isOpen(name) && { opens: [op] }),
      does: () =>
        remember({ ...recorded(memory), ...(isOpen(name) ? { form: "" } : { form: name, participant: part.id }) }),
    });
  return row({
    key: part.id,
    mark: withIcon("subject"),
    words: partSaid(names, part),
    ...(source !== undefined && { end: gradeByDay(source) }),
    beneath: [
      source === undefined ? null : marked(restsOn(source, names), source),
      ...toldOfPart(own, part),
      // Each source states it for itself, so that putting one right leaves the other as it was.
      participants.some(({ id, entity, role }) => id !== part.id && entity === part.entity && role === part.role)
        ? said("screen.timeline.who-twice")
        : null,
      layout(
        "acts",
        way("instead", "screen.timeline.who-correct", OPS.correctParticipant),
        way("no-part", "screen.timeline.who-no-part", OPS.withdrawParticipant),
      ),
      isOpen("instead") ? instead(view, part) : null,
      isOpen("no-part") ? noPart(view, part) : null,
    ],
  });
}

// ---- what it is linked to ----

/** A link of this event, with its two grades apart, what it rests on, who recorded it and when. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
function linkRow(view: TimelineView, names: Names, event: string, link: RelationRead): View {
  const { id, ends, attestation, by, at } = link;
  return row({
    key: id,
    mark: withIcon("connection"),
    words: linkTold(knownIn(view), names, link, event),
    end: gradeByDay(attestation),
    beneath: [
      marked(restsOn(attestation, names), attestation),
      orderTold(knownIn(view), names, link),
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
      state(own, (event) => layout("sheet", ...event.given.participants.map((part) => partRow(view, event, part))), {
        none: ({ given }) => given.participants.length === 0,
        empty: note("screen.timeline.who-none"),
      }),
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
    joinedOn(view),
    became(view),
    rightOn(view),
  );
}

// ---- what was put right ----

/** Who was named before and isn't now: as it stood and by which source, who it is instead, and who changed it, when and
 *  why; and the events that this one was parted from. Nothing stands here where nothing was put right, as far as the member sees. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function rightOn(view: TimelineView): ViewPart {
  const { readings } = view;
  const right = atTimes(readings.right);
  if (right === undefined) return null;
  if (right.is !== "read")
    return note(right.is === "waiting" ? "screen.shell.loading" : "screen.timeline.right-unread");
  const {
    given: { participants, parted, withdrawn },
    names,
  } = right.value;
  if (participants.length + parted.length === 0 && withdrawn === null) return null;
  const own = atTimes(readings.own);
  const stands = own?.is === "read" ? own.value : null;
  return fold(
    "right",
    "screen.timeline.right",
    together(
      moreNamed(correctedIn(right.value.given)),
      layout(
        "sheet",
        withdrawn === null ? null : withdrawnInPart(view, withdrawn, names),
        ...participants.map(({ was, now, by, at, reason }) => {
          const source = stands?.given.attestations.find(({ id }) => id === was.attestation);
          return row({
            key: was.id,
            mark: withIcon("subject"),
            words: partSaid(names, was),
            beneath: [
              apartOfCorrected(right.value, was.entity),
              source === undefined || stands === null
                ? null
                : together(said("screen.timeline.right-by-source"), gapless, restsOn(source, stands.names)),
              now !== null
                ? together(said("screen.timeline.right-instead"), gapless, partSaid(names, now))
                : // Told as said, of that part alone: they may stand in another, by another source, or have been added again.
                  // Where its source changed it, nobody has said so.
                  reason === null
                  ? null
                  : said("screen.timeline.right-none"),
              now === null ? null : apartOfCorrected(right.value, now.entity),
              reason === null
                ? inLine(said("screen.timeline.right-row"), moment(at))
                : inLine(
                    together(said({ key: "screen.timeline.right-by", values: { member: by } }), gapless, moment(at)),
                    written(reason),
                  ),
            ],
          });
        }),
        ...parted.map((one) => partedFrom(one, names)),
      ),
    ),
  );
}

// ---- what became of it ----

/** Saying what became of the event, by a passage or by one's own word. */
function became(view: TimelineView): View {
  const { memory, remember, readings } = view;
  const own = atTimes(readings.own);
  const rests = evidence(view);
  return together(
    layout(
      "acts",
      opens(view, "became", "screen.timeline.became"),
      opens(view, "withdraw", "screen.timeline.by-mistake"),
      opens(view, "same", "screen.timeline.same"),
    ),
    withdrawing(view),
    joining(view),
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
