// How this date was worked out: one time a duty falls due, with what sets it and how its days were counted; or a due date
// a member works out here, from a rule of their places, a date a document states, an event it comes before or their own.

import { codeWord } from "@civicsmith/edge-words";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { DueAsk, LocalFact } from "@civicsmith/substrate-calendar";
import type { Occurrence, Occurrences } from "@civicsmith/substrate-obligations";
import type { Event } from "@civicsmith/substrate-time";
import {
  act,
  type Choice,
  called,
  day,
  field,
  form,
  heading,
  identifier,
  layout,
  link,
  look,
  type Missing,
  type Phrase,
  paragraph,
  press,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseSource, type Looking, lookForSource, NOWHERE, type Source } from "./choosing.ts";
import { basisSaid, type DueTold, dayTold, dueInLine, dueSaid, workedOut } from "./due-working.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  atTimes,
  dueDateOf,
  entityNamed,
  gapless,
  inLine,
  type Named,
  named,
  note,
  thisMinute,
  timelineOf,
} from "./parts.ts";
import { whenIt } from "./person-events.ts";

type Basis = DueAsk["basis"];
type Memory = {
  readonly basis: Basis | "";
  /** What was last asked to be worked out. */
  readonly asked: DueAsk | null;
  /** What was still to be given when it was. */
  readonly missing: Phrase | null;
  readonly source: Looking<Source>;
};
type Duty = readonly { readonly id: string; readonly name: DutyName | null }[];
type DutyName = {
  readonly obligor: string;
  readonly act: string;
  readonly source: string;
  readonly withdrawn: boolean;
};
type Reads = {
  readonly duty?: Named<Duty>;
  readonly occurrences?: Occurrences;
  readonly event?: Event;
  readonly worked?: DueTold;
  readonly facts: { readonly items: readonly LocalFact[]; readonly next: string | null };
  readonly source?: SearchAnswer;
};
type DueView = ScreenView<Reads, Memory>;

const isEvent = (id: string): boolean => id.startsWith("EVT-");

const STATES = { met: "good", met_late: "attention", overdue: "attention" } as const;
/** How it stands, as a fact: what is overdue raises a question, and says no more. */
// canon:ttasb2 — The member later sees the date marked met, met late or overdue
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
const standing = ({ state: at, reason }: Occurrence): View =>
  together(
    tag(codeWord("obligations", at), { as: at in STATES ? STATES[at as keyof typeof STATES] : "plain" }),
    reason === null ? null : together(gapless, said(codeWord("obligations", reason))),
  );

const nameIn = (duty: Named<Duty>): DutyName | null => duty.given[0]?.name ?? null;

/** One time a duty falls due, and how that was worked out. */
// canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
function occurrence(one: Occurrence, ordered: boolean): View {
  const { due, trigger, met } = one;
  return together(
    layout(
      "acts",
      standing(one),
      met === null ? null : together(said("screen.due-date.met-on"), gapless, dayTold(met)),
    ),
    section(
      "screen.due-date.how",
      together(
        paragraph(
          together(
            said("screen.due-date.started-by"),
            gapless,
            said(codeWord("obligations", trigger.kind)),
            trigger.label === null ? null : together(called(": "), called(trigger.label)),
            trigger.when === null ? null : together(called(", "), dayTold(trigger.when)),
          ),
        ),
        workedOut(due, ordered),
        trigger.kind === "event" && isEvent(trigger.ref)
          ? layout("links", link(timelineOf([trigger.ref]), withIcon("timeline", said("screen.due-date.to-event"))))
          : null,
      ),
    ),
  );
}

/** What a duty's page shows: one time it falls due, or each of them to open. */
function ofDuty(view: DueView, duty: string, key: string | null): ViewPart {
  const { readings } = view;
  const held = atTimes(readings.duty);
  const name = held?.is === "read" ? nameIn(held.value) : null;
  return state(atTimes(readings.occurrences) ?? { is: "waiting" }, ({ occurrences, undated, unread }) => {
    const all = [...occurrences, ...undated];
    const one = all.find((each) => each.key === key);
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    const cut = unread.length === 0 ? null : note("screen.due-date.unread");
    if (key !== null)
      return together(
        one === undefined ? note("screen.due-date.no-occurrence") : occurrence(one, orderedBy(name)),
        cut,
      );
    return section(
      "screen.due-date.falls",
      together(
        all.length === 0
          ? note("screen.due-date.falls-none")
          : layout(
              "sheet",
              ...all.map((each) =>
                row({
                  key: each.key,
                  mark: withIcon("clock"),
                  words: link(dueDateOf(duty, each.key), dueInLine(each.due)),
                  end: standing(each),
                }),
              ),
            ),
        cut,
      ),
    );
  });
}
/** Whether a court's or an agency's order sets the day. */
const orderedBy = (name: DutyName | null): boolean => name?.source === "court";

