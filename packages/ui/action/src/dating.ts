// The dates an action is due with: what the rules of the team's places would give, each a proposal until a member states
// it; and a day a member gives by hand, with where it comes from.

import { codeWord } from "@civicsmith/edge-words";
import type { LawShown } from "@civicsmith/slice-action";
import type { ClockProposed, ClockShown } from "@civicsmith/slice-action-dates";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  paragraph,
  press,
  type Reading,
  row,
  said,
  state,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { choosingPassage, chosenShown, type Looking, type Passage, placeSaid } from "./choosing.ts";
import { type DueTold, dateShown, dueInLine, startWanted, workedOut } from "./due.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  courtBefore,
  type InLanguage,
  joined,
  small,
  space,
  wentFrom,
  whenDay,
  worded,
  wordsOf,
  type Zone,
} from "./parts.ts";
import { clockSaid } from "./shown.ts";

type Basis = Taken<"stateClock">["states"]["basis"];
type Court = Reading<Answer<"courtNotice">>;

/** The date a proposal comes to if its rule is for the office, whether or not that can be told. */
const toldOf = ({ due }: ClockProposed): DueTold => ("ifTheirs" in due ? due.ifTheirs : due) as DueTold;
/** What a proposed date is still to be counted from, or `null` where it is counted. */
export const wantedBy = (one: ClockProposed): string | null => startWanted(toldOf(one));

/** A date that a rule would give: what is due, by whom, when, and how that was counted. Where it can't be told that the
 *  rule is for this office it says so, with what the date is if it is; and where something went of what it is counted from,
 *  that. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
export function proposedSaid(view: InLanguage, one: ClockProposed): View {
  const name = one.proposed;
  const told = toldOf(one);
  const { says, owedBy } = one.states;
  const isTheirs = !("ifTheirs" in one.due);
  return layout(
    "stack",
    paragraph(called(says), called(": "), dueInLine(told)),
    small(said("screen.action.due-from"), space, said(codeWord("action-dates", owedBy))),
    "ifTheirs" in one.due
      ? small(undetermined(said(codeWord("action", one.due.code))), space, said("screen.action.if-theirs"))
      : null,
    wentFrom(view, one.removed),
    startWanted(told) === null || !isTheirs ? fold(`${name}-how`, "screen.due-date.how", workedOut(name, told)) : null,
  );
}

/** The laws of the action to choose among. A date of a rule belongs to one of them and is set by the rule, so there it is
 *  asked in other words than where the law itself states the day. */
const lawsToChoose = (name: string, laws: readonly LawShown[], label: Phrase, help?: Phrase): View =>
  field({
    name,
    label,
    ...(help !== undefined && { help }),
    takes: { one: laws.map(({ law, citation }) => ({ value: String(law), words: wordsOf(citation) })) },
    choices: "menu",
  });

/** The dates proposed for an action that stands, each with the act that states it. One whose start nobody recorded asks
 *  for the day first. On a records request each names the law it cites. */
export function proposals(given: {
  readonly action: string;
  readonly dates: readonly ClockProposed[];
  readonly laws: readonly LawShown[];
  readonly needsLaw: boolean;
  /** What the letter that a date is counted from is called, where the screen has the letters. */
  readonly letter?: (entry: string) => View | null;
  readonly court: Court;
  readonly zone: Zone;
  readonly liking: InLanguage["liking"];
}): View | null {
  const { action, dates, laws, needsLaw, zone } = given;
  const before = courtBefore(given.court, OPS.stateClock.name);
  if (dates.length === 0) return null;
  return layout(
    "stack",
    before.note,
    layout(
      "sheet",
      ...dates.map((one) => {
        const [dayIn, lawIn] = [`start-${one.proposed}`, `law-${one.proposed}`];
        const wanted = wantedBy(one);
        return row({
          key: one.proposed,
          words: proposedSaid(given, one),
          beneath: one.entry === null ? null : (given.letter?.(String(one.entry)) ?? null),
          says:
            needsLaw && laws.length === 0
              ? small(said("screen.action.law-first"))
              : form(
                  wanted === null
                    ? null
                    : field({
                        name: dayIn,
                        label: "screen.action.start-day",
                        help: "screen.action.start-day-help",
                        takes: "day",
                      }),
                  laws.length === 0 ? null : lawsToChoose(lawIn, laws, "screen.action.law-belongs"),
                  act(OPS.stateClock, {
                    key: one.proposed,
                    label: "screen.action.state-proposed",
                    args: ({ typed, chosen }) => {
                      const law = chosen(lawIn);
                      const at = typed(dayIn);
                      if (wanted !== null && at === "") return { missing: "screen.due-date.day-needed" };
                      if (needsLaw && law === null) return { missing: "screen.action.law-belongs-needed" };
                      const starts = wanted === null ? null : whenDay(zone, at);
                      if (starts !== null && "missing" in starts) return starts;
                      const basis = starts === null ? one.states.basis : { ...one.states.basis, anchor: starts };
                      return {
                        action,
                        entry: one.entry,
                        states: {
                          says: worded(one.states.says),
                          basis: basis as Basis,
                          owedBy: one.states.owedBy,
                          law,
                          proposed: one.proposed,
                        },
                      };
                    },
                    ...before.after,
                  }),
                ),
        });
      }),
    ),
  );
}

