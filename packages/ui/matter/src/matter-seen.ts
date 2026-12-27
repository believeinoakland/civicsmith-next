// What Matter reads and remembers, and what a determination names.

import type { Evaluation } from "@civicsmith/slice-escalation";
import { type Ask, each, type Given, look, type Reading, type ScreenView, taken } from "@civicsmith/ui-shell";
import { askFindings, askMaking, type Making, type MakingReads } from "./making-seen.ts";
import { askPersons, type Naming } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, isEscalation, NEW, pageAt, type Turned } from "./parts.ts";
import type { Ground } from "./removing.ts";
import { askTelling, type Telling, type TellingReads } from "./telling-seen.ts";
import {
  asksNamed,
  type Named,
  type Piece,
  type Shows,
  type Things,
  type Told,
  thingsOf,
  type With,
  withThings,
} from "./things.ts";

export type Judged = Answer<"readDetermination">["determination"];
export type Pursued = Answer<"readEscalation">["escalation"];
export type Harm = Answer<"consequencesOf">;
type Whole = With<Answer<"readDetermination">>;

/** What is asked about a determination, whether this screen's address names it or its escalation. */
type Around = {
  readonly judged: Whole;
  readonly harm: With<Harm>;
  readonly whether: Answer<"whetherEscalated">;
  readonly before: With<Answer<"beforeEscalating">>;
  readonly successes: With<Answer<"successRecords">>;
};
const AROUND = ["judged", "harm", "whether", "before", "successes"] as const satisfies readonly (keyof Around)[];
/** What an escalation leads to: what is asked about its determination, where the address names the escalation; then what
 *  was done to it, and what it names, each in its place. */
type OfPursued =
  | { readonly [K in keyof Around]: { readonly of: K; readonly is: Around[K] } }[keyof Around]
  | { readonly of: "history"; readonly is: Answer<"escalationHistory"> }
  | { readonly of: "thing"; readonly is: Told };
type PursuedWhole = { readonly given: Answer<"readEscalation">; readonly each: readonly Reading<OfPursued>[] };
export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  /** The escalations of the determination that the address names, with the one that goes on, else the newest, whole. */
  readonly pursuits?: { readonly given: Answer<"escalations">; readonly each: readonly Reading<PursuedWhole>[] };
  /** The escalation that the address names. */
  readonly pursued?: PursuedWhole;
  readonly persons?: Answer<"personsNamed"> | undefined;
} & Partial<Around> &
  MakingReads &
  TellingReads;

export type Memory = {
  /** What is being determined, `null` while nothing is: a new determination, or one in place of another. */
  readonly making: Making | null;
  readonly naming: Naming;
  /** The form open under a determination that stands. */
  readonly telling: Telling | null;
  /** Whether what is judged again is to rest on other findings: the project whose findings are listed, `false` for the
   *  same ones, `null` until the member says. */
  readonly others: string | false | null;
  /** Whether a reason to escalate begins from what the record holds. */
  readonly fromRecord: boolean;
  /** What a member finds a response to be, `null` until they say. */
  readonly found: Evaluation | null;
  readonly past: Turned;
  readonly ground: Ground;
};
export type MatterView = ScreenView<Reads, Memory>;

// ---- what a determination names ----

const isPiece = (one: Shows): one is { readonly piece: Piece } => "piece" in one;
const plain = ({ document, address }: { readonly document: unknown; readonly address: unknown }): Piece => ({
  document: String(document),
  address: String(address),
});
/** What shows a statement, by its ids as plain text. */
export const showsOf = (
  all: readonly (
    | { readonly piece: { readonly document: unknown; readonly address: unknown } }
    | { readonly question: unknown }
  )[],
): readonly Shows[] =>
  all.map((one) => ("piece" in one ? { piece: plain(one.piece) } : { question: String(one.question) }));

