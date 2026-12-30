// What the parts of a power's page share: what it asks and remembers, and the forms by which a member says what a
// document tells of an act, that it tells none, and which acts used the power.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Table } from "@civicsmith/substrate-datasets";
import type { Page, Removed } from "@civicsmith/substrate-entities";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { Obligation, PowerUse } from "@civicsmith/substrate-obligations";
import type { ActPart, ActRead, Decided, SaidBy } from "@civicsmith/substrate-office-acts";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  act,
  field,
  form,
  type Given,
  layout,
  link,
  look,
  type Missing,
  type Reading,
  type ScreenView,
  said,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { TablesRead } from "./calculation-tables.ts";
import { chooseSource, type Looking, NOWHERE, type Source } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  type Bundle,
  documentSaid,
  menu,
  menuAtOnce,
  type Named,
  named,
  namedWith,
  note,
  type Turned,
  timelineOf,
  utcDay,
  zoneIn,
} from "./parts.ts";
import { documentsIn, partsOf } from "./power-said.ts";
import { askNorm } from "./standard-page.ts";
import { askHappened, chooseHappened, HAPPENED, restsOnDocuments } from "./timeline-page.ts";

/** The kinds of event that can use a power. */
const USES = ["discretion", "waiver", "assessment"] as const;

type ActsAnswer = { readonly acts: readonly (ActRead | { readonly unread: true } | null)[] };
export type PowerRead = Named<Obligation> & { readonly beside: readonly Reading<NormRead>[] };
export type UsesRead = Named<Page<PowerUse> & Removed> & { readonly beside: readonly Reading<Named<ActsAnswer>>[] };
export type Memory = {
  readonly turned: Turned;
  readonly turnedEvents: Turned;
  /** The one form that stands open: of which act, or the one that adds an act; empty for none. */
  readonly form: string;
  /** How many times a form was sent, so that its fields begin blank for the next. */
  readonly made: number;
  /** Whose power it is, once an act of theirs is looked for. */
  readonly office: string;
  readonly part: string;
  /** Whether the words that say when a waiver ends give a day. */
  readonly ends: string;
  readonly source: Looking<Source>;
  /** Of the table to be made: how those concerned are classed, empty where that isn't said; the table and the column
   *  that give the class; and the page of the tables turned to. */
  readonly classBy: string;
  readonly classColumn: string;
  readonly table: Table | null;
  readonly turnedTables: Turned;
};
export const BEGUN: Memory = {
  turned: [],
  turnedEvents: [],
  form: "",
  made: 0,
  office: "",
  part: "",
  ends: "",
  source: NOWHERE,
  classBy: "",
  classColumn: "",
  table: null,
  turnedTables: [],
};
export type Reads = {
  readonly power: PowerRead;
  readonly uses: UsesRead;
  /** What the office did that may have used it; the event a document is said to state nothing of; the team's zone. */
  readonly events?: Named<Page<Event>>;
  readonly behind?: Named<Event>;
  readonly source?: SearchAnswer;
  readonly zone?: string | null;
  /** What a table of these acts is made from: the office's powers, the member's projects, and the tables read in. */
  readonly powers?: Bundle<Page<Obligation> & Removed, Readonly<Record<string, unknown>>>;
  readonly projects?: readonly ProjectStanding[];
  readonly tables?: TablesRead;
};
export type PowerView = ScreenView<Reads, Memory>;

// ---- asking ----

/** The rule that a power rests on, where it is one held as such. */
export const ruleOf = ({ source }: Pick<Obligation["fields"], "source">): string | null =>
  "norm" in source ? source.norm : null;
export const askPower = (obligation: string, now: () => number): Ask<PowerRead> =>
  namedWith(
    look(OPS.readObligation, { obligation, at: utcDay(now()) }),
    ({ fields: { obligor, source } }) => ({
      entities: [obligor],
      documents: "cites" in source ? [source.cites].flat().map(({ document }) => document) : [],
    }),
    ({ fields }) => {
      const rule = ruleOf(fields);
      return rule === null ? [] : [askNorm(rule)];
    },
  );