// ---- a day given by hand ----

/** Where a day that a member gives comes from. Every one but the team's own is stated by a passage that the record holds. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
const BASES = ["window", "commitment", "report", "contract", "law", "dependency", "them"] as const;
type ByHand = (typeof BASES)[number];
const isBasis = (given: string): given is ByHand => (BASES as readonly string[]).includes(given);
/** Those that a passage of a document states. */
const isStated = (from: ByHand | null): boolean =>
  from !== null && from !== "window" && from !== "dependency" && from !== "them";
const WORDS = {
  window: ["screen.due-date.by-window", "screen.due-date.by-window-means"],
  commitment: ["screen.due-date.by-commitment", "screen.due-date.by-commitment-means"],
  report: ["screen.due-date.by-report", "screen.due-date.by-report-means"],
  contract: ["screen.due-date.by-contract", "screen.due-date.by-contract-means"],
  law: ["screen.due-date.by-law", "screen.due-date.by-law-means"],
  dependency: ["screen.due-date.by-dependency", "screen.due-date.by-dependency-means"],
  them: ["screen.action.by-them", "screen.action.by-them-means"],
} as const satisfies Readonly<Record<ByHand, readonly Phrase[]>>;

type Event = Answer<"eventsFor">["items"][number];
/** An event in a line: its kind and its day, since it has no name in the record. */
const eventSaid = ({ kind, when, putOff }: Event): View =>
  joined([
    said(codeWord("time", kind)),
    putOff
      ? undetermined(said("screen.person.event-put-off"))
      : when === null
        ? undetermined(said("screen.person.event-undated"))
        : dateShown(when.precision === "edtf" ? when.value : when.value.slice(0, 10)),
  ]);
/** The events that a date may have to come before: those of whoever the action speaks to. */
export type Events = {
  readonly found: Reading<Answer<"eventsFor">>;
  readonly ask: () => void;
  readonly isAsked: boolean;
};

/** The basis as its fields give it, or what is missing of it. */
function basisGiven(
  { zone, cites }: { readonly zone: Zone; readonly cites: Passage | null },
  from: ByHand,
  { typed, chosen }: Given,
): { readonly basis: Basis } | Missing {
  if (from === "dependency") {
    const [event, lead, why] = [chosen("date-event"), typed("date-lead").trim(), typed("date-why").trim()];
    if (event === null) return { missing: "screen.action.event-needed" };
    if (!/^\d{1,4}$/.test(lead)) return { missing: "screen.due-date.lead-needed" };
    if (why === "") return { missing: "screen.due-date.why-needed" };
    return { basis: { basis: from, precedes: event, lead: Number(lead), why } as unknown as Basis };
  }
  if (isStated(from) && cites === null) return { missing: "screen.action.cites-needed" };
  const day = typed("date-day");
  if (day === "") return { missing: "screen.due-date.day-needed" };
  const when = whenDay(zone, day);
  if ("missing" in when) return when;
  const date = when.at;
  if (from === "window") return { basis: { basis: "window", date } as unknown as Basis };
  if (from === "them") {
    const by = chosen("date-said");
    return by === null
      ? { missing: "screen.action.reply-needed" }
      : { basis: { basis: "other_side", date, said: by } as unknown as Basis };
  }
  const passage = { document: cites?.id, extent: cites?.place };
  return {
    basis: (from === "commitment"
      ? { basis: "commitment", date, cites: passage }
      : from === "law"
        ? { basis: "rule", statedBy: "law", anchor: { at: date }, cites: passage }
        : { basis: "commitment", statedBy: from, date, cites: passage }) as unknown as Basis,
  };
}

/** What went of any of them, or of what else went, is said once beneath the choice, which has no room for it. */
const eventsToChoose = (view: InLanguage, found: Events["found"]): View =>
  state(found, ({ items, next, removed }) =>
    together(
      items.length === 0
        ? small(said("screen.action.events-none"))
        : field({
            name: "date-event",
            label: "screen.action.which-event",
            takes: { one: items.map((one) => ({ value: String(one.id), words: eventSaid(one) })) },
            choices: "menu",
          }),
      next === null ? null : small(said("screen.project.choices-part")),
      wentFrom(view, [...removed, ...items.flatMap((one) => one.removed)]),
    ),
  );