/** The question a finding is, or `null` of another team's, which isn't held here. */
export const questionOf = (rests: Judged["rests"][number]): string | null =>
  rests.from === "accepted" ? null : String(rests.finding);

/** The other rules that whether a rule was in force turns on. */
const inReason = (answer: Judged["norms"][number]["inForce"]): readonly string[] => {
  const reason = answer?.reason;
  if (reason === undefined) return [];
  if ("overriddenBy" in reason) return [String(reason.overriddenBy.norm)];
  if ("versionsCover" in reason) return reason.versionsCover.map(String);
  return "noVersionDecides" in reason ? reason.noVersionDecides.map(String) : [];
};
/** Which of the rules were found broken, as it reads now or as it read when another took its place. */
export const brokenIn = ({ norms }: Pick<Judged, "norms">): Judged["norms"] =>
  norms.filter(({ outcome }) => outcome === "noncompliant");
export const namedByJudged = ({ determination }: Answer<"readDetermination">): Named => {
  const { act, rests, norms, cause, project, standing, curedBy, cures } = determination;
  const shows = showsOf(cause?.shownBy ?? []);
  return {
    labels: [act.office, ...act.actors.map(({ entity }) => entity)].map(String),
    events: act.event === null ? [] : [String(act.event)],
    norms: norms.flatMap(({ norm, inForce }) => [String(norm), ...inReason(inForce)]),
    pieces: [
      ...act.shownBy.map(plain),
      ...norms.flatMap(({ rows }) =>
        rows.flatMap(({ requires, did }) => [
          plain(requires),
          ...(did !== null && "piece" in did ? [plain(did.piece)] : []),
        ]),
      ),
      ...shows.filter(isPiece).map(({ piece }) => piece),
    ],
    questions: [
      ...rests.map(questionOf).filter((one) => one !== null),
      ...norms.flatMap(({ questions }) => questions.map(String)),
      ...shows.flatMap((one) => ("question" in one ? [one.question] : [])),
    ],
    determinations: [
      ...(standing.is === "superseded" ? [standing.by] : []),
      ...curedBy.map(({ by }) => by),
      ...cures.map(({ breach }) => breach),
    ].map(String),
    casesOf: [String(project)],
    kindsFor: brokenIn(determination).length === 0 ? [] : [String(act.office)],
  };
};
const inShows = (all: readonly Shows[]): Pick<Named, "pieces" | "questions"> => ({
  pieces: all.filter(isPiece).map(({ piece }) => piece),
  questions: all.flatMap((one) => ("question" in one ? [one.question] : [])),
});
/** What the harm of a breach names: whom it reached, the rule, what shows each part of it, and its figures. */
const namedByHarm = ({ parts }: Harm): Named => {
  const shows = inShows(
    parts.flatMap(({ extent, addressed }) => [
      ...(extent.state === "assessed" ? showsOf(extent.restsOn) : []),
      ...addressed.flatMap(({ shownBy }) => showsOf(shownBy)),
    ]),
  );
  return {
    labels: parts.flatMap(({ affected: { entity } }) => (entity === null ? [] : [String(entity)])),
    norms: parts.flatMap(({ norm }) => (norm === null ? [] : [String(norm)])),
    pieces: [
      ...(shows.pieces ?? []),
      ...parts.flatMap(({ affected }) =>
        affected.is === "person" && affected.namedIn !== null ? [plain(affected.namedIn)] : [],
      ),
    ],
    questions: [
      ...(shows.questions ?? []),
      ...parts.flatMap(({ follows }) =>
        "question" in follows && follows.question !== null ? [String(follows.question)] : [],
      ),
    ],
    facts: factsOf(parts.flatMap(({ extent }) => (extent.state === "computed" ? [extent.from] : []))),
  };
};
type FigureOf = Extract<Harm["parts"][number]["extent"], { readonly state: "computed" }>["from"];
const factsOf = (all: readonly FigureOf[]): readonly string[] =>
  all.flatMap((from) => (from !== null && "fact" in from ? [String(from.fact)] : []));