/** The uses that stand linked. One that a member said is none is told apart, and nothing is asked of it. */
export const linkedIn = ({ items }: Page<PowerUse>): readonly PowerUse[] => items.filter(({ linked }) => linked);
export const askUses = (obligation: string, turned: Turned): Ask<UsesRead> =>
  namedWith(
    look(OPS.usesOfPower, { obligation, from: null, to: null, after: after(turned), limit: HAPPENED }),
    ({ items }) => ({ events: items.map(({ event }) => event) }),
    (page) =>
      linkedIn(page).length === 0
        ? []
        : [
            named(
              look(OPS.readOfficeActs, { acts: linkedIn(page).map(({ event }) => ({ power: obligation, event })) }),
              ({ acts }: ActsAnswer) => ({ documents: documentsIn(acts) }),
            ),
          ],
  );
export const askDone = (office: string, turned: Turned): Ask<Named<Page<Event>>> =>
  askHappened(office, { kinds: USES, from: null, to: null }, turned);
export const askBehind = (event: string): Ask<Named<Event>> =>
  named(look(OPS.readEvent, { event }), (is) => ({ documents: restsOnDocuments(is) }));

// ---- the forms of one act ----

type FormOf = "state" | "none";
export const formOf = (kind: FormOf, event: string): string => `${kind} ${event}`;
export const LINK = "link";
export const FREEZE = "freeze";
/** What is remembered once a form opens, closes or was sent. The form itself stays open after it was sent, with its act,
 *  or the receipt would go with it. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const cleared = ({ made }: Memory): Partial<Memory> => ({
  ...{ made: made + 1, part: "", ends: "", source: NOWHERE },
  ...{ classBy: "", classColumn: "", table: null, turnedTables: [] },
});

/** What an office can have decided, in the order it is asked and told in. */
export const DECIDED: readonly Decided[] = ["granted", "granted_in_part", "denied", "imposed", "not_imposed", "other"];
const SAID: readonly SaidBy[] = ["by_office", "reported"];
const partAsked = (view: PowerView, name: string, parts: readonly ActPart[]): View =>
  menuAtOnce(
    name,
    "screen.power.which-part",
    parts.map((value) => ({ value, words: said(codeWord("office-acts", value)) })),
    view.memory.part,
    (part) => view.remember({ part, ends: "" }),
  );

/** What is said of the part beside its words, from what the member chose; or what is missing. */
function partGiven(view: PowerView, { chosen, typed }: Given, at: (name: string) => string): object | Missing {
  const { part, ends } = view.memory;
  if (part === "") return { missing: "screen.power.part-needed" };
  if (part === "decision") {
    const decided = chosen(at("decided"));
    return decided ? { part, decided } : { missing: "screen.power.decided-needed" };
  }
  if (part !== "expiry") return { part };
  if (ends === "") return { missing: "screen.power.ends-needed" };
  if (ends === "none") return { part, on: null };
  if (typed(at("day")) === "") return { missing: "screen.power.day-needed" };
  // canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
  const place = zoneIn(atTimes(view.readings.zone));
  return "missing" in place ? place : { part, on: { value: typed(at("day")), precision: "day", zone: place.zone } };
}