/** Stating a date by hand: what is due, whose it is, the day, and where that comes from. */
export function statingDate(given: {
  readonly action: string;
  readonly laws: readonly LawShown[];
  readonly court: Court;
  readonly zone: Zone;
  readonly liking: InLanguage["liking"];
  /** The replies that may state a day themselves, and the events a date may have to come before, where the screen has
   *  them. */
  readonly replies?: readonly { readonly value: string; readonly words: View }[];
  readonly events?: Events;
  readonly basis: string;
  readonly cites: Passage | null;
  readonly looking: Looking;
  readonly found: Reading<Answer<"search">> | undefined;
  readonly remember: (some: {
    readonly basis?: string;
    readonly cites?: Passage | null;
    readonly looking?: Looking;
  }) => void;
}): View {
  const { action, laws, basis, cites, remember, replies = [], events } = given;
  const before = courtBefore(given.court, OPS.stateClock.name);
  const from = isBasis(basis) ? basis : null;
  const isCited = isStated(from);
  const bases = BASES.filter((one) => (one !== "them" || replies.length > 0) && (one !== "dependency" || events));
  return fold(
    "own-date",
    "screen.action.own-date",
    layout(
      "stack",
      small(said("screen.action.own-date-says")),
      field({
        name: "date-from",
        label: "screen.due-date.what-sets-it",
        takes: {
          one: bases.map((value) => ({ value, words: said(WORDS[value][0]), means: WORDS[value][1] })),
        },
        atOnce: { stands: basis, choose: (value) => remember({ basis: value }) },
      }),
      !isCited
        ? null
        : cites !== null
          ? chosenShown(
              "cites",
              "screen.action.cites",
              cites.name === "" ? said("screen.intake.no-name") : called(cites.name),
              placeSaid(cites.place),
              () => remember({ cites: null }),
            )
          : choosingPassage({
              name: "cites",
              label: "screen.action.cites",
              help: "screen.action.cites-help",
              looking: given.looking,
              look: (looking) => remember({ looking }),
              found: given.found,
              choose: (passage) => remember({ cites: passage, looking: null }),
            }),
      from !== "dependency" || events === undefined || events.isAsked
        ? null
        : layout(
            "acts",
            press({
              key: "events",
              label: "screen.action.events-show",
              means: "screen.action.events-show-means",
              does: events.ask,
            }),
          ),
      form(
        field({ name: "date-says", label: "screen.action.what-is-due", takes: "line", most: 500, ownWords: true }),
        from !== "dependency"
          ? field({ name: "date-day", label: "screen.due-date.stated-day", takes: "day" })
          : together(
              events?.isAsked !== true ? null : eventsToChoose(given, events.found),
              field({ name: "date-lead", label: "screen.due-date.lead", takes: "number" }),
              field({ name: "date-why", label: "screen.due-date.why", takes: "lines", most: 2_000, ownWords: true }),
            ),
        from !== "them"
          ? null
          : field({ name: "date-said", label: "screen.action.which-reply", takes: { one: replies }, choices: "menu" }),
        field({
          name: "date-owed",
          label: "screen.action.whose-date",
          takes: {
            one: (["them", "us", "undetermined"] as const).map((value) => ({
              value,
              words: said(codeWord("action-dates", value)),
            })),
          },
          choices: "plain",
        }),
        from !== "law"
          ? null
          : laws.length === 0
            ? small(said("screen.action.law-first"))
            : lawsToChoose("date-law", laws, "screen.action.which-law", "screen.action.which-law-help"),
        before.note,
        act(OPS.stateClock, {
          key: "own",
          label: "screen.action.state-date",
          args: (all) => {
            const { typed, chosen } = all;
            const [says, owedBy] = [typed("date-says").trim(), chosen("date-owed")];
            if (from === null) return { missing: "screen.due-date.basis-needed" };
            if (says === "") return { missing: "screen.action.what-is-due-needed" };
            const why = basisGiven(given, from, all);
            if ("missing" in why) return why;
            if (owedBy !== "them" && owedBy !== "us" && owedBy !== "undetermined")
              return { missing: "screen.action.whose-date-needed" };
            const law = from === "law" ? chosen("date-law") : null;
            if (from === "law" && law === null) return { missing: "screen.action.law-needed" };
            return {
              action,
              entry: null,
              states: { says: worded(says), basis: why.basis, owedBy, law, proposed: null },
            };
          },
          ...before.after,
          then: () => remember({ basis: "", cites: null }),
        }),
      ),
    ),
  );
}

/** The dates that stand on an action, each as a sentence with how it was worked out. */
export const datesStanding = (view: InLanguage, clocks: readonly ClockShown[]): View =>
  layout(
    "sheet",
    ...clocks.map((clock) =>
      row({
        key: String(clock.clock),
        words: clockSaid(view, clock),
        beneath:
          clock.due === null
            ? null
            : fold(
                `${clock.clock}-how`,
                "screen.due-date.how",
                workedOut(String(clock.clock), clock.due as DueTold, { isUnfound: clock.isDueUnfound === true }),
              ),
      }),
    ),
  );
