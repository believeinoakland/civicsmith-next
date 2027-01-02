// What a member records on the Timeline: an event, who took part in one, how two are linked, and a further source for
// one, which may give it its day. Each rests on a passage of a document with the date it states, or on their own word.

import { codeWord } from "@civicsmith/edge-words";
import type { DatedFactKind, EventKind, EventRelationKind, EventStatus, Role } from "@civicsmith/substrate-time";
import { alikeIn, askChosen, type Chosen, personsToTick } from "@civicsmith/ui-apart";
import {
  type Ask,
  act,
  type Choice,
  each,
  field,
  form,
  type Given,
  layout,
  link,
  look,
  type Missing,
  type Phrase,
  press,
  type Reading,
  said,
  section,
  state,
  strong,
  taken,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseSource, chooseWhom, type Source } from "./choosing.ts";
import { dayTold } from "./due-working.ts";
import { OPS } from "./ops.ts";
import { atTimes, DATE, dateGiven, dayDoubt, ELSEWHERE, inLine, note, placeSaid, wentApart, zoneIn } from "./parts.ts";
import { toldOfSource } from "./timeline-named.ts";
import { nearSaid } from "./timeline-near.ts";
import {
  eventSaid,
  type FormName,
  isEvent,
  knownAt,
  knownIn,
  type Label,
  recorded,
  restsOn,
  type TimelineView,
} from "./timeline-page.ts";

/** Every kind of event there is, for a field that offers them. */
export const KINDS = {
  meeting: true,
  vote: true,
  adoption: true,
  enactment: true,
  signing: true,
  award: true,
  payment: true,
  transfer: true,
  filing: true,
  order: true,
  hearing: true,
  issuance: true,
  publication: true,
  statement: true,
  communication: true,
  appointment: true,
  departure: true,
  inspection: true,
  discretion: true,
  waiver: true,
  assessment: true,
  renewal: true,
  termination: true,
  expiry: true,
  other: true,
} as const satisfies Readonly<Record<EventKind, true>>;
const ROLES = {
  actor: true,
  organizer: true,
  mover: true,
  seconder: true,
  voted: true,
  present: true,
  speaker: true,
  sender: true,
  recipient: true,
  copied: true,
  signatory: true,
  decider: true,
  author: true,
  implementer: true,
  party: true,
  subject: true,
} as const satisfies Readonly<Record<Role, true>>;
const RELATIONS = {
  authorizes: true,
  answers: true,
  amends: true,
  reverses: true,
  stated_cause: true,
  precedes: true,
  within: true,
} as const satisfies Readonly<Record<EventRelationKind, true>>;
const STATUSES = {
  scheduled: "screen.timeline.status-stands",
  canceled: codeWord("time", "canceled"),
  postponed: codeWord("time", "postponed"),
  rescheduled: codeWord("time", "rescheduled"),
  moved_online: codeWord("time", "moved_online"),
} as const satisfies Readonly<Record<EventStatus, Phrase>>;

const menu = (name: string, label: Phrase, one: readonly Choice[], help?: Phrase): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: { one }, choices: "menu" });

/** Choosing the document or the passage that a form rests on. */
export const sourceOn = ({ memory, remember, readings }: TimelineView, label: Phrase): View =>
  chooseSource({
    key: "source",
    label,
    stands: memory.source,
    change: (source) => remember({ source }),
    found: atTimes(readings.source),
  });

/** Each date that a document may state, for the field that asks which one a day is. */
const DATES = {
  meeting: true,
  adopted: true,
  effective: true,
  signed: true,
  entered: true,
  issued: true,
  published: true,
  received: true,
  filed: true,
  hearing: true,
  period_covered: true,
  edited: true,
} as const satisfies Readonly<Record<DatedFactKind, true>>;