/** Saying what a document tells of one part of an act: its own words, whose document it is, and of a decision which it is. */
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
// canon:g666ab — The machine never names an unstated reason
export function stating(view: PowerView, power: string, event: string, one: ActRead): View {
  const { memory, remember, readings } = view;
  const at = (name: string): string => `${name} ${event} ${memory.part} ${memory.made}`;
  const { part, ends } = memory;
  return form(
    partAsked(view, `part ${event} ${memory.made}`, partsOf(one)),
    part !== "decision"
      ? null
      : field({
          name: at("decided"),
          label: "screen.power.decided",
          help: "screen.power.decided-help",
          takes: { one: DECIDED.map((value) => ({ value, words: said(codeWord("office-acts", value)) })) },
          choices: "plain",
        }),
    part !== "expiry"
      ? null
      : together(
          field({
            name: at("ends"),
            label: "screen.power.ends",
            takes: {
              one: [
                { value: "day", words: said("screen.power.ends-day") },
                { value: "none", words: said("screen.power.ends-none") },
              ],
            },
            choices: "plain",
            atOnce: { stands: ends, choose: (value) => remember({ ends: value }) },
          }),
          ends === "day" ? field({ name: at("day"), label: "screen.power.day", takes: "day" }) : null,
        ),
    part === ""
      ? null
      : together(
          chooseSource({
            key: "source",
            label: "screen.power.where",
            stands: memory.source,
            change: (source) => remember({ source }),
            found: atTimes(readings.source),
          }),
          field({
            name: at("words"),
            label: "screen.power.words",
            help: "screen.power.words-help",
            takes: "lines",
            most: 4000,
          }),
          field({
            name: at("whose"),
            label: "screen.power.whose-document",
            takes: { one: SAID.map((value) => ({ value, words: said(WHOSE[value]) })) },
            choices: "plain",
          }),
        ),
    layout(
      "acts",
      act(OPS.stateOfAct, {
        key: "state",
        label: "screen.power.do-state",
        tone: "primary",
        args: (given) => {
          const says = partGiven(view, given, at);
          const [source, words, whose] = [
            memory.source.chosen,
            given.typed(at("words")).trim(),
            given.chosen(at("whose")),
          ];
          if ("missing" in says) return says as Missing;
          if (source === null) return { missing: "screen.subject.source-needed" };
          if (words === "") return { missing: "screen.power.words-needed" };
          if (!whose) return { missing: "screen.power.whose-needed" };
          return { act: { power, event }, says, said: whose, words, cites: source.passage };
        },
        then: () => remember(cleared(memory)),
      }),
    ),
  );
}
const WHOSE = {
  by_office: "screen.power.whose-office",
  reported: "screen.power.whose-other",
} as const satisfies Readonly<Record<SaidBy, WordKey>>;

/** Saying that a document was read and states none: only of one that is cited for the act, since no other is known to have
 *  to do with it. */
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
export function statingNone(view: PowerView, power: string, event: string, one: ActRead): View {
  const { memory, remember, readings } = view;
  const [part, document] = [`none-part ${event} ${memory.made}`, `none-document ${event} ${memory.made}`];
  return state(atTimes(readings.behind) ?? { is: "waiting" }, ({ given: is, names }) => {
    const cited = [...new Set(restsOnDocuments(is))];
    if (cited.length === 0)
      return together(
        note("screen.power.none-cited"),
        layout("links", link(timelineOf([event]), withIcon("timeline", said("screen.power.to-event")))),
      );
    return form(
      partAsked(view, part, partsOf(one)),
      menu(
        document,
        "screen.power.which-document",
        cited.map((id) => ({ value: id, words: documentSaid(names, id) })),
        "screen.power.which-document-help",
      ),
      layout(
        "acts",
        act(OPS.stateNoneOfAct, {
          key: "none",
          label: "screen.power.do-state-none",
          tone: "primary",
          args: ({ chosen }) => {
            const from = chosen(document);
            if (memory.part === "") return { missing: "screen.power.part-needed" };
            if (!from) return { missing: "screen.power.document-needed" };
            return { act: { power, event }, part: memory.part, document: from };
          },
          then: () => remember(cleared(memory)),
        }),
      ),
    );
  });
}

/** Saying that something the office did used this power: one of what is on its timeline, or the way there to add one. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export function linking(view: PowerView, obligation: string, office: string): View {
  const { memory, remember, readings } = view;
  const { turnedEvents: turned, made } = memory;
  // By the page of the list too: an act out of sight is never the one sent.
  const name = `used-${turned.length}-${made}`;
  const timeline = layout("links", link(timelineOf([office]), withIcon("timeline", said("screen.power.record-one"))));
  return together(
    state(atTimes(readings.events) ?? { is: "waiting" }, (events) =>
      events.given.items.length === 0 && turned.length === 0
        ? note("screen.power.nothing-done")
        : form(
            chooseHappened({
              ...{ name, events, turned },
              ...{ label: "screen.power.which-act", help: "screen.power.which-act-help" },
              turn: (turnedEvents) => remember({ turnedEvents }),
            }),
            layout(
              "acts",
              act(OPS.linkUse, {
                key: "link",
                label: "screen.power.do-link",
                tone: "primary",
                args: ({ chosen, reason }) => {
                  const event = chosen(name);
                  return event ? { obligation, event, linked: true, reason } : { missing: "screen.power.act-needed" };
                },
                then: () => remember(cleared(memory)),
              }),
            ),
          ),
    ),
    timeline,
  );
}
