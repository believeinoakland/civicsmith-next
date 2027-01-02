// How this date was worked out: one time a duty falls due, with what sets it and how its days were counted; or a due date
// a member works out here, from a rule of their places, a day that a document states, an event it comes before or their own.

import { codeWord } from "@civicsmith/edge-words";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { DueAsk, DueProposed } from "@civicsmith/substrate-calendar";
import type { CitedPassage, Page } from "@civicsmith/substrate-entities";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { InForceTold } from "@civicsmith/substrate-norms";
import type {
  EventOutside,
  Obligation,
  Occurrence,
  Occurrences,
  ReportedStatus,
} from "@civicsmith/substrate-obligations";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  act,
  type Choice,
  called,
  explained,
  facts,
  field,
  form,
  heading,
  layout,
  link,
  look,
  type Missing,
  type Phrase,
  press,
  type Reading,
  type RemovedFrom,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  tag,
  taken,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { chooseSource, type Looking, lookForSource, NOWHERE, type Source } from "./choosing.ts";
import { NO_TABLING, type TablingMemory, tablingActs } from "./due-acts.ts";
import { type FactsRead, toConfirm } from "./due-facts.ts";
import {
  askLimits,
  askTimes,
  conditionOf,
  isAmountUntold,
  type LimitsMemory,
  type LimitsReads,
  liesSaid,
  limitsOn,
  NO_LIMITS,
  outsideOn,
  type Times,
  untoldOn,
} from "./due-limits.ts";
import {
  askMeeting,
  isHeldAgainst,
  isKeptUntold,
  isToCome,
  type MeetingMemory,
  measuredBy,
  metBy,
  NO_MEETING,
  sayingWhatMet,
  takingMatchBack,
  withdrawing,
  withdrawnSaid,
} from "./due-met.ts";
import { askRules, chooseRule, hasRules, type RulesRead } from "./due-rules.ts";
import {
  answerSaid,
  basisSaid,
  clauseSaid,
  type DueTold,
  daysSaid,
  dayTold,
  doubtOnDue,
  doubtOnForce,
  dueInLine,
  endedSaid,
  forceSaid,
  workedOut,
} from "./due-working.ts";
import { askPlaces, type PlacesRead } from "./from-places.ts";
import { askKnown, type Known } from "./money-page.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  askWordsOf,
  atTimes,
  type Bundle,
  bundled,
  dayDoubt,
  daysAhead,
  daysOf,
  documentName,
  dueDateOf,
  entityNamed,
  gapless,
  inLine,
  labelSaid,
  type Named,
  named,
  note,
  noticed,
  passageNamed,
  placeSaid,
  powerAt,
  proceedingAt,
  realDay,
  removedSaid,
  standardAt,
  standsBy,
  thisMinute,
  timelineOf,
  today,
  UNTOLD,
  utcDay,
  type Words,
  wordsSaid,
} from "./parts.ts";
import { whenIt } from "./person-events.ts";
import {
  askStatuses,
  NONE_QUOTED,
  type Quoting,
  quotedOf,
  quoting,
  type StatusesRead,
  statusSaid,
} from "./response-statuses.ts";
import { otherRule } from "./standard-page.ts";
import { limitReadIn } from "./standard-target.ts";
import { wentDate, wentDates } from "./timeline-withdrawn.ts";

/** Whose a day is that a document states: the law's or an order's, the body's own, a report's or a contract's. */
type Stated = "law" | "body" | "report" | "contract";
/** What may set the date, as the member chooses it: more than the four basis kinds, since a rule either is counted or
 *  names the day, and a commitment is told as whose it is. */
type Sets = "rule" | Stated | "dependency" | "window";
/** A quotation as a row of the page: its status, all it says as text, and its number among those that say the same. */
type Quoted = { readonly status: string; readonly whole: string; readonly number: number };
type Memory = Quoting &
  LimitsMemory &
  MeetingMemory &
  TablingMemory & {
    /** Whether the form for quoting what an office reported of the duty stands open. */
    readonly isQuoting: boolean;
    /** The quotation last taken back, whose act stays drawn with its receipt. */
    readonly takenBack: Quoted | null;
    /** The number that the first of the quotations alike has, once one of them was taken back: a row's number is never
     *  used again, or the one left would show the receipt of the one that went. */
    readonly numbers: Readonly<Record<string, number>>;
    readonly sets: Sets | "";
    /** The rule chosen, by its key. */
    readonly rule: string | null;
    /** What was last asked to be worked out. */
    readonly asked: DueAsk | null;
    /** The passage it was asked by, where a document states the day. */
    readonly cited: Source | null;
    /** What was still to be given when it was. */
    readonly missing: Phrase | null;
    readonly source: Looking<Source>;
  };
/** What was asked because of the duty: the times it falls due from now on; the rule or decision it rests on, or that states
 *  its day; whether the latter was in force on that day; how the places word what an office reported of it, and the
 *  office's own words. */
type DutyAsked =
  | { readonly ahead: Times }
  | { readonly limit: Known }
  | { readonly norm: NormRead }
  | { readonly inForce: InForceTold }
  | { readonly statuses: StatusesRead }
  | { readonly words: Words };
type Reads = PlacesRead &
  LimitsReads & {
    readonly duty?: Named<Obligation>;
    readonly beside?: Bundle<Obligation, Readonly<Record<string, DutyAsked>>>;
    readonly occurrences?: Times;
    readonly event?: Event;
    readonly worked?: DueTold & Pick<DueProposed, "removed">;
    /** The rules of the team's places, asked for once a rule is to set the date. */
    readonly rules?: RulesRead;
    readonly facts: FactsRead;
    /** What happened among which is what met the duty, while a member says so. */
    readonly happened?: Named<Page<Event>>;
    readonly source?: SearchAnswer;
    /** The member's projects, while a table of a duty's acts is asked for. */
    readonly projects?: readonly ProjectStanding[];
    /** What is read for quoting an office's answer; the statuses for the row of one taken back too. */
    readonly statuses?: StatusesRead;
    readonly reported?: SearchAnswer;
  };
