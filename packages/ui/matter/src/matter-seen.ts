// What Matter reads and remembers, and what a determination names.

import { askChosen, type Chosen } from "@civicsmith/ui-apart";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  askAsked,
  each,
  type Given,
  look,
  type Reading,
  refreshed,
  type ScreenDesk,
  type ScreenView,
  taken,
} from "@civicsmith/ui-shell";
import { type Attaching, type AttachRead, askAttaching, type Beside, besideIn } from "./acting-seen.ts";
import { askSeeking, type Seeking } from "./choosing-seen.ts";
import { askStated, type StatedRead } from "./edition-seen.ts";
import { askOpen, type Open, type OpenReads } from "./laying-seen.ts";
import { askMaking, askRests, type Making, type MakingReads, type Picked } from "./making-seen.ts";
import type { Naming } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, isEscalation, NEW, valueIn, type Whole } from "./parts.ts";
import {
  askBefore,
  askEscalations,
  askWhether,
  type Back,
  type BeforeIt,
  type Escalation,
  type Escalations,
  namedByEscalation,
  type Whether,
} from "./pursued-seen.ts";
import type { Ground } from "./removing.ts";
import { isWithheld, namedByRule, type Rule, ruleKey } from "./rule-seen.ts";
import { askBetter, askWaiting, type Better, type Waiting } from "./successes-seen.ts";
import { type Named, type Piece, plain, type Shows, type Things, thingsOf, type With, withThings } from "./things.ts";

export type Judged = Answer<"readDetermination">["determination"];
export type Harm = Answer<"consequencesOf">;
type Judging = With<Answer<"readDetermination">>;

/** A determination, and the one that took its place, with the one that took the place of that. */
type Line = { readonly given: Answer<"readDetermination">; readonly each: readonly Reading<Line>[] };
/** What an escalation leads to: the determination it pursues, what came of that, what the team does about it, and what
 *  changed for the better. */
type OfPursued =
  | { readonly of: "judged"; readonly is: Judging }
  | { readonly of: "harm"; readonly is: With<Harm> }
  | { readonly of: "line"; readonly is: Line }
  | { readonly of: "whether"; readonly is: Whether }
  | { readonly of: "before"; readonly is: BeforeIt }
  | { readonly of: "escalations"; readonly is: Escalations }
  | { readonly of: "better"; readonly is: Better }
  | { readonly of: "waiting"; readonly is: Waiting }
  | { readonly of: "askedWork"; readonly is: AskedRead }
  | { readonly of: "whose"; readonly is: Whose }
  | { readonly of: "stated"; readonly is: StatedRead };
export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  /** Of an address that names a determination. */
  readonly judged?: Judging;
  readonly harm?: With<Harm>;
  /** What tells the office whose act it is from another of its name. */
  readonly whose?: Whose;
  /** The determination again, with each that took the place of the one before. */
  readonly line?: Line;
  /** What published editions state of it, and of those before it. */
  readonly stated?: StatedRead;
  readonly whether?: Whether;
  readonly before?: BeforeIt;
  readonly escalations?: Escalations;
  /** What changed for the better, and what waits for a case's next edition. */
  readonly better?: Better;
  readonly waiting?: Waiting;
  /** The work that members asked for about the determination, or about the act that is being set beside its rules. */
  readonly askedWork?: AskedRead;
  /** What a member needs who attaches an action to an escalation. */
  readonly attach?: AttachRead;
  /** Of one that names an escalation. */
  readonly pursued?: { readonly given: Answer<"readEscalation">; readonly each: readonly Reading<OfPursued>[] };
} & MakingReads &
  OpenReads;

