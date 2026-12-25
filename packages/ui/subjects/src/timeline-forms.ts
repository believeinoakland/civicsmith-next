// What a member records on the Timeline: an event, who took part in one, how two are linked, and a further source for
// one, which may give it its day. Each rests on a passage of a document with the date it states, or on their own word.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import type { EventKind, EventRelationKind, EventStatus, Role } from "@civicsmith/substrate-time";
import {
  act,
  type Choice,
  called,
  field,
  form,
  type Given,
  layout,
  link,
  type Missing,
  type Phrase,
  press,
  said,
  section,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseSource, chooseWhom, NOWHERE } from "./choosing.ts";
import { dayTold } from "./due-working.ts";
import { OPS } from "./ops.ts";
import { atTimes, DATE, dateGiven, ELSEWHERE, findInDocument, inLine, note } from "./parts.ts";
import { heldKey } from "./timeline-lanes.ts";
import {
  eventSaid,
  type FormName,
  isEvent,
  knownIn,
  type Memory,
  restsOn,
  type TimelineView,
} from "./timeline-page.ts";

const KINDS = {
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

/** What the page remembers once something was recorded: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const recorded = ({ made }: Memory): Partial<Memory> => ({
  made: made + 1,
  event: "",
  says: "",
  relation: "",
  role: "",
  source: NOWHERE,
  whom: NOWHERE,
});

/** Choosing the document or the passage that a form rests on. */
export const sourceOn = ({ memory, remember, readings }: TimelineView, label: Phrase): View =>
  chooseSource({
    key: "source",
    label,
    stands: memory.source,
    change: (source) => remember({ source }),
    found: atTimes(readings.source),
  });

/** What an event, a part or a link rests on: a passage, with one of the dates its document states; or their own word. */
// canon:5w9vtw — A captured document attests only through a dated fact
function evidence(view: TimelineView): {
  readonly fields: ViewPart;
  readonly taken: (given: Given) => object | Missing;
} {
  const { memory, remember, readings, now } = view;
  const { says, made } = memory;
  const [fact, basis, date] = [`fact-${made}`, `basis-${made}`, `date-${made}`];
  const { chosen } = memory.source;
  const dates = atTimes(readings.dates);
  return {
    fields: together(
      field({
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
      says === "document" && chosen !== null
        ? together(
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
                            one.passage.extent.kind === "document" ? null : called(one.passage.extent.ref),
                          ),
                        })),
                        "screen.timeline.date-of-help",
                      ),
                ),
            layout(
              "links",
              link(findInDocument(chosen.passage.document), withIcon("search", said("screen.timeline.record-date"))),
            ),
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
            field({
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
        return { testimony: { basis: words, date: written === "" ? null : dateGiven(written, now) } };
      }
      if (says !== "document") return { missing: "screen.timeline.says-needed" };
      if (chosen === null) return { missing: "screen.subject.source-needed" };
      const datedFact = picked(fact);
      return datedFact === null || datedFact === ""
        ? { missing: "screen.timeline.date-needed" }
        : { datedFact, passage: chosen.passage };
    },
  };
}

/** The document an event rests on, as it is held, where the page has read it. */
const heldIn =
  ({ readings }: TimelineView) =>
  (id: string): HeldDocument | null => {
    const line = atTimes(readings.line);
    const reading = line?.is === "read" ? line.value.more[heldKey(id)] : undefined;
    return reading?.is === "read" && "held" in reading.value ? reading.value.held : null;
  };
const eventsIn = (view: TimelineView): readonly Choice[] =>
  [...knownIn(view).values()].map((known) => ({ value: known.event.id, words: eventSaid(known) }));
const chooseEvent = (view: TimelineView, label: Phrase): View => {
  const { memory, remember } = view;
  return field({
    name: `event-${memory.made}`,
    label,
    takes: { one: eventsIn(view) },
    choices: "menu",
    atOnce: { stands: memory.event, choose: (event) => remember({ event }) },
  });
};

// canon:dmcqcw — The member records an event from a cited passage
function anEvent(view: TimelineView, things: readonly string[]): View {
  const { memory, remember, readings } = view;
  const { made } = memory;
  const rests = evidence(view);
  const subjects = atTimes(readings.subjects);
  const several = things.length > 1;
  const labels = subjects?.is === "read" ? subjects.value : [];
  const known = knownIn(view);
  const about = things.map((id): Choice => {
    const event = known.get(id);
    const label = labels.find((one) => one.id === id)?.label ?? null;
    return {
      value: id,
      words: event !== undefined ? eventSaid(event) : label === null ? said("screen.subject.no-name") : called(label),
    };
  });
  return form(
    menu(
      `kind-${made}`,
      "screen.timeline.kind",
      Object.keys(KINDS).map((value) => ({ value, words: said(codeWord("time", value as EventKind)) })),
    ),
    menu(
      `status-${made}`,
      "screen.timeline.status",
      Object.entries(STATUSES).map(([value, words]) => ({ value, words: said(words) })),
    ),
    rests.fields,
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
  const event = knownIn(view).get(memory.event);
  const attestations = event?.event.attestations ?? [];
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
    event === undefined
      ? null
      : menu(
          `attestation-${made}`,
          "screen.timeline.which-source",
          attestations.map((one) => ({ value: one.id, words: restsOn(one, heldIn(view)) })),
          "screen.timeline.which-source-help",
        ),
    layout(
      "acts",
      act(OPS.addParticipant, {
        key: "who",
        tone: "primary",
        args: ({ typed, chosen }) => {
          if (event === undefined) return { missing: "screen.timeline.event-needed" };
          if (memory.whom.chosen === null) return { missing: "screen.timeline.who-needed" };
          if (role === "") return { missing: "screen.timeline.role-needed" };
          const attestation = chosen(`attestation-${made}`);
          if (attestation === null || attestation === "") return { missing: "screen.timeline.which-source-needed" };
          const vote = role === "voted" ? typed(`vote-${made}`).trim() : "";
          return {
            event: event.event.id,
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
  const rests = evidence(view);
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
          if (memory.event === "" || to === null || to === "") return { missing: "screen.timeline.two-needed" };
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

// canon:7wncy1 — Many records attest one happening, and none is made to stand for an aggregate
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

/** Opens a form, or closes the one that stands open. */
export const opens = ({ memory, remember }: TimelineView, name: FormName, label: Phrase, primary = false): View =>
  press({
    key: `open-${name}`,
    label: memory.form === name ? "screen.timeline.close-form" : label,
    means: memory.form === name ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
    ...(primary && memory.form !== name && { tone: "primary" as const }),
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