type DueView = ScreenView<Reads, Memory>;

const isEvent = (id: string): boolean => id.startsWith("EVT-");

const STATES = { met: "good", met_late: "attention", overdue: "attention" } as const;
/** How it stands, as a fact: what is overdue raises a question, and says no more. */
// canon:ttasb2 — The member later sees the date marked met, met late or overdue
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
const standing = (one: Occurrence, isWithdrawn: boolean): View => {
  const { state: at, reason } = one;
  return together(
    // Nothing falls due under a duty that was withdrawn, so what stood open then asks for nothing now.
    isWithdrawn && at !== "met"
      ? tag(AT_WITHDRAWAL[at] ?? codeWord("obligations", at), { as: "plain" })
      : tag(codeWord("obligations", at), { as: at in STATES ? STATES[at as keyof typeof STATES] : "plain" }),
    reason === null
      ? null
      : together(
          gapless,
          said(isHeldAgainst(one) ? "screen.due-date.kept-untold-held" : codeWord("obligations", reason)),
        ),
  );
};
/** Whether these are the days of a prohibition, on which nothing falls due: as it says, or while it isn't read, as they do. */
const isOfProhibition = (duty: Obligation | null, times: readonly Occurrence[]): boolean =>
  duty === null ? times.some(isKeptUntold) : duty.fields.modality === "prohibition";
/** What is said of a time under a duty that was withdrawn: how it stood then, and nothing that came after. */
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
const AT_WITHDRAWAL: Partial<Readonly<Record<Occurrence["state"], Phrase>>> = {
  pending: "screen.due-date.not-due-at-withdrawal",
  overdue: "screen.due-date.overdue-at-withdrawal",
};

// ---- a duty ----

const [AHEAD, NORM, DAY_LAW, DAY_LAW_HELD, STATUSES] = ["ahead", "norm", "day-law", "day-law-held", "statuses"];
/** The figure of a limit of an amount, by its id. */
const limitKey = (limit: string): string => `limit ${limit}`;
/** The words of an answer that was quoted, by its place among them. */
const answerKey = (nth: number): string => `answer ${nth}`;
/** The law or order that states a duty's day, where it isn't the one the duty rests on. */
const lawOfDay = ({ due }: Obligation["fields"]): string | null => ("norm" in due ? due.norm : null);
/** The day that a duty states itself, where it is one day: a day that an event or a recurrence gives is each time's own,
 *  and the day that so many days are counted from isn't the one on which it is due. */
function dayStated({ due, trigger }: Obligation["fields"]): string | null {
  if ("after" in due) return null;
  const date = ("date" in due ? due.date : null) ?? (trigger.kind === "date" ? trigger.date : null);
  return date === null ? null : (/^\d{4}-\d{2}-\d{2}(?=T|$)/.exec(date.value)?.[0] ?? null);
}
/** No form open: one stands open at a time, so opening any closes the others. */
const ALL_SHUT = { ...NONE_QUOTED, ...NO_LIMITS, ...NO_MEETING, ...NO_TABLING, isQuoting: false } as const;
/** How far ahead a duty's times are looked for. The day of one that falls due on a day it names is found however far. */
const YEARS = 2;
/** The days in which the times still to come are looked for: those of the date that starts it, where one does. */
// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
export function windowOf(trigger: Obligation["fields"]["trigger"], now: () => number): { from: string; to: string } {
  const days = trigger.kind === "date" ? daysOf(trigger.date.value) : null;
  return days === null || days[0] === "" || days[1] === "9999"
    ? daysAhead(now, YEARS)
    : { from: days[0], to: realDay(days[1]) };
}

const askBeside = (obligation: string, shown: string | null, now: () => number): Ask<NonNullable<Reads["beside"]>> =>
  bundled(look(OPS.readObligation, { obligation, at: utcDay(now()) }), ({ fields }) => {
    const { trigger, source, reported } = fields;
    const [law, date] = [lawOfDay(fields), dayStated(fields)];
    const { from = null, upTo = null } = conditionOf(fields) ?? {};
    return {
      [AHEAD]: taken(
        askTimes({ obligation, asOf: thisMinute(now), ...windowOf(trigger, now) }, shown),
        (ahead): DutyAsked => ({ ahead }),
      ),
      ...Object.fromEntries(
        [from, upTo].flatMap((one) =>
          one === null ? [] : [[limitKey(one.limit), taken(askKnown(one.limit), (limit): DutyAsked => ({ limit }))]],
        ),
      ),
      ...("norm" in source && {
        [NORM]: taken(look(OPS.readNorm, { norm: source.norm }), (norm): DutyAsked => ({ norm })),
      }),
      ...(law !== null && {
        [DAY_LAW]: taken(look(OPS.readNorm, { norm: law }), (norm): DutyAsked => ({ norm })),
        ...(date !== null && {
          [DAY_LAW_HELD]: taken(
            look(OPS.inForceAt, { norm: law, instrument: null, path: null, date }),
            (inForce): DutyAsked => ({ inForce }),
          ),
        }),
      }),
      ...(reported.length > 0 && { [STATUSES]: taken(askStatuses(), (statuses): DutyAsked => ({ statuses })) }),
      ...Object.fromEntries(
        reported.flatMap(({ cites }, nth) =>
          cites.extent.kind === "document"
            ? []
            : [[answerKey(nth), taken(askWordsOf(cites), (words): DutyAsked => ({ words }))]],
        ),
      ),
    };
  });