const namedByBefore = ({ facts }: Answer<"beforeEscalating">): Named =>
  facts === null
    ? {}
    : {
        actions: facts.actions.map(({ action }) => String(action)),
        norms: facts.norms.map(({ norm }) => String(norm)),
        determinations: facts.cures.map(({ by }) => String(by)),
      };
const namedBySuccesses = ({ items }: Answer<"successRecords">): Named => ({
  ...inShows(items.flatMap(({ shownBy, cause }) => [...showsOf(shownBy), ...showsOf(cause?.shownBy ?? [])])),
  facts: factsOf(items.flatMap(({ figures }) => figures.map(({ from }) => from))),
});
const namedByPursued = ({ escalation }: Answer<"readEscalation">): Named => {
  const { attached, context, exit, judgedAnew } = escalation;
  const actions = attached.map(({ action }) => String(action));
  return {
    actions: [...actions, ...context.map(String)],
    letters: actions,
    norms: [
      ...(exit?.norms ?? []).map(({ norm }) => String(norm)),
      ...attached.flatMap(({ norms }) => norms.map(({ norm }) => String(norm))),
    ],
    determinations: [
      ...(exit?.norms ?? []).flatMap(({ restoredBy }) => (restoredBy === null ? [] : [restoredBy.determination])),
      ...[judgedAnew, exit?.judgedAnew ?? null].flatMap((one) => (one === null ? [] : [one.determination])),
    ].map(String),
  };
};

const askAround = (determination: string): { readonly [K in keyof Around]: Ask<Around[K]> } => ({
  judged: withThings(look(OPS.readDetermination, { determination }), namedByJudged),
  harm: withThings(look(OPS.consequencesOf, { determination }), namedByHarm),
  whether: look(OPS.whetherEscalated, { determination }),
  before: withThings(look(OPS.beforeEscalating, { determination }), namedByBefore),
  successes: withThings(
    look(OPS.successRecords, { project: null, about: determination, after: null, limit: SUCCESSES }),
    namedBySuccesses,
  ),
});
const SUCCESSES = 50;
const ACTS = 50;
/** An escalation with what was done to it and what it names, and before these whatever `first` asks of its
 *  determination. */
const askPursued = (
  escalation: string,
  { past }: Memory,
  first: (determination: string) => readonly Ask<OfPursued>[] = () => [],
): Ask<PursuedWhole> =>
  each(look(OPS.readEscalation, { escalation }), (answer) => [
    ...first(String(answer.escalation.determination)),
    taken(
      look(OPS.escalationHistory, { escalation, after: pageAt(past), limit: ACTS }),
      (is): OfPursued => ({ of: "history", is }),
    ),
    ...asksNamed(namedByPursued(answer)).map((ask) => taken(ask, (is): OfPursued => ({ of: "thing", is }))),
  ]);
/** Of the escalations of one breach the one that goes on, else the newest. */
export const nowPursued = <T extends Pick<Pursued, "state">>(all: readonly T[]): T | null =>
  all.find(({ state }) => state === "open" || state === "suspended") ?? all[0] ?? null;

// ---- what is asked ----

/** Whether a determination is being made at this address, for a project or from a question. */
export const isNew = ({ address }: Pick<MatterView, "address">): boolean => address.subject === NEW;