export type Memory = {
  readonly askedWork: AskedMemory;
  /** What is being set beside its rules, `null` while nothing is: a new determination, or one in place of another. */
  readonly making: Making | null;
  /** What is chosen for the cause that a member is stating, `null` while none is. `nth` tells its fields from those of
   *  one stated earlier. */
  readonly causing: (Seeking & { readonly nth: number; readonly by: readonly Picked[] }) | null;
  /** The one form of a rule or its questions that is open, `null` while none is; how many were opened; and whom what is
   *  written in it names. */
  readonly open: Open | null;
  readonly count: number;
  readonly naming: Naming;
  readonly attaching: Attaching;
  /** The lists that the member asked to see whole. */
  readonly whole: Whole;
  /** How each rule read as the page was opened, and after each act of the member's own, by its key; `null` while that
   *  isn't known. */
  readonly opened: Opened | null;
  /** Of a determination looked at again that is to rest on other findings, the project they are chosen in; `false` for the
   *  same ones, and `null` until the member says. */
  readonly others: string | false | null;
  readonly ground: Ground;
};
export type MatterView = ScreenView<Reads, Memory>;

// ---- what a determination names ----

const isPiece = (one: Shows): one is { readonly piece: Piece } => "piece" in one;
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
/** Something that a comparison found for a question, which nobody has laid; and its documents, and its passages. */
export type Found = NonNullable<Judged["comparison"]>["found"][number];
export const documentsFound = (lays: Found["lays"]): readonly string[] =>
  lays.lays === "look"
    ? [...lays.listed, ...lays.held.map(({ of }) => of)].map(({ document }) => String(document))
    : [String(lays.of.document)];
function piecesFound(lays: Found["lays"]): readonly Piece[] {
  const papers = lays.lays === "look" ? [...lays.listed, ...lays.held.map(({ of }) => of)] : [lays.of];
  const own =
    lays.lays === "look"
      ? lays.terms.map(({ piece }) => piece)
      : [lays.shows, lays.day, lays.votes?.inFavor, lays.votes?.against, lays.votes?.present];
  return [...own, ...papers.flatMap(({ marks, dated }) => [...marks, dated])].flatMap((one) =>
    one ? [plain(one)] : [],
  );
}
export const namedByJudged =
  (whole: Whole) =>
  ({ determination: { act, rests, norms, cause, comparison, curedBy } }: Answer<"readDetermination">): Named => {
    const shows = showsOf(cause?.shownBy ?? []);
    const rules = norms.map((one) => namedByRule(one, whole));
    return {
      labels: [act.office, ...act.actors.map(({ entity }) => entity)].map(String),
      events: act.event === null ? [] : [String(act.event)],
      norms: norms.flatMap(({ norm, inForce }) => [String(norm), ...inReason(inForce)]),
      undone: norms.flatMap(({ norm, inForce }) =>
        inForce === null ? [] : [{ norm: String(norm), office: String(act.office) }],
      ),
      pieces: [
        ...act.shownBy.map(plain),
        ...norms.flatMap(({ rows }) =>
          rows.flatMap(({ requires, did }) => [
            plain(requires),
            ...(did !== null && "piece" in did ? [plain(did.piece)] : []),
          ]),
        ),
        ...shows.filter(isPiece).map(({ piece }) => piece),
        ...curedBy.flatMap(({ by }) => ("undone" in by ? [plain(by.undone)] : [])),
        ...rules.flatMap(({ pieces = [] }) => pieces),
        ...(comparison?.found ?? []).flatMap(({ lays }) => piecesFound(lays)),
      ],
      documents: [
        ...rules.flatMap(({ documents = [] }) => documents),
        ...(comparison?.found ?? []).flatMap(({ lays }) => documentsFound(lays)),
      ],
      words: rules.flatMap(({ words = [] }) => words),
      lines: rules.flatMap(({ lines = [] }) => lines),
      questions: [
        ...rests.map(questionOf).filter((one) => one !== null),
        ...rules.flatMap(({ questions = [] }) => questions),
        ...shows.flatMap((one) => ("question" in one ? [one.question] : [])),
      ],
    };
  };
/** What came of it, as it is named: whom it reached by an id, and what shows each part of it, an earlier one too. */
export const namedByHarm = ({ parts }: Harm): Named => {
  const shows = parts.flatMap(({ extent, addressed }) => [
    ...(extent.state === "assessed" ? showsOf(extent.restsOn) : []),
    ...addressed.flatMap(({ shownBy }) => showsOf(shownBy)),
  ]);
  return {
    labels: parts.flatMap(({ affected: { entity } }) => (entity === null ? [] : [String(entity)])),
    pieces: [
      ...shows.filter(isPiece).map(({ piece }) => piece),
      ...parts.flatMap(({ affected }) =>
        affected.is === "person" && affected.namedIn !== null ? [plain(affected.namedIn)] : [],
      ),
    ],
    questions: [
      ...parts.flatMap(({ follows }) =>
        "question" in follows && follows.question !== null ? [String(follows.question)] : [],
      ),
      ...shows.flatMap((one) => ("question" in one ? [one.question] : [])),
    ],
  };
};