/** What is read of a duty. */
const ofDutyAsked = (obligation: string, shown: string | null, now: () => number) => ({
  duty: askDuty(obligation, now),
  beside: askBeside(obligation, shown, now),
  occurrences: askTimes({ obligation, asOf: thisMinute(now), from: null, to: null }, shown),
});
type OfDuty = "duty" | "beside" | "occurrences";
/** The name of a reading that is read anew: another each time, or the shell gives the answer it has. */
const anew = (name: string, again: number): string => (again === 0 ? name : `${name} ${again}`);
/** Asks for it, and once it is read anew for the one before too, which stands until that has come. */
const askedAnew = (again: number, asks: () => object): object =>
  Object.fromEntries(
    [again - 1, again]
      .filter((one) => one >= 0)
      .flatMap((one) => Object.entries(asks()).map(([name, ask]) => [anew(name, one), ask])),
  );
/** A view with the latest that has come of what is read of its duty. */
function latest(view: DueView): DueView {
  const { readings, memory } = view;
  if (memory.again === 0) return view;
  const of = <K extends OfDuty>(name: K): DueView["readings"][K] => {
    const [now, before] = [memory.again, memory.again - 1].map(
      (one) => (readings as unknown as Readonly<Record<string, DueView["readings"][K]>>)[anew(name, one)],
    );
    return (now === undefined || now.is === "waiting" ? before : now) as DueView["readings"][K];
  };
  return {
    ...view,
    readings: { ...readings, duty: of("duty"), beside: of("beside"), occurrences: of("occurrences") },
  } as DueView;
}
/** The passages a duty's source, its stated date and what was reported of it are cited by. */
const citedBy = ({ fields: { source, due, reported } }: Obligation): readonly CitedPassage[] => [
  ...("cites" in source ? [source.cites].flat() : []),
  ...("cites" in due ? [due.cites] : []),
  ...reported.map(({ cites }) => cites),
];
const askDuty = (obligation: string, now: () => number): Ask<Named<Obligation>> =>
  named(look(OPS.readObligation, { obligation, at: utcDay(now()) }), (duty) => {
    const { obligor, source, matter } = duty.fields;
    return {
      entities: [
        obligor,
        ...(matter !== null && "proceeding" in matter ? [matter.proceeding] : []),
        ...(source.kind === "recommendation" && source.by !== null ? [source.by] : []),
        ...(source.kind === "clause" ? [source.contract] : []),
      ],
      documents: citedBy(duty).map(({ document }) => document),
    };
  });

/** What was asked beside a duty, by its name. */
function besideOf(view: DueView, name: string | undefined): Reading<DutyAsked> | undefined {
  const beside = atTimes(view.readings.beside);
  return beside?.is === "read" ? beside.value.more[name as string] : beside;
}
/** What stands in place of something asked beside a duty that was not read. */
const untoldOf = (reading: Reading<unknown> | undefined): View =>
  said(UNTOLD[reading === undefined || reading.is === "waiting" ? "waiting" : "unread"]);

/** The figure of a limit, as it was read. */
function limitOf(view: DueView, limit: string): Reading<Known> | undefined {
  const known = besideOf(view, limitKey(limit));
  return known?.is !== "read" ? known : "limit" in known.value ? { ...known, value: known.value.limit } : undefined;
}

/** What a duty rests on, by name: the rule or decision with its part, the passage of a report, and so on. */
function restsOnWhat(view: DueView, { given: duty, names }: Named<Obligation>): View {
  const { source } = duty.fields;
  switch (source.kind) {
    case "norm":
    case "court": {
      const norm = besideOf(view, NORM);
      return inLine(
        said(codeWord("obligations", source.kind)),
        norm?.is === "read" && "norm" in norm.value
          ? strong(link(standardAt(source.norm), called(norm.value.norm.norm.citation)))
          : untoldOf(norm),
        source.path === null ? null : called(source.path),
      );
    }
    case "recommendation":
      return inLine(
        said(codeWord("obligations", source.kind)),
        source.by === null ? null : entityNamed(names, source.by),
        passageNamed(names, source.cites),
      );
    case "practice":
      return inLine(
        said(codeWord("obligations", source.kind)),
        written(source.statement),
        ...source.cites.map((passage) => passageNamed(names, passage)),
      );
    case "dependency":
      return inLine(said(codeWord("obligations", source.kind)), explained(source.why));
    case "clause":
      return inLine(
        said(codeWord("obligations", source.kind)),
        entityNamed(names, source.contract),
        called(source.clause.path),
      );
  }
}
/** Beside a time that is late, that it isn't known whether what the duty rests on was in force, by what that is called. */
const doubtBeside = ({ state: at, derivation, cited }: Shown): View | null =>
  doubtOnForce(at, derivation.sourceInForce, (norm) => otherRule(cited, norm));

/** The law or order that states the day of a duty resting on something else, and whether it was in force on that day. */
// canon:9080e6 — The member sees the due date's basis
function lawOfDaySaid(view: DueView, fields: Obligation["fields"]): readonly (readonly [Phrase, View])[] {
  const law = lawOfDay(fields);
  if (law === null) return [];
  const [norm, held] = [besideOf(view, DAY_LAW), besideOf(view, DAY_LAW_HELD)];
  return [
    [
      "screen.due-date.day-law",
      norm?.is === "read" && "norm" in norm.value
        ? strong(link(standardAt(law), called(norm.value.norm.norm.citation)))
        : untoldOf(norm),
    ],
    [
      "screen.due-date.day-law-held",
      held?.is === "read" && "inForce" in held.value
        ? answerSaid(held.value.inForce)
        : dayStated(fields) === null
          ? said("screen.due-date.day-law-ask")
          : untoldOf(held),
    ],
  ];
}

/** What went with a passage of a letter, of what one time a duty falls due was worked out from, and of what met it. */
export const wentOf = ({
  triggerRemoved,
  matchRemoved,
  derivation: { sourceInForce },
}: Pick<Occurrence, "triggerRemoved" | "matchRemoved"> & {
  readonly derivation: Pick<Occurrence["derivation"], "sourceInForce">;
}): readonly RemovedFrom[] => [
  ...triggerRemoved,
  ...matchRemoved,
  ...("answer" in sourceInForce ? (sourceInForce.answer.removed ?? []) : []),
];

