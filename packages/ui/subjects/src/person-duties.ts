// What an office or a body is asked to do, on its own page: each duty with the rule that asks it and the way to the times
// it falls due; and entering one, from what a rule says alone. Nobody is asked whether it was done or followed.

import { codeWord } from "@civicsmith/edge-words";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { DueBasis } from "@civicsmith/substrate-obligations";
import type { EventKind } from "@civicsmith/substrate-time";
import {
  type Ask,
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  layout,
  link,
  look,
  type Missing,
  type Phrase,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import type { Law } from "./choosing.ts";
import { chooseRule } from "./due-rules.ts";
import { displacedBy } from "./due-working.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  bundled,
  dueDateOf,
  gapless,
  inLine,
  menuAtOnce,
  note,
  pager,
  type Turned,
  utcDay,
  wentIn,
} from "./parts.ts";
import { type DutyDraft, type More, type Part, turning } from "./person-page.ts";
import { byRule, inForceSaid } from "./person-rule.ts";
import { sourceIn } from "./person-stating.ts";
import { citations, LAWS, normIn, otherRule, provision } from "./standard-page.ts";
import { KINDS as EVENT_KINDS } from "./timeline-forms.ts";

const DUTIES = 25;

export const askDuties = (entity: string, turned: Turned, now: () => number): Ask<NonNullable<More["duties"]>> =>
  bundled(
    look(OPS.obligationsOf, {
      ...{ entity, as: "obligor", modalities: ["duty", "prohibition"], at: utcDay(now()), withdrawn: false },
      ...{ after: after(turned), limit: DUTIES },
    }),
    ({ items }): Readonly<Record<string, Ask<unknown>>> =>
      citations(
        items.flatMap(({ fields: { source }, inForce }) => [
          ...("norm" in source ? [source.norm] : []),
          ...displacedBy(inForce),
        ]),
      ),
  );

// canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
export function dutiesOn(part: Part): ViewPart {
  const { more, view } = part;
  const { duties } = more;
  if (duties === undefined) return null;
  const { memory, liking } = view;
  return section(
    "screen.person.duties",
    together(
      wentIn(duties, ({ given }) => given.removed, liking.language),
      state(duties, (read) => {
        const { items, next } = read.given;
        return together(
          items.length === 0 && memory.turned.duties.length === 0
            ? note("screen.person.duties-none")
            : layout(
                "sheet",
                ...items.map(({ id, fields: { modality, performance, source }, inForce }) =>
                  row({
                    key: id,
                    mark: withIcon("todo"),
                    words: strong(link(dueDateOf(id), called(performance.act))),
                    beneath: [
                      // What is forbidden would else read as what has to be done.
                      modality === "prohibition" ? said(codeWord("obligations", modality)) : null,
                      // canon:0r5d1h — An obligation from practice or a dependency is always labeled as such
                      "norm" in source
                        ? inLine(normIn({ is: "read", value: read }, source.norm), provision(source.path))
                        : said(codeWord("obligations", source.kind)),
                      inForceSaid(inForce, (norm) => otherRule({ is: "read", value: read }, norm)),
                    ],
                  }),
                ),
              ),
          pager("duties", memory.turned.duties, next, turning(view, "duties")),
        );
      }),
      fold("enter-duty", "screen.person.enter-duty", entering(part)),
    ),
    { means: "screen.person.duties-means" },
  );
}

const DUE = {
  same: ["screen.person.duty-same", "screen.person.duty-same-means"],
  days: ["screen.person.duty-days", "screen.person.duty-days-means"],
  open: ["screen.person.duty-open", "screen.person.duty-open-means"],
  rule: ["screen.person.duty-by-rule", "screen.person.duty-by-rule-means"],
} as const satisfies Readonly<Record<Exclude<DutyDraft["due"], "">, readonly [Phrase, Phrase]>>;
/** What it means that the days on which the office is closed aren't known. */
const CLOSED = { days: "screen.person.duty-days-closed", open: "screen.person.duty-open-closed" } as const;
const MANY = "duty-many";
/** The most days that `DueBasis` takes. */
const MOST = 3650;