const askJudged = (determination: string, whole: Whole): Ask<Judging> =>
  withThings(refreshed(look(OPS.readDetermination, { determination })), namedByJudged(whole));
const askHarm = (determination: string): Ask<With<Harm>> =>
  withThings(look(OPS.consequencesOf, { determination }), namedByHarm);

const askLine = (determination: string): Ask<Line> =>
  each(look(OPS.readDetermination, { determination }), ({ determination: { standing } }) =>
    standing.is === "superseded" ? [askLine(String(standing.by))] : [],
  );

type Whose = { readonly each: readonly Reading<Chosen>[] };
/** Whose act a determination is, held against the others of that name. */
// canon:b2hfhj — There is one entity per person across every role and every source
const askWhose = (determination: string, now: () => number): Ask<Whose> =>
  each(look(OPS.readDetermination, { determination }), ({ determination: { act } }) => [
    askChosen(String(act.office), now),
  ]);

// ---- what is asked ----

/** Whether an act is being set beside its rules at this address, for a project or from a question. */
export const isNew = ({ address }: Pick<MatterView, "address">): boolean => address.subject === NEW;

export const asks = (
  address: MatterView["address"],
  memory: Memory,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
  const id = address.subject;
  return {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    // Where the address names none, the program is asked for that all the same and says that there is no such one.
    ...(id === null && { judged: askJudged("", memory.whole) }),
    ...(id !== null &&
      id !== NEW &&
      !isEscalation(id) && {
        judged: askJudged(id, memory.whole),
        harm: askHarm(id),
        line: askLine(id),
        whose: askWhose(id, now),
        stated: askStated(id),
        whether: askWhether(id),
        before: askBefore(id),
        escalations: askEscalations(id, null),
        better: askBetter(id),
        waiting: askWaiting(id),
        askedWork: askAsked({ kind: "determination", id }, memory.askedWork),
      }),
    ...(id !== null && isEscalation(id) && { pursued: askPursued(id, memory, now) }),
    ...(memory.making?.event != null && {
      askedWork: askAsked({ kind: "event", id: memory.making.event.id }, memory.askedWork),
    }),
    ...(typeof memory.others === "string" && askRests(memory.others)),
    ...askMaking(address, memory.making, now),
    ...askOpen(memory, now),
    ...askAttaching(memory.attaching),
    ...askSeeking(memory.open ?? memory.causing ?? memory.making),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};
const askPursued = (
  escalation: string,
  { whole, askedWork }: Memory,
  now: () => number,
): Ask<NonNullable<Reads["pursued"]>> =>
  each(look(OPS.readEscalation, { escalation }), ({ escalation: { determination } }) => [
    taken(askJudged(String(determination), whole), (is): OfPursued => ({ of: "judged", is })),
    taken(askHarm(String(determination)), (is): OfPursued => ({ of: "harm", is })),
    taken(askLine(String(determination)), (is): OfPursued => ({ of: "line", is })),
    taken(askWhether(String(determination)), (is): OfPursued => ({ of: "whether", is })),
    taken(askBefore(String(determination)), (is): OfPursued => ({ of: "before", is })),
    taken(askEscalations(String(determination), escalation), (is): OfPursued => ({ of: "escalations", is })),
    taken(askBetter(String(determination)), (is): OfPursued => ({ of: "better", is })),
    taken(askWaiting(String(determination)), (is): OfPursued => ({ of: "waiting", is })),
    taken(
      askAsked({ kind: "determination", id: String(determination) }, askedWork),
      (is): OfPursued => ({ of: "askedWork", is }),
    ),
    taken(askWhose(String(determination), now), (is): OfPursued => ({ of: "whose", is })),
    taken(askStated(String(determination)), (is): OfPursued => ({ of: "stated", is })),
  ]);

// ---- what was read ----

const within = <T>(reading: Reading<unknown>, value: (read: never) => Reading<T>): Reading<T> =>
  reading.is === "read" ? value(reading.value as never) : reading;
const PARTS = [
  "judged",
  "harm",
  "line",
  "whether",
  "before",
  "escalations",
  "better",
  "waiting",
  "askedWork",
  "whose",
  "stated",
] as const satisfies readonly OfPursued["of"][];
type IsOf<Name extends OfPursued["of"]> = Extract<OfPursued, { readonly of: Name }>["is"];
/** One of these, whichever of the two the address names. */
export const readOf = <Name extends OfPursued["of"]>(view: MatterView, of: Name): Reading<IsOf<Name>> =>
  view.address.subject === null || !isEscalation(view.address.subject)
    ? (asked(view.readings[of] as Reading<IsOf<Name>> | undefined) as Reading<IsOf<Name>>)
    : within(asked(view.readings.pursued), ({ each: all }: NonNullable<Reads["pursued"]>) =>
        within(asked(all[PARTS.indexOf(of)]), ({ is }: OfPursued) => ({ is: "read", value: is as never })),
      );

/** What tells the office whose act it is from another of its name. */
export const whoseOn = (view: MatterView): Reading<Chosen> =>
  within(readOf(view, "whose"), ({ each: [one] }: Whose) => asked(one));

export type Known = { readonly judged: Judged; readonly things: Things };
/** How each rule read, by its key, and the determination on which that was not to be seen yet: the one the page showed as
 *  the member's own act was answered, `null` for none. */
export type Opened = { readonly reads: Readonly<Record<string, string>>; readonly drawn: Judged | null };
/** The determination this screen is about, by its own id or by its escalation's, with what it names. */
export const judgedOn = (view: MatterView): Reading<Known> =>
  within(readOf(view, "judged"), (read: Judging) => ({
    is: "read",
    value: { judged: read.given.determination, things: thingsOf(read, namedByJudged(view.memory.whole)) },
  }));
/** What the act did, with what that names. */
export const harmOn = (view: MatterView): Reading<{ readonly harm: Harm; readonly things: Things }> =>
  within(readOf(view, "harm"), (whole: With<Harm>) => ({
    is: "read",
    value: { harm: whole.given, things: thingsOf(whole, namedByHarm) },
  }));
/** Whether a determination that took this one's place, or took the place of that, names a rule: what came of it is then
 *  recorded there. */
export const isNamedLater = (view: MatterView, one: Pick<Rule, "norm" | "portion">): Reading<boolean> => {
  const namesIt = (later: Reading<Line>): Reading<boolean> =>
    within(later, ({ given: { determination }, each: next }: Line) =>
      determination.norms.some((each) => ruleKey(each) === ruleKey(one))
        ? { is: "read", value: true }
        : next[0] === undefined
          ? { is: "read", value: false }
          : namesIt(next[0]),
    );
  return within(readOf(view, "line"), ({ each: [next] }: Line) =>
    next === undefined ? { is: "read", value: false } : namesIt(next),
  );
};
const NO_THINGS: Things = { read: () => ({ is: "waiting" }) };
/** The escalation this page shows, `null` where there is none, with what it names and what was done to it; and the
 *  others of the determination; and what is read of the rules that it pursues and the determination leaves out. */
export function pursuitOn(view: MatterView): {
  readonly is: Reading<{ readonly escalation: Escalation | null }>;
  readonly things: Things;
  readonly history: Reading<Answer<"escalationHistory">>;
  readonly others: readonly Answer<"escalations">["items"][number][];
  readonly left: readonly Answer<"readNormAnswers">["norm"][];
  /** Its determination, with those before it. */
  readonly back: Reading<Back> | undefined;
  /** The letters and the kinds of action that its stage asks for. */
  readonly beside: Beside;
  /** The actions attached to it and those beside it, as far as they are read. */
  readonly actions: readonly Answer<"readAction">["action"][];
} {
  const all = readOf(view, "escalations");
  const [it, history, left, back, besides, named] = valueIn(all)?.each ?? [];
  const before = valueIn(back);
  const leftOut = valueIn(left);
  const beside = valueIn(besides);
  const actions = valueIn(named);
  const whole = valueIn(it);
  const isThere = all.is === "read" && all.value.each.length > 0;
  const shown = whole?.of === "it" ? whole.is : null;
  const escalation = shown?.given.escalation ?? null;
  return {
    is: within(isThere ? (it as Reading<unknown>) : all, () => ({ is: "read", value: { escalation } })),
    things: shown === null ? NO_THINGS : thingsOf(shown, namedByEscalation),
    history: within(asked(history), ({ is }: { readonly is: never }) => ({ is: "read", value: is })),
    others: (valueIn(all)?.given.items ?? []).filter(
      (one) => escalation !== null && String(one.escalation) !== String(escalation.escalation),
    ),
    beside:
      escalation === null
        ? { letters: null, kinds: null }
        : besideIn(beside?.of === "beside" ? beside.is : null, escalation),
    actions: actions?.of !== "actions" ? [] : actions.is.each.flatMap((one) => valueIn(one)?.action ?? []),
    back: before?.of === "back" ? before.is.each[0] : undefined,
    left:
      leftOut?.of !== "left"
        ? []
        : leftOut.is.each.flatMap((one) => (valueIn(one)?.each ?? []).flatMap((rule) => valueIn(rule)?.norm ?? [])),
  };
}

/** What is typed in a field, as an op takes a wording: these words are the member's own. */
export const wording = ({ typed }: Given, name: string): { readonly words: string; readonly drafted: null } | null =>
  typed(name).trim() === "" ? null : { words: typed(name).trim(), drafted: null };

// ---- what changed while the page stood open ----

/** How a rule reads to whoever reads it: one that is withheld reads one way, whatever moved of it. */
type Read = Pick<Rule, "norm" | "portion" | "reads" | "shows">;
const readNow = (one: Read): string =>
  isWithheld(one) ? "withheld" : (one.reads ?? ("none" in one.shows ? one.shows.none : "none"));
/** How each rule of a determination reads, by the rule's key. */
const readsBy = (norms: readonly Read[]): Opened["reads"] =>
  Object.fromEntries(norms.map((one) => [ruleKey(one), readNow(one)]));
export const openedAs = ({ norms }: Pick<Judged, "norms">): Opened => ({ reads: readsBy(norms), drawn: null });
/** What is kept once an act of the member's own changed how rules read. The page shows them as they read before it until
 *  it is read again, and that is no change that came while they were reading: so what it shows now is kept too. */
export const alsoKnown = (view: MatterView, { norms }: { readonly norms: readonly Read[] }): Opened | null => {
  const { opened } = view.memory;
  return (
    opened && { reads: { ...opened.reads, ...readsBy(norms) }, drawn: valueIn(judgedOn(view))?.judged ?? opened.drawn }
  );
};
/** Whether a rule reads otherwise than as the page was opened, and by no act of the member's own. */
export function hasMoved({ memory: { opened } }: Pick<MatterView, "memory">, judged: Judged, rule: Rule): boolean {
  const before = opened?.reads[ruleKey(rule)];
  return before !== undefined && judged !== opened?.drawn && before !== readNow(rule);
}
/** Keeps how each rule reads as the screen opens, by the id its address names. */
export function keepingOpened({ window, ask, remember }: ScreenDesk<Memory>): () => void {
  let isHere = true;
  const id = decodeURIComponent(window.location.pathname.split("/")[AT.matter.indexOf(":subject") + 1] ?? "");
  const read = async (): Promise<void> => {
    if (id === "" || id === NEW) return;
    const pursued = isEscalation(id) ? await ask(look(OPS.readEscalation, { escalation: id })) : null;
    if (pursued !== null && pursued.is !== "read") return;
    const determination = pursued === null ? id : String(pursued.value.escalation.determination);
    const came = await ask(look(OPS.readDetermination, { determination }));
    if (isHere && came.is === "read") remember({ opened: openedAs(came.value.determination) });
  };
  void read();
  return () => {
    isHere = false;
  };
}