/** The same of what set an act running, or was matched to it, that lies outside the limits. */
const wentOutside = (all: readonly EventOutside[]): readonly RemovedFrom[] =>
  all.flatMap(({ triggerRemoved, matchRemoved }) => [...triggerRemoved, ...matchRemoved]);

/** Whether the passage that states a duty's day was found to give it: as its last version has it. */
const dueInTextOf = ({ versions }: Obligation): boolean | null | undefined => versions.at(-1)?.dueInText;

/** What was recorded against the rule that a duty rests on, or that states its day, and counts no more: of each event the
 *  page tells by whom, and why. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function undoneSaid(behind: Shown["undone"], ofDay: InForceTold | null): ViewPart {
  const each = behind?.is === "read" ? behind.value : [];
  const undone = each.flatMap((one) => (one.is === "read" ? (one.value.undone ?? []) : []));
  const isUnread = [behind, ...each].some((one) => one?.is === "refused" || one?.is === "unreached");
  return [
    wentDates([...undone, ...(ofDay?.undone ?? [])], "screen.due-date.undone-withdrawn"),
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    isUnread ? note("screen.due-date.undone-unread") : null,
  ];
}

/** That how a duty stands goes by a calculation held to a limit that only a member read, and who: where that is what met it,
 *  late too, and where it is overdue and one says that the rule wasn't met, without which reading nobody would call it so. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function limitSaid(one: Shown, rule: Reading<DutyAsked> | undefined): ViewPart {
  const isMissed = one.evidence.some(({ current, when, meets }) => current && when !== null && meets === false);
  if (measuredBy(one) === undefined && !(one.state === "overdue" && isMissed)) return null;
  const read = rule?.is === "read" && "norm" in rule.value ? limitReadIn(rule.value.norm) : undefined;
  return read === undefined ? null : note({ key: "screen.due-date.limit-read", values: { member: read.by } });
}

/** One time a duty falls due, and how that was worked out. */
// canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
function occurrence(view: DueView, one: Shown, duty: Named<Obligation>, removed: readonly RemovedFrom[]): View {
  const { due, trigger, met, derivation } = one;
  const { given, names } = duty;
  const { due: basis, matter } = given.fields;
  const lies = liesSaid(one, one.labels);
  const dueInText = dueInTextOf(given);
  const doubt = dayDoubt(dueInText);
  // The day of an event that it is counted from.
  const counted = dueInText === false ? null : doubtOnDue(one, undefined);
  const windows = [{ from: null, to: null }, windowOf(given.fields.trigger, view.now)];
  const dayLaw = besideOf(view, DAY_LAW_HELD);
  const ofDay = dayLaw?.is === "read" && "inForce" in dayLaw.value ? dayLaw.value.inForce : null;
  return together(
    layout(
      "acts",
      standing(one, given.withdrawn !== null),
      met === null ? null : together(said("screen.due-date.met-on"), gapless, dayTold(met)),
    ),
    doubt !== null || counted === null ? null : layout("note", counted),
    doubtBeside(one),
    endedSaid(derivation.sourceEnded),
    one.state === "overdue" && given.withdrawn === null ? noticed() : null,
    metBy(one),
    limitSaid(one, besideOf(view, NORM)),
    takingMatchBack(view, given, one, windows),
    sayingWhatMet(
      {
        ...view,
        remember: (some) => view.remember({ ...NONE_QUOTED, ...NO_LIMITS, ...NO_TABLING, isQuoting: false, ...some }),
      },
      duty,
      one,
      windows,
      atTimes(view.readings.happened),
    ),
    removedSaid(
      [...removed, ...wentOf(one), ...given.passagesRemoved, ...(ofDay?.removed ?? [])],
      view.liking.language,
    ),
    section(
      "screen.due-date.how",
      together(
        facts([
          ["screen.due-date.rests-on", restsOnWhat(view, duty)],
          ...(matter !== null && "proceeding" in matter
            ? [
                [
                  "screen.due-date.case",
                  link(proceedingAt(matter.proceeding), labelSaid(names, matter.proceeding)),
                ] as const,
              ]
            : []),
          ["screen.due-date.part-named", clauseSaid(given)],
          ["screen.due-date.in-force", forceSaid(derivation.sourceInForce, (norm) => otherRule(one.cited, norm))],
          [
            "screen.due-date.started-by",
            together(
              said(codeWord("obligations", trigger.kind)),
              trigger.label === null ? null : together(called(": "), called(trigger.label)),
              trigger.when === null ? null : together(called(", "), dayTold(trigger.when)),
            ),
          ],
          ...(lies === null ? [] : [["screen.due-date.amount", lies] as const]),
          ...("cites" in basis
            ? [["screen.due-date.stated-in", inLine(passageNamed(names, basis.cites), doubt)] as const]
            : []),
          ...("after" in basis ? [["screen.due-date.own-days", daysSaid(basis.after)] as const] : []),
          ...lawOfDaySaid(view, given.fields),
          ["screen.due-date.looked-in", said(codeWord("dimension", derivation.level))],
        ]),
        undoneSaid(one.undone, ofDay),
        workedOut(due, {
          doubt: doubt === null ? counted : inLine(doubt, counted),
          isUnfound: dueInText === false || one.isDueUnfound === true,
          isOfProhibition: isOfProhibition(given, []),
        }),
        trigger.kind === "event" && isEvent(trigger.ref)
          ? layout("links", link(timelineOf([trigger.ref]), withIcon("timeline", said("screen.due-date.to-event"))))
          : null,
      ),
    ),
  );
}

/** A time it falls due, or an act outside its limits, with what the amounts behind it are called, and the event matched to
 *  the one shown alone. */