export const asks = (
  address: MatterView["address"],
  memory: Memory,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
  const id = address.subject;
  return {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    ...(id !== null &&
      id !== NEW &&
      !isEscalation(id) && {
        ...askAround(id),
        pursuits: each(
          look(OPS.escalations, {
            project: null,
            determination: id,
            stage: null,
            state: null,
            after: null,
            limit: PURSUITS,
          }),
          ({ items }) => {
            const one = nowPursued(items);
            return one === null ? [] : [askPursued(String(one.escalation), memory)];
          },
        ),
      }),
    ...(id !== null &&
      isEscalation(id) && {
        pursued: askPursued(id, memory, (determination) => {
          const around = askAround(determination);
          return AROUND.map((of) => taken(around[of] as Ask<never>, (is): OfPursued => ({ of, is }) as OfPursued));
        }),
      }),
    ...askPersons(memory.naming),
    ...askMaking(address, memory.making),
    ...askTelling(memory.telling),
    ...(typeof memory.others === "string" && askFindings(memory.others)),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};
const PURSUITS = 20;

// ---- what was read ----

const within = <T, U>(reading: Reading<T>, value: (read: T) => Reading<U>): Reading<U> =>
  reading.is === "read" ? value(reading.value) : reading;
const isByEscalation = ({ address }: MatterView): boolean => address.subject !== null && isEscalation(address.subject);
/** What was asked about the determination, wherever this address has it. */
const around = <Name extends keyof Around>(view: MatterView, of: Name): Reading<Around[Name]> =>
  isByEscalation(view)
    ? within(asked(view.readings.pursued), ({ each: all }) =>
        within(asked(all[AROUND.indexOf(of)]), ({ is }) => ({ is: "read", value: is as never })),
      )
    : (asked(view.readings[of]) as Reading<Around[Name]>);
export const whetherOn = (view: MatterView): Reading<Answer<"whetherEscalated">> => around(view, "whether");
const named = <T>(reading: Reading<With<T>>, by: (answer: T) => Named) =>
  within(reading, (whole) => ({ is: "read" as const, value: { is: whole.given, things: thingsOf(whole, by) } }));
export const beforeOn = (view: MatterView) => named(around(view, "before"), namedByBefore);
export const successesOn = (view: MatterView) => named(around(view, "successes"), namedBySuccesses);

export type PursuedKnown = {
  readonly escalation: Pursued;
  readonly things: Things;
  readonly history: Reading<Answer<"escalationHistory">>;
};
/** The escalation this screen shows, with what it names; `null` where the breach has none. */
export function pursuedOn(view: MatterView): Reading<PursuedKnown | null> {
  const first = isByEscalation(view) ? AROUND.length : 0;
  const known = ({ given, each: all }: PursuedWhole): Reading<PursuedKnown> => ({
    is: "read",
    value: {
      escalation: given.escalation,
      history: within(asked(all[first]), ({ is }) => ({ is: "read", value: is as never })),
      things: thingsOf(
        {
          given,
          each: all
            .slice(first + 1)
            .map((one) => within(asked(one), ({ is }): Reading<Told> => ({ is: "read", value: is as Told }))),
        },
        namedByPursued,
      ),
    },
  });
  return isByEscalation(view)
    ? within(asked(view.readings.pursued), known)
    : within(
        asked(view.readings.pursuits),
        ({ given: { items }, each: [whole] }): Reading<PursuedKnown | null> =>
          items.length === 0 ? { is: "read", value: null } : within(asked(whole), known),
      );
}

export type Known = { readonly judged: Judged; readonly things: Things };
/** The determination this screen is about, by its own id or by its escalation's, with what it names. */
export const judgedOn = (view: MatterView): Reading<Known> =>
  within(around(view, "judged"), (whole) => ({
    is: "read",
    value: { judged: whole.given.determination, things: thingsOf(whole, namedByJudged) },
  }));
/** What the breach did, with what that names. */
export const harmOn = (view: MatterView): Reading<{ readonly harm: Harm; readonly things: Things }> =>
  within(around(view, "harm"), (whole) => ({
    is: "read",
    value: { harm: whole.given, things: thingsOf(whole, namedByHarm) },
  }));

/** What is typed in a field, as an op takes a wording: these words are the member's own. */
export const wording = ({ typed }: Given, name: string): { readonly words: string; readonly drafted: null } | null =>
  typed(name).trim() === "" ? null : { words: typed(name).trim(), drafted: null };