/** When it is due, as the rule says itself: the law's or an order's where the rule is one, else the body's own word, as a
 *  policy or a public commitment is. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
function dueBy(kind: Law["kind"], cites: CitedPassage, after: Extract<DueBasis, { after: unknown }>["after"] | null) {
  const when = after === null ? { date: null, cites } : { after, cites };
  return kind === "court" || kind === "agency" || LAWS.includes(kind)
    ? { basis: "rule", statedBy: "law", norm: null, ...when }
    : { basis: "commitment", ...when };
}

/** Entering a duty: by which rule, in which words of it, what has to be done, each time what happens, and by when. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function entering({ entity, more, view }: Part): View {
  const { memory, remember, readings, liking, go } = view;
  const { duty } = memory;
  const change = (some: Partial<DutyDraft>): void => remember({ duty: { ...duty, ...some } });
  const asked = byRule({
    key: "duty",
    stands: duty.law,
    change: (law) => change({ law }),
    found: atTimes(readings.dutyLaw),
    whole: atTimes(readings.dutyRule),
    words: {
      rule: "screen.person.duty-rule",
      part: "screen.person.duty-part",
      partHelp: "screen.person.duty-part-help",
      clause: "screen.person.duty-clause",
      clauseNeeded: "screen.person.duty-clause-needed",
      what: "screen.person.duty-what",
      whatHelp: "screen.person.duty-what-help",
      whatNeeded: "screen.person.duty-what-needed",
    },
  });
  const isCounted = duty.due === "days" || duty.due === "open";
  // A day of a standard is neither the law's nor the body's own word, and nothing tells it as the standard's.
  const isNobodys = duty.law.chosen?.kind === "standard" && duty.due !== "" && duty.due !== "rule";
  const due = (typed: (name: string) => string): object | Missing => {
    if (duty.due === "") return { missing: "screen.person.duty-due-needed" };
    if (duty.due === "rule")
      return duty.rule === null
        ? { missing: "screen.due-date.rule-needed" }
        : { basis: "rule", rule: duty.rule, office: null };
    if (isNobodys) return { missing: "screen.person.duty-standard" };
    const [many, source] = [typed(MANY).trim(), memory.source.duty.chosen];
    const days = /^\d+$/.test(many) ? Number(many) : 0;
    if (isCounted && (days < 1 || days > MOST)) return { missing: "screen.person.duty-many-needed" };
    if (source === null) return { missing: "screen.subject.source-needed" };
    if (duty.law.chosen === null) return { missing: "screen.standard.law-needed" };
    const counted = isCounted ? ({ days, count: duty.due === "open" ? "business" : "calendar" } as const) : null;
    return dueBy(duty.law.chosen.kind, source.passage, counted);
  };
  return form(
    ...asked.fields,
    menuAtOnce(
      "duty-event",
      "screen.person.duty-event",
      Object.keys(EVENT_KINDS).map((value) => ({ value, words: said(codeWord("time", value as EventKind)) })),
      duty.event,
      (event) => change({ event }),
      "screen.person.duty-event-help",
    ),
    duty.event === ""
      ? null
      : layout(
          "note",
          together(said("screen.person.duty-each"), gapless, said(codeWord("time", duty.event as EventKind))),
        ),
    field({
      name: "duty-due",
      label: "screen.person.duty-due",
      help: "screen.person.duty-due-help",
      takes: {
        one: Object.entries(DUE).map(([value, [words, means]]): Choice => ({ value, words: said(words), means })),
      },
      atOnce: { stands: duty.due, choose: (value) => change({ due: value as DutyDraft["due"] }) },
    }),
    (duty.due === "days" || duty.due === "open") && !isNobodys
      ? field({ name: MANY, label: "screen.person.duty-many", help: CLOSED[duty.due], takes: "number" })
      : null,
    duty.due === ""
      ? null
      : duty.due === "rule"
        ? chooseRule(
            { readings: { ...(more.places !== undefined && { places: more.places }) }, liking },
            atTimes(readings.rules),
            duty.rule,
            (rule) => change({ rule }),
          )
        : isNobodys
          ? note("screen.person.duty-standard")
          : sourceIn(view, "duty", "screen.person.duty-source"),
    note("screen.person.duty-past"),
    note("screen.person.duty-limits"),
    layout(
      "acts",
      act(OPS.declareObligation, {
        key: "duty",
        label: "screen.person.enter-duty",
        tone: "primary",
        args: (given) => {
          const is = asked.taken(given);
          if ("missing" in is) return is;
          if (duty.event === "") return { missing: "screen.person.duty-event-needed" };
          const by = due(given.typed);
          if ("missing" in by) return by;
          return {
            clause: is.clause,
            fields: {
              modality: "duty",
              obligor: entity.id,
              obligee: null,
              actingFor: null,
              performance: { act: is.act, moneyFacts: [], reaches: [] },
              source: is.source,
              commitsTo: null,
              trigger: { kind: "event", eventKind: duty.event, entity: entity.id },
              due: by,
              exceptions: [],
              enforcer: null,
              observers: [],
              matter: null,
              reported: [],
              delegation: null,
              reviews: null,
              focus: null,
            },
          };
        },
        then: ({ written: { obligation } }) => go(dueDateOf(obligation)),
      }),
    ),
  );
}