type WithLabels = { readonly [K in "labels" | "matched" | "cited" | "undone"]: Times[K] | undefined };
type Shown = Occurrence & WithLabels;
/** The times a duty falls due, those past and those to come, each once; and what of them could not be read. */
function timesOf({ readings }: DueView): Reading<{
  readonly all: readonly Shown[];
  /** The acts whose amount lies outside the limits that the duty states. */
  readonly outside: readonly (EventOutside & WithLabels)[];
  /** What was recorded of days that turned out to set off nothing. */
  readonly notOwed: readonly (Occurrences["notOwed"][number] & WithLabels)[];
  /** What went of what sets, moves or meets any of them. */
  readonly removed: readonly RemovedFrom[];
  /** Those that went with an event of which something was withdrawn. */
  readonly withdrawn: NonNullable<Occurrences["withdrawn"]>;
  readonly untold: "waiting" | "unread" | null;
}> {
  const past = atTimes(readings.occurrences) ?? { is: "waiting" };
  if (past.is !== "read") return past;
  const beside = atTimes(readings.beside);
  const ahead = beside?.is === "read" ? beside.value.more[AHEAD as string] : beside;
  const later = ahead?.is === "read" && "ahead" in ahead.value ? ahead.value.ahead : null;
  const both = [past.value, ...(later === null ? [] : [later])];
  const once = <T extends { readonly key: string }>(every: readonly T[]): readonly T[] =>
    every.filter(({ key }, nth) => every.findIndex((one) => one.key === key) === nth);
  const labeled = <T>(of: (times: Times) => readonly T[]): readonly (T & WithLabels)[] =>
    both.flatMap((times) =>
      of(times).map((one) => ({
        ...one,
        ...{ labels: times.labels, matched: times.matched, cited: times.cited, undone: times.undone },
      })),
    );
  return {
    is: "read",
    value: {
      all: once([...labeled(({ occurrences }) => occurrences), ...labeled(({ undated }) => undated)]),
      outside: once(labeled(({ outside }) => outside)),
      notOwed: once(labeled(({ notOwed }) => notOwed)),
      removed: both.flatMap((one) => one.removed),
      withdrawn: once(both.flatMap((one) => one.withdrawn ?? [])),
      untold:
        ahead === undefined || ahead.is === "waiting"
          ? "waiting"
          : later === null || both.some(({ unread }) => unread.length > 0)
            ? "unread"
            : null,
    },
  };
}

/** The days on which what a duty rests on was not in force, so that nothing was owed, with what a member recorded then. */
const notOwedTold = (all: Occurrences["notOwed"]): ViewPart =>
  all.length === 0
    ? null
    : together(
        note("screen.due-date.not-owed"),
        layout(
          "sheet",
          ...all.map(({ key, trigger, match }) =>
            row({
              key,
              mark: withIcon("clock"),
              words: trigger.when === null ? said(codeWord("obligations", trigger.kind)) : dayTold(trigger.when),
              ...(match === null ? {} : { beneath: written(match.reason) }),
            }),
          ),
        ),
      );

/** The most times still to come that are listed. */
const COMING = 12;
/** What a duty's page shows: one time it falls due, or each of them to open. */
function ofDuty(view: DueView, id: string, key: string | null): ViewPart {
  const duty = atTimes(view.readings.duty);
  const cited = duty?.is === "read" ? duty.value.given.passagesRemoved : [];
  const isWithdrawn = duty?.is === "read" && duty.value.given.withdrawn !== null;
  const dueInText = duty?.is === "read" ? dueInTextOf(duty.value.given) : undefined;
  return state(timesOf(view), ({ all, outside, notOwed, untold, removed, withdrawn }) => {
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    const cut = untold === null ? null : note(untold === "waiting" ? "screen.shell.loading" : "screen.due-date.unread");
    if (key !== null) {
      const one = all.find((each) => each.key === key);
      const none = notOwed.filter((each) => each.key === key);
      const left = outside.filter((each) => each.key === key);
      const went = withdrawn.find((each) => each.key === key);
      return together(
        // What set it running may have gone, and it with that: then only this says why it isn't there.
        one === undefined ? removedSaid([...removed, ...wentOutside(left), ...cited], view.liking.language) : null,
        one !== undefined
          ? state(atTimes(view.readings.duty) ?? { is: "waiting" }, (duty) => occurrence(view, one, duty, removed))
          : left.length > 0
            ? outsideOn(left)
            : none.length > 0
              ? together(notOwedTold(none), undoneSaid(none[0]?.undone, null))
              : went !== undefined
                ? wentDate(went)
                : // One withdrawn before its day has none, and the page says above that it was.
                  untold === null && !isWithdrawn
                  ? note("screen.due-date.no-occurrence")
                  : null,
        cut,
      );
    }
    // Of one withdrawn, nothing is still to come.
    const coming = isWithdrawn ? [] : all.filter((one) => isToCome(one, today(view.now).value)).slice(COMING);
    const shown = all.filter((one) => !coming.includes(one));
    const apart = shown.filter(isAmountUntold);
    const others = shown.filter((one) => !apart.includes(one));
    const rowOf = (each: Shown): View => {
      const { trigger, derivation } = each;
      const beneath = [
        // Among the acts whose amount doesn't settle it, which act it is: its amount is what a member may enter.
        isAmountUntold(each)
          ? trigger.label === null
            ? said(codeWord("obligations", trigger.kind))
            : called(trigger.label)
          : null,
        liesSaid(each, each.labels),
        doubtBeside(each) ?? endedSaid(derivation.sourceEnded),
        doubtOnDue(each, dueInText),
      ].filter((one) => one !== null);
      return row({
        key: each.key,
        mark: withIcon("clock"),
        words: link(dueDateOf(id, each.key), dueInLine(each.due)),
        ...(beneath.length > 0 && { beneath }),
        end: standing(each, isWithdrawn),
      });
    };
    const isBarred = isOfProhibition(duty?.is === "read" ? duty.value.given : null, all);
    return section(
      isBarred ? "screen.due-date.its-days" : "screen.due-date.falls",
      together(
        removedSaid([...removed, ...all.flatMap(wentOf), ...wentOutside(outside), ...cited], view.liking.language),
        others.length === 0
          ? untold === null && !isWithdrawn && apart.length + outside.length === 0
            ? note(isBarred ? "screen.due-date.its-days-none" : "screen.due-date.falls-none")
            : null
          : layout("sheet", ...others.map(rowOf)),
        !isWithdrawn && shown.some(({ state: at }) => at === "overdue") ? noticed() : null,
        coming.length === 0
          ? null
          : note({ key: "screen.due-date.falls-more", values: { count: String(coming.length) } }),
        untoldOn(apart.map(rowOf)),
        outsideOn(outside),
        notOwedTold(notOwed),
        wentDates(withdrawn),
        cut,
      ),
    );
  });
}