/** Reading the day that the passage chosen gives, as a date of its document: it then stands among those to choose from,
 *  marked where the words aren't found to give it. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function readingDay({ memory, readings }: TimelineView, { passage }: Source): View {
  const [on, which] = [`read-day-${memory.made}`, `read-day-kind-${memory.made}`];
  return layout(
    "stack",
    strong(said("screen.timeline.read-day")),
    field({ name: on, label: "screen.timeline.read-day-date", help: "screen.subject.date-help", takes: "line" }),
    menu(
      which,
      "screen.timeline.read-day-what",
      Object.keys(DATES).map((value) => ({ value, words: said(codeWord("time", value as DatedFactKind)) })),
    ),
    layout(
      "acts",
      act(OPS.askForDate, {
        key: "read-day",
        label: "screen.timeline.read-day-act",
        args: ({ typed, chosen }) => {
          const [written, kind] = [typed(on).trim(), chosen(which)];
          // The whole of a document gives no day by itself: its words are what the day is held against.
          if (passage.extent.kind === "document") return { missing: "screen.timeline.read-day-passage" };
          if (written === "") return { missing: "screen.timeline.read-day-needed" };
          if (!DATE.test(written)) return { missing: "screen.subject.date-form" };
          if (kind === null || kind === "") return { missing: "screen.timeline.read-day-kind-needed" };
          // A day is read in the zone of the document's place by the op itself; a month or a year has to come with it.
          const at = written.length === 10 ? { zone: "" } : zoneIn(atTimes(readings.zone));
          if ("missing" in at) return at;
          return { passage, kind, value: dateGiven(written, at.zone), method: "read by a member" };
        },
      }),
    ),
  );
}

/** What an event, a part or a link rests on: a passage, with one of the dates its document states; or their own word. A
 *  link has no day, so the passage alone is what it rests on; and a cause rests on nobody's word, so that nothing is left
 *  to choose between. */
// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
export function evidence(
  view: TimelineView,
  { isCause = false, isLink = false }: { readonly isCause?: boolean; readonly isLink?: boolean } = {},
): {
  readonly fields: ViewPart;
  readonly taken: (given: Given) => object | Missing;
} {
  const { memory, remember, readings } = view;
  const { made } = memory;
  const says = isCause ? "document" : memory.says;
  const [fact, basis, date] = [`fact-${made}`, `basis-${made}`, `date-${made}`];
  const { chosen } = memory.source;
  const dates = atTimes(readings.dates);
  return {
    fields: together(
      isCause
        ? note("screen.timeline.cause-by-document")
        : field({
            name: `says-${made}`,
            label: "screen.person.says-so",
            takes: {
              one: [
                { value: "document", words: said("screen.person.by-document") },
                { value: "word", words: said("screen.person.by-word") },
              ],
            },
            choices: "plain",
            atOnce: { stands: says, choose: (value) => remember({ says: value }) },
          }),
      says === "document" ? sourceOn(view, "screen.subject.source") : null,
      says === "document" && isLink ? note("screen.timeline.link-by-passage") : null,
      says === "document" && !isLink && chosen !== null
        ? together(
            wentApart(atTimes(readings.datesWent), view.liking.language),
            dates === undefined
              ? null
              : state(dates, (all) =>
                  all.length === 0
                    ? note("screen.timeline.no-dates")
                    : menu(
                        fact,
                        "screen.timeline.date-of",
                        all.map((one) => ({
                          value: one.id,
                          words: inLine(
                            dayTold(one.value),
                            said(codeWord("time", one.kind)),
                            one.passage.extent.kind === "document" ? null : placeSaid(one.passage.extent),
                            dayDoubt(one.inText),
                          ),
                        })),
                        "screen.timeline.date-of-help",
                      ),
                ),
            readingDay(view, chosen),
          )
        : null,
      says === "word"
        ? together(
            field({
              name: basis,
              label: "screen.person.statement",
              help: "screen.person.statement-help",
              takes: "lines",
              ownWords: true,
            }),
            isLink
              ? null
              : field({
                  name: date,
                  label: "screen.timeline.when",
                  help: ["screen.subject.date-help", "screen.timeline.when-empty"],
                  takes: "line",
                }),
          )
        : null,
    ),
    taken: ({ typed, chosen: picked }) => {
      if (says === "word") {
        const [words, written] = [typed(basis).trim(), typed(date).trim()];
        if (words === "") return { missing: "screen.person.statement-needed" };
        if (written !== "" && !DATE.test(written)) return { missing: "screen.subject.date-form" };
        // A day is read in the zone of the team's place by the op itself; a month or a year has to come with it.
        const at = written === "" || written.length === 10 ? { zone: "" } : zoneIn(atTimes(readings.zone));
        if ("missing" in at) return at;
        return { testimony: { basis: words, date: written === "" ? null : dateGiven(written, at.zone) } };
      }
      if (says !== "document") return { missing: "screen.timeline.says-needed" };
      if (chosen === null) return { missing: "screen.subject.source-needed" };
      // The whole of a document says nothing by itself that a link could rest on.
      if (isLink)
        return chosen.passage.extent.kind === "document"
          ? { missing: "screen.subject.source-needed" }
          : { passage: chosen.passage };
      const datedFact = picked(fact);
      return datedFact === null || datedFact === ""
        ? { missing: "screen.timeline.date-needed" }
        : { datedFact, passage: chosen.passage };
    },
  };
}