// ---- working one out ----

const BASES = {
  rule: ["screen.due-date.by-rule", "screen.due-date.by-rule-means"],
  commitment: ["screen.due-date.by-commitment", "screen.due-date.by-commitment-means"],
  dependency: ["screen.due-date.by-dependency", "screen.due-date.by-dependency-means"],
  window: ["screen.due-date.by-window", "screen.due-date.by-window-means"],
} as const satisfies Readonly<Record<Basis, readonly [Phrase, Phrase]>>;

// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
// canon:f1g411 — Every due date carries its basis kind from the start
function working(view: DueView, event: string | null): View {
  const { memory, remember, readings } = view;
  const { basis } = memory;
  const dated = event === null;
  const asked = (given: { readonly typed: (name: string) => string }): DueAsk | Missing => {
    const typed = (name: string): string => given.typed(`due-${name}`).trim();
    const on = typed("day");
    if (basis === "") return { missing: "screen.due-date.basis-needed" };
    if (basis === "rule") {
      const rule = typed("rule");
      if (rule === "") return { missing: "screen.due-date.rule-needed" };
      if (dated && on === "") return { missing: "screen.due-date.day-needed" };
      return {
        basis,
        rule,
        anchor: dated ? { at: on } : { event: event as Event["id"] },
        office: null,
      };
    }
    if (basis === "dependency") {
      const [lead, why] = [Number(typed("lead")), typed("why")];
      if (event === null) return { missing: "screen.due-date.event-needed" };
      if (!Number.isInteger(lead) || lead < 0 || typed("lead") === "")
        return { missing: "screen.due-date.lead-needed" };
      if (why === "") return { missing: "screen.due-date.why-needed" };
      return { basis, precedes: event as Event["id"], lead, why };
    }
    if (on === "") return { missing: "screen.due-date.day-needed" };
    if (basis === "window") return { basis, date: on };
    const source = memory.source.chosen;
    return source === null ? { missing: "screen.subject.source-needed" } : { basis, date: on, cites: source.passage };
  };
  const fields: Readonly<Record<Basis, readonly ViewPart[]>> = {
    rule: [
      field({
        name: "due-rule",
        label: "screen.due-date.rule",
        help: "screen.due-date.rule-help",
        takes: "line",
      }),
      dated
        ? field({
            name: "due-day",
            label: "screen.due-date.from-day",
            help: "screen.due-date.from-day-help",
            takes: "day",
          })
        : note("screen.due-date.from-event"),
    ],
    commitment: [
      field({ name: "due-day", label: "screen.due-date.stated-day", takes: "day" }),
      chooseSource({
        key: "source",
        label: "screen.subject.source",
        stands: memory.source,
        change: (source) => remember({ source }),
        found: atTimes(readings.source),
      }),
    ],
    dependency:
      event === null
        ? [note("screen.due-date.event-needed")]
        : [
            field({ name: "due-lead", label: "screen.due-date.lead", takes: "number" }),
            field({ name: "due-why", label: "screen.due-date.why", takes: "lines", ownWords: true }),
          ],
    window: [field({ name: "due-day", label: "screen.due-date.own-day", takes: "day" })],
  };
  const worked = atTimes(readings.worked);
  return section(
    "screen.due-date.work-out",
    together(
      form(
        field({
          name: "due-basis",
          label: "screen.due-date.what-sets-it",
          takes: {
            one: Object.entries(BASES).map(([value, [words, means]]): Choice => ({ value, words: said(words), means })),
          },
          atOnce: { stands: basis, choose: (value) => remember({ basis: value as Basis, asked: null }) },
        }),
        ...(basis === "" ? [] : fields[basis]),
        basis === ""
          ? null
          : layout(
              "acts",
              press({
                key: "work-out",
                label: "screen.due-date.do-work-out",
                means: "screen.due-date.do-work-out-means",
                tone: "primary",
                does: (given) => {
                  const ask = asked(given);
                  remember({ asked: "missing" in ask ? null : ask, missing: "missing" in ask ? ask.missing : null });
                },
              }),
            ),
        memory.missing === null ? null : note(memory.missing),
      ),
      worked === undefined
        ? null
        : state(worked, (told) =>
            together(
              strong(
                "due" in told
                  ? together(said("screen.due-date.due"), gapless, dueSaid(told.due))
                  : basisSaid(told.basisKind, false),
              ),
              workedOut(told),
              note("screen.due-date.nothing-kept"),
            ),
          ),
    ),
  );
}