/** What an office reported of a duty, each as the places word it, with the office's own words and where they stand; and
 *  quoting an answer, which often comes after the duty is held, and taking a quotation back. */
// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
function reportedOf(view: DueView, { given, names }: Named<Obligation>): ViewPart {
  const { memory, remember } = view;
  const { reported, source } = given.fields;
  const mayQuote = given.withdrawn === null && (source.kind === "court" || source.kind === "recommendation");
  const asked = besideOf(view, STATUSES);
  // Beside the duty they are asked for only while it has an answer; once the last is taken back, for the row that stays.
  const statuses: Reading<StatusesRead> | undefined =
    asked === undefined
      ? atTimes(view.readings.statuses)
      : asked.is !== "read"
        ? asked
        : "statuses" in asked.value
          ? { ...asked, value: asked.value.statuses }
          : undefined;
  const wordsOf = (nth: number): Reading<Words> | undefined => {
    const words = besideOf(view, answerKey(nth));
    return words?.is !== "read" ? words : "words" in words.value ? { ...words, value: words.value.words } : undefined;
  };
  const isHeld = given.withdrawn === null;
  // By what each says and where, and not by its place, so that what is typed for one never stands beside another; and
  // written so that the status's own code is nowhere on the page.
  const keyOf = ({ whole, number }: Quoted): string => `reported ${number} ${btoa(encodeURIComponent(whole))}`;
  const quoted = reported.map((one, nth): Quoted => {
    const [whole, alike] = [wholeOf(one), reported.slice(0, nth).filter((other) => isSameQuote(one, other)).length];
    return { status: one.status, whole, number: (memory.numbers[whole] ?? 0) + alike };
  });
  const gone = isHeld ? memory.takenBack : null;
  if (reported.length === 0 && !mayQuote && gone === null) return null;
  return section(
    "screen.subject.reported",
    together(
      reported.length === 0 ? note("screen.due-date.reported-none") : null,
      reported.length === 0 && gone === null
        ? null
        : layout(
            "sheet",
            ...reported.map((one, nth) => {
              const asRow = quoted[nth] as Quoted;
              return row({
                key: keyOf(asRow),
                mark: withIcon("document"),
                words: strong(statusSaid(one.status, statuses)),
                beneath: passageNamed(names, one.cites),
                says: together(
                  wordsSaid(one.cites, wordsOf(nth)),
                  isHeld ? layout("acts", takingBack(view, given, one, asRow)) : null,
                ),
              });
            }),
            gone === null
              ? null
              : row({
                  key: keyOf(gone),
                  mark: withIcon("document"),
                  words: statusSaid(gone.status, statuses),
                  beneath: said("screen.due-date.taken-back"),
                  // canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
                  says: layout("acts", takingBack(view, given, null, gone)),
                }),
          ),
      isHeld && reported.length > 0 ? note("screen.due-date.take-back-says") : null,
      !mayQuote
        ? null
        : layout(
            "acts",
            press({
              key: "open-quoting",
              label: memory.isQuoting ? "screen.timeline.close-form" : "screen.due-date.quote",
              means: memory.isQuoting ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
              does: () => remember({ ...ALL_SHUT, isQuoting: !memory.isQuoting }),
            }),
          ),
      mayQuote && memory.isQuoting ? aQuote(view, given) : null,
    ),
    { means: "screen.due-date.reported-means" },
  );
}
/** A value in full, however its fields are ordered. */
const wholeOf = (value: unknown): string =>
  JSON.stringify(value, (_, at: unknown) =>
    typeof at === "object" && at !== null && !Array.isArray(at) ? Object.fromEntries(Object.entries(at).sort()) : at,
  );
const isSameQuote = (one: ReportedStatus, other: ReportedStatus): boolean => wholeOf(one) === wholeOf(other);
/** The answers quoted without one of them, or that it isn't among them any longer. Of two alike, one goes. */
function without(reported: readonly ReportedStatus[], one: ReportedStatus | null): readonly ReportedStatus[] | Missing {
  const at = one === null ? -1 : reported.findIndex((other) => isSameQuote(one, other));
  return at === -1 ? { missing: "screen.due-date.take-back-gone" } : reported.toSpliced(at, 1);
}
/** Taking back the quotation of an answer, by a revision that leaves it out; the earlier version keeps it. One that was
 *  taken back already is `null`. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
const takingBack = (
  { memory, remember, now }: DueView,
  { id: obligation, fields }: Obligation,
  one: ReportedStatus | null,
  taken: Quoted,
): View =>
  act(OPS.reviseObligation, {
    key: "take-back",
    label: "screen.due-date.take-back",
    tone: "quiet",
    args: ({ reason }) => {
      const left = without(fields.reported, one);
      return "missing" in left ? left : { obligation, changes: { reported: left }, reason };
    },
    // The act takes the whole list, so one that another member quoted since the page was read is kept.
    first: async (args, _, send) => {
      const held = await send(OPS.readObligation, { obligation, at: utcDay(now()) });
      const left = without(held.fields.reported, one);
      return "missing" in left ? left : { ...args, changes: { reported: left } };
    },
    then: () => remember({ takenBack: taken, numbers: { ...memory.numbers, [taken.whole]: taken.number + 1 } }),
  });
/** Quoting an answer of an office to a duty that is held already, beside those quoted before. */
function aQuote(view: DueView, { id: obligation, fields }: Obligation): View {
  const { memory, remember, readings, now } = view;
  const statuses = atTimes(readings.statuses);
  return form(
    quoting(view, { statuses, found: atTimes(readings.reported), memory, change: remember }),
    layout(
      "acts",
      act(OPS.reviseObligation, {
        key: "quote",
        label: "screen.due-date.do-quote",
        tone: "primary",
        args: ({ reason }) => {
          const more = quotedOf(memory, statuses);
          if ("missing" in more) return more;
          if (more.length === 0) return { missing: "screen.due-date.quote-needed" };
          return { obligation, changes: { reported: [...fields.reported, ...more] }, reason };
        },
        // The act takes the whole list, so one that another member quoted since the page was read is kept.
        first: async (args, _, send) => {
          const more = quotedOf(memory, statuses);
          if ("missing" in more) return more;
          const held = await send(OPS.readObligation, { obligation, at: utcDay(now()) });
          return { ...args, changes: { reported: [...held.fields.reported, ...more] } };
        },
        then: () => remember({ ...NONE_QUOTED, isQuoting: false }),
      }),
    ),
  );
}