/** What became of an event: that it stands, or that it was put off, moved or canceled. */
export const chooseStatus = ({ made }: TimelineView["memory"]): View =>
  menu(
    `status-${made}`,
    "screen.timeline.status",
    Object.entries(STATUSES).map(([value, words]) => ({ value, words: said(words) })),
  );

/** The events there are to choose from: of a pair whose order is to be settled, those two alone. */
const eventsIn = (view: TimelineView): readonly Choice[] => {
  const { pair } = view.memory;
  return [...knownIn(view).all.values()]
    .filter(({ event }) => pair.length === 0 || pair.includes(event.id))
    .map((known) => ({ value: known.event.id, words: eventSaid(known) }));
};
const chooseEvent = (view: TimelineView, label: Phrase): View => {
  const { memory, remember } = view;
  return together(
    field({
      name: `event-${memory.made}`,
      label,
      takes: { one: eventsIn(view) },
      choices: "menu",
      atOnce: { stands: memory.event, choose: (event) => remember({ event }) },
    }),
    ...knownIn(view).notes,
  );
};

/** How many of one name are told apart. */
const AMONG_MOST = 20;
const alikeAmong = (labels: readonly Label[]): readonly string[] =>
  alikeIn(labels.flatMap(({ id, label }) => (label === null ? [] : [{ id, label, aliases: [] }])))
    .slice(0, AMONG_MOST)
    .map(({ id }) => id);
/** What tells those of a timeline's things apart that share a name. */
// canon:b2hfhj — There is one entity per person across every role and every source
export const askAmong = (ids: readonly string[], now: () => number): Ask<Readonly<Record<string, Reading<Chosen>>>> =>
  taken(
    each(look(OPS.labelsOf, { ids }), (labels) => alikeAmong(labels).map((id) => askChosen(id, now))),
    ({ given, each: came }) =>
      Object.fromEntries(alikeAmong(given).map((id, nth) => [id, came[nth] ?? { is: "waiting" }])),
  );