// ---- the days a deadline is counted on ----

/** Confirming a fact of the calendar, or disputing it: how the member checked is the reason the act asks for. */
const onFact = (path: string, by: "confirm" | "dispute"): View =>
  act(OPS.actOnLocalFact, {
    key: by,
    label: codeWord("time", by),
    ...(by === "dispute" && { tone: "quiet" as const }),
    args: ({ reason }) => ({ path, act: by, value: null, how: reason }),
  });

/** The holidays, hours and zones that a due date of the team's rests on and nobody has confirmed lately. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
const toConfirm = ({ readings }: DueView): View =>
  section(
    "screen.due-date.confirm",
    state(
      readings.facts,
      ({ items, next }) =>
        together(
          note("screen.due-date.confirm-says"),
          layout(
            "sheet",
            ...items.map(({ path, status, lapses }) =>
              row({
                key: path,
                mark: withIcon("clock"),
                words: identifier(path),
                end: said(codeWord("civil-time", status)),
                beneath: lapses === null ? null : together(said("screen.due-date.lapses"), gapless, day(lapses)),
                says: layout("acts", ...(["confirm", "dispute"] as const).map((act) => onFact(path, act))),
              }),
            ),
          ),
          next === null ? null : note("screen.due-date.confirm-more"),
        ),
      { none: ({ items }) => items.length === 0, empty: note("screen.due-date.confirm-none") },
    ),
  );

const FACTS = 50;

// canon:43wr4h — How this date was worked out
export const dueDate: Screen<Reads, Memory> = {
  id: "due-date",
  at: AT.dueDate,
  frame: "working",
  title: "screen.due-date.title",
  place: "queue",
  opens: ["obligation"],
  memory: { basis: "", asked: null, missing: null, source: NOWHERE },
  asks: ({ subject }, { asked, source }, _me, _beside, now) => ({
    ...(subject !== null &&
      !isEvent(subject) && {
        duty: named(look(OPS.namesOfObligations, { ids: [subject] }), (all) => ({
          entities: all.flatMap(({ name }) => (name === null ? [] : [name.obligor])),
        })),
        occurrences: look(OPS.occurrencesOf, { obligation: subject, asOf: thisMinute(now), from: null, to: null }),
      }),
    ...(subject !== null && isEvent(subject) && { event: look(OPS.readEvent, { event: subject }) }),
    ...(asked !== null && { worked: look(OPS.proposeDeadline, { ask: asked }) }),
    ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
    facts: look(OPS.factsDue, { after: null, limit: FACTS }),
  }),
  draw: (view) => {
    const { readings, address } = view;
    const { subject, within } = address;
    const duty = atTimes(readings.duty);
    const occurrences = atTimes(readings.occurrences);
    const event = atTimes(readings.event);
    const name = duty?.is === "read" ? nameIn(duty.value) : null;
    const one =
      occurrences?.is === "read"
        ? [...occurrences.value.occurrences, ...occurrences.value.undated].find(({ key }) => key === within)
        : undefined;
    const under =
      duty?.is === "read" && name !== null
        ? inLine(called(name.act), entityNamed(duty.value.names, name.obligor))
        : event?.is === "read"
          ? inLine(said(codeWord("time", event.value.kind)), whenIt(event.value))
          : null;
    return together(
      heading(
        "screen.due-date.purpose",
        one !== undefined && "due" in one.due
          ? { thing: together(said("screen.due-date.due"), gapless, dueSaid(one.due.due)), card: [] }
          : "screen.due-date.title",
        under,
      ),
      name?.withdrawn === true ? note("screen.due-date.withdrawn") : null,
      subject === null || isEvent(subject)
        ? working(view, event?.is === "read" ? event.value.id : null)
        : ofDuty(view, subject, within),
      event !== undefined && event.is !== "read" ? state(event, () => null) : null,
      toConfirm(view),
    );
  },
};