// ---- working one out ----

const SETS = {
  rule: ["screen.due-date.by-rule", "screen.due-date.by-rule-means"],
  law: ["screen.due-date.by-law", "screen.due-date.by-law-means"],
  body: ["screen.due-date.by-commitment", "screen.due-date.by-commitment-means"],
  report: ["screen.due-date.by-report", "screen.due-date.by-report-means"],
  contract: ["screen.due-date.by-contract", "screen.due-date.by-contract-means"],
  dependency: ["screen.due-date.by-dependency", "screen.due-date.by-dependency-means"],
  window: ["screen.due-date.by-window", "screen.due-date.by-window-means"],
} as const satisfies Readonly<Record<Sets, readonly [Phrase, Phrase]>>;

/** What is asked of a day that a document states, as whose it is. */
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
// canon:fgdedr — Only a rule may be called a deadline the law sets
function statedAsk(by: Stated, on: string, cites: CitedPassage): DueAsk {
  if (by === "law") return { basis: "rule", statedBy: by, anchor: { at: on }, cites };
  if (by === "body") return { basis: "commitment", date: on, cites };
  return { basis: "commitment", statedBy: by, date: on, cites };
}
const isStated = (sets: Sets): sets is Stated =>
  sets === "law" || sets === "body" || sets === "report" || sets === "contract";

// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
// canon:f1g411 — Every due date carries its basis kind from the start
function working(view: DueView, event: string | null): View {
  const { memory, remember, readings } = view;
  const { sets } = memory;
  const dated = event === null;
  const asked = (given: { readonly typed: (name: string) => string }): DueAsk | Missing => {
    const typed = (name: string): string => given.typed(`due-${name}`).trim();
    const on = typed(`day-${sets}`);
    if (sets === "") return { missing: "screen.due-date.basis-needed" };
    if (sets === "rule") {
      const { rule } = memory;
      if (rule === null) return { missing: "screen.due-date.rule-needed" };
      if (dated && on === "") return { missing: "screen.due-date.day-needed" };
      return {
        basis: sets,
        rule,
        anchor: dated ? { at: on } : { event: event as Event["id"] },
        office: null,
      };
    }
    if (sets === "dependency") {
      const [lead, why] = [Number(typed("lead")), typed("why")];
      if (event === null) return { missing: "screen.due-date.event-needed" };
      if (!Number.isInteger(lead) || lead < 0 || typed("lead") === "")
        return { missing: "screen.due-date.lead-needed" };
      if (why === "") return { missing: "screen.due-date.why-needed" };
      return { basis: sets, precedes: event as Event["id"], lead, why };
    }
    if (on === "") return { missing: "screen.due-date.day-needed" };
    if (sets === "window") return { basis: sets, date: on };
    const source = memory.source.chosen;
    return source === null ? { missing: "screen.subject.source-needed" } : statedAsk(sets, on, source.passage);
  };
  const rules = atTimes(readings.rules);
  // A day by whose it is, so that one given as a law's never stands as a contract's.
  const stated = (by: Stated): readonly ViewPart[] => [
    field({ name: `due-day-${by}`, label: "screen.due-date.stated-day", takes: "day" }),
    chooseSource({
      key: "source",
      label: "screen.subject.source",
      stands: memory.source,
      change: (source) => remember({ source, asked: null, cited: null, missing: null }),
      found: atTimes(readings.source),
    }),
  ];
  const fields: Readonly<Record<Sets, readonly ViewPart[]>> = {
    rule: [
      chooseRule(view, rules, memory.rule, (rule) => remember({ rule, asked: null, missing: null })),
      !hasRules(rules)
        ? null
        : dated
          ? field({
              name: "due-day-rule",
              label: "screen.due-date.from-day",
              help: "screen.due-date.from-day-help",
              takes: "day",
            })
          : note("screen.due-date.from-event"),
    ],
    law: stated("law"),
    body: stated("body"),
    report: stated("report"),
    contract: stated("contract"),
    dependency:
      event === null
        ? [note("screen.due-date.event-needed")]
        : [
            field({ name: "due-lead", label: "screen.due-date.lead", takes: "number" }),
            field({ name: "due-why", label: "screen.due-date.why", takes: "lines", ownWords: true }),
          ],
    window: [field({ name: "due-day-window", label: "screen.due-date.own-day", takes: "day" })],
  };
  const worked = atTimes(readings.worked);
  return section(
    "screen.due-date.work-out",
    together(
      form(
        field({
          name: "due-sets",
          label: "screen.due-date.what-sets-it",
          takes: {
            one: Object.entries(SETS).map(([value, [words, means]]): Choice => ({ value, words: said(words), means })),
          },
          atOnce: {
            stands: sets,
            choose: (value) =>
              remember({ sets: value as Sets, asked: null, cited: null, missing: null, source: NOWHERE }),
          },
        }),
        ...(sets === "" ? [] : fields[sets]),
        sets === "" || (sets === "rule" && !hasRules(rules))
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
                  remember({
                    asked: "missing" in ask ? null : ask,
                    missing: "missing" in ask ? ask.missing : null,
                    cited: isStated(sets) ? memory.source.chosen : null,
                  });
                },
              }),
            ),
        memory.missing === null ? null : note(memory.missing),
      ),
      worked === undefined
        ? null
        : state(worked, (told) =>
            together(
              strong("due" in told ? together(said("screen.due-date.due"), gapless, dueInLine(told)) : basisSaid(told)),
              workedOut(told, {
                cited:
                  memory.cited === null
                    ? null
                    : inLine(
                        documentName(memory.cited.document),
                        memory.cited.passage.extent.kind === "document" ? null : placeSaid(memory.cited.passage.extent),
                      ),
              }),
              removedSaid(told.removed, view.liking.language),
              memory.cited === null ? null : note("screen.due-date.not-checked"),
              note("screen.due-date.nothing-kept"),
            ),
          ),
    ),
  );
}