// canon:dmcqcw — The member records an event from a cited passage
function anEvent(view: TimelineView, things: readonly string[]): View {
  const { memory, remember, readings } = view;
  const { made } = memory;
  const rests = evidence(view);
  const subjects = atTimes(readings.subjects);
  const several = things.length > 1;
  const labels = subjects?.is === "read" ? subjects.value : [];
  const [among, alike] = [atTimes(readings.among) ?? ({ is: "waiting" } as const), alikeAmong(labels)];
  const apart = (id: string): Reading<Chosen> | undefined =>
    among.is === "read" ? among.value[id] : alike.includes(id) ? among : undefined;
  const about = things.flatMap((id): readonly Choice[] => {
    const event = knownAt(view, id);
    if (event !== undefined) return [{ value: id, words: eventSaid(event) }];
    const label = labels.find((one) => one.id === id)?.label ?? null;
    return personsToTick({ given: { persons: [{ person: id, label }] }, each: [apart(id)] }).choices;
  });
  return form(
    menu(
      `kind-${made}`,
      "screen.timeline.kind",
      Object.keys(KINDS).map((value) => ({ value, words: said(codeWord("time", value as EventKind)) })),
    ),
    chooseStatus(memory),
    rests.fields,
    memory.source.chosen === null ? null : nearSaid(atTimes(readings.near), memory.source.chosen.passage),
    field({ name: `where-${made}`, label: "screen.timeline.where", help: "screen.subject.date-empty", takes: "line" }),
    several
      ? field({ name: `about-${made}`, label: "screen.timeline.concerns", takes: { any: about } })
      : note("screen.timeline.concerns-this"),
    layout(
      "acts",
      act(OPS.holdEvent, {
        key: "event",
        label: "screen.timeline.record-event",
        tone: "primary",
        args: (given) => {
          const [kind, status] = [given.chosen(`kind-${made}`), given.chosen(`status-${made}`)];
          if (kind === null || kind === "") return { missing: "screen.timeline.kind-needed" };
          if (status === null || status === "") return { missing: "screen.timeline.status-needed" };
          const attestation = rests.taken(given);
          if ("missing" in attestation) return attestation as Missing;
          const concerns = several ? given.ticked(`about-${made}`) : things;
          if (concerns.length === 0) return { missing: "screen.timeline.concerns-needed" };
          const stated = given.typed(`where-${made}`).trim();
          return {
            kind,
            status,
            attestation,
            where: stated === "" ? null : { stated },
            concerns,
            within: null,
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

// canon:5hv5q1 — Add who took part and in what role: decided, signed, voted
function whoTookPart(view: TimelineView): View {
  const { memory, remember, readings } = view;
  const { made, role } = memory;
  const event = memory.event;
  const behind = atTimes(readings.behind);
  // By the event: a record chosen of one is never taken for another's.
  const recordOf = `attestation-${event}-${made}`;
  return form(
    chooseEvent(view, "screen.timeline.which-event"),
    chooseWhom({
      key: "whom",
      label: "screen.timeline.who",
      help: "screen.timeline.who-help",
      stands: memory.whom,
      change: (whom) => remember({ whom }),
      found: atTimes(readings.whom),
      kinds: null,
      but: null,
    }),
    field({
      name: `role-${made}`,
      label: "screen.timeline.role",
      takes: {
        one: Object.keys(ROLES).map((value) => ({ value, words: said(codeWord("time.role", value as Role)) })),
      },
      choices: "menu",
      atOnce: { stands: role, choose: (value) => remember({ role: value }) },
    }),
    role === "voted"
      ? field({
          name: `vote-${made}`,
          label: "screen.timeline.vote",
          help: "screen.subject.date-empty",
          takes: "line",
        })
      : null,
    event === "" || behind === undefined
      ? null
      : // One under another, each with its words, so that what it says is read before it is taken for the one that says it.
        // canon:vehp3e — Each participant cites the attestation that states it
        state(behind, (read) =>
          field({
            name: recordOf,
            label: "screen.timeline.which-source",
            help: "screen.timeline.which-source-help",
            takes: {
              one: read.given.attestations.map((one) => ({
                value: one.id,
                words: together(restsOn(one, read.names), ...toldOfSource(read, one, memory.whom.chosen)),
              })),
            },
            choices: "plain",
          }),
        ),
    layout(
      "acts",
      act(OPS.addParticipant, {
        key: "who",
        tone: "primary",
        args: ({ typed, chosen }) => {
          if (event === "") return { missing: "screen.timeline.event-needed" };
          if (memory.whom.chosen === null) return { missing: "screen.timeline.who-needed" };
          if (role === "") return { missing: "screen.timeline.role-needed" };
          const attestation = chosen(recordOf);
          if (attestation === null || attestation === "") return { missing: "screen.timeline.which-source-needed" };
          const vote = role === "voted" ? typed(`vote-${made}`).trim() : "";
          return {
            event,
            entity: memory.whom.chosen.id,
            role,
            attestation,
            vote: vote === "" ? null : vote,
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

// canon:wmnd97 — The member links events: this payment was made under that resolution; this reply answers that request
// canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
function aLink(view: TimelineView): View {
  const { memory, remember } = view;
  const { made, relation } = memory;
  const rests = evidence(view, { isCause: relation === "stated_cause", isLink: true });
  return form(
    chooseEvent(view, "screen.timeline.this-event"),
    field({
      name: `relation-${made}`,
      label: "screen.timeline.relation",
      takes: {
        one: Object.keys(RELATIONS).map((value) => ({
          value,
          words: said(codeWord("time", value as EventRelationKind)),
        })),
      },
      choices: "menu",
      atOnce: { stands: relation, choose: (value) => remember({ relation: value }) },
    }),
    menu(
      `other-${made}`,
      "screen.timeline.that-event",
      eventsIn(view).filter(({ value }) => value !== memory.event),
    ),
    rests.fields,
    layout(
      "acts",
      act(OPS.relateEvents, {
        key: "link",
        tone: "primary",
        args: (given) => {
          const to = given.chosen(`other-${made}`);
          if (memory.event === "" || to === null || to === "" || to === memory.event)
            return { missing: "screen.timeline.two-needed" };
          if (relation === "") return { missing: "screen.timeline.relation-needed" };
          const attestation = rests.taken(given);
          if ("missing" in attestation) return attestation as Missing;
          return { from: memory.event, to, kind: relation, attestation };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
function anotherSource(view: TimelineView): View {
  const { memory, remember } = view;
  const rests = evidence(view);
  return form(
    note("screen.timeline.attest-says"),
    chooseEvent(view, "screen.timeline.which-event"),
    rests.fields,
    layout(
      "acts",
      act(OPS.attest, {
        key: "attest",
        tone: "primary",
        args: (given) => {
          if (memory.event === "") return { missing: "screen.timeline.event-needed" };
          const attestation = rests.taken(given);
          return "missing" in attestation ? (attestation as Missing) : { event: memory.event, attestation };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

/** The acts that stand in a form, for a guide that looks for one. */
const ACTS: Partial<Readonly<Record<FormName, readonly { readonly name: string }[]>>> = {
  event: [OPS.holdEvent],
  who: [OPS.addParticipant],
  link: [OPS.relateEvents],
  attest: [OPS.attest],
  became: [OPS.setStatus],
  withdraw: [OPS.withdrawEvent],
};
/** Opens a form, or closes the one that stands open. */
export const opens = ({ memory, remember }: TimelineView, name: FormName, label: Phrase, primary = false): View =>
  press({
    key: `open-${name}`,
    label: memory.form === name ? "screen.timeline.close-form" : label,
    means: memory.form === name ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
    ...(primary && memory.form !== name && { tone: "primary" as const }),
    ...(memory.form !== name && ACTS[name] !== undefined && { opens: ACTS[name] }),
    does: () => remember({ ...recorded(memory), form: memory.form === name ? "" : name }),
  });

const FORMS = {
  event: "screen.timeline.record-event",
  who: "screen.timeline.add-who",
  link: "screen.timeline.link-events",
  attest: "screen.timeline.add-source",
} as const satisfies Partial<Readonly<Record<FormName, Phrase>>>;

// canon:e9kx2j — Timeline
export function recordingOn(view: TimelineView, things: readonly string[]): View {
  const { form: open } = view.memory;
  const body =
    open === "event"
      ? anEvent(view, things)
      : open === "who"
        ? whoTookPart(view)
        : open === "link"
          ? aLink(view)
          : open === "attest"
            ? anotherSource(view)
            : null;
  return together(
    layout(
      "acts",
      ...Object.entries(FORMS).map(([name, label]) => opens(view, name as FormName, label, name === "event")),
    ),
    body === null ? null : section(FORMS[open as keyof typeof FORMS], body),
    things.some(isEvent)
      ? null
      : layout("links", link(ELSEWHERE.registers, withIcon("search", said("screen.people.registers")))),
  );
}