const FACTS = 50;

// canon:43wr4h — How this date was worked out
export const dueDate: Screen<Reads, Memory> = {
  id: "due-date",
  at: AT.dueDate,
  frame: "working",
  title: "screen.due-date.title",
  place: "queue",
  opens: ["obligation"],
  memory: {
    ...NONE_QUOTED,
    isQuoting: false,
    takenBack: null,
    numbers: {},
    ...NO_LIMITS,
    ...NO_MEETING,
    ...NO_TABLING,
    tabled: 0,
    metMade: 0,
    again: 0,
    limitMade: 0,
    sets: "",
    rule: null,
    asked: null,
    cited: null,
    missing: null,
    source: NOWHERE,
  },
  asks: ({ subject, within }, memory, _me, _beside, now) => {
    const { sets, asked, source, isQuoting, reported, takenBack } = memory;
    const happened = askMeeting(memory, now);
    return {
      ...(subject !== null && !isEvent(subject) && askedAnew(memory.again, () => ofDutyAsked(subject, within, now))),
      ...(happened !== null && { happened }),
      ...(subject !== null && isEvent(subject) && { event: look(OPS.readEvent, { event: subject }) }),
      ...(sets === "rule" && { rules: askRules() }),
      ...((sets === "rule" || isQuoting) && { places: askPlaces() }),
      ...((isQuoting || takenBack !== null) && { statuses: askStatuses() }),
      ...(isQuoting &&
        reported.words !== "" &&
        reported.chosen === null && { reported: lookForSource(reported.words) }),
      ...(asked !== null && { worked: look(OPS.proposeDeadline, { ask: asked }) }),
      ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
      ...askLimits(memory),
      ...(memory.isTabling && { projects: look(OPS.ownProjects, {}) }),
      facts: look(OPS.factsDue, { after: null, limit: FACTS }),
    };
  },
  draw: (given) => {
    const view = latest(given);
    const { readings, address } = view;
    const { subject, within } = address;
    const duty = atTimes(readings.duty);
    const event = atTimes(readings.event);
    const held = duty?.is === "read" ? duty.value : null;
    const isPower = held?.given.fields.modality === "power";
    const times = subject === null || isEvent(subject) ? undefined : timesOf(view);
    const one = times?.is === "read" ? times.value.all.find(({ key }) => key === within) : undefined;
    const under =
      held !== null
        ? inLine(called(held.given.fields.performance.act), entityNamed(held.names, held.given.fields.obligor))
        : event?.is === "read"
          ? inLine(said(codeWord("time", event.value.kind)), whenIt(event.value))
          : null;
    return together(
      heading(
        "screen.due-date.purpose",
        one !== undefined && "due" in one.due
          ? {
              thing: together(
                said(isOfProhibition(held?.given ?? null, [one]) ? "screen.due-date.its-day" : "screen.due-date.due"),
                gapless,
                dueInLine(one.due),
              ),
              card: [],
            }
          : "screen.due-date.title",
        under,
      ),
      held !== null && held.given.withdrawn !== null && !isPower ? withdrawnSaid(held.given.withdrawn) : null,
      event !== undefined
        ? state(event, ({ id, removed }) => together(removedSaid(removed, view.liking.language), working(view, id)))
        : subject === null
          ? working(view, null)
          : together(
              held === null || isPower
                ? null
                : limitsOn(
                    // One form stands open at a time, so opening this one closes the other.
                    {
                      ...view,
                      remember: (some) =>
                        view.remember({ ...NONE_QUOTED, isQuoting: false, ...NO_MEETING, ...NO_TABLING, ...some }),
                    },
                    held.given,
                    (limit) => limitOf(view, limit),
                  ),
              // Nothing falls due under a power, so its page has the rest.
              isPower
                ? together(
                    note("screen.due-date.power"),
                    layout("links", link(powerAt(subject), withIcon("standard", said("screen.due-date.to-power")))),
                  )
                : together(
                    standsBy(),
                    ofDuty(view, subject, within),
                    held === null || within !== null
                      ? null
                      : tablingActs(view, held.given, (isTabling) =>
                          view.remember({ ...ALL_SHUT, isTabling, tabled: view.memory.tabled + 1 }),
                        ),
                  ),
              held !== null
                ? isPower
                  ? null
                  : together(reportedOf(view, held), withdrawing(view, held.given, within !== null))
                : within === null && times?.is === "read"
                  ? state(duty ?? { is: "waiting" }, () => null)
                  : null,
            ),
      toConfirm(readings.facts),
    );
  },
};
